public static int Next(int count, Edit edit) => edit switch
{
    Add addEdit => addEdit.Amount,
    Set setEdit => setEdit.Value,
    _ => count
};
