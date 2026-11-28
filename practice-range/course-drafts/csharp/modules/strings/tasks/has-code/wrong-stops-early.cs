public static bool HasCode(string[] codes, string requestedCode)
{
    if (codes.Length == 0) return false;
    return String.Equals(codes[0], requestedCode, StringComparison.OrdinalIgnoreCase);
}
