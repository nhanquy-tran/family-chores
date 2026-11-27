# Design

- Use `zod` (already a dependency of `@fc/shared`) for parsing, but map its issues to the fixed messages below so callers never see zod's wording.
- Messages (exact text, tests assert them):
  - `title`: "Title must be 1 to 60 characters" (after trimming; also when not a string)
  - `points`: "Points must be a whole number from 1 to 100" (also when not a number, NaN, or a numeric string)
  - `kidId`: "Kid must be a valid id" (when present and not a UUID string; `null` and `undefined` mean any kid)
- All invalid fields are reported together, not only the first.
- Input that is not an object returns errors for `title` and `points`.
- Unknown extra fields are ignored and not copied to the result.

## Data model
None. Pure function, nothing stored.

## Contracts
New export `validateChoreInput` and types `ChoreInput` (`{ title: string; points: number; kidId: string | null }`) and `ChoreInputResult` from `@fc/shared`.

## Failure modes
No external calls. Any input, including `null`, arrays and non-objects, returns a result and never throws.

## Alternatives
Hand-written checks without zod: fewer lines for three fields, but zod is already a dependency and later issues add more schemas. Either is acceptable; messages are fixed either way.

## ADR impact
Follows decision 0003 (points are integers). No new decision.
