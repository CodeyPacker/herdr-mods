public static int StockFor(Dictionary<string, int> stock, string itemName)
{
    if (!stock.ContainsKey(itemName))
    {
        return -1;
    }
    return stock[itemName];
}
