public static int Movement(int previousTemperature, int currentTemperature)
{
    if (currentTemperature > previousTemperature)
    {
        return currentTemperature - previousTemperature;
    }
    return previousTemperature - currentTemperature;
}
