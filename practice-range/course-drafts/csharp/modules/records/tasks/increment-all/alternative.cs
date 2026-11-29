public static void IncrementAll(List<Counter> counters)
{
    var updated = new List<Counter>();
    foreach (Counter counter in counters)
    {
        Counter copy = counter;
        copy.Increment();
        updated.Add(copy);
    }
    counters.Clear();
    counters.AddRange(updated);
}
