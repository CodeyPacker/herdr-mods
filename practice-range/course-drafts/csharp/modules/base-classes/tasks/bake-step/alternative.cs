public class BakeStep : Step
{
    private readonly int oven;

    public int OvenMinutes => oven;

    public BakeStep(string name, int ovenMinutes) : base(name)
    {
        oven = ovenMinutes;
    }

    public override int Minutes()
    {
        int preparation = base.Minutes();
        return preparation + oven;
    }
}
