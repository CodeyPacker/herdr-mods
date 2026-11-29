public class Settings
{
    private readonly string theme = "light";
    private readonly int fontSize = 14;

    public string Theme { get => theme; init => theme = value; }
    public int FontSize { get => fontSize; init => fontSize = value; }
    public string Summary { get { return Theme + " " + FontSize; } }
}
