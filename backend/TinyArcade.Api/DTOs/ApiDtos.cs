namespace TinyArcade.Api.DTOs;

public record KidProfileDto(
    Guid Id,
    string DisplayName,
    string AvatarEmoji,
    int AgeGroup,
    int TotalStars,
    List<string> UnlockedAvatars,
    DateTime CreatedAt
);

public record CreateProfileRequest(
    string DisplayName,
    string AvatarEmoji,
    int AgeGroup
);

public record UpdateAvatarRequest(string AvatarEmoji);

public record UnlockAvatarRequest(string AvatarEmoji, int Cost);

public record SpendStarsRequest(int Amount, string Reason);

public record EarnStarsRequest(int Amount, string Reason);

public record SubmitGameResultRequest(
    Guid KidProfileId,
    string GameType,
    int Score,
    int StarsEarned,
    int DurationSeconds
);

public record GameResultResponse(
    Guid ScoreId,
    int StarsEarned,
    int NewTotalStars
);

public record LeaderboardEntryDto(
    int Rank,
    Guid KidProfileId,
    string DisplayName,
    string AvatarEmoji,
    string GameType,
    int Score,
    int StarsEarned,
    int DurationSeconds,
    DateTime PlayedAt
);

public record WheelSegmentDto(
    string Id,
    string Label,
    string Color,
    string Emoji,
    int Weight,
    int StarReward = 0
);

public record WheelConfigDto(
    Guid Id,
    string Title,
    List<WheelSegmentDto> Segments,
    bool IsDefault
);

public record UpdateWheelConfigRequest(
    string Title,
    List<WheelSegmentDto> Segments,
    bool? IsDefault
);

public record QuizQuestionDto(
    int Id,
    int AgeGroup,
    string Category,
    string QuestionText,
    string MediaEmoji,
    List<string> Options,
    int CorrectIndex
);
