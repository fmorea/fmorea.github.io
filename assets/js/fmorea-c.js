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

  global.FMOREAC = Object.freeze({ version: '0.3.0', check, unix });
})(globalThis);
