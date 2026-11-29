public class Settings
{
    public string Theme { get; init; } = "light";
    public int FontSize { get; init; } = 14;
    public string Summary => $"{Theme} {FontSize}";
}
