public class Framed : IFormatter
{
    public string Format(string text) => "[" + text + "]";
}

public class Announcer
{
    private readonly IFormatter part;
    private int sent;

    public int Sent => sent;

    public Announcer(IFormatter formatter)
    {
        part = formatter;
    }

    public string Announce(string text)
    {
        string result = part.Format(text);
        sent++;
        return result;
    }
}
