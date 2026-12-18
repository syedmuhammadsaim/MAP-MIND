using MapMind.Api.DTOs;
using MapMind.Api.Services;
using Microsoft.AspNetCore.Mvc;

namespace MapMind.Api.Controllers;

[ApiController]
[Route("api/projects")]
public class ProjectsController(IProjectService projects) : ControllerBase
{
    private const string GuestHeader = "X-Guest-Id";

    [HttpGet]
    public async Task<ActionResult<List<ProjectSummaryDto>>> GetAll([FromQuery] string? search, CancellationToken cancellationToken)
    {
        var result = await projects.GetAllAsync(ResolveGuestId(), search, cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<ProjectDetailDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var project = await projects.GetByIdAsync(id, ResolveGuestId(), cancellationToken);
        return project is null ? NotFound(new { message = "Project not found." }) : Ok(project);
    }

    [HttpPost]
    [RequestSizeLimit(131_072)]
    public async Task<ActionResult<ProjectDetailDto>> Create([FromBody] SaveProjectRequest request, CancellationToken cancellationToken)
    {
        var created = await projects.CreateAsync(ResolveGuestId(), request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpPut("{id:guid}")]
    [RequestSizeLimit(131_072)]
    public async Task<ActionResult<ProjectDetailDto>> Update(Guid id, [FromBody] SaveProjectRequest request, CancellationToken cancellationToken)
    {
        var updated = await projects.UpdateAsync(id, ResolveGuestId(), request, cancellationToken);
        return updated is null ? NotFound(new { message = "Project not found." }) : Ok(updated);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var deleted = await projects.DeleteAsync(id, ResolveGuestId(), cancellationToken);
        return deleted ? NoContent() : NotFound(new { message = "Project not found." });
    }

    /// <summary>
    /// Each browser gets its own guest workspace id. Requests without a valid id share the "public" workspace.
    /// </summary>
    private string ResolveGuestId()
    {
        var raw = Request.Headers[GuestHeader].ToString().Trim();
        if (raw.Length is > 0 and <= 64 && raw.All(c => char.IsLetterOrDigit(c) || c is '-' or '_'))
        {
            return raw;
        }
        return "public";
    }
}
