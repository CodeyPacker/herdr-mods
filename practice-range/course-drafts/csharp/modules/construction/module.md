---
id: course:cs-foundations/module/construction
title: Constructors and valid objects
requires: ["encapsulation","invariant","constructor"]
outcomes: [{"id":"chain","can":"Predict the values an object gets when one constructor calls another.","assessment":["predict-chain","course:cs-foundations/task/construction-ticket"]},{"id":"require","can":"Say why an object cannot be created without the values its constructor asks for.","assessment":["predict-required"]},{"id":"write","can":"Write a class whose constructors correct their values and whose objects never change.","assessment":["course:cs-foundations/task/construction-loan"]},{"id":"transfer","can":"Give a class two constructors that keep the same rule.","assessment":["course:cs-foundations/task/construction-grid"]}]
tasks: [{"id":"course:cs-foundations/task/construction-ticket","path":"tasks/ticket/task.json"},{"id":"course:cs-foundations/task/construction-loan","path":"tasks/loan/task.json"},{"id":"course:cs-foundations/task/construction-grid","path":"tasks/grid/task.json"}]
review: {"task":"course:cs-foundations/task/construction-grid","afterModule":"course:cs-foundations/module/collections","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["constructors/assign","constructors/two","constructors/overload","constructors/chain","constructors/readonly"]
drillGap: These drills practise one constructor form each. They do not check that two constructors keep the same rule.
---

The last module kept an object correct while it changes. This module makes it correct from its first line. Every object is created by a constructor, so the constructor is the one place that can guarantee a valid start.

## An object should start valid

Before a constructor assigns anything, each property and field holds a default value: `0` for a number, `false` for a `bool`, and `null` (no object at all) for a `string` or any class type.

A class with no constructor written still has one. The compiler adds a constructor with no parameters, and it assigns nothing. So this compiles:

```csharp
class Room
{
    public string Name { get; }
    public int Seats { get; }
}

Room room = new Room();
```

This room has no name and 0 seats, and with get-only properties it will stay that way. Every method that receives a `Room` would have to ask whether it is a real one.

Writing a constructor with parameters changes that. Once a class has any constructor of its own, the compiler stops adding the empty one. With `public Room(string name, int seats)` as the only constructor, `new Room()` no longer compiles. A room cannot exist without a name and a seat count.

## Correct a value on the way in

Requiring a value is not the same as requiring a sensible one. `new Room("Hall", -4)` supplies both values and still makes no sense.

The constructor can keep the class's rules the same way a method does. It checks each value before storing it.

```csharp
public Room(string name, int seats)
{
    Name = name;
    Seats = seats;
    if (seats < 1)
    {
        Seats = 1;
    }
}
```

Here a seat count below 1 is stored as 1. The other choice is to refuse the value and stop with an error. A later module covers that, under exceptions. In this module the constructor corrects the value.

Either way the result is the same guarantee: if a `Room` exists, its `Seats` is at least 1. Code that receives a `Room` never has to check.

## More than one constructor

A class can have several constructors as long as their parameter lists differ. The compiler picks one by the arguments in the `new` expression.

A shorter constructor usually exists to supply a common value. It should not repeat the rules. It can hand its values to another constructor of the same class with `: this(...)`:

```csharp
public Room(string name) : this(name, 4)
{
}
```

`new Room("Office")` runs the two-value constructor first, with `"Office"` and `4`, and then the body between the braces, which is empty here. The rule about seats is written once, so the two constructors cannot disagree.

## Values that never change

A property declared with only `{ get; }` can be assigned in the constructor and nowhere else. After construction it is fixed for the life of the object. A field marked `readonly` works the same way:

```csharp
private readonly int limit;
```

Prefer a fixed value wherever the object does not need to change it. A value that cannot change needs no rule to protect it after the constructor, and any code holding the object can rely on it staying the same.

When a different value is needed, a method can return a new object and leave the first one as it was. `room.WithSeats(6)` would return another `Room`. A task in the objects module did this with a label.

## Which constructor ran? {prediction}

Two rooms are created with different constructors. Predict the first line of output.

```csharp example room
Room hall = new Room("Hall", 0);
Room office = new Room("Office");
Console.WriteLine(hall.Seats);
Console.WriteLine(office.Seats);
Console.WriteLine(office.Describe());

class Room
{
    public string Name { get; }
    public int Seats { get; }

    public Room(string name, int seats)
    {
        Name = name;
        Seats = seats;
        if (seats < 1)
        {
            Seats = 1;
        }
    }

    public Room(string name) : this(name, 4)
    {
    }

    public string Describe()
    {
        return $"{Name} seats {Seats}";
    }
}
```

```output
1
4
Office seats 4
```

:::question predict-chain example=room
What is the first line of output?
- [ ] 0 :: The constructor stores 0 first, then its `if` sees that `seats` is below 1 and stores 1 before the constructor ends.
- [x] 1 :: `new Room("Hall", 0)` has two arguments, so the two-value constructor runs and corrects 0 to 1. The second line is 4, because `new Room("Office")` runs the one-value constructor, which passes 4 on with `: this(name, 4)`.
- [ ] 4 :: 4 is the value the one-value constructor supplies. `hall` was created with two arguments, so that constructor did not run for it.
:::

## Find the error {prediction}

This example does not compile. Find the line the compiler stops at, and why.

```csharp example no-values diagnostics=[{"code":7036,"line":1}]
Room room = new Room();
Console.WriteLine(room.Name);

class Room
{
    public string Name { get; }
    public int Seats { get; }

    public Room(string name, int seats)
    {
        Name = name;
        Seats = seats;
    }
}
```

:::question predict-required example=no-values
Which error does the compiler report?
- [x] Line 1, CS7036: no argument was given for the parameter `name`. :: The class has one constructor and it needs two values. The compiler adds an empty constructor only when the class declares none, so `new Room()` has nothing to call. That is the point: a room without a name cannot be created.
- [ ] Line 2: `Name` was never given a value, so it cannot be read. :: Reading a property that holds its default value compiles. The compiler stops earlier, at the `new` expression.
- [ ] Line 9: a constructor may not have more than one parameter. :: A constructor can take as many parameters as it needs.
:::

## Finish the ticket constructors {modification}

The starter has both constructors with empty bodies. Fill in the first one, and make the second one use it.

@task construction-ticket

## Write a loan class {independent}

Work from the prompt. Every loan must be valid from the moment it exists, and it must never change afterwards.

@task construction-loan
