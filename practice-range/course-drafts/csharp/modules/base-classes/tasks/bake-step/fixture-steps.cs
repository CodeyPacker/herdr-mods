// Supplied base class.
public class Step
{
    public string Name { get; }

    public Step(string name)
    {
        Name = name;
    }

    public virtual int Minutes()
    {
        return 5;
    }

    public string Summary()
    {
        return $"{Name}: {Minutes()} min";
    }
}
