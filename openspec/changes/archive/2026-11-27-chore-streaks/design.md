# Design

- Dates are calendar days as `YYYY-MM-DD` strings in the family's timezone; the function does no timezone work. Do the day arithmetic in UTC on those strings (e.g. `Date.UTC`) so daylight saving cannot shift a day.
- Algorithm: put the dates in a set. Start at `today` if it is in the set, otherwise at the day before `today`. Count back one day at a time while the day is in the set.
- Dates after `today` are ignored.
- A string that is not a real `YYYY-MM-DD` date (in `dates` or `today`) throws `RangeError`.

## Data model
None.

## Contracts
New export `currentStreak` from `@fc/shared`.

## Failure modes
Invalid date strings throw `RangeError` (a caller bug, not user input).

## Alternatives
Sort and walk the list: same result, the set is simpler and ignores duplicates for free.

## ADR impact
None.
