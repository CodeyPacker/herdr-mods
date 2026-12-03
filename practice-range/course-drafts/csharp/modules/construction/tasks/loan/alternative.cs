public class Loan
{
    private readonly int days;

    public string Item { get; }
    public int Days => days;

    public bool Long
    {
        get { return days > 21; }
    }

    public Loan(string item, int days)
    {
        Item = item;
        this.days = Math.Max(days, 1);
    }

    public Loan(string item)
    {
        Item = item;
        days = 14;
    }

    public Loan Extended(int extra) => new Loan(Item, days + extra);
}
