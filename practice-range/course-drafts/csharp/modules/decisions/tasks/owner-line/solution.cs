string displayName = playerName;
if (playerName == "")
{
    displayName = "Guest";
}
string displayScore = $"{playerScore}";
if (playerScore == 0)
{
    displayScore = "none";
}
Console.WriteLine($"{displayName}: {displayScore}");
