public class Grid
{
    public int Rows { get; }
    public int Columns { get; }
    public int Cells => Rows * Columns;
    public bool Square => Rows == Columns;

    public Grid(int rows, int columns)
    {
        Rows = rows;
        Columns = columns;
        if (rows < 1)
        {
            Rows = 1;
        }
        if (columns < 1)
        {
            Columns = 1;
        }
    }

    public Grid(int size)
    {
        Rows = size;
        Columns = size;
    }
}
