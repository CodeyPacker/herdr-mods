public static string DueText(int? daysUntilDue)
{
    if (!daysUntilDue.HasValue)
    {
        return "no due date";
    }
    int count = daysUntilDue.Value;
    if (count > 1)
    {
        return "due in " + count + " days";
    }
    return count == 0 ? "due today" : "due tomorrow";
}
