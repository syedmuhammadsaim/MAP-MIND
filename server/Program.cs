using System.Text.Json;
using System.Threading.RateLimiting;
using MapMind.Api.Data;
using MapMind.Api.Middleware;
using MapMind.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Optional local file for secrets such as the Gemini API key. It is ignored by Git.
builder.Configuration.AddJsonFile("appsettings.Local.json", optional: true, reloadOnChange: true);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("ConnectionStrings:DefaultConnection is not configured.");

// Local development uses SQL Server. Production on Railway can use a file-based SQLite database.
var useSqlite = !connectionString.Contains("Server=", StringComparison.OrdinalIgnoreCase)
    && (connectionString.Contains("Data Source=", StringComparison.OrdinalIgnoreCase)
        || connectionString.Contains("Filename=", StringComparison.OrdinalIgnoreCase));

builder.Services.AddDbContext<AppDbContext>(options =>
{
    if (useSqlite) options.UseSqlite(connectionString);
    else options.UseSqlServer(connectionString);
});

builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddScoped<IAiDiagramService, AiDiagramService>();
builder.Services.AddHttpClient<GeminiClient>(client =>
{
    client.Timeout = TimeSpan.FromSeconds(60);
});

builder.Services.AddControllers();
builder.Services.Configure<ApiBehaviorOptions>(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        var message = context.ModelState.Values
            .SelectMany(value => value.Errors)
            .Select(error => error.ErrorMessage)
            .FirstOrDefault(text => !string.IsNullOrWhiteSpace(text)) ?? "The request is invalid.";
        return new BadRequestObjectResult(new { message });
    };
});

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>();
if (allowedOrigins is null || allowedOrigins.Length == 0)
{
    allowedOrigins = ["http://localhost:5173", "http://127.0.0.1:5173"];
}

builder.Services.AddCors(options =>
{
    options.AddPolicy("Client", policy => policy
        .WithOrigins(allowedOrigins)
        .AllowAnyHeader()
        .AllowAnyMethod());
});

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("ai", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 20,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
                AutoReplenishment = true
            }));

    options.OnRejected = async (context, cancellationToken) =>
    {
        context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
        context.HttpContext.Response.ContentType = "application/json; charset=utf-8";
        await context.HttpContext.Response.WriteAsync(
            JsonSerializer.Serialize(new { message = "Too many AI requests. Wait a minute and try again." }),
            cancellationToken);
    };
});

var app = builder.Build();

if (useSqlite)
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.EnsureCreatedAsync();
}

app.UseMiddleware<ExceptionMiddleware>();
app.UseCors("Client");
app.UseRateLimiter();
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapControllers();

app.MapGet("/api/health", async (AppDbContext db, GeminiClient gemini, CancellationToken cancellationToken) =>
{
    var databaseOk = false;
    try
    {
        databaseOk = await db.Database.CanConnectAsync(cancellationToken);
    }
    catch
    {
        databaseOk = false;
    }

    return Results.Ok(new
    {
        status = databaseOk ? "ok" : "degraded",
        database = databaseOk,
        aiConfigured = gemini.IsConfigured
    });
});

// Return JSON 404 for unknown API routes instead of the single-page app shell.
app.Map("/api/{**path}", () => Results.NotFound(new { message = "The requested API endpoint was not found." }));

// Serve the built React single-page app from wwwroot when it is present.
var webRoot = app.Environment.WebRootPath ?? Path.Combine(app.Environment.ContentRootPath, "wwwroot");
if (File.Exists(Path.Combine(webRoot, "index.html")))
{
    app.MapFallbackToFile("index.html");
}

app.Run();

public partial class Program;
