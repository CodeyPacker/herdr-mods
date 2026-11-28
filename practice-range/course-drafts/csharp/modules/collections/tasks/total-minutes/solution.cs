public static int TotalMinutes(int[] workoutMinutes)
{
    int totalMinutes = 0;
    foreach (int durationMinutes in workoutMinutes)
    {
        totalMinutes = totalMinutes + durationMinutes;
    }
    return totalMinutes;
}
