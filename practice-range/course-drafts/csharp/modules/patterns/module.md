---
id: course:cs-foundations/module/patterns
title: Pattern matching
requires: ["record","type-test","virtual-override"]
outcomes: [{"id":"order","can":"Order switch arms so the specific case wins, and predict list patterns.","assessment":["predict-arm","predict-list","course:cs-foundations/task/patterns-lane"]},{"id":"repair","can":"Repair an arm the compiler says can never run.","assessment":["predict-unreachable","course:cs-foundations/task/patterns-repair-caption"]}]
tasks: [{"id":"course:cs-foundations/task/patterns-lane","path":"tasks/lane/task.json"},{"id":"course:cs-foundations/task/patterns-repair-caption","path":"tasks/repair-caption/task.json"}]
review: {"task":"course:cs-foundations/task/patterns-lane","afterModule":"course:cs-foundations/module/generics","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["conditionals/switch-expression","conditionals/property-pattern","conditionals/relational","conditionals/and-pattern","conditionals/list-pattern","conditionals/when","patterns/extended-property","patterns/positional","patterns/tuple","patterns/list-ends"]
drillGap: These drills practise one pattern form each. They do not check arm order across several cases.
---

A pattern tests the shape of a value and can name parts of it. Patterns work in `is`, in `switch` statements, and in **switch expressions**, which return a value.

## Pattern forms

| Pattern | Example | Matches |
| --- | --- | --- |
| Type | `Ready ready` | a `Ready`, named `ready` |
| Constant | `0`, `null`, `"done"` | that value |
| Relational | `< 30`, `>= 100` | a comparison |
| Logical | `>= 1 and <= 9`, `not null`, `"a" or "b"` | a combination |
| Property | `{ Minutes: 0, Urgent: true }` | values inside an object |
| Extended property | `{ Owner.Name: "Ada" }` | a nested property |
| Positional | `Point(0, _)` | values in a deconstructed record or tuple |
| List | `[first, .., last]`, `[]` | a sequence by its items |
| Discard / var | `_`, `var x` | anything |

Patterns nest: `Order { Customer: { Country: "NO" }, Total: > 100 }`.

## Switch expressions

```csharp
string Lane(Order order) => order switch
{
    { Minutes: 0 } => "skip",
    { Urgent: true } => "now",
    { Minutes: < 30 } => "quick",
    _ => "plan",
};
```

- Arms are tried from the top, and the first match wins. Put specific arms first.
- An arm that an earlier arm fully covers is a compile **error** (CS8510).
- Missing cases give a warning (CS8509). An unmatched value throws `SwitchExpressionException` at run time.
- `when` adds a condition: `Ready r when r.Minutes > 60 => "long"`.
- Switching on a tuple tests several values at once: `(state, input) switch { ("idle", "start") => ... }`.

## Which arm wins? {prediction}

Predict the output before you run it.

```csharp example sizes
string Size(Order order) => order switch
{
    { Minutes: 0 } => "empty",
    { Minutes: < 30 } => "short",
    { Urgent: true } => "long and urgent",
    _ => "long"
};

Console.WriteLine(Size(new Order(0, true)));
Console.WriteLine(Size(new Order(10, true)));
Console.WriteLine(Size(new Order(45, true)));
Console.WriteLine(Size(new Order(45, false)));

record Order(int Minutes, bool Urgent);
```

```output
empty
short
long and urgent
long
```

:::question predict-arm example=sizes
What are the four lines?
- [x] empty, short, long and urgent, long :: Each call takes the first arm that matches. `Order(0, true)` is empty even though it is urgent, and only 45-minute orders reach the Urgent arm.
- [ ] long and urgent, short, long and urgent, long :: The first arm already matched `Minutes: 0`, so no later arm is tried.
- [ ] empty, short, long, long :: `Order(45, true)` fails both Minutes tests and then matches `{ Urgent: true }`.
:::

## List patterns {prediction}

Predict the output before you run it.

```csharp example list
string Shape(int[] values) => values switch
{
    [] => "empty",
    [var only] => $"one: {only}",
    [var first, .., var last] when first == last => "same ends",
    _ => "many",
};

Console.WriteLine(Shape([]));
Console.WriteLine(Shape([7]));
Console.WriteLine(Shape([1, 2, 1]));
Console.WriteLine(Shape([1, 1]));
Console.WriteLine(Shape([1, 2]));
```

```output
empty
one: 7
same ends
same ends
many
```

:::question predict-list example=list
What are the five lines?
- [x] empty, `one: 7`, same ends, same ends, many :: `..` matches any number of items, including none, so `[1, 1]` has first 1 and last 1.
- [ ] empty, `one: 7`, same ends, many, many :: `..` can match zero items, so a two-item array fits `[var first, .., var last]`.
- [ ] empty, many, same ends, same ends, many :: `[var only]` matches exactly one item.
:::

## An arm that never runs {prediction}

This does not compile. Predict the error before you run it.

```csharp example bad-arm diagnostics=[{"code":8510,"line":4}]
string Size(int minutes) => minutes switch
{
    _ => "long",
    < 30 => "short"
};

Console.WriteLine(Size(10));
```

:::question predict-unreachable example=bad-arm
What does the compiler report?
- [x] Line 4, CS8510: the `< 30` arm can never run, because `_` above it matches every value :: C# treats an arm that can never run as an error. Move the general arm last.
- [ ] Nothing. It prints short, because the more specific arm wins :: Arms are tried in order, so `_` would always win. The compiler rejects the dead arm.
- [ ] Line 3: `_` is not allowed in a switch expression :: `_` is the discard, and it is the usual last arm.
:::

## Order and repair {independent}

One task depends on arm order. The other starts from a compiler error.

@tasks patterns-lane patterns-repair-caption
