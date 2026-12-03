public class Player
{
    private static int best;
    private int points;

    public static int Best => best;

    public string Name { get; }
    public int Points => points;

    public Player(string name)
    {
        Name = name;
    }

    public void Add(int points)
    {
        this.points += points;
        best = Math.Max(best, this.points);
    }
}
