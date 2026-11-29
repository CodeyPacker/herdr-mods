public class Settings
{
    public string Theme { get; set; } = "light";
    public int FontSize { get; set; } = 14;
    public string Summary { get; }

    public Settings()
    {
        Summary = $"{Theme} {FontSize}";
    }
}
