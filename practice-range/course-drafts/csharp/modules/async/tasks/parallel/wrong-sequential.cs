public static async Task<int> TotalTogetherAsync(string firstShop, string secondShop, System.Threading.CancellationToken cancellationToken)
{
    int firstShopCount = await PairSource.ReadAsync(firstShop, cancellationToken);
    int secondShopCount = await PairSource.ReadAsync(secondShop, cancellationToken);
    return firstShopCount + secondShopCount;
}
