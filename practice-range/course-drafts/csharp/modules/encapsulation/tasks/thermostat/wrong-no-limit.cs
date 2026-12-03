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
        target = target + degrees;
    }

    public void Lower(int degrees)
    {
        target = target - degrees;
    }
}
