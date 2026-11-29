public class Cache<TKey, TValue> where TKey : notnull
{
    private readonly List<KeyValuePair<TKey, TValue>> entries = new();

    public int Count => entries.Count;

    public TValue GetOrAdd(TKey key, Func<TKey, TValue> create)
    {
        foreach (var entry in entries)
        {
            if (EqualityComparer<TKey>.Default.Equals(entry.Key, key)) return entry.Value;
        }
        TValue value = create(key);
        entries.Add(new KeyValuePair<TKey, TValue>(key, value));
        return value;
    }
}
