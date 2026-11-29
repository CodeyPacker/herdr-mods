public static int ParsePort(string text)
{
    int port;
    try
    {
        port = int.Parse(text);
    }
    catch (Exception)
    {
        throw new ArgumentOutOfRangeException(nameof(text));
    }
    if (port < 1 || port > 65535) throw new ArgumentOutOfRangeException(nameof(text));
    return port;
}
