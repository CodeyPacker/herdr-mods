public static async Task<int> TotalTogetherAsync(string firstShop, string secondShop, System.Threading.CancellationToken cancellationToken)
{
    var firstReadTask = PairSource.ReadAsync(firstShop, System.Threading.CancellationToken.None);
    var secondReadTask = PairSource.ReadAsync(secondShop, System.Threading.CancellationToken.None);
    var counts = await Task.WhenAll(firstReadTask, secondReadTask);
    return counts[0] + counts[1];
}
