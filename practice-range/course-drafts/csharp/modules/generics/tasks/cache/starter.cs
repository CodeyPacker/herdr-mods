public class Cache<TKey, TValue> where TKey : notnull
{
    public int Count => 0;

    public TValue GetOrAdd(TKey key, Func<TKey, TValue> create)
    {
        return create(key);
    }
}
