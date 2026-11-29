public static bool TryParseMinutes(string text, out int minutes)
{
    minutes = 0;
    string[] parts = text.Split(':');
    if (parts.Length != 2) return false;
    if (!int.TryParse(parts[0], out int hours) || !int.TryParse(parts[1], out int extra)) return false;
    minutes = hours * 60 + extra;
    return true;
}
