public static async Task<int> TotalTogetherAsync(string firstShop, string secondShop, System.Threading.CancellationToken cancellationToken)
{
    var reads = new List<Task<int>>();
    foreach (string shop in new string[] { firstShop, secondShop })
    {
        reads.Add(PairSource.ReadAsync(shop, cancellationToken));
    }
    int total = 0;
    foreach (int count in await Task.WhenAll(reads)) total += count;
    return total;
}
