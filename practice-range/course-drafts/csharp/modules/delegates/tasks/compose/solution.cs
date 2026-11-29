public static Func<int, int> Compose(List<Func<int, int>> steps)
{
    Func<int, int>[] fixedSteps = steps.ToArray();
    return value =>
    {
        foreach (Func<int, int> step in fixedSteps) value = step(value);
        return value;
    };
}
