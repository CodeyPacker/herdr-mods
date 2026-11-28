public static string Caption(Entry entry) => entry switch
{
    Ready readyEntry => $"{readyEntry.Title} ({readyEntry.Minutes} min)",
    _ => entry.Title,
    Blocked blockedEntry => $"{blockedEntry.Title} blocked: {blockedEntry.Reason}"
};
