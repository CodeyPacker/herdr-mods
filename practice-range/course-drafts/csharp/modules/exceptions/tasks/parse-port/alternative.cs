public static int ParsePort(string text)
{
    try
    {
        int port = int.Parse(text);
        return port >= 1 && port <= 65535 ? port : throw new ArgumentOutOfRangeException(nameof(text));
    }
    catch (OverflowException error)
    {
        throw new ArgumentOutOfRangeException(nameof(text), error.Message);
    }
}
