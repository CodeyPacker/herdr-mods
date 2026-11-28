public static string Describe(Update update) => update switch
{
    Arrived arrivedUpdate => $"{arrivedUpdate.Count} arrived",
    Finished finishedUpdate => "Finished",
    _ => "Other"
};
