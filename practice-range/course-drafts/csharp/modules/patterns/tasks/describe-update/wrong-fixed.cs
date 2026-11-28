public static string Describe(Update update) => update switch
{
    Arrived arrivedUpdate => $"{arrivedUpdate.Count} arrived",
    Finished finishedUpdate => "Soup took 15 min",
    Paused pausedUpdate => $"Paused: {pausedUpdate.Reason}",
    _ => "Other"
};
