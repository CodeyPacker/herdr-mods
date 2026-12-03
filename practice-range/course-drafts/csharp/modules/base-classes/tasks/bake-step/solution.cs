public class BakeStep : Step
{
    public int OvenMinutes { get; }

    public BakeStep(string name, int ovenMinutes) : base(name)
    {
        OvenMinutes = ovenMinutes;
    }

    public override int Minutes()
    {
        return base.Minutes() + OvenMinutes;
    }
}
