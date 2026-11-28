# weekly-summary Specification

## Purpose
Builds a short, plain-text summary of a family's week: chores, points and pocket money per kid.

## Requirements

### Requirement: Cents are formatted with two decimals
`formatCents` SHALL format whole, non-negative cents as units, a dot and two digits, with no separator or symbol, and SHALL throw a `RangeError` for negative or non-integer cents.

#### Scenario: formatting cents
File: `packages/shared/src/weekly-summary.test.ts`
- **GIVEN** the amounts 150, 5, 0 and 123456 cents
- **WHEN** each is formatted
- **THEN** the results are "1.50", "0.05", "0.00" and "1234.56"

#### Scenario: invalid cents
File: `packages/shared/src/weekly-summary.test.ts`
- **GIVEN** the amounts -1 and 1.5
- **WHEN** each is formatted
- **THEN** each throws a RangeError

### Requirement: The summary lists kids by points with a total
`weeklySummary` SHALL return a "Week of" line, one line per kid sorted by points (highest first, then name), and a total line, using singular words for a count of 1 and "no chores this week" for a kid with 0 chores.

#### Scenario: summary of a week
File: `packages/shared/src/weekly-summary.test.ts`
- **GIVEN** week start "2026-11-23" and kids Mia (4 chores, 20 points, 500 cents), Ben (1 chore, 1 point, 25 cents), Ava (2 chores, 20 points, 500 cents) and Leo (0 chores, 0 points, 0 cents)
- **WHEN** the summary is built
- **THEN** it is exactly the lines "Week of 2026-11-23", "Ava: 2 chores, 20 points, 5.00", "Mia: 4 chores, 20 points, 5.00", "Ben: 1 chore, 1 point, 0.25", "Leo: no chores this week", "Total: 10.25" joined by newlines

#### Scenario: a week without kids
File: `packages/shared/src/weekly-summary.test.ts`
- **GIVEN** week start "2026-11-23" and no kids
- **WHEN** the summary is built
- **THEN** it is "Week of 2026-11-23" and "Total: 0.00" joined by a newline

### Requirement: The star of the week is the kid with the most points
`starOfTheWeek` SHALL return the name of the kid with the most points, breaking ties by name in ascending order, and SHALL return null when there are no kids or no kid has more than 0 points.

#### Scenario: one kid has the most points
File: `packages/shared/src/weekly-summary.test.ts`
- **GIVEN** kids Ben (5 points), Mia (12 points) and Leo (3 points)
- **WHEN** the star of the week is chosen
- **THEN** it is "Mia"

#### Scenario: a tie is broken by name
File: `packages/shared/src/weekly-summary.test.ts`
- **GIVEN** kids Mia (20 points) and Ava (20 points)
- **WHEN** the star of the week is chosen
- **THEN** it is "Ava" and the input list is still Mia then Ava

#### Scenario: nobody earned points
File: `packages/shared/src/weekly-summary.test.ts`
- **GIVEN** an empty list of kids, and separately kids Ben (0 points) and Mia (0 points)
- **WHEN** the star of the week is chosen for each
- **THEN** both results are null
