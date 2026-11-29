---
id: course:cs-foundations/module/shape
title: Program shape and errors
requires: []
outcomes: [{"id":"order","can":"Predict which declarations may be used before they appear in a file of top-level statements.","assessment":["predict-hoisting","predict-before-declared","course:cs-foundations/task/shape-order"]}]
tasks: [{"id":"course:cs-foundations/task/shape-order","path":"tasks/order/task.json"}]
review: {"task":"course:cs-foundations/task/shape-order","afterModule":"course:cs-foundations/module/strings","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: []
drillGap: No practice drill covers program layout or reading compiler errors.
---

How a C# file is laid out, how it is built and run, and how to read its errors. Every exercise here is one file. You save it, it compiles, and the checks run.

## The file and the toolchain

- `dotnet new console` creates a project. `dotnet run` builds and runs it. The `.csproj` file sets the target framework and packages, and `dotnet add package` adds a NuGet package.
- **Top-level statements**: a file can start with plain statements. The compiler wraps them in a generated `Main`. Only one file in a project may do this. Larger apps use `static void Main(string[] args)` inside a class.
- In a file of top-level statements, the statements come first and type declarations (`class`, `record`, `interface`) come after them.
- `using System.Text;` imports a namespace. New projects add common ones (`System`, `System.Linq`, `System.Collections.Generic`) for you through implicit usings. `namespace Shop;` on one line puts the whole file in a namespace.
- Naming convention: types, methods and properties use PascalCase (`Console.WriteLine`, `List.Count`). Locals and parameters use camelCase. Interfaces start with `I`.

## Errors and warnings

The compiler reports `Program.cs(4,9): error CS0029: ...` as file, line, column, code and message. Search for the code (`CS0029`) when the message is unclear. Errors stop the build. Warnings do not, and nullable warnings (`CS86xx`) are only warnings.

## Declared later, used earlier {prediction}

Local functions, which are methods declared inside a block, can be called before the line that declares them. Predict the output.

```csharp example hoisting
Console.WriteLine(Greet("Ada"));
Console.WriteLine("done");

string Greet(string name) => "Hi " + name;
```

```output
Hi Ada
done
```

:::question predict-hoisting example=hoisting
What happens?
- [x] It prints `Hi Ada`, then `done` :: A local function belongs to the whole block, so a call above its declaration is fine.
- [ ] It does not compile, because Greet is declared after it is called :: That rule applies to local variables. Local functions can be declared anywhere in the block.
- [ ] It prints `done` first, because the function body runs last :: Statements run top to bottom. The function runs when it is called on line 1.
:::

## Variables are different {prediction}

This one does not compile. Find the line and the reason.

```csharp example before-declared diagnostics=[{"code":841,"line":1}]
Console.WriteLine(total);
int total = 3;
```

:::question predict-before-declared example=before-declared
Which error does the compiler report?
- [x] Line 1, CS0841: total is used before it is declared :: A local variable exists from its declaration down. Unlike a local function, it cannot be used above that line.
- [ ] Line 2, CS0128: total is declared twice :: There is one declaration. The problem is the use on line 1.
- [ ] None. It prints 0, the default for int :: Local variables have no default. C# rejects any read before a definite assignment.
:::

## Fix the order {debugging}

Read the compiler error first.

@task shape-order
