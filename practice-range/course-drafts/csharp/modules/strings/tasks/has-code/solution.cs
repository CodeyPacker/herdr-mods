public static bool HasCode(string[] codes, string requestedCode)
{
    foreach (string code in codes)
    {
        if (String.Equals(code, requestedCode, StringComparison.OrdinalIgnoreCase)) return true;
    }
    return false;
}
