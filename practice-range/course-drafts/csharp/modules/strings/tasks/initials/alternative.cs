public static string Initials(string fullName)
{
    string result = "";
    foreach (string word in fullName.Trim().Split(' '))
    {
        if (word.Length == 0) continue;
        result += $"{char.ToUpper(word[0])}.";
    }
    return result;
}
