var freeSeatCount = seatCount - bookedSeatCount;
Console.WriteLine(freeSeatCount + " free");
var after = freeSeatCount - 1;
freeSeatCount = after;
Console.WriteLine(after + " free");
