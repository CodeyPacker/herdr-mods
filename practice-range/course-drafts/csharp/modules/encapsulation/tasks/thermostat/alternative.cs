public class Thermostat
{
    private int target;

    public int Target => target;

    public Thermostat(int start)
    {
        target = start;
    }

    public void Raise(int degrees)
    {
        target = Math.Min(target + degrees, 30);
    }

    public void Lower(int degrees)
    {
        target = Math.Max(target - degrees, 10);
    }
}
