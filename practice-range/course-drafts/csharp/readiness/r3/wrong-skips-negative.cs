public static List<string> Summaries(List<Update> updates)
{
    List<string> lines = new List<string>();
    foreach (Update update in updates)
    {
        if (update is Arrived arrivedUpdate)
        {
            lines.Add($"{arrivedUpdate.Count} arrived");
        }
        else if (update is Finished finishedUpdate && finishedUpdate.Minutes >= 0)
        {
            lines.Add($"{finishedUpdate.Title}: {finishedUpdate.Minutes} min");
        }
    }
    return lines;
}
