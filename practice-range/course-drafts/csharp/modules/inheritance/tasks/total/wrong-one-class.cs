public static decimal Total(List<object> items)
{
    decimal total = 0;
    foreach (object item in items)
    {
        if (item is Book book) total += book.Price;
    }
    return total;
}
