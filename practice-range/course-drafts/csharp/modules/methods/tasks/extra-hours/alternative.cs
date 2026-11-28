public static double ExtraHours(double bookedHours, double includedHours)
{
    double beyond = bookedHours - includedHours;
    if (beyond < 0)
    {
        beyond = 0;
    }
    return beyond;
}
