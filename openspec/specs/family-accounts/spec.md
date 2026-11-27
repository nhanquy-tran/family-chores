# family-accounts Specification

## Purpose

Parents own a family. The first sign-in of a parent creates their family; every family-owned row is visible only to that family's parents.

## Requirements

### Requirement: First sign-in creates a family
The system SHALL create a family and link the parent to it when a parent account is created, naming the family after the parent's full name or "My family" when there is none.

#### Scenario: first sign-in creates a family named after the parent
- **GIVEN** no parent with this account exists
- **WHEN** the account "Ana" is created
- **THEN** a family named "Ana" exists and the parent belongs to it

### Requirement: Families are private to their parents
The system SHALL let a parent read and update only their own family, and SHALL show anonymous callers no families.

#### Scenario: a parent sees only their own family
- **GIVEN** parents Ana and Ben each have a family
- **WHEN** Ana lists families
- **THEN** only Ana's family is returned

#### Scenario: anonymous callers see no families
- **GIVEN** a family exists
- **WHEN** an anonymous caller lists families
- **THEN** no rows are returned
