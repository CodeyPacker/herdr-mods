---
id: course:cs-foundations/module/types
title: Types, numbers and conditions
requires: ["compile-error"]
outcomes: [{"id":"numbers","can":"Predict integer division, remainder, casts and overflow.","assessment":["predict-numbers","course:cs-foundations/task/types-share"]},{"id":"literals","can":"Choose decimal, double or long and write matching literals.","assessment":["predict-decimal-literal","course:cs-foundations/task/types-bulk-price"]}]
tasks: [{"id":"course:cs-foundations/task/types-share","path":"tasks/share/task.json"},{"id":"course:cs-foundations/task/types-bulk-price","path":"tasks/bulk-price/task.json"}]
review: {"task":"course:cs-foundations/task/types-bulk-price","afterModule":"course:cs-foundations/module/methods","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["variables/decimal","variables/long","variables/inferred-int","variables/constant","operators/divide","operators/remainder","conversions/cast-int","conversions/checked","conversions/decimal-double","conditionals/switch"]
drillGap: These drills practise one declaration or operator each. They do not combine integer division with decimal money in one method.
---

C# is statically typed. Every variable has a type fixed at compile time. This module covers what is specific about its built-in types, its numbers and its conditions.

## Value types and reference types

- **Value types** hold their data directly, and assignment copies it: `int`, `long`, `double`, `decimal`, `bool`, `char`, every `struct` and `enum`.
- **Reference types** hold a reference to an object, and assignment copies the reference: `string`, arrays, `class`, `record`, interfaces and delegates.
- Records and structs covers what this means for your own types.
- `var total = 0;` is still an `int`. `var` lets the compiler infer the type from the right side. It is not dynamic typing.
- `const int Max = 10;` must be a compile-time value. A `readonly` field can be set once, in a constructor.

## Numbers

| Type | Literal | Use for |
| --- | --- | --- |
| `int` | `42` | Default whole number, 32-bit |
| `long` | `42L` | Whole numbers past about 2.1 billion |
| `double` | `4.2` | Measurements. Binary floating point, so 0.1 + 0.2 != 0.3 |
| `decimal` | `4.2m` | Money. Exact decimal digits |

- `int / int` gives an `int`, rounded toward zero: `7 / 2 == 3` and `-7 / 2 == -3`. Make one side `double` before dividing: `7 / 2.0` or `(double)total / count`.
- `%` takes the sign of the left side: `-7 % 3 == -1`.
- A cast from `double` to `int` cuts off the fraction: `(int)2.9 == 2`. Use `Math.Round` to round.
- A narrowing conversion needs an explicit cast. `decimal` and `double` never mix without one, and a plain `2.5` literal is a `double`.
- Integer overflow wraps around silently: `int.MaxValue + 1 == int.MinValue`. Wrap the expression in `checked(...)` to throw `OverflowException` instead.

## Conditions and switch

- A condition must be a `bool`. `if (count)` and `if (name)` do not compile, so write `count > 0` or `name != null`.
- `&&` and `||` short-circuit. `&` and `|` on bools evaluate both sides.
- In a `switch` statement, a case with code cannot fall through into the next one. End it with `break`, `return` or `throw`. Stacked empty labels (`case 1: case 2:`) share one body.
- `x ? a : b` is the conditional expression. Switch expressions come in Pattern matching.

## Predict the arithmetic {prediction}

Predict the output before you run it.

```csharp example numbers
Console.WriteLine(7 / 2);
Console.WriteLine(-7 / 2);
Console.WriteLine(-7 % 3);
Console.WriteLine((int)2.9);
int big = int.MaxValue;
big++;
Console.WriteLine(big == int.MinValue);
```

```output
3
-3
-1
2
True
```

:::question predict-numbers example=numbers
What are the five lines?
- [x] 3, -3, -1, 2, True :: Integer division rounds toward zero, % keeps the left side's sign, a cast cuts off the fraction, and int overflow wraps silently.
- [ ] 3.5, -3.5, 2, 3, True :: Both operands of `7 / 2` are int, so the result is an int with no fraction.
- [ ] 3, -4, 2, 2, an OverflowException :: Division rounds toward zero, not down. Overflow only throws inside `checked`.
:::

## A decimal literal {prediction}

This does not compile. Predict the error before you run it.

```csharp example decimal-literal diagnostics=[{"code":664,"line":1}]
decimal price = 2.5;
Console.WriteLine(price);
```

:::question predict-decimal-literal example=decimal-literal
What happens?
- [x] Line 1, CS0664: 2.5 is a double literal, and a double does not convert to decimal implicitly :: Write `2.5m`. The m suffix makes it a decimal literal.
- [ ] It prints 2.5 :: The literal is a double, and C# does not convert double to decimal without a cast.
- [ ] Line 2, because decimal cannot be printed :: Line 1 fails first. Printing a decimal is fine.
:::

## Divide and price {independent}

The first task is about where the fraction is lost. The second uses integer division on purpose and keeps the money in decimal.

@tasks types-share types-bulk-price
