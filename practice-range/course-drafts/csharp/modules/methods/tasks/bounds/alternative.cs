public static (int Low, int High) Bounds(int[] values, int fallback = 0) =>
    values.Length == 0 ? (fallback, fallback) : (values.Min(), values.Max());
