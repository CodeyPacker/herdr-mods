public class Slot
{
    public string Day { get; set; }
    public int Hour { get; set; }

    public Slot(string day, int hour)
    {
        Day = day;
        Hour = hour;
    }
}

public static class Slots
{
    public static bool Clash(Slot firstSlot, Slot secondSlot)
    {
        return firstSlot.Day == secondSlot.Day && firstSlot.Hour == secondSlot.Hour;
    }

    public static Slot NextHour(Slot slot)
    {
        return new Slot(slot.Day, slot.Hour + 1);
    }
}
