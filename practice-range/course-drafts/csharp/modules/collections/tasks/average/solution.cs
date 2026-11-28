public static double Average(List<int> workoutMinutes)
{
    if (workoutMinutes.Count == 0)
    {
        return 0;
    }
    double totalMinutes = 0;
    foreach (int durationMinutes in workoutMinutes)
    {
        totalMinutes = totalMinutes + durationMinutes;
    }
    return totalMinutes / workoutMinutes.Count;
}
