---
id: course:cs-foundations/module/generics
title: Generics
requires: ["dictionary","func-action","interface","throw-catch"]
outcomes: [{"id":"runtime","can":"Predict static state per type argument, default values and variance.","assessment":["predict-generics","predict-equality","course:cs-foundations/task/generics-cache"]},{"id":"constraint","can":"Use a constraint to call a member on a type parameter.","assessment":["course:cs-foundations/task/generics-largest"]}]
tasks: [{"id":"course:cs-foundations/task/generics-cache","path":"tasks/cache/task.json"},{"id":"course:cs-foundations/task/generics-largest","path":"tasks/largest/task.json"}]
review: {"task":"course:cs-foundations/task/generics-cache","afterModule":"course:cs-foundations/module/async","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["generics/identity","generics/interface","generics/struct-constraint","generics/class-constraint","generics/notnull-constraint","generics/new-constraint","generics/comparable","generics/default","generics/covariance","generics/generic-typeof"]
drillGap: These drills practise one constraint or form each. They do not test static state shared across instances of a generic type.
---

C# generics are **reified**: the runtime keeps the type arguments. `List<int>` stores plain ints with no boxing, and `typeof(T)` inside a generic method gives the real type.

## Generic methods and types

- `T First<T>(List<T> items)` is a generic method. Callers usually let the compiler infer `T`: `First(names)`.
- `class Cache<TKey, TValue>` is a generic type. Every set of type arguments makes a separate closed type, so **static fields exist once per closed type**: `Cache<int, string>` and `Cache<string, int>` do not share them, but two `Cache<int, string>` objects do.
- `default(T)`, or just `default`, gives 0, false or null depending on `T`.

## Constraints

Without a constraint, a type parameter allows only what every type has, such as `Equals`, `GetHashCode` and `ToString`. `==` and `<` do not compile on an unconstrained `T`.

| Constraint | Allows |
| --- | --- |
| `where T : IComparable<T>` | `a.CompareTo(b)` |
| `where T : class` / `struct` | only reference / only value types |
| `where T : notnull` | any non-nullable type, as for dictionary keys |
| `where T : new()` | `new T()` |
| `where T : Shape` | members of `Shape` |

To compare two `T` values for equality, use `EqualityComparer<T>.Default.Equals(a, b)`.

## Variance

- `IEnumerable<string>` converts to `IEnumerable<object>`, because `IEnumerable<out T>` only hands values out (covariance).
- `List<string>` does not convert to `List<object>`, because a list also accepts values in. Classes are never variant, and only interfaces and delegates can be.
- `Action<object>` converts to `Action<string>` (contravariance, `in T`).
- Variance works only for reference types: `IEnumerable<int>` does not convert to `IEnumerable<object>`.

## Predict the generic behavior {prediction}

Predict the output before you run it.

```csharp example generics
Console.WriteLine(Counter<int>.Bump());
Console.WriteLine(Counter<int>.Bump());
Console.WriteLine(Counter<string>.Bump());
Console.WriteLine(Empty<int>());
Console.WriteLine(Empty<string>() == null);
IEnumerable<object> items = new List<string> { "a", "b" };
Console.WriteLine(items.Count());

T Empty<T>() => default!;

static class Counter<T>
{
    private static int count;
    public static int Bump() => ++count;
}
```

```output
1
2
1
0
True
2
```

:::question predict-generics example=generics
What are the six lines?
- [x] 1, 2, 1, 0, True, 2 :: `Counter<int>` and `Counter<string>` are separate types with separate static fields. `default` is 0 for int and null for string. A list of strings is an `IEnumerable<object>` through covariance.
- [ ] 1, 2, 3, 0, True, 2 :: Static fields exist once per closed generic type, so `Counter<string>` starts its own count.
- [ ] 1, 2, 1, null, True, then a compile error :: default(int) is 0, and IEnumerable<T> is covariant, so the assignment compiles.
:::

## Equality on a type parameter {prediction}

This does not compile. Predict the error before you run it.

```csharp example equality diagnostics=[{"code":19,"line":1}]
bool Same<T>(T first, T second) => first == second;

Console.WriteLine(Same(1, 1));
```

:::question predict-equality example=equality
What does the compiler report?
- [x] Line 1, CS0019: == is not defined for an unconstrained T :: The compiler cannot know which == to call. Use `EqualityComparer<T>.Default.Equals(first, second)`.
- [ ] Nothing. It prints True :: An unconstrained type parameter has no == operator.
- [ ] Line 3, because T cannot be inferred :: T is inferred as int from the arguments. The error is in the method body.
:::

## Generic code {independent}

One task needs per-object storage in a generic type. The other needs a constraint to compare items.

@tasks generics-cache generics-largest
