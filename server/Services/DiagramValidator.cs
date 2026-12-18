using System.Text.Json;
using System.Text.RegularExpressions;
using MapMind.Api.DTOs;

namespace MapMind.Api.Services;

/// <summary>
/// Normalizes and validates diagram payloads from AI responses and API clients.
/// Invalid nodes and edges are repaired or removed so they can never break the editor.
/// </summary>
public static class DiagramValidator
{
    public const int MaxNodes = 200;
    public const int MaxEdges = 500;

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
    private static readonly Regex Whitespace = new(@"\s+", RegexOptions.Compiled);

    private static readonly Dictionary<string, string> DiagramTypeAliases = new(StringComparer.OrdinalIgnoreCase)
    {
        ["flowchart"] = "flowchart",
        ["flow chart"] = "flowchart",
        ["flow"] = "flowchart",
        ["mindmap"] = "mindmap",
        ["mind map"] = "mindmap",
        ["mind-map"] = "mindmap",
        ["process"] = "process",
        ["process diagram"] = "process",
        ["process map"] = "process",
        ["decision"] = "decision",
        ["decision tree"] = "decision",
        ["decision-tree"] = "decision",
        ["study"] = "study",
        ["study plan"] = "study",
        ["study-plan"] = "study",
        ["project"] = "project",
        ["project workflow"] = "project",
        ["project plan"] = "project",
        ["workflow"] = "project"
    };

    private static readonly Dictionary<string, string> NodeTypeAliases = new(StringComparer.OrdinalIgnoreCase)
    {
        ["start"] = "start",
        ["begin"] = "start",
        ["trigger"] = "start",
        ["terminator"] = "start",
        ["end"] = "end",
        ["finish"] = "end",
        ["stop"] = "end",
        ["outcome"] = "end",
        ["decision"] = "decision",
        ["condition"] = "decision",
        ["question"] = "decision",
        ["branch"] = "decision",
        ["idea"] = "idea",
        ["concept"] = "idea",
        ["topic"] = "idea",
        ["central"] = "idea",
        ["category"] = "idea",
        ["note"] = "note",
        ["info"] = "note",
        ["information"] = "note",
        ["document"] = "note",
        ["process"] = "process",
        ["step"] = "process",
        ["action"] = "process",
        ["task"] = "process",
        ["activity"] = "process"
    };

    private static readonly Dictionary<string, string> ColorAliases = new(StringComparer.OrdinalIgnoreCase)
    {
        ["emerald"] = "emerald",
        ["green"] = "emerald",
        ["mint"] = "emerald",
        ["charcoal"] = "charcoal",
        ["black"] = "charcoal",
        ["gray"] = "charcoal",
        ["grey"] = "charcoal",
        ["slate"] = "charcoal",
        ["amber"] = "amber",
        ["yellow"] = "amber",
        ["orange"] = "amber",
        ["rose"] = "rose",
        ["red"] = "rose",
        ["pink"] = "rose",
        ["violet"] = "violet",
        ["purple"] = "violet",
        ["teal"] = "teal",
        ["cyan"] = "teal"
    };

    public static bool TryNormalizeDiagramType(string? value, out string normalized)
    {
        normalized = string.Empty;
        if (string.IsNullOrWhiteSpace(value)) return false;
        if (!DiagramTypeAliases.TryGetValue(value.Trim(), out var mapped)) return false;
        normalized = mapped;
        return true;
    }

    public static string NormalizeDiagramType(string? value, string fallback = "flowchart")
        => TryNormalizeDiagramType(value, out var normalized) ? normalized : fallback;

