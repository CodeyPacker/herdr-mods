---
id: course:cs-foundations/module/linq
title: LINQ
requires: ["lambda","list","dictionary","record"]
outcomes: [{"id":"deferred","can":"Predict when a query runs and what it sees.","assessment":["predict-deferred","course:cs-foundations/task/linq-long-titles"]},{"id":"group","can":"Filter, group and total a sequence with LINQ.","assessment":["course:cs-foundations/task/linq-minutes-by-owner"]}]
tasks: [{"id":"course:cs-foundations/task/linq-long-titles","path":"tasks/long-titles/task.json"},{"id":"course:cs-foundations/task/linq-minutes-by-owner","path":"tasks/minutes-by-owner/task.json"}]
review: {"task":"course:cs-foundations/task/linq-long-titles","afterModule":"course:cs-foundations/module/patterns","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["linq/where","linq/select","linq/order","linq/then-by","linq/group","linq/dictionary","linq/any","linq/aggregate","linq/query-select","iterators/deferred"]
drillGap: These drills practise one operator each. They do not test a query that sees later changes to its source.
---

LINQ is a set of extension methods on `IEnumerable<T>` in `System.Linq`. They take lambdas and chain: `orders.Where(o => o.Open).Select(o => o.Total).Sum()`.

## Common operators

- Shape: `Where`, `Select`, `SelectMany`, `OrderBy` / `OrderByDescending` then `ThenBy`, `Distinct`, `Take`, `Skip`.
- Group: `GroupBy(x => x.Owner)` gives groups with a `.Key`, and each group is itself a sequence. `ToDictionary(g => g.Key, g => g.Sum(x => x.Minutes))` turns them into a dictionary.
- Answer: `Count`, `Sum`, `Min`, `Max`, `Average`, `Any`, `All`, `Contains`.
- Pick one: `First` throws on an empty sequence. `FirstOrDefault` returns the default, which is 0 for an `int` and null for a reference type. `Single` also throws when there is more than one match.
- Sorting is stable, so items with equal keys keep their order.
- Query syntax compiles to the same calls: `from o in orders where o.Open select o.Total`.

## Deferred execution

- `Where`, `Select`, `OrderBy` and `GroupBy` return a **query**, a description of work. Nothing runs until something enumerates it.
- Each enumeration runs the query again from the start. It sees the source as it is at that moment, and any side effects in the lambdas happen again.
- `ToList`, `ToArray`, `ToDictionary`, `Count`, `First`, `Sum` and `foreach` run the query. Call `ToList()` to keep a snapshot, or to avoid repeating expensive work.
- A method that returns `IEnumerable<T>` built from a query hands its caller the recipe, not the results.

## When does it run? {prediction}

Predict the output before you run it.

```csharp example deferred
var numbers = new List<int> { 1, 2, 3 };
int calls = 0;
var evens = numbers.Where(n => { calls++; return n % 2 == 0; });
numbers.Add(4);
Console.WriteLine(evens.Count());
Console.WriteLine(evens.Count());
Console.WriteLine(calls);
Console.WriteLine(new List<int>().FirstOrDefault());
```

```output
2
2
8
0
```

:::question predict-deferred example=deferred
What are the four lines?
- [x] 2, 2, 8, 0 :: The query runs at each Count, after 4 was added, so it finds 2 and 4 both times. Each run tests all four numbers, so the lambda is called 8 times. FirstOrDefault on an empty int list gives 0.
- [ ] 1, 1, 3, 0 :: Where does not run when it is called. It runs at Count, by which time 4 is in the list.
- [ ] 2, 2, 4, an exception :: Every enumeration repeats the work, and FirstOrDefault returns the default instead of throwing.
:::

## Query and snapshot {independent}

One task must return a snapshot, not a query. The other groups and totals.

@tasks linq-long-titles linq-minutes-by-owner
