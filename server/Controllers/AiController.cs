using MapMind.Api.DTOs;
using MapMind.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace MapMind.Api.Controllers;

[ApiController]
[Route("api/ai")]
[EnableRateLimiting("ai")]
public class AiController(IAiDiagramService ai) : ControllerBase
{
    [HttpPost("generate")]
    [RequestSizeLimit(16_384)]
    public async Task<ActionResult<GenerateDiagramResponse>> Generate([FromBody] GenerateDiagramRequest request, CancellationToken cancellationToken)
    {
        var result = await ai.GenerateAsync(request, cancellationToken);
        return Ok(result);
    }

    [HttpPost("improve")]
    [RequestSizeLimit(262_144)]
    public async Task<ActionResult<GenerateDiagramResponse>> Improve([FromBody] ImproveDiagramRequest request, CancellationToken cancellationToken)
    {
        var result = await ai.ImproveAsync(request, cancellationToken);
        return Ok(result);
    }

    [HttpPost("explain")]
    [RequestSizeLimit(262_144)]
    public async Task<ActionResult<ExplainDiagramResponse>> Explain([FromBody] ExplainDiagramRequest request, CancellationToken cancellationToken)
    {
        var result = await ai.ExplainAsync(request, cancellationToken);
        return Ok(result);
    }
}
