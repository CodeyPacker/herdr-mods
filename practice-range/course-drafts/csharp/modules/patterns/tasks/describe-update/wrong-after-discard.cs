public static string Describe(Update update) => update switch
{
    Arrived arrivedUpdate => $"{arrivedUpdate.Count} arrived",
    Finished finishedUpdate => $"{finishedUpdate.Title} took {finishedUpdate.Minutes} min",
    _ => "Other",
    Paused pausedUpdate => $"Paused: {pausedUpdate.Reason}"
};
