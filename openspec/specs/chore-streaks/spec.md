# chore-streaks Specification

## Purpose
Counts a kid's current streak of consecutive days with at least one approved chore.

## Requirements

### Requirement: The streak counts consecutive days back from today or yesterday
`currentStreak` SHALL count consecutive calendar days that are in the given dates, starting from today when today is in them, otherwise from yesterday, and SHALL ignore duplicates, order and dates after today.

#### Scenario: streak including today
File: `packages/shared/src/streaks.test.ts`
- **GIVEN** dates 2026-11-25, 2026-11-27, 2026-11-26, 2026-11-27 and today 2026-11-27
- **WHEN** the streak is computed
- **THEN** it is 3

#### Scenario: today not done yet keeps yesterday's streak
File: `packages/shared/src/streaks.test.ts`
- **GIVEN** dates 2026-11-25 and 2026-11-26 and today 2026-11-27
- **WHEN** the streak is computed
- **THEN** it is 2

#### Scenario: a gap breaks the streak
File: `packages/shared/src/streaks.test.ts`
- **GIVEN** dates 2026-11-24 and 2026-11-25 and today 2026-11-27, and an empty list with today 2026-11-27
- **WHEN** each streak is computed
- **THEN** both are 0

#### Scenario: streak across a month and year end
File: `packages/shared/src/streaks.test.ts`
- **GIVEN** dates 2026-12-30, 2026-12-31, 2027-01-01 and 2027-01-02, and a future date 2027-01-05, with today 2027-01-02
- **WHEN** the streak is computed
- **THEN** it is 4

### Requirement: Invalid dates are rejected
`currentStreak` SHALL throw a `RangeError` when today or any date is not a real `YYYY-MM-DD` calendar date.

#### Scenario: invalid date strings
File: `packages/shared/src/streaks.test.ts`
- **GIVEN** the date "2026-02-30" in the list, and separately today "27/11/2026"
- **WHEN** each streak is computed
- **THEN** each throws a RangeError
