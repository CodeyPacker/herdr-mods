public static string DueText(int? daysUntilDue)
{
    if (daysUntilDue == null)
    {
        return "no due date";
    }
    if (daysUntilDue == 0)
    {
        return "due today";
    }
    if (daysUntilDue == 1)
    {
        return "due tomorrow";
    }
    return $"due in {daysUntilDue} days";
}
