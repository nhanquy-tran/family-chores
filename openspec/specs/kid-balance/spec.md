# kid-balance Specification

## Purpose
Gives each kid's points balance: the sum of their approved completions, computed in the database.

## Requirements

### Requirement: Balances sum approved points per kid of the caller's family
`kid_balances()` SHALL return one row per kid of the caller's family, ordered by name, with the sum of the points of that kid's approved completions, or 0 when there are none; pending and rejected completions SHALL not count.

#### Scenario: balances count only approved completions
File: `supabase/tests/kid-balance.test.ts`
- **GIVEN** Ana's kids Mia and Leo, chores worth 5 and 3 points, and Mia's completions: 5 approved, 3 approved, 5 pending, 3 rejected; Leo has none
- **WHEN** Ana calls `kid_balances()`
- **THEN** the rows are Leo with 0 points and Mia with 8 points, in that order

### Requirement: Balances are private to the family
`kid_balances()` SHALL return only the caller's own kids and SHALL not be executable by anonymous callers.

#### Scenario: another family and an anonymous caller
File: `supabase/tests/kid-balance.test.ts`
- **GIVEN** Ana's kid Mia with an approved completion and parent Ben with kid Zoe
- **WHEN** Ben calls `kid_balances()` and an anonymous caller calls it
- **THEN** Ben gets only Zoe with 0 points and the anonymous call fails with SQLSTATE 42501
