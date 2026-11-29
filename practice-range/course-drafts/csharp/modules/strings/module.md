---
id: course:cs-foundations/module/strings
title: Strings and chars
requires: ["numeric-types"]
outcomes: [{"id":"semantics","can":"Predict string equality, char arithmetic and string literal forms.","assessment":["predict-strings","course:cs-foundations/task/strings-initials"]},{"id":"compare","can":"Compare text with an explicit StringComparison.","assessment":["course:cs-foundations/task/strings-has-code"]}]
tasks: [{"id":"course:cs-foundations/task/strings-initials","path":"tasks/initials/task.json"},{"id":"course:cs-foundations/task/strings-has-code","path":"tasks/has-code/task.json"}]
review: {"task":"course:cs-foundations/task/strings-has-code","afterModule":"course:cs-foundations/module/classes","evidence":"Open a fresh starter on a later visit, with the earlier answer closed. A first unaided pass on every case is later evidence of the skill. A hinted pass stays recorded as assisted."}
drills: ["strings/interpolate","strings/verbatim","strings/split","strings/join","strings/trim","variables/character"]
drillGap: These drills practise one string method each. They do not test char arithmetic or comparison options.
---

`string` is an immutable reference type that compares by value. `char` is a separate 16-bit numeric type. This module covers literals, comparison and building text.

## Literals

- `"text"` is a string and `'t'` is a char. They are different types: `"a" == 'a'` does not compile.
- `$"Total: {total}"` is interpolation. `{price:F2}` formats a value, and number formats follow the machine's culture.
- `@"C:\temp\new"` is a verbatim string: backslashes are literal, and `""` writes one quote.
- A raw string literal starts and ends with three or more quotes and can span lines. Quotes inside need no escaping, and the common indentation is removed:

```csharp
string json = """
    { "name": "Ada" }
    """;
```

## Strings behave like values

- Strings never change. `name.Trim()`, `ToUpper()` and `Replace()` return a new string, and calling one without using the result does nothing.
- `==` on two strings compares their characters, ordinal and case-sensitive. Cast both to `object` and `==` compares references instead.
- `s[0]` is a `char`, and `s.Length` counts UTF-16 code units.
- `char` is numeric. `'a' + 1` is the int 98, and `'A' + '.'` is 111, not `"A."`. Adding a char to a string concatenates.
- `string.IsNullOrEmpty(s)` and `string.IsNullOrWhiteSpace(s)` test for null and blank in one call.

## Compare on purpose

- `string.Equals(a, b, StringComparison.OrdinalIgnoreCase)` ignores case. Prefer it to `a.ToLower() == b.ToLower()`.
- `StartsWith`, `EndsWith`, `IndexOf` and `CompareTo` with a string argument use the current culture by default. Pass `StringComparison.Ordinal` for codes, keys and file names.
- `Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)` drops blanks and trims each part.
- Building text in a loop with `+=` copies the string each time. Use `StringBuilder` or `string.Join` for many pieces.

## Predict the comparisons {prediction}

Predict the output before you run it.

```csharp example strings
string word = "hello";
string built = "HEL".ToLower() + "lo";
Console.WriteLine(word == built);
Console.WriteLine((object)word == (object)built);
Console.WriteLine("Hello".Equals("hello", StringComparison.OrdinalIgnoreCase));
Console.WriteLine(word[0] + 1);
Console.WriteLine(word[0] + "!");
```

```output
True
False
True
105
h!
```

:::question predict-strings example=strings
What are the five lines?
- [x] True, False, True, 105, h! :: == on strings compares characters. Through object it compares references, and `built` is a new object made at run time. A char plus an int is an int, while a char plus a string is a string.
- [ ] True, True, True, i, h! :: Casting to object switches == to reference comparison. `'h' + 1` is the number 105, not the next letter.
- [ ] False, False, False, 105, h! :: String == compares content, and OrdinalIgnoreCase ignores case.
:::

## Build and compare text {independent}

One task builds text from chars, and the other compares text without caring about case.

@tasks strings-initials strings-has-code
