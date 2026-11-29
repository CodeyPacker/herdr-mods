---
id: course:cs-foundations/module/classes
title: Classes and properties
requires: ["string-literals","optional-named"]
outcomes: [{"id":"construction","can":"Predict the order of construction and what an object initializer can set.","assessment":["predict-construction","predict-init","course:cs-foundations/task/classes-settings"]},{"id":"access","can":"Control who can set a property.","assessment":["course:cs-foundations/task/classes-book"]}]
tasks: [{"id":"course:cs-foundations/task/classes-settings","path":"tasks/settings/task.json"},{"id":"course:cs-foundations/task/classes-book","path":"tasks/book/task.json"}]
review: {"task":"course:cs-foundations/task/classes-settings","afterModule":"course:cs-foundations/module/nulls","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["classes/auto-property","classes/get-only","classes/init","classes/private-set","classes/computed","classes/static-class","constructors/primary","constructors/object","constructors/chain","typeMembers/required"]
drillGap: These drills practise one member form each. They do not test when an object initializer runs.
---

A class is a reference type with fields, properties, methods and constructors. Most of what is specific to C# is in properties and in how an object is built.

## Access and members

- Members are `private` unless you say otherwise. A class with no modifier is `internal`, which means visible only inside its own assembly.
- Fields hold data and are usually private. Public data is exposed through **properties**.
- Methods are not virtual by default. Inheritance and interfaces covers `virtual` and `override`.
- A `static class` holds only static members and cannot be created. Use it for helpers and extension methods.

## Properties

A property looks like a field to the caller but is a pair of methods.

```csharp
public class Account
{
    public string Owner { get; }                 // set only in a constructor
    public decimal Balance { get; private set; } // only this class can set it
    public string Tag { get; init; } = "";       // set in a constructor or object initializer
    public bool Empty => Balance == 0;           // computed on every read
    public required string Currency { get; init; } // callers must set it

    public Account(string owner) => Owner = owner;
}
```

- `{ get; set; }` and its variants are auto-properties. The compiler writes the hidden field.
- `=> expression` is a computed property with no storage.
- `required` makes the compiler reject a `new` that does not set the property.

## Construction order

`new Account("Ada") { Tag = "vip", Currency = "EUR" }` runs in this order:

1. Field and property initializers, such as `= ""`.
2. The constructor body.
3. The **object initializer** `{ Tag = ..., Currency = ... }`, which sets properties after the constructor has returned.

A value the constructor calculates from properties cannot see what the object initializer sets later.

**Primary constructors** put parameters on the class itself: `class Account(string owner) { ... }`. The parameters are in scope in every member, but they are not properties. Expose one with `public string Owner => owner;`.

## Follow the construction {prediction}

Predict the output before you run it.

```csharp example construction
var card = new Card("Write") { Points = 3 };
Console.WriteLine(card.Label);
card.Points += 2;
Console.WriteLine(card.Label);
var same = card;
same.Points = 1;
Console.WriteLine(card.Points);

class Card(string title)
{
    public int Points { get; set; } = 10;
    public string Label => $"{title}: {Points}";
}
```

```output
Write: 3
Write: 5
1
```

:::question predict-construction example=construction
What are the three lines?
- [x] `Write: 3`, `Write: 5`, `1` :: The initializer sets Points to 10, then the object initializer replaces it with 3. Label is computed on every read. `same` refers to the same object, because a class is a reference type.
- [ ] `Write: 10`, `Write: 12`, `5` :: The object initializer runs after the property initializer and overwrites the 10.
- [ ] `Write: 3`, `Write: 5`, `5` :: `var same = card;` copies the reference, not the object.
:::

## Setting an init property later {prediction}

This does not compile. Predict the error before you run it.

```csharp example init diagnostics=[{"code":8852,"line":2}]
var item = new Item { Name = "a" };
item.Name = "b";

class Item
{
    public string Name { get; init; } = "";
}
```

:::question predict-init example=init
What does the compiler report?
- [x] Line 2, CS8852: an init-only property can be set only in an object initializer or a constructor :: init allows `new Item { Name = "a" }` and rejects every assignment after that.
- [ ] Line 1, because init properties cannot be set in an object initializer :: Object initializers are exactly where init properties can be set.
- [ ] Nothing. Name becomes "b" :: That is what `set` would allow. `init` does not.
:::

## Build the classes {independent}

One task depends on construction order, and the other on who may set each property.

@tasks classes-settings classes-book
