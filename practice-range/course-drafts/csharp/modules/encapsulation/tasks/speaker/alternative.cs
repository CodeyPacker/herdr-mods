public class Speaker
{
    private int volume = 0;

    public int Volume
    {
        get => volume;
        set => volume = Math.Clamp(value, 0, 100);
    }

    public bool Muted
    {
        get { return Volume == 0; }
    }

    public void Mute() => Volume = 0;
}
