# chores Specification

## Purpose
Parents keep the chores of their family: a trimmed title, a points value and optionally the one kid who may do it.

## Requirements

### Requirement: Parents manage the chores of their own family
`public.chores` SHALL store a trimmed title of 1 to 60 characters, whole points from 1 to 100, an optional kid and an active flag (default true), and authenticated parents SHALL be able to select, insert, update and delete only chores of their own family.

#### Scenario: a parent creates, edits and deletes a chore
File: `supabase/tests/chores.test.ts`
- **GIVEN** parent Ana with kid Mia in her family
- **WHEN** Ana inserts chore "Feed the cat" for 5 points for Mia, sets its points to 10 and active to false, then deletes it
- **THEN** each statement succeeds and the inserted chore was active

#### Scenario: invalid title or points are rejected
File: `supabase/tests/chores.test.ts`
- **GIVEN** parent Ana
- **WHEN** Ana inserts chores with title "", title " Dishes", a 61-character title, points 0 and points 101
- **THEN** each insert fails with SQLSTATE 23514

#### Scenario: other families and anonymous callers cannot see or change chores
File: `supabase/tests/chores.test.ts`
- **GIVEN** parents Ana and Ben, and chore "Dishes" in Ana's family
- **WHEN** Ben selects chores, updates and deletes "Dishes", and inserts a chore with Ana's family id, and an anonymous caller selects chores
- **THEN** Ben sees none, his update and delete affect 0 rows, his insert fails with SQLSTATE 42501, and the anonymous caller sees none

### Requirement: A chore's kid belongs to the chore's family
A chore SHALL only reference a kid of its own family, and deleting a kid SHALL keep the chore with no kid.

#### Scenario: a kid of another family is rejected
File: `supabase/tests/chores.test.ts`
- **GIVEN** parent Ana and parent Ben with kid Leo
- **WHEN** Ana inserts a chore in her family for Leo
- **THEN** the insert fails with SQLSTATE 23503

#### Scenario: deleting a kid keeps the chore for any kid
File: `supabase/tests/chores.test.ts`
- **GIVEN** Ana's chore "Dishes" assigned to her kid Mia
- **WHEN** Ana deletes Mia
- **THEN** "Dishes" still exists with no kid
