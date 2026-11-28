public static string JoinNames(List<string> names)
{
    List<string> cleanedNames = new List<string>();
    for (int i = 0; i < names.Count; i++)
    {
        string name = names[i];
        if (name.Trim().Length > 0) cleanedNames.Add(name.Trim());
    }
    return String.Join(", ", cleanedNames);
}
