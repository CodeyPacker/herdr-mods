public static decimal Total(List<object> items) => items.OfType<IPriced>().Sum(item => item.Price);
