public static bool HasCode(string[] codes, string requestedCode)
{
    for (int i = 0; i < codes.Length; i++)
    {
        bool equal = StringComparer.OrdinalIgnoreCase.Equals(codes[i], requestedCode);
        if (equal) return true;
    }
    return false;
}
