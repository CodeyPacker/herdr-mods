public static int UniqueVisitors(List<string> visitors)
{
    HashSet<string> uniqueNames = new HashSet<string>();
    foreach (string visitor in visitors)
    {
        uniqueNames.Add(visitor);
    }
    return uniqueNames.Count;
}
