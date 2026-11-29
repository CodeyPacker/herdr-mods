public static void RemoveDone(List<string> tasks)
{
    foreach (string task in tasks)
    {
        if (task.StartsWith("done:", StringComparison.Ordinal)) tasks.Remove(task);
    }
}
