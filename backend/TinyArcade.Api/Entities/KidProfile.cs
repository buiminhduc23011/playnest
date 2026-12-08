namespace TinyArcade.Api.Entities;

public class KidProfile
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string DisplayName { get; set; } = string.Empty;
    public string AvatarEmoji { get; set; } = "🐰";
    /// <summary>1 = 6-7 tuổi, 2 = 8-10 tuổi</summary>
    public int AgeGroup { get; set; } = 1;
    public int TotalStars { get; set; } = 50;
    public string UnlockedAvatarsJson { get; set; } = "[\"🐰\",\"🐻\",\"🐱\",\"🐶\"]";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<GameScore> GameScores { get; set; } = new List<GameScore>();
}
