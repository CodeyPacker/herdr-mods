// Supplied contract and two classes that implement it.
public interface IFormatter
{
    string Format(string text);
}

public class Plain : IFormatter
{
    public string Format(string text)
    {
        return text;
    }
}

public class Loud : IFormatter
{
    public string Format(string text)
    {
        return text.ToUpperInvariant() + "!";
    }
}
