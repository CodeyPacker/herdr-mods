---
id: course:cs-foundations/module/async
title: async and await
requires: ["throw-catch","func-action","generic"]
outcomes: [{"id":"order","can":"Predict when an async method runs and which exception type reaches the caller.","assessment":["predict-order","predict-exceptions","course:cs-foundations/task/async-count-or"]},{"id":"together","can":"Run independent work concurrently and pass cancellation through.","assessment":["course:cs-foundations/task/async-parallel"]}]
tasks: [{"id":"course:cs-foundations/task/async-count-or","path":"tasks/count-or/task.json"},{"id":"course:cs-foundations/task/async-parallel","path":"tasks/parallel/task.json"}]
review: {"task":"course:cs-foundations/task/async-parallel","afterCompletion":true,"evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["async/await","async/sequential","async/when-all","async/faulted","async/canceled","async/token-parameter","async/throw-canceled","async/value-task","async/configure-await","async/async-lambda"]
drillGap: These drills practise one call each. They do not test starting two reads before awaiting them.
---

`Task` and `Task<T>` represent work that finishes later. `async` and `await` let you write code that waits for them without blocking a thread.

## How an async method runs

- An `async Task<int>` method runs synchronously until its first `await` on unfinished work. Then it returns a task to its caller, and the rest of the method runs when the awaited work completes.
- The task is already running when you get it. Not awaiting it does not cancel it. The work continues, and any exception stays inside the task unobserved.
- `await task` gives the result, or rethrows the task's exception with its original type.
- `.Result` and `.Wait()` block the calling thread and wrap failures in `AggregateException`. In UI apps and older ASP.NET apps, blocking on a task that needs the same thread deadlocks. Prefer `await` all the way up, and use `async Task Main` or top-level `await`.
- `async void` is for event handlers only. Nobody can await it, and an exception it throws can crash the process.
- Library code often writes `await task.ConfigureAwait(false)` so the rest of the method does not need to return to the caller's context. `ValueTask<T>` avoids an allocation when a result is often ready at once.

## Concurrency and cancellation

- Awaiting in a loop runs the work one item after another. To run independent work together, start every task first and then `await Task.WhenAll(tasks)`, which returns the results as an array in order.
- If several tasks fail, `await Task.WhenAll(...)` throws the first exception. The task's `Exception` property holds them all.
- Cancellation is cooperative. Accept a `CancellationToken`, pass it to every call that takes one, and call `token.ThrowIfCancellationRequested()` in long loops. Cancellation surfaces as `OperationCanceledException`. Let it reach the caller rather than turning it into a normal result.

## When does each line run? {prediction}

Predict the output before you run it.

```csharp example order
var log = new List<string>();
Task<int> work = Work(log);
log.Add("after call");
int value = await work;
log.Add("got " + value);
Console.WriteLine(string.Join(", ", log));

async Task<int> Work(List<string> log)
{
    log.Add("start");
    await Task.Delay(50);
    log.Add("end");
    return 7;
}
```

```output
start, after call, end, got 7
```

:::question predict-order example=order
What is printed?
- [x] `start, after call, end, got 7` :: Work runs up to its first await, then hands back a task. The caller continues, and the rest of Work runs when the delay finishes.
- [ ] `after call, start, end, got 7` :: Calling an async method starts it at once. It runs synchronously until the first await.
- [ ] `start, end, after call, got 7` :: The await on Task.Delay returns control to the caller before "end" is added.
:::

## Await or block? {prediction}

Predict the output before you run it.

```csharp example exceptions
try
{
    Fail().Wait();
}
catch (Exception error)
{
    Console.WriteLine(error.GetType().Name);
}
try
{
    await Fail();
}
catch (Exception error)
{
    Console.WriteLine(error.GetType().Name);
}

async Task Fail()
{
    await Task.Yield();
    throw new InvalidOperationException();
}
```

```output
AggregateException
InvalidOperationException
```

:::question predict-exceptions example=exceptions
What are the two lines?
- [x] AggregateException, then InvalidOperationException :: Wait and Result wrap the failure. await unwraps it and rethrows the original exception.
- [ ] InvalidOperationException twice :: Blocking with Wait wraps the exception in an AggregateException.
- [ ] Nothing. The first exception crashes the program :: Both calls are inside try blocks, and an async Task method stores its exception in the task.
:::

## Await and run together {independent}

One task catches a failure from an awaited call. The other starts two reads before awaiting either one.

@tasks async-count-or async-parallel
