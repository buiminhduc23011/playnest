using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TinyArcade.Api.Data;
using TinyArcade.Api.DTOs;
using TinyArcade.Api.Entities;

namespace TinyArcade.Api.Controllers;

[ApiController]
[Route("api/wheel")]
public class WheelController : ControllerBase
{
    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true
    };

    private readonly AppDbContext _db;

    public WheelController(AppDbContext db) => _db = db;

    [HttpGet("configs")]
    public async Task<ActionResult<List<WheelConfigDto>>> GetConfigs()
    {
        var configs = await _db.WheelConfigs
            .OrderByDescending(c => c.IsDefault)
            .ThenBy(c => c.Title)
            .ToListAsync();

        return Ok(configs.Select(ToDto).ToList());
    }

    [HttpPut("configs/{id:guid}")]
    public async Task<ActionResult<WheelConfigDto>> UpdateConfig(Guid id, [FromBody] UpdateWheelConfigRequest req)
    {
        var config = await _db.WheelConfigs.FindAsync(id);
        if (config is null)
            return NotFound(new { message = "Không tìm thấy cấu hình vòng quay." });

        if (string.IsNullOrWhiteSpace(req.Title))
            return BadRequest(new { message = "Tên vòng quay không được để trống." });

        if (req.Segments is null || req.Segments.Count < 2)
            return BadRequest(new { message = "Vòng quay cần ít nhất 2 ô." });

        config.Title = req.Title.Trim();
        config.SegmentsJson = JsonSerializer.Serialize(req.Segments, JsonOpts);

        if (req.IsDefault == true)
        {
            var others = await _db.WheelConfigs.Where(c => c.Id != id && c.IsDefault).ToListAsync();
            foreach (var o in others) o.IsDefault = false;
            config.IsDefault = true;
        }

        await _db.SaveChangesAsync();
        return Ok(ToDto(config));
    }

    private static WheelConfigDto ToDto(WheelConfig c)
    {
        List<WheelSegmentDto> segments;
        try
        {
            segments = JsonSerializer.Deserialize<List<WheelSegmentDto>>(c.SegmentsJson, JsonOpts) ?? new();
        }
        catch
        {
            segments = new();
        }

        return new WheelConfigDto(c.Id, c.Title, segments, c.IsDefault);
    }
}
