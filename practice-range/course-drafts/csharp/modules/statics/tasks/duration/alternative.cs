public class Duration
{
    public const int MinutesPerHour = 60;

    public int Minutes { get; }

    public Duration(int minutes)
    {
        Minutes = minutes;
    }

    public string Text() => Minutes / MinutesPerHour + " h " + Minutes % MinutesPerHour + " min";

    public static Duration FromHours(int hours) => new Duration(hours * MinutesPerHour);

    public static Duration Longer(Duration first, Duration second) => first.Minutes >= second.Minutes ? first : second;
}
