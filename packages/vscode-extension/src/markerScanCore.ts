export type MarkerType = 'intervention' | 'uncertainty' | 'directive';

export interface MarkerMatch {
  type: MarkerType;
  lineNum: number;
  startChar: number;      // Start of comment token (badge starts here)
  endChar: number;        // End of line text
}

export type EnabledMarkers = Record<MarkerType, boolean>;

// Strongest first: when a comment carries several markers, the first wins.
const MARKER_ORDER: readonly MarkerType[] = ['intervention', 'uncertainty', 'directive'];

const MARKER_PATTERNS: Record<MarkerType, string> = {
  intervention: '!!',
  uncertainty: '??',
  directive: '>>',
};

// Legacy keyword aliases, matched case-insensitively on word boundaries
const MARKER_KEYWORDS: Record<MarkerType, readonly string[]> = {
  intervention: ['FIXME', 'BUG', 'XXX'],
  uncertainty: ['TODO', 'HACK'],
  directive: ['NOTE', 'NB'],
};

interface CommentSyntax {
  // Tokens that open a comment, longest first so `///` wins over `//`
  readonly tokens: readonly string[];
  // Tokens that only mean "comment" at the start of a line (block continuations)
  readonly lineStartOnly?: readonly string[];
  // Whether a comment can trail code. Needs the language's real token: a
  // generic list would read `a % b`, `rm -- f` or `cmd ; x` as comments.
  readonly trailing: boolean;
}

const C_LIKE: CommentSyntax = { tokens: ['///', '//', '/*'], lineStartOnly: ['*'], trailing: true };
const HASH: CommentSyntax = { tokens: ['#'], trailing: true };
const DASHES: CommentSyntax = { tokens: ['--'], trailing: true };
const SEMICOLON: CommentSyntax = { tokens: [';'], trailing: true };
const PERCENT: CommentSyntax = { tokens: ['%'], trailing: true };
const HTML: CommentSyntax = { tokens: ['<!--'], trailing: true };

// Keyed by VS Code language id
const LANGUAGE_SYNTAX: Record<string, CommentSyntax> = {
  c: C_LIKE, cpp: C_LIKE, csharp: C_LIKE, cuda: C_LIKE, 'objective-c': C_LIKE, 'objective-cpp': C_LIKE,
  java: C_LIKE, kotlin: C_LIKE, scala: C_LIKE, groovy: C_LIKE, dart: C_LIKE, swift: C_LIKE,
  javascript: C_LIKE, javascriptreact: C_LIKE, typescript: C_LIKE, typescriptreact: C_LIKE,
  jsonc: C_LIKE, go: C_LIKE, rust: C_LIKE, zig: C_LIKE, odin: C_LIKE, solidity: C_LIKE,
  proto3: C_LIKE, glsl: C_LIKE, hlsl: C_LIKE, wgsl: C_LIKE, less: C_LIKE, scss: C_LIKE,
  css: { tokens: ['/*'], lineStartOnly: ['*'], trailing: true },
  php: { tokens: ['///', '//', '#', '/*'], lineStartOnly: ['*'], trailing: true },
  terraform: { tokens: ['//', '#', '/*'], lineStartOnly: ['*'], trailing: true },
  hcl: { tokens: ['//', '#', '/*'], lineStartOnly: ['*'], trailing: true },

  shellscript: HASH, fish: HASH, powershell: HASH, python: HASH, ruby: HASH, perl: HASH,
  r: HASH, julia: HASH, elixir: HASH, nim: HASH, crystal: HASH, coffeescript: HASH,
  yaml: HASH, toml: HASH, dockerfile: HASH, makefile: HASH, cmake: HASH, nix: HASH,
  graphql: HASH, gdscript: HASH, properties: HASH, 'git-commit': HASH, ignore: HASH,
  'ssh_config': HASH, 'dotenv': HASH,

  lua: DASHES, sql: DASHES, haskell: DASHES, elm: DASHES, ada: DASHES, purescript: DASHES,
  clojure: SEMICOLON, scheme: SEMICOLON, lisp: SEMICOLON, racket: SEMICOLON, asm: SEMICOLON,
  ini: { tokens: [';', '#'], trailing: true },
  latex: PERCENT, tex: PERCENT, bibtex: PERCENT, erlang: PERCENT, matlab: PERCENT, prolog: PERCENT,
  html: HTML, xml: HTML, svg: HTML, markdown: HTML, vue: { tokens: ['//', '<!--', '/*'], trailing: true },
  vim: { tokens: ['"'], trailing: false },
  bat: { tokens: ['rem ', '::'], trailing: false },
};

