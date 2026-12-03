public class History : List<string>
{
    public string Current
    {
        get
        {
            if (Count == 0)
            {
                return "";
            }
            return this[Count - 1];
        }
    }

    public void Visit(string page)
    {
        Add(page);
    }

    public bool Back()
    {
        if (Count < 2)
        {
            return false;
        }
        RemoveAt(Count - 1);
        return true;
    }
}
