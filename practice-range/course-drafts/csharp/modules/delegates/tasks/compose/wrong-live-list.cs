public static Func<int, int> Compose(List<Func<int, int>> steps)
{
    return value =>
    {
        foreach (Func<int, int> step in steps) value = step(value);
        return value;
    };
}
