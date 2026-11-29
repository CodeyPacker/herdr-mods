public static string Describe(Profile? profile)
{
    if (profile is null) return "Guest";
    string name = profile.Nickname is { Length: > 0 } nickname ? nickname : "Guest";
    return profile.Home?.City is string city ? name + " from " + city : name;
}
