# chore-input Specification

## Purpose
One shared rule for what a valid chore is when a parent creates or edits it, used by the web app and the database layer.

## Requirements

### Requirement: Valid chore input is cleaned
`validateChoreInput` SHALL accept a title of 1 to 60 characters after trimming, whole-number points from 1 to 100 and an optional kid id that is a UUID, and SHALL return the trimmed title, the points and the kid id or `null` when no kid is given. It SHALL ignore unknown fields.

#### Scenario: valid chore with a kid
File: `packages/shared/src/chore-input.test.ts`
- **GIVEN** the input `{ title: "  Feed the cat ", points: 5, kidId: "3f2b8c1e-9d4a-4f6b-8a2c-1e5d7f9b0a3c", extra: 1 }`
- **WHEN** it is validated
- **THEN** the result is ok with title "Feed the cat", points 5, that kid id and no `extra` field

#### Scenario: valid chore for any kid
File: `packages/shared/src/chore-input.test.ts`
- **GIVEN** the input `{ title: "Dishes", points: 100 }` and the input `{ title: "x", points: 1, kidId: null }`
- **WHEN** each is validated
- **THEN** both are ok with `kidId` null

### Requirement: Invalid chore input lists every field error
`validateChoreInput` SHALL reject input with a wrong title, points or kid id and SHALL return one fixed message per invalid field, all invalid fields together: title "Title must be 1 to 60 characters", points "Points must be a whole number from 1 to 100", kid "Kid must be a valid id".

#### Scenario: title out of range
File: `packages/shared/src/chore-input.test.ts`
- **GIVEN** titles `"   "`, a 61-character string and the number 7, each with points 5
- **WHEN** each is validated
- **THEN** each result is not ok with only the title message

#### Scenario: points out of range
File: `packages/shared/src/chore-input.test.ts`
- **GIVEN** points 0, 101, 2.5, NaN and the string "5", each with title "Dishes"
- **WHEN** each is validated
- **THEN** each result is not ok with only the points message

#### Scenario: invalid kid id
File: `packages/shared/src/chore-input.test.ts`
- **GIVEN** the input `{ title: "Dishes", points: 5, kidId: "kid-1" }`
- **WHEN** it is validated
- **THEN** the result is not ok with only the kid message

#### Scenario: all errors together
File: `packages/shared/src/chore-input.test.ts`
- **GIVEN** the input `{ title: "", points: -1, kidId: 42 }` and the input `"not an object"`
- **WHEN** each is validated
- **THEN** the first has all three messages and the second has the title and points messages
