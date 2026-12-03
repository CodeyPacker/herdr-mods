public class Speaker
{
    public int Volume { get; set; }

    public bool Muted => Volume == 0;

    public void Mute()
    {
        Volume = 0;
    }
}
