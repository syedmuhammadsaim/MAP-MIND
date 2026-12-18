using System.Net;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

namespace MapMind.Api.Services;

/// <summary>
/// Small server-side client for the Gemini generateContent REST API.
/// The API key never leaves the server.
/// </summary>
public class GeminiClient
{
    private const string DefaultModel = "gemini-3.1-flash-lite";
    private const int MaxAttempts = 2;
    private static readonly string[] FallbackModels = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private readonly HttpClient http;
    private readonly ILogger<GeminiClient> logger;
    private readonly string apiKey;
    private readonly string model;

    public GeminiClient(HttpClient http, IConfiguration configuration, ILogger<GeminiClient> logger)
    {
        this.http = http;
        this.logger = logger;

        apiKey = (Environment.GetEnvironmentVariable("GEMINI_API_KEY") ?? configuration["Gemini:ApiKey"] ?? string.Empty).Trim();
        var configuredModel = Environment.GetEnvironmentVariable("GEMINI_MODEL") ?? configuration["Gemini:Model"] ?? string.Empty;
        model = string.IsNullOrWhiteSpace(configuredModel) ? DefaultModel : configuredModel.Trim();
    }

    public bool IsConfigured => !string.IsNullOrWhiteSpace(apiKey);

    public async Task<string> GenerateJsonAsync(string systemPrompt, string userPrompt, object responseSchema, CancellationToken cancellationToken)
    {
        if (!IsConfigured)
        {
            throw new ApiException(StatusCodes.Status503ServiceUnavailable,
                "AI is not configured. Add a GEMINI_API_KEY to the server environment, then restart the API.");
        }

        var modelsToTry = new List<string> { model };
        foreach (var fallback in FallbackModels)
        {
            if (!modelsToTry.Any(m => string.Equals(m, fallback, StringComparison.OrdinalIgnoreCase)))
                modelsToTry.Add(fallback);
        }

        ApiException? lastError = null;

        foreach (var currentModel in modelsToTry)
        {
            for (var attempt = 1; attempt <= MaxAttempts; attempt++)
            {
                try
                {
                    using var request = new HttpRequestMessage(HttpMethod.Post,
                        $"https://generativelanguage.googleapis.com/v1beta/models/{Uri.EscapeDataString(currentModel)}:generateContent");
                    request.Headers.TryAddWithoutValidation("x-goog-api-key", apiKey);

                    var body = new
                    {
                        systemInstruction = new { parts = new[] { new { text = systemPrompt } } },
                        contents = new[]
                        {
                            new { role = "user", parts = new[] { new { text = userPrompt } } }
                        },
                        generationConfig = new
                        {
                            temperature = 0.35,
                            topP = 0.9,
                            maxOutputTokens = 2048,
                            responseMimeType = "application/json",
                            responseSchema
                        }
                    };
                    request.Content = JsonContent.Create(body);

                    using var response = await http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, cancellationToken);
                    var raw = await response.Content.ReadAsStringAsync(cancellationToken);

                    if (response.IsSuccessStatusCode)
                    {
                        return ExtractText(raw);
                    }

                    var (apiStatus, apiMessage) = ReadApiError(raw);
                    logger.LogWarning("Gemini request failed with HTTP {StatusCode} ({ApiStatus}) on {Model}: {ApiMessage}",
                        (int)response.StatusCode, apiStatus, currentModel, apiMessage);

                    var retryable = (int)response.StatusCode >= 500 || response.StatusCode == HttpStatusCode.TooManyRequests || response.StatusCode == HttpStatusCode.NotFound;
                    var mapped = MapApiError(response.StatusCode, apiStatus, apiMessage);
                    lastError = mapped;

                    if (retryable && attempt < MaxAttempts)
                    {
                        await Task.Delay(800 * attempt, cancellationToken);
                        continue;
                    }

                    if (retryable)
                    {
                        break;
                    }

                    throw mapped;
                }
                catch (ApiException ex)
                {
                    lastError = ex;
                    if (ex.StatusCode >= 500 || ex.StatusCode == 429)
                    {
                        if (attempt < MaxAttempts)
                        {
                            await Task.Delay(800 * attempt, cancellationToken);
                            continue;
                        }
                        break;
                    }
                    throw;
                }
                catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
                {
                    throw;
                }
                catch (TaskCanceledException)
                {
                    lastError = new ApiException(StatusCodes.Status504GatewayTimeout, "The AI request timed out. Try again.");
                    if (attempt < MaxAttempts)
                    {
                        await Task.Delay(400, cancellationToken);
                        continue;
                    }
                    break;
                }
                catch (HttpRequestException ex)
                {
                    logger.LogWarning(ex, "Could not reach the Gemini API on {Model}.", currentModel);
                    lastError = new ApiException(StatusCodes.Status504GatewayTimeout,
                        "Could not reach the AI service. Check the server's internet connection and try again.");
                    if (attempt < MaxAttempts)
                    {
                        await Task.Delay(800 * attempt, cancellationToken);
                        continue;
                    }
                    break;
                }
            }
        }

