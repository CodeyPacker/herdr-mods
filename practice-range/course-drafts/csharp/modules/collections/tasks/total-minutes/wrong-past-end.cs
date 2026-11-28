public static int TotalMinutes(int[] workoutMinutes)
{
    int totalMinutes = 0;
    for (int i = 0; i <= workoutMinutes.Length; i++)
    {
        totalMinutes = totalMinutes + workoutMinutes[i];
    }
    return totalMinutes;
}
