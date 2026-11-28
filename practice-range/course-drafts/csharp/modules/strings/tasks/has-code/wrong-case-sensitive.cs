public static bool HasCode(string[] codes, string requestedCode)
{
    foreach (string code in codes) if (code == requestedCode) return true;
    return false;
}
