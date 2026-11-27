# pocket-money Specification

## Purpose
Turns a week's approved points into pocket money in cents, exactly and in one shared place.

## Requirements

### Requirement: Points convert to cents at the family rate
`pocketMoneyCents` SHALL return points times the rate in cents, limited to the weekly cap in cents when a cap is given.

#### Scenario: conversion without a cap
File: `packages/shared/src/pocket-money.test.ts`
- **GIVEN** 37 points at 25 cents per point and no cap, and 0 points at 25 cents
- **WHEN** each is converted
- **THEN** the results are 925 and 0

#### Scenario: conversion with a cap
File: `packages/shared/src/pocket-money.test.ts`
- **GIVEN** 37 points at 25 cents with a cap of 500, and 10 points at 25 cents with a cap of 500, and 10 points at 0 cents with cap null
- **WHEN** each is converted
- **THEN** the results are 500, 250 and 0

### Requirement: Invalid conversion input is rejected
`pocketMoneyCents` SHALL throw a `RangeError` naming the field when points are not a whole number from 0 to 100000, the rate is not a whole number from 0 to 1000, or the cap is given and not a whole number of at least 0.

#### Scenario: invalid points, rate or cap
File: `packages/shared/src/pocket-money.test.ts`
- **GIVEN** points -1, 1.5 and 100001; rate 1001 and 2.5; cap -1 and 0.5 (other fields valid)
- **WHEN** each is converted
- **THEN** each throws a RangeError whose message contains the invalid field's name
