public static string Caption(Entry entry)
{
    if (entry is Ready readyEntry)
    {
        if (readyEntry.Minutes == 0) return $"{readyEntry.Title} (no estimate)";
        return $"{readyEntry.Title} ({readyEntry.Minutes} min)";
    }
    if (entry is Blocked blockedEntry) return $"{blockedEntry.Title} blocked: {blockedEntry.Reason}";
    return entry.Title;
}