// Unknown languages: any common prefix at line start, never trailing
const FALLBACK_SYNTAX: CommentSyntax = {
  tokens: ['///', '//', '#', '--', ';', '/*', '<!--', '%', 'rem '],
  lineStartOnly: ['*'],
  trailing: false,
};

interface CommentPrefix {
  index: number;
  length: number;
}

export function scanMarkerLines(text: string, enabled: EnabledMarkers, languageId = ''): MarkerMatch[] {
  const matches: MarkerMatch[] = [];
  if (!MARKER_ORDER.some((type) => enabled[type])) {
    return matches;
  }

  const syntax = LANGUAGE_SYNTAX[languageId] ?? FALLBACK_SYNTAX;
  const lines = text.split('\n');

  for (let lineNum = 0; lineNum < lines.length; lineNum++) {
    const line = lines[lineNum];
    const prefix = findCommentPrefix(line, syntax);
    if (!prefix) {
      continue;
    }

    const commentText = line.slice(prefix.index + prefix.length);
    const type = findExplicitMarker(commentText, enabled) ?? findKeywordMatch(commentText, enabled);
    if (type) {
      matches.push({ type, lineNum, startChar: prefix.index, endChar: line.trimEnd().length });
    }
  }

  return matches;
}

function findCommentPrefix(line: string, syntax: CommentSyntax): CommentPrefix | null {
  const index = line.length - line.trimStart().length;
  for (const token of [...syntax.tokens, ...(syntax.lineStartOnly ?? [])]) {
    if (startsWithToken(line, index, token)) {
      return { index, length: token.length };
    }
  }

  return syntax.trailing ? findTrailingCommentPrefix(line, syntax.tokens) : null;
}

function startsWithToken(line: string, index: number, token: string): boolean {
  return line.slice(index, index + token.length).toLowerCase() === token;
}

/** Find a comment after code, skipping tokens inside string literals. */
function findTrailingCommentPrefix(line: string, tokens: readonly string[]): CommentPrefix | null {
  let quote: string | null = null;

  for (let index = 0; index < line.length; index++) {
    const char = line[index];

    if (quote) {
      if (char === '\\') {
        index++;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === "'" || char === '"' || char === '`') {
      quote = char;
      continue;
    }

    // Whitespace before the token keeps `a//b`, `${#x}` and `http://` out
    if (index > 0 && /\s/.test(line[index - 1])) {
      for (const token of tokens) {
        if (startsWithToken(line, index, token)) {
          return { index, length: token.length };
        }
      }
    }
  }

  return null;
}

function findExplicitMarker(commentText: string, enabled: EnabledMarkers): MarkerType | null {
  for (const type of MARKER_ORDER) {
    if (!enabled[type]) {
      continue;
    }

    const markerRegex = new RegExp(`^\\s*${escapeRegex(MARKER_PATTERNS[type])}(?=\\s|$)`);
    if (markerRegex.test(commentText)) {
      return type;
    }
  }

  return null;
}

function findKeywordMatch(commentText: string, enabled: EnabledMarkers): MarkerType | null {
  for (const type of MARKER_ORDER) {
    if (!enabled[type]) {
      continue;
    }

    for (const keyword of MARKER_KEYWORDS[type]) {
      if (new RegExp(`\\b${keyword}\\b`, 'i').test(commentText)) {
        return type;
      }
    }
  }

  return null;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
