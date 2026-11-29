public static void RemoveDone(List<string> tasks)
{
    tasks.RemoveAll(task => task.StartsWith("done:", StringComparison.Ordinal));
}
