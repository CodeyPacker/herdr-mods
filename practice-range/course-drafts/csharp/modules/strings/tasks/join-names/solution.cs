public static string JoinNames(List<string> names)
{
    List<string> cleanedNames = new List<string>();
    foreach (string name in names)
    {
        string trimmedName = name.Trim();
        if (trimmedName.Length > 0) cleanedNames.Add(trimmedName);
    }
    return String.Join(", ", cleanedNames);
}
