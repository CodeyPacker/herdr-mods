public class ParkingLot
{
    private int used;

    public int Spaces { get; }
    public int Used => used;
    public int Free => Spaces - used;

    public ParkingLot(int spaces)
    {
        Spaces = spaces;
    }

    public bool Enter()
    {
        bool hasRoom = used < Spaces;
        if (hasRoom)
        {
            used++;
        }
        return hasRoom;
    }

    public void Leave()
    {
        used = Math.Max(used - 1, 0);
    }
}
