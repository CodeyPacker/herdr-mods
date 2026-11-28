public static async Task<int> TotalTogetherAsync(string firstShop, string secondShop, System.Threading.CancellationToken cancellationToken)
{
    var firstReadTask = PairSource.ReadAsync(firstShop, cancellationToken);
    var secondReadTask = PairSource.ReadAsync(secondShop, cancellationToken);
    try { var counts = await Task.WhenAll(firstReadTask, secondReadTask); return counts[0] + counts[1]; }
    catch (OperationCanceledException) { return 0; }
}
