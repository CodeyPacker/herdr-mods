public class Loan
{
    public string Item { get; }
    public int Days { get; }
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

    public Loan(string item)
    {
        Item = item;
    }

    public Loan Extended(int extra)
    {
        return new Loan(Item, Days + extra);
    }
}
