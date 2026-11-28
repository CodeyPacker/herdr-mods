string parkingStatus = "room";
if (parkedCarCount >= parkingCapacity)
{
    parkingStatus = "full";
}
else if (parkedCarCount == 0)
{
    parkingStatus = "empty";
}
