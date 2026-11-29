public static string Describe(Profile? profile)
{
    string name = profile?.Nickname ?? "Guest";
    string? city = profile?.Home?.City;
    return city is null ? name : $"{name} from {city}";
}
