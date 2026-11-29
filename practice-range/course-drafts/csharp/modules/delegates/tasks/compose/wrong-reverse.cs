public static Func<int, int> Compose(List<Func<int, int>> steps)
{
    Func<int, int>[] fixedSteps = steps.ToArray();
    return value =>
    {
        for (int i = fixedSteps.Length - 1; i >= 0; i--) value = fixedSteps[i](value);
        return value;
    };
}
