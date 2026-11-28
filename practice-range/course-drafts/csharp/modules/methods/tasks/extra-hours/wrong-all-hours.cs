public static double ExtraHours(double bookedHours, double includedHours)
{
    if (bookedHours > includedHours)
    {
        return bookedHours;
    }
    return 0;
}
