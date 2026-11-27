## ADDED Requirements

### Requirement: Earned points survive deleting a chore
Deleting a chore that has any completion SHALL fail with SQLSTATE 23503 and leave the chore and its completions unchanged; deleting a chore without completions SHALL succeed. Deleting a kid SHALL still delete that kid's completions, and deleting a family SHALL still delete its kids, chores and completions.

#### Scenario: a chore with completions cannot be deleted
File: `supabase/tests/keep-earned-points.test.ts`
- **GIVEN** Ana's kid Mia, Ana's chore "Dishes" worth 5 points, and an approved completion of "Dishes" by Mia
- **WHEN** Ana deletes "Dishes", then sets "Dishes" inactive
- **THEN** the delete fails with SQLSTATE 23503, the approved completion still has 5 points, and making the chore inactive succeeds

#### Scenario: a chore without completions can be deleted
File: `supabase/tests/keep-earned-points.test.ts`
- **GIVEN** Ana's chore "Bins" with no completions
- **WHEN** Ana deletes "Bins"
- **THEN** the delete affects 1 row and "Bins" no longer exists

#### Scenario: deleting a kid still removes the kid's completions
File: `supabase/tests/keep-earned-points.test.ts`
- **GIVEN** Ana's kid Mia, chore "Dishes" assigned to Mia, and an approved completion of "Dishes" by Mia
- **WHEN** Ana deletes Mia
- **THEN** the delete succeeds, no completion by Mia remains, and "Dishes" still exists with no kid

#### Scenario: deleting a family still removes everything
File: `supabase/tests/keep-earned-points.test.ts`
- **GIVEN** Ana's family with kid Mia, chore "Dishes" and an approved completion of "Dishes" by Mia
- **WHEN** the service role deletes Ana's family
- **THEN** the delete succeeds and no kid, chore or completion of that family remains
