## ADDED Requirements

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
