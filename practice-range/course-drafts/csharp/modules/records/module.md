---
id: course:cs-foundations/module/records
title: Structs, records and copies
requires: ["property","init-only","object-initializer"]
outcomes: [{"id":"copies","can":"Predict when a value is copied and when a reference is shared.","assessment":["predict-copies","predict-list-struct","course:cs-foundations/task/records-increment-all"]},{"id":"equality","can":"Choose a record for value equality and copy one with with.","assessment":["course:cs-foundations/task/records-slot"]}]
tasks: [{"id":"course:cs-foundations/task/records-increment-all","path":"tasks/increment-all/task.json"},{"id":"course:cs-foundations/task/records-slot","path":"tasks/slot/task.json"}]
review: {"task":"course:cs-foundations/task/records-increment-all","afterModule":"course:cs-foundations/module/collections","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["classes/record","classes/struct","constructors/with","typeMembers/record-struct","typeMembers/readonly-record","typeMembers/readonly-struct","typeMembers/deconstruct-record","conversions/box"]
drillGap: These drills practise one declaration each. They do not test changing a struct held in a list.
---

C# has four ways to declare a data type: `class`, `struct`, `record` and `record struct`. They differ in two things, copying and equality.

| Declaration | Kind | Assignment copies | `==` compares |
| --- | --- | --- | --- |
| `class` | reference | the reference | references, unless overloaded |
| `struct` | value | every field | not available unless you declare it |
| `record` | reference | the reference | values of every property |
| `record struct` | value | every field | values of every property |

## Structs

- Assigning a struct, passing it to a method or returning it copies every field.
- Reading a struct from a `List<T>`, a property or a `foreach` variable gives a copy. Changing the copy leaves the original alone. The compiler rejects `list[0].X = 5` (CS1612) but silently allows a method call on the copy, such as `list[0].Move()`.
- Array elements are the exception: `array[0].X = 5` changes the element in place.
- Converting a struct to `object` or to an interface **boxes** it, which copies it onto the heap.
- Keep structs small and immutable: `readonly struct Point(int X, int Y)`. Use a class when in doubt.

## Records

```csharp
public record Tag(string Name, int Count);
```

- That one line declares init-only properties, a constructor, value equality, a readable `ToString()` and deconstruction: `var (name, count) = tag;`.
- `tag with { Count = 2 }` returns a copy with one property changed. The copy is shallow, so a list inside it is still shared with the original.
- `record struct` gives the same features to a value type. Its positional properties are settable unless you write `readonly record struct`.

## Copy or share? {prediction}

Predict the output before you run it.

```csharp example copies
var first = new Point(1, 2);
var second = first;
second.X = 9;
Console.WriteLine(first.X);
var tag = new Tag("x", 1);
var changed = tag with { Count = 2 };
Console.WriteLine(tag.Count);
Console.WriteLine(tag == new Tag("x", 1));
Console.WriteLine(new Box(1) == new Box(1));
Console.WriteLine(changed);

struct Point
{
    public int X;
    public int Y;
    public Point(int x, int y) { X = x; Y = y; }
}
record Tag(string Name, int Count);
class Box(int value)
{
    public int Value => value;
}
```

```output
1
1
True
False
Tag { Name = x, Count = 2 }
```

:::question predict-copies example=copies
What are the five lines?
- [x] 1, 1, True, False, then `Tag { Name = x, Count = 2 }` :: `second` is a copy of the struct. `with` makes a new record and leaves `tag` alone. Records compare by value, classes by reference, and records print their properties.
- [ ] 9, 2, True, True, then `Tag` :: Structs copy on assignment, `with` does not change the original, a class compares references, and a record's ToString lists its values.
- [ ] 1, 1, False, False, then `Tag { Name = x, Count = 2 }` :: A record's == compares its property values, so two records with equal values are equal.
:::

## A struct in a list {prediction}

This does not compile. Predict the error before you run it.

```csharp example list-struct diagnostics=[{"code":1612,"line":2}]
var points = new List<Point> { new Point(1, 2) };
points[0].X = 5;

struct Point
{
    public int X;
    public int Y;
    public Point(int x, int y) { X = x; Y = y; }
}
```

:::question predict-list-struct example=list-struct
What does the compiler report?
- [x] Line 2, CS1612: the list returns a copy of the struct, so the assignment would be lost :: Read it into a local, change it, then store it back with `points[0] = point;`.
- [ ] Nothing. The point in the list now has X = 5 :: That works for an array element, not for an item returned by a list's indexer.
- [ ] Line 1, because a list cannot hold structs :: Lists hold structs fine. Reading one out gives a copy.
:::

## Change copies on purpose {independent}

One task changes structs held in a list. The other picks the type that makes == compare values.

@tasks records-increment-all records-slot
