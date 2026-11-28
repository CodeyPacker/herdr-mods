bool canStartRide = true;
if (!ticketsPaid)
{
    canStartRide = false;
}
if (rideClosed)
{
    canStartRide = false;
}
if (riderCount <= 0)
{
    canStartRide = false;
}
