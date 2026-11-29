---
id: course:cs-foundations/module/methods
title: Methods and parameters
requires: ["numeric-types","string-compare"]
outcomes: [{"id":"passing","can":"Predict what a method can change through value, ref and out parameters.","assessment":["predict-passing","predict-ref-call","course:cs-foundations/task/methods-try-minutes"]},{"id":"shape","can":"Return several values as a tuple and use optional and named arguments.","assessment":["course:cs-foundations/task/methods-bounds"]}]
tasks: [{"id":"course:cs-foundations/task/methods-try-minutes","path":"tasks/try-minutes/task.json"},{"id":"course:cs-foundations/task/methods-bounds","path":"tasks/bounds/task.json"}]
review: {"task":"course:cs-foundations/task/methods-bounds","afterModule":"course:cs-foundations/module/records","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["methods/out","methods/ref","methods/in","methods/optional","methods/named-call","methods/params","methods/tuple-return","methods/local","methods/expression","variables/deconstruct","conversions/try-parse"]
drillGap: These drills practise one parameter form each. They do not test a Try method's failure path.
---

Methods are declared inside a type, or as local functions inside another method. This module covers how C# passes arguments and the shapes a method can take.

## Passing arguments

- Every argument is passed by value. A reference type passes a copy of the reference, so the method can change the object but cannot make the caller's variable point elsewhere.
- `ref` passes the variable itself. The caller writes `ref` too: `Bump(ref count)`.
- `out` is a `ref` that the method must assign before it returns. The caller can declare the variable inline: `int.TryParse(text, out int value)`.
- `in` passes by reference but read-only, which avoids copying a large struct.
- The **Try pattern**: `bool TryX(input, out T result)` returns false for expected failures instead of throwing, and leaves `result` at its default.

## Method shapes

- Optional parameters need compile-time default values: `void Log(string text, int level = 1)`. Named arguments can skip or reorder them: `Log("x", level: 3)`.
- `params int[] values` accepts any number of arguments: `Sum(1, 2, 3)`.
- Tuples return several values: `(int Low, int High) Bounds(...)` returns `(low, high)`. The caller reads `.Low` or deconstructs: `var (low, high) = Bounds(data);`. Tuples are value types, and `==` compares each element.
- `int Square(int x) => x * x;` is an expression-bodied method.
- Methods can be overloaded by parameter types. A `static` method belongs to the type and has no `this`.
- An **extension method** is a static method in a static class with `this` on its first parameter. It is called as if it were an instance method: `"a b".WordCount()`. LINQ is built this way.

```csharp
public static class TextExtensions
{
    public static int WordCount(this string text) =>
        text.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;
}
```

## What can a method change? {prediction}

Predict the output before you run it.

```csharp example passing
int count = 1;
Bump(count);
BumpRef(ref count);
Console.WriteLine(count);
int[] numbers = new[] { 1 };
Fill(numbers);
Console.WriteLine(numbers[0]);
Console.WriteLine(int.TryParse("12x", out int parsed));
Console.WriteLine(parsed);

void Bump(int value) => value++;
void BumpRef(ref int value) => value++;
void Fill(int[] values)
{
    values[0] = 9;
    values = new[] { 0 };
}
```

```output
2
9
False
0
```

:::question predict-passing example=passing
What are the four lines?
- [x] 2, 9, False, 0 :: Bump changes its own copy. BumpRef changes the caller's variable. Fill changes the shared array, then points its own copy of the reference at a new array, which the caller never sees. A failed TryParse sets its out value to 0.
- [ ] 3, 0, False, 12 :: Bump gets a copy of count. Reassigning `values` inside Fill does not change the caller's variable. TryParse does not keep a partial number.
- [ ] 1, 1, False, 0 :: BumpRef receives the variable itself, and Fill writes into the same array object the caller holds.
:::

## Calling with ref {prediction}

This does not compile. Predict the error before you run it.

```csharp example ref-call diagnostics=[{"code":1620,"line":2}]
int count = 1;
BumpRef(count);

void BumpRef(ref int value) => value++;
```

:::question predict-ref-call example=ref-call
What does the compiler report?
- [x] Line 2, CS1620: the argument must be passed with the ref keyword :: The call site has to say `ref` too, so a reader can see that the method may change the variable.
- [ ] Nothing. count becomes 2 :: C# does not add ref for you.
- [ ] Line 4: an expression-bodied method cannot take ref :: Any method can take ref parameters. The problem is the call.
:::

## Out parameters and tuples {independent}

One task writes a Try method with an out parameter. The other returns a tuple and takes an optional argument.

@tasks methods-try-minutes methods-bounds
