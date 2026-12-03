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
        int rest = Minutes - hours * MinutesPerHour;
        return $"{hours} h {rest} min";
    }

    public static Duration FromHours(int hours)
    {
        return new Duration(hours * MinutesPerHour);
    }

    public static Duration Longer(Duration first, Duration second)
    {
        if (first.Minutes > second.Minutes)
        {
            return first;
        }
        return second;
    }
}
