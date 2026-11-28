public static string Describe(Update update) => update switch
{
    Arrived arrivedUpdate => $"{arrivedUpdate.Count} arrived",
    Finished finishedUpdate => $"{finishedUpdate.Title} took {finishedUpdate.Minutes} min",
    Paused pausedUpdate => $"Paused: {pausedUpdate.Reason}",
    _ => "Other"
};
