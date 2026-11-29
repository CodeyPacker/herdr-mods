public static string Initials(string fullName)
{
    string result = "";
    foreach (string word in fullName.Split(' '))
    {
        result += char.ToUpper(word[0]) + ".";
    }
    return result;
}
