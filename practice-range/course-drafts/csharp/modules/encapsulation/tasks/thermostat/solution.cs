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
        if (target > 30)
        {
            target = 30;
        }
    }

    public void Lower(int degrees)
    {
        target = target - degrees;
        if (target < 10)
        {
            target = 10;
        }
    }
}
