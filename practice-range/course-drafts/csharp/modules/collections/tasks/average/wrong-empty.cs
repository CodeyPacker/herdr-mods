public static double Average(List<int> workoutMinutes)
{
    double totalMinutes = 0;
    foreach (int durationMinutes in workoutMinutes)
    {
        totalMinutes = totalMinutes + durationMinutes;
    }
    return totalMinutes / workoutMinutes.Count;
}
