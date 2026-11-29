public static Dictionary<string, int> CountWords(string[] words)
{
    var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
    foreach (string word in words)
    {
        counts[word]++;
    }
    return counts;
}
