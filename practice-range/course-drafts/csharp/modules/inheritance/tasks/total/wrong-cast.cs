public static decimal Total(List<object> items)
{
    decimal total = 0;
    foreach (object item in items)
    {
        total += ((IPriced)item).Price;
    }
    return total;
}
