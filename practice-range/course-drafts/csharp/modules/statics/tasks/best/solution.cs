public class Player
{
    public static int Best { get; private set; }

    public string Name { get; }
    public int Points { get; private set; }

    public Player(string name)
    {
        Name = name;
    }

    public void Add(int points)
    {
        Points = Points + points;
        if (Points > Best)
        {
            Best = Points;
        }
    }
}
