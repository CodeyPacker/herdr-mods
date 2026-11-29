public class Cache<TKey, TValue> where TKey : notnull
{
    private static readonly Dictionary<TKey, TValue> values = new();

    public int Count => values.Count;

    public TValue GetOrAdd(TKey key, Func<TKey, TValue> create)
    {
        if (!values.TryGetValue(key, out TValue? value))
        {
            value = create(key);
            values[key] = value;
        }
        return value;
    }
}
