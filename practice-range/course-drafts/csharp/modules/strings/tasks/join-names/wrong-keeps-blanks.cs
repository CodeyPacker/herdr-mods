public static string JoinNames(List<string> names)
{
    List<string> cleanedNames = new List<string>();
    foreach (string name in names) cleanedNames.Add(name == null ? "" : name.Trim());
    return String.Join(", ", cleanedNames);
}
