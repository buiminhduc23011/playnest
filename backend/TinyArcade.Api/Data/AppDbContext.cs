using Microsoft.EntityFrameworkCore;
using TinyArcade.Api.Entities;

namespace TinyArcade.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<KidProfile> KidProfiles => Set<KidProfile>();
    public DbSet<GameScore> GameScores => Set<GameScore>();
    public DbSet<WheelConfig> WheelConfigs => Set<WheelConfig>();
    public DbSet<QuizQuestion> QuizQuestions => Set<QuizQuestion>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<KidProfile>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.DisplayName).IsRequired().HasMaxLength(60);
            entity.Property(e => e.AvatarEmoji).IsRequired().HasMaxLength(16);
        });

        modelBuilder.Entity<GameScore>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.GameType).IsRequired().HasMaxLength(50);
            entity.HasOne(e => e.KidProfile)
                  .WithMany(p => p.GameScores)
                  .HasForeignKey(e => e.KidProfileId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<WheelConfig>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(100);
        });

        modelBuilder.Entity<QuizQuestion>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Category).IsRequired().HasMaxLength(50);
            entity.Property(e => e.QuestionText).IsRequired().HasMaxLength(300);
        });
    }
}
