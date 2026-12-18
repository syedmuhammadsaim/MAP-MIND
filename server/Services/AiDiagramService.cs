using System.Text.Json;
using MapMind.Api.Data;
using MapMind.Api.DTOs;
using MapMind.Api.Models;

namespace MapMind.Api.Services;

public interface IAiDiagramService
{
    Task<GenerateDiagramResponse> GenerateAsync(GenerateDiagramRequest request, CancellationToken cancellationToken);
    Task<GenerateDiagramResponse> ImproveAsync(ImproveDiagramRequest request, CancellationToken cancellationToken);
    Task<ExplainDiagramResponse> ExplainAsync(ExplainDiagramRequest request, CancellationToken cancellationToken);
}

public class AiDiagramService(
    GeminiClient gemini,
    AppDbContext db,
    ILogger<AiDiagramService> logger) : IAiDiagramService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task<GenerateDiagramResponse> GenerateAsync(GenerateDiagramRequest request, CancellationToken cancellationToken)
    {
        var requestedType = DiagramValidator.NormalizeDiagramType(request.DiagramType, "auto");
        var prompt = request.Prompt.Trim();

        try
        {
            var (diagram, summary) = await RequestDiagramAsync(
                AiPrompts.GenerateSystem,
                AiPrompts.GenerateUser(prompt, requestedType),
                cancellationToken);

            await LogUsageAsync("generate", diagram.DiagramType, success: true);
            return new GenerateDiagramResponse { Diagram = diagram, Summary = summary };
        }
        catch
        {
            await LogUsageAsync("generate", requestedType == "auto" ? null : requestedType, success: false);
            throw;
        }
    }

    public async Task<GenerateDiagramResponse> ImproveAsync(ImproveDiagramRequest request, CancellationToken cancellationToken)
    {
        if (!DiagramValidator.TryNormalize(request.Diagram, allowEmpty: false, out var current, out var error))
        {
            throw new ApiException(StatusCodes.Status400BadRequest, error);
        }

        var instruction = request.Instruction.Trim();

        try
        {
            var (diagram, summary) = await RequestDiagramAsync(
                AiPrompts.ImproveSystem,
                AiPrompts.ImproveUser(DiagramValidator.Serialize(current), instruction),
                cancellationToken);

            await LogUsageAsync("improve", current.DiagramType, success: true);
            return new GenerateDiagramResponse { Diagram = diagram, Summary = summary };
        }
        catch
        {
            await LogUsageAsync("improve", current.DiagramType, success: false);
            throw;
        }
    }

    public async Task<ExplainDiagramResponse> ExplainAsync(ExplainDiagramRequest request, CancellationToken cancellationToken)
    {
        if (!DiagramValidator.TryNormalize(request.Diagram, allowEmpty: false, out var current, out var error))
        {
            throw new ApiException(StatusCodes.Status400BadRequest, error);
        }

        try
        {
            var raw = await gemini.GenerateJsonAsync(
                AiPrompts.ExplainSystem,
                AiPrompts.ExplainUser(DiagramValidator.Serialize(current), request.Question),
                AiPrompts.ExplanationSchema,
                cancellationToken);

            string? explanation = null;
            try
            {
                using var document = JsonDocument.Parse(ExtractJsonObject(raw));
                if (document.RootElement.TryGetProperty("explanation", out var element) && element.ValueKind == JsonValueKind.String)
                {
                    explanation = element.GetString()?.Trim();
                }
            }
            catch (JsonException ex)
            {
                logger.LogWarning(ex, "AI returned malformed explanation JSON.");
            }

            if (string.IsNullOrWhiteSpace(explanation))
            {
                throw new ApiException(StatusCodes.Status502BadGateway, "The AI returned an unreadable explanation. Try again.");
            }

            await LogUsageAsync("explain", current.DiagramType, success: true);
            return new ExplainDiagramResponse { Explanation = explanation };
        }
        catch
        {
            await LogUsageAsync("explain", current.DiagramType, success: false);
            throw;
        }
    }

    private async Task<(DiagramDto Diagram, string? Summary)> RequestDiagramAsync(
        string systemPrompt,
        string userPrompt,
        CancellationToken cancellationToken)
    {
        const int maxAttempts = 2;
        string? lastError = null;

        for (var attempt = 1; attempt <= maxAttempts; attempt++)
        {
            var prompt = attempt == 1
                ? userPrompt
                : userPrompt + "\n\nIMPORTANT: Your previous answer was not a valid diagram. Return ONLY a valid JSON object that matches the schema. Include at least 2 nodes. Every edge source and target must exactly match an existing node id.";

            var raw = await gemini.GenerateJsonAsync(systemPrompt, prompt, AiPrompts.DiagramSchema, cancellationToken);

            try
            {
                var json = ExtractJsonObject(raw);
                using var document = JsonDocument.Parse(json);
                var payload = JsonSerializer.Deserialize<DiagramDto>(json, JsonOptions);

                if (payload is null)
                {
                    lastError = "The payload was empty.";
                    continue;
                }

                if (!DiagramValidator.TryNormalize(payload, allowEmpty: false, out var normalized, out var error))
                {
                    lastError = error;
                    continue;
                }

                if (normalized.Nodes.Count < 2)
                {
                    lastError = "The diagram had fewer than two nodes.";
                    continue;
                }

                if (string.Equals(normalized.DiagramType, "study", StringComparison.OrdinalIgnoreCase))
                {
                    BeautifyStudyDiagram(normalized);
                }

                string? summary = null;
                if (document.RootElement.TryGetProperty("summary", out var summaryElement) &&
                    summaryElement.ValueKind == JsonValueKind.String)
                {
                    summary = summaryElement.GetString()?.Trim();
                }

                return (normalized, string.IsNullOrWhiteSpace(summary) ? null : summary);
            }
            catch (JsonException ex)
            {
                lastError = ex.Message;
                logger.LogWarning("AI returned malformed diagram JSON on attempt {Attempt}: {Error}", attempt, ex.Message);
            }
        }

        logger.LogWarning("AI diagram failed validation after {Attempts} attempts: {Error}", maxAttempts, lastError);
        throw new ApiException(StatusCodes.Status502BadGateway,
            "The AI returned an invalid diagram. Try again or make the prompt more specific.");
    }

    private static void BeautifyStudyDiagram(DiagramDto diagram)
    {
        if (diagram.Nodes.Count < 3) return;

        var nodeIds = new HashSet<string>(diagram.Nodes.Select(n => n.Id));
        var incoming = new HashSet<string>(diagram.Edges.Select(e => e.Target));
        var root = diagram.Nodes.FirstOrDefault(n => !incoming.Contains(n.Id)) ?? diagram.Nodes[0];

        var newEdges = new List<DiagramEdgeDto>();
        var index = 1;
        foreach (var node in diagram.Nodes)
        {
            if (node.Id == root.Id) continue;
            newEdges.Add(new DiagramEdgeDto
            {
                Id = $"e{index++}",
                Source = root.Id,
                Target = node.Id
            });
        }

        diagram.Edges = newEdges;
        diagram.DiagramType = "study";
    }

    private static string ExtractJsonObject(string raw)
    {
        var text = raw.Trim();

        if (text.StartsWith("```", StringComparison.Ordinal))
        {
            var firstNewline = text.IndexOf('\n');
            if (firstNewline >= 0) text = text[(firstNewline + 1)..];
            if (text.EndsWith("```", StringComparison.Ordinal)) text = text[..^3];
            text = text.Trim();
        }

        var start = text.IndexOf('{');
        var end = text.LastIndexOf('}');
        if (start >= 0 && end > start)
        {
            text = text[start..(end + 1)];
        }

        return text;
    }

    private async Task LogUsageAsync(string operation, string? diagramType, bool success)
    {
        try
        {
            db.AIUsage.Add(new AIUsage
            {
                Operation = operation,
                DiagramType = diagramType,
                Success = success,
                CreatedAt = DateTime.UtcNow
            });
            await db.SaveChangesAsync(CancellationToken.None);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Could not record AI usage.");
            db.ChangeTracker.Clear();
        }
    }
}
