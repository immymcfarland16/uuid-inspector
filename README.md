# uuid-inspector

Small TypeScript exercise: inspect a UUID string and explain the version and variant bits. The same module can generate a v4 UUID for quick fixtures.

## What it does

- Accepts canonical UUIDs and `urn:uuid:` prefixes.
- Normalizes input to lowercase before decoding.
- Reads the version nibble from the third group.
- Classifies the variant nibble from the fourth group.
- Prints v1 and v7 timestamps when the layout provides one.
- Generates v4 UUIDs with `node:crypto`.

## Usage

```sh
node --experimental-strip-types src/cli.ts --inspect 550e8400-e29b-41d4-a716-446655440000
```

Output:

```text
UUID:      550e8400-e29b-41d4-a716-446655440000
Version:   random (v4)
Variant:   RFC 4122 (10xx)
```

Generate a value:

```sh
node --experimental-strip-types src/cli.ts --generate
```

Use `--json` with either command for machine-readable output.

## Edge cases

- Malformed strings exit with status 2 and a short message on stderr.
- Version labels outside 1-8 are reported as unknown.
- The variant decoder follows the high bits, not just the first hex digit.
- Timestamps are best-effort and may be null for non-time-based versions.

## Tests

```sh
npm test
```

Notes are intentionally compact; the decoder is a teaching aid, not a full UUID library.
