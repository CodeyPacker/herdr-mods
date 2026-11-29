# C# course validation

From the repository root run `node practice-range/scripts/verify-course.mjs csharp`. The script loads the repository's C# runner, builds the checker once in a temporary folder, and sends every example, answer and wrong answer through the same `check` the product uses. Nothing is downloaded. Each check starts two .NET processes, so a full run takes a few minutes. Pass module keys to check part of the course, for example `verify-course.mjs csharp types patterns`.

## Full course run

Recorded on 2026-11-29 for version 1.0.0-preview.1, with .NET SDK 10.0.301 and Node.js 25.2.1 on macOS. The run took about 3 minutes.

| What | Count |
| --- | ---: |
| Tasks checked | 33 (29 in lessons, 4 readiness checks) |
| Runnable examples with matching output | 17 |
| Examples with the expected compiler error | 10 |
| Reference answers passing a case | 36 |
| Alternative answers passing a case | 36 |
| Starters run against a case | 36 |
| Wrong answers failing for their named reason | 71 |
| Wrong-answer runs in total | 77 |

Case counts are higher than task counts because the two `statements` tasks run against two and three supplied cases. Every starter fails its suite. Two starters do not compile on purpose, because reading the compiler error is the task: `shape-order` and `patterns-repair-caption`.

## What a wrong answer has to show

Each task names at least two wrong answers, and each one is the C# mistake its module teaches. The verifier requires the named failure, not just any failure.

| Kind of witness | Count | Example |
| --- | ---: | --- |
| A named check is false | 57 | `records-increment-all`: calling `Increment()` on a `foreach` variable changes a copy, so check 1 fails. |
| The answer throws while a check runs | 9 | `nulls-describe`: `profile?.Home.City` throws `NullReferenceException` when `Home` is null. |
| The answer does not compile | 4 | `generics-cache`: `==` on an unconstrained type parameter gives CS0019. |
| A syntax rule is not met | 1 | `linq-minutes-by-owner`: grouping without `GroupBy`. |

## Product checks

`tests/course-csharp.test.mjs` loads the built pack and drives a real enrollment through the course service: a prediction question, a runnable example, an expected compiler error, a `statements` task with three cases, a `members` task with supplied records, and the final assessment. It also asserts that learner-facing text does not lean on another programming language. Six native panel fixtures in `tests/check-courses.mjs` render the C# module list, a lesson, three kinds of task and a readiness check.

## What this does not establish

The verifier proves the code behaves as described. It cannot judge whether an explanation is clear, whether the pacing suits an experienced programmer, or whether passing a task means the skill will last. Those need a learner. The owner is the first tester, on the experienced path.
