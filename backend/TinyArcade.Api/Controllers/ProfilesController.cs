using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TinyArcade.Api.Data;
using TinyArcade.Api.DTOs;
using TinyArcade.Api.Entities;

namespace TinyArcade.Api.Controllers;

[ApiController]
[Route("api/profiles")]
public class ProfilesController : ControllerBase
{
    private readonly AppDbContext _db;

    public ProfilesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<List<KidProfileDto>>> GetAll()
    {
        var profiles = await _db.KidProfiles
            .OrderBy(p => p.CreatedAt)
            .ToListAsync();

        return Ok(profiles.Select(ToDto).ToList());
    }

    [HttpPost]
    public async Task<ActionResult<KidProfileDto>> Create([FromBody] CreateProfileRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.DisplayName))
            return BadRequest(new { message = "Tên bé không được để trống." });

        var avatar = string.IsNullOrWhiteSpace(req.AvatarEmoji) ? "🥭" : req.AvatarEmoji.Trim();
        var defaultUnlocked = new List<string> { "🥭", "🧚‍♀️", "🐰", "🦄", "🐱", "🎀" };
        if (!defaultUnlocked.Contains(avatar))
            defaultUnlocked.Add(avatar);

        var profile = new KidProfile
        {
            Id = Guid.NewGuid(),
            DisplayName = req.DisplayName.Trim(),
            AvatarEmoji = avatar,
            AgeGroup = req.AgeGroup == 2 ? 2 : 1,
            TotalStars = 80,
            UnlockedAvatarsJson = JsonSerializer.Serialize(defaultUnlocked),
            CreatedAt = DateTime.UtcNow
        };

        _db.KidProfiles.Add(profile);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetAll), new { id = profile.Id }, ToDto(profile));
    }

    [HttpPut("{id:guid}/avatar")]
    public async Task<ActionResult<KidProfileDto>> UpdateAvatar(Guid id, [FromBody] UpdateAvatarRequest req)
    {
        var profile = await _db.KidProfiles.FindAsync(id);
        if (profile is null)
            return NotFound(new { message = "Không tìm thấy hồ sơ bé." });

        var unlocked = ParseUnlocked(profile.UnlockedAvatarsJson);
        if (!unlocked.Contains(req.AvatarEmoji))
            return BadRequest(new { message = "Bé chưa mở khóa Avatar này." });

        profile.AvatarEmoji = req.AvatarEmoji;
        await _db.SaveChangesAsync();

        return Ok(ToDto(profile));
    }

    [HttpPost("{id:guid}/unlock")]
    public async Task<ActionResult<KidProfileDto>> UnlockAvatar(Guid id, [FromBody] UnlockAvatarRequest req)
    {
        var profile = await _db.KidProfiles.FindAsync(id);
        if (profile is null)
            return NotFound(new { message = "Không tìm thấy hồ sơ bé." });

        if (req.Cost < 0)
            return BadRequest(new { message = "Giá mở khóa không hợp lệ." });

        var unlocked = ParseUnlocked(profile.UnlockedAvatarsJson);
        if (unlocked.Contains(req.AvatarEmoji))
            return Ok(ToDto(profile));

        if (profile.TotalStars < req.Cost)
            return BadRequest(new { message = "Bé chưa đủ Sao để mở khóa Avatar này!" });

        profile.TotalStars -= req.Cost;
        unlocked.Add(req.AvatarEmoji);
        profile.UnlockedAvatarsJson = JsonSerializer.Serialize(unlocked);
        profile.AvatarEmoji = req.AvatarEmoji;

        await _db.SaveChangesAsync();
        return Ok(ToDto(profile));
    }

    [HttpPost("{id:guid}/spend-stars")]
    public async Task<ActionResult<KidProfileDto>> SpendStars(Guid id, [FromBody] SpendStarsRequest req)
    {
        var profile = await _db.KidProfiles.FindAsync(id);
        if (profile is null)
            return NotFound(new { message = "Không tìm thấy hồ sơ bé." });

        if (req.Amount <= 0)
            return BadRequest(new { message = "Số sao không hợp lệ." });

        if (profile.TotalStars < req.Amount)
            return BadRequest(new { message = "Bé không đủ Sao!" });

        profile.TotalStars -= req.Amount;
        await _db.SaveChangesAsync();

        return Ok(ToDto(profile));
    }

    [HttpPost("{id:guid}/earn-stars")]
    public async Task<ActionResult<KidProfileDto>> EarnStars(Guid id, [FromBody] EarnStarsRequest req)
    {
        var profile = await _db.KidProfiles.FindAsync(id);
        if (profile is null)
            return NotFound(new { message = "Không tìm thấy hồ sơ bé." });

        if (req.Amount <= 0 || req.Amount > 200)
            return BadRequest(new { message = "Số sao thưởng không hợp lệ." });

        profile.TotalStars += req.Amount;
        await _db.SaveChangesAsync();

        return Ok(ToDto(profile));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var profile = await _db.KidProfiles.FindAsync(id);
        if (profile is null)
            return NotFound(new { message = "Không tìm thấy hồ sơ bé." });

        _db.KidProfiles.Remove(profile);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static List<string> ParseUnlocked(string json)
    {
        try
        {
            return JsonSerializer.Deserialize<List<string>>(json) ?? new List<string> { "🐰" };
        }
        catch
        {
            return new List<string> { "🐰" };
        }
    }

    private static KidProfileDto ToDto(KidProfile p) => new(
        p.Id,
        p.DisplayName,
        p.AvatarEmoji,
        p.AgeGroup,
        p.TotalStars,
        ParseUnlocked(p.UnlockedAvatarsJson),
        p.CreatedAt
    );
}
