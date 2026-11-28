public static string DueText(int? daysUntilDue)
{
    int count = daysUntilDue ?? 0;
    if (count == 0)
    {
        return "no due date";
    }
    if (count == 1)
    {
        return "due tomorrow";
    }
    return $"due in {count} days";
}
