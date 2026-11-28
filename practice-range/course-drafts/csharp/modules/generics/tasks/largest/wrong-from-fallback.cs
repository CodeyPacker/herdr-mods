public static T Largest<T>(List<T> items, T fallback) where T : IComparable<T>
{
    T largestItem = fallback;
    foreach (T item in items)
    {
        if (item.CompareTo(largestItem) > 0)
        {
            largestItem = item;
        }
    }
    return largestItem;
}
