public static int Next(int count, Edit edit)
{
    if (edit is Add addEdit) return count + addEdit.Amount;
    if (edit is Set setEdit) return setEdit.Value;
    return count;
}
