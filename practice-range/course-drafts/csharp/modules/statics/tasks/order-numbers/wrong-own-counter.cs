public class Order
{
    private int made;

    public static int Count { get; private set; }

    public string Item { get; }
    public int Number { get; }

    public Order(string item)
    {
        Item = item;
        Count = Count + 1;
        made = made + 1;
        Number = made;
    }
}
