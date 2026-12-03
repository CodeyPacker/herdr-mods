---
id: course:cs-foundations/module/encapsulation
title: Hiding state
requires: ["object","property","constructor"]
outcomes: [{"id":"keep","can":"Predict the state of an object whose methods keep a rule.","assessment":["predict-cap","course:cs-foundations/task/encapsulation-thermostat"]},{"id":"reach","can":"Say which code can reach a private member, and read the error when other code tries.","assessment":["predict-private"]},{"id":"write","can":"Write a class whose data only its own members change.","assessment":["course:cs-foundations/task/encapsulation-parking"]},{"id":"transfer","can":"Check a value inside a property before storing it.","assessment":["course:cs-foundations/task/encapsulation-speaker"]}]
tasks: [{"id":"course:cs-foundations/task/encapsulation-thermostat","path":"tasks/thermostat/task.json"},{"id":"course:cs-foundations/task/encapsulation-parking","path":"tasks/parking/task.json"},{"id":"course:cs-foundations/task/encapsulation-speaker","path":"tasks/speaker/task.json"}]
review: {"task":"course:cs-foundations/task/encapsulation-speaker","afterModule":"course:cs-foundations/module/nulls","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["classes/field","classes/private-set","classes/computed","classes/backing-field"]
drillGap: These drills practise one member form each. They do not check that a rule still holds after a sequence of calls.
---

An object is useful when other code can trust it. This module covers how a class keeps its own data correct: private members, public members, and properties that check what they are given.

## A rule the object must keep

A water tank holds between 0 litres and its capacity. That is a rule about every tank, at every moment.

Suppose the level is a property any code can assign:

```csharp
public int Level { get; set; }
```

Now any line, anywhere in the program, can write `tank.Level = -5;` or `tank.Level = 900;`. The class cannot stop it. Every method that reads `Level` has to cope with a tank that breaks the rule, and when the level is wrong, the faulty line could be in any file.

The fix is to let only the class's own code change the level. That code is short, it is all in one place, and it can keep the rule every time.

- A rule that is true for every valid object is an **invariant**. "The level is between 0 and the capacity" is one.
- Keeping an object's data behind members that protect its invariants is **encapsulation**.

## private and public

Each member of a class has an access level. It says which code may use the member.

- `public`: any code may use it.
- `private`: only code inside the same class may use it. A member with no access word is private.

The public members are what other code is allowed to rely on. The private members are the class's own business. They can be renamed or replaced later, and no code outside the class has to change, because no code outside could use them.

A **field** is a variable that belongs to an object. It is declared inside the class, outside every method:

```csharp
private int level;
```

Each object has its own `level`. The usual style keeps every field private and starts its name with a lower-case letter.

## A property in front of a field

Other code still needs to read the level. A property can give read access without giving write access.

```csharp
private int level;

public int Level => level;
```

`Level` has no stored value of its own. Each time it is read, it returns the field.

A property can also have a `get` part and a `set` part, each with its own code. Inside `set`, the word `value` is the value being assigned.

```csharp
public int Level
{
    get { return level; }
    set
    {
        if (value >= 0)
        {
            level = value;
        }
    }
}
```

With this property, `tank.Level = -5;` runs the `set` code, and the field stays as it was. The caller wrote an ordinary assignment. The class still decided what happened.

The short forms from the last module are the same idea. `public int Riders { get; private set; }` asks the compiler to create a hidden field, a `get` that returns it and a `set` only the class can use.

## Fill past the top {prediction}

`Fill` is the only member that changes the level. Predict the first line of output.

```csharp example tank
Tank tank = new Tank(10);
tank.Fill(7);
tank.Fill(5);
Console.WriteLine(tank.Level);
Console.WriteLine(tank.Full);

class Tank
{
    private int level;

    public int Capacity { get; }
    public int Level => level;
    public bool Full => level == Capacity;

    public Tank(int capacity)
    {
        Capacity = capacity;
    }

    public void Fill(int amount)
    {
        level = level + amount;
        if (level > Capacity)
        {
            level = Capacity;
        }
    }
}
```

```output
10
True
```

:::question predict-cap example=tank
What is the first line of output?
- [ ] 12 :: `Fill` adds 5 to 7 and gets 12, but its next lines compare the level with `Capacity` and lower it to 10 before the method ends.
- [x] 10 :: The second `Fill` raises the level to 12, sees that it is above the capacity, and sets it to 10. No code outside `Tank` can change `level`, so `Fill` is the only place the rule has to be kept.
- [ ] 5 :: `Fill` adds to the level the tank already has. It does not replace it.
:::

## Find the error {prediction}

This example does not compile. Find the line the compiler stops at, and why.

```csharp example private-field diagnostics=[{"code":122,"line":2}]
Tank tank = new Tank(10);
tank.level = 50;
Console.WriteLine(tank.Level);

class Tank
{
    private int level;

    public int Capacity { get; }
    public int Level => level;

    public Tank(int capacity)
    {
        Capacity = capacity;
    }
}
```

:::question predict-private example=private-field
Which error does the compiler report?
- [x] Line 2, CS0122: `level` is private, so code outside `Tank` cannot use it. :: The field exists and the object has a value for it, but the name is usable only inside the class. This is the protection working: the tank cannot be set to 50 litres when it holds 10 at most.
- [ ] Line 2: `level` and `Level` are the same member, and it has no `set`. :: They are two members. `level` is a private field and `Level` is a public property that returns it. Names in C# are case-sensitive.
- [ ] Line 3: a property that returns a private field cannot be read from outside. :: `Level` is public, so any code can read it. A public member may use private members, and that is how the class shares a value without giving up control of it.
:::

## Keep the temperature in range {modification}

The starter has the private field, the property that reads it and the constructor. Fill in the two empty methods so the rule in the prompt always holds.

@task encapsulation-thermostat

## Write a parking lot class {independent}

Work from the prompt. Decide which members are public and which are private. The checks call your public members and also look at what other code is allowed to change.

@task encapsulation-parking
