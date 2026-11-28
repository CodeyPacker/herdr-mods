public static int UniqueVisitors(List<string> visitors)
{
    List<string> uniqueNames = new List<string>();
    foreach (string visitor in visitors)
    {
        if (visitor == "" || uniqueNames.Contains(visitor))
        {
            continue;
        }
        uniqueNames.Add(visitor);
    }
    return uniqueNames.Count;
}
