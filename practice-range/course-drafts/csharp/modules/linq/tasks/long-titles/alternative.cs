public static IEnumerable<string> LongTitles(List<Movie> movies, int limitMinutes)
{
    List<string> titles = new List<string>();
    foreach (Movie movie in movies)
    {
        if (movie.Minutes > limitMinutes)
        {
            titles.Add(movie.Title);
        }
    }
    return titles;
}
