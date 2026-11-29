public static void IncrementAll(List<Counter> counters)
{
    foreach (Counter counter in counters)
    {
        counter.Increment();
    }
}