    public static bool TryNormalize(DiagramDto? input, bool allowEmpty, out DiagramDto normalized, out string error)
    {
        normalized = new DiagramDto();
        error = string.Empty;

        if (input is null)
        {
            error = "Diagram data is missing.";
            return false;
        }

        var rawNodes = input.Nodes ?? [];
        var rawEdges = input.Edges ?? [];

        if (rawNodes.Count > MaxNodes)
        {
            error = $"A diagram can have at most {MaxNodes} nodes.";
            return false;
        }

        if (rawEdges.Count > MaxEdges)
        {
            error = $"A diagram can have at most {MaxEdges} connections.";
            return false;
        }

        if (!allowEmpty && rawNodes.Count == 0)
        {
            error = "The diagram needs at least one node.";
            return false;
        }

        var diagramType = NormalizeDiagramType(input.DiagramType, "flowchart");
        var title = Clean(input.Title, 160);
        if (title.Length == 0) title = "Untitled diagram";

        var nodes = new List<DiagramNodeDto>(rawNodes.Count);
        var usedNodeIds = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var idMap = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

        for (var i = 0; i < rawNodes.Count; i++)
        {
            var raw = rawNodes[i];
            if (raw is null) continue;

            var rawId = Clean(raw.Id, 64);
            if (rawId.Length == 0) rawId = $"n{i + 1}";
            var id = MakeUnique(rawId, usedNodeIds);
            idMap.TryAdd(rawId, id);

            var label = Clean(raw.Label, 160);
            if (label.Length == 0) label = $"Step {i + 1}";

            var description = Clean(raw.Description, 240);
            var type = NormalizeNodeType(raw.Type, diagramType);
            var color = NormalizeColor(raw.Color);

            var x = raw.Position?.X ?? double.NaN;
            var y = raw.Position?.Y ?? double.NaN;
            if (!double.IsFinite(x) || !double.IsFinite(y))
            {
                x = (i % 4) * 260;
                y = (i / 4) * 150;
            }

            x = Math.Clamp(x, -50000, 50000);
            y = Math.Clamp(y, -50000, 50000);

            nodes.Add(new DiagramNodeDto
            {
                Id = id,
                Label = label,
                Description = description.Length == 0 ? null : description,
                Type = type,
                Color = color,
                Position = new PositionDto { X = Math.Round(x, 1), Y = Math.Round(y, 1) }
            });
        }

        var edges = new List<DiagramEdgeDto>(rawEdges.Count);
        var usedEdgeIds = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var seenPairs = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var raw in rawEdges)
        {
            if (raw is null) continue;

            var sourceRaw = raw.Source?.Trim() ?? string.Empty;
            var targetRaw = raw.Target?.Trim() ?? string.Empty;
            if (!idMap.TryGetValue(sourceRaw, out var source) || !idMap.TryGetValue(targetRaw, out var target)) continue;
            if (string.Equals(source, target, StringComparison.OrdinalIgnoreCase)) continue;

            var label = Clean(raw.Label, 80);
            var pairKey = $"{source}\u001f{target}\u001f{label}";
            if (!seenPairs.Add(pairKey)) continue;

            var rawEdgeId = Clean(raw.Id, 64);
            if (rawEdgeId.Length == 0) rawEdgeId = $"e{edges.Count + 1}";
            var edgeId = MakeUnique(rawEdgeId, usedEdgeIds);

            edges.Add(new DiagramEdgeDto
            {
                Id = edgeId,
                Source = source,
                Target = target,
                Label = label.Length == 0 ? null : label
            });
        }

        // A diagram with several nodes but no usable connections is repaired into a simple chain.
        if (edges.Count == 0 && nodes.Count > 1)
        {
            for (var i = 0; i < nodes.Count - 1; i++)
            {
                var edgeId = MakeUnique($"e{i + 1}", usedEdgeIds);
                edges.Add(new DiagramEdgeDto
                {
                    Id = edgeId,
                    Source = nodes[i].Id,
                    Target = nodes[i + 1].Id
                });
            }
        }

        normalized = new DiagramDto
        {
            Title = title,
            DiagramType = diagramType,
            Nodes = nodes,
            Edges = edges
        };
        return true;
    }

    public static string Serialize(DiagramDto diagram) => JsonSerializer.Serialize(diagram, JsonOptions);

    public static DiagramDto? Deserialize(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return null;
        try
        {
            return JsonSerializer.Deserialize<DiagramDto>(json, JsonOptions);
        }
        catch (JsonException)
        {
            return null;
        }
    }

    private static string NormalizeNodeType(string? value, string diagramType)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            return diagramType == "mindmap" ? "idea" : "process";
        }

        return NodeTypeAliases.TryGetValue(value.Trim(), out var mapped) ? mapped : "process";
    }

    private static string? NormalizeColor(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        return ColorAliases.TryGetValue(value.Trim(), out var mapped) ? mapped : null;
    }

    private static string Clean(string? value, int maxLength)
    {
        if (string.IsNullOrWhiteSpace(value)) return string.Empty;
        var cleaned = Whitespace.Replace(value.Trim(), " ");
        return cleaned.Length <= maxLength ? cleaned : cleaned[..maxLength].TrimEnd();
    }

    private static string MakeUnique(string candidate, HashSet<string> used)
    {
        var id = candidate;
        var suffix = 2;
        while (!used.Add(id))
        {
            id = $"{candidate}-{suffix++}";
        }
        return id;
    }
}
