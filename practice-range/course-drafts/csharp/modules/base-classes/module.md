---
id: course:cs-foundations/module/base-classes
title: Base classes and overriding
requires: ["interface-contract","constructor","record","list"]
outcomes: [{"id":"override","can":"Predict which version of a method runs through a base-type variable.","assessment":["predict-dispatch","predict-hide","course:cs-foundations/task/base-classes-bake-step"]},{"id":"abstract","can":"Say why an abstract class cannot be created, and read the error.","assessment":["predict-abstract"]},{"id":"transfer","can":"Write two classes that complete an abstract base class.","assessment":["course:cs-foundations/task/base-classes-shapes"]}]
tasks: [{"id":"course:cs-foundations/task/base-classes-bake-step","path":"tasks/bake-step/task.json"},{"id":"course:cs-foundations/task/base-classes-shapes","path":"tasks/shapes/task.json"}]
review: {"task":"course:cs-foundations/task/base-classes-shapes","afterModule":"course:cs-foundations/module/generics","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["classes/inherit","classes/override","classes/abstract","constructors/base"]
drillGap: These drills practise one declaration each. They do not call a method through a base-type variable.
---

An interface shares a contract and no code. Sometimes two classes share real data and real code, because one is a more specific kind of the other. **Inheritance** lets the specific class start from everything the general one has.

## A class can build on another

An urgent notice is a notice. It has a title like every notice, plus something extra. Writing the title property and its constructor again would mean two copies to keep the same.

```csharp
class UrgentNotice : Notice
{
}
```

The colon makes `UrgentNotice` a kind of `Notice`.

- `Notice` is the **base class**. `UrgentNotice` is the **derived class**.
- The derived class has every member of the base class without writing them again, and can add its own.
- An `UrgentNotice` object can be used anywhere a `Notice` is expected: in a `Notice` variable, as a `Notice` parameter, in a `List<Notice>`.
- A class has exactly one base class. It can still implement any number of interfaces, listed after the base class.

## Constructing the base part

A derived object contains the base class's data, and that part has to be made valid by the base class's own constructor. The derived constructor passes values up with `: base(...)`.

```csharp
public UrgentNotice(string title) : base(title)
{
}
```

The base constructor runs first, then the body of the derived one. If the base class has only constructors with parameters, every derived constructor must call one of them this way.

The private members of the base class are part of the object, but the derived class cannot use them by name. Private still means the declaring class only. A third access level sits between the two:

- `protected`: the class itself and classes derived from it may use the member. Other code may not.

## Replacing a method

A derived class can give a base method a new body. Both sides have to agree to it.

- The base class marks the method `virtual`. That allows a derived class to replace it.
- The derived class marks its version `override`.

```csharp
public virtual string Text() => Title;
```

```csharp
public override string Text() => $"{base.Text()}!";
```

When an overridden method is called, the object's own class decides which body runs. The type of the variable does not matter. A `Notice` variable that holds an `UrgentNotice` runs the urgent version. This is the same behavior as a call through an interface variable.

Inside the override, `base.Text()` calls the base class's version. Use it to add to what the base does without copying it.

If the derived class declares a method with the same name and leaves out `override`, the base method is not replaced. The new method only **hides** it. A call through a base-type variable then runs the base version. The compiler gives a warning and still builds the program, so this mistake is easy to miss.

## Abstract classes

Some base classes are incomplete on purpose. A shape has a name and can describe itself, but "shape" alone has no area. Only a rectangle or a square does.

```csharp
abstract class Shape
{
    public abstract int Area();
}
```

- An `abstract` class cannot be created with `new`. It exists to be inherited from.
- An `abstract` method has no body. Every derived class that can be created must override it.
- An abstract class can also have ordinary members with bodies. Those may call the abstract method, and the derived class's version runs.

A record can inherit from another record in the same way, as in `record Arrived(int Count) : Update;`.

## Which Text runs? {prediction}

`notice` is declared as a `Notice` but holds an `UrgentNotice`. Predict the last line of output.

```csharp example notices
Notice notice = new UrgentNotice("Storm");
Console.WriteLine(notice.Title);
Console.WriteLine(notice.Text());

class Notice
{
    public string Title { get; }

    public Notice(string title)
    {
        Title = title;
    }

    public virtual string Text() => Title;
}

class UrgentNotice : Notice
{
    public UrgentNotice(string title) : base(title)
    {
    }

    public override string Text() => $"{base.Text()}!";
}
```

```output
Storm
Storm!
```

:::question predict-dispatch example=notices
What is the last line of output?
- [ ] Storm :: `Text` is `virtual` and `UrgentNotice` overrides it, so the object's own version runs.
- [x] Storm! :: The variable's type is `Notice`, but the object is an `UrgentNotice`. With `virtual` and `override`, the object's own version runs, whatever the variable's type. That version calls `base.Text()` for the title and adds the `!`.
- [ ] The compiler reports an error :: An `UrgentNotice` is a `Notice`, so the assignment is allowed.
:::

## The same call without override {prediction}

`QuietNotice` declares `Text` without the word `override`. Predict the output.

```csharp example hidden
Notice notice = new QuietNotice("Rain");
Console.WriteLine(notice.Text());

class Notice
{
    public string Title { get; }

    public Notice(string title)
    {
        Title = title;
    }

    public virtual string Text() => Title;
}

class QuietNotice : Notice
{
    public QuietNotice(string title) : base(title)
    {
    }

    public string Text() => $"({Title})";
}
```

```output
Rain
```

:::question predict-hide example=hidden
What does the program print?
- [x] Rain :: Without `override`, `QuietNotice.Text` does not replace the base method. It only hides it. The variable is a `Notice`, so the call runs `Notice.Text`. The compiler warns about this and still builds the program.
- [ ] (Rain) :: That would be the output with `override`. Here the method in `QuietNotice` is a separate method that happens to share the name.
- [ ] Nothing, because the compiler reports an error :: Hiding a method produces a warning, not an error. The program runs.
:::

## Find the error {prediction}

This example does not compile. Find the line the compiler stops at, and why.

```csharp example abstract-new diagnostics=[{"code":144,"line":1}]
Shape shape = new Shape("blob");
Console.WriteLine(shape.Describe());

abstract class Shape
{
    public string Name { get; }

    protected Shape(string name)
    {
        Name = name;
    }

    public abstract int Area();

    public string Describe() => $"{Name} with area {Area()}";
}
```

:::question predict-abstract example=abstract-new
Which error does the compiler report?
- [x] Line 1, CS0144: `Shape` is abstract, so no object of it can be created. :: `Describe` calls `Area`, and `Shape` has no body for `Area`. An object of exactly this class could not answer. A variable of type `Shape` is still fine. It just has to hold an object of a derived class that overrides `Area`.
- [ ] Line 13: a method must have a body. :: An `abstract` method has none on purpose. Each derived class supplies it.
- [ ] Line 15: `Describe` cannot call a method that has no body. :: It can. By the time `Describe` runs, the object belongs to a derived class, and that class's `Area` runs.
:::

## Finish a baking step {modification}

The case box supplies the base class. Finish the derived class so its own time is included wherever a step's minutes are used.

@task base-classes-bake-step

## Complete two shapes {independent}

Work from the prompt. The case box supplies an abstract base class. The next module covers the C# details of inheritance, such as hiding a method on purpose and testing an object's type.

@task base-classes-shapes
