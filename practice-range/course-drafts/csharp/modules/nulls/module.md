---
id: course:cs-foundations/module/nulls
title: Null and nullable types
requires: ["property","struct-copy"]
outcomes: [{"id":"lifted","can":"Predict how int? behaves in arithmetic, comparison and ?. chains.","assessment":["predict-lifted","predict-nullable-result","course:cs-foundations/task/nulls-due-text"]},{"id":"chains","can":"Read a chain of values that may be null without throwing.","assessment":["course:cs-foundations/task/nulls-describe"]}]
tasks: [{"id":"course:cs-foundations/task/nulls-describe","path":"tasks/describe/task.json"},{"id":"course:cs-foundations/task/nulls-due-text","path":"tasks/due-text/task.json"}]
review: {"task":"course:cs-foundations/task/nulls-describe","afterModule":"course:cs-foundations/module/delegates","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["variables/nullable","conversions/nullable-value","conversions/nullable-default","operators/coalesce","operators/coalesce-assign","operators/null-conditional","conditionals/null","conditionals/not-null"]
drillGap: These drills practise one operator each. They do not test a ?. chain with a null in the middle.
---

C# treats null differently for value types and reference types. This module covers both, and the operators that handle null.

## Value types: `int?`

- An `int` can never be null. `int?` is short for `Nullable<int>`, a struct with `HasValue` and `Value`.
- Reading `.Value` when there is none throws `InvalidOperationException`. `GetValueOrDefault()` returns 0 instead.
- Arithmetic is **lifted**: if either side is null, `a + 1` is null.
- Comparisons with null are false: when `a` is null, `a > 0` and `a <= 0` are both false. `a == null` is true.
- `int?` does not convert to `int` implicitly. Use `??`, a cast, or `.Value`.

## Reference types: `string?`

- A reference type variable can hold null at run time, whatever its annotation says.
- With nullable reference types switched on (`<Nullable>enable</Nullable>`, the default in new projects), `string` means "should not be null" and `string?` means "may be null". The compiler warns when you dereference a `string?` without checking it.
- These are compile-time warnings only. Nothing checks them at run time, so a `string` parameter can still receive null from code that ignored the warnings.
- `value!` tells the compiler "trust me, not null". It silences the warning and adds no check.

## Operators

- `a?.B` gives null when `a` is null, and otherwise reads `B`. `?.` protects only the access right after it: `a?.B.C` still throws when `B` is null. Write `a?.B?.C`.
- When the member is a value type, `?.` makes the result nullable: `name?.Length` is an `int?`.
- `a ?? b` gives `b` when `a` is null. It does not treat 0 or `""` as missing.
- `a ??= b` assigns `b` only when `a` is null.
- `x is null` and `x is not null` always test the reference itself. `==` can be overloaded by the type.

## Predict the nulls {prediction}

Predict the output before you run it.

```csharp example lifted
int? missing = null;
int? sum = missing + 1;
Console.WriteLine(sum.HasValue);
Console.WriteLine(missing > 0 || missing <= 0);
string? name = null;
int? length = name?.Length;
Console.WriteLine(length ?? -1);
Console.WriteLine((missing ?? 0) + 1);
```

```output
False
False
-1
1
```

:::question predict-lifted example=lifted
What are the four lines?
- [x] False, False, -1, 1 :: Adding to null gives null. Every comparison with null is false, so even `> 0 || <= 0` is false. `name?.Length` is a null int?, so ?? supplies -1.
- [ ] False, True, 0, 1 :: A comparison with a null int? is false on both sides. `?.` gives null, not 0.
- [ ] It throws a NullReferenceException on line 2 :: Arithmetic on int? is lifted, so null + 1 is null, not an error.
:::

## The type of `?.` {prediction}

This does not compile. Predict the error before you run it.

```csharp example nullable-result diagnostics=[{"code":266,"line":2}]
string? name = "Ada";
int length = name?.Length;
Console.WriteLine(length);
```

:::question predict-nullable-result example=nullable-result
What does the compiler report?
- [x] Line 2, CS0266: `name?.Length` is an `int?`, which does not convert to `int` implicitly :: Add a fallback, as in `name?.Length ?? 0`, or declare `int?`.
- [ ] Nothing. name is not null, so it prints 3 :: The compiler checks types, not values. `?.` on an int member always gives int?.
- [ ] Line 1, because "Ada" is not a nullable value :: A non-null string fits a string? variable.
:::

## Handle the missing values {independent}

One task follows a chain where any link may be null. The other keeps 0 separate from null.

@tasks nulls-describe nulls-due-text
