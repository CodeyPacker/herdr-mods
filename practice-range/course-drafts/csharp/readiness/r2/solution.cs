public static Book Renamed(Book book, string title)
{
    return book with { Title = title };
}

public static Dictionary<string, int> CountByAuthor(List<Book> books)
{
    Dictionary<string, int> booksByAuthor = new Dictionary<string, int>();
    foreach (Book book in books)
    {
        string authorName = book.Author ?? "Unknown";
        if (booksByAuthor.ContainsKey(authorName))
        {
            booksByAuthor[authorName] = booksByAuthor[authorName] + 1;
        }
        else
        {
            booksByAuthor[authorName] = 1;
        }
    }
    return booksByAuthor;
}
