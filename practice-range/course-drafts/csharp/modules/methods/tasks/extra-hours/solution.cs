public static double ExtraHours(double bookedHours, double includedHours)
{
    if (bookedHours <= includedHours)
    {
        return 0;
    }
    return bookedHours - includedHours;
}
