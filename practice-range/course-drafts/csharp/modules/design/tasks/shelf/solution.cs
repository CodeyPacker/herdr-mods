public class Shelf
{
    private readonly List<string> titles = new List<string>();

    public int Capacity { get; }

    public Shelf(int capacity)
    {
        Capacity = capacity;
    }

    public int Count => titles.Count;

    public bool Add(string title)
    {
        if (titles.Count == Capacity)
        {
            return false;
        }
        titles.Add(title);
        return true;
    }

    public string Newest()
    {
        if (titles.Count == 0)
        {
            return "";
        }
        return titles[titles.Count - 1];
    }
}
