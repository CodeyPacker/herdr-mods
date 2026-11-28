public static async Task<int> TotalAsync(string firstShop, string secondShop)
{
    int firstShopCount = await Source.CountAsync(firstShop);
    return firstShopCount;
}
