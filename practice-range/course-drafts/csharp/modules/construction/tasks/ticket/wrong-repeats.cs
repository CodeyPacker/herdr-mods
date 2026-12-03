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
        if (seats > 8)
        {
            Seats = 8;
        }
    }

    public Ticket(string holder)
    {
        Holder = holder;
        Seats = 1;
    }
}
