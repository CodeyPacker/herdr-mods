string displayName = playerName;
if (playerName == "")
{
    displayName = "Guest";
}
Console.WriteLine($"{displayName}: {playerScore}");
