public static decimal LineTotal(decimal unitPrice, int quantity)
{
    int freeUnits = quantity / 10;
    return unitPrice * (quantity - freeUnits);
}
