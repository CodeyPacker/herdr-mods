public static Book Renamed(Book book, string title)
{
    return new Book(book.Id, title, book.Author);
}

public static Dictionary<string, int> CountByAuthor(List<Book> books)
{
    var booksByAuthor = new Dictionary<string, int>();
    foreach (Book book in books)
    {
        string authorName = "Unknown";
        if (book.Author != null)
        {
            authorName = book.Author;
        }
        booksByAuthor.TryGetValue(authorName, out int current);
        booksByAuthor[authorName] = current + 1;
    }
    return booksByAuthor;
}
