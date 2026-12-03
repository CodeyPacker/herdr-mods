public class Speaker
{
    private int volume;

    public int Volume
    {
        get { return volume; }
        set
        {
            volume = value;
            if (volume > 100)
            {
                volume = 100;
            }
            if (volume < 0)
            {
                volume = 0;
            }
        }
    }

    public bool Muted => volume == 0;

    public void Mute()
    {
        volume = 0;
    }
}
