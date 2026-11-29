public static string Initials(string fullName)
{
    string result = "";
    foreach (string word in fullName.Split(' ', StringSplitOptions.RemoveEmptyEntries))
    {
        result += char.ToUpper(word[0]) + '.';
    }
    return result;
}
