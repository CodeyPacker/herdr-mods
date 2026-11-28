public static List<int> Over(int[] workoutMinutes, int limitMinutes)
{
    List<int> longWorkouts = new List<int>();
    foreach (int durationMinutes in workoutMinutes)
    {
        if (durationMinutes >= limitMinutes)
        {
            longWorkouts.Add(durationMinutes);
        }
    }
    return longWorkouts;
}
