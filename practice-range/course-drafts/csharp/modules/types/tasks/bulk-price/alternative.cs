public static decimal LineTotal(decimal unitPrice, int quantity)
{
    int fullTens = (quantity - quantity % 10) / 10;
    decimal charged = quantity - fullTens;
    return charged * unitPrice;
}
