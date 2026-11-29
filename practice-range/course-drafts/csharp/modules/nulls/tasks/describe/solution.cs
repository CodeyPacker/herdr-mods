public static string Describe(Profile? profile)
{
    string name = string.IsNullOrEmpty(profile?.Nickname) ? "Guest" : profile.Nickname;
    string? city = profile?.Home?.City;
    return city is null ? name : $"{name} from {city}";
}
