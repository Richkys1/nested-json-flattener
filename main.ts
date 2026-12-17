// SPDX-License-Identifier: MIT
// Fastest Nested JSON Flattener to Dotted CSV — make.fun entry.
// JSON.parse does the decoding; a path trie assigns each dotted column an
// index exactly once, so per-row work is one property lookup per key
// segment (keys arrive interned from the parser) instead of building and
// hashing the full dotted name for every cell. Cells are CSV-escaped as
// they are collected, then scattered into a sparse row array whose native
// join(',') emits the empty cells between them.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const NEEDS_QUOTE = /[",\n\r]/;
const QUOTE = /"/g;

function csvField(s) {
  return NEEDS_QUOTE.test(s) ? '"' + s.replace(QUOTE, '""') + '"' : s;
}

// Resolve the single input file: /input/<id>.in in grading, argv locally.
let inPath, outPath;
if (process.argv[2]) {
  inPath = process.argv[2];
  outPath = process.argv[3];
} else {
  const name = readdirSync('/input').find((f) => f.endsWith('.in'));
  inPath = '/input/' + name;
  outPath = '/output/' + name.slice(0, -3) + '.out';
}

const rows = JSON.parse(readFileSync(inPath, 'utf8'));

// Trie node: { c: children|null, col: discovery index or -1, name }.
// A node may be both a leaf column (mixed shapes) and have children.
// Dotted keys and nested paths that spell the same column share an index
// through colByName, checked only when a path is first seen as a leaf.
const root = { c: Object.create(null), col: -1, name: '' };
const colByName = Object.create(null);
const colNames = []; // discovery order
// Flat entry storage: every leaf appends one (column, cell) pair;
// rowStart[r]..rowStart[r+1] is row r's slice. No per-row arrays.
const entryCol = [];
const entryCell = [];
const rowStart = [0];

function walk(obj, node) {
  const children = node.c;
  for (const key in obj) {
    const v = obj[key];
    let child = children[key];
    if (child === undefined) {
      child = {
        c: null,
        col: -1,
        name: node.name === '' ? key : node.name + '.' + key,
      };
      children[key] = child;
    }
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      if (child.c === null) child.c = Object.create(null);
      walk(v, child);
    } else {
      if (child.col < 0) {
        let idx = colByName[child.name];
        if (idx === undefined) {
          idx = colNames.length;
          colByName[child.name] = idx;
          colNames.push(child.name);
        }
        child.col = idx;
      }
      entryCol.push(child.col);
      if (v === null) entryCell.push('');
      else if (typeof v === 'string') entryCell.push(csvField(v));
      else if (Array.isArray(v)) entryCell.push(csvField(JSON.stringify(v)));
      else entryCell.push(String(v)); // number/boolean: never needs quotes
    }
  }
}

for (let i = 0; i < rows.length; i++) {
  walk(rows[i], root);
  rowStart.push(entryCol.length);
}

// Header order is JavaScript's default string sort (UTF-16 code units).
const sorted = colNames.slice().sort();
const nCols = sorted.length;
const remap = new Array(nCols); // discovery index -> header position
for (let i = 0; i < nCols; i++) remap[colByName[sorted[i]]] = i;

const out = [sorted.map(csvField).join(','), '\n'];
for (let r = 0; r < rows.length; r++) {
  const line = new Array(nCols);
  for (let i = rowStart[r]; i < rowStart[r + 1]; i++)
    line[remap[entryCol[i]]] = entryCell[i];
  out.push(line.join(','), '\n');
}
writeFileSync(outPath, out.join(''));
