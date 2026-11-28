public static T Largest<T>(List<T> items, T fallback) where T : IComparable<T>
{
    T largestItem = fallback;
    for (int i = 0; i < items.Count; i++)
    {
        if (i == 0 || largestItem.CompareTo(items[i]) < 0)
        {
            largestItem = items[i];
        }
    }
    return largestItem;
}
