using System.ComponentModel.DataAnnotations;

namespace MapMind.Api.DTOs;

public class SaveProjectRequest
{
    [Required(ErrorMessage = "A diagram title is required.")]
    [StringLength(160, MinimumLength = 1, ErrorMessage = "The title must be between 1 and 160 characters.")]
    public string Title { get; set; } = string.Empty;

    [StringLength(1000, ErrorMessage = "The description must be 1000 characters or fewer.")]
    public string? Description { get; set; }

    [Required(ErrorMessage = "A diagram type is required.")]
    [StringLength(32)]
    public string DiagramType { get; set; } = "flowchart";

    [Required(ErrorMessage = "Diagram data is required.")]
    public DiagramDto? Diagram { get; set; }
}

public class ProjectSummaryDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string DiagramType { get; set; } = "flowchart";
    public int NodeCount { get; set; }
    public int EdgeCount { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class ProjectDetailDto : ProjectSummaryDto
{
    public DiagramDto Diagram { get; set; } = new();
}
