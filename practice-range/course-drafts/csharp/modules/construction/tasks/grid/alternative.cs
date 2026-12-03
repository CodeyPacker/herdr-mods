public class Grid
{
    public int Rows { get; }
    public int Columns { get; }

    public int Cells
    {
        get { return Rows * Columns; }
    }

    public bool Square
    {
        get { return Rows == Columns; }
    }

    public Grid(int rows, int columns)
    {
        Rows = Math.Max(rows, 1);
        Columns = Math.Max(columns, 1);
    }

    public Grid(int size) : this(size, size) { }
}
