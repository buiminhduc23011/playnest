using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TinyArcade.Api.Data;
using TinyArcade.Api.DTOs;

namespace TinyArcade.Api.Controllers;

[ApiController]
[Route("api/quiz")]
public class QuizController : ControllerBase
{
    private readonly AppDbContext _db;

    public QuizController(AppDbContext db) => _db = db;

    [HttpGet("questions")]
    public async Task<ActionResult<List<QuizQuestionDto>>> GetQuestions(
        [FromQuery] int ageGroup = 1,
        [FromQuery] int count = 10)
    {
        var validAge = ageGroup == 2 ? 2 : 1;
        var validCount = Math.Clamp(count, 1, 30);

        var allForAge = await _db.QuizQuestions
            .Where(q => q.AgeGroup == validAge)
            .ToListAsync();

        var randomized = allForAge
            .OrderBy(_ => Random.Shared.Next())
            .Take(validCount)
            .Select(q => new QuizQuestionDto(
                q.Id,
                q.AgeGroup,
                q.Category,
                q.QuestionText,
                q.MediaEmoji,
                JsonSerializer.Deserialize<List<string>>(q.OptionsJson) ?? new List<string>(),
                q.CorrectIndex
            ))
            .ToList();

        return Ok(randomized);
    }
}
