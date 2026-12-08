namespace TinyArcade.Api.Entities;

public class WheelConfig
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Title { get; set; } = string.Empty;
    public string SegmentsJson { get; set; } = "[]";
    public bool IsDefault { get; set; }
}
