public static int Total(int appleCount, int pearCount)
{
    return appleCount + pearCount;
}

public static string Summary(int appleCount, int pearCount)
{
    return $"apples: {appleCount}, pears: {pearCount}, total: {Total(appleCount, pearCount)}";
}
