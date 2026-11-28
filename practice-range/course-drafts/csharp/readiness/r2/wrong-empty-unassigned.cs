public static Book Renamed(Book book, string title)
{
    return book with { Title = title };
}

public static Dictionary<string, int> CountByAuthor(List<Book> books)
{
    Dictionary<string, int> booksByAuthor = new Dictionary<string, int>();
    foreach (Book book in books)
    {
        string authorName = book.Author == null || book.Author == "" ? "Unknown" : book.Author;
        booksByAuthor.TryGetValue(authorName, out int current);
        booksByAuthor[authorName] = current + 1;
    }
    return booksByAuthor;
}
