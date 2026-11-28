string parkingStatus = "room";
if (parkedCarCount == 0)
{
    parkingStatus = "empty";
}
else if (parkedCarCount >= parkingCapacity)
{
    parkingStatus = "full";
}
