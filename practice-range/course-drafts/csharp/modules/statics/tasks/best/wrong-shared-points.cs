public class Player
{
    private static int total;

    public static int Best { get; private set; }

    public string Name { get; }
    public int Points => total;

    public Player(string name)
    {
        Name = name;
    }

    public void Add(int points)
    {
        total = total + points;
        if (total > Best)
        {
            Best = total;
        }
    }
}
