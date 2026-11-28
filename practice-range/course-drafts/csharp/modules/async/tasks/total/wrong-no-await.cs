public static async Task<int> TotalAsync(string firstShop, string secondShop)
{
    int firstShopCount = await Source.CountAsync(firstShop);
    int secondShopCount = Source.CountAsync(secondShop);
    return firstShopCount + secondShopCount;
}
