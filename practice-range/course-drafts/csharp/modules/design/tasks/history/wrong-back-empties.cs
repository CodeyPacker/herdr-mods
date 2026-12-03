public class History
{
    private readonly List<string> pages = new List<string>();

    public int Count => pages.Count;

    public string Current
    {
        get
        {
            if (pages.Count == 0)
            {
                return "";
            }
            return pages[pages.Count - 1];
        }
    }

    public void Visit(string page)
    {
        pages.Add(page);
    }

    public bool Back()
    {
        if (pages.Count == 0)
        {
            return false;
        }
        pages.RemoveAt(pages.Count - 1);
        return true;
    }
}
