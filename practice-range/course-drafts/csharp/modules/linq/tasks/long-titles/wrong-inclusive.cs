public static IEnumerable<string> LongTitles(List<Movie> movies, int limitMinutes)
{
    return movies.Where(movie => movie.Minutes >= limitMinutes).Select(movie => movie.Title).ToList();
}
