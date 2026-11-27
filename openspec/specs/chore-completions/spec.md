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
