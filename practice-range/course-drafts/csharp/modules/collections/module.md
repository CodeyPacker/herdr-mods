---
id: course:cs-foundations/module/collections
title: Arrays and lists
requires: ["method","parameter-return","variable","number-types","branch","comparison"]
outcomes: [{"id":"trace","can":"Trace a loop that builds a running total.","assessment":["predict-total","course:cs-foundations/task/collections-total-minutes"]},{"id":"build","can":"Build a new list from the items that pass a test, keeping their order.","assessment":["predict-loop","course:cs-foundations/task/collections-over"]},{"id":"transfer","can":"Combine a loop with a division that keeps its fraction, and handle an empty list.","assessment":["course:cs-foundations/task/collections-average"]},{"id":"stop","can":"Trace while, break and continue without an infinite loop.","assessment":["predict-stop"]}]
tasks: [{"id":"course:cs-foundations/task/collections-total-minutes","path":"tasks/total-minutes/task.json"},{"id":"course:cs-foundations/task/collections-over","path":"tasks/over/task.json"},{"id":"course:cs-foundations/task/collections-average","path":"tasks/average/task.json"}]
review: {"task":"course:cs-foundations/task/collections-average","afterModule":"course:cs-foundations/module/records","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["arrays/initializer","arrays/read","arrays/length","collections/new-list","collections/add","loops/foreach","loops/for"]
drillGap: These drills practise one array, list or loop form each. They do not check a method against empty, single and repeated inputs.
---

Most programs work on many values at once. This module covers **arrays**, which have a fixed length, `List<T>`, which can grow, and the **loops** that visit each item.

## Arrays and loops

An array holds a fixed number of values of one type.

```csharp
int[] workoutMinutes = { 30, 15, 45 };
```

- Positions (**indexes**) start at 0, so `workoutMinutes[0]` is 30 and `workoutMinutes[2]` is 45.
- `workoutMinutes.Length` is the number of items.
- Reading a position that does not exist, such as `workoutMinutes[3]`, stops the program with an `IndexOutOfRangeException`.

A `foreach` loop runs its block once for each item, in order. A variable declared before the loop can collect a result across the runs.


## Trace a running total {prediction}

Follow `totalMinutes` through each run of the loop, then predict the three lines.

```csharp example totals
int[] workoutMinutes = { 30, 15, 45 };
int totalMinutes = 0;
foreach (int durationMinutes in workoutMinutes)
{
    totalMinutes = totalMinutes + durationMinutes;
}
Console.WriteLine(totalMinutes);
Console.WriteLine(workoutMinutes.Length);
Console.WriteLine(workoutMinutes[0]);
```

```output
90
3
30
```

:::question predict-total example=totals
What are the three output lines?
- [ ] 45, 3, 30 :: The loop adds all three items: 30, then 15, then 45.
- [x] 90, 3, 30 :: `totalMinutes` starts at 0 before the loop, then becomes 30, 45 and 90. Declared inside the loop, it would start again on every run. `Length` is 3, and position 0 holds the first item, 30.
- [ ] 90, 3, 15 :: Positions start at 0, so `workoutMinutes[0]` is the first item, 30.
:::

## Lists that grow

A `List<T>` holds items of type `T` and can change size.

- `new List<string>()` creates an empty list of strings. `new List<int> { 4, 9 }` creates one with two items.
- `Add` appends an item. `Count` is the number of items (an array uses `Length`).

A `for` loop counts with a variable:

```csharp
for (int i = 0; i < songs.Count; i++) { ... }
```

It runs with `i` equal to 0, 1 and so on, and stops when `i` reaches `Count`. `i++` adds 1 to `i`. Use `for` when you need the position, and `foreach` when you only need the item.


## Predict a counted loop {prediction}

Read the loop condition carefully, then predict the last line.

```csharp example grow
List<string> songs = new List<string>();
songs.Add("Intro");
songs.Add("Finale");
Console.WriteLine(songs.Count);
for (int i = 0; i < songs.Count; i++)
{
    Console.WriteLine($"{i}: {songs[i]}");
}
```

```output
2
0: Intro
1: Finale
```

:::question predict-loop example=grow
What is the last line of output?
- [x] 1: Finale :: After two `Add` calls, `Count` is 2. The loop runs with `i` as 0, then 1. At 2, `i < songs.Count` is false and the loop ends. Writing `<=` would read position 2, which does not exist, and stop the program.
- [ ] 2: Finale :: Positions start at 0. The second item is at position 1.
- [ ] The program stops with an error :: The condition is `i < songs.Count`, so position 2 is never read.
:::

## Repeat until a condition changes {prediction}

Use `while` when the number of repetitions is not known in advance. It tests its condition before each run. `break` exits the nearest loop immediately. `continue` skips the rest of the current run and moves to the next condition test. Make sure a while loop changes something its condition uses, or it can run forever.

```csharp example stop
int[] readings = { 2, -1, 5, 0, 9 };
int i = 0;
int readingTotal = 0;
while (i < readings.Length)
{
    int reading = readings[i];
    i++;
    if (reading == 0) break;
    if (reading < 0) continue;
    readingTotal += reading;
}
Console.WriteLine(readingTotal);
```

```output
7
```

:::question predict-stop example=stop
Why does the total stop at 7?
- [x] The loop skips -1 and exits at 0, before reading 9. :: continue skips adding the negative value. break exits the loop. i is advanced before either branch, so continue cannot leave the loop stuck on -1. += adds to the existing total.
- [ ] continue exits the loop at -1. :: continue starts the next run. break is the statement that exits.
- [ ] 0 is added and the loop continues to 9. :: The break runs before the addition and prevents another run.
:::

## Total the workout minutes {modification}

The starter visits every item but ends with the wrong total. Repair the loop.

@task collections-total-minutes

## Collect the long workouts {independent}

Work from the prompt. Build a new list and keep the order of the input.

@task collections-over
