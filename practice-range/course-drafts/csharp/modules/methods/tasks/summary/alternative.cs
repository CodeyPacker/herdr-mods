public static int Total(int appleCount, int pearCount) => appleCount + pearCount;

public static string Summary(int appleCount, int pearCount)
{
    int total = Total(appleCount, pearCount);
    return "apples: " + appleCount + ", pears: " + pearCount + ", total: " + total;
}
