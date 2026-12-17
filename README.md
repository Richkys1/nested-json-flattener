# Nested JSON Flattener

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?ref=xmc7n7gx)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Richkys1/nested-json-flattener/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?ref=xmc7n7gx)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Richkys1/nested-json-flattener/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?ref=xmc7n7gx)

Flatten a JSON array of nested objects into a dotted-column CSV table, as
fast as plain Node allows. `main.ts` reads the one file in `/input/`,
flattens nested objects into `a.b.c` columns (arrays stay as compact JSON
text, null and missing fields are empty cells), sorts the columns in
JavaScript's default string order, and writes RFC 4180-style CSV with LF
line ends to `/output/`.

How it stays quick: `JSON.parse` does the decoding, then a path trie gives
each dotted column an index the first time it is seen. After that, a row
costs one property lookup per key segment instead of building and hashing
the full dotted name for every cell — that matters most on the deep and
wide inputs. Cells are CSV-escaped as they are collected into flat arrays,
then scattered into a sparse row array whose native `join(',')` emits the
empty cells between them. A dotted key like `"a.b"` and a nested
`{"a": {"b": …}}` land in the same column, and keys named `__proto__` or
`constructor` are just ordinary names here.

Checked byte-for-byte against every public example (including the
practice set) and against an independent oracle on randomized inputs with
dotted/comma/quote keys, escapes, empty objects, deep nesting, and
mixed shapes.

Bounty: https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?ref=xmc7n7gx
Referral code: `xmc7n7gx`

## License

MIT — see [LICENSE](LICENSE).
