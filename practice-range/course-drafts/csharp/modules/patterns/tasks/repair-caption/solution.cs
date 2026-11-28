public static string Caption(Entry entry) => entry switch
{
    Ready { Minutes: 0 } readyEntry => $"{readyEntry.Title} (no estimate)",
    Ready readyEntry => $"{readyEntry.Title} ({readyEntry.Minutes} min)",
    Blocked blockedEntry => $"{blockedEntry.Title} blocked: {blockedEntry.Reason}",
    _ => entry.Title
};
