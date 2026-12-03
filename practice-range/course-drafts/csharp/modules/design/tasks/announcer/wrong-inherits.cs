public class Announcer : Loud
{
    public int Sent { get; private set; }

    public Announcer(IFormatter formatter)
    {
    }

    public string Announce(string text)
    {
        Sent = Sent + 1;
        return Format(text);
    }
}

public class Framed : IFormatter
{
    public string Format(string text)
    {
        return $"[{text}]";
    }
}
