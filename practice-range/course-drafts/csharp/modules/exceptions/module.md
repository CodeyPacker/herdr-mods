---
id: course:cs-foundations/module/exceptions
title: Exceptions and cleanup
requires: ["ref-out","switch-expression"]
outcomes: [{"id":"flow","can":"Predict the order of filters, finally blocks and catch blocks.","assessment":["predict-flow","predict-catch-order","course:cs-foundations/task/exceptions-parse-port"]},{"id":"dispose","can":"Release a resource on success and on failure.","assessment":["course:cs-foundations/task/exceptions-cleanup"]}]
tasks: [{"id":"course:cs-foundations/task/exceptions-parse-port","path":"tasks/parse-port/task.json"},{"id":"course:cs-foundations/task/exceptions-cleanup","path":"tasks/cleanup/task.json"}]
review: {"task":"course:cs-foundations/task/exceptions-parse-port","afterModule":"course:cs-foundations/module/async","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["exceptions/catch","exceptions/filter","exceptions/rethrow","exceptions/throw-expression","exceptions/using-declaration","exceptions/using-statement","exceptions/finally-after-error","exceptions/parameter-name","exceptions/custom","exceptions/overflow"]
drillGap: These drills practise one form each. They do not test which exception type escapes a method.
---

Every exception in C# is unchecked. A method does not declare what it throws, so read the documentation or the code.

## Throwing and catching

- Throw specific built-in types: `ArgumentNullException`, `ArgumentOutOfRangeException`, `ArgumentException`, `InvalidOperationException`, `FormatException`, `KeyNotFoundException`. Pass `nameof(text)` as the parameter name.
- `ArgumentNullException.ThrowIfNull(text);` is the short form of the null check.
- `throw` is also an expression: `name ?? throw new ArgumentNullException(nameof(name))`.
- Catch blocks are tried in order, and a general type above a specific one is a compile error (CS0160).
- Catch only what you can handle. `catch (Exception)` also catches your own bugs.
- `throw;` rethrows and keeps the original stack trace. `throw error;` resets it.
- An **exception filter**, `catch (HttpRequestException error) when (error.StatusCode == HttpStatusCode.NotFound)`, decides before the stack unwinds. If the filter is false, the search continues outward as if the catch were not there.
- For expected failures, such as bad user input, prefer a Try method (`int.TryParse`) over throwing.

## Cleanup

- `finally` runs whether the `try` succeeds, returns early or throws.
- `using var file = File.OpenRead(path);` calls `Dispose()` at the end of the enclosing block, on every path. The block form `using (var file = ...) { }` disposes at its closing brace.
- Any type that implements `IDisposable` works with `using`, and `IAsyncDisposable` works with `await using`.

## Order of events {prediction}

Filters run before the inner `finally` blocks, because .NET first finds a handler and only then unwinds the stack.

```csharp example flow
try
{
    Console.WriteLine(Parse("x"));
}
catch (FormatException) when (Log("filter"))
{
    Console.WriteLine("caught");
}
finally
{
    Console.WriteLine("outer finally");
}

int Parse(string text)
{
    try
    {
        return int.Parse(text);
    }
    finally
    {
        Console.WriteLine("inner finally");
    }
}

bool Log(string text)
{
    Console.WriteLine(text);
    return true;
}
```

```output
filter
inner finally
caught
outer finally
```

:::question predict-flow example=flow
What are the four lines?
- [x] filter, inner finally, caught, outer finally :: The runtime runs the filter to find a handler first. Then it unwinds, running the inner finally, then the catch body, then the outer finally.
- [ ] inner finally, filter, caught, outer finally :: Filters run before unwinding, so the filter prints before any finally block.
- [ ] filter, caught, inner finally, outer finally :: The catch body runs after unwinding, and the inner finally is part of the unwinding.
:::

## Catch order {prediction}

This does not compile. Predict the error before you run it.

```csharp example catch-order diagnostics=[{"code":160,"line":8}]
try
{
    int.Parse("x");
}
catch (Exception)
{
}
catch (FormatException)
{
}
```

:::question predict-catch-order example=catch-order
What does the compiler report?
- [x] Line 8, CS0160: the earlier `catch (Exception)` already catches every FormatException :: Put specific catch blocks first.
- [ ] Nothing. The more specific catch is chosen at run time :: Catch blocks are tried in order, so the compiler rejects one that can never be reached.
- [ ] Line 3, because int.Parse can throw :: C# never requires you to declare or catch an exception.
:::

## Throw and clean up {independent}

One task lets the right exception type escape. The other cleans up on every path.

@tasks exceptions-parse-port exceptions-cleanup
