public static string Caption(Entry entry) => entry switch
{
    Ready readyEntry => $"{readyEntry.Title} ({readyEntry.Minutes} min)",
    Blocked blockedEntry => $"{blockedEntry.Title} blocked: {blockedEntry.Reason}",
    _ => entry.Title
};
