# Bug-hunt notes – Campus Cart team (Session 8)

Worked on the instructor's sample app (`Instructor/demos/bug-hunt`, copied to a
throwaway folder so the instructor files stay untouched). Method used every time:
**reproduce → isolate → hypothesise → fix → regression test.**

Baseline: `npm test` was green (3 tests) — the seeded bugs were invisible to it.
I wrote 5 failing tests first (`tests/bugs.test.js`), confirmed all 5 failed for the
right reasons, then fixed the root cause and re-ran: **8/8 tests pass**.

Result: **5 / 5 bugs found and fixed.** Approximate time: ~18 minutes total.

| # | Symptom | Hypothesis (before fixing) | Root cause | Fix | Regression test |
|---|---------|----------------------------|-----------|-----|-----------------|
| 1 | Page 1 never shows "Write PRD draft" | Off-by-one in the page offset | `start = page * limit` treats page 1 as the second page | `start = (max(1,page) - 1) * limit` | "page 1 includes the first task" |
| 2 | `q=write` finds only one of two tasks | Case-sensitive `includes` | `t.title.includes(q)` is case-sensitive | compare both lower-cased | "search is case-insensitive" |
| 3 | `?done=false` returns nothing / wrong tasks | Filter compares against a wrong boolean | `Boolean("false") === true`, so it filtered for done tasks | parse `'true'`/`'false'` explicitly, compare with `===` | "?done=false returns only unfinished tasks" |
| 4 | User 2 can delete user 1's task | Missing ownership check on DELETE | `DELETE` never compares `task.ownerId` with `req.userId` | look up the task and return **403** when not the owner | "another user cannot delete someone else's task" |
| 5 | A task shows `urgent` when it had no tags | `reset()` does not clear the tags array | `Object.assign(DEFAULT_TASK, …)` mutates one shared object; every task's `tags` points at the same array | build a fresh object with a fresh `tags: []` per task | "tags do not leak between tasks" |

## Most interesting case: the agent's first guess was wrong (bug 5)

My first hypothesis (and the agent's) was that `reset()` failed to clear state, so the
first fix attempt added `DEFAULT_TASK.tags = []` in `reset()`. That **did not** fix it,
because the leak is not in `reset`: `Object.assign(DEFAULT_TASK, { … })` writes the new
id/title into the single shared `DEFAULT_TASK`, and `tasks.push({ ...task })` copies the
*reference* to the same `tags` array. Every task therefore shares one array. The correct,
minimal fix is to stop using a shared default:

```diff
- const task = Object.assign(DEFAULT_TASK, { id: nextId++, title, ownerId });
- if (tags) task.tags.push(...tags);
- tasks.push({ ...task });
- return tasks[tasks.length - 1];
+ const task = { id: nextId++, title, ownerId, done: false, tags: [] };
+ if (Array.isArray(tags)) task.tags.push(...tags);
+ tasks.push(task);
+ return task;
```

Lesson: reproduce with a test that fails for the **right reason** before trusting a
hypothesis; "shared mutable default" bugs hide behind an innocent-looking `reset()`.

## What the tests proved

```
tests/basic.test.js  (3)  ✓   existing tests still pass
tests/bugs.test.js   (5)  ✓   one regression test per seeded bug
```

Each fix is a one-line-ish root-cause change; no test was edited to make it pass.
