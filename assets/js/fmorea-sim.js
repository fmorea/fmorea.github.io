(function (global) {
  'use strict';

  const vec3 = Object.freeze({
    add: (a, b) => a.map((value, i) => value + b[i]),
    subtract: (a, b) => a.map((value, i) => value - b[i]),
    scale: (a, factor) => a.map(value => value * factor),
    dot: (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0),
    cross: (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ],
    length: a => Math.hypot(...a),
    normalize: a => {
      const length = Math.hypot(...a) || 1;
      return a.map(value => value / length);
    },
    mix: (a, b, amount) => a.map((value, i) => value + (b[i] - value) * amount)
  });

  function cameraBasis({ yaw = 0, pitch = 0, upAxis = 'z' } = {}) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    let right, down;
    if (upAxis === 'z') {
      right = [cy, sy, 0];
      down = [-sy * cp, cy * cp, -sp];
    } else if (upAxis === 'y') {
      right = [cy, 0, -sy];
      down = [sy * sp, cp, cy * sp];
    } else {
      throw new RangeError('upAxis must be "y" or "z".');
    }
    return { right, down, normal: vec3.cross(right, down) };
  }

  function tubeRings(points, radius, sides = 9) {
    if (!Array.isArray(points) || points.length < 2) throw new TypeError('A tube needs at least two points.');
    if (!Number.isFinite(radius) || radius <= 0) throw new RangeError('Tube radius must be positive.');
    if (!Number.isInteger(sides) || sides < 3) throw new RangeError('A tube needs at least three sides.');
    return points.map((point, i) => {
      const tangent = vec3.normalize(vec3.subtract(
        points[Math.min(i + 1, points.length - 1)],
        points[Math.max(0, i - 1)]
      ));
      const reference = Math.abs(tangent[2]) > .94 ? [1, 0, 0] : [0, 0, 1];
      const u = vec3.normalize(vec3.cross(tangent, reference));
      const v = vec3.cross(tangent, u);
      return Array.from({ length: sides }, (_, j) => {
        const angle = j * Math.PI * 2 / sides;
        return vec3.add(point, vec3.add(
          vec3.scale(u, radius * Math.cos(angle)),
          vec3.scale(v, radius * Math.sin(angle))
        ));
      });
    });
  }

  function latheRings(start, end, profile, sides = 16) {
    if (!Array.isArray(profile) || profile.length < 2) throw new TypeError('A lathe profile needs at least two points.');
    if (!Number.isInteger(sides) || sides < 3) throw new RangeError('A lathe needs at least three sides.');
    const axis = vec3.normalize(vec3.subtract(end, start));
    const reference = Math.abs(axis[2]) > .95 ? [1, 0, 0] : [0, 0, 1];
    const u = vec3.normalize(vec3.cross(axis, reference));
    const v = vec3.cross(axis, u);
    return profile.map(([along, radius]) => Array.from({ length: sides }, (_, j) => {
      const angle = j * Math.PI * 2 / sides;
      const center = vec3.add(start, vec3.scale(vec3.subtract(end, start), along));
      return vec3.add(center, vec3.add(
        vec3.scale(u, radius * Math.cos(angle)),
        vec3.scale(v, radius * Math.sin(angle))
      ));
    }));
  }

  function createPrimitiveBuilder({ triangle, quad, tubeCaps = false } = {}) {
    if (typeof triangle !== 'function' || typeof quad !== 'function') {
      throw new TypeError('Primitive builders need triangle and quad callbacks.');
    }
    if (typeof tubeCaps !== 'boolean') throw new TypeError('tubeCaps must be a boolean.');

    function box(x, y, z, width, height, depth, fill, reference = null, emissive = 0) {
      const a = [x, y, z], b = [x + width, y, z], c = [x + width, y + height, z], d = [x, y + height, z];
      const A = [x, y, z + depth], B = [x + width, y, z + depth];
      const C = [x + width, y + height, z + depth], D = [x, y + height, z + depth];
      quad(A, B, C, D, fill, reference, emissive);
      quad(b, a, d, c, fill, reference, emissive);
      quad(a, b, B, A, fill, reference, emissive);
      quad(b, c, C, B, fill, reference, emissive);
      quad(c, d, D, C, fill, reference, emissive);
      quad(d, a, A, D, fill, reference, emissive);
    }

    function lathe(start, end, profile, fill, reference = null, sides = 16, emissive = 0) {
      const rings = latheRings(start, end, profile, sides);
      for (let i = 0; i < rings.length - 1; i++) {
        for (let j = 0; j < sides; j++) {
          const next = (j + 1) % sides;
          quad(rings[i][j], rings[i][next], rings[i + 1][next], rings[i + 1][j], fill, reference, emissive);
        }
      }
      const axis = vec3.subtract(end, start);
      const startCenter = vec3.add(start, vec3.scale(axis, profile[0][0]));
      const endCenter = vec3.add(start, vec3.scale(axis, profile[profile.length - 1][0]));
      for (let j = 0; j < sides; j++) {
        const next = (j + 1) % sides;
        triangle(startCenter, rings[0][next], rings[0][j], fill, reference, emissive);
        triangle(endCenter, rings[rings.length - 1][j], rings[rings.length - 1][next], fill, reference, emissive);
      }
    }

    function tube(points, radius, fill, reference = null, sides = 9, emissive = 0) {
      const rings = tubeRings(points, radius, sides);
      for (let i = 0; i < rings.length - 1; i++) {
        for (let j = 0; j < sides; j++) {
          const next = (j + 1) % sides;
          quad(rings[i][j], rings[i][next], rings[i + 1][next], rings[i + 1][j], fill, reference, emissive);
        }
      }
      if (tubeCaps) {
        for (let j = 0; j < sides; j++) {
          const next = (j + 1) % sides;
          triangle(points[0], rings[0][next], rings[0][j], fill, reference, emissive);
          triangle(points[points.length - 1], rings[rings.length - 1][j], rings[rings.length - 1][next], fill, reference, emissive);
        }
      }
    }

    return Object.freeze({ box, lathe, tube });
  }

  function finiteNonNegative(value, name) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(name + ' must be a non-negative finite number.');
    return value;
  }

  function solveDC({ nodes, highNode, lowNode, voltage, components, fixedVoltages = new Map(), maxIterations = 450 }) {
    if (!Array.isArray(nodes) || !Array.isArray(components)) throw new TypeError('nodes and components must be arrays.');
    if (!(fixedVoltages instanceof Map)) throw new TypeError('fixedVoltages must be a Map.');
    if (!Number.isFinite(voltage)) throw new RangeError('Source voltage must be finite.');
    if (highNode === lowNode && voltage !== 0) throw new Error('The source terminals are shorted.');

    const fixed = new Map([[lowNode, 0], [highNode, voltage]]);
    for (const [node, fixedVoltage] of fixedVoltages) {
      if (!Number.isFinite(fixedVoltage)) throw new RangeError('Fixed node voltages must be finite.');
      if (fixed.has(node) && Math.abs(fixed.get(node) - fixedVoltage) > .001) {
        throw new Error('Conflicting fixed voltages for node: ' + node);
      }
      if (!fixed.has(node)) fixed.set(node, fixedVoltage);
    }
    const unknownNodes = [...new Set(nodes)].filter(node => !fixed.has(node));
    const index = new Map(unknownNodes.map((node, i) => [node, i]));
    const values = unknownNodes.map(() => 0);
    const voltageAt = node => fixed.get(node) ?? values[index.get(node)] ?? 0;
    let currents = new Map(), sourceCurrent = 0;

    function junction(currentVoltage, saturationCurrent, thermalVoltage) {
      const z = Math.min(currentVoltage / thermalVoltage, 32);
      const exponential = saturationCurrent * Math.exp(z);
      return [
        exponential - saturationCurrent + Math.max(0, currentVoltage - 32 * thermalVoltage) * exponential / thermalVoltage,
        exponential / thermalVoltage
      ];
    }

    for (let iteration = 0; iteration < maxIterations; iteration++) {
      const matrix = values.map((_, i) => values.map((_, j) => i === j ? 1e-12 : 0));
      const residual = values.map(value => value * 1e-12);
      currents = new Map();
      sourceCurrent = 0;

      function stamp(out, ret, positive, negative, current, conductance) {
        if (out === highNode) sourceCurrent += current;
        if (ret === highNode) sourceCurrent -= current;
        for (const [node, sign] of [[out, 1], [ret, -1]]) {
          if (!index.has(node)) continue;
          const row = index.get(node);
          residual[row] += sign * current;
          if (index.has(positive)) matrix[row][index.get(positive)] += sign * conductance;
          if (index.has(negative)) matrix[row][index.get(negative)] -= sign * conductance;
        }
      }

      for (const component of components) {
        if (component.type === 'resistor' || component.type === 'diode') {
          const { from, to } = component;
          const difference = voltageAt(from) - voltageAt(to);
          let current, conductance;
          if (component.type === 'resistor') {
            const resistance = finiteNonNegative(component.resistance, 'resistance');
            if (resistance === 0) throw new RangeError('resistance must be positive.');
            current = difference / resistance;
            conductance = 1 / resistance;
          } else {
            const saturationCurrent = finiteNonNegative(component.saturationCurrent, 'saturationCurrent');
            const thermalVoltage = finiteNonNegative(component.thermalVoltage, 'thermalVoltage');
            if (thermalVoltage === 0) throw new RangeError('thermalVoltage must be positive.');
            [current, conductance] = junction(difference, saturationCurrent, thermalVoltage);
          }
          stamp(from, to, from, to, current, conductance);
          if (component.id !== undefined) currents.set(component.id, current);
          continue;
        }

        if (component.type === 'npn') {
          const { emitter, base, collector } = component;
          const [emitterCurrent, emitterConductance] = junction(voltageAt(base) - voltageAt(emitter), 1e-14, .026);
          const [collectorCurrent, collectorConductance] = junction(voltageAt(base) - voltageAt(collector), 1e-14, .026);
          stamp(base, emitter, base, emitter, emitterCurrent, emitterConductance);
          stamp(collector, base, base, emitter, .99 * emitterCurrent, .99 * emitterConductance);
          stamp(base, collector, base, collector, collectorCurrent, collectorConductance);
          stamp(emitter, base, base, collector, .5 * collectorCurrent, .5 * collectorConductance);
          continue;
        }

        throw new TypeError('Unsupported DC component type: ' + component.type);
      }

      if (residual.every(current => Math.abs(current) < 1e-10)) {
        return {
          voltage: voltageAt,
          currents,
          sourceCurrent,
          iterations: iteration + 1
        };
      }

      for (let k = 0; k < values.length; k++) {
        let pivot = k;
        for (let row = k + 1; row < values.length; row++) {
          if (Math.abs(matrix[row][k]) > Math.abs(matrix[pivot][k])) pivot = row;
        }
        [matrix[k], matrix[pivot]] = [matrix[pivot], matrix[k]];
        [residual[k], residual[pivot]] = [residual[pivot], residual[k]];
        for (let row = k + 1; row < values.length; row++) {
          const factor = matrix[row][k] / matrix[k][k];
          for (let col = k; col < values.length; col++) matrix[row][col] -= factor * matrix[k][col];
          residual[row] -= factor * residual[k];
        }
      }
      for (let k = values.length - 1; k >= 0; k--) {
        for (let col = k + 1; col < values.length; col++) residual[k] -= matrix[k][col] * residual[col];
        residual[k] /= matrix[k][k];
      }
      const damping = Math.max(1, ...residual.map(value => Math.abs(value) / .09));
      values.forEach((_, i) => { values[i] -= residual[i] / damping; });
    }

    throw new Error('DC operating point did not converge.');
  }

  function opticalLinkBudget({
    launchPowerDbm,
    fiberSegments = [],
    connectorLossesDb = [],
    spliceLossesDb = [],
    splitterLossesDb = [],
    otherLossesDb = [],
    receiverSensitivityDbm = null
  }) {
    if (!Number.isFinite(launchPowerDbm)) throw new RangeError('launchPowerDbm must be finite.');
    const fiberLossDb = fiberSegments.reduce((sum, segment) => {
      const lengthKm = finiteNonNegative(segment.lengthKm, 'lengthKm');
      const attenuationDbPerKm = finiteNonNegative(segment.attenuationDbPerKm, 'attenuationDbPerKm');
      return sum + lengthKm * attenuationDbPerKm;
    }, 0);
    const sumLosses = values => values.reduce((sum, loss) => sum + finiteNonNegative(loss, 'lossDb'), 0);
    const passiveLossDb = [
      connectorLossesDb,
      spliceLossesDb,
      splitterLossesDb,
      otherLossesDb
    ].reduce((sum, losses) => sum + sumLosses(losses), 0);
    const totalLossDb = fiberLossDb + passiveLossDb;
    const receivedPowerDbm = launchPowerDbm - totalLossDb;
    if (receiverSensitivityDbm !== null && !Number.isFinite(receiverSensitivityDbm)) {
      throw new RangeError('receiverSensitivityDbm must be finite or null.');
    }
    return {
      launchPowerDbm,
      fiberLossDb,
      passiveLossDb,
      totalLossDb,
      receivedPowerDbm,
      marginDb: receiverSensitivityDbm === null ? null : receivedPowerDbm - receiverSensitivityDbm
    };
  }

  function createBreadboardRenderer(canvas, labelCanvas) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true });
    if (!gl) return null;

    const vertexSource = `
      attribute vec3 position;
      attribute vec3 vertexColor;
      uniform vec3 right;
      uniform vec3 down;
      uniform vec3 normal;
      uniform vec3 origin;
      uniform vec2 projectionScale;
      varying vec3 color;
      void main() {
        vec3 offset = position - origin;
        gl_Position = vec4(
          dot(offset, right) * projectionScale.x,
          -dot(offset, down) * projectionScale.y,
          -dot(offset, normal) / 3000.0,
          1.0
        );
        color = vertexColor;
      }`;
    const fragmentSource = `
      precision mediump float;
      varying vec3 color;
      void main() { gl_FragColor = vec4(color, 1.0); }`;

    function compileShader(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      return shader;
    }

    const program = gl.createProgram();
    gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const positionAttribute = gl.getAttribLocation(program, 'position');
    const colorAttribute = gl.getAttribLocation(program, 'vertexColor');
    gl.enableVertexAttribArray(positionAttribute);
    gl.vertexAttribPointer(positionAttribute, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(colorAttribute);
    gl.vertexAttribPointer(colorAttribute, 3, gl.FLOAT, false, 24, 12);
    const uniforms = Object.fromEntries(
      ['right', 'down', 'normal', 'origin', 'projectionScale'].map(name => [name, gl.getUniformLocation(program, name)])
    );
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.DITHER);

    const light = vec3.normalize([-.45, -.55, 1]);
    const labelContext = labelCanvas.getContext('2d');
    let vertexCount = 0, cachedSceneKey = '';

    function buildMesh(scene) {
      const vertices = [];
      const color = hex => {
        const value = Number.parseInt(hex.slice(1), 16);
        return [value >> 16 & 255, value >> 8 & 255, value & 255].map(channel => channel / 255);
      };
      function triangle(a, b, c, fill) {
        const normal = vec3.normalize(vec3.cross(vec3.subtract(b, a), vec3.subtract(c, a)));
        const shade = Math.min(1.16, .52 + .48 * Math.max(0, vec3.dot(normal, light)));
        const rgb = color(fill).map(channel => Math.min(1, channel * shade));
        for (const point of [a, b, c]) vertices.push(...point, ...rgb);
      }
      const quad = (a, b, c, d, fill) => {
        triangle(a, b, c, fill);
        triangle(a, c, d, fill);
      };
      const primitives = createPrimitiveBuilder({ triangle, quad });
      const box = primitives.box;
      function lathe(start, end, profile, fill, sides = 14) {
        primitives.lathe(start, end, profile, fill, null, sides);
      }
      function tube(points, radius, fill, sides = 9) {
        primitives.tube(points, radius, fill, null, sides);
      }
      const point = (hole, z) => [...scene.coords[hole], z];
      const metal = '#c6ced0';
      const top = 0;

      box(5, 4, -14, 1160, 426, 14, '#84908b');
      box(8, 7, 0, 1154, 420, .15, '#c7c9bd');
      box(11, 10, .15, 1148, 414, .15, '#f1efe4');
      const centerY = (scene.coords.e1[1] + scene.coords.f1[1]) / 2;
      box(18, centerY - 13, 1.9, 1128, 26, 1, '#cbd2ca');
      box(22, centerY - 9, 2.9, 1120, 18, .4, '#aeb8b0');

      for (const row of ['TV', 'TG', 'BV', 'BG']) {
        const y = scene.coords[row + '1'][1];
        const positive = row.endsWith('V');
        box(50, y + 13, .31, 1065, 3.2, .5, positive ? '#d34a45' : '#477eb7');
      }

      for (const hole of scene.holes) {
        const [x, y] = scene.coords[hole];
        box(x - 4.8, y - 4.8, top + 1.8, 9.6, 9.6, .7, '#c5c3b9');
        box(x - 3.45, y - 3.45, top + 2.5, 6.9, 6.9, .8, '#17212a');
        box(x - .95, y - 2.25, top + 3.05, 1.9, 4.5, .45, metal);
        box(x - 2.25, y - .95, top + 3.05, 4.5, 1.9, .45, '#aeb9bb');
      }

      for (const [x, y] of [[22, 21], [1148, 21], [22, 413], [1148, 413]]) {
        lathe([x, y, 1], [x, y, 3], [[0, 5], [1, 5]], '#8b9490', 16);
        lathe([x, y, 3.05], [x, y, 3.3], [[0, 2.7], [1, 2.7]], '#d2d3ca', 16);
      }

      for (const part of scene.parts.filter(item => item.t === 'wire')) {
        const [a, b] = part.p.map(hole => scene.coords[hole]);
        const [cx, cy] = scene.wireArc(a, b);
        const lift = Math.min(42, Math.max(20, Math.hypot(b[0] - a[0], b[1] - a[1]) * .16));
        const points = Array.from({ length: 25 }, (_, i) => {
          const t = i / 24, inverse = 1 - t;
          return [
            inverse * inverse * a[0] + 2 * inverse * t * cx + t * t * b[0],
            inverse * inverse * a[1] + 2 * inverse * t * cy + t * t * b[1],
            top + 8 + Math.sin(t * Math.PI) * lift
          ];
        });
        const wireColor = scene.resolveWireColor(part);
        tube(points, 4.2, '#25303a', 10);
        tube(points.map(([x, y, z]) => [x, y, z + 1]), 2.9, wireColor.stroke, 10);
        continue;
      }

      for (const part of scene.parts.filter(item => item.t !== 'wire')) {
        const points = part.p.map(hole => scene.coords[hole]);
        const [a, b] = points;
        const center = points.length === 3 ? points[1] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const delta = [b[0] - a[0], b[1] - a[1], 0];
        const axis = vec3.normalize(delta);
        const distance = Math.hypot(delta[0], delta[1]) || 1;
        const height = part.t === 'led' ? 30 : part.t === 'transistor' ? 24 : 16;
        const bodyLength = part.t === 'resistor' ? Math.min(distance * .56, 46) : Math.max(10, distance * .34);
        const half = bodyLength / 2;

        for (const [index, hole] of part.p.entries()) {
          const [x, y] = scene.coords[hole];
          const sign = index === 0 ? -1 : 1;
          const end = [center[0] + axis[0] * half * sign, center[1] + axis[1] * half * sign];
          tube([point(hole, top + 3.5), [x, y, 8], [end[0], end[1], height - 2]], 1.35, metal, 8);
        }

        if (part.t === 'resistor') {
          const start = [center[0] - axis[0] * half, center[1] - axis[1] * half, height];
          const end = [center[0] + axis[0] * half, center[1] + axis[1] * half, height];
          lathe(start, end, [[0, 4.5], [.08, 7.5], [.22, 7.5], [.38, 6.2], [.62, 6.2], [.78, 7.5], [.92, 7.5], [1, 4.5]], '#d6b17c');
          (part.bands || [1, 0, 2, 10]).forEach((band, index) => {
            const centerAlong = [.17, .37, .57, .81][index], halfWidth = .035;
            const bandStart = vec3.add(start, vec3.scale(vec3.subtract(end, start), centerAlong - halfWidth));
            const bandEnd = vec3.add(start, vec3.scale(vec3.subtract(end, start), centerAlong + halfWidth));
            const bandColor = band === 10 ? '#d5a928' : band === 11 ? '#bfc8d2' : scene.palette[band];
            lathe(bandStart, bandEnd, [[0, 7.65], [1, 7.65]], bandColor, 14);
          });
        } else if (part.t === 'diode') {
          const start = [center[0] - axis[0] * half, center[1] - axis[1] * half, height];
          const end = [center[0] + axis[0] * half, center[1] + axis[1] * half, height];
          lathe(start, end, [[0, 4.2], [.1, 6.4], [.9, 6.4], [1, 4.2]], '#ea580c', 16);
          const bandStart = vec3.add(start, vec3.scale(vec3.subtract(end, start), .70));
          const bandEnd = vec3.add(start, vec3.scale(vec3.subtract(end, start), .88));
          lathe(bandStart, bandEnd, [[0, 6.6], [1, 6.6]], '#0f172a', 16);
        } else if (part.t === 'led') {
          const current = Math.max(0, scene.currents?.get(part.id) || 0);
          const led = scene.ledColors[part.color] || scene.ledColors.red;
          lathe([center[0], center[1], 8], [center[0], center[1], 12], [[0, 7], [1, 7]], '#53606a', 18);
          lathe([center[0], center[1], 11], [center[0], center[1], 33], [[0, 7], [.12, 9], [.7, 9], [.92, 7], [1, 1]], current > .0001 ? led.on : led.off, 24);
          lathe([center[0], center[1], 31], [center[0], center[1], 32], [[0, 6.8], [1, 6.8]], led.core, 18);
        } else if (part.t === 'button') {
          box(center[0] - 13, center[1] - 11, 2, 26, 22, 12, '#303943');
          lathe([center[0], center[1], part.on ? 14 : 12], [center[0], center[1], part.on ? 19 : 17], [[0, 6.5], [1, 6.5]], part.on ? '#4ade80' : '#9ca3af', 18);
        } else if (part.t === 'transistor') {
          lathe([center[0], center[1], 7], [center[0], center[1], 29], [[0, 10], [.12, 12], [.78, 12], [1, 9]], '#202a31', 24);
          box(center[0] - 4.5, center[1] - 11, 24, 9, 2, 1, '#65717a');
        }
      }
      return new Float32Array(vertices);
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(1, Math.round(rect.width * pixelRatio));
      const height = Math.max(1, Math.round(rect.height * pixelRatio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      if (labelCanvas.width !== width || labelCanvas.height !== height) {
        labelCanvas.width = width;
        labelCanvas.height = height;
      }
      return { width, height, pixelRatio, cssWidth: rect.width, cssHeight: rect.height };
    }

    function renderLabels(scene, camera, view) {
      const { pixelRatio, cssWidth, cssHeight } = view;
      labelContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      labelContext.clearRect(0, 0, cssWidth, cssHeight);
      const project = position => {
        const offset = vec3.subtract(position, camera.origin);
        return [
          cssWidth / 2 + vec3.dot(offset, camera.basis.right) * camera.scale,
          cssHeight / 2 + vec3.dot(offset, camera.basis.down) * camera.scale
        ];
      };
      labelContext.textAlign = 'center';
      labelContext.textBaseline = 'middle';
      labelContext.font = '600 10px ui-monospace, monospace';
      labelContext.fillStyle = '#334155';
      for (const row of scene.rows.filter(value => value.length === 1)) {
        const y = scene.coords[row + '1'][1];
        for (const x of [22, 1148]) {
          const [sx, sy] = project([x, y, 1.5]);
          labelContext.fillText(row, sx, sy);
        }
      }
      for (let column = 1; column <= 30; column++) {
        if (column !== 1 && column % 5 !== 0) continue;
        for (const row of ['a', 'j']) {
          const [sx, sy] = project([...scene.coords[row + column], 1.5]);
          labelContext.fillText(String(column), sx, sy + (row === 'a' ? -9 : 9));
        }
      }
      labelContext.font = '700 11px ui-monospace, monospace';
      for (const [row, symbol] of [['TV', '+'], ['TG', '−'], ['BV', '+'], ['BG', '−']]) {
        const [sx, sy] = project([28, scene.coords[row + '1'][1], 1.5]);
        labelContext.fillText(symbol, sx, sy);
      }
      labelContext.font = '700 10px ui-monospace, monospace';
      for (const part of scene.parts.filter(item => item.t !== 'wire')) {
        const positions = part.p.map(hole => scene.coords[hole]);
        const center = positions.length === 3 ? positions[1] : [
          (positions[0][0] + positions[1][0]) / 2,
          (positions[0][1] + positions[1][1]) / 2
        ];
        const [sx, sy] = project([center[0], center[1], part.t === 'led' ? 35 : 18]);
        labelContext.fillText(part.id, sx, sy - 9);
      }
    }

    function render(scene, viewState) {
      const view = resize();
      const key = JSON.stringify([scene.parts, [...(scene.currents || new Map())]]);
      if (key !== cachedSceneKey) {
        const vertices = buildMesh(scene);
        vertexCount = vertices.length / 6;
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
        cachedSceneKey = key;
      }

      const basis = cameraBasis({ yaw: viewState.yaw, pitch: viewState.pitch, upAxis: 'z' });
      const target = viewState.target;
      const bounds = [];
      for (const x of [5, 1165]) for (const y of [4, 430]) for (const z of [-14, 40]) {
        const offset = vec3.subtract([x, y, z], target);
        bounds.push([vec3.dot(offset, basis.right), vec3.dot(offset, basis.down)]);
      }
      const minX = Math.min(...bounds.map(point => point[0]));
      const maxX = Math.max(...bounds.map(point => point[0]));
      const minY = Math.min(...bounds.map(point => point[1]));
      const maxY = Math.max(...bounds.map(point => point[1]));
      const scale = Math.min((view.cssWidth - 48) / (maxX - minX), (view.cssHeight - 48) / (maxY - minY))
        * viewState.zoom * (viewState.focused ? 2.6 : 1);
      const origin = viewState.focused ? target : vec3.add(
        target,
        vec3.add(vec3.scale(basis.right, (minX + maxX) / 2), vec3.scale(basis.down, (minY + maxY) / 2))
      );
      const camera = { basis, origin, scale };

      gl.viewport(0, 0, view.width, view.height);
      gl.clearColor(.91, .93, .95, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform3fv(uniforms.right, basis.right);
      gl.uniform3fv(uniforms.down, basis.down);
      gl.uniform3fv(uniforms.normal, basis.normal);
      gl.uniform3fv(uniforms.origin, origin);
      gl.uniform2f(uniforms.projectionScale, 2 * scale / view.cssWidth, 2 * scale / view.cssHeight);
      gl.drawArrays(gl.TRIANGLES, 0, vertexCount);
      renderLabels(scene, camera, view);
    }

    return Object.freeze({ render });
  }

  function createMultimeterApplet({ host, anchor, onMeasure, onClear }) {
    if (!host || typeof host.append !== 'function') throw new TypeError('A multimeter host element is required.');
    if (typeof onMeasure !== 'function' || typeof onClear !== 'function') {
      throw new TypeError('Multimeter actions must be functions.');
    }

    if (!document.getElementById('fm-dmm-styles')) {
      const style = document.createElement('style');
      style.id = 'fm-dmm-styles';
      style.textContent = `
        .fm-dmm{position:absolute;z-index:40;width:224px;max-width:calc(100% - 16px);box-sizing:border-box;padding:7px;background:#f2c94c;border:1px solid #8c6b16;border-radius:12px;box-shadow:0 8px 22px #0f172a45;color:#17202a;font:12px/1.35 system-ui,sans-serif;pointer-events:auto;user-select:none}
        .fm-dmm-head{display:flex;align-items:center;gap:6px;cursor:move;touch-action:none}
        .fm-dmm-brand{font-weight:850;letter-spacing:.04em}
        .fm-dmm-mode{margin-left:auto;padding:2px 6px;border-radius:4px;background:#17202a;color:#fff;font-size:10px;font-weight:800;letter-spacing:.05em}
        .fm-dmm-toggle{width:26px;min-width:26px;height:26px;padding:0!important;border-radius:6px!important;font-size:16px!important;line-height:1}
        .fm-dmm-body{display:grid;gap:6px;margin-top:6px}
        .fm-dmm-screen{display:flex;align-items:center;gap:6px;padding:5px 8px;background:#0b1714;border:3px solid #37443c;border-radius:6px;box-shadow:inset 0 1px 5px #0008}
        .fm-dmm-screen output{min-width:0;flex:1;color:#b8f4c7;font:700 25px/1.1 ui-monospace,Consolas,monospace;text-align:right;font-variant-numeric:tabular-nums}
        .fm-dmm-unit{color:#b8f4c7;font:700 15px ui-monospace,Consolas,monospace}
        .fm-dmm-leads{display:grid;grid-template-columns:1fr 1fr;gap:5px}
        .fm-dmm-lead{display:flex;align-items:center;gap:5px;min-width:0;padding:4px 5px;border:1px solid #aeb8c1;border-radius:5px;background:#fff;font-size:10px;font-weight:800}
        .fm-dmm-lead::before{content:'';width:8px;height:8px;flex:none;border-radius:50%;background:#cbd5e1}
        .fm-dmm-lead--red::before{background:#dc2626}
        .fm-dmm-lead--black::before{background:#1e293b}
        .fm-dmm-lead output{min-width:0;margin-left:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#475569;font:600 10px ui-monospace,Consolas,monospace}
        .fm-dmm-status{min-height:28px;color:#334155;font-size:11px}
        .fm-dmm-actions{display:flex;gap:5px}
        .fm-dmm button{min-height:30px;padding:3px 8px;border:1px solid #8c9aa8;border-radius:6px;background:#fff;color:#17202a;font:700 11px system-ui,sans-serif;cursor:pointer}
        .fm-dmm button:focus-visible{outline:3px solid #2563eb;outline-offset:1px}
        .fm-dmm .fm-dmm-measure{flex:1;background:#174ea6;border-color:#174ea6;color:#fff}
        .fm-dmm .fm-dmm-measure[aria-pressed=true]{background:#123a79}
        .fm-dmm--collapsed{width:auto;padding:5px 7px}
        .fm-dmm--collapsed .fm-dmm-body{display:none}
      `;
      document.head.append(style);
    }

    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';

    const make = (tag, className, text) => {
      const element = document.createElement(tag);
      element.className = className;
      if (text !== undefined) element.textContent = text;
      return element;
    };
    const applet = make('section', 'fm-dmm');
    applet.setAttribute('aria-label', 'Multimetro digitale, tensione continua');
    const header = make('div', 'fm-dmm-head');
    const brand = make('strong', 'fm-dmm-brand', 'FMOREA · DMM');
    const mode = make('span', 'fm-dmm-mode', 'V⎓ AUTO');
    const toggle = make('button', 'fm-dmm-toggle', '−');
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Riduci multimetro');
    toggle.setAttribute('aria-expanded', 'true');
    header.append(brand, mode, toggle);

    const body = make('div', 'fm-dmm-body');
    const screen = make('div', 'fm-dmm-screen');
    const display = make('output', '', '----');
    display.setAttribute('aria-label', 'Lettura in volt');
    display.setAttribute('aria-live', 'off');
    const unit = make('span', 'fm-dmm-unit', 'V');
    screen.append(display, unit);

    const leads = make('div', 'fm-dmm-leads');
    const redLead = make('div', 'fm-dmm-lead fm-dmm-lead--red', 'VΩ · A (+)');
    const redNode = make('output', '', '—');
    redLead.append(redNode);
    const blackLead = make('div', 'fm-dmm-lead fm-dmm-lead--black', 'COM · B (−)');
    const blackNode = make('output', '', '—');
    blackLead.append(blackNode);
    leads.append(redLead, blackLead);

    const status = make('div', 'fm-dmm-status', 'Premi Misura e scegli due nodi sul circuito.');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const actions = make('div', 'fm-dmm-actions');
    const measure = make('button', 'fm-dmm-measure', 'Misura');
    measure.type = 'button';
    measure.setAttribute('aria-pressed', 'false');
    const clear = make('button', '', 'Nuova misura');
    clear.type = 'button';
    actions.append(measure, clear);
    body.append(screen, leads, status, actions);
    applet.append(header, body);
    host.append(applet);

    let userPositioned = false, drag = null;
    function position() {
      const hostRect = host.getBoundingClientRect();
      if (!hostRect.width || !hostRect.height) return;
      const maxLeft = Math.max(8, host.clientWidth - applet.offsetWidth - 8);
      const maxTop = Math.max(8, host.clientHeight - applet.offsetHeight - 8);
      if (userPositioned) {
        const left = Number.parseFloat(applet.style.left) || 8;
        const top = Number.parseFloat(applet.style.top) || 8;
        applet.style.left = Math.max(8, Math.min(maxLeft, left)) + 'px';
        applet.style.top = Math.max(8, Math.min(maxTop, top)) + 'px';
        return;
      }
      const target = typeof anchor === 'function' ? anchor() : anchor;
      if (!target) return;
      const targetRect = target.getBoundingClientRect();
      if (!targetRect.width || !targetRect.height) return;
      const left = targetRect.right - hostRect.left - applet.offsetWidth - 10;
      const top = targetRect.top - hostRect.top + 10;
      applet.style.left = Math.max(8, Math.min(maxLeft, left)) + 'px';
      applet.style.top = Math.max(8, Math.min(maxTop, top)) + 'px';
    }

    header.addEventListener('pointerdown', event => {
      if (event.target.closest('button')) return;
      const hostRect = host.getBoundingClientRect();
      const appletRect = applet.getBoundingClientRect();
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: appletRect.left - hostRect.left, top: appletRect.top - hostRect.top };
      header.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    header.addEventListener('pointermove', event => {
      if (!drag || drag.id !== event.pointerId) return;
      userPositioned = true;
      applet.style.left = drag.left + event.clientX - drag.x + 'px';
      applet.style.top = drag.top + event.clientY - drag.y + 'px';
      position();
    });
    header.addEventListener('pointerup', event => {
      if (drag?.id === event.pointerId) drag = null;
    });
    header.addEventListener('pointercancel', () => { drag = null; });
    toggle.addEventListener('click', () => {
      const collapsed = applet.classList.toggle('fm-dmm--collapsed');
      toggle.textContent = collapsed ? '+' : '−';
      toggle.setAttribute('aria-label', collapsed ? 'Espandi multimetro' : 'Riduci multimetro');
      toggle.setAttribute('aria-expanded', String(!collapsed));
      requestAnimationFrame(position);
    });
    measure.addEventListener('click', onMeasure);
    clear.addEventListener('click', onClear);
    window.addEventListener('resize', position);
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(position) : null;
    observer?.observe(host);
    requestAnimationFrame(position);

    return Object.freeze({
      update({ probes = [], reading = null, active = false, error = '' } = {}) {
        const selected = Array.isArray(probes) ? probes.slice(0, 2) : [];
        redNode.textContent = selected[0] || '—';
        blackNode.textContent = selected[1] || '—';
        if (error && selected.length === 2) {
          display.textContent = 'ERR';
          status.textContent = error;
        } else if (Number.isFinite(reading)) {
          const value = Math.abs(reading).toLocaleString('it-IT', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
          display.textContent = (reading < 0 ? '−' : '+') + value;
          status.textContent = selected[0] + ' − ' + selected[1] + ' · misura DC in tempo reale.';
        } else {
          display.textContent = selected.length === 2 ? 'OL' : '----';
          status.textContent = selected.length === 1
            ? 'Puntale rosso su ' + selected[0] + ' · scegli ora il riferimento COM.'
            : selected.length === 2
              ? 'Misura non disponibile. ' + (error || 'Controlla collegamenti e alimentazione.')
              : active
                ? 'Puntale rosso (+): tocca un nodo del circuito.'
                : 'Premi Misura e scegli due nodi sul circuito.';
        }
        measure.setAttribute('aria-pressed', String(active));
        measure.textContent = active ? 'Puntali attivi' : 'Misura';
        position();
      },
      position,
      destroy() {
        observer?.disconnect();
        window.removeEventListener('resize', position);
        applet.remove();
      }
    });
  }

  global.FMOREASim = Object.freeze({
    version: '0.2.0',
    vec3,
    cameraBasis,
    mesh: Object.freeze({ tubeRings, latheRings, createPrimitiveBuilder }),
    electrical: Object.freeze({ solveDC }),
    optics: Object.freeze({ opticalLinkBudget }),
    rendering: Object.freeze({ createBreadboardRenderer }),
    ui: Object.freeze({ createMultimeterApplet })
  });
})(globalThis);
