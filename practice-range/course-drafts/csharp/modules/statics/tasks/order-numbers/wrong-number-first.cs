public class Order
{
    public static int Count { get; private set; }

    public string Item { get; }
    public int Number { get; }

    public Order(string item)
    {
        Item = item;
        Number = Count;
        Count = Count + 1;
    }
}
