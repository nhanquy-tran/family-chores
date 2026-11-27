# Notes

## Summary

Implemented `validateChoreInput` in `packages/shared/src/chore-input.ts`, exported the types `ChoreInput` and `ChoreInputResult`, and re-exported everything from `packages/shared/src/index.ts`.

The function validates a parent's chore input against one shared rule: a 1–60 character title (after trimming), whole-number points 1–100, and an optional UUID kid id (`null`/absent = any kid). It returns `{ ok: true, chore }` with the title trimmed, `kidId` normalized to `null`, and unknown fields dropped, or `{ ok: false, errors }` with one fixed message per invalid field, all invalid fields reported together. Non-object input (including `null` and arrays) returns the title and points messages; it never throws.

Implementation uses zod for parsing (already a dependency), with zod's issues mapped to the fixed messages so callers never see zod's wording.

## Scenario verification

- **valid chore with a kid** — `chore-input.test.ts` "valid chore with a kid": trimmed title, kept points and kid id, `extra` not copied.
- **valid chore for any kid** — "valid chore for any kid": absent and `null` kidId both yield `kidId: null`.
- **title out of range** — "title out of range": blank-after-trim, 61 chars, and non-string title each yield only the title message.
- **points out of range** — "points out of range": `0`, `101`, `2.5`, `NaN` and `"5"` each yield only the points message.
- **invalid kid id** — "invalid kid id": `"kid-1"` yields only the kid message.
- **all errors together** — "all errors together": `{ title: "", points: -1, kidId: 42 }` yields all three messages; `"not an object"` yields title and points messages.

## Test concerns

None.

## Docs to update

None.
