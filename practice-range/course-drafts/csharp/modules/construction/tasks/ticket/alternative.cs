public class Ticket
{
    public string Holder { get; }
    public int Seats { get; }

    public Ticket(string holder, int seats)
    {
        Holder = holder;
        Seats = Math.Clamp(seats, 1, 8);
    }

    public Ticket(string holder) : this(holder, 1) { }
}
