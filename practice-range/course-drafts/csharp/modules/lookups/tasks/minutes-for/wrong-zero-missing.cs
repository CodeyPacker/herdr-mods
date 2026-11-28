public static int StockFor(Dictionary<string, int> stock, string itemName)
{
    stock.TryGetValue(itemName, out int stockCount);
    if (stockCount == 0)
    {
        return -1;
    }
    return stockCount;
}
