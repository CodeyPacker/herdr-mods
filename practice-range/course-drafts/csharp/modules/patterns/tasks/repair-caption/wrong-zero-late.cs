public static string Caption(Entry entry) => entry switch
{
    Ready readyEntry => $"{readyEntry.Title} ({readyEntry.Minutes} min)",
    Ready { Minutes: 0 } readyEntry => $"{readyEntry.Title} (no estimate)",
    Blocked blockedEntry => $"{blockedEntry.Title} blocked: {blockedEntry.Reason}",
    _ => entry.Title
};
