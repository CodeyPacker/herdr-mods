// Supplied types. Only some of them implement IPriced.
public interface IPriced
{
    decimal Price { get; }
}

public class Book : IPriced
{
    public decimal Price { get; init; }
}

public class GiftCard : IPriced
{
    public decimal Price { get; init; }
}

public class Note
{
    public string Text { get; init; } = "";
}
