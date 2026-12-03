// Supplied base class.
public abstract class Shape
{
    public string Name { get; }

    protected Shape(string name)
    {
        Name = name;
    }

    public abstract int Area();

    public string Describe()
    {
        return $"{Name} with area {Area()}";
    }
}
