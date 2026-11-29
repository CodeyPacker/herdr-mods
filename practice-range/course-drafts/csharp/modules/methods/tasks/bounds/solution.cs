public static (int Low, int High) Bounds(int[] values, int fallback = 0)
{
    if (values.Length == 0) return (fallback, fallback);
    int low = values[0], high = values[0];
    foreach (int value in values)
    {
        if (value < low) low = value;
        if (value > high) high = value;
    }
    return (low, high);
}
