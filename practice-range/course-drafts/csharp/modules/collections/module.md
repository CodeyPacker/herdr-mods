---
id: course:cs-foundations/module/collections
title: Arrays, lists and dictionaries
requires: ["null-operators","string-compare","ref-out"]
outcomes: [{"id":"indexes","can":"Predict indexes from the end, ranges, and dictionary reads and writes.","assessment":["predict-collections","course:cs-foundations/task/collections-count-words"]},{"id":"change","can":"Remove items from a list without breaking the loop.","assessment":["course:cs-foundations/task/collections-remove-done"]}]
tasks: [{"id":"course:cs-foundations/task/collections-count-words","path":"tasks/count-words/task.json"},{"id":"course:cs-foundations/task/collections-remove-done","path":"tasks/remove-done/task.json"}]
review: {"task":"course:cs-foundations/task/collections-count-words","afterModule":"course:cs-foundations/module/linq","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["arrays/collection-expression","arrays/from-end","arrays/slice","collections/try-get","collections/dictionary-update","collections/contains-key","collections/remove-at","loops/dictionary"]
drillGap: These drills practise one call each. They do not test a dictionary comparer or removing items during a loop.
---

The collections in `System.Collections.Generic` are generic and strongly typed. This module covers what behaves differently from what you might expect.

## Arrays and lists

- `int[]` has a fixed length, read with `.Length`. `new int[3]` starts as `{ 0, 0, 0 }`.
- `List<int>` grows, and its size is `.Count`.
- **Collection expressions** build either one: `int[] a = [1, 2];`, `List<int> b = [..a, 3];`. `..` spreads another collection into the new one.
- `^1` is the last index: `a[^1]`. A range `a[1..3]` takes indexes 1 and 2, because the end is excluded. On arrays and strings a range makes a new copy.
- Changing a `List<T>` or `Dictionary` while a `foreach` walks it throws `InvalidOperationException` on the next step.

## Dictionaries and sets

- `dict[key]` throws `KeyNotFoundException` when the key is missing. `dict[key] = value` adds or replaces. `Add` throws if the key already exists.
- `dict.TryGetValue(key, out var value)` reads safely. `GetValueOrDefault(key)` returns the default value when the key is missing.
- String keys are case-sensitive unless you pass a comparer: `new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)`. `HashSet<T>` takes a comparer the same way.
- Do not rely on enumeration order. Use `SortedDictionary` or sort the keys.
- `HashSet<T>.Add` returns false when the item is already there.
- Keys and set items are compared with `Equals` and `GetHashCode`. Records and strings compare by value, and ordinary classes by reference.

## Predict the indexes {prediction}

Predict the output before you run it.

```csharp example collections
int[] scores = [4, 8, 15, 16];
Console.WriteLine(scores[^1]);
int[] middle = scores[1..3];
middle[0] = 0;
Console.WriteLine(scores[1]);
Console.WriteLine(string.Join(",", middle));
var counts = new Dictionary<string, int>();
counts["a"] = 1;
counts["a"] = 2;
Console.WriteLine(counts.Count + " " + counts["a"]);
Console.WriteLine(counts.ContainsKey("A"));
```

```output
16
8
0,15
1 2
False
```

:::question predict-collections example=collections
What are the five lines?
- [x] 16, 8, `0,15`, `1 2`, False :: `^1` is the last item. A range on an array is a copy, so changing `middle` leaves `scores` alone, and `1..3` stops before index 3. Setting an existing key replaces its value, and keys are case-sensitive by default.
- [ ] 15, 0, `0,15,16`, `2 2`, True :: `^1` means one from the end, which is the last item. The range excludes its end, and it is a copy.
- [ ] 16, 8, `0,15`, then a duplicate-key exception :: The indexer replaces an existing value. Only Add throws on a duplicate key.
:::

## Count and remove {independent}

One task counts with a dictionary that ignores case. The other removes items from a list without breaking the loop.

@tasks collections-count-words collections-remove-done
