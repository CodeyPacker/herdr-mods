public static Dictionary<string, int> CountWords(string[] words)
{
    var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
    foreach (string word in words)
    {
        counts.TryGetValue(word, out int count);
        counts[word] = count + 1;
    }
    return counts;
}
