public class History
{
    private readonly List<string> earlier = new List<string>();
    private string current = "";
    private bool any;

    public int Count => any ? earlier.Count + 1 : 0;

    public string Current => current;

    public void Visit(string page)
    {
        if (any)
        {
            earlier.Add(current);
        }
        current = page;
        any = true;
    }

    public bool Back()
    {
        if (earlier.Count == 0)
        {
            return false;
        }
        current = earlier[earlier.Count - 1];
        earlier.RemoveAt(earlier.Count - 1);
        return true;
    }
}
