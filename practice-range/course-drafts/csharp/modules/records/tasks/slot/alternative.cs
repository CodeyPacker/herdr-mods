public record Slot(string Day, int Hour);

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
