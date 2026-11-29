# Learn C#

This preview course is for people who already program. It does not explain general ideas such as variables, loops or functions. Each module covers only what is specific to C#: the rule, a short example, and the mistake the rule causes. Contrasts with other languages appear only where they clearly help.

Every module has one or two short prediction questions with runnable examples, usually one compiler-error example, and two coding tasks. Each task's known wrong answers are the C# mistake the module teaches. The first module has one task.

## Modules

| # | Key | Title | What is specific to C# |
| --- | --- | --- | --- |
| 1 | shape | Program shape and errors | Top-level statements, `dotnet`, usings and namespaces, naming, `CSxxxx` errors, local functions usable before their declaration |
| 2 | types | Types, numbers and conditions | Value and reference types, integer division and `%`, `decimal`/`double`/`long` literals, unchecked overflow, `var`, bool-only conditions, no switch fallthrough |
| 3 | strings | Strings and chars | Literal forms, `==` compares content, `char` arithmetic, culture-sensitive defaults, `StringComparison`, `StringBuilder` |
| 4 | methods | Methods and parameters | `ref`/`out`/`in`, the Try pattern, optional and named arguments, `params`, tuples, extension methods |
| 5 | classes | Classes and properties | Default access, `get`/`set`/`init`/`required`, construction order, object initializers, primary constructors |
| 6 | records | Structs, records and copies | Struct copies from lists and `foreach`, `record` and `record struct` equality, `with`, boxing |
| 7 | nulls | Null and nullable types | `int?` lifting, nullable reference annotations as warnings only, `?.` chains, `??`, `??=`, `!` |
| 8 | collections | Arrays, lists and dictionaries | Collection expressions, `^1` and ranges, dictionary indexer versus `TryGetValue`, comparers, changing a list during `foreach` |
| 9 | delegates | Delegates, lambdas and events | `Func`/`Action`, closures over variables, `for` versus `foreach` capture, events |
| 10 | linq | LINQ | Common operators, `First` versus `FirstOrDefault`, deferred execution and snapshots |
| 11 | inheritance | Inheritance and interfaces | Non-virtual by default, override versus hide, default interface members, explicit implementation, `is`/`as` |
| 12 | patterns | Pattern matching | Pattern forms, switch expressions, arm order, CS8510, list patterns |
| 13 | exceptions | Exceptions and cleanup | Unchecked exceptions, catch order, `throw;`, filters running before inner `finally`, `using` |
| 14 | generics | Generics | Reified generics, static state per closed type, constraints, `==` on `T`, variance |
| 15 | async | async and await | Hot tasks, blocking versus `await`, `AggregateException`, `async void`, `WhenAll`, cancellation |

## Readiness groups

| Group | Modules covered |
| --- | --- |
| R1 | Types, strings, methods |
| R2 | Classes, records, nulls, collections |
| R3 | Delegates, LINQ, inheritance, patterns |
| R4 | Exceptions, generics, async |

The course has 29 lesson tasks and 4 readiness tasks, for 33 coding exercises total. A skip records navigation only. All modules remain available in the listed order.

## Versions

Version 1.0.0-preview.1 replaces the earlier foundations course. It declares no compatibility with earlier versions, so progress does not move across. Earlier versions stay archived and loadable.
