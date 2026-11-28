public static int Next(int count, Edit edit) => edit switch
{
    Add addEdit => count + addEdit.Amount,
    Set setEdit => setEdit.Value,
    _ => count
};
