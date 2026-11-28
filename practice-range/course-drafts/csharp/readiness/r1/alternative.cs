public static int FinalCount(int startingCount, List<int> changes)
{
    for (int i = 0; i < changes.Count; i++)
    {
        if (changes[i] < 0)
        {
            continue;
        }
        startingCount += changes[i];
    }
    return startingCount;
}

public static double AverageChange(List<int> changes)
{
    int total = 0;
    for (int i = 0; i < changes.Count; i++)
    {
        total += changes[i];
    }
    return changes.Count > 0 ? (double)total / changes.Count : 0;
}
