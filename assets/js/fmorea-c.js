(function (global) {
  'use strict';

  // ── Standard headers & constants ─────────────────────────────────────────
  const KNOWN_HEADERS = new Set([
    'stdio.h', 'stdlib.h', 'string.h', 'math.h', 'ctype.h', 'stdbool.h',
    'limits.h', 'stdint.h', 'stddef.h', 'time.h', 'errno.h', 'float.h',
    'assert.h', 'unistd.h', 'fcntl.h', 'inttypes.h'
  ]);

  const HEADER_DEFINES = {
    'stdio.h': {
      NULL: '0', EOF: '(-1)', BUFSIZ: '8192',
      SEEK_SET: '0', SEEK_CUR: '1', SEEK_END: '2',
      FILENAME_MAX: '256'
    },
    'stdlib.h': {
      NULL: '0', EXIT_SUCCESS: '0', EXIT_FAILURE: '1', RAND_MAX: '32767'
    },
    'stdbool.h': {
      true: '1', false: '0', __bool_true_false_are_defined: '1'
    },
    'limits.h': {
      CHAR_BIT: '8', SCHAR_MIN: '(-128)', SCHAR_MAX: '127', UCHAR_MAX: '255',
      CHAR_MIN: '(-128)', CHAR_MAX: '127',
      SHRT_MIN: '(-32768)', SHRT_MAX: '32767', USHRT_MAX: '65535',
      INT_MIN: '(-2147483648)', INT_MAX: '2147483647', UINT_MAX: '4294967295U',
      LONG_MIN: '(-2147483648L)', LONG_MAX: '2147483647L', ULONG_MAX: '4294967295UL'
    },
    'math.h': {
      M_PI: '3.14159265358979323846',
      M_E: '2.71828182845904523536',
      M_SQRT2: '1.41421356237309504880',
      M_LN2: '0.69314718055994530942'
    },
    'stddef.h': { NULL: '0' },
    'string.h': { NULL: '0' },
    'time.h': { NULL: '0', CLOCKS_PER_SEC: '1000000' }
  };

  const HEADER_REQUIREMENTS = {
    stdio: {
      fns: ['printf', 'fprintf', 'sprintf', 'snprintf', 'scanf', 'fscanf', 'sscanf', 'puts', 'fputs', 'putchar', 'fputc', 'getchar', 'fgetc', 'gets', 'fgets', 'fopen', 'fclose', 'feof', 'fread', 'fwrite', 'rewind', 'fseek', 'ftell', 'fflush', 'remove', 'perror'],
      header: 'stdio.h',
      msg: 'implicit declaration of function: stdio.h non incluso (aggiungi #include <stdio.h>)'
    },
    string: {
      fns: ['strlen', 'strcpy', 'strncpy', 'strcat', 'strncat', 'strcmp', 'strncmp', 'strchr', 'strrchr', 'strstr', 'strtok', 'memset', 'memcpy', 'memmove', 'memcmp'],
      header: 'string.h',
      msg: 'implicit declaration: aggiungi #include <string.h> per strlen/strcpy/strcmp'
    },
    math: {
      fns: ['sqrt', 'cbrt', 'pow', 'fabs', 'floor', 'ceil', 'round', 'trunc', 'fmod', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'exp', 'log', 'log10', 'log2', 'hypot'],
      header: 'math.h',
      msg: 'implicit declaration: aggiungi #include <math.h> e compila con -lm'
    },
    ctype: {
      fns: ['isalpha', 'isdigit', 'isalnum', 'isspace', 'isupper', 'islower', 'isxdigit', 'ispunct', 'isprint', 'toupper', 'tolower'],
      header: 'ctype.h',
      msg: 'implicit declaration: aggiungi #include <ctype.h> per funzioni caratteri'
    }
  };

  const KEYWORDS = new Set([
    'auto', 'break', 'case', 'char', 'const', 'continue', 'default', 'do',
    'double', 'else', 'enum', 'extern', 'float', 'for', 'goto', 'if',
    'inline', 'int', 'long', 'register', 'restrict', 'return', 'short',
    'signed', 'sizeof', 'static', 'struct', 'switch', 'typedef', 'union',
    'unsigned', 'void', 'volatile', 'while', '_Bool', 'bool'
  ]);

  // ── Preprocessor ─────────────────────────────────────────────────────────
  function stripCommentsPreservingLines(source) {
    let out = '';
    let i = 0;
    const n = source.length;
    let inStr = false;
    let inChar = false;
    while (i < n) {
      const ch = source[i];
      if (inStr) {
        out += ch;
        if (ch === '\\' && i + 1 < n) {
          out += source[i + 1];
          i += 2;
          continue;
        }
        if (ch === '"') inStr = false;
        i++;
        continue;
      }
      if (inChar) {
        out += ch;
        if (ch === '\\' && i + 1 < n) {
          out += source[i + 1];
          i += 2;
          continue;
        }
        if (ch === "'") inChar = false;
        i++;
        continue;
      }
      if (ch === '"') {
        inStr = true;
        out += ch;
        i++;
        continue;
      }
      if (ch === "'") {
        inChar = true;
        out += ch;
        i++;
        continue;
      }
      if (ch === '/' && source[i + 1] === '/') {
        while (i < n && source[i] !== '\n') i++;
        continue;
      }
      if (ch === '/' && source[i + 1] === '*') {
        i += 2;
        out += ' ';
        while (i < n && !(source[i] === '*' && source[i + 1] === '/')) {
          if (source[i] === '\n') out += '\n';
          i++;
        }
        if (i < n) i += 2;
        continue;
      }
      out += ch;
      i++;
    }
    return out;
  }

  function joinLineContinuations(source) {
    const lines = source.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      let cur = lines[i];
      let joined = 0;
      while (cur.endsWith('\\') && i + 1 < lines.length) {
        cur = cur.slice(0, -1) + ' ' + lines[++i];
        joined++;
      }
      out.push(cur);
      for (let k = 0; k < joined; k++) out.push('');
    }
    return out.join('\n');
  }

  function splitMacroArgs(raw) {
    const args = [];
    let cur = '';
    let depth = 0;
    let inStr = false;
    let inChar = false;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if ((ch === '"' && !inChar) || (ch === "'" && !inStr)) {
        if (ch === '"') inStr = !inStr;
        else inChar = !inChar;
        cur += ch;
        continue;
      }
      if ((inStr || inChar) && ch === '\\' && i + 1 < raw.length) {
        cur += ch + raw[i + 1];
        i++;
        continue;
      }
      if (!inStr && !inChar) {
        if (ch === '(' || ch === '[' || ch === '{') depth++;
        else if (ch === ')' || ch === ']' || ch === '}') depth--;
        else if (ch === ',' && depth === 0) {
          args.push(cur.trim());
          cur = '';
          continue;
        }
      }
      cur += ch;
    }
    if (cur.trim() || args.length) args.push(cur.trim());
    return args;
  }

  function expandMacros(line, macros, depth = 0) {
    if (depth > 20 || !line) return line;
    let out = '';
    let i = 0;
    const n = line.length;
    while (i < n) {
      const ch = line[i];
      if (ch === '"' || ch === "'") {
        const quote = ch;
        out += ch;
        i++;
        while (i < n) {
          out += line[i];
          if (line[i] === '\\' && i + 1 < n) {
            out += line[i + 1];
            i += 2;
            continue;
          }
          if (line[i] === quote) { i++; break; }
          i++;
        }
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(line[j])) j++;
        const ident = line.slice(i, j);
        const macro = macros[ident];
        if (macro) {
          if (macro.params) {
            let k = j;
            while (k < n && (line[k] === ' ' || line[k] === '\t')) k++;
            if (line[k] === '(') {
              let d = 1;
              let p = k + 1;
              let inS = false, inC = false;
              while (p < n && d > 0) {
                const c = line[p];
                if (c === '"' && !inC) inS = !inS;
                else if (c === "'" && !inS) inC = !inC;
                else if ((inS || inC) && c === '\\') { p += 2; continue; }
                else if (!inS && !inC) {
                  if (c === '(') d++;
                  else if (c === ')') d--;
                }
                p++;
              }
              if (d === 0) {
                const rawArgs = line.slice(k + 1, p - 1);
                const args = rawArgs.trim() ? splitMacroArgs(rawArgs) : [];
                let body = macro.body;
                macro.params.forEach((param, idx) => {
                  const argVal = args[idx] !== undefined ? args[idx] : '';
                  body = body.replace(new RegExp('\\b' + param + '\\b', 'g'), argVal);
                });
                out += expandMacros(body, macros, depth + 1);
                i = p;
                continue;
              }
            }
          } else {
            out += expandMacros(macro.body, macros, depth + 1);
            i = j;
            continue;
          }
        }
        out += ident;
        i = j;
        continue;
      }
      out += ch;
      i++;
    }
    return out;
  }

  function evalPpCondition(expr, macros) {
    let resolved = expr.replace(/defined\s*\(\s*([A-Za-z_]\w*)\s*\)|defined\s+([A-Za-z_]\w*)/g, (_, a, b) => {
      const name = a || b;
      return Object.prototype.hasOwnProperty.call(macros, name) ? '1' : '0';
    });
    resolved = expandMacros(resolved, macros);
    resolved = resolved.replace(/\b[A-Za-z_]\w*\b/g, '0');
    if (!/^[\d\s()+\-*/%<>!=&|^~?:xXa-fA-FuUlL]+$/.test(resolved)) return 0;
    try {
      const jsExpr = resolved.replace(/\b(\d+)[uUlL]+\b/g, '$1');
      return Function('"use strict"; return Number(Boolean(' + jsExpr + '));')();
    } catch (_) {
      return 0;
    }
  }

  function preprocess(source, options = {}) {
    const filename = options.filename || 'main.c';
    const files = options.files || Object.create(null);
    const errors = [];
    const warnings = [];
    const includedHeaders = options.includedHeaders || new Set();
    const macros = options.macros || Object.create(null);
    const includeStack = options.includeStack || new Set();

    if (options.defines) {
      for (const [k, v] of Object.entries(options.defines)) {
        macros[k] = { params: null, body: v === true ? '1' : String(v) };
      }
    }

    const cleaned = stripCommentsPreservingLines(joinLineContinuations(source));
    const lines = cleaned.split('\n');
    const chunks = [];
    const condStack = [];

    function isActive() {
      for (let i = 0; i < condStack.length; i++) {
        if (!condStack[i].active) return false;
      }
      return true;
    }

    for (let idx = 0; idx < lines.length; idx++) {
      const ln = idx + 1;
      const line = lines[idx];
      const trimmed = line.trim();
      if (trimmed.startsWith('#')) {
        const dir = trimmed.slice(1).trim();
        const mIfdef = dir.match(/^(ifdef|ifndef)\s+([A-Za-z_]\w*)/);
        if (mIfdef) {
          const defined = Object.prototype.hasOwnProperty.call(macros, mIfdef[2]);
          const cond = mIfdef[1] === 'ifdef' ? defined : !defined;
          const parentActive = isActive();
          condStack.push({ parentActive, active: parentActive && cond, matched: cond });
          chunks.push({ text: '', line: ln, file: filename });
          continue;
        }
        const mIf = dir.match(/^if\s+(.+)$/);
        if (mIf) {
          const cond = Boolean(evalPpCondition(mIf[1], macros));
          const parentActive = isActive();
          condStack.push({ parentActive, active: parentActive && cond, matched: cond });
          chunks.push({ text: '', line: ln, file: filename });
          continue;
        }
        const mElif = dir.match(/^elif\s+(.+)$/);
        if (mElif && condStack.length) {
          const top = condStack[condStack.length - 1];
          if (top.parentActive && !top.matched) {
            const cond = Boolean(evalPpCondition(mElif[1], macros));
            top.active = cond;
            if (cond) top.matched = true;
          } else {
            top.active = false;
          }
          chunks.push({ text: '', line: ln, file: filename });
          continue;
        }
        if (/^else\b/.test(dir) && condStack.length) {
          const top = condStack[condStack.length - 1];
          top.active = top.parentActive && !top.matched;
          top.matched = true;
          chunks.push({ text: '', line: ln, file: filename });
          continue;
        }
        if (/^endif\b/.test(dir)) {
          if (!condStack.length) errors.push({ ln, file: filename, msg: '#endif senza #if corrispondente' });
          else condStack.pop();
          chunks.push({ text: '', line: ln, file: filename });
          continue;
        }

        if (!isActive()) {
          chunks.push({ text: '', line: ln, file: filename });
          continue;
        }

        const mInc = dir.match(/^include\s*([<"])([^>"]+)[>"]/);
        if (mInc) {
          const kind = mInc[1];
          const target = mInc[2].trim();
          if (kind === '<') {
            includedHeaders.add(target);
            const defs = HEADER_DEFINES[target];
            if (defs) {
              for (const [k, v] of Object.entries(defs)) {
                macros[k] = { params: null, body: v };
              }
            }
            if (!KNOWN_HEADERS.has(target)) {
              warnings.push({ ln, file: filename, msg: 'warning: header <' + target + '> non standard o simulato parzialmente' });
            }
          } else {
            const localCode = files[target] ?? files['./' + target];
            if (localCode !== undefined) {
              if (includeStack.has(target)) {
                errors.push({ ln, file: filename, msg: 'inclusione circolare di "' + target + '"' });
              } else {
                includeStack.add(target);
                const sub = preprocess(localCode, {
                  filename: target,
                  files,
                  includedHeaders,
                  macros,
                  includeStack
                });
                includeStack.delete(target);
                errors.push(...sub.errors);
                warnings.push(...sub.warnings);
                chunks.push(...sub.chunks);
                chunks.push({ text: '', line: ln, file: filename });
                continue;
              }
            } else if (KNOWN_HEADERS.has(target)) {
              includedHeaders.add(target);
              const defs = HEADER_DEFINES[target];
              if (defs) {
                for (const [k, v] of Object.entries(defs)) {
                  macros[k] = { params: null, body: v };
                }
              }
            } else {
              errors.push({ ln, file: filename, msg: target + ': No such file or directory' });
            }
          }
          chunks.push({ text: '', line: ln, file: filename });
          continue;
        }

        const mFnDef = dir.match(/^define\s+([A-Za-z_]\w*)\(([^)]*)\)\s*(.*)$/);
        if (mFnDef) {
          const params = mFnDef[2].trim() ? mFnDef[2].split(',').map(s => s.trim()) : [];
          macros[mFnDef[1]] = { params, body: mFnDef[3] || '' };
          chunks.push({ text: '', line: ln, file: filename });
          continue;
        }
        const mObjDef = dir.match(/^define\s+([A-Za-z_]\w*)(?:\s+(.*))?$/);
        if (mObjDef) {
          macros[mObjDef[1]] = { params: null, body: (mObjDef[2] || '').trim() };
          chunks.push({ text: '', line: ln, file: filename });
          continue;
        }
        const mUndef = dir.match(/^undef\s+([A-Za-z_]\w*)/);
        if (mUndef) {
          delete macros[mUndef[1]];
          chunks.push({ text: '', line: ln, file: filename });
          continue;
        }
        const mErr = dir.match(/^error\s*(.*)$/);
        if (mErr) {
          errors.push({ ln, file: filename, msg: '#error ' + (mErr[1] || '') });
        }
        chunks.push({ text: '', line: ln, file: filename });
        continue;
      }

      if (!isActive()) {
        chunks.push({ text: '', line: ln, file: filename });
        continue;
      }

      chunks.push({ text: expandMacros(line, macros), line: ln, file: filename });
    }

    if (condStack.length) {
      errors.push({ ln: lines.length, file: filename, msg: '#endif mancante per direttiva #if/#ifdef' });
    }

    return { chunks, errors, warnings, includedHeaders, macros };
  }

  // ── Lexer ────────────────────────────────────────────────────────────────
  function decodeEscape(str, idx) {
    const ch = str[idx];
    const simple = { n: '\n', t: '\t', r: '\r', '\\': '\\', '"': '"', "'": "'", a: '\x07', b: '\b', f: '\f', v: '\v', '?': '?' };
    if (Object.prototype.hasOwnProperty.call(simple, ch)) return { ch: simple[ch], next: idx + 1 };
    if (ch === 'x') {
      const m = str.slice(idx + 1).match(/^[0-9a-fA-F]{1,2}/);
      if (m) return { ch: String.fromCharCode(parseInt(m[0], 16)), next: idx + 1 + m[0].length };
    }
    if (/[0-7]/.test(ch)) {
      const m = str.slice(idx).match(/^[0-7]{1,3}/);
      if (m) return { ch: String.fromCharCode(parseInt(m[0], 8) & 0xff), next: idx + m[0].length };
    }
    return { ch: ch || '', next: idx + 1 };
  }

  function tokenizeChunks(chunks) {
    const tokens = [];
    const errors = [];
    const multiOps = [
      '...', '<<=', '>>=', '->', '++', '--', '<<', '>>', '<=', '>=',
      '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^='
    ];

    for (const chunk of chunks) {
      const src = chunk.text;
      const ln = chunk.line;
      const file = chunk.file;
      let i = 0;
      const n = src.length;
      while (i < n) {
        const ch = src[i];
        if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\v' || ch === '\f') {
          i++;
          continue;
        }
        if (ch === '"') {
          i++;
          let val = '';
          let closed = false;
          while (i < n) {
            if (src[i] === '"') { closed = true; i++; break; }
            if (src[i] === '\\' && i + 1 < n) {
              const esc = decodeEscape(src, i + 1);
              val += esc.ch;
              i = esc.next;
              continue;
            }
            val += src[i++];
          }
          if (!closed) errors.push({ ln, file, msg: 'stringa non terminata (manca ")' });
          if (tokens.length && tokens[tokens.length - 1].type === 'STR') {
            tokens[tokens.length - 1].value += val;
          } else {
            tokens.push({ type: 'STR', value: val, line: ln, file });
          }
          continue;
        }
        if (ch === "'") {
          i++;
          let val = '';
          let closed = false;
          while (i < n) {
            if (src[i] === "'") { closed = true; i++; break; }
            if (src[i] === '\\' && i + 1 < n) {
              const esc = decodeEscape(src, i + 1);
              val += esc.ch;
              i = esc.next;
              continue;
            }
            val += src[i++];
          }
          if (!closed) errors.push({ ln, file, msg: "carattere non terminato (manca ')" });
          tokens.push({ type: 'CHAR', value: val.length ? val.charCodeAt(0) : 0, line: ln, file });
          continue;
        }
        if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(src[i + 1] || ''))) {
          const rest = src.slice(i);
          let m;
          if ((m = rest.match(/^0[xX][0-9a-fA-F]+[uUlL]*/))) {
            const raw = m[0];
            const num = parseInt(raw.replace(/[uUlL]+$/, ''), 16);
            tokens.push({ type: 'NUM', value: num, isFloat: false, isUnsigned: /[uU]/.test(raw), line: ln, file });
            i += raw.length;
            continue;
          }
          if ((m = rest.match(/^0[bB][01]+[uUlL]*/))) {
            const raw = m[0];
            const num = parseInt(raw.replace(/[uUlL]+$/, '').slice(2), 2);
            tokens.push({ type: 'NUM', value: num, isFloat: false, isUnsigned: /[uU]/.test(raw), line: ln, file });
            i += raw.length;
            continue;
          }
          if ((m = rest.match(/^(?:\d+\.\d*|\.\d+)(?:[eE][+-]?\d+)?[fFlL]?|^\d+[eE][+-]?\d+[fFlL]?/))) {
            const raw = m[0];
            const num = parseFloat(raw.replace(/[fFlL]+$/, ''));
            tokens.push({ type: 'NUM', value: num, isFloat: true, isDouble: !/[fF]$/.test(raw), line: ln, file });
            i += raw.length;
            continue;
          }
          if ((m = rest.match(/^0[0-7]+[uUlL]*/))) {
            const raw = m[0];
            const num = parseInt(raw.replace(/[uUlL]+$/, ''), 8);
            tokens.push({ type: 'NUM', value: num, isFloat: false, isUnsigned: /[uU]/.test(raw), line: ln, file });
            i += raw.length;
            continue;
          }
          if ((m = rest.match(/^\d+[uUlL]*/))) {
            const raw = m[0];
            const num = parseInt(raw.replace(/[uUlL]+$/, ''), 10);
            tokens.push({ type: 'NUM', value: num, isFloat: false, isUnsigned: /[uU]/.test(raw), line: ln, file });
            i += raw.length;
            continue;
          }
        }
        if (/[A-Za-z_]/.test(ch)) {
          let j = i + 1;
          while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
          const ident = src.slice(i, j);
          tokens.push({ type: KEYWORDS.has(ident) ? 'KW' : 'IDENT', value: ident, line: ln, file });
          i = j;
          continue;
        }
        let matchedOp = null;
        for (const op of multiOps) {
          if (src.startsWith(op, i)) { matchedOp = op; break; }
        }
        if (matchedOp) {
          tokens.push({ type: 'PUNCT', value: matchedOp, line: ln, file });
          i += matchedOp.length;
          continue;
        }
        if ('(){}[];,.:?+-*/%&|^~!<>='.includes(ch)) {
          tokens.push({ type: 'PUNCT', value: ch, line: ln, file });
          i++;
          continue;
        }
        errors.push({ ln, file, msg: "carattere non valido '" + ch + "'" });
        i++;
      }
    }
    const lastLn = chunks.length ? chunks[chunks.length - 1].line : 1;
    tokens.push({ type: 'EOF', value: '', line: lastLn, file: chunks.length ? chunks[0].file : 'main.c' });
    return { tokens, errors };
  }

  // ── Type Helpers ─────────────────────────────────────────────────────────
  const T_VOID = Object.freeze({ kind: 'void', size: 0 });
  const T_CHAR = Object.freeze({ kind: 'prim', name: 'char', size: 1, signed: true, isFloat: false });
  const T_UCHAR = Object.freeze({ kind: 'prim', name: 'uchar', size: 1, signed: false, isFloat: false });
  const T_SHORT = Object.freeze({ kind: 'prim', name: 'short', size: 2, signed: true, isFloat: false });
  const T_USHORT = Object.freeze({ kind: 'prim', name: 'ushort', size: 2, signed: false, isFloat: false });
  const T_INT = Object.freeze({ kind: 'prim', name: 'int', size: 4, signed: true, isFloat: false });
  const T_UINT = Object.freeze({ kind: 'prim', name: 'uint', size: 4, signed: false, isFloat: false });
  const T_LONG = Object.freeze({ kind: 'prim', name: 'long', size: 4, signed: true, isFloat: false });
  const T_ULONG = Object.freeze({ kind: 'prim', name: 'ulong', size: 4, signed: false, isFloat: false });
  const T_LLONG = Object.freeze({ kind: 'prim', name: 'llong', size: 8, signed: true, isFloat: false });
  const T_ULLONG = Object.freeze({ kind: 'prim', name: 'ullong', size: 8, signed: false, isFloat: false });
  const T_FLOAT = Object.freeze({ kind: 'prim', name: 'float', size: 4, signed: true, isFloat: true });
  const T_DOUBLE = Object.freeze({ kind: 'prim', name: 'double', size: 8, signed: true, isFloat: true });
  const T_BOOL = Object.freeze({ kind: 'prim', name: 'bool', size: 1, signed: false, isFloat: false });

  function makePtr(to) { return { kind: 'ptr', to: to || T_VOID, size: 4 }; }
  function makeArray(elem, length) {
    return { kind: 'array', elem, length, size: length != null ? elem.size * length : elem.size };
  }

  const STDINT_TYPES = {
    size_t: T_UINT, ssize_t: T_INT, ptrdiff_t: T_INT, intptr_t: T_INT, uintptr_t: T_UINT,
    int8_t: T_CHAR, uint8_t: T_UCHAR, int16_t: T_SHORT, uint16_t: T_USHORT,
    int32_t: T_INT, uint32_t: T_UINT, int64_t: T_LLONG, uint64_t: T_ULLONG,
    FILE: { kind: 'struct', tag: 'FILE', fields: [], fieldMap: {}, size: 16 }
  };

  // ── Parser ───────────────────────────────────────────────────────────────
  function parseTranslationUnit(tokens, context) {
    let pos = 0;
    const errors = context.errors;
    const warnings = context.warnings;
    const typedefs = context.typedefs;
    const structs = context.structs;
    const enums = context.enums;
    const decls = [];

    function peek(offset = 0) {
      return tokens[Math.min(pos + offset, tokens.length - 1)];
    }
    function advance() {
      const t = tokens[pos];
      if (pos < tokens.length - 1) pos++;
      return t;
    }
    function is(type, val) {
      const t = peek();
      if (t.type !== type) return false;
      return val === undefined || t.value === val;
    }
    function match(type, val) {
      if (is(type, val)) { advance(); return true; }
      return false;
    }
    function expect(type, val, msg) {
      if (is(type, val)) return advance();
      const t = peek();
      errors.push({ ln: t.line, file: t.file, msg: msg || ("atteso '" + val + "' vicino a '" + (t.value || 'EOF') + "'") });
      return null;
    }
    function syncToSemiOrBrace() {
      let depth = 0;
      while (!is('EOF')) {
        const t = peek();
        if (t.value === '{') depth++;
        else if (t.value === '}') {
          if (depth === 0) return;
          depth--;
          if (depth === 0) { advance(); return; }
        } else if (t.value === ';' && depth === 0) {
          advance();
          return;
        }
        advance();
      }
    }

    function isTypeStart(tok, offset = 0) {
      const t = tok || peek(offset);
      if (t.type === 'KW') {
        return ['void', 'char', 'short', 'int', 'long', 'float', 'double',
          'signed', 'unsigned', 'const', 'volatile', 'static', 'extern',
          'register', 'auto', 'inline', 'restrict', 'struct', 'union', 'enum',
          '_Bool', 'bool'].includes(t.value);
      }
      if (t.type === 'IDENT') {
        return Object.prototype.hasOwnProperty.call(typedefs, t.value) ||
          Object.prototype.hasOwnProperty.call(STDINT_TYPES, t.value);
      }
      return false;
    }

    function evalConstExpr(node) {
      if (!node) return 0;
      switch (node.kind) {
        case 'num': return Math.trunc(node.value);
        case 'char': return node.value;
        case 'ident': return Object.prototype.hasOwnProperty.call(enums, node.name) ? enums[node.name] : 0;
        case 'unary': {
          const v = evalConstExpr(node.arg);
          if (node.op === '-') return -v;
          if (node.op === '+') return +v;
          if (node.op === '!') return v ? 0 : 1;
          if (node.op === '~') return ~v;
          return v;
        }
        case 'binary': {
          const l = evalConstExpr(node.left), r = evalConstExpr(node.right);
          switch (node.op) {
            case '+': return l + r;
            case '-': return l - r;
            case '*': return l * r;
            case '/': return r ? Math.trunc(l / r) : 0;
            case '%': return r ? l % r : 0;
            case '<<': return l << r;
            case '>>': return l >> r;
            case '&': return l & r;
            case '|': return l | r;
            case '^': return l ^ r;
            case '==': return l === r ? 1 : 0;
            case '!=': return l !== r ? 1 : 0;
            case '<': return l < r ? 1 : 0;
            case '<=': return l <= r ? 1 : 0;
            case '>': return l > r ? 1 : 0;
            case '>=': return l >= r ? 1 : 0;
            case '&&': return (l && r) ? 1 : 0;
            case '||': return (l || r) ? 1 : 0;
          }
          return 0;
        }
        case 'ternary':
          return evalConstExpr(node.cond) ? evalConstExpr(node.then) : evalConstExpr(node.else);
        case 'sizeof_type':
          return node.targetType.size || 4;
        default:
          return 0;
      }
    }

    function parseEnumSpec() {
      advance(); // enum
      let tag = null;
      if (is('IDENT')) tag = advance().value;
      if (match('PUNCT', '{')) {
        let nextVal = 0;
        while (!is('PUNCT', '}') && !is('EOF')) {
          if (!is('IDENT')) {
            errors.push({ ln: peek().line, file: peek().file, msg: 'atteso nome enumeratore' });
            break;
          }
          const name = advance().value;
          if (match('PUNCT', '=')) {
            nextVal = evalConstExpr(parseAssignment());
          }
          enums[name] = nextVal++;
          if (!match('PUNCT', ',')) break;
        }
        expect('PUNCT', '}', "atteso '}' alla fine di enum");
      }
      return T_INT;
    }

    function parseStructSpec(isUnion) {
      advance(); // struct / union
      let tag = null;
      if (is('IDENT')) tag = advance().value;
      const key = (isUnion ? 'union:' : 'struct:') + (tag || ('__anon_' + pos));
      if (match('PUNCT', '{')) {
        const fields = [];
        const fieldMap = Object.create(null);
        let offset = 0;
        let maxSize = 0;
        while (!is('PUNCT', '}') && !is('EOF')) {
          if (!isTypeStart()) {
            errors.push({ ln: peek().line, file: peek().file, msg: 'dichiarazione campo struct non valida' });
            syncToSemiOrBrace();
            continue;
          }
          const base = parseDeclSpecifiers();
          while (!is('PUNCT', ';') && !is('EOF')) {
            const d = parseDeclarator(base.type);
            if (d.name) {
              const fieldOffset = isUnion ? 0 : offset;
              const f = { name: d.name, type: d.type, offset: fieldOffset, size: d.type.size || 4 };
              fields.push(f);
              fieldMap[d.name] = f;
              if (isUnion) maxSize = Math.max(maxSize, f.size);
              else offset += f.size;
            }
            if (!match('PUNCT', ',')) break;
          }
          expect('PUNCT', ';', "manca ';' dopo campo struct");
        }
        expect('PUNCT', '}', "atteso '}' alla fine di struct");
        const size = Math.max(1, isUnion ? maxSize : offset);
        const st = { kind: isUnion ? 'union' : 'struct', tag: tag || key, fields, fieldMap, size };
        if (tag) structs[key] = st;
        return st;
      }
      if (tag && structs[key]) return structs[key];
      const forward = { kind: isUnion ? 'union' : 'struct', tag: tag || key, fields: [], fieldMap: Object.create(null), size: 16 };
      if (tag) structs[key] = forward;
      return forward;
    }

    function parseDeclSpecifiers() {
      let storage = null;
      let isConst = false;
      let isUnsigned = false;
      let isSigned = false;
      let longCount = 0;
      let isShort = false;
      let baseKind = null;
      let customType = null;

      while (!is('EOF')) {
        const t = peek();
        if (t.type === 'KW') {
          if (t.value === 'static' || t.value === 'extern' || t.value === 'typedef' || t.value === 'auto' || t.value === 'register') {
            storage = t.value;
            advance();
            continue;
          }
          if (t.value === 'const' || t.value === 'volatile' || t.value === 'inline' || t.value === 'restrict') {
            if (t.value === 'const') isConst = true;
            advance();
            continue;
          }
          if (t.value === 'unsigned') { isUnsigned = true; advance(); continue; }
          if (t.value === 'signed') { isSigned = true; advance(); continue; }
          if (t.value === 'short') { isShort = true; advance(); continue; }
          if (t.value === 'long') { longCount++; advance(); continue; }
          if (['void', 'char', 'int', 'float', 'double', '_Bool', 'bool'].includes(t.value)) {
            baseKind = t.value;
            advance();
            continue;
          }
          if (t.value === 'struct' || t.value === 'union') {
            customType = parseStructSpec(t.value === 'union');
            continue;
          }
          if (t.value === 'enum') {
            customType = parseEnumSpec();
            continue;
          }
        } else if (t.type === 'IDENT' && !baseKind && !customType && !isShort && longCount === 0 && !isUnsigned && !isSigned) {
          if (Object.prototype.hasOwnProperty.call(typedefs, t.value)) {
            customType = typedefs[t.value];
            advance();
            continue;
          }
          if (Object.prototype.hasOwnProperty.call(STDINT_TYPES, t.value)) {
            customType = STDINT_TYPES[t.value];
            advance();
            continue;
          }
        }
        break;
      }

      let type = customType;
      if (!type) {
        if (baseKind === 'void') type = T_VOID;
        else if (baseKind === '_Bool' || baseKind === 'bool') type = T_BOOL;
        else if (baseKind === 'float') type = T_FLOAT;
        else if (baseKind === 'double') type = T_DOUBLE;
        else if (baseKind === 'char') type = isUnsigned ? T_UCHAR : T_CHAR;
        else if (isShort) type = isUnsigned ? T_USHORT : T_SHORT;
        else if (longCount >= 2) type = isUnsigned ? T_ULLONG : T_LLONG;
        else if (longCount === 1) type = isUnsigned ? T_ULONG : T_LONG;
        else if (isUnsigned) type = T_UINT;
        else type = T_INT;
      }
      return { storage, isConst, type };
    }

    function parseParamList() {
      const params = [];
      let variadic = false;
      if (is('KW', 'void') && peek(1).value === ')') {
        advance();
        return { params, variadic };
      }
      while (!is('PUNCT', ')') && !is('EOF')) {
        if (match('PUNCT', '...')) { variadic = true; break; }
        if (!isTypeStart()) {
          errors.push({ ln: peek().line, file: peek().file, msg: 'tipo parametro non valido' });
          break;
        }
        const spec = parseDeclSpecifiers();
        const d = parseDeclarator(spec.type, true);
        let pType = d.type;
        if (pType.kind === 'array') pType = makePtr(pType.elem);
        params.push({ name: d.name, type: pType });
        if (!match('PUNCT', ',')) break;
      }
      return { params, variadic };
    }

    function parseDeclarator(baseType, allowAbstract = false) {
      let type = baseType;
      while (match('PUNCT', '*')) {
        while (is('KW', 'const') || is('KW', 'volatile') || is('KW', 'restrict')) advance();
        type = makePtr(type);
      }

      let name = null;
      let fnPtrParams = null;

      if (match('PUNCT', '(')) {
        if (is('PUNCT', '*')) {
          advance();
          while (is('KW', 'const') || is('KW', 'volatile')) advance();
          if (is('IDENT')) name = advance().value;
          expect('PUNCT', ')', "atteso ')' nel puntatore a funzione");
          if (match('PUNCT', '(')) {
            fnPtrParams = parseParamList();
            expect('PUNCT', ')', "atteso ')' nei parametri puntatore a funzione");
            type = makePtr({ kind: 'fn', ret: type, params: fnPtrParams.params });
          }
        } else {
          // Parenthesized declarator without fn ptr
          const inner = parseDeclarator(type, allowAbstract);
          expect('PUNCT', ')', "atteso ')'");
          type = inner.type;
          name = inner.name;
        }
      } else if (is('IDENT')) {
        name = advance().value;
      } else if (!allowAbstract) {
        // Might be missing identifier in struct/decl
      }

      const dims = [];
      while (match('PUNCT', '[')) {
        let len = null;
        if (!is('PUNCT', ']')) {
          len = Math.max(0, evalConstExpr(parseAssignment()));
        }
        expect('PUNCT', ']', "atteso ']'");
        dims.push(len);
      }
      for (let k = dims.length - 1; k >= 0; k--) {
        type = makeArray(type, dims[k]);
      }

      let fnParams = null;
      if (!fnPtrParams && match('PUNCT', '(')) {
        fnParams = parseParamList();
        expect('PUNCT', ')', "atteso ')'");
      }

      return { name, type, fnParams };
    }

    function parseInitializer() {
      if (match('PUNCT', '{')) {
        const items = [];
        while (!is('PUNCT', '}') && !is('EOF')) {
          items.push(parseInitializer());
          if (!match('PUNCT', ',')) break;
        }
        expect('PUNCT', '}', "atteso '}'");
        return { kind: 'init_list', items };
      }
      return parseAssignment();
    }

    function parseBlock() {
      const openTok = expect('PUNCT', '{', "atteso '{'");
      const stmts = [];
      while (!is('PUNCT', '}') && !is('EOF')) {
        stmts.push(parseStatement());
      }
      if (!match('PUNCT', '}')) {
        errors.push({ ln: openTok ? openTok.line : peek().line, file: peek().file, msg: "errore di sintassi: '}' mancante — le parentesi graffe non sono bilanciate" });
      }
      return { kind: 'block', stmts };
    }

    function parseDeclarationStmt() {
      const startTok = peek();
      const spec = parseDeclSpecifiers();
      if (spec.storage === 'typedef') {
        while (!is('PUNCT', ';') && !is('EOF')) {
          const d = parseDeclarator(spec.type);
          if (d.name) typedefs[d.name] = d.type;
          if (!match('PUNCT', ',')) break;
        }
        expect('PUNCT', ';', "manca ';' dopo typedef");
        return { kind: 'empty', line: startTok.line };
      }
      const items = [];
      while (!is('PUNCT', ';') && !is('EOF')) {
        const d = parseDeclarator(spec.type);
        let init = null;
        if (match('PUNCT', '=')) {
          init = parseInitializer();
        }
        if (d.name) {
          items.push({ name: d.name, type: d.type, init, isStatic: spec.storage === 'static', isConst: spec.isConst });
        }
        if (!match('PUNCT', ',')) break;
      }
      if (!match('PUNCT', ';')) {
        errors.push({ ln: startTok.line, file: startTok.file, msg: "errore di sintassi: ';' mancante alla fine della dichiarazione" });
        syncToSemiOrBrace();
      }
      return { kind: 'decl', items, line: startTok.line };
    }

    function parseStatement() {
      const t = peek();
      if (t.type === 'PUNCT' && t.value === ';') {
        advance();
        return { kind: 'empty', line: t.line };
      }
      if (t.type === 'PUNCT' && t.value === '{') {
        return parseBlock();
      }
      if (t.type === 'IDENT' && peek(1).value === ':') {
        const label = advance().value;
        advance(); // :
        const stmt = is('PUNCT', '}') ? { kind: 'empty', line: t.line } : parseStatement();
        return { kind: 'label', label, stmt, line: t.line };
      }
      if (t.type === 'KW') {
        if (t.value === 'if') {
          advance();
          expect('PUNCT', '(', "atteso '(' dopo if");
          const cond = parseExpr();
          expect('PUNCT', ')', "atteso ')' dopo condizione if");
          const thenBranch = parseStatement();
          const elseBranch = match('KW', 'else') ? parseStatement() : null;
          return { kind: 'if', cond, thenBranch, elseBranch, line: t.line };
        }
        if (t.value === 'while') {
          advance();
          expect('PUNCT', '(', "atteso '(' dopo while");
          const cond = parseExpr();
          expect('PUNCT', ')', "atteso ')' dopo condizione while");
          const body = parseStatement();
          return { kind: 'while', cond, body, line: t.line };
        }
        if (t.value === 'do') {
          advance();
          const body = parseStatement();
          expect('KW', 'while', "atteso 'while' dopo blocco do");
          expect('PUNCT', '(', "atteso '(' dopo while");
          const cond = parseExpr();
          expect('PUNCT', ')', "atteso ')' dopo condizione do-while");
          if (!match('PUNCT', ';')) {
            errors.push({ ln: peek().line, file: peek().file, msg: "errore di sintassi: ';' mancante dopo do-while" });
          }
          return { kind: 'do_while', body, cond, line: t.line };
        }
        if (t.value === 'for') {
          advance();
          expect('PUNCT', '(', "atteso '(' dopo for");
          let init = null;
          if (!match('PUNCT', ';')) {
            if (isTypeStart()) {
              init = parseDeclarationStmt();
            } else {
              init = { kind: 'expr', expr: parseExpr(), line: peek().line };
              expect('PUNCT', ';', "manca ';' nell'intestazione for");
            }
          }
          let cond = null;
          if (!is('PUNCT', ';')) cond = parseExpr();
          expect('PUNCT', ';', "manca ';' nella condizione for");
          let update = null;
          if (!is('PUNCT', ')')) update = parseExpr();
          expect('PUNCT', ')', "atteso ')' dopo intestazione for");
          const body = parseStatement();
          return { kind: 'for', init, cond, update, body, line: t.line };
        }
        if (t.value === 'switch') {
          advance();
          expect('PUNCT', '(', "atteso '(' dopo switch");
          const expr = parseExpr();
          expect('PUNCT', ')', "atteso ')' dopo switch");
          const body = parseStatement();
          return { kind: 'switch', expr, body, line: t.line };
        }
        if (t.value === 'case') {
          advance();
          const valExpr = parseExpr();
          expect('PUNCT', ':', "atteso ':' dopo case");
          const stmt = (is('PUNCT', '}') || is('KW', 'case') || is('KW', 'default'))
            ? { kind: 'empty', line: t.line }
            : parseStatement();
          return { kind: 'case', valExpr, stmt, line: t.line };
        }
        if (t.value === 'default') {
          advance();
          expect('PUNCT', ':', "atteso ':' dopo default");
          const stmt = (is('PUNCT', '}') || is('KW', 'case') || is('KW', 'default'))
            ? { kind: 'empty', line: t.line }
            : parseStatement();
          return { kind: 'default', stmt, line: t.line };
        }
        if (t.value === 'break') {
          advance();
          if (!match('PUNCT', ';')) errors.push({ ln: t.line, file: t.file, msg: "errore di sintassi: ';' mancante dopo break" });
          return { kind: 'break', line: t.line };
        }
        if (t.value === 'continue') {
          advance();
          if (!match('PUNCT', ';')) errors.push({ ln: t.line, file: t.file, msg: "errore di sintassi: ';' mancante dopo continue" });
          return { kind: 'continue', line: t.line };
        }
        if (t.value === 'goto') {
          advance();
          const target = expect('IDENT', undefined, 'atteso nome etichetta dopo goto');
          if (!match('PUNCT', ';')) errors.push({ ln: t.line, file: t.file, msg: "errore di sintassi: ';' mancante dopo goto" });
          return { kind: 'goto', label: target ? target.value : '', line: t.line };
        }
        if (t.value === 'return') {
          advance();
          const expr = is('PUNCT', ';') ? null : parseExpr();
          if (!match('PUNCT', ';')) {
            errors.push({ ln: t.line, file: t.file, msg: "errore di sintassi: ';' mancante dopo return" });
            syncToSemiOrBrace();
          }
          return { kind: 'return', expr, line: t.line };
        }
      }
      if (isTypeStart()) {
        return parseDeclarationStmt();
      }
      const expr = parseExpr();
      if (!match('PUNCT', ';')) {
        errors.push({ ln: t.line, file: t.file, msg: "errore di sintassi: ';' mancante alla fine dell'istruzione" });
        syncToSemiOrBrace();
      }
      return { kind: 'expr', expr, line: t.line };
    }

    function parseExpr() {
      let left = parseAssignment();
      while (match('PUNCT', ',')) {
        const right = parseAssignment();
        left = { kind: 'comma', left, right, line: left.line };
      }
      return left;
    }

    function parseAssignment() {
      const left = parseTernary();
      const opTok = peek();
      if (opTok.type === 'PUNCT' && ['=', '+=', '-=', '*=', '/=', '%=', '<<=', '>>=', '&=', '|=', '^='].includes(opTok.value)) {
        advance();
        const right = parseAssignment();
        return { kind: 'assign', op: opTok.value, left, right, line: opTok.line };
      }
      return left;
    }

    function parseTernary() {
      const cond = parseLogicalOr();
      if (match('PUNCT', '?')) {
        const thenExpr = parseExpr();
        expect('PUNCT', ':', "atteso ':' nell'operatore ternario ?:");
        const elseExpr = parseTernary();
        return { kind: 'ternary', cond, then: thenExpr, else: elseExpr, line: cond.line };
      }
      return cond;
    }

    function makeBinaryParser(nextFn, ops) {
      return function () {
        let left = nextFn();
        while (peek().type === 'PUNCT' && ops.includes(peek().value)) {
          const op = advance().value;
          const right = nextFn();
          left = { kind: 'binary', op, left, right, line: left.line };
        }
        return left;
      };
    }

    const parseMult = makeBinaryParser(parseUnary, ['*', '/', '%']);
    const parseAdd = makeBinaryParser(parseMult, ['+', '-']);
    const parseShift = makeBinaryParser(parseAdd, ['<<', '>>']);
    const parseRel = makeBinaryParser(parseShift, ['<', '<=', '>', '>=']);
    const parseEq = makeBinaryParser(parseRel, ['==', '!=']);
    const parseBitAnd = makeBinaryParser(parseEq, ['&']);
    const parseBitXor = makeBinaryParser(parseBitAnd, ['^']);
    const parseBitOr = makeBinaryParser(parseBitXor, ['|']);
    const parseLogicalAnd = makeBinaryParser(parseBitOr, ['&&']);
    const parseLogicalOr = makeBinaryParser(parseLogicalAnd, ['||']);

    function isCastAhead() {
      if (!is('PUNCT', '(')) return false;
      return isTypeStart(peek(1));
    }

    function parseTypeName() {
      const spec = parseDeclSpecifiers();
      const d = parseDeclarator(spec.type, true);
      return d.type;
    }

    function parseUnary() {
      const t = peek();
      if (t.type === 'KW' && t.value === 'sizeof') {
        advance();
        if (is('PUNCT', '(') && isTypeStart(peek(1))) {
          advance();
          const targetType = parseTypeName();
          expect('PUNCT', ')', "atteso ')' dopo sizeof(tipo)");
          return { kind: 'sizeof_type', targetType, line: t.line };
        }
        if (match('PUNCT', '(')) {
          const expr = parseExpr();
          expect('PUNCT', ')', "atteso ')' dopo sizeof");
          return { kind: 'sizeof_expr', expr, line: t.line };
        }
        return { kind: 'sizeof_expr', expr: parseUnary(), line: t.line };
      }
      if (isCastAhead()) {
        advance(); // (
        const targetType = parseTypeName();
        expect('PUNCT', ')', "atteso ')' nel cast");
        const expr = parseUnary();
        return { kind: 'cast', targetType, expr, line: t.line };
      }
      if (t.type === 'PUNCT' && ['++', '--', '+', '-', '!', '~', '*', '&'].includes(t.value)) {
        advance();
        const arg = parseUnary();
        return { kind: 'unary', op: t.value, arg, line: t.line };
      }
      return parsePostfix();
    }

    function parsePostfix() {
      let expr = parsePrimary();
      while (true) {
        const t = peek();
        if (match('PUNCT', '[')) {
          const index = parseExpr();
          expect('PUNCT', ']', "atteso ']'");
          expr = { kind: 'index', target: expr, index, line: t.line };
        } else if (match('PUNCT', '(')) {
          const args = [];
          while (!is('PUNCT', ')') && !is('EOF')) {
            args.push(parseAssignment());
            if (!match('PUNCT', ',')) break;
          }
          expect('PUNCT', ')', "atteso ')' alla fine della chiamata funzione");
          expr = { kind: 'call', callee: expr, args, line: t.line };
        } else if (match('PUNCT', '.')) {
          const member = expect('IDENT', undefined, "atteso nome campo dopo '.'");
          expr = { kind: 'member', target: expr, field: member ? member.value : '', throughPtr: false, line: t.line };
        } else if (match('PUNCT', '->')) {
          const member = expect('IDENT', undefined, "atteso nome campo dopo '->'");
          expr = { kind: 'member', target: expr, field: member ? member.value : '', throughPtr: true, line: t.line };
        } else if (t.type === 'PUNCT' && (t.value === '++' || t.value === '--')) {
          advance();
          expr = { kind: 'post', op: t.value, arg: expr, line: t.line };
        } else {
          break;
        }
      }
      return expr;
    }

    function parsePrimary() {
      const t = peek();
      if (t.type === 'NUM') {
        advance();
        return { kind: 'num', value: t.value, isFloat: t.isFloat, isDouble: t.isDouble, isUnsigned: t.isUnsigned, line: t.line };
      }
      if (t.type === 'CHAR') {
        advance();
        return { kind: 'char', value: t.value, line: t.line };
      }
      if (t.type === 'STR') {
        advance();
        return { kind: 'str', value: t.value, line: t.line };
      }
      if (t.type === 'IDENT') {
        advance();
        return { kind: 'ident', name: t.value, line: t.line };
      }
      if (match('PUNCT', '(')) {
        const expr = parseExpr();
        expect('PUNCT', ')', "atteso ')'");
        return expr;
      }
      errors.push({ ln: t.line, file: t.file, msg: "espressione inattesa vicino a '" + (t.value || 'EOF') + "'" });
      if (!is('EOF')) advance();
      return { kind: 'num', value: 0, isFloat: false, line: t.line };
    }

    // Top-level translation unit loop
    while (!is('EOF')) {
      const t = peek();
      if (t.type === 'PUNCT' && t.value === ';') { advance(); continue; }
      if (t.type === 'PUNCT' && t.value === '}') {
        errors.push({ ln: t.line, file: t.file, msg: "errore di sintassi: '}' inatteso (parentesi graffa di chiusura in eccesso)" });
        advance();
        continue;
      }
      if (!isTypeStart()) {
        errors.push({ ln: t.line, file: t.file, msg: "dichiarazione non valida vicino a '" + (t.value || 'EOF') + "'" });
        syncToSemiOrBrace();
        continue;
      }
      const startTok = peek();
      const spec = parseDeclSpecifiers();
      if (spec.storage === 'typedef') {
        while (!is('PUNCT', ';') && !is('EOF')) {
          const d = parseDeclarator(spec.type);
          if (d.name) typedefs[d.name] = d.type;
          if (!match('PUNCT', ',')) break;
        }
        expect('PUNCT', ';', "manca ';' dopo typedef");
        continue;
      }
      if (is('PUNCT', ';')) {
        advance();
        continue;
      }
      const first = parseDeclarator(spec.type);
      if (first.fnParams && is('PUNCT', '{')) {
        const body = parseBlock();
        decls.push({
          kind: 'func',
          name: first.name,
          retType: first.type,
          params: first.fnParams.params,
          variadic: first.fnParams.variadic,
          body,
          line: startTok.line,
          file: startTok.file
        });
        continue;
      }
      // Prototype or global variable(s)
      const items = [];
      let cur = first;
      while (cur) {
        if (!cur.fnParams) {
          let init = null;
          if (match('PUNCT', '=')) init = parseInitializer();
          if (cur.name) {
            items.push({ name: cur.name, type: cur.type, init, isStatic: spec.storage === 'static', isExtern: spec.storage === 'extern', isConst: spec.isConst });
          }
        }
        if (!match('PUNCT', ',')) break;
        cur = parseDeclarator(spec.type);
      }
      if (!match('PUNCT', ';')) {
        errors.push({ ln: startTok.line, file: startTok.file, msg: "errore di sintassi: ';' mancante alla fine della dichiarazione" });
        syncToSemiOrBrace();
      }
      if (items.length) decls.push({ kind: 'global', items, line: startTok.line, file: startTok.file });
    }

    return decls;
  }

  // ── Compiler Entry (multi-file + header checks) ──────────────────────────
  function collectCalls(node, out) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(item => collectCalls(item, out)); return; }
    if (node.kind === 'call' && node.callee && node.callee.kind === 'ident') {
      out.push({ name: node.callee.name, line: node.line });
    }
    for (const k of Object.keys(node)) {
      if (k !== 'type' && k !== 'targetType' && k !== 'retType') collectCalls(node[k], out);
    }
  }

  function compile(sourcesInput, options = {}) {
    let sources;
    if (typeof sourcesInput === 'string') {
      sources = { [options.filename || 'main.c']: sourcesInput };
    } else if (sourcesInput && typeof sourcesInput === 'object') {
      sources = sourcesInput;
    } else {
      throw new TypeError('C source must be a string or file map.');
    }

    const entryFiles = options.entryFiles || Object.keys(sources).filter(f => f.endsWith('.c') || !f.includes('.'));
    const parseUnits = entryFiles.length ? entryFiles : Object.keys(sources);

    const errors = [];
    const warnings = [];
    const typedefs = Object.create(null);
    const structs = Object.create(null);
    const enums = Object.create(null);
    const functions = Object.create(null);
    const globals = [];
    const userCallNames = new Set();

    for (const fname of parseUnits) {
      const code = sources[fname];
      if (typeof code !== 'string') continue;
      const pp = preprocess(code, {
        filename: fname,
        files: sources,
        defines: options.defines
      });
      errors.push(...pp.errors);
      warnings.push(...pp.warnings);

      const lex = tokenizeChunks(pp.chunks);
      errors.push(...lex.errors);

      const unitContext = { errors, warnings, typedefs, structs, enums };
      const unitDecls = parseTranslationUnit(lex.tokens, unitContext);

      // Header checks for functions called in this translation unit
      const calls = [];
      collectCalls(unitDecls, calls);
      const warnedHeaders = new Set();
      for (const c of calls) {
        for (const req of Object.values(HEADER_REQUIREMENTS)) {
          if (req.fns.includes(c.name) && !pp.includedHeaders.has(req.header) && !warnedHeaders.has(req.header)) {
            warnedHeaders.add(req.header);
            errors.push({ ln: c.line, file: fname, msg: req.msg });
          }
        }
      }

      for (const d of unitDecls) {
        if (d.kind === 'func') {
          functions[d.name] = d;
          userCallNames.add(d.name);
        } else if (d.kind === 'global') {
          globals.push(...d.items);
        }
      }
    }

    if (!options.compileOnly && !functions.main) {
      errors.push({ ln: 1, file: parseUnits[0] || 'main.c', msg: "undefined reference to `main': funzione main() mancante" });
    }

    return { errors, warnings, functions, globals, enums, structs, typedefs };
  }

  function check(source, options = {}) {
    if (typeof source !== 'string') throw new TypeError('C source must be a string.');
    const compiled = compile(source, options);
    const out = [];
    for (const err of compiled.errors) {
      out.push({ ln: err.ln || 1, msg: err.msg });
    }
    for (const w of compiled.warnings) {
      out.push({ ln: w.ln || 1, msg: w.msg.startsWith('warning:') ? w.msg : 'warning: ' + w.msg });
    }
    return out;
  }

  // ── Virtual Memory & C99 Runtime Interpreter ─────────────────────────────
  class VirtualMemory {
    constructor() {
      this.blocks = new Map();
      this.nextAddr = 0x10000;
      this.strCache = new Map();
      this.fnTable = new Map();
      this.fnByName = new Map();
      this.nextFnAddr = 0x40000;
    }

    alloc(size, kind = 'stack') {
      const cap = Math.max(1, size);
      const aligned = (cap + 7) & ~7;
      const base = this.nextAddr;
      this.nextAddr += Math.max(8, aligned) + 8; // 8-byte guard gap between blocks
      const bytes = new Uint8Array(cap);
      const view = new DataView(bytes.buffer);
      this.blocks.set(base, { base, size: cap, bytes, view, kind, freed: false });
      return base;
    }

    allocStringLiteral(str) {
      if (this.strCache.has(str)) return this.strCache.get(str);
      const encoded = encodeUtf8Bytes(str);
      const addr = this.alloc(encoded.length + 1, 'rodata');
      const block = this.blocks.get(addr);
      block.bytes.set(encoded, 0);
      block.bytes[encoded.length] = 0;
      this.strCache.set(str, addr);
      return addr;
    }

    registerFunc(name) {
      if (this.fnByName.has(name)) return this.fnByName.get(name);
      const addr = this.nextFnAddr;
      this.nextFnAddr += 16;
      this.fnTable.set(addr, name);
      this.fnByName.set(name, addr);
      return addr;
    }

    resolve(addr) {
      if (!Number.isFinite(addr) || addr <= 0) {
        throw new Error('Segmentation fault: accesso a puntatore NULL o non valido');
      }
      // Binary/linear search (number of blocks in student programs is small; iterate in reverse for recent stack frames)
      for (const block of this.blocks.values()) {
        if (addr >= block.base && addr < block.base + block.size) {
          if (block.freed) throw new Error('Segmentation fault: memoria già liberata (use-after-free)');
          return { block, offset: addr - block.base };
        }
      }
      throw new Error('Segmentation fault: accesso fuori dai limiti di memoria (0x' + (addr >>> 0).toString(16) + ')');
    }

    free(addr) {
      if (!addr) return;
      const block = this.blocks.get(addr);
      if (!block || block.kind !== 'heap') throw new Error('free(): puntatore non valido');
      if (block.freed) throw new Error('free(): double free rilevato');
      block.freed = true;
    }

    realloc(addr, newSize) {
      if (!addr) return this.alloc(newSize, 'heap');
      const oldBlock = this.blocks.get(addr);
      if (!oldBlock || oldBlock.kind !== 'heap' || oldBlock.freed) {
        throw new Error('realloc(): puntatore non valido');
      }
      const next = this.alloc(newSize, 'heap');
      const newBlock = this.blocks.get(next);
      newBlock.bytes.set(oldBlock.bytes.subarray(0, Math.min(oldBlock.size, newSize)));
      oldBlock.freed = true;
      return next;
    }

    readByte(addr) {
      const { block, offset } = this.resolve(addr);
      return block.bytes[offset];
    }

    writeByte(addr, val) {
      const { block, offset } = this.resolve(addr);
      block.bytes[offset] = val & 0xff;
    }

    readScalar(addr, type) {
      const { block, offset } = this.resolve(addr);
      if (offset + type.size > block.size) {
        // Allow partial read up to block end if needed, else fault
        throw new Error('Segmentation fault: lettura oltre i limiti della variabile');
      }
      const v = block.view;
      if (type.kind === 'ptr') return v.getUint32(offset, true);
      if (type.kind !== 'prim') return 0;
      switch (type.name) {
        case 'char': return v.getInt8(offset);
        case 'uchar': case 'bool': return v.getUint8(offset);
        case 'short': return v.getInt16(offset, true);
        case 'ushort': return v.getUint16(offset, true);
        case 'int': case 'long': return v.getInt32(offset, true);
        case 'uint': case 'ulong': return v.getUint32(offset, true);
        case 'llong': return Number(v.getBigInt64(offset, true));
        case 'ullong': return Number(v.getBigUint64(offset, true));
        case 'float': return v.getFloat32(offset, true);
        case 'double': return v.getFloat64(offset, true);
        default: return v.getInt32(offset, true);
      }
    }

    writeScalar(addr, type, value) {
      const { block, offset } = this.resolve(addr);
      if (offset + type.size > block.size) {
        throw new Error('Segmentation fault: scrittura oltre i limiti della variabile');
      }
      const v = block.view;
      if (type.kind === 'ptr') {
        v.setUint32(offset, Math.trunc(Number(value) || 0) >>> 0, true);
        return value;
      }
      if (type.kind !== 'prim') return value;
      const num = Number(value) || 0;
      switch (type.name) {
        case 'char': v.setInt8(offset, Math.trunc(num)); return v.getInt8(offset);
        case 'uchar': v.setUint8(offset, Math.trunc(num)); return v.getUint8(offset);
        case 'bool': v.setUint8(offset, num ? 1 : 0); return num ? 1 : 0;
        case 'short': v.setInt16(offset, Math.trunc(num), true); return v.getInt16(offset, true);
        case 'ushort': v.setUint16(offset, Math.trunc(num), true); return v.getUint16(offset, true);
        case 'int': case 'long': v.setInt32(offset, Math.trunc(num), true); return v.getInt32(offset, true);
        case 'uint': case 'ulong': v.setUint32(offset, Math.trunc(num) >>> 0, true); return v.getUint32(offset, true);
        case 'llong': v.setBigInt64(offset, BigInt(Math.trunc(num)), true); return Number(v.getBigInt64(offset, true));
        case 'ullong': v.setBigUint64(offset, BigInt(Math.max(0, Math.trunc(num))), true); return Number(v.getBigUint64(offset, true));
        case 'float': v.setFloat32(offset, num, true); return v.getFloat32(offset, true);
        case 'double': v.setFloat64(offset, num, true); return v.getFloat64(offset, true);
        default: v.setInt32(offset, Math.trunc(num), true); return v.getInt32(offset, true);
      }
    }

    copyBytes(dstAddr, srcAddr, len) {
      const tmp = new Uint8Array(len);
      for (let i = 0; i < len; i++) tmp[i] = this.readByte(srcAddr + i);
      for (let i = 0; i < len; i++) this.writeByte(dstAddr + i, tmp[i]);
    }

    readCString(addr, maxLen = 65536) {
      if (!addr) return '(null)';
      const bytes = [];
      for (let i = 0; i < maxLen; i++) {
        const b = this.readByte(addr + i);
        if (b === 0) break;
        bytes.push(b);
      }
      return decodeUtf8Bytes(new Uint8Array(bytes));
    }

    writeCString(addr, str, maxBytes = Infinity) {
      const encoded = encodeUtf8Bytes(str);
      const limit = Number.isFinite(maxBytes) ? Math.max(0, maxBytes - 1) : encoded.length;
      const n = Math.min(encoded.length, limit);
      for (let i = 0; i < n; i++) this.writeByte(addr + i, encoded[i]);
      if (maxBytes > 0) this.writeByte(addr + n, 0);
      return n;
    }
  }

  const textEncoder = typeof TextEncoder === 'function' ? new TextEncoder() : null;
  const textDecoder = typeof TextDecoder === 'function' ? new TextDecoder() : null;

  function encodeUtf8Bytes(str) {
    if (textEncoder) return textEncoder.encode(str);
    const arr = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) arr[i] = str.charCodeAt(i) & 0xff;
    return arr;
  }

  function decodeUtf8Bytes(bytes) {
    if (textDecoder) return textDecoder.decode(bytes);
    let s = '';
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return s;
  }

  function interpret(sourcesInput, stdinInput = [], options = {}) {
    const compiled = compile(sourcesInput, options);
    const realErrors = compiled.errors;
    const warnings = compiled.warnings.map(w => w.msg.startsWith('warning:') ? w.msg : 'warning: ' + w.msg);

    if (realErrors.length > 0) {
      const msg = realErrors.map(e => (e.file || 'main.c') + ':' + e.ln + ': error: ' + e.msg).join('\n');
      return { status: 'done', rawOutput: msg, output: msg.split('\n'), exitCode: 1, warnings };
    }

    const needInputThrows = Boolean(options.needInputThrows);
    const rng = typeof options.rng === 'function' ? options.rng : Math.random;
    const baseTimeSec = Number.isFinite(options.timeBase) ? Math.trunc(options.timeBase) : Math.trunc(Date.now() / 1000);
    const argvList = Array.isArray(options.argv) && options.argv.length ? options.argv.map(String) : ['./out'];
    const maxSteps = options.maxSteps || 500000;
    const maxCallDepth = options.maxCallDepth || 512;

    const stdinBuffer = Array.isArray(stdinInput)
      ? (stdinInput.length ? stdinInput.join('\n') + (options.stdinTrailingNewline === false ? '' : '\n') : '')
      : String(stdinInput || '');
    let stdinPos = 0;

    const outputChunks = [];
    const stderrChunks = [];
    const mem = new VirtualMemory();
    const statics = new Map();
    const globalEnv = { vars: Object.create(null), parent: null };
    const virtualFiles = new Map();
    const openHandles = new Map();
    let nextFd = 3;

    if (options.initialFiles && typeof options.initialFiles === 'object') {
      for (const [k, v] of Object.entries(options.initialFiles)) {
        virtualFiles.set(k, typeof v === 'string' ? v : decodeUtf8Bytes(v));
      }
    }

    let steps = 0;
    let callDepth = 0;
    const startTimeMs = typeof performance !== 'undefined' ? performance.now() : Date.now();

    function tick() {
      if (++steps > maxSteps) throw new Error('Limite istruzioni superato (ciclo infinito?)');
    }

    function isFloatType(t) {
      return t && t.kind === 'prim' && t.isFloat;
    }

    function isUnsignedType(t) {
      return t && t.kind === 'prim' && !t.signed && !t.isFloat;
    }

    function commonArithType(t1, t2) {
      if (isFloatType(t1) || isFloatType(t2)) {
        if ((t1 && t1.name === 'double') || (t2 && t2.name === 'double')) return T_DOUBLE;
        return T_FLOAT;
      }
      if ((t1 && t1.name === 'llong') || (t2 && t2.name === 'llong')) return T_LLONG;
      if ((t1 && t1.name === 'ullong') || (t2 && t2.name === 'ullong')) return T_ULLONG;
      if (isUnsignedType(t1) || isUnsignedType(t2)) return T_UINT;
      return T_INT;
    }

    function castValue(val, targetType) {
      if (!targetType || targetType.kind === 'void') return 0;
      if (targetType.kind === 'ptr') return Math.trunc(Number(val) || 0) >>> 0;
      if (targetType.kind !== 'prim') return val;
      const num = Number(val) || 0;
      switch (targetType.name) {
        case 'bool': return num ? 1 : 0;
        case 'char': return (Math.trunc(num) << 24) >> 24;
        case 'uchar': return Math.trunc(num) & 0xff;
        case 'short': return (Math.trunc(num) << 16) >> 16;
        case 'ushort': return Math.trunc(num) & 0xffff;
        case 'int': case 'long': return Math.trunc(num) | 0;
        case 'uint': case 'ulong': return Math.trunc(num) >>> 0;
        case 'llong': case 'ullong': return Math.trunc(num);
        case 'float': return Math.fround(num);
        case 'double': return num;
        default: return num;
      }
    }

    function lookupVar(env, name) {
      for (let e = env; e; e = e.parent) {
        if (Object.prototype.hasOwnProperty.call(e.vars, name)) return e.vars[name];
      }
      return null;
    }

    function initMemoryFromNode(addr, type, initNode, env) {
      if (!initNode) return;
      if (type.kind === 'array') {
        if (initNode.kind === 'str' && type.elem.kind === 'prim' && (type.elem.name === 'char' || type.elem.name === 'uchar')) {
          const encoded = encodeUtf8Bytes(initNode.value);
          const count = Math.min(encoded.length, type.length != null ? type.length : encoded.length);
          for (let i = 0; i < count; i++) mem.writeByte(addr + i, encoded[i]);
          if (type.length == null || count < type.length) mem.writeByte(addr + count, 0);
          return;
        }
        if (initNode.kind === 'init_list') {
          const count = type.length != null ? Math.min(type.length, initNode.items.length) : initNode.items.length;
          for (let i = 0; i < count; i++) {
            initMemoryFromNode(addr + i * type.elem.size, type.elem, initNode.items[i], env);
          }
          return;
        }
        return;
      }
      if (type.kind === 'struct' || type.kind === 'union') {
        if (initNode.kind === 'init_list') {
          const count = Math.min(type.fields.length, initNode.items.length);
          for (let i = 0; i < count; i++) {
            const f = type.fields[i];
            initMemoryFromNode(addr + f.offset, f.type, initNode.items[i], env);
          }
        } else {
          const r = evalRValue(initNode, env);
          if (r.type && (r.type.kind === 'struct' || r.type.kind === 'union') && r.structAddr) {
            mem.copyBytes(addr, r.structAddr, Math.min(type.size, r.type.size));
          }
        }
        return;
      }
      const r = evalRValue(initNode, env);
      mem.writeScalar(addr, type, r.val);
    }

    function inferArrayLength(type, initNode) {
      if (type.kind !== 'array' || type.length != null) return type;
      let len = 1;
      if (initNode) {
        if (initNode.kind === 'str') {
          len = encodeUtf8Bytes(initNode.value).length + 1;
        } else if (initNode.kind === 'init_list') {
          len = Math.max(1, initNode.items.length);
        }
      }
      return makeArray(type.elem, len);
    }

    function allocLocal(env, item, frameAllocs, staticKey = null) {
      if (staticKey && statics.has(staticKey)) {
        env.vars[item.name] = statics.get(staticKey);
        return;
      }
      const resolvedType = inferArrayLength(item.type, item.init);
      const addr = mem.alloc(resolvedType.size || 4, staticKey ? 'static' : 'stack');
      if (!staticKey && frameAllocs) frameAllocs.push(addr);
      if (item.init) initMemoryFromNode(addr, resolvedType, item.init, env);
      const entry = { addr, type: resolvedType };
      env.vars[item.name] = entry;
      if (staticKey) statics.set(staticKey, entry);
    }

    function evalLValue(node, env) {
      tick();
      if (node.kind === 'ident') {
        const entry = lookupVar(env, node.name);
        if (entry) return entry;
        if (Object.prototype.hasOwnProperty.call(compiled.functions, node.name)) {
          return { addr: mem.registerFunc(node.name), type: { kind: 'fn', name: node.name, size: 4 }, isFunc: true };
        }
        throw new Error("identificatore non dichiarato: '" + node.name + "' (riga " + node.line + ')');
      }
      if (node.kind === 'unary' && node.op === '*') {
        const ptr = evalRValue(node.arg, env);
        const pointee = ptr.type && ptr.type.kind === 'ptr' ? ptr.type.to : T_INT;
        return { addr: ptr.val, type: pointee };
      }
      if (node.kind === 'index') {
        const base = evalRValue(node.target, env);
        const idx = Math.trunc(evalRValue(node.index, env).val || 0);
        let elemType = T_INT;
        if (base.type && (base.type.kind === 'ptr' || base.type.kind === 'array')) {
          elemType = base.type.elem || base.type.to || T_INT;
        }
        const addr = base.val + idx * (elemType.size || 1);
        return { addr, type: elemType };
      }
      if (node.kind === 'member') {
        let baseAddr, stType;
        if (node.throughPtr) {
          const p = evalRValue(node.target, env);
          baseAddr = p.val;
          stType = p.type && p.type.kind === 'ptr' ? p.type.to : null;
        } else {
          const lv = evalLValue(node.target, env);
          baseAddr = lv.addr;
          stType = lv.type;
        }
        if (!stType || (stType.kind !== 'struct' && stType.kind !== 'union')) {
          throw new Error("accesso a membro '" + node.field + "' su tipo non struct");
        }
        const field = stType.fieldMap[node.field];
        if (!field) {
          throw new Error("la struct non contiene il campo '" + node.field + "'");
        }
        return { addr: baseAddr + field.offset, type: field.type };
      }
      throw new Error('espressione non assegnabile (lvalue non valido, riga ' + node.line + ')');
    }

    function evalRValue(node, env) {
      tick();
      switch (node.kind) {
        case 'num': {
          const type = node.isFloat ? (node.isDouble ? T_DOUBLE : T_FLOAT) : (node.isUnsigned ? T_UINT : T_INT);
          return { val: node.value, type };
        }
        case 'char':
          return { val: node.value, type: T_INT };
        case 'str':
          return { val: mem.allocStringLiteral(node.value), type: makePtr(T_CHAR) };
        case 'ident': {
          if (Object.prototype.hasOwnProperty.call(compiled.enums, node.name)) {
            return { val: compiled.enums[node.name], type: T_INT };
          }
          if (node.name === 'stdin') return { val: 0, type: makePtr(STDINT_TYPES.FILE) };
          if (node.name === 'stdout') return { val: 1, type: makePtr(STDINT_TYPES.FILE) };
          if (node.name === 'stderr') return { val: 2, type: makePtr(STDINT_TYPES.FILE) };
          const entry = lookupVar(env, node.name);
          if (entry) {
            if (entry.type.kind === 'array') {
              return { val: entry.addr, type: makePtr(entry.type.elem), arrayType: entry.type };
            }
            if (entry.type.kind === 'struct' || entry.type.kind === 'union') {
              return { val: entry.addr, type: entry.type, structAddr: entry.addr };
            }
            return { val: mem.readScalar(entry.addr, entry.type), type: entry.type };
          }
          if (Object.prototype.hasOwnProperty.call(compiled.functions, node.name) || BUILTIN_NAMES.has(node.name)) {
            return { val: mem.registerFunc(node.name), type: makePtr(T_VOID) };
          }
          return { val: 0, type: T_INT };
        }
        case 'index':
        case 'member': {
          const lv = evalLValue(node, env);
          if (lv.type.kind === 'array') {
            return { val: lv.addr, type: makePtr(lv.type.elem), arrayType: lv.type };
          }
          if (lv.type.kind === 'struct' || lv.type.kind === 'union') {
            return { val: lv.addr, type: lv.type, structAddr: lv.addr };
          }
          return { val: mem.readScalar(lv.addr, lv.type), type: lv.type };
        }
        case 'sizeof_type':
          return { val: node.targetType.size || 4, type: T_UINT };
        case 'sizeof_expr': {
          if (node.expr.kind === 'str') return { val: encodeUtf8Bytes(node.expr.value).length + 1, type: T_UINT };
          if (node.expr.kind === 'ident') {
            const entry = lookupVar(env, node.expr.name);
            if (entry) return { val: entry.type.size || 4, type: T_UINT };
          }
          const r = evalRValue(node.expr, env);
          return { val: (r.arrayType || r.type).size || 4, type: T_UINT };
        }
        case 'cast': {
          const r = evalRValue(node.expr, env);
          return { val: castValue(r.val, node.targetType), type: node.targetType };
        }
        case 'unary': {
          if (node.op === '&') {
            const lv = evalLValue(node.arg, env);
            return { val: lv.addr, type: makePtr(lv.type) };
          }
          if (node.op === '*') {
            const p = evalRValue(node.arg, env);
            const pointee = p.type && p.type.kind === 'ptr' ? p.type.to : T_INT;
            if (pointee.kind === 'struct' || pointee.kind === 'union') {
              return { val: p.val, type: pointee, structAddr: p.val };
            }
            if (pointee.kind === 'array') {
              return { val: p.val, type: makePtr(pointee.elem) };
            }
            return { val: mem.readScalar(p.val, pointee), type: pointee };
          }
          if (node.op === '++' || node.op === '--') {
            const lv = evalLValue(node.arg, env);
            const cur = mem.readScalar(lv.addr, lv.type);
            const step = lv.type.kind === 'ptr' ? (lv.type.to.size || 1) : 1;
            const next = cur + (node.op === '++' ? step : -step);
            const stored = mem.writeScalar(lv.addr, lv.type, next);
            return { val: stored, type: lv.type };
          }
          const arg = evalRValue(node.arg, env);
          if (node.op === '+') return { val: +arg.val, type: arg.type };
          if (node.op === '-') return { val: -arg.val, type: arg.type };
          if (node.op === '!') return { val: arg.val ? 0 : 1, type: T_INT };
          if (node.op === '~') return { val: ~Math.trunc(arg.val), type: T_INT };
          return arg;
        }
        case 'post': {
          const lv = evalLValue(node.arg, env);
          const cur = mem.readScalar(lv.addr, lv.type);
          const step = lv.type.kind === 'ptr' ? (lv.type.to.size || 1) : 1;
          const next = cur + (node.op === '++' ? step : -step);
          mem.writeScalar(lv.addr, lv.type, next);
          return { val: cur, type: lv.type };
        }
        case 'comma':
          evalRValue(node.left, env);
          return evalRValue(node.right, env);
        case 'ternary': {
          const c = evalRValue(node.cond, env);
          return c.val ? evalRValue(node.then, env) : evalRValue(node.else, env);
        }
        case 'assign': {
          const lv = evalLValue(node.left, env);
          if (node.op === '=') {
            const r = evalRValue(node.right, env);
            if (lv.type.kind === 'struct' || lv.type.kind === 'union') {
              if (r.structAddr) mem.copyBytes(lv.addr, r.structAddr, lv.type.size);
              return { val: lv.addr, type: lv.type, structAddr: lv.addr };
            }
            const stored = mem.writeScalar(lv.addr, lv.type, r.val);
            return { val: stored, type: lv.type };
          }
          const cur = mem.readScalar(lv.addr, lv.type);
          const r = evalRValue(node.right, env);
          let nextVal = cur;
          if (lv.type.kind === 'ptr') {
            const stride = lv.type.to.size || 1;
            if (node.op === '+=') nextVal = cur + Math.trunc(r.val) * stride;
            else if (node.op === '-=') nextVal = cur - Math.trunc(r.val) * stride;
          } else {
            switch (node.op) {
              case '+=': nextVal = cur + r.val; break;
              case '-=': nextVal = cur - r.val; break;
              case '*=': nextVal = cur * r.val; break;
              case '/=':
                if (r.val === 0) throw new Error('Divisione per zero');
                nextVal = !isFloatType(lv.type) ? Math.trunc(cur / r.val) : cur / r.val;
                break;
              case '%=':
                if (r.val === 0) throw new Error('Modulo per zero');
                nextVal = Math.trunc(cur) % Math.trunc(r.val);
                break;
              case '<<=': nextVal = Math.trunc(cur) << Math.trunc(r.val); break;
              case '>>=': nextVal = Math.trunc(cur) >> Math.trunc(r.val); break;
              case '&=': nextVal = Math.trunc(cur) & Math.trunc(r.val); break;
              case '|=': nextVal = Math.trunc(cur) | Math.trunc(r.val); break;
              case '^=': nextVal = Math.trunc(cur) ^ Math.trunc(r.val); break;
            }
          }
          const stored = mem.writeScalar(lv.addr, lv.type, nextVal);
          return { val: stored, type: lv.type };
        }
        case 'binary': {
          if (node.op === '&&') {
            const l = evalRValue(node.left, env);
            if (!l.val) return { val: 0, type: T_INT };
            const r = evalRValue(node.right, env);
            return { val: r.val ? 1 : 0, type: T_INT };
          }
          if (node.op === '||') {
            const l = evalRValue(node.left, env);
            if (l.val) return { val: 1, type: T_INT };
            const r = evalRValue(node.right, env);
            return { val: r.val ? 1 : 0, type: T_INT };
          }
          const l = evalRValue(node.left, env);
          const r = evalRValue(node.right, env);
          // Pointer arithmetic
          if (l.type && l.type.kind === 'ptr' && r.type && r.type.kind === 'ptr' && node.op === '-') {
            const stride = l.type.to.size || 1;
            return { val: Math.trunc((l.val - r.val) / stride), type: T_INT };
          }
          if (l.type && l.type.kind === 'ptr' && (node.op === '+' || node.op === '-')) {
            const stride = l.type.to.size || 1;
            const delta = Math.trunc(r.val) * stride;
            return { val: node.op === '+' ? l.val + delta : l.val - delta, type: l.type };
          }
          if (r.type && r.type.kind === 'ptr' && node.op === '+') {
            const stride = r.type.to.size || 1;
            return { val: r.val + Math.trunc(l.val) * stride, type: r.type };
          }

          const resType = commonArithType(l.type, r.type);
          switch (node.op) {
            case '+': return { val: castValue(l.val + r.val, resType), type: resType };
            case '-': return { val: castValue(l.val - r.val, resType), type: resType };
            case '*': return { val: castValue(l.val * r.val, resType), type: resType };
            case '/':
              if (r.val === 0) throw new Error('Divisione per zero');
              return { val: castValue(isFloatType(resType) ? l.val / r.val : Math.trunc(l.val / r.val), resType), type: resType };
            case '%':
              if (r.val === 0) throw new Error('Modulo per zero');
              return { val: castValue(Math.trunc(l.val) % Math.trunc(r.val), resType), type: resType };
            case '<<': return { val: Math.trunc(l.val) << Math.trunc(r.val), type: T_INT };
            case '>>': return { val: Math.trunc(l.val) >> Math.trunc(r.val), type: T_INT };
            case '&': return { val: Math.trunc(l.val) & Math.trunc(r.val), type: T_INT };
            case '^': return { val: Math.trunc(l.val) ^ Math.trunc(r.val), type: T_INT };
            case '|': return { val: Math.trunc(l.val) | Math.trunc(r.val), type: T_INT };
            case '==': return { val: l.val === r.val ? 1 : 0, type: T_INT };
            case '!=': return { val: l.val !== r.val ? 1 : 0, type: T_INT };
            case '<':  return { val: l.val < r.val ? 1 : 0, type: T_INT };
            case '<=': return { val: l.val <= r.val ? 1 : 0, type: T_INT };
            case '>':  return { val: l.val > r.val ? 1 : 0, type: T_INT };
            case '>=': return { val: l.val >= r.val ? 1 : 0, type: T_INT };
          }
          return { val: 0, type: T_INT };
        }
        case 'call':
          return evalCall(node, env);
        default:
          return { val: 0, type: T_INT };
      }
    }

    // ── Printf / Scanf Formatting & Parsing ────────────────────────────────
    function formatPrintf(fmt, args) {
      let argIdx = 0;
      return fmt.replace(/%([+\- 0#]*)(\*|\d+)?(?:\.(\*|\d+))?(hh|h|ll|l|z|t)?([diouxXefgEGcspn%])/g, (_, flags = '', widthStr = '', precStr = '', _len = '', spec) => {
        if (spec === '%') return '%';
        const width = widthStr === '*' ? Math.trunc(Number(args[argIdx++]?.val || 0)) : (widthStr ? parseInt(widthStr, 10) : 0);
        const prec = precStr === '*' ? Math.trunc(Number(args[argIdx++]?.val || 0)) : (precStr ? parseInt(precStr, 10) : -1);
        const arg = args[argIdx++] || { val: 0, type: T_INT };
        const v = arg.val ?? 0;

        const leftAlign = flags.includes('-') || width < 0;
        const zeroPad = flags.includes('0') && !leftAlign;
        const plusSign = flags.includes('+');
        const spaceSign = flags.includes(' ');
        const absWidth = Math.abs(width);

        let body = '';
        let sign = '';
        switch (spec) {
          case 'd':
          case 'i': {
            const num = Math.trunc(Number(v) || 0);
            if (num < 0) { sign = '-'; body = Math.abs(num).toString(); }
            else {
              if (plusSign) sign = '+';
              else if (spaceSign) sign = ' ';
              body = num.toString();
            }
            if (prec > body.length) body = body.padStart(prec, '0');
            if (prec === 0 && num === 0) body = '';
            break;
          }
          case 'u':
            body = (Math.trunc(Number(v) || 0) >>> 0).toString();
            if (prec > body.length) body = body.padStart(prec, '0');
            break;
          case 'o':
            body = (Math.trunc(Number(v) || 0) >>> 0).toString(8);
            if (flags.includes('#') && body !== '0') body = '0' + body;
            break;
          case 'x':
            body = (Math.trunc(Number(v) || 0) >>> 0).toString(16);
            if (flags.includes('#') && body !== '0') sign = '0x';
            break;
          case 'X':
            body = (Math.trunc(Number(v) || 0) >>> 0).toString(16).toUpperCase();
            if (flags.includes('#') && body !== '0') sign = '0X';
            break;
          case 'f': {
            const num = Number(v) || 0;
            if (num < 0) sign = '-';
            else if (plusSign) sign = '+';
            else if (spaceSign) sign = ' ';
            body = Math.abs(num).toFixed(prec >= 0 ? prec : 6);
            break;
          }
          case 'e':
          case 'E': {
            const num = Number(v) || 0;
            if (num < 0) sign = '-';
            else if (plusSign) sign = '+';
            body = Math.abs(num).toExponential(prec >= 0 ? prec : 6);
            if (spec === 'E') body = body.toUpperCase();
            break;
          }
          case 'g':
          case 'G': {
            const num = Number(v) || 0;
            if (num < 0) sign = '-';
            else if (plusSign) sign = '+';
            const p = prec >= 0 ? Math.max(1, prec) : 6;
            body = Math.abs(num).toPrecision(p).replace(/\.?0+($|e)/i, '$1');
            if (spec === 'G') body = body.toUpperCase();
            break;
          }
          case 'c':
            body = String.fromCharCode((Math.trunc(Number(v) || 0)) & 0xff);
            break;
          case 's': {
            const str = typeof v === 'number' ? (v ? mem.readCString(v) : '(null)') : String(v);
            body = prec >= 0 ? str.slice(0, prec) : str;
            break;
          }
          case 'p': {
            const ptr = Math.trunc(Number(v) || 0) >>> 0;
            body = ptr === 0 ? '(nil)' : '0x' + ptr.toString(16);
            break;
          }
          case 'n':
            if (v) mem.writeScalar(v, T_INT, 0);
            return '';
        }

        const totalLen = sign.length + body.length;
        if (absWidth > totalLen) {
          const padCount = absWidth - totalLen;
          if (leftAlign) return sign + body + ' '.repeat(padCount);
          if (zeroPad && !['s', 'c', 'p'].includes(spec)) return sign + '0'.repeat(padCount) + body;
          return ' '.repeat(padCount) + sign + body;
        }
        return sign + body;
      });
    }

    function readStreamChar(stream) {
      if (stream.kind === 'stdin') {
        if (stdinPos >= stdinBuffer.length) {
          if (needInputThrows) {
            throw { type: 'need_input', partialOutput: outputChunks.join(''), stderr: stderrChunks.join(''), warnings };
          }
          return -1;
        }
        return stdinBuffer.charCodeAt(stdinPos++);
      }
      if (stream.kind === 'file') {
        if (stream.pos >= stream.data.length) { stream.eof = true; return -1; }
        return stream.data.charCodeAt(stream.pos++);
      }
      if (stream.kind === 'str') {
        if (stream.pos >= stream.data.length) return -1;
        return stream.data.charCodeAt(stream.pos++);
      }
      return -1;
    }

    function peekStreamChar(stream) {
      if (stream.kind === 'stdin') {
        if (stdinPos >= stdinBuffer.length) {
          if (needInputThrows) {
            throw { type: 'need_input', partialOutput: outputChunks.join(''), stderr: stderrChunks.join(''), warnings };
          }
          return -1;
        }
        return stdinBuffer.charCodeAt(stdinPos);
      }
      if (stream.kind === 'file' || stream.kind === 'str') {
        if (stream.pos >= stream.data.length) return -1;
        return stream.data.charCodeAt(stream.pos);
      }
      return -1;
    }

    function runScanfOnStream(stream, fmt, destAddrs) {
      let matched = 0;
      let argIdx = 0;
      let i = 0;

      function skipWs() {
        while (true) {
          const ch = peekStreamChar(stream);
          if (ch === -1) return false;
          if (ch === 32 || ch === 9 || ch === 10 || ch === 13 || ch === 11 || ch === 12) {
            readStreamChar(stream);
          } else {
            return true;
          }
        }
      }

      function readToken(maxWidth = Infinity) {
        if (!skipWs()) return null;
        let tok = '';
        while (tok.length < maxWidth) {
          const ch = peekStreamChar(stream);
          if (ch === -1 || ch === 32 || ch === 9 || ch === 10 || ch === 13) break;
          tok += String.fromCharCode(readStreamChar(stream));
        }
        return tok || null;
      }

      while (i < fmt.length) {
        const ch = fmt[i];
        if (/\s/.test(ch)) {
          while (i < fmt.length && /\s/.test(fmt[i])) i++;
          skipWs();
          continue;
        }
        if (ch !== '%') {
          const next = peekStreamChar(stream);
          if (next === -1) break;
          if (next === ch.charCodeAt(0)) { readStreamChar(stream); i++; continue; }
          break;
        }
        i++; // skip %
        if (fmt[i] === '%') {
          const next = peekStreamChar(stream);
          if (next === 37) { readStreamChar(stream); i++; continue; }
          break;
        }
        let suppress = false;
        if (fmt[i] === '*') { suppress = true; i++; }
        let widthStr = '';
        while (i < fmt.length && /\d/.test(fmt[i])) widthStr += fmt[i++];
        const maxW = widthStr ? parseInt(widthStr, 10) : Infinity;
        let lenMod = '';
        if (fmt.startsWith('ll', i) || fmt.startsWith('hh', i)) { lenMod = fmt.slice(i, i + 2); i += 2; }
        else if ('hlzt'.includes(fmt[i] || '')) { lenMod = fmt[i++]; }

        let spec = fmt[i++];
        if (!spec) break;
        if (spec === '[') {
          let negate = false;
          if (fmt[i] === '^') { negate = true; i++; }
          let setChars = '';
          if (fmt[i] === ']') { setChars += ']'; i++; }
          while (i < fmt.length && fmt[i] !== ']') setChars += fmt[i++];
          if (fmt[i] === ']') i++;
          let out = '';
          while (out.length < maxW) {
            const c = peekStreamChar(stream);
            if (c === -1) break;
            const s = String.fromCharCode(c);
            const inSet = setChars.includes(s);
            if ((negate && inSet) || (!negate && !inSet)) break;
            out += String.fromCharCode(readStreamChar(stream));
          }
          if (!out.length) break;
          if (!suppress) {
            const addr = destAddrs[argIdx++];
            if (addr) mem.writeCString(addr, out);
            matched++;
          }
          continue;
        }

        if (spec === 'c') {
          const count = Number.isFinite(maxW) ? maxW : 1;
          let chars = '';
          for (let k = 0; k < count; k++) {
            const c = readStreamChar(stream);
            if (c === -1) break;
            chars += String.fromCharCode(c);
          }
          if (!chars.length) break;
          if (!suppress) {
            const addr = destAddrs[argIdx++];
            if (addr) {
              for (let k = 0; k < chars.length; k++) mem.writeByte(addr + k, chars.charCodeAt(k));
            }
            matched++;
          }
          continue;
        }

        if (spec === 's') {
          const tok = readToken(maxW);
          if (tok === null) break;
          if (!suppress) {
            const addr = destAddrs[argIdx++];
            if (addr) mem.writeCString(addr, tok);
            matched++;
          }
          continue;
        }

        if ('diuoxXfegEG'.includes(spec)) {
          const tok = readToken(maxW);
          if (tok === null) break;
          let val;
          if ('fegEG'.includes(spec)) {
            val = parseFloat(tok);
            if (Number.isNaN(val)) break;
            if (!suppress) {
              const addr = destAddrs[argIdx++];
              if (addr) mem.writeScalar(addr, lenMod === 'l' ? T_DOUBLE : T_FLOAT, val);
              matched++;
            }
          } else {
            const radix = spec === 'x' || spec === 'X' ? 16 : spec === 'o' ? 8 : spec === 'i' ? 0 : 10;
            val = radix === 0 ? parseInt(tok) : parseInt(tok, radix);
            if (Number.isNaN(val)) break;
            if (!suppress) {
              const addr = destAddrs[argIdx++];
              const dstType = lenMod === 'll' ? T_LLONG : lenMod === 'h' ? T_SHORT : spec === 'u' ? T_UINT : T_INT;
              if (addr) mem.writeScalar(addr, dstType, val);
              matched++;
            }
          }
          continue;
        }
      }
      if (matched === 0 && peekStreamChar(stream) === -1) return -1;
      return matched;
    }

    // ── Builtin Standard Library ───────────────────────────────────────────
    const BUILTIN_NAMES = new Set([
      'printf', 'fprintf', 'sprintf', 'snprintf', 'puts', 'fputs', 'putchar', 'fputc',
      'scanf', 'fscanf', 'sscanf', 'getchar', 'fgetc', 'gets', 'fgets',
      'fopen', 'fclose', 'feof', 'fread', 'fwrite', 'rewind', 'fseek', 'ftell', 'fflush', 'remove',
      'malloc', 'calloc', 'realloc', 'free', 'atoi', 'atol', 'atof', 'strtol', 'strtod',
      'abs', 'labs', 'rand', 'srand', 'exit', 'qsort',
      'strlen', 'strcpy', 'strncpy', 'strcat', 'strncat', 'strcmp', 'strncmp',
      'strchr', 'strrchr', 'strstr', 'strtok', 'memset', 'memcpy', 'memmove', 'memcmp',
      'isalpha', 'isdigit', 'isalnum', 'isspace', 'isupper', 'islower', 'isxdigit', 'ispunct', 'isprint', 'toupper', 'tolower',
      'sqrt', 'cbrt', 'pow', 'fabs', 'floor', 'ceil', 'round', 'trunc', 'fmod', 'sin', 'cos', 'tan',
      'asin', 'acos', 'atan', 'atan2', 'exp', 'log', 'log10', 'log2', 'hypot',
      'time', 'clock'
    ]);

    let strtokPtr = 0;

    function resolveStream(handleVal) {
      if (handleVal === 0) return { kind: 'stdin' };
      const h = openHandles.get(handleVal);
      if (!h) throw new Error('Puntatore FILE* non valido o già chiuso');
      return h;
    }

    function flushFile(handle) {
      if (handle && handle.dirty && options.fs && typeof options.fs.writeFile === 'function') {
        options.fs.writeFile(handle.path, handle.data);
      }
    }

    function callBuiltin(name, args) {
      const val0 = args[0]?.val ?? 0;
      const val1 = args[1]?.val ?? 0;
      const val2 = args[2]?.val ?? 0;
      switch (name) {
        case 'printf': {
          const fmt = mem.readCString(val0);
          const s = formatPrintf(fmt, args.slice(1));
          outputChunks.push(s);
          return { val: s.length, type: T_INT };
        }
        case 'fprintf': {
          const fmt = mem.readCString(val1);
          const s = formatPrintf(fmt, args.slice(2));
          if (val0 === 1) outputChunks.push(s);
          else if (val0 === 2) stderrChunks.push(s);
          else {
            const h = resolveStream(val0);
            h.data = h.data.slice(0, h.pos) + s + h.data.slice(h.pos + s.length);
            h.pos += s.length;
            h.dirty = true;
            virtualFiles.set(h.path, h.data);
          }
          return { val: s.length, type: T_INT };
        }
        case 'sprintf': {
          const fmt = mem.readCString(val1);
          const s = formatPrintf(fmt, args.slice(2));
          mem.writeCString(val0, s);
          return { val: s.length, type: T_INT };
        }
        case 'snprintf': {
          const maxB = Math.max(0, Math.trunc(val1));
          const fmt = mem.readCString(val2);
          const s = formatPrintf(fmt, args.slice(3));
          mem.writeCString(val0, s, maxB);
          return { val: s.length, type: T_INT };
        }
        case 'puts': {
          const s = mem.readCString(val0) + '\n';
          outputChunks.push(s);
          return { val: 0, type: T_INT };
        }
        case 'fputs': {
          const s = mem.readCString(val0);
          if (val1 === 1) outputChunks.push(s);
          else if (val1 === 2) stderrChunks.push(s);
          else {
            const h = resolveStream(val1);
            h.data = h.data.slice(0, h.pos) + s + h.data.slice(h.pos + s.length);
            h.pos += s.length;
            h.dirty = true;
            virtualFiles.set(h.path, h.data);
          }
          return { val: 0, type: T_INT };
        }
        case 'putchar':
          outputChunks.push(String.fromCharCode(val0 & 0xff));
          return { val: val0 & 0xff, type: T_INT };
        case 'fputc': {
          const ch = String.fromCharCode(val0 & 0xff);
          if (val1 === 1) outputChunks.push(ch);
          else if (val1 === 2) stderrChunks.push(ch);
          else {
            const h = resolveStream(val1);
            h.data = h.data.slice(0, h.pos) + ch + h.data.slice(h.pos + 1);
            h.pos++;
            h.dirty = true;
            virtualFiles.set(h.path, h.data);
          }
          return { val: val0 & 0xff, type: T_INT };
        }
        case 'getchar':
          return { val: readStreamChar({ kind: 'stdin' }), type: T_INT };
        case 'fgetc':
          return { val: readStreamChar(resolveStream(val0)), type: T_INT };
        case 'gets': {
          const stream = { kind: 'stdin' };
          let line = '';
          while (true) {
            const c = readStreamChar(stream);
            if (c === -1) { if (!line.length) return { val: 0, type: makePtr(T_CHAR) }; break; }
            if (c === 10) break;
            line += String.fromCharCode(c);
          }
          mem.writeCString(val0, line);
          return { val: val0, type: makePtr(T_CHAR) };
        }
        case 'fgets': {
          const maxB = Math.max(0, Math.trunc(val1));
          const stream = resolveStream(val2);
          let line = '';
          while (line.length + 1 < maxB) {
            const c = readStreamChar(stream);
            if (c === -1) break;
            line += String.fromCharCode(c);
            if (c === 10) break;
          }
          if (!line.length) return { val: 0, type: makePtr(T_CHAR) };
          mem.writeCString(val0, line, maxB);
          return { val: val0, type: makePtr(T_CHAR) };
        }
        case 'scanf': {
          const fmt = mem.readCString(val0);
          const count = runScanfOnStream({ kind: 'stdin' }, fmt, args.slice(1).map(a => a.val));
          return { val: count, type: T_INT };
        }
        case 'fscanf': {
          const stream = resolveStream(val0);
          const fmt = mem.readCString(val1);
          const count = runScanfOnStream(stream, fmt, args.slice(2).map(a => a.val));
          return { val: count, type: T_INT };
        }
        case 'sscanf': {
          const strData = mem.readCString(val0);
          const fmt = mem.readCString(val1);
          const count = runScanfOnStream({ kind: 'str', data: strData, pos: 0 }, fmt, args.slice(2).map(a => a.val));
          return { val: count, type: T_INT };
        }
        case 'fopen': {
          const path = mem.readCString(val0).replace(/^\/mnt\//, '');
          const mode = mem.readCString(val1);
          let existing = virtualFiles.get(path);
          if (existing === undefined && options.fs && typeof options.fs.readFile === 'function') {
            const raw = options.fs.readFile(path);
            if (raw != null) existing = typeof raw === 'string' ? raw : decodeUtf8Bytes(raw);
          }
          if (mode.startsWith('r') && !mode.includes('+')) {
            if (existing === undefined) return { val: 0, type: makePtr(STDINT_TYPES.FILE) };
          }
          let data = existing || '';
          let pos = 0;
          if (mode.startsWith('w')) { data = ''; virtualFiles.set(path, data); }
          else if (mode.startsWith('a')) { pos = data.length; }
          const fd = nextFd++;
          const handle = { kind: 'file', path, mode, data, pos, eof: false, dirty: mode.startsWith('w') };
          openHandles.set(fd, handle);
          return { val: fd, type: makePtr(STDINT_TYPES.FILE) };
        }
        case 'fclose': {
          const h = openHandles.get(val0);
          if (!h) return { val: -1, type: T_INT };
          flushFile(h);
          openHandles.delete(val0);
          return { val: 0, type: T_INT };
        }
        case 'feof': {
          const h = openHandles.get(val0);
          return { val: h && (h.eof || h.pos >= h.data.length) ? 1 : 0, type: T_INT };
        }
        case 'rewind': {
          const h = openHandles.get(val0);
          if (h) { h.pos = 0; h.eof = false; }
          return { val: 0, type: T_VOID };
        }
        case 'fseek': {
          const h = openHandles.get(val0);
          if (!h) return { val: -1, type: T_INT };
          const off = Math.trunc(val1);
          const base = val2 === 2 ? h.data.length : val2 === 1 ? h.pos : 0;
          h.pos = Math.max(0, base + off);
          h.eof = false;
          return { val: 0, type: T_INT };
        }
        case 'ftell': {
          const h = openHandles.get(val0);
          return { val: h ? h.pos : -1, type: T_LONG };
        }
        case 'fread': {
          const sz = Math.max(0, Math.trunc(val1));
          const cnt = Math.max(0, Math.trunc(val2));
          const h = resolveStream(args[3]?.val ?? 0);
          const total = sz * cnt;
          let readB = 0;
          for (let i = 0; i < total; i++) {
            const c = readStreamChar(h);
            if (c === -1) break;
            mem.writeByte(val0 + i, c);
            readB++;
          }
          return { val: sz ? Math.trunc(readB / sz) : 0, type: T_UINT };
        }
        case 'fwrite': {
          const sz = Math.max(0, Math.trunc(val1));
          const cnt = Math.max(0, Math.trunc(val2));
          const streamVal = args[3]?.val ?? 0;
          const total = sz * cnt;
          let s = '';
          for (let i = 0; i < total; i++) s += String.fromCharCode(mem.readByte(val0 + i));
          if (streamVal === 1) outputChunks.push(s);
          else if (streamVal === 2) stderrChunks.push(s);
          else {
            const h = resolveStream(streamVal);
            h.data = h.data.slice(0, h.pos) + s + h.data.slice(h.pos + s.length);
            h.pos += s.length;
            h.dirty = true;
            virtualFiles.set(h.path, h.data);
          }
          return { val: cnt, type: T_UINT };
        }
        case 'fflush': {
          if (val0 >= 3) flushFile(openHandles.get(val0));
          return { val: 0, type: T_INT };
        }
        case 'remove': {
          const path = mem.readCString(val0).replace(/^\/mnt\//, '');
          virtualFiles.delete(path);
          if (options.fs && typeof options.fs.deleteFile === 'function') options.fs.deleteFile(path);
          return { val: 0, type: T_INT };
        }
        case 'malloc':
          return { val: mem.alloc(Math.max(1, Math.trunc(val0)), 'heap'), type: makePtr(T_VOID) };
        case 'calloc': {
          const total = Math.max(1, Math.trunc(val0) * Math.trunc(val1));
          return { val: mem.alloc(total, 'heap'), type: makePtr(T_VOID) };
        }
        case 'realloc':
          return { val: mem.realloc(val0, Math.max(1, Math.trunc(val1))), type: makePtr(T_VOID) };
        case 'free':
          mem.free(val0);
          return { val: 0, type: T_VOID };
        case 'atoi': case 'atol':
          return { val: parseInt(mem.readCString(val0), 10) || 0, type: T_INT };
        case 'atof':
          return { val: parseFloat(mem.readCString(val0)) || 0, type: T_DOUBLE };
        case 'strtol': {
          const str = mem.readCString(val0);
          const base = Math.trunc(val2) || 0;
          const m = str.match(/^\s*([+-]?(?:0x[0-9a-fA-F]+|0[0-7]*|\d+))/);
          const parsed = m ? (base === 0 ? parseInt(m[1]) : parseInt(m[1], base)) : 0;
          if (val1) mem.writeScalar(val1, makePtr(T_CHAR), val0 + (m ? m[0].length : 0));
          return { val: Number.isNaN(parsed) ? 0 : parsed, type: T_LONG };
        }
        case 'strtod': {
          const str = mem.readCString(val0);
          const m = str.match(/^\s*[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
          const parsed = m ? parseFloat(m[0]) : 0;
          if (val1) mem.writeScalar(val1, makePtr(T_CHAR), val0 + (m ? m[0].length : 0));
          return { val: Number.isNaN(parsed) ? 0 : parsed, type: T_DOUBLE };
        }
        case 'abs': case 'labs':
          return { val: Math.abs(Math.trunc(val0)), type: T_INT };
        case 'rand':
          return { val: Math.trunc(rng() * 32768) & 0x7fff, type: T_INT };
        case 'srand':
          return { val: 0, type: T_VOID };
        case 'exit':
          throw { type: 'exit', code: Math.trunc(val0) };
        case 'qsort': {
          const base = val0;
          const count = Math.max(0, Math.trunc(val1));
          const size = Math.max(1, Math.trunc(val2));
          const cmpAddr = args[3]?.val ?? 0;
          const cmpName = mem.fnTable.get(cmpAddr);
          if (!cmpName || !compiled.functions[cmpName] || count <= 1) return { val: 0, type: T_VOID };
          const indices = Array.from({ length: count }, (_, idx) => idx);
          const tmpA = mem.alloc(size, 'stack');
          const tmpB = mem.alloc(size, 'stack');
          // Selection/insertion sort using C comparator on copied element addresses
          for (let i = 0; i < count; i++) {
            for (let j = i + 1; j < count; j++) {
              mem.copyBytes(tmpA, base + i * size, size);
              mem.copyBytes(tmpB, base + j * size, size);
              const cmpRes = invokeUserFunc(cmpName, [{ val: tmpA, type: makePtr(T_VOID) }, { val: tmpB, type: makePtr(T_VOID) }]);
              if (cmpRes.val > 0) {
                mem.copyBytes(tmpA, base + i * size, size);
                mem.copyBytes(base + i * size, base + j * size, size);
                mem.copyBytes(base + j * size, tmpA, size);
              }
            }
          }
          void indices;
          return { val: 0, type: T_VOID };
        }
        case 'strlen':
          return { val: mem.readCString(val0).length, type: T_UINT };
        case 'strcpy':
          mem.writeCString(val0, mem.readCString(val1));
          return { val: val0, type: makePtr(T_CHAR) };
        case 'strncpy': {
          const n = Math.max(0, Math.trunc(val2));
          const src = encodeUtf8Bytes(mem.readCString(val1));
          for (let i = 0; i < n; i++) mem.writeByte(val0 + i, i < src.length ? src[i] : 0);
          return { val: val0, type: makePtr(T_CHAR) };
        }
        case 'strcat': {
          const s1 = mem.readCString(val0);
          const s2 = mem.readCString(val1);
          mem.writeCString(val0, s1 + s2);
          return { val: val0, type: makePtr(T_CHAR) };
        }
        case 'strncat': {
          const s1 = mem.readCString(val0);
          const s2 = mem.readCString(val1).slice(0, Math.max(0, Math.trunc(val2)));
          mem.writeCString(val0, s1 + s2);
          return { val: val0, type: makePtr(T_CHAR) };
        }
        case 'strcmp': {
          const a = mem.readCString(val0);
          const b = mem.readCString(val1);
          return { val: a < b ? -1 : a > b ? 1 : 0, type: T_INT };
        }
        case 'strncmp': {
          const n = Math.max(0, Math.trunc(val2));
          const a = mem.readCString(val0).slice(0, n);
          const b = mem.readCString(val1).slice(0, n);
          return { val: a < b ? -1 : a > b ? 1 : 0, type: T_INT };
        }
        case 'strchr': {
          const target = val1 & 0xff;
          for (let i = 0; ; i++) {
            const b = mem.readByte(val0 + i);
            if (b === target) return { val: val0 + i, type: makePtr(T_CHAR) };
            if (b === 0) break;
          }
          return { val: 0, type: makePtr(T_CHAR) };
        }
        case 'strrchr': {
          const target = val1 & 0xff;
          let last = 0;
          for (let i = 0; ; i++) {
            const b = mem.readByte(val0 + i);
            if (b === target) last = val0 + i;
            if (b === 0) break;
          }
          return { val: last, type: makePtr(T_CHAR) };
        }
        case 'strstr': {
          const hay = mem.readCString(val0);
          const needle = mem.readCString(val1);
          const idx = hay.indexOf(needle);
          return { val: idx >= 0 ? val0 + encodeUtf8Bytes(hay.slice(0, idx)).length : 0, type: makePtr(T_CHAR) };
        }
        case 'strtok': {
          const delim = mem.readCString(val1);
          let ptr = val0 || strtokPtr;
          if (!ptr) return { val: 0, type: makePtr(T_CHAR) };
          while (true) {
            const b = mem.readByte(ptr);
            if (b === 0) { strtokPtr = 0; return { val: 0, type: makePtr(T_CHAR) }; }
            if (!delim.includes(String.fromCharCode(b))) break;
            ptr++;
          }
          const start = ptr;
          while (true) {
            const b = mem.readByte(ptr);
            if (b === 0) { strtokPtr = 0; break; }
            if (delim.includes(String.fromCharCode(b))) {
              mem.writeByte(ptr, 0);
              strtokPtr = ptr + 1;
              break;
            }
            ptr++;
          }
          return { val: start, type: makePtr(T_CHAR) };
        }
        case 'memset': {
          const c = val1 & 0xff;
          const n = Math.max(0, Math.trunc(val2));
          for (let i = 0; i < n; i++) mem.writeByte(val0 + i, c);
          return { val: val0, type: makePtr(T_VOID) };
        }
        case 'memcpy':
        case 'memmove':
          mem.copyBytes(val0, val1, Math.max(0, Math.trunc(val2)));
          return { val: val0, type: makePtr(T_VOID) };
        case 'memcmp': {
          const n = Math.max(0, Math.trunc(val2));
          for (let i = 0; i < n; i++) {
            const d = mem.readByte(val0 + i) - mem.readByte(val1 + i);
            if (d !== 0) return { val: d, type: T_INT };
          }
          return { val: 0, type: T_INT };
        }
        case 'isalpha': return { val: /^[A-Za-z]$/.test(String.fromCharCode(val0 & 0xff)) ? 1 : 0, type: T_INT };
        case 'isdigit': return { val: /^[0-9]$/.test(String.fromCharCode(val0 & 0xff)) ? 1 : 0, type: T_INT };
        case 'isalnum': return { val: /^[A-Za-z0-9]$/.test(String.fromCharCode(val0 & 0xff)) ? 1 : 0, type: T_INT };
        case 'isspace': return { val: /^\s$/.test(String.fromCharCode(val0 & 0xff)) ? 1 : 0, type: T_INT };
        case 'isupper': return { val: /^[A-Z]$/.test(String.fromCharCode(val0 & 0xff)) ? 1 : 0, type: T_INT };
        case 'islower': return { val: /^[a-z]$/.test(String.fromCharCode(val0 & 0xff)) ? 1 : 0, type: T_INT };
        case 'isxdigit': return { val: /^[0-9A-Fa-f]$/.test(String.fromCharCode(val0 & 0xff)) ? 1 : 0, type: T_INT };
        case 'ispunct': return { val: /^[!-~]$/.test(String.fromCharCode(val0 & 0xff)) && !/^[A-Za-z0-9]$/.test(String.fromCharCode(val0 & 0xff)) ? 1 : 0, type: T_INT };
        case 'isprint': return { val: (val0 & 0xff) >= 32 && (val0 & 0xff) <= 126 ? 1 : 0, type: T_INT };
        case 'toupper': return { val: String.fromCharCode(val0 & 0xff).toUpperCase().charCodeAt(0), type: T_INT };
        case 'tolower': return { val: String.fromCharCode(val0 & 0xff).toLowerCase().charCodeAt(0), type: T_INT };
        case 'sqrt': return { val: Math.sqrt(val0), type: T_DOUBLE };
        case 'cbrt': return { val: Math.cbrt(val0), type: T_DOUBLE };
        case 'pow': return { val: Math.pow(val0, val1), type: T_DOUBLE };
        case 'fabs': return { val: Math.abs(val0), type: T_DOUBLE };
        case 'floor': return { val: Math.floor(val0), type: T_DOUBLE };
        case 'ceil': return { val: Math.ceil(val0), type: T_DOUBLE };
        case 'round': return { val: Math.round(val0), type: T_DOUBLE };
        case 'trunc': return { val: Math.trunc(val0), type: T_DOUBLE };
        case 'fmod': return { val: val1 === 0 ? NaN : val0 % val1, type: T_DOUBLE };
        case 'sin': return { val: Math.sin(val0), type: T_DOUBLE };
        case 'cos': return { val: Math.cos(val0), type: T_DOUBLE };
        case 'tan': return { val: Math.tan(val0), type: T_DOUBLE };
        case 'asin': return { val: Math.asin(val0), type: T_DOUBLE };
        case 'acos': return { val: Math.acos(val0), type: T_DOUBLE };
        case 'atan': return { val: Math.atan(val0), type: T_DOUBLE };
        case 'atan2': return { val: Math.atan2(val0, val1), type: T_DOUBLE };
        case 'exp': return { val: Math.exp(val0), type: T_DOUBLE };
        case 'log': return { val: Math.log(val0), type: T_DOUBLE };
        case 'log10': return { val: Math.log10(val0), type: T_DOUBLE };
        case 'log2': return { val: Math.log2(val0), type: T_DOUBLE };
        case 'hypot': return { val: Math.hypot(val0, val1), type: T_DOUBLE };
        case 'time': {
          if (val0) mem.writeScalar(val0, T_LONG, baseTimeSec);
          return { val: baseTimeSec, type: T_LONG };
        }
        case 'clock': {
          const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
          return { val: Math.trunc((nowMs - startTimeMs) * 1000), type: T_LONG };
        }
        default:
          warnings.push('warning: chiamata a funzione non simulata: ' + name + '()');
          return { val: 0, type: T_INT };
      }
    }

    function evalCall(node, env) {
      const args = node.args.map(a => evalRValue(a, env));
      let fname = null;
      if (node.callee.kind === 'ident') {
        fname = node.callee.name;
      } else {
        const fnPtr = evalRValue(node.callee, env);
        fname = mem.fnTable.get(fnPtr.val) || null;
      }
      if (!fname) throw new Error('chiamata a puntatore a funzione NULL o non valido');
      if (Object.prototype.hasOwnProperty.call(compiled.functions, fname)) {
        return invokeUserFunc(fname, args);
      }
      if (BUILTIN_NAMES.has(fname)) {
        return callBuiltin(fname, args);
      }
      warnings.push('warning: chiamata a funzione non simulata: ' + fname + '()');
      return { val: 0, type: T_INT };
    }

    function invokeUserFunc(fname, argVals) {
      if (++callDepth > maxCallDepth) {
        throw new Error('Stack overflow: ricorsione troppo profonda in ' + fname + '()');
      }
      const fn = compiled.functions[fname];
      const fnEnv = { vars: Object.create(null), parent: globalEnv };
      const frameAllocs = [];
      try {
        fn.params.forEach((p, idx) => {
          const arg = argVals[idx] || { val: 0, type: p.type };
          const addr = mem.alloc(p.type.size || 4, 'stack');
          frameAllocs.push(addr);
          if (p.type.kind === 'struct' || p.type.kind === 'union') {
            if (arg.structAddr) mem.copyBytes(addr, arg.structAddr, p.type.size);
          } else {
            mem.writeScalar(addr, p.type, arg.val);
          }
          if (p.name) fnEnv.vars[p.name] = { addr, type: p.type };
        });

        const res = execBlockWithGoto(fn.body, fnEnv, fname);
        if (res && res.type === 'return') {
          if (fn.retType && (fn.retType.kind === 'struct' || fn.retType.kind === 'union') && res.structAddr) {
            const retCopy = mem.alloc(fn.retType.size, 'stack');
            mem.copyBytes(retCopy, res.structAddr, fn.retType.size);
            return { val: retCopy, type: fn.retType, structAddr: retCopy };
          }
          return { val: castValue(res.val, fn.retType), type: fn.retType };
        }
        return { val: 0, type: fn.retType || T_INT };
      } finally {
        callDepth--;
      }
    }

    function execBlockWithGoto(block, env, fnName) {
      let gotoTarget = null;
      while (true) {
        const res = execStmt(block, env, fnName, gotoTarget);
        if (res && res.type === 'goto') {
          gotoTarget = res.label;
          continue;
        }
        return res;
      }
    }

    function execStmt(stmt, env, fnName, seekLabel = null) {
      tick();
      if (!stmt) return null;

      if (seekLabel) {
        if (stmt.kind === 'label' && stmt.label === seekLabel) {
          return execStmt(stmt.stmt, env, fnName, null);
        }
        if (stmt.kind === 'block') {
          const blockEnv = { vars: Object.create(null), parent: env };
          for (let i = 0; i < stmt.stmts.length; i++) {
            const r = execStmt(stmt.stmts[i], blockEnv, fnName, seekLabel);
            if (r && r.type === 'goto' && r.label === seekLabel) {
              // Not found inside this child, keep seeking
              continue;
            }
            if (r && r.type !== 'not_found') {
              if (r.type === 'return' || r.type === 'break' || r.type === 'continue' || r.type === 'goto') return r;
              for (let j = i + 1; j < stmt.stmts.length; j++) {
                const nxt = execStmt(stmt.stmts[j], blockEnv, fnName, null);
                if (nxt) return nxt;
              }
              return null;
            }
          }
          return { type: 'not_found' };
        }
        if (stmt.kind === 'if') {
          let r = execStmt(stmt.thenBranch, env, fnName, seekLabel);
          if (r && r.type !== 'not_found') return r;
          if (stmt.elseBranch) {
            r = execStmt(stmt.elseBranch, env, fnName, seekLabel);
            if (r && r.type !== 'not_found') return r;
          }
          return { type: 'not_found' };
        }
        return { type: 'not_found' };
      }

      switch (stmt.kind) {
        case 'empty':
          return null;
        case 'label':
          return execStmt(stmt.stmt, env, fnName, null);
        case 'goto':
          return { type: 'goto', label: stmt.label };
        case 'break':
          return { type: 'break' };
        case 'continue':
          return { type: 'continue' };
        case 'return': {
          if (!stmt.expr) return { type: 'return', val: 0, structAddr: 0 };
          const r = evalRValue(stmt.expr, env);
          return { type: 'return', val: r.val, structAddr: r.structAddr || 0 };
        }
        case 'decl':
          for (const item of stmt.items) {
            const staticKey = item.isStatic ? (fnName + ':' + stmt.line + ':' + item.name) : null;
            allocLocal(env, item, null, staticKey);
          }
          return null;
        case 'expr':
          evalRValue(stmt.expr, env);
          return null;
        case 'block': {
          const blockEnv = { vars: Object.create(null), parent: env };
          for (const s of stmt.stmts) {
            const r = execStmt(s, blockEnv, fnName, null);
            if (r) return r;
          }
          return null;
        }
        case 'if': {
          const cond = evalRValue(stmt.cond, env);
          if (cond.val) return execStmt(stmt.thenBranch, env, fnName, null);
          if (stmt.elseBranch) return execStmt(stmt.elseBranch, env, fnName, null);
          return null;
        }
        case 'while': {
          while (evalRValue(stmt.cond, env).val) {
            tick();
            const r = execStmt(stmt.body, env, fnName, null);
            if (r) {
              if (r.type === 'break') break;
              if (r.type === 'return' || r.type === 'goto') return r;
            }
          }
          return null;
        }
        case 'do_while': {
          do {
            tick();
            const r = execStmt(stmt.body, env, fnName, null);
            if (r) {
              if (r.type === 'break') break;
              if (r.type === 'return' || r.type === 'goto') return r;
            }
          } while (evalRValue(stmt.cond, env).val);
          return null;
        }
        case 'for': {
          const forEnv = { vars: Object.create(null), parent: env };
          if (stmt.init) execStmt(stmt.init, forEnv, fnName, null);
          while (true) {
            tick();
            if (stmt.cond && !evalRValue(stmt.cond, forEnv).val) break;
            const r = execStmt(stmt.body, forEnv, fnName, null);
            if (r) {
              if (r.type === 'break') break;
              if (r.type === 'return' || r.type === 'goto') return r;
            }
            if (stmt.update) evalRValue(stmt.update, forEnv);
          }
          return null;
        }
        case 'switch': {
          const target = Math.trunc(evalRValue(stmt.expr, env).val);
          const bodyStmts = stmt.body.kind === 'block' ? stmt.body.stmts : [stmt.body];
          const switchEnv = { vars: Object.create(null), parent: env };
          let startIdx = -1;
          let defaultIdx = -1;
          for (let i = 0; i < bodyStmts.length; i++) {
            const s = bodyStmts[i];
            if (s.kind === 'case') {
              const cv = Math.trunc(evalRValue(s.valExpr, switchEnv).val);
              if (cv === target) { startIdx = i; break; }
            } else if (s.kind === 'default' && defaultIdx === -1) {
              defaultIdx = i;
            }
          }
          const idx0 = startIdx >= 0 ? startIdx : defaultIdx;
          if (idx0 < 0) return null;
          for (let i = idx0; i < bodyStmts.length; i++) {
            let s = bodyStmts[i];
            while (s && (s.kind === 'case' || s.kind === 'default')) s = s.stmt;
            if (!s || s.kind === 'empty') continue;
            const r = execStmt(s, switchEnv, fnName, null);
            if (r) {
              if (r.type === 'break') return null;
              if (r.type === 'return' || r.type === 'continue' || r.type === 'goto') return r;
            }
          }
          return null;
        }
      }
      return null;
    }

    // ── Execution Entry ────────────────────────────────────────────────────
    try {
      for (const g of compiled.globals) {
        if (!g.isExtern) allocLocal(globalEnv, g, null, null);
      }

      const mainFn = compiled.functions.main;
      const mainArgs = [];
      if (mainFn.params.length >= 1) {
        mainArgs.push({ val: argvList.length, type: T_INT });
      }
      if (mainFn.params.length >= 2) {
        const ptrs = argvList.map(arg => mem.allocStringLiteral(arg));
        const argvAddr = mem.alloc((ptrs.length + 1) * 4, 'stack');
        for (let i = 0; i < ptrs.length; i++) mem.writeScalar(argvAddr + i * 4, makePtr(T_CHAR), ptrs[i]);
        mem.writeScalar(argvAddr + ptrs.length * 4, makePtr(T_CHAR), 0);
        mainArgs.push({ val: argvAddr, type: makePtr(makePtr(T_CHAR)) });
      }

      const result = invokeUserFunc('main', mainArgs);
      for (const h of openHandles.values()) flushFile(h);
      const rawOut = outputChunks.join('');
      const rawErr = stderrChunks.join('');
      return {
        status: 'done',
        rawOutput: rawOut,
        output: rawOut.split('\n'),
        stderr: rawErr,
        exitCode: Math.trunc(result.val || 0),
        warnings
      };
    } catch (e) {
      if (e && e.type === 'need_input') {
        return {
          status: 'need_input',
          rawOutput: e.partialOutput,
          output: e.partialOutput.split('\n'),
          stderr: e.stderr || '',
          exitCode: 0,
          warnings: e.warnings || warnings
        };
      }
      if (e && e.type === 'exit') {
        for (const h of openHandles.values()) flushFile(h);
        const rawOut = outputChunks.join('');
        return {
          status: 'done',
          rawOutput: rawOut,
          output: rawOut.split('\n'),
          stderr: stderrChunks.join(''),
          exitCode: e.code,
          warnings
        };
      }
      const rawOut = outputChunks.join('');
      const errLine = 'Errore di runtime: ' + (e && e.message ? e.message : String(e));
      const fullErr = (stderrChunks.join('') ? stderrChunks.join('') + '\n' : '') + errLine;
      return {
        status: 'done',
        rawOutput: rawOut + (rawOut && !rawOut.endsWith('\n') ? '\n' : '') + errLine,
        output: [...rawOut.split('\n'), errLine],
        stderr: fullErr,
        exitCode: 1,
        warnings
      };
    }
  }

  // ── Simulated Unix kernel helpers (kept for backwards compatibility) ─────
  const unixUser = 'root';
  const unixHost = 'unix';
  const unixHome = '/root';

  function prompt(cwd = unixHome) {
    if (typeof cwd !== 'string' || !cwd.startsWith('/')) {
      throw new TypeError('Unix working directory must be an absolute path.');
    }
    const visiblePath = cwd === unixHome
      ? '~'
      : cwd.startsWith(unixHome + '/') ? '~' + cwd.slice(unixHome.length) : cwd;
    return `${unixUser}@${unixHost}:${visiblePath}#`;
  }

  function createKernel() {
    const directories = new Set([
      '/', '/bin', '/dev', '/etc', '/home', '/proc', '/root',
      '/tmp', '/usr', '/usr/bin', '/var', '/var/log'
    ]);
    const files = new Map([
      ['/etc/hostname', unixHost],
      ['/etc/os-release', 'NAME="FMOREA Unix"\nID=fmorea\nVERSION_ID="0.1-js"']
    ]);
    const fileTimes = new Map([...files.keys()].map(path => [path, Date.now()]));
    const directoryTimes = new Map([...directories].map(path => [path, Date.now()]));
    const processes = new Map([
      [1, { pid: 1, ppid: 0, uid: 0, command: '/sbin/init', args: [], cwd: '/', state: 'sleeping', exitCode: null }],
      [2, { pid: 2, ppid: 1, uid: 0, command: 'bash', args: [], cwd: unixHome, state: 'running', exitCode: null }]
    ]);
    let nextPid = 3;

    function processFor(pid) {
      const process = processes.get(pid);
      if (!process) {
        const error = new Error('No such process: ' + pid);
        error.code = 'ESRCH';
        throw error;
      }
      return process;
    }

    function resolvePath(path, cwd) {
      if (typeof path !== 'string' || !path) throw new TypeError('Path must be a non-empty string.');
      const expanded = path === '~' ? unixHome : path.startsWith('~/') ? unixHome + path.slice(1) : path;
      const absolute = expanded.startsWith('/') ? expanded : cwd + '/' + expanded;
      const segments = [];
      for (const segment of absolute.split('/')) {
        if (!segment || segment === '.') continue;
        if (segment === '..') segments.pop();
        else segments.push(segment);
      }
      return '/' + segments.join('/');
    }

    function fail(code, path, description) {
      const error = new Error(path + ': ' + description);
      error.code = code;
      throw error;
    }

    function parentPath(path) {
      const separator = path.lastIndexOf('/');
      return separator <= 0 ? '/' : path.slice(0, separator);
    }

    function baseName(path) {
      return path.slice(path.lastIndexOf('/') + 1);
    }

    function destinationPath(destination, sourcePath, cwd) {
      const absolute = resolvePath(destination, cwd);
      return directories.has(absolute)
        ? (absolute === '/' ? '' : absolute) + '/' + baseName(sourcePath)
        : absolute;
    }

    function copyFilePath(source, destination, pid = 2) {
      const process = processFor(pid);
      const sourcePath = resolvePath(source, process.cwd);
      if (!files.has(sourcePath)) fail(directories.has(sourcePath) ? 'EISDIR' : 'ENOENT', source, 'No such file');
      const target = destinationPath(destination, sourcePath, process.cwd);
      if (directories.has(target)) fail('EISDIR', destination, 'Is a directory');
      if (!directories.has(parentPath(target))) fail('ENOENT', destination, 'Parent directory does not exist');
      if (sourcePath === target) fail('EINVAL', source, 'Source and destination are the same file');
      files.set(target, files.get(sourcePath));
      fileTimes.set(target, Date.now());
      return target;
    }

    function copyPath(source, destination, recursive = false, pid = 2) {
      const process = processFor(pid);
      const sourcePath = resolvePath(source, process.cwd);
      if (files.has(sourcePath)) return copyFilePath(source, destination, pid);
      if (!directories.has(sourcePath)) fail('ENOENT', source, 'No such file or directory');
      if (!recursive) fail('EISDIR', source, 'Is a directory (use -r to copy it)');
      if (sourcePath === '/') fail('EINVAL', source, 'Cannot copy root directory');
      const target = destinationPath(destination, sourcePath, process.cwd);
      if (target === sourcePath || target.startsWith(sourcePath + '/')) fail('EINVAL', destination, 'Invalid destination');
      if (directories.has(target) || files.has(target)) fail('EEXIST', destination, 'File exists');
      if (!directories.has(parentPath(target))) fail('ENOENT', destination, 'Parent directory does not exist');

      const sourceDirectories = [...directories].filter(path => path === sourcePath || path.startsWith(sourcePath + '/'));
      const sourceFiles = [...files.entries()].filter(([path]) => path.startsWith(sourcePath + '/'));
      for (const path of sourceDirectories) {
        const copiedPath = target + path.slice(sourcePath.length);
        directories.add(copiedPath);
        directoryTimes.set(copiedPath, Date.now());
      }
      for (const [path, contents] of sourceFiles) {
        const copiedPath = target + path.slice(sourcePath.length);
        files.set(copiedPath, contents);
        fileTimes.set(copiedPath, Date.now());
      }
      return target;
    }

    function listDirectory(path, pid) {
      const process = processFor(pid);
      const directory = resolvePath(path, process.cwd);
      if (!directories.has(directory)) {
        fail(files.has(directory) ? 'ENOTDIR' : 'ENOENT', path, 'No such directory');
      }
      const children = new Set();
      for (const candidate of directories) {
        if (candidate !== directory && parentPath(candidate) === directory) {
          children.add(candidate.slice(candidate.lastIndexOf('/') + 1));
        }
      }
      for (const candidate of files.keys()) {
        if (parentPath(candidate) === directory) {
          children.add(candidate.slice(candidate.lastIndexOf('/') + 1));
        }
      }
      return [...children].sort();
    }

    function spawn(command, args = [], ppid = 2) {
      if (typeof command !== 'string' || !command) throw new TypeError('Process command must be a non-empty string.');
      if (!Array.isArray(args)) throw new TypeError('Process arguments must be an array.');
      const parent = processFor(ppid);
      const pid = nextPid++;
      processes.set(pid, {
        pid, ppid, uid: parent.uid, command, args: [...args], cwd: parent.cwd,
        state: 'running', exitCode: null
      });
      return pid;
    }

    function exit(pid, exitCode = 0) {
      const process = processFor(pid);
      if (process.state !== 'running') {
        const error = new Error('Process is not running: ' + pid);
        error.code = 'ESRCH';
        throw error;
      }
      process.state = 'exited';
      process.exitCode = Number.isInteger(exitCode) ? exitCode : 1;
    }

    function wait(pid, ppid = 2) {
      const process = processFor(pid);
      if (process.ppid !== ppid || process.state === 'running') {
        const error = new Error('Child process is not ready to be collected: ' + pid);
        error.code = process.ppid !== ppid ? 'ECHILD' : 'EAGAIN';
        throw error;
      }
      processes.delete(pid);
      return process.exitCode;
    }

    function processList() {
      return [...processes.values()].map(process => ({ ...process, args: [...process.args] }));
    }

    const syscalls = Object.freeze({
      getuid: (pid = 2) => processFor(pid).uid,
      getpid: () => 2,
      getcwd: (pid = 2) => processFor(pid).cwd,
      resolvePath: (path, pid = 2) => resolvePath(path, processFor(pid).cwd),
      chdir: (path, pid = 2) => {
        const process = processFor(pid);
        const directory = resolvePath(path, process.cwd);
        if (!directories.has(directory)) {
          fail(files.has(directory) ? 'ENOTDIR' : 'ENOENT', path, 'No such directory');
        }
        process.cwd = directory;
        return directory;
      },
      readdir: (path = '.', pid = 2) => listDirectory(path, pid),
      readFile: (path, pid = 2) => {
        const process = processFor(pid);
        const absolute = resolvePath(path, process.cwd);
        if (!files.has(absolute)) {
          fail(directories.has(absolute) ? 'EISDIR' : 'ENOENT', path, 'No such file');
        }
        return files.get(absolute);
      },
      writeFile: (path, contents, pid = 2) => {
        if (typeof contents !== 'string') throw new TypeError('File contents must be a string.');
        const process = processFor(pid);
        const absolute = resolvePath(path, process.cwd);
        if (directories.has(absolute)) fail('EISDIR', path, 'Is a directory');
        if (!directories.has(parentPath(absolute))) fail('ENOENT', path, 'Parent directory does not exist');
        files.set(absolute, contents);
        fileTimes.set(absolute, Date.now());
        return absolute;
      },
      touch: (path, pid = 2) => {
        const process = processFor(pid);
        const absolute = resolvePath(path, process.cwd);
        if (directories.has(absolute)) fail('EISDIR', path, 'Is a directory');
        if (!directories.has(parentPath(absolute))) fail('ENOENT', path, 'Parent directory does not exist');
        if (!files.has(absolute)) files.set(absolute, '');
        fileTimes.set(absolute, Date.now());
        return absolute;
      },
      stat: (path, pid = 2) => {
        const process = processFor(pid);
        const absolute = resolvePath(path, process.cwd);
        if (directories.has(absolute)) {
          return { path: absolute, type: 'directory', size: 0, modifiedAt: directoryTimes.get(absolute) };
        }
        if (files.has(absolute)) {
          return { path: absolute, type: 'file', size: files.get(absolute).length, modifiedAt: fileTimes.get(absolute) };
        }
        fail('ENOENT', path, 'No such file or directory');
      },
      mkdir: (path, pid = 2, recursive = false) => {
        const process = processFor(pid);
        const absolute = resolvePath(path, process.cwd);
        if (recursive) {
          let current = '/';
          for (const segment of absolute.split('/').filter(Boolean)) {
            current = current === '/' ? '/' + segment : current + '/' + segment;
            if (directories.has(current)) continue;
            if (files.has(current)) fail('EEXIST', path, 'A file blocks directory creation');
            directories.add(current);
            directoryTimes.set(current, Date.now());
          }
          return absolute;
        }
        if (directories.has(absolute) || files.has(absolute)) fail('EEXIST', path, 'File exists');
        if (!directories.has(parentPath(absolute))) fail('ENOENT', path, 'Parent directory does not exist');
        directories.add(absolute);
        directoryTimes.set(absolute, Date.now());
        return absolute;
      },
      unlink: (path, pid = 2) => {
        const process = processFor(pid);
        const absolute = resolvePath(path, process.cwd);
        if (directories.has(absolute)) fail('EISDIR', path, 'Is a directory');
        if (!files.delete(absolute)) fail('ENOENT', path, 'No such file');
        fileTimes.delete(absolute);
      },
      rmdir: (path, pid = 2) => {
        const process = processFor(pid);
        const absolute = resolvePath(path, process.cwd);
        if (!directories.has(absolute)) fail('ENOENT', path, 'No such directory');
        if (absolute === '/') fail('EBUSY', path, 'Cannot remove root directory');
        if ([...processes.values()].some(entry => entry.cwd === absolute)) fail('EBUSY', path, 'Directory is in use');
        if (listDirectory(absolute, pid).length) fail('ENOTEMPTY', path, 'Directory not empty');
        directories.delete(absolute);
        directoryTimes.delete(absolute);
      },
      remove: (path, recursive = false, pid = 2) => {
        const process = processFor(pid);
        const absolute = resolvePath(path, process.cwd);
        if (files.delete(absolute)) {
          fileTimes.delete(absolute);
          return;
        }
        if (!directories.has(absolute)) fail('ENOENT', path, 'No such file or directory');
        if (absolute === '/') fail('EBUSY', path, 'Cannot remove root directory');
        if ([...processes.values()].some(entry => entry.cwd === absolute)) fail('EBUSY', path, 'Directory is in use');
        if (!recursive) fail('EISDIR', path, 'Is a directory');
        const descendants = [...directories].filter(entry => entry.startsWith(absolute + '/'));
        const fileDescendants = [...files.keys()].filter(entry => entry.startsWith(absolute + '/'));
        for (const entry of fileDescendants) {
          files.delete(entry);
          fileTimes.delete(entry);
        }
        for (const entry of descendants) {
          directories.delete(entry);
          directoryTimes.delete(entry);
        }
        directories.delete(absolute);
        directoryTimes.delete(absolute);
      },
      copyFile: copyFilePath,
      copy: copyPath,
      move: (source, destination, pid = 2) => {
        const process = processFor(pid);
        const sourcePath = resolvePath(source, process.cwd);
        if (!files.has(sourcePath) && !directories.has(sourcePath)) fail('ENOENT', source, 'No such file or directory');
        let destinationPath = resolvePath(destination, process.cwd);
        if (destinationPath === sourcePath) return sourcePath;
        if (directories.has(destinationPath)) destinationPath = (destinationPath === '/' ? '' : destinationPath) + '/' + baseName(sourcePath);
        if (destinationPath === sourcePath || destinationPath.startsWith(sourcePath + '/')) {
          fail('EINVAL', destination, 'Invalid destination');
        }
        if (!directories.has(parentPath(destinationPath))) fail('ENOENT', destination, 'Parent directory does not exist');

        if (files.has(sourcePath)) {
          if (directories.has(destinationPath)) fail('EISDIR', destination, 'Is a directory');
          files.set(destinationPath, files.get(sourcePath));
          fileTimes.set(destinationPath, Date.now());
          files.delete(sourcePath);
          fileTimes.delete(sourcePath);
          return destinationPath;
        }

        if (files.has(destinationPath) || directories.has(destinationPath)) fail('EEXIST', destination, 'File exists');
        const movedDirectories = [...directories].filter(path => path === sourcePath || path.startsWith(sourcePath + '/'));
        const movedFiles = [...files.entries()].filter(([path]) => path.startsWith(sourcePath + '/'));
        for (const path of movedDirectories) {
          directories.delete(path);
          directoryTimes.delete(path);
        }
        for (const [path] of movedFiles) {
          files.delete(path);
          fileTimes.delete(path);
        }
        for (const path of movedDirectories) {
          const movedPath = destinationPath + path.slice(sourcePath.length);
          directories.add(movedPath);
          directoryTimes.set(movedPath, Date.now());
        }
        for (const [path, contents] of movedFiles) {
          const movedPath = destinationPath + path.slice(sourcePath.length);
          files.set(movedPath, contents);
          fileTimes.set(movedPath, Date.now());
        }
        for (const entry of processes.values()) {
          if (entry.cwd === sourcePath || entry.cwd.startsWith(sourcePath + '/')) {
            entry.cwd = destinationPath + entry.cwd.slice(sourcePath.length);
          }
        }
        return destinationPath;
      },
      spawn,
      exit,
      wait,
      processes: processList
    });

    return Object.freeze({
      user: unixUser,
      host: unixHost,
      home: unixHome,
      platform: 'Linux',
      release: '6.6.0-js',
      syscalls
    });
  }

  const unix = Object.freeze({
    user: unixUser,
    host: unixHost,
    home: unixHome,
    prompt,
    createKernel
  });

  global.FMOREAC = Object.freeze({ version: '1.0.0', check, compile, interpret, unix });
})(globalThis);
