using System.ComponentModel.DataAnnotations;

namespace MapMind.Api.DTOs;

public class GenerateDiagramRequest
{
    [Required(ErrorMessage = "Describe the idea you want to turn into a diagram.")]
    [StringLength(1200, MinimumLength = 3, ErrorMessage = "The prompt must be between 3 and 1200 characters.")]
    public string Prompt { get; set; } = string.Empty;

    public string? DiagramType { get; set; }
}

public class ImproveDiagramRequest
{
    [Required(ErrorMessage = "Describe the change you want.")]
    [StringLength(800, MinimumLength = 2, ErrorMessage = "The instruction must be between 2 and 800 characters.")]
    public string Instruction { get; set; } = string.Empty;

    [Required(ErrorMessage = "The current diagram is required.")]
    public DiagramDto? Diagram { get; set; }
}

public class ExplainDiagramRequest
{
    [Required(ErrorMessage = "The current diagram is required.")]
    public DiagramDto? Diagram { get; set; }

    [StringLength(600, ErrorMessage = "The question must be 600 characters or fewer.")]
    public string? Question { get; set; }
}

public class GenerateDiagramResponse
{
    public DiagramDto Diagram { get; set; } = new();
    public string? Summary { get; set; }
}

public class ExplainDiagramResponse
{
    public string Explanation { get; set; } = string.Empty;
}
