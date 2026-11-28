public static async Task<int> TotalTogetherAsync(string firstShop, string secondShop, System.Threading.CancellationToken cancellationToken)
{
    Task<int> firstReadTask = PairSource.ReadAsync(firstShop, cancellationToken);
    Task<int> secondReadTask = PairSource.ReadAsync(secondShop, cancellationToken);
    int[] counts = await Task.WhenAll(firstReadTask, secondReadTask);
    return counts[0] + counts[1];
}
