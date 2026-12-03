public class Shelf
{
    private readonly List<string> titles = new List<string>();

    public int Capacity { get; }

    public Shelf(int capacity)
    {
        Capacity = capacity;
    }

    public int Count => 0;

    public bool Add(string title)
    {
        return false;
    }

    public string Newest()
    {
        return "";
    }
}
