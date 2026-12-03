# Learn C#

This preview course is for people who already program. It does not explain general ideas such as variables, loops or functions. Each module covers only what is specific to C#: the rule, a short example, and the mistake the rule causes. Contrasts with other languages appear only where they clearly help.

The learner is assumed to be new to object-oriented programming. Seven modules, marked OOP below, teach those ideas from the start: why data and methods are grouped, why state is hidden, and when to pick an interface, a base class or a contained object. They explain why before how and introduce one idea per step. The other modules stay limited to what is specific to C#.

Every C#-specific module has one or two short prediction questions with runnable examples, usually one compiler-error example, and two coding tasks. Each task's known wrong answers are the C# mistake the module teaches. The first module has one task. The OOP modules are longer, with two or three tasks each.

## Modules

| # | Key | Title | What is specific to C# |
| --- | --- | --- | --- |
| 1 | shape | Program shape and errors | Top-level statements, `dotnet`, usings and namespaces, naming, `CSxxxx` errors, local functions usable before their declaration |
| 2 | types | Types, numbers and conditions | Value and reference types, integer division and `%`, `decimal`/`double`/`long` literals, unchecked overflow, `var`, bool-only conditions, no switch fallthrough |
| 3 | strings | Strings and chars | Literal forms, `==` compares content, `char` arithmetic, culture-sensitive defaults, `StringComparison`, `StringBuilder` |
| 4 | methods | Methods and parameters | `ref`/`out`/`in`, the Try pattern, optional and named arguments, `params`, tuples, extension methods |
| 5 | objects | Objects and classes | OOP: why data and methods are grouped, a class and its objects, state, instance methods, `this`, references to one object |
| 6 | classes | Classes and properties | Default access, `get`/`set`/`init`/`required`, construction order, object initializers, primary constructors |
| 7 | encapsulation | Hiding state | OOP: a rule every object keeps (invariant), `private` and `public`, fields behind properties, checked `set` |
| 8 | construction | Constructors and valid objects | OOP: default values, required values, correcting a value on the way in, `: this(...)`, values that never change |
| 9 | statics | Static and instance members | OOP: one value for each object or one for the class, why a static method has no current object, `const`, when to choose each |
| 10 | records | Structs, records and copies | Struct copies from lists and `foreach`, `record` and `record struct` equality, `with`, boxing |
| 11 | nulls | Null and nullable types | `int?` lifting, nullable reference annotations as warnings only, `?.` chains, `??`, `??=`, `!` |
| 12 | collections | Arrays, lists and dictionaries | Collection expressions, `^1` and ranges, dictionary indexer versus `TryGetValue`, comparers, changing a list during `foreach` |
| 13 | delegates | Delegates, lambdas and events | `Func`/`Action`, closures over variables, `for` versus `foreach` capture, events |
| 14 | linq | LINQ | Common operators, `First` versus `FirstOrDefault`, deferred execution and snapshots |
| 15 | interfaces | Interfaces | OOP: code tied to one class, an interface as a contract, one variable type for many classes, reaching only what the contract lists |
| 16 | base-classes | Base classes and overriding | OOP: base and derived classes, `: base(...)`, `protected`, `virtual` and `override`, hiding by mistake, abstract classes |
| 17 | inheritance | Inheritance and interfaces | Non-virtual by default, override versus hide, default interface members, explicit implementation, `is`/`as` |
| 18 | design | Interface, base class or part | OOP: can-do, is-a and has-a, building from a private part (composition), when inheritance breaks a rule, a part behind an interface |
| 19 | patterns | Pattern matching | Pattern forms, switch expressions, arm order, CS8510, list patterns |
| 20 | exceptions | Exceptions and cleanup | Unchecked exceptions, catch order, `throw;`, filters running before inner `finally`, `using` |
| 21 | generics | Generics | Reified generics, static state per closed type, constraints, `==` on `T`, variance |
| 22 | async | async and await | Hot tasks, blocking versus `await`, `AggregateException`, `async void`, `WhenAll`, cancellation |

## Readiness groups

| Group | Modules covered |
| --- | --- |
| R1 | Types, strings, methods |
| R2 | Classes, records, nulls, collections |
| R3 | Delegates, LINQ, inheritance, patterns |
| R4 | Exceptions, generics, async |

No readiness group covers an OOP module, so those are always worked through. The course has 48 lesson tasks and 4 readiness tasks, for 52 coding exercises total. A skip records navigation only. All modules remain available in the listed order.

## Versions

Version 1.0.0-preview.1 replaces the earlier foundations course. It declares no compatibility with earlier versions, so progress does not move across. Earlier versions stay archived and loadable.

Version 1.1.0-preview.1 adds the seven OOP modules and changes no existing module. Progress from 1.0 moves across.
