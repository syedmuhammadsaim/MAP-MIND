using System.ComponentModel.DataAnnotations;

namespace MapMind.Api.DTOs;

public class PositionDto
{
    public double X { get; set; }
    public double Y { get; set; }
}

public class DiagramNodeDto
{
    public string Id { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Type { get; set; } = "process";
    public string? Color { get; set; }
    public PositionDto Position { get; set; } = new();
}

public class DiagramEdgeDto
{
    public string Id { get; set; } = string.Empty;
    public string Source { get; set; } = string.Empty;
    public string Target { get; set; } = string.Empty;
    public string? Label { get; set; }
}

public class DiagramDto
{
    public string Title { get; set; } = string.Empty;
    public string DiagramType { get; set; } = "flowchart";
    public List<DiagramNodeDto> Nodes { get; set; } = [];
    public List<DiagramEdgeDto> Edges { get; set; } = [];
}
