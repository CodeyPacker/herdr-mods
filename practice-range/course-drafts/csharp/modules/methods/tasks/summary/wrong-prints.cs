public static int Total(int appleCount, int pearCount)
{
    return appleCount + pearCount;
}

public static void Summary(int appleCount, int pearCount)
{
    Console.WriteLine($"apples: {appleCount}, pears: {pearCount}, total: {Total(appleCount, pearCount)}");
}
