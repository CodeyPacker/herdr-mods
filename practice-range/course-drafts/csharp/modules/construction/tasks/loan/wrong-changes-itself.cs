public class Loan
{
    public string Item { get; }
    public int Days { get; private set; }
    public bool Long => Days > 21;

    public Loan(string item, int days)
    {
        Item = item;
        Days = days;
        if (days < 1)
        {
            Days = 1;
        }
    }

    public Loan(string item) : this(item, 14)
    {
    }

    public Loan Extended(int extra)
    {
        Days = Days + extra;
        return this;
    }
}
