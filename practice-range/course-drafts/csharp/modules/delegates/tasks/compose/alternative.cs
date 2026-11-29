public static Func<int, int> Compose(List<Func<int, int>> steps)
{
    Func<int, int> result = value => value;
    foreach (Func<int, int> step in steps)
    {
        Func<int, int> before = result;
        result = value => step(before(value));
    }
    return result;
}
