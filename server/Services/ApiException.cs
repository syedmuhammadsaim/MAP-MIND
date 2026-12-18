namespace MapMind.Api.Services;

/// <summary>An expected error with a safe message that can be shown to the client.</summary>
public class ApiException(int statusCode, string message) : Exception(message)
{
    public int StatusCode { get; } = statusCode;
}
