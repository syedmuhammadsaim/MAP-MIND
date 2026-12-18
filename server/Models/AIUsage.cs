namespace MapMind.Api.Models;

public class AIUsage
{
    public long Id { get; set; }
    public string Operation { get; set; } = string.Empty;
    public string? DiagramType { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public bool Success { get; set; }
}
