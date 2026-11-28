public static int Movement(int previousTemperature, int currentTemperature)
{
    int change = 0;
    if (currentTemperature > previousTemperature)
    {
        change = currentTemperature - previousTemperature;
    }
    else
    {
        change = -(previousTemperature - currentTemperature);
    }
    return change;
}
