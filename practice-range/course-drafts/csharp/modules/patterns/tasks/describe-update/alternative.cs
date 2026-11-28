public static string Describe(Update update)
{
    if (update is Arrived arrivedUpdate) return $"{arrivedUpdate.Count} arrived";
    if (update is Finished finishedUpdate) return finishedUpdate.Title + " took " + finishedUpdate.Minutes + " min";
    if (update is Paused pausedUpdate) return "Paused: " + pausedUpdate.Reason;
    return "Other";
}
