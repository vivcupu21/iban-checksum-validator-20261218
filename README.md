# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=iban-checksum-validator-20261218)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/vivcupu21/iban-checksum-validator-20261218/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=iban-checksum-validator-20261218)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/vivcupu21/iban-checksum-validator-20261218/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=iban-checksum-validator-20261218)

Entry for the make.fun bounty "Fastest Bulk IBAN Checksum Validator in Node".

`main.ts` (Node 22, standard library only) reads one candidate IBAN per line
from `/input/<id>.in` and writes `<CC> VALID`, `<CC> INVALID`, or
`XX INVALID` per line to `/output/<id>.out`. Spaces are stripped and letters
upper-cased; a line is valid when it is 15–34 characters, matches
`/^[A-Z]{2}\d{2}[A-Z0-9]+$/`, and its rearranged form is 1 mod 97
(ISO 13616).

The validator makes a single pass over the raw input bytes: spaces are
skipped and `a-z` is upper-cased on the fly, the mod-97 remainder over the
rearranged number is accumulated incrementally (reduced only when it grows
large), lines that are certainly invalid are skipped straight to the next
newline, and answer lines come from a prebuilt per-country-code table.
