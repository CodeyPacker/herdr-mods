public static T Largest<T>(List<T> items, T fallback) where T : IComparable<T>
{
    if (items.Count == 0)
    {
        return fallback;
    }
    T largestItem = items[0];
    foreach (T item in items)
    {
        if (item.CompareTo(largestItem) < 0)
        {
            largestItem = item;
        }
    }
    return largestItem;
}
