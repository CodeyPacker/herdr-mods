public class Duration
{
    public const int MinutesPerHour = 60;

    public int Minutes { get; }

    public Duration(int minutes)
    {
        Minutes = minutes;
    }

    public string Text()
    {
        int hours = Minutes / MinutesPerHour;
        return $"{hours} h {Minutes} min";
    }

    public static Duration FromHours(int hours)
    {
        return new Duration(hours * MinutesPerHour);
    }

    public static Duration Longer(Duration first, Duration second)
    {
        if (second.Minutes > first.Minutes)
        {
            return second;
        }
        return first;
    }
}
