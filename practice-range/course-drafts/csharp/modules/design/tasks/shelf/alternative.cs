public class Shelf
{
    private readonly List<string> titles = new List<string>();
    private string newest = "";

    public int Capacity { get; }

    public Shelf(int capacity)
    {
        Capacity = capacity;
    }

    public int Count
    {
        get { return titles.Count; }
    }

    public bool Add(string title)
    {
        bool hasRoom = titles.Count < Capacity;
        if (hasRoom)
        {
            titles.Add(title);
            newest = title;
        }
        return hasRoom;
    }

    public string Newest() => newest;
}
