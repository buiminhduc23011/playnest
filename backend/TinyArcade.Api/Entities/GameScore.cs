namespace TinyArcade.Api.Entities;

public class GameScore
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid KidProfileId { get; set; }
    public KidProfile? KidProfile { get; set; }

    public string GameType { get; set; } = string.Empty;
    public int Score { get; set; }
    public int StarsEarned { get; set; }
    public int DurationSeconds { get; set; }
    public DateTime PlayedAt { get; set; } = DateTime.UtcNow;
}
