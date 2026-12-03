---
id: course:cs-foundations/module/objects
title: Objects and classes
requires: []
outcomes: [{"id":"own","can":"Say which values belong to which object.","assessment":["predict-own","course:cs-foundations/task/objects-bus"]},{"id":"trace","can":"Predict what two variables for one object share.","assessment":["predict-shared"]},{"id":"protect","can":"Say which code may change a property, and read the error when other code tries.","assessment":["predict-readonly"]},{"id":"transfer","can":"Return a new object and leave the one you were given unchanged.","assessment":["course:cs-foundations/task/objects-label"]}]
tasks: [{"id":"course:cs-foundations/task/objects-bus","path":"tasks/bus/task.json"},{"id":"course:cs-foundations/task/objects-label","path":"tasks/label/task.json"}]
review: {"task":"course:cs-foundations/task/objects-label","afterModule":"course:cs-foundations/module/records","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["classes/empty","classes/auto-property","classes/instance-method","constructors/assign"]
drillGap: These drills practise one member form each. They do not check a sequence of calls on one object.
---

So far a program has been values in variables, plus static methods that receive those values as parameters. A **class** lets you keep a set of related values and the methods that work on them together, as one thing with one name. This module covers why that helps, how to write a class, and what a variable of a class type really holds.

## Why group data with methods

Take a book with a title and a page count. Without a class they are two separate variables, and every method that works on a book needs both passed in.

```csharp
static string Describe(string title, int pages)
{
    return $"{title} ({pages} pages)";
}
```

That works for one book. It gets harder as the program grows.

- With ten books there are twenty variables, and nothing says which title belongs to which page count.
- Any line of code can pass the title of one book with the pages of another. The compiler cannot notice.
- Adding a third value, such as an author, means changing every method and every call.

A class solves this by giving the group a name. A `Book` holds its own title and pages, and the methods that describe or change a book are written inside `Book`. Code that uses a book passes one value around and asks it to do things: `book.Describe()`.

## A class describes, an object exists

A **class** is a description of one kind of thing: which values it holds and what it can do. Writing a class creates no book. It only says what every book looks like.

An **object** is one actual thing made from that description. `new Book("Dune", 400)` creates one. Each object has its own copy of the values, so two books have two titles.

- The class is written once. Objects are created as often as the program needs, each with `new`.
- The values an object holds at a given moment are its **state**. Changing one object's state does not touch any other object.
- A class is also a type. `Book book` declares a variable that refers to a `Book` object, the same way `int count` declares a variable for a whole number.

## Each object has its own values {prediction}

Two buses are created from one class. Riders get on each one. Predict the first line of output.

```csharp example two-buses
Bus north = new Bus("12A");
Bus south = new Bus("40");
north.GetOn(5);
south.GetOn(2);
north.GetOn(1);
Console.WriteLine(north.Riders);
Console.WriteLine(south.Riders);

class Bus
{
    public string Route { get; }
    public int Riders { get; private set; }

    public Bus(string route)
    {
        Route = route;
    }

    public void GetOn(int count)
    {
        Riders = Riders + count;
    }
}
```

```output
6
2
```

:::question predict-own example=two-buses
What is the first line of output?
- [ ] 8 :: That adds every rider on both buses. Each `Bus` object has its own `Riders`, and `south.GetOn(2)` changes only the bus `south` refers to.
- [x] 6 :: `north.GetOn(5)` and `north.GetOn(1)` both run on the same object, so its `Riders` goes from 0 to 5 to 6. The call on `south` changes a different object.
- [ ] 1 :: `GetOn` adds to the count the bus already has. It does not replace it.
:::

## The parts of a class

The `Bus` class above has three kinds of member. Most classes are built from these.

- A **property** is a named value on each object. `public string Route { get; }` can be read by any code and is set once, when the object is created. `public int Riders { get; private set; }` can be read by any code and changed only by code inside the class. The module on hiding state explains why a class limits changes this way.
- The **constructor** has the same name as the class and no return type. It runs once, when `new` creates the object, and gives the properties their first values. `new Bus("12A")` passes `"12A"` to the `route` parameter.
- A method without the word `static` is an **instance method**. It is called on one object, as in `north.GetOn(5)`, and it reads and changes that object's own properties.

A property can also work out its value each time it is read: `public bool Empty => Riders == 0;`. Nothing is stored for it, so it can never disagree with `Riders`.

## A method works on its own object

Inside `GetOn`, the name `Riders` has no object in front of it. It means the `Riders` of whichever object the method was called on. In `north.GetOn(5)` that is the bus `north` refers to. In `south.GetOn(2)` it is the other one.

The word `this` names that object explicitly. `this.Riders` and `Riders` mean the same inside an instance method. `this` is needed only when a parameter has the same name as a member:

```csharp
public Bus(string Route)
{
    this.Route = Route;
}
```

The usual style avoids the clash: property names start with a capital letter and parameter names do not, so `Route = route;` is clear without `this`.

## Two names, one object {prediction}

`same` is assigned from `book`, then the book is renamed through `same`. Predict the first line of output.

```csharp example card
Book book = new Book("Dune", 400);
Book same = book;
same.Rename("Dune Messiah");
Console.WriteLine(book.Title);
Console.WriteLine(book.Describe());

class Book
{
    public string Title { get; private set; }
    public int Pages { get; }

    public Book(string title, int pages)
    {
        Title = title;
        Pages = pages;
    }

    public void Rename(string title)
    {
        Title = title;
    }

    public string Describe()
    {
        return $"{Title} ({Pages} pages)";
    }
}
```

```output
Dune Messiah
Dune Messiah (400 pages)
```

:::question predict-shared example=card
What is the first line of output?
- [ ] Dune :: `same` and `book` refer to the same object, so the rename is visible through `book`.
- [x] Dune Messiah :: A class variable holds a **reference** to an object. `Book same = book;` copies that reference, not the object, so both names refer to one book and see the rename. An `int` is different: assigning it copies the number itself. Only `new` creates another object.
- [ ] Dune Messiah (400 pages) :: The first print shows only the `Title`. `Describe` is called on the next line.
:::

## Find the error {prediction}

This example does not compile. Find the line the compiler stops at, and why.

```csharp example bad-set diagnostics=[{"code":200,"line":2}]
Book book = new Book("Dune", 400);
book.Pages = 450;
Console.WriteLine(book.Pages);

class Book
{
    public string Title { get; private set; }
    public int Pages { get; }

    public Book(string title, int pages)
    {
        Title = title;
        Pages = pages;
    }
}
```

:::question predict-readonly example=bad-set
Which error does the compiler report?
- [ ] Line 1: the constructor needs the property names, as in `Title: "Dune"`. :: The constructor takes its values in order, so `new Book("Dune", 400)` is fine.
- [x] Line 2, CS0200: `Pages` has only `get`, so it cannot be assigned there. :: A get-only property can be given its value at its declaration or in the constructor, but not by this caller. That is deliberate: the class decides which changes are allowed, and other code goes through its methods, the way `Rename` changes `Title`.
- [ ] Line 3: a property cannot be printed directly. :: `book.Pages` is an `int` and prints like any other. The compiler stops at line 2.
:::

## Finish the bus class {modification}

The starter has the properties and the constructor. Fill in the two empty methods.

@task objects-bus

## Return a new label {independent}

Work from the prompt. The label you are given must be left as it was.

@task objects-label
