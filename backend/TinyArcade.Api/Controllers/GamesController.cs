using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TinyArcade.Api.Data;
using TinyArcade.Api.DTOs;
using TinyArcade.Api.Entities;

namespace TinyArcade.Api.Controllers;

[ApiController]
[Route("api/games")]
public class GamesController : ControllerBase
{
    private readonly AppDbContext _db;

    public GamesController(AppDbContext db) => _db = db;

    [HttpPost("result")]
    public async Task<ActionResult<GameResultResponse>> SubmitResult([FromBody] SubmitGameResultRequest req)
    {
        var profile = await _db.KidProfiles.FindAsync(req.KidProfileId);
        if (profile is null)
            return NotFound(new { message = "Không tìm thấy hồ sơ bé." });

        var starsEarned = Math.Max(0, req.StarsEarned);
        var gameScore = new GameScore
        {
            Id = Guid.NewGuid(),
            KidProfileId = req.KidProfileId,
            GameType = string.IsNullOrWhiteSpace(req.GameType) ? "Unknown" : req.GameType.Trim(),
            Score = Math.Max(0, req.Score),
            StarsEarned = starsEarned,
            DurationSeconds = Math.Max(0, req.DurationSeconds),
            PlayedAt = DateTime.UtcNow
        };

        _db.GameScores.Add(gameScore);
        profile.TotalStars += starsEarned;
        await _db.SaveChangesAsync();

        return Ok(new GameResultResponse(gameScore.Id, starsEarned, profile.TotalStars));
    }

    [HttpGet("leaderboard")]
    public async Task<ActionResult<List<LeaderboardEntryDto>>> GetLeaderboard([FromQuery] string? gameType)
    {
        var query = _db.GameScores
            .Include(g => g.KidProfile)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(gameType) && gameType != "all")
        {
            query = query.Where(g => g.GameType == gameType);
        }

        var topScores = await query
            .OrderByDescending(g => g.Score)
            .ThenBy(g => g.DurationSeconds)
            .ThenByDescending(g => g.PlayedAt)
            .Take(10)
            .ToListAsync();

        var result = topScores.Select((g, index) => new LeaderboardEntryDto(
            Rank: index + 1,
            KidProfileId: g.KidProfileId,
            DisplayName: g.KidProfile?.DisplayName ?? "Bé Ẩn Danh",
            AvatarEmoji: g.KidProfile?.AvatarEmoji ?? "⭐",
            GameType: g.GameType,
            Score: g.Score,
            StarsEarned: g.StarsEarned,
            DurationSeconds: g.DurationSeconds,
            PlayedAt: g.PlayedAt
        )).ToList();

        return Ok(result);
    }
}
