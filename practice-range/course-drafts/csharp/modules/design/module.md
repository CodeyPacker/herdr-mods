---
id: course:cs-foundations/module/design
title: Interface, base class or part
requires: ["encapsulation","interface-contract","base-class","list"]
outcomes: [{"id":"part","can":"Predict the behavior of an object built from a private part.","assessment":["predict-limit","course:cs-foundations/task/design-shelf"]},{"id":"not-a","can":"Say why an object that holds a list does not have the list's members.","assessment":["predict-not-a-list"]},{"id":"write","can":"Write a class that holds a part behind an interface and uses it.","assessment":["course:cs-foundations/task/design-announcer"]},{"id":"transfer","can":"Choose a contained object over inheritance when the base type would break a rule.","assessment":["course:cs-foundations/task/design-history"]}]
tasks: [{"id":"course:cs-foundations/task/design-shelf","path":"tasks/shelf/task.json"},{"id":"course:cs-foundations/task/design-announcer","path":"tasks/announcer/task.json"},{"id":"course:cs-foundations/task/design-history","path":"tasks/history/task.json"}]
review: {"task":"course:cs-foundations/task/design-history","afterModule":"course:cs-foundations/module/exceptions","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["classes/readonly","classes/interface","classes/inherit"]
drillGap: These drills practise one declaration each. None asks which relationship fits a requirement.
---

You now have three ways to connect one type to another: implement an interface, inherit from a class, or keep another object in a field. This module is about choosing between them.

## Three relationships

Each one says something different about the two types.

- **Can do**: an interface. The types may have nothing else in common. They can all be asked to do the same job. A fixed source and an empty source can both be counted.
- **Is a**: inheritance. Every object of the derived class is also a full object of the base class, with all its members and all its rules.
- **Has a**: a contained object. One object keeps another in a private field and calls it when it needs to. Building a class out of other objects this way is called **composition**.

The first two were covered in the last three modules. The third needs no new syntax. It is a private field whose type is a class or an interface.

## Build from parts

A line of people at a counter needs to remember names in order. A `List<string>` already does that. The line can hold one.

```csharp
class Line
{
    private readonly List<string> names = new List<string>();

    public int Count => names.Count;
}
```

- The list is private, so it is the line's own business. This is encapsulation from the earlier module, applied to an object instead of a number.
- `Line` chooses its own public members. It passes on only what it wants to offer, such as `Count`, and it can add rules, such as a limit on how many may join.
- The list can be replaced later by something else, and no code outside `Line` changes.

Two list members appear in this module. `names.RemoveAt(0)` removes the first item, and the rest move up one place. `names[names.Count - 1]` is the last item.

## When inheritance goes wrong

`Line` could inherit from the list: `class Line : List<string>`. It is less to write, and `Count` and `Add` come for free. The trouble is everything else that comes too.

Inheritance means "is a". Every public member of the base class becomes a public member of the derived class. A line that is a list can be cleared, reordered or added to in the middle by any code, and no limit can be enforced, because callers reach the list's own `Add` directly.

Before inheriting, ask one question: **can every object of the new class be used anywhere the base class is expected, without breaking a rule of either?**

- A square shape used as a `Shape`: yes. It has a name and an area like any shape.
- A line with a limit used as a `List<string>`: no. Code that receives a list expects `Add` to always add.

Reusing code is not enough reason to inherit. A contained object reuses the same code and keeps your rules in your hands.

## A part behind an interface

The two ideas combine well. A field can have an interface type, and the object for it can be passed to the constructor.

```csharp
class Checkout
{
    private readonly IDiscount discount;

    public Checkout(IDiscount discount)
    {
        this.discount = discount;
    }
}
```

`Checkout` has a discount and does not know which class it is. Giving it a different discount object changes how it behaves, with no change to `Checkout` and no derived class of `Checkout` for every kind of discount.

A short guide:

- Several types must be usable through one variable type, and they share no code: declare an interface.
- One type really is a more specific kind of another and can stand in for it everywhere: inherit.
- A type needs what another type does, but should offer its own, smaller set of members: hold it in a field.

When two of these seem to fit, prefer the interface or the field. They leave more room to change the class later.

## A line with a limit {prediction}

`Line` holds a list and decides who may join. Predict the first line of output.

```csharp example line
Line line = new Line(2);
line.Join("Ana");
line.Join("Ben");
line.Join("Cy");
Console.WriteLine(line.Count);
Console.WriteLine(line.Next());

class Line
{
    private readonly List<string> names = new List<string>();
    private readonly int limit;

    public Line(int limit)
    {
        this.limit = limit;
    }

    public int Count => names.Count;

    public void Join(string name)
    {
        if (names.Count < limit)
        {
            names.Add(name);
        }
    }

    public string Next()
    {
        string first = names[0];
        names.RemoveAt(0);
        return first;
    }
}
```

```output
2
Ana
```

:::question predict-limit example=line
What is the first line of output?
- [ ] 3 :: `Join` adds a name only while the list has fewer names than the limit. The third call finds 2 names already and adds nothing.
- [x] 2 :: The line was created with a limit of 2. The only way to add a name is `Join`, which checks the limit first, so the rule cannot be bypassed. `Next` then returns `Ana`, the name that joined first.
- [ ] 0 :: `Count` reads the private list, which holds the two names that were allowed to join.
:::

## Find the error {prediction}

This example does not compile. Find the line the compiler stops at, and why.

```csharp example not-a-list diagnostics=[{"code":1061,"line":2}]
Line line = new Line(2);
line.Add("Dee");
Console.WriteLine(line.Count);

class Line
{
    private readonly List<string> names = new List<string>();
    private readonly int limit;

    public Line(int limit)
    {
        this.limit = limit;
    }

    public int Count => names.Count;

    public void Join(string name)
    {
        if (names.Count < limit)
        {
            names.Add(name);
        }
    }
}
```

:::question predict-not-a-list example=not-a-list
Which error does the compiler report?
- [ ] Line 1: a class that contains a list must be created with a list. :: The constructor takes one `int`, and the class creates its own list in the field declaration.
- [x] Line 2, CS1061: `Line` has no member named `Add`. :: `Line` has a list. It is not a list. Its public members are only the ones it declares: `Count` and `Join`. That is what lets it keep its limit. With `class Line : List<string>` this call would compile and skip the limit.
- [ ] Line 3: `Count` cannot read a private field. :: `Count` is a member of `Line`, so it may use the class's private members.
:::

## Finish a shelf built from a list {modification}

The starter holds a private list and has three members that do nothing yet. Fill them in.

@task design-shelf

## Write an announcer with a part {independent}

Work from the prompt. The case box supplies an interface and two classes that implement it. Your class holds one of them and never needs to know which.

@task design-announcer
