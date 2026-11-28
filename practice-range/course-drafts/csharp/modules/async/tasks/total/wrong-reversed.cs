public static async Task<int> TotalAsync(string firstShop, string secondShop)
{
    int secondShopCount = await Source.CountAsync(secondShop);
    int firstShopCount = await Source.CountAsync(firstShop);
    return firstShopCount + secondShopCount;
}
