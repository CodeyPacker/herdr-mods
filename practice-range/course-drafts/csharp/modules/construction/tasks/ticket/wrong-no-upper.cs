public class Ticket
{
    public string Holder { get; }
    public int Seats { get; }

    public Ticket(string holder, int seats)
    {
        Holder = holder;
        Seats = seats;
        if (seats < 1)
        {
            Seats = 1;
        }
    }

    public Ticket(string holder) : this(holder, 1)
    {
    }
}
