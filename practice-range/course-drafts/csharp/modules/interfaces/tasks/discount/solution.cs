public interface IDiscount
{
    int Apply(int price);
}

public class NoDiscount : IDiscount
{
    public int Apply(int price)
    {
        return price;
    }
}

public class AmountOff : IDiscount
{
    public int Amount { get; }

    public AmountOff(int amount)
    {
        Amount = amount;
    }

    public int Apply(int price)
    {
        if (price < Amount)
        {
            return 0;
        }
        return price - Amount;
    }
}

public static class Checkout
{
    public static int Total(List<int> prices, IDiscount discount)
    {
        int total = 0;
        foreach (int price in prices)
        {
            total = total + discount.Apply(price);
        }
        return total;
    }
}
