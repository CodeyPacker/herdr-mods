public class Slot
{
    public string Day { get; } = "";
    public int Hour { get; }

    public Slot(string day, int hour)
    {
    }
}

public static class Slots
{
    public static bool Clash(Slot firstSlot, Slot secondSlot)
    {
        return false;
    }

    public static Slot NextHour(Slot slot)
    {
        return slot;
    }
}
