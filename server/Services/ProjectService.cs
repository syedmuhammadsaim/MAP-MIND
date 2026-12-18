using System.Text.Json;
using MapMind.Api.Data;
using MapMind.Api.DTOs;
using MapMind.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace MapMind.Api.Services;

public interface IProjectService
{
    Task<List<ProjectSummaryDto>> GetAllAsync(string guestId, string? search, CancellationToken cancellationToken);
    Task<ProjectDetailDto?> GetByIdAsync(Guid id, string guestId, CancellationToken cancellationToken);
    Task<ProjectDetailDto> CreateAsync(string guestId, SaveProjectRequest request, CancellationToken cancellationToken);
    Task<ProjectDetailDto?> UpdateAsync(Guid id, string guestId, SaveProjectRequest request, CancellationToken cancellationToken);
    Task<bool> DeleteAsync(Guid id, string guestId, CancellationToken cancellationToken);
}

public class ProjectService(AppDbContext db) : IProjectService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task<List<ProjectSummaryDto>> GetAllAsync(string guestId, string? search, CancellationToken cancellationToken)
    {
        var query = db.Projects.AsNoTracking().Where(p => p.GuestId == guestId);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            if (term.Length > 100) term = term[..100];
            query = query.Where(p =>
                p.Title.Contains(term) ||
                p.Description.Contains(term) ||
                p.DiagramType.Contains(term));
        }

        var projects = await query
            .OrderByDescending(p => p.UpdatedAt)
            .Take(200)
            .ToListAsync(cancellationToken);

        return projects.Select(ToSummary).ToList();
    }

    public async Task<ProjectDetailDto?> GetByIdAsync(Guid id, string guestId, CancellationToken cancellationToken)
    {
        var project = await db.Projects.AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == id && p.GuestId == guestId, cancellationToken);
        return project is null ? null : ToDetail(project);
    }

    public async Task<ProjectDetailDto> CreateAsync(string guestId, SaveProjectRequest request, CancellationToken cancellationToken)
    {
        var (diagram, diagramType) = PrepareDiagram(request);
        var now = DateTime.UtcNow;

        var project = new Project
        {
            Id = Guid.NewGuid(),
            GuestId = guestId,
            Title = request.Title.Trim(),
            Description = request.Description?.Trim() ?? string.Empty,
            DiagramType = diagramType,
            DiagramData = JsonSerializer.Serialize(diagram, JsonOptions),
            CreatedAt = now,
            UpdatedAt = now
        };

        db.Projects.Add(project);
        await db.SaveChangesAsync(cancellationToken);
        return ToDetail(project);
    }

    public async Task<ProjectDetailDto?> UpdateAsync(Guid id, string guestId, SaveProjectRequest request, CancellationToken cancellationToken)
    {
        var project = await db.Projects.FirstOrDefaultAsync(p => p.Id == id && p.GuestId == guestId, cancellationToken);
        if (project is null) return null;

        var (diagram, diagramType) = PrepareDiagram(request);
        project.Title = request.Title.Trim();
        project.Description = request.Description?.Trim() ?? string.Empty;
        project.DiagramType = diagramType;
        project.DiagramData = JsonSerializer.Serialize(diagram, JsonOptions);
        project.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync(cancellationToken);
        return ToDetail(project);
    }

    public async Task<bool> DeleteAsync(Guid id, string guestId, CancellationToken cancellationToken)
    {
        var project = await db.Projects.FirstOrDefaultAsync(p => p.Id == id && p.GuestId == guestId, cancellationToken);
        if (project is null) return false;

        db.Projects.Remove(project);
        await db.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static (DiagramDto Diagram, string DiagramType) PrepareDiagram(SaveProjectRequest request)
    {
        if (!DiagramValidator.TryNormalizeDiagramType(request.DiagramType, out var diagramType))
        {
            throw new ApiException(StatusCodes.Status400BadRequest, "Unknown diagram type.");
        }

        if (!DiagramValidator.TryNormalize(request.Diagram, allowEmpty: true, out var diagram, out var error))
        {
            throw new ApiException(StatusCodes.Status400BadRequest, error);
        }

        diagram.DiagramType = diagramType;
        diagram.Title = request.Title.Trim();
        return (diagram, diagramType);
    }

    private static ProjectSummaryDto ToSummary(Project project)
    {
        var (nodeCount, edgeCount) = CountDiagram(project.DiagramData);
        return new ProjectSummaryDto
        {
            Id = project.Id,
            Title = project.Title,
            Description = project.Description,
            DiagramType = project.DiagramType,
            NodeCount = nodeCount,
            EdgeCount = edgeCount,
            CreatedAt = project.CreatedAt,
            UpdatedAt = project.UpdatedAt
        };
    }

    private static ProjectDetailDto ToDetail(Project project)
    {
        var summary = ToSummary(project);
        var parsed = DiagramValidator.Deserialize(project.DiagramData);
        var diagram = DiagramValidator.TryNormalize(parsed, allowEmpty: true, out var normalized, out _)
            ? normalized
            : new DiagramDto();

        diagram.Title = project.Title;
        diagram.DiagramType = project.DiagramType;

        return new ProjectDetailDto
        {
            Id = summary.Id,
            Title = summary.Title,
            Description = summary.Description,
            DiagramType = summary.DiagramType,
            NodeCount = summary.NodeCount,
            EdgeCount = summary.EdgeCount,
            CreatedAt = summary.CreatedAt,
            UpdatedAt = summary.UpdatedAt,
            Diagram = diagram
        };
    }

    private static (int Nodes, int Edges) CountDiagram(string json)
    {
        try
        {
            using var document = JsonDocument.Parse(json);
            var root = document.RootElement;
            var nodes = root.TryGetProperty("nodes", out var n) && n.ValueKind == JsonValueKind.Array ? n.GetArrayLength() : 0;
            var edges = root.TryGetProperty("edges", out var e) && e.ValueKind == JsonValueKind.Array ? e.GetArrayLength() : 0;
            return (nodes, edges);
        }
        catch (JsonException)
        {
            return (0, 0);
        }
    }
}
