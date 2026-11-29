public static bool TryParseMinutes(string text, out int minutes)
{
    minutes = 0;
    string[] parts = text.Split(':');
    if (parts.Length != 2 || !int.TryParse(parts[0], out int hours)) return false;
    minutes = hours * 60;
    if (!int.TryParse(parts[1], out int extra) || extra > 59) return false;
    minutes += extra;
    return true;
}
