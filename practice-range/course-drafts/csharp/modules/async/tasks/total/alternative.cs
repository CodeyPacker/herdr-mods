public static async Task<int> TotalAsync(string firstShop, string secondShop)
{
    int total = 0;
    foreach (string shop in new string[] { firstShop, secondShop })
    {
        total = total + await Source.CountAsync(shop);
    }
    return total;
}
