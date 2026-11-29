---
id: course:cs-foundations/module/inheritance
title: Inheritance and interfaces
requires: ["property","constructor","list"]
outcomes: [{"id":"dispatch","can":"Predict which method runs for virtual, hidden and default interface members.","assessment":["predict-dispatch","predict-default-member","course:cs-foundations/task/inheritance-urgent-card"]},{"id":"type-test","can":"Work with mixed objects through an interface and is.","assessment":["course:cs-foundations/task/inheritance-total"]}]
tasks: [{"id":"course:cs-foundations/task/inheritance-urgent-card","path":"tasks/urgent-card/task.json"},{"id":"course:cs-foundations/task/inheritance-total","path":"tasks/total/task.json"}]
review: {"task":"course:cs-foundations/task/inheritance-urgent-card","afterModule":"course:cs-foundations/module/exceptions","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["classes/inherit","classes/override","classes/abstract","classes/sealed","classes/interface","constructors/base","typeMembers/default-interface","typeMembers/explicit-interface","conversions/is-pattern","conversions/as"]
drillGap: These drills practise one declaration each. They do not test hiding against overriding through a base variable.
---

A class can inherit from one class and implement any number of interfaces. The main C# surprise is that methods are not virtual unless you say so.

## Overriding

- A base member must be `virtual` (or `abstract`) before a derived class can `override` it. The compiler rejects `override` on a plain method (CS0506).
- Declaring a method with the same signature and no `override` **hides** the base method. The compiler warns (CS0108), and `new` silences the warning. Which method runs then depends on the variable's declared type, not the object.
- `abstract` classes cannot be created, and `abstract` members have no body and must be overridden. `sealed` stops further inheritance or overriding.
- `: base(title)` calls the base constructor, and `base.Label()` calls the base version of a member.

## Interfaces

- `interface IShape { double Area(); }` declares a contract. Its members are public by default.
- An interface can include a **default implementation**. A class that does not implement that member inherits it only through the interface. The member can be called through an `IShape` variable but not through a variable of the class type.
- **Explicit implementation**, `double IShape.Area() => ...`, hides the member from the class's own surface. It is reached only through the interface.

## Testing types

- `if (item is IShape shape)` tests and converts in one step. Pattern matching builds on this.
- `item as IShape` gives null when the conversion fails. `(IShape)item` throws `InvalidCastException`.
- `GetType() == typeof(Circle)` tests the exact type, while `is Circle` also matches subclasses.

## Which method runs? {prediction}

Predict the output before you run it.

```csharp example dispatch
Animal pet = new Dog();
Console.WriteLine(pet.Name());
Console.WriteLine(pet.Sound());
Console.WriteLine(new Dog().Sound());
IGreeter greeter = new Dog();
Console.WriteLine(greeter.Greet());

class Animal
{
    public virtual string Name() => "animal";
    public string Sound() => "...";
}
class Dog : Animal, IGreeter
{
    public override string Name() => "dog";
    public new string Sound() => "woof";
}
interface IGreeter
{
    string Greet() => "hello";
}
```

```output
dog
...
woof
hello
```

:::question predict-dispatch example=dispatch
What are the four lines?
- [x] dog, ..., woof, hello :: Name is virtual, so the object's override runs. Sound is hidden, not overridden, so an Animal variable calls Animal's version. Greet comes from the interface's default implementation.
- [ ] dog, woof, woof, hello :: `new` hides the base method instead of overriding it. Through an Animal variable, Animal.Sound runs.
- [ ] animal, ..., woof, hello :: Name is virtual and overridden, so the Dog version runs even through an Animal variable.
:::

## A default member through the class {prediction}

This does not compile. Predict the error before you run it.

```csharp example default-member diagnostics=[{"code":1061,"line":2}]
var dog = new Dog();
Console.WriteLine(dog.Greet());

class Dog : IGreeter
{
}
interface IGreeter
{
    string Greet() => "hello";
}
```

:::question predict-default-member example=default-member
What does the compiler report?
- [x] Line 2, CS1061: Dog has no member named Greet :: A default interface member belongs to the interface. Call it through an IGreeter variable, as in `((IGreeter)dog).Greet()`.
- [ ] Nothing. It prints hello :: Default members are not inherited into the class's own members.
- [ ] Line 4, because Dog does not implement Greet :: The default implementation satisfies the interface, so the class compiles.
:::

## Override and test {independent}

One task must override, not hide. The other works through an interface with mixed objects.

@tasks inheritance-urgent-card inheritance-total
