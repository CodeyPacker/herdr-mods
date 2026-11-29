public static void RemoveDone(List<string> tasks)
{
    for (int i = 0; i < tasks.Count; i++)
    {
        if (tasks[i].StartsWith("done:", StringComparison.Ordinal)) tasks.RemoveAt(i);
    }
}
