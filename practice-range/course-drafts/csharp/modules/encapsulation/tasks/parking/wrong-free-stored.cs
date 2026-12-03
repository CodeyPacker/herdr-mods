public class ParkingLot
{
    public int Spaces { get; }
    public int Used { get; private set; }
    public int Free { get; private set; }

    public ParkingLot(int spaces)
    {
        Spaces = spaces;
        Free = spaces;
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
