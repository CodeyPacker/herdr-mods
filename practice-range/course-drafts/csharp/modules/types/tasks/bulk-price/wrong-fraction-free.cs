public static decimal LineTotal(decimal unitPrice, int quantity)
{
    return unitPrice * (quantity - quantity * 0.1m);
}
