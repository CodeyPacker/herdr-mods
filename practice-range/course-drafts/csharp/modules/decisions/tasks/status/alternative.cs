string parkingStatus;
if (parkedCarCount != 0 && parkedCarCount < parkingCapacity)
{
    parkingStatus = "room";
}
else if (parkedCarCount != 0)
{
    parkingStatus = "full";
}
else
{
    parkingStatus = "empty";
}
