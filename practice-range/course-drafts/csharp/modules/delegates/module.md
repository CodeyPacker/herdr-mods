---
id: course:cs-foundations/module/delegates
title: Delegates, lambdas and events
requires: ["list","local-function"]
outcomes: [{"id":"capture","can":"Predict what a lambda captures, including loop variables.","assessment":["predict-capture","course:cs-foundations/task/delegates-counter"]},{"id":"compose","can":"Build a function from other functions without capturing state that changes later.","assessment":["course:cs-foundations/task/delegates-compose"]}]
tasks: [{"id":"course:cs-foundations/task/delegates-compose","path":"tasks/compose/task.json"},{"id":"course:cs-foundations/task/delegates-counter","path":"tasks/counter/task.json"}]
review: {"task":"course:cs-foundations/task/delegates-compose","afterModule":"course:cs-foundations/module/inheritance","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["delegates/func","delegates/action","delegates/predicate","delegates/method-group","delegates/capture","delegates/static-lambda","delegates/event","delegates/null-invoke","delegates/multicast"]
drillGap: These drills practise one delegate form each. They do not test a closure over a collection that changes later.
---

A **delegate** is a typed reference to a method. Lambdas, callbacks and events are all built on delegates.

## Func, Action and lambdas

- `Func<int, int>` takes an int and returns an int. The last type argument is always the return type. `Func<int>` takes nothing.
- `Action<string>` takes a string and returns nothing. `Predicate<T>` is a `Func<T, bool>` with its own name.
- `x => x * 2` and `(a, b) => { return a + b; }` are lambdas. A method name works too: `Func<string, int> parse = int.Parse;` is a method group.
- `static x => x * 2` is a static lambda. The compiler rejects it if it captures anything.
- Delegate types are not interchangeable even with the same shape. A `Predicate<int>` is not a `Func<int, bool>`.

## Closures

- A lambda captures **variables**, not their values. If the variable changes after the lambda is made, the lambda sees the new value.
- Each `foreach` iteration gets a fresh variable, so lambdas made in a `foreach` see different items.
- A `for` loop has one variable for the whole loop. Lambdas made inside it all see its final value. Copy it into a local inside the loop body to keep each value.
- A captured variable lives as long as the lambda does, even after the method that declared it returns.

## Events

```csharp
public class Thermostat
{
    public event Action<int>? Changed;
    public void Set(int degrees) => Changed?.Invoke(degrees);
}
```

- `event` lets other code subscribe with `+=` and unsubscribe with `-=`. Only the declaring class can raise it.
- A delegate can hold several methods (multicast). Invoking it calls each in order, and a `Func` returns the last result.
- `Changed?.Invoke(...)` skips the call when nobody has subscribed, because the delegate is null then.

## Predict the captures {prediction}

Predict the output before you run it.

```csharp example capture
var actions = new List<Func<int>>();
for (int i = 0; i < 3; i++) actions.Add(() => i);
foreach (int item in new[] { 10, 20 }) actions.Add(() => item);
Console.WriteLine(string.Join(" ", actions.Select(action => action())));
int factor = 2;
Func<int, int> scale = x => x * factor;
factor = 5;
Console.WriteLine(scale(3));
```

```output
3 3 3 10 20
15
```

:::question predict-capture example=capture
What are the two lines?
- [x] `3 3 3 10 20`, then 15 :: The `for` loop shares one `i`, which is 3 when the lambdas run. Each `foreach` iteration has its own `item`. `scale` reads `factor` when it is called, after it became 5.
- [ ] `0 1 2 10 20`, then 6 :: Lambdas capture the variable, not its value at the time. The for variable and factor both changed before the calls.
- [ ] `3 3 3 20 20`, then 15 :: Since C# 5, every foreach iteration gets a fresh variable.
:::

## Functions as values {independent}

Both tasks return functions, and what those functions capture decides the result.

@tasks delegates-compose delegates-counter
