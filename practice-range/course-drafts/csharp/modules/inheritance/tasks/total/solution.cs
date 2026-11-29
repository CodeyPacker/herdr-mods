public static decimal Total(List<object> items)
{
    decimal total = 0;
    foreach (object item in items)
    {
        if (item is IPriced priced) total += priced.Price;
    }
    return total;
}
