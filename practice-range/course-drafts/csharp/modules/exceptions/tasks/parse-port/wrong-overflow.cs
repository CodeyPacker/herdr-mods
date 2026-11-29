public static int ParsePort(string text)
{
    int port = int.Parse(text);
    if (port < 1 || port > 65535) throw new ArgumentOutOfRangeException(nameof(text));
    return port;
}
