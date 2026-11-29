public static void RemoveDone(List<string> tasks)
{
    for (int i = tasks.Count - 1; i >= 0; i--)
    {
        if (tasks[i].StartsWith("done:", StringComparison.Ordinal)) tasks.RemoveAt(i);
    }
}
