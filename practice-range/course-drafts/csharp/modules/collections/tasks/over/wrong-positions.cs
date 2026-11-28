public static List<int> Over(int[] workoutMinutes, int limitMinutes)
{
    List<int> longWorkouts = new List<int>();
    for (int i = 0; i < workoutMinutes.Length; i++)
    {
        if (workoutMinutes[i] > limitMinutes)
        {
            longWorkouts.Add(i);
        }
    }
    return longWorkouts;
}