        throw lastError ?? new ApiException(StatusCodes.Status502BadGateway, "The AI service is temporarily unavailable. Try again later.");
    }

    private string ExtractText(string raw)
    {
        GeminiEnvelope? envelope;
        try
        {
            envelope = JsonSerializer.Deserialize<GeminiEnvelope>(raw, JsonOptions);
        }
        catch (JsonException ex)
        {
            logger.LogWarning(ex, "Gemini returned a response that was not valid JSON.");
            throw new ApiException(StatusCodes.Status502BadGateway, "The AI service returned an unexpected response. Try again.");
        }

        if (!string.IsNullOrWhiteSpace(envelope?.PromptFeedback?.BlockReason))
        {
            throw new ApiException(StatusCodes.Status422UnprocessableEntity,
                "The AI could not answer this request. Try rephrasing it.");
        }

        var candidate = envelope?.Candidates?.FirstOrDefault();
        var text = string.Concat(candidate?.Content?.Parts?
            .Where(p => p.Thought != true)
            .Select(p => p.Text) ?? []);

        if (string.IsNullOrWhiteSpace(text))
        {
            if (candidate?.FinishReason is "SAFETY" or "RECITATION" or "BLOCKLIST" or "PROHIBITED_CONTENT" or "SPII")
            {
                throw new ApiException(StatusCodes.Status422UnprocessableEntity,
                    "The AI could not complete this request. Try rephrasing it.");
            }

            throw new ApiException(StatusCodes.Status502BadGateway, "The AI returned an empty response. Try again.");
        }

        return text;
    }

    private static (string? Status, string? Message) ReadApiError(string raw)
    {
        try
        {
            using var document = JsonDocument.Parse(raw);
            if (document.RootElement.TryGetProperty("error", out var error))
            {
                var status = error.TryGetProperty("status", out var s) ? s.GetString() : null;
                var message = error.TryGetProperty("message", out var m) ? m.GetString() : null;
                return (status, message);
            }
        }
        catch (JsonException)
        {
            // The body is not JSON. The caller falls back to the HTTP status code.
        }

        return (null, null);
    }

    private static ApiException MapApiError(HttpStatusCode statusCode, string? apiStatus, string? apiMessage)
    {
        var code = (int)statusCode;

        if (code == 429 || string.Equals(apiStatus, "RESOURCE_EXHAUSTED", StringComparison.OrdinalIgnoreCase))
        {
            return new ApiException(StatusCodes.Status429TooManyRequests,
                "The AI service is rate-limited right now. Wait a moment and try again.");
        }

        if (code is 401 or 403 ||
            string.Equals(apiStatus, "PERMISSION_DENIED", StringComparison.OrdinalIgnoreCase) ||
            string.Equals(apiStatus, "UNAUTHENTICATED", StringComparison.OrdinalIgnoreCase) ||
            (apiMessage?.Contains("API key", StringComparison.OrdinalIgnoreCase) ?? false))
        {
            return new ApiException(StatusCodes.Status503ServiceUnavailable,
                "The AI service key is invalid or lacks access. Check the server configuration.");
        }

        if (code == 404)
        {
            return new ApiException(StatusCodes.Status503ServiceUnavailable,
                "The configured AI model is not available. Check GEMINI_MODEL on the server.");
        }

        if (code is >= 400 and < 500)
        {
            return new ApiException(StatusCodes.Status502BadGateway,
                "The AI service rejected the request. Try a different prompt.");
        }

        return new ApiException(StatusCodes.Status502BadGateway,
            "The AI service is temporarily unavailable. Try again later.");
    }

    private sealed class GeminiEnvelope
    {
        public List<GeminiCandidate>? Candidates { get; set; }
        public GeminiPromptFeedback? PromptFeedback { get; set; }
    }

    private sealed class GeminiPromptFeedback
    {
        public string? BlockReason { get; set; }
    }

    private sealed class GeminiCandidate
    {
        public GeminiContent? Content { get; set; }
        public string? FinishReason { get; set; }
    }

    private sealed class GeminiContent
    {
        public List<GeminiPart>? Parts { get; set; }
    }

    private sealed class GeminiPart
    {
        public string? Text { get; set; }
        public bool? Thought { get; set; }
    }
}
