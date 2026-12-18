using MapMind.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace MapMind.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Project> Projects => Set<Project>();
    public DbSet<AIUsage> AIUsage => Set<AIUsage>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Project>(entity =>
        {
            entity.ToTable("Projects");
            entity.HasKey(p => p.Id);
            entity.Property(p => p.GuestId).HasMaxLength(64).IsRequired();
            entity.Property(p => p.Title).HasMaxLength(160).IsRequired();
            entity.Property(p => p.Description).HasMaxLength(1000).IsRequired();
            entity.Property(p => p.DiagramType).HasMaxLength(32).IsRequired();
            entity.Property(p => p.DiagramData).IsRequired();
            entity.Property(p => p.CreatedAt).IsRequired();
            entity.Property(p => p.UpdatedAt).IsRequired();
            entity.HasIndex(p => new { p.GuestId, p.UpdatedAt });
        });

        modelBuilder.Entity<AIUsage>(entity =>
        {
            entity.ToTable("AIUsage");
            entity.HasKey(u => u.Id);
            entity.Property(u => u.Operation).HasMaxLength(32).IsRequired();
            entity.Property(u => u.DiagramType).HasMaxLength(32);
            entity.Property(u => u.CreatedAt).IsRequired();
            entity.HasIndex(u => u.CreatedAt);
        });
    }
}
