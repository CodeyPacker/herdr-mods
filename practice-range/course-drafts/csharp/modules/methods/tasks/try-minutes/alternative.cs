public static bool TryParseMinutes(string text, out int minutes)
{
    int colon = text.IndexOf(':');
    if (colon > 0 && text.Length - colon == 3
        && int.TryParse(text[..colon], out int hours) && hours >= 0
        && int.TryParse(text[(colon + 1)..], out int rest) && rest >= 0 && rest <= 59)
    {
        minutes = hours * 60 + rest;
        return true;
    }
    minutes = 0;
    return false;
}
