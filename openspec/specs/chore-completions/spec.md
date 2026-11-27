# chore-completions Specification

## Purpose
Records that a kid did a chore and the parent's decision on it; only approved completions earn points.

## Requirements

### Requirement: The server records a pending completion with the chore's points
Inserting a completion SHALL be possible only for the service role, SHALL start as pending with no decision time, and SHALL take its points from the chore at that moment. An inactive chore, a chore assigned to another kid, or a second pending completion of the same chore by the same kid SHALL be rejected.

#### Scenario: a completion takes the chore's points
File: `supabase/tests/completions.test.ts`
- **GIVEN** Ana's kid Mia and Ana's chore "Dishes" worth 5 points for any kid
- **WHEN** the service role inserts a completion of "Dishes" by Mia with points 99 and status "approved", and Ana then changes the chore to 8 points
- **THEN** the completion is pending, has no decision time and keeps 5 points

#### Scenario: invalid completions are rejected
File: `supabase/tests/completions.test.ts`
- **GIVEN** Ana's kids Mia and Leo, an inactive chore, a chore assigned to Leo, and a pending completion of "Dishes" by Mia
- **WHEN** the service role inserts a completion of the inactive chore by Mia, of Leo's chore by Mia, and a second one of "Dishes" by Mia, and Ana herself inserts a completion
- **THEN** the first two fail with P0001 ("chore is not active", "chore is for another kid"), the third with 23505 and Ana's with 42501

### Requirement: Parents approve or reject pending completions once
Parents SHALL see the completions of their own family and SHALL be able to change only the status of a pending completion, to approved or rejected, which sets its decision time; a decided completion SHALL not change again.

#### Scenario: a parent approves and cannot change the decision
File: `supabase/tests/completions.test.ts`
- **GIVEN** a pending completion of "Dishes" by Mia in Ana's family
- **WHEN** Ana sets its status to "approved", then to "rejected", and separately tries to change its points on another pending completion
- **THEN** the approval succeeds and sets the decision time, the second change fails with P0001 "completion already decided", and the points change fails with P0001 "only the status can change"

#### Scenario: other families cannot see or decide
File: `supabase/tests/completions.test.ts`
- **GIVEN** a pending completion in Ana's family and parent Ben
- **WHEN** Ben selects completions and approves Ana's completion, and an anonymous caller selects completions
- **THEN** Ben sees none and his update affects 0 rows, the anonymous caller sees none, and the completion is still pending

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
