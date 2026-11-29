public static string Initials(string fullName)
{
    var result = new System.Text.StringBuilder();
    foreach (string word in fullName.Split(' ', StringSplitOptions.RemoveEmptyEntries))
    {
        result.Append(char.ToUpperInvariant(word[0])).Append('.');
    }
    return result.ToString();
}
