public record Slot(string Day, int Hour);

public static class Slots
{
    public static bool Clash(Slot firstSlot, Slot secondSlot)
    {
        return firstSlot == secondSlot;
    }

    public static Slot NextHour(Slot slot)
    {
        return slot with { Hour = slot.Hour + 1 };
    }
}
