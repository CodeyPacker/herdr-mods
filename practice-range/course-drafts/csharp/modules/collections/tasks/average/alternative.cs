public static double Average(List<int> workoutMinutes)
{
    int totalMinutes = 0;
    for (int i = 0; i < workoutMinutes.Count; i++)
    {
        totalMinutes = totalMinutes + workoutMinutes[i];
    }
    if (workoutMinutes.Count > 0)
    {
        return (double)totalMinutes / workoutMinutes.Count;
    }
    return 0;
}
