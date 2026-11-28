public static int StockFor(Dictionary<string, int> stock, string itemName)
{
    if (stock.TryGetValue(itemName, out int stockCount))
    {
        return stockCount;
    }
    return -1;
}
