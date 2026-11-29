public static int ParsePort(string text)
{
    int port;
    try
    {
        port = int.Parse(text);
    }
    catch (OverflowException)
    {
        throw new ArgumentOutOfRangeException(nameof(text), "A port must be 1 to 65535.");
    }
    if (port < 1 || port > 65535) throw new ArgumentOutOfRangeException(nameof(text), "A port must be 1 to 65535.");
    return port;
}
