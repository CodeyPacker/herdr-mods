if (playerName == "" && playerScore == 0)
{
    Console.WriteLine("Guest: none");
}
else if (playerName == "")
{
    Console.WriteLine($"Guest: {playerScore}");
}
else if (playerScore == 0)
{
    Console.WriteLine($"{playerName}: none");
}
else
{
    Console.WriteLine($"{playerName}: {playerScore}");
}
