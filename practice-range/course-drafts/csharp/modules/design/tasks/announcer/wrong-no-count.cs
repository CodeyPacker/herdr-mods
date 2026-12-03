public class Announcer
{
    private readonly IFormatter formatter;

    public int Sent { get; private set; }

    public Announcer(IFormatter formatter)
    {
        this.formatter = formatter;
    }

    public string Announce(string text)
    {
        return formatter.Format(text);
    }
}

public class Framed : IFormatter
{
    public string Format(string text)
    {
        return $"[{text}]";
    }
}
