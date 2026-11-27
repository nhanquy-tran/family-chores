# kid-profiles Specification

## Purpose
Parents keep kid profiles (name and colour only) in their family; kids have no accounts.

## Requirements

### Requirement: Parents manage the kids of their own family
`public.kids` SHALL store a name of 1 to 30 characters after trimming and a colour from red, orange, yellow, green, blue, purple (default blue), and authenticated parents SHALL be able to select, insert, update and delete only kids whose `family_id` is their own family.

#### Scenario: a parent adds, renames, recolours and deletes a kid
File: `supabase/tests/kids.test.ts`
- **GIVEN** parent Ana with her family
- **WHEN** Ana inserts kid "Mia" for her family, renames her to "Mia B", sets colour "green", then deletes her
- **THEN** each statement succeeds, the inserted kid had colour "blue", and no kid remains

#### Scenario: invalid name or colour is rejected
File: `supabase/tests/kids.test.ts`
- **GIVEN** parent Ana
- **WHEN** Ana inserts a kid named "   ", a kid with a 31-character name, and a kid with colour "pink"
- **THEN** each insert fails with a check violation (SQLSTATE 23514)

#### Scenario: other families and anonymous callers cannot see or change kids
File: `supabase/tests/kids.test.ts`
- **GIVEN** parents Ana and Ben, and kid "Mia" in Ana's family
- **WHEN** Ben selects kids, updates Mia's name, deletes Mia and inserts a kid with Ana's family id, and an anonymous caller selects kids
- **THEN** Ben sees no kids, his update and delete affect 0 rows, his insert fails (SQLSTATE 42501), and the anonymous caller sees no kids
- **AND** Mia is unchanged when Ana selects her

### Requirement: A family has at most 8 kids
Inserting a kid SHALL fail with SQLSTATE P0001 and the message "kid limit reached" when the family already has 8 kids; other families SHALL not be affected.

#### Scenario: the ninth kid is refused
File: `supabase/tests/kids.test.ts`
- **GIVEN** Ana's family has 8 kids and Ben's family has none
- **WHEN** Ana inserts a ninth kid and Ben inserts a kid
- **THEN** Ana's insert fails with P0001 "kid limit reached" and Ben's succeeds

#### Scenario: deleting a family removes its kids
File: `supabase/tests/kids.test.ts`
- **GIVEN** Ana's family has kid "Mia"
- **WHEN** the service role deletes Ana's family
- **THEN** no kid of that family remains
