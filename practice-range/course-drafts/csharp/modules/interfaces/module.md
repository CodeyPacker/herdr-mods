---
id: course:cs-foundations/module/interfaces
title: Interfaces
requires: ["object","property","constructor","list"]
outcomes: [{"id":"implement","can":"Implement an interface and read the error when a member is missing.","assessment":["predict-missing","course:cs-foundations/task/interfaces-fixed-source"]},{"id":"use","can":"Predict what a call through an interface variable runs, and what that variable can reach.","assessment":["predict-each","predict-narrow"]},{"id":"declare","can":"Declare an interface and write two classes that implement it.","assessment":["course:cs-foundations/task/interfaces-discount"]},{"id":"transfer","can":"Write two types behind one interface and a method that works with both.","assessment":["course:cs-foundations/task/interfaces-estimates"]}]
tasks: [{"id":"course:cs-foundations/task/interfaces-fixed-source","path":"tasks/fixed-source/task.json"},{"id":"course:cs-foundations/task/interfaces-discount","path":"tasks/discount/task.json"},{"id":"course:cs-foundations/task/interfaces-estimates","path":"tasks/estimates/task.json"}]
review: {"task":"course:cs-foundations/task/interfaces-estimates","afterModule":"course:cs-foundations/module/exceptions","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["classes/interface"]
drillGap: This drill practises one declaration. It does not call a method through an interface variable.
---

Several classes can often do the same job in different ways. An **interface** gives that job a name, so the code that needs the job done does not depend on which class does it.

## Code tied to one class

Here is a method that prints a line about a source of items.

```csharp
static void Report(FixedSource source)
{
    Console.WriteLine($"{source.Name}: {source.Count()}");
}
```

`Report` works with a `FixedSource` and nothing else. A second kind of source, such as one that is always empty, needs a second method with the same body. A third kind needs a third.

Look at what `Report` actually uses: a `Name` and a `Count()`. It does not care how the count is worked out or what else the class can do. The parameter type asks for far more than the method needs.

An interface lets the method ask for exactly what it needs.

## An interface is a contract

An **interface** lists members without bodies. It says what a type can be asked to do and nothing about how.

```csharp
interface ISource
{
    string Name { get; }
    int Count();
}
```

`ISource` says that any source has a readable `Name` and a `Count` method that returns an `int`. Interface names start with `I` by convention. C# also allows a method body inside an interface. A later module covers that.

A class takes on the contract by naming the interface after a colon:

```csharp
class EmptySource : ISource
{
    public string Name => "empty";
    public int Count() => 0;
}
```

- The class must then provide every member the interface lists, and each one must be public.
- Having members with the right names is not enough. The class has to name the interface.
- A class can name several interfaces, separated by commas.

A class that does this **implements** the interface.

## One variable type, many classes

An interface is a type. A variable, parameter or list of type `ISource` can hold an object of any class that implements it.

```csharp
static void Report(ISource source)
{
    Console.WriteLine($"{source.Name}: {source.Count()}");
}
```

Now `Report` works with every source, including classes written long after it.

- The call `source.Count()` runs the `Count` of the object's own class. The variable's type decides what may be called. The object decides what runs.
- Through an `ISource` variable, only the members of `ISource` can be reached. The object may have more, but this code has agreed not to depend on them.
- An interface cannot be created with `new`. There is always a class behind the variable.

## Each object answers for itself {prediction}

The list holds two different classes. Predict the second line of output.

```csharp example sources
List<ISource> sources = new List<ISource> { new FixedSource(3), new EmptySource() };
foreach (ISource source in sources)
{
    Console.WriteLine($"{source.Name}: {source.Count()}");
}

interface ISource
{
    string Name { get; }
    int Count();
}

class FixedSource : ISource
{
    public int Size { get; }

    public FixedSource(int size)
    {
        Size = size;
    }

    public string Name => "fixed";
    public int Count() => Size;
}

class EmptySource : ISource
{
    public string Name => "empty";
    public int Count() => 0;
}
```

```output
fixed: 3
empty: 0
```

:::question predict-each example=sources
What is the second line of output?
- [ ] fixed: 0 :: The second object in the list is an `EmptySource`, and its own `Name` returns `"empty"`.
- [x] empty: 0 :: The loop body is the same for both objects, but each call runs the member of the object's own class. The second object is an `EmptySource`, so its `Name` and its `Count` run.
- [ ] empty: 3 :: 3 is the `Size` of the first object. Each object has its own state, and `EmptySource.Count` always returns 0.
:::

## Only what the contract lists {prediction}

This example does not compile. Find the line the compiler stops at, and why.

```csharp example narrow diagnostics=[{"code":1061,"line":3}]
ISource source = new FixedSource(3);
Console.WriteLine(source.Count());
Console.WriteLine(source.Size);

interface ISource
{
    string Name { get; }
    int Count();
}

class FixedSource : ISource
{
    public int Size { get; }

    public FixedSource(int size)
    {
        Size = size;
    }

    public string Name => "fixed";
    public int Count() => Size;
}
```

:::question predict-narrow example=narrow
Which error does the compiler report?
- [ ] Line 1: a variable of an interface type cannot hold an object. :: That is exactly what an interface variable is for. Line 1 is fine.
- [ ] Line 2: `Count` has no body in `ISource`, so it cannot be called. :: The interface has no body for it, but the object's class does, and that one runs.
- [x] Line 3, CS1061: `ISource` has no member named `Size`. :: The object does have a `Size`, but the variable's type is `ISource`, and the compiler allows only what that type lists. Code written against the interface cannot come to depend on one class by accident.
:::

## Find the error {prediction}

This example does not compile either. Find the line the compiler stops at, and why.

```csharp example missing-member diagnostics=[{"code":535,"line":10}]
ISource source = new EmptySource();
Console.WriteLine(source.Name);

interface ISource
{
    string Name { get; }
    int Count();
}

class EmptySource : ISource
{
    public string Name => "empty";
}

```

:::question predict-missing example=missing-member
Which error does the compiler report?
- [ ] Line 1: a variable of an interface type cannot hold an object. :: That is exactly what an interface variable is for. Line 1 is fine.
- [ ] Line 2: `Name` cannot be read through an `ISource` variable. :: `ISource` declares `Name`, so any `ISource` variable can read it.
- [x] Line 10, CS0535: `EmptySource` names `ISource` but has no `Count`. :: The error is on the line that names the interface, because that is where the promise was made. It is found at compile time, so nothing runs, even though line 2 never calls `Count`.
:::

## Finish a song source {modification}

The case box supplies the interface and a method that uses it. Finish the class so it keeps what it is given.

@task interfaces-fixed-source

## Write two discounts {independent}

Work from the prompt. This time you declare the interface yourself, then two classes that implement it and a method that works with either.

@task interfaces-discount
