public interface IDiscount
{
    int Apply(int price);
}

public class NoDiscount : IDiscount
{
    public int Apply(int price) => price;
}

public class AmountOff : IDiscount
{
    private readonly int amount;

    public AmountOff(int amount)
    {
        this.amount = amount;
    }

    public int Apply(int price) => Math.Max(price - amount, 0);
}

public static class Checkout
{
    public static int Total(List<int> prices, IDiscount discount)
    {
        int total = 0;
        for (int i = 0; i < prices.Count; i++)
        {
            total += discount.Apply(prices[i]);
        }
        return total;
    }
}
