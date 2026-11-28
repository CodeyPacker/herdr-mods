public static bool HasCode(string[] codes, string requestedCode)
{
    foreach (string code in codes)
    {
        if (code.IndexOf(requestedCode, StringComparison.OrdinalIgnoreCase) >= 0) return true;
    }
    return false;
}
