public class ParkingLot
{
    public int Spaces { get; }
    public int Used { get; private set; }
    public int Free => Spaces - Used;

    public ParkingLot(int spaces)
    {
        Spaces = spaces;
    }

    public bool Enter()
    {
        if (Used == Spaces)
        {
            return false;
        }
        Used = Used + 1;
        return true;
    }

    public void Leave()
    {
        if (Used > 0)
        {
            Used = Used - 1;
        }
    }
}
