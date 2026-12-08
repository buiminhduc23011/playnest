namespace TinyArcade.Api.Entities;

public class QuizQuestion
{
    public int Id { get; set; }
    /// <summary>1 = 6-7 tuổi, 2 = 8-10 tuổi</summary>
    public int AgeGroup { get; set; } = 1;
    public string Category { get; set; } = string.Empty;
    public string QuestionText { get; set; } = string.Empty;
    public string MediaEmoji { get; set; } = "❓";
    public string OptionsJson { get; set; } = "[]";
    public int CorrectIndex { get; set; }
}
