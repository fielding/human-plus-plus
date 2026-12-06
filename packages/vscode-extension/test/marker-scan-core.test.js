const assert = require('node:assert/strict');
const { test } = require('node:test');
const { scanMarkerLines } = require('../out/markerScanCore.js');

const ALL = { intervention: true, uncertainty: true, directive: true };

function scan(languageId, ...lines) {
  return scanMarkerLines(lines.join('\n'), ALL, languageId)
    .map(({ type, lineNum, startChar }) => ({ type, lineNum, startChar }));
}

function types(languageId, ...lines) {
  return scan(languageId, ...lines).map((match) => match.type);
}

test('shell trailing comments carry markers (#5)', () => {
  assert.deepEqual(
    scan('shellscript',
      "alias ls='eza -lhas name' # >> testme",
      "alias lsc='eza -lhas created' # !! testme",
      "alias lsr='eza -lhas name -R' # ?? testme"),
    [
      { type: 'directive', lineNum: 0, startChar: 26 },
      { type: 'intervention', lineNum: 1, startChar: 30 },
      { type: 'uncertainty', lineNum: 2, startChar: 30 },
    ]);
});

test('trailing comments in C-like languages', () => {
  assert.deepEqual(types('typescript', 'const x = 1; // !! check bounds'), ['intervention']);
  assert.deepEqual(types('rust', 'let y = 2; /* TODO tighten */'), ['uncertainty']);
});

test('line-start comments keep working', () => {
  assert.deepEqual(types('python', '    # NOTE: see utils'), ['directive']);
  assert.deepEqual(types('c', ' * FIXME in a block'), ['intervention']);
});

test('strongest marker wins', () => {
  assert.deepEqual(types('python', '# NOTE this is a BUG'), ['intervention']);
});

test('comment tokens inside strings and URLs are ignored', () => {
  assert.deepEqual(types('typescript',
    "const url = 'http://example.test'; const s = '// TODO not a comment';",
    'const t = "# !! not a comment";'), []);
  assert.deepEqual(types('shellscript', 'echo "${#arr[@]} # TODO"'), []);
});

test('operators that look like comment tokens elsewhere are not comments', () => {
  assert.deepEqual(types('javascript', 'const r = total % NOTE_COUNT;'), []);
  assert.deepEqual(types('shellscript', 'rm -- TODO.txt; cd -'), []);
  assert.deepEqual(types('python', 'pages = n // 2  # pagination BUG'), ['intervention']);
  assert.deepEqual(scan('python', 'pages = n // 2  # BUG')[0].startChar, 16);
});

test('language-aware prefixes avoid preprocessor and heading false positives', () => {
  assert.deepEqual(types('c', '#include "todo.h"'), []);
  assert.deepEqual(types('markdown', '# TODO list', '<!-- !! review -->'), ['intervention']);
});

test('unknown languages fall back to line-start comments only', () => {
  assert.deepEqual(types('', '-- TODO', 'x = 1 # TODO'), ['uncertainty']);
});

test('disabled markers are skipped', () => {
  const matches = scanMarkerLines('// !! nope\n// ?? yes', { ...ALL, intervention: false }, 'go');
  assert.deepEqual(matches.map((m) => m.type), ['uncertainty']);
});
