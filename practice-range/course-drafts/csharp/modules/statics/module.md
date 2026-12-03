---
id: course:cs-foundations/module/statics
title: Static and instance members
requires: ["object","instance-method","property","constructor"]
outcomes: [{"id":"shared","can":"Predict a value that all objects of a class share.","assessment":["predict-count","course:cs-foundations/task/statics-order-numbers"]},{"id":"no-object","can":"Say why a static method cannot read an instance member, and read the error.","assessment":["predict-no-object"]},{"id":"write","can":"Write a class with instance members and static members, each where it belongs.","assessment":["course:cs-foundations/task/statics-duration"]},{"id":"transfer","can":"Keep one shared value correct while each object keeps its own.","assessment":["course:cs-foundations/task/statics-best"]}]
tasks: [{"id":"course:cs-foundations/task/statics-order-numbers","path":"tasks/order-numbers/task.json"},{"id":"course:cs-foundations/task/statics-duration","path":"tasks/duration/task.json"},{"id":"course:cs-foundations/task/statics-best","path":"tasks/best/task.json"}]
review: {"task":"course:cs-foundations/task/statics-best","afterModule":"course:cs-foundations/module/delegates","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["classes/static-field","classes/static-class","classes/instance-method"]
drillGap: These drills practise one declaration each. They do not ask which members should be static.
---

Some methods have the word `static` in front of them and some do not. This module explains what that word means. A static member belongs to the class itself, not to any one object.

## One for each object, or one for the class

Most members in the last few modules were **instance members**. Each object has its own copy. Two tickets have two holders.

A **static member** exists once, for the class. It is there before any object is created, and it is the same one no matter how many objects exist.

```csharp
class Ticket
{
    private static int issued = 0;

    public string Holder { get; }
}
```

- `Holder` is an instance property. It is reached through an object: `ticket.Holder`.
- `issued` is a static field. There is one `issued` for the whole program. Outside the class, a public static member is reached through the class name: `Ticket.Issued`.

## A static method has no current object

An instance method is called on an object, and inside it the member names mean that object's members. A static method is called on the class, as in `Math.Max(3, 5)`. No object is involved in the call, so inside a static method there is no `this` and no "own" properties to read.

A static method can still work with objects. It needs them passed in as parameters, like any other value:

```csharp
public static bool SameHolder(Ticket first, Ticket second)
{
    return first.Holder == second.Holder;
}
```

This is why a helper method that works only on its parameters is static. It has no object of its own to read.

Instance methods can use static members freely. The object knows its class, so `issued` is in reach from the constructor and from every method.

## Choosing between them

Ask what the member needs.

- It reads or changes one object's data: make it an instance member. Most members of most classes are.
- Its result depends only on its parameters: a static method fits. `Math.Max` is one. So is a method that creates an object in a particular way, such as `Duration.FromHours(2)`.
- There is truly one value for the whole class, such as a count of the objects created so far or a fixed limit: a static member fits.

A fixed value that is known when the program is compiled can be declared with `const`, as in `public const int MaxSeats = 8;`. A `const` belongs to the class in the same way a static member does and can never be assigned again.

Be careful with static data that changes. Every part of the program shares it, so a change made in one place shows up everywhere, and two pieces of code can affect each other without either one mentioning the other. Keep it private, change it only inside the class, and use it rarely.

A class marked `static`, such as `static class Labels`, has only static members and cannot be created with `new`. It is a named place for methods that need no object.

## Count the tickets {prediction}

The constructor uses a static field. Predict the last line of output.

```csharp example tickets
Ticket first = new Ticket("Ana");
Ticket second = new Ticket("Ben");
Console.WriteLine(first.Number);
Console.WriteLine(second.Number);
Console.WriteLine(Ticket.Issued);

class Ticket
{
    private static int issued = 0;

    public static int Issued => issued;

    public string Holder { get; }
    public int Number { get; }

    public Ticket(string holder)
    {
        issued = issued + 1;
        Holder = holder;
        Number = issued;
    }
}
```

```output
1
2
2
```

:::question predict-count example=tickets
What is the last line of output?
- [ ] 1 :: That would be true if each ticket had its own `issued`. The field is static, so both constructor calls add to the same one.
- [x] 2 :: There is one `issued` for the class. The first `new` raises it to 1 and the second to 2. Each ticket copies the value at that moment into its own `Number`, so the tickets keep 1 and 2 while the shared count is now 2.
- [ ] 3 :: The count goes up once for each `new Ticket`, and there are two. Reading `Issued` does not change it.
:::

## Find the error {prediction}

This example does not compile. Find the line the compiler stops at, and why.

```csharp example no-object diagnostics=[{"code":120,"line":12}]
Console.WriteLine(Ticket.Label());

class Ticket
{
    public string Holder { get; }

    public Ticket(string holder)
    {
        Holder = holder;
    }

    public static string Label() => $"Ticket for {Holder}";
}
```

:::question predict-no-object example=no-object
Which error does the compiler report?
- [ ] Line 1: a method cannot be called on a class name. :: A static method is called exactly that way. Line 1 would be fine if `Label` compiled.
- [ ] Line 5: a property needs `static` when the class has a static method. :: A class can mix instance and static members. `Holder` belongs to each ticket and is declared correctly.
- [x] Line 12, CS0120: `Holder` needs an object, and a static method has none. :: `Label` is called on the class, so there is no ticket whose holder it could mean. Either remove `static` so it is called on a ticket, or give it a `Ticket` parameter and read that ticket's `Holder`.
:::

## Number the orders {modification}

The starter declares the shared count. Finish the constructor so every order gets the next number.

@task statics-order-numbers

## Write a duration class {independent}

Work from the prompt. It says which members belong to each duration and which belong to the class.

@task statics-duration
