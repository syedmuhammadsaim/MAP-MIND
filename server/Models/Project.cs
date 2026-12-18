namespace MapMind.Api.Models;

public class Project
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string GuestId { get; set; } = "public";
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string DiagramType { get; set; } = "flowchart";
    public string DiagramData { get; set; } = "{}";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
