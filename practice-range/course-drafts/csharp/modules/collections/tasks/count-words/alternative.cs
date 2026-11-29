public static Dictionary<string, int> CountWords(string[] words)
{
    var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
    foreach (string word in words)
    {
        if (counts.ContainsKey(word)) counts[word]++;
        else counts.Add(word, 1);
    }
    return counts;
}
