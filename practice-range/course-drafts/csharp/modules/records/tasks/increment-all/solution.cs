public static void IncrementAll(List<Counter> counters)
{
    for (int i = 0; i < counters.Count; i++)
    {
        Counter counter = counters[i];
        counter.Increment();
        counters[i] = counter;
    }
}
