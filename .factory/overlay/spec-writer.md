# Family Chores rules for the spec writer

- Sensitive capabilities (risky, architect review): family-accounts, kid-profiles, kid-balance, pocket-money, data-retention, database-schema.
- Kids have no accounts and no email; never specify location, photos or free-text messages from kids.
- Points and pocket money are integers (cents for money); say so in every scenario that computes them.
- A deleted chore or kid must not erase points already earned (FC #5); limits per family are enforced in the database (FC #3).
