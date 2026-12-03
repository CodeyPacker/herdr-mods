public class Rectangle : Shape
{
    public int Width { get; }
    public int Height { get; }

    public Rectangle(int width, int height) : base("rectangle")
    {
        Width = width;
        Height = height;
    }

    public override int Area()
    {
        return Width * Height;
    }
}

public class Square : Shape
{
    public int Side { get; }

    public Square(int side) : base("rectangle")
    {
        Side = side;
    }

    public override int Area()
    {
        return Side * Side;
    }
}

public static class Shapes
{
    public static int TotalArea(List<Shape> shapes)
    {
        int total = 0;
        foreach (Shape shape in shapes)
        {
            total = total + shape.Area();
        }
        return total;
    }
}
