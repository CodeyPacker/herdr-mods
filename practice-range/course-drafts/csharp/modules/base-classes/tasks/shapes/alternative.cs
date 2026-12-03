public class Rectangle : Shape
{
    private readonly int width;
    private readonly int height;

    public Rectangle(int width, int height) : this("rectangle", width, height)
    {
    }

    protected Rectangle(string name, int width, int height) : base(name)
    {
        this.width = width;
        this.height = height;
    }

    public override int Area() => width * height;
}

public class Square : Rectangle
{
    public Square(int side) : base("square", side, side)
    {
    }
}

public static class Shapes
{
    public static int TotalArea(List<Shape> shapes)
    {
        int total = 0;
        for (int i = 0; i < shapes.Count; i++)
        {
            total += shapes[i].Area();
        }
        return total;
    }
}
