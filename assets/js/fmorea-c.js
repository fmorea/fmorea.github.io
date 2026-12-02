(function (global) {
  'use strict';

  function stripCommentsFromLine(line) {
    let result = '';
    let inStr = false, inChar = false;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"' && !inChar) { inStr = !inStr; result += ' '; continue; }
      if (line[i] === "'" && !inStr) { inChar = !inChar; result += ' '; continue; }
      if (inStr || inChar) { result += ' '; continue; }
      if (line[i] === '/' && line[i + 1] === '/') break;
      result += line[i];
    }
    return result;
  }

  function check(source) {
    if (typeof source !== 'string') throw new TypeError('C source must be a string.');
    const errors = [];
    const lines = source.split('\n');

    const usesStdio = /\b(printf|scanf|puts|gets|fgets)\b/.test(source);
    const hasStdioH = /#include\s*[<"]stdio\.h[>"]/.test(source);
    if (usesStdio && !hasStdioH) errors.push({ ln: 1, msg: 'implicit declaration of function: stdio.h non incluso (aggiungi #include <stdio.h>)' });

    const usesString = /\b(strlen|strcpy|strcmp|strcat|strstr|strchr)\b/.test(source);
    const hasStringH = /#include\s*[<"]string\.h[>"]/.test(source);
    if (usesString && !hasStringH) errors.push({ ln: 1, msg: 'implicit declaration: aggiungi #include <string.h> per strlen/strcpy/strcmp' });

    const usesMath = /\b(sqrt|pow|fabs|floor|ceil|round|sin|cos|tan|log|exp)\b/.test(source);
    const hasMathH = /#include\s*[<"]math\.h[>"]/.test(source);
    if (usesMath && !hasMathH) errors.push({ ln: 1, msg: 'implicit declaration: aggiungi #include <math.h> e compila con -lm' });

    if (!/\bint\s+main\s*\(/.test(source)) errors.push({ ln: 1, msg: 'undefined reference to `main\': funzione main() mancante' });

    let depth = 0, firstOpen = -1;
    for (let i = 0; i < lines.length; i++) {
      const line = stripCommentsFromLine(lines[i]);
      for (const ch of line) {
        if (ch === '{') { if (depth === 0) firstOpen = i + 1; depth++; }
        if (ch === '}') {
          depth--;
          if (depth < 0) {
            errors.push({ ln: i + 1, msg: 'errore di sintassi: \'}\' inatteso (parentesi graffa di chiusura in eccesso)' });
            depth = 0;
          }
        }
      }
    }
    if (depth > 0) errors.push({ ln: firstOpen, msg: 'errore di sintassi: \'}\' mancante — le parentesi graffe non sono bilanciate' });

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith('//') || line.startsWith('#') || line.startsWith('*') || line.startsWith('/*') || line.endsWith('*/')) continue;
      if (line.endsWith('{') || line.endsWith('}') || line.endsWith(',') || line.endsWith(';') || line.endsWith('\\')) continue;
      if (/^(if|else|for|while|do|switch|case|default|struct|enum|typedef)\b/.test(line)) continue;
      if (/^(int|void|float|double|char|long|short|unsigned|signed)\s+\w+\s*\(/.test(line)) continue;
      if (/^(printf|scanf|return|strcpy|strcat|strlen|strcmp|puts|free|malloc)\s*\(/.test(line) ||
          /^\*?\w+(\[.*?\])?\s*(=|\+=|-=|\*=|\/=|%=|\+\+|--)/.test(line) ||
          /^(int|float|double|char|long)\s+\w+\s*=/.test(line)) {
        errors.push({ ln: i + 1, msg: 'errore di sintassi: \';\' mancante alla fine dell\'istruzione' });
      }
    }

    const mainBody = source.match(/int\s+main\s*\([^)]*\)\s*\{([\s\S]*)/);
    if (mainBody && !/\breturn\s+\d+\s*;/.test(mainBody[1]) && !/\breturn\s+\w+\s*;/.test(mainBody[1])) {
      errors.push({ ln: lines.length, msg: 'warning: controllo: main() dovrebbe terminare con return 0;' });
    }

    return errors;
  }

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

  const unix = Object.freeze({
    user: unixUser,
    host: unixHost,
    home: unixHome,
    prompt
  });

  global.FMOREAC = Object.freeze({ version: '0.2.0', check, unix });
})(globalThis);
