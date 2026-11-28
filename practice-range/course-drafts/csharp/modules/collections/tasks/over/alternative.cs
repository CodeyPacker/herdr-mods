public static List<int> Over(int[] workoutMinutes, int limitMinutes)
{
    var longWorkouts = new List<int>();
    for (int i = 0; i < workoutMinutes.Length; i++)
    {
        if (workoutMinutes[i] <= limitMinutes)
        {
            continue;
        }
        longWorkouts.Add(workoutMinutes[i]);
    }
    return longWorkouts;
}
