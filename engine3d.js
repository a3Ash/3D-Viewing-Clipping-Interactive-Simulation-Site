/* ==========================================================================
   Lightweight HiDPI 3D Vector & Geometry Canvas Engine (Zero Dependencies)
   Supports: orbit drag, scroll zoom, 3D vectors + arrowheads, translucent
   depth-sorted polygons, frustums, clipping planes, dashed lines, labels.
   ========================================================================== */

(function (global) {
  "use strict";

  const V3 = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    scale: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ],
    len: (a) => Math.hypot(a[0], a[1], a[2]),
    norm: (a) => {
      const l = Math.hypot(a[0], a[1], a[2]);
      return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, 0];
    },
    lerp: (a, b, t) => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t,
    ],
  };

  // 4x4 column-major / row-major math (row-major array of 4 rows for readability)
  const M4 = {
    identity: () => [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ],
    mul: (A, B) => {
      const R = M4.identity();
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          R[i][j] =
            A[i][0] * B[0][j] +
            A[i][1] * B[1][j] +
            A[i][2] * B[2][j] +
            A[i][3] * B[3][j];
        }
      }
      return R;
    },
    applyPoint: (M, p) => {
      const x = M[0][0] * p[0] + M[0][1] * p[1] + M[0][2] * p[2] + M[0][3];
      const y = M[1][0] * p[0] + M[1][1] * p[1] + M[1][2] * p[2] + M[1][3];
      const z = M[2][0] * p[0] + M[2][1] * p[1] + M[2][2] * p[2] + M[2][3];
      const w = M[3][0] * p[0] + M[3][1] * p[1] + M[3][2] * p[2] + M[3][3];
      return Math.abs(w) > 1e-9 ? [x / w, y / w, z / w] : [x, y, z];
    },
    applyVec: (M, v) => [
      M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2],
      M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2],
      M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2],
    ],
    translate: (tx, ty, tz) => [
      [1, 0, 0, tx],
      [0, 1, 0, ty],
      [0, 0, 1, tz],
      [0, 0, 0, 1],
    ],
    scale: (sx, sy, sz) => [
      [sx, 0, 0, 0],
      [0, sy, 0, 0],
      [0, 0, sz, 0],
      [0, 0, 0, 1],
    ],
    rotZ: (rad) => {
      const c = Math.cos(rad);
      const s = Math.sin(rad);
      return [
        [c, -s, 0, 0],
        [s, c, 0, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ];
    },
    // Build rotation aligning unit vector u to unit vector v (Rodrigues)
    alignVec: (uRaw, vRaw) => {
      const u = V3.norm(uRaw);
      const v = V3.norm(vRaw);
      const d = Math.max(-1, Math.min(1, V3.dot(u, v)));
      if (d > 0.999999) return M4.identity();
      if (d < -0.999999) {
        // 180 deg rotation about any axis perpendicular to u
        let ortho = Math.abs(u[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
        const axis = V3.norm(V3.cross(u, ortho));
        return M4.rotAxis(axis, Math.PI);
      }
      const axis = V3.norm(V3.cross(u, v));
      const angle = Math.acos(d);
      return M4.rotAxis(axis, angle);
    },
    rotAxis: (axisRaw, rad) => {
      const [x, y, z] = V3.norm(axisRaw);
      const c = Math.cos(rad);
      const s = Math.sin(rad);
      const t = 1 - c;
      return [
        [t * x * x + c, t * x * y - s * z, t * x * z + s * y, 0],
        [t * x * y + s * z, t * y * y + c, t * y * z - s * x, 0],
        [t * x * z - s * y, t * y * z + s * x, t * z * z + c, 0],
        [0, 0, 0, 1],
      ];
    },
    shearZ: (shx, shy) => [
      [1, 0, shx, 0],
      [0, 1, shy, 0],
      [0, 0, 1, 0],
      [0, 0, 0, 1],
    ],
    flipZ: () => [
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, -1, 0],
      [0, 0, 0, 1],
    ],
    lerp: (A, B, t) =>
      A.map((row, i) => row.map((val, j) => val + (B[i][j] - val) * t)),
  };

  const _instances = [];
  let _showLabels = true;
  try {
    const saved = global.localStorage && global.localStorage.getItem("ch8-labels");
    if (saved === "0") _showLabels = false;
  } catch (_) {}

  function syncLabelButtons() {
    if (typeof document === "undefined" || !document.querySelectorAll) return;
    document.querySelectorAll("[data-label-toggle]").forEach((btn) => {
      btn.classList.toggle("off", !_showLabels);
      btn.textContent = _showLabels ? "🏷 Labels: ON" : "🏷 Labels: OFF";
      btn.setAttribute("aria-pressed", String(_showLabels));
    });
  }

  function setShowLabels(val) {
    _showLabels = !!val;
    try {
      if (global.localStorage) global.localStorage.setItem("ch8-labels", _showLabels ? "1" : "0");
    } catch (_) {}
    syncLabelButtons();
    for (const s of _instances) s.render();
  }

  function toggleShowLabels() {
    setShowLabels(!_showLabels);
  }

  class Scene3D {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.yaw = opts.yaw !== undefined ? opts.yaw : 0.62;
      this.pitch = opts.pitch !== undefined ? opts.pitch : 0.42;
      this.dist = opts.dist !== undefined ? opts.dist : 8.5;
      this.fov = opts.fov !== undefined ? opts.fov : 460;
      this.target = opts.target || [0, 0, 0];
      this.leftHandedDisplay = !!opts.leftHandedDisplay;
      this.onRender = opts.onRender || (() => {});

      this.primitives = [];
      this.isDragging = false;
      this.lastX = 0;
      this.lastY = 0;
      this._raf = null;

      _instances.push(this);
      this._attachLabelToggle();
      this._bindEvents();
      this.resize();
      window.addEventListener("resize", () => this.resize());
    }

    _attachLabelToggle() {
      const parent = this.canvas && this.canvas.parentElement;
      if (!parent || typeof document === "undefined" || !document.createElement) return;
      if (parent.querySelector && parent.querySelector("[data-label-toggle]")) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "canvas-label-toggle" + (_showLabels ? "" : " off");
      btn.setAttribute("data-label-toggle", "1");
      btn.setAttribute("title", "Toggle labels on all 3D figures");
      btn.setAttribute("aria-pressed", String(_showLabels));
      btn.textContent = _showLabels ? "🏷 Labels: ON" : "🏷 Labels: OFF";
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleShowLabels();
      });
      parent.appendChild(btn);
    }

    _bindEvents() {
      const c = this.canvas;
      const start = (x, y) => {
        this.isDragging = true;
        this.lastX = x;
        this.lastY = y;
      };
      const move = (x, y) => {
        if (!this.isDragging) return;
        const dx = x - this.lastX;
        const dy = y - this.lastY;
        this.lastX = x;
        this.lastY = y;
        this.yaw += dx * 0.0085;
        this.pitch = Math.max(-1.42, Math.min(1.42, this.pitch + dy * 0.0085));
        this.render();
      };
      const end = () => {
        this.isDragging = false;
      };

      c.addEventListener("pointerdown", (e) => {
        c.setPointerCapture(e.pointerId);
        start(e.clientX, e.clientY);
      });
      c.addEventListener("pointermove", (e) => move(e.clientX, e.clientY));
      c.addEventListener("pointerup", end);
      c.addEventListener("pointercancel", end);
      c.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          const factor = e.deltaY > 0 ? 1.08 : 0.92;
          this.dist = Math.max(2.6, Math.min(24, this.dist * factor));
          this.render();
        },
        { passive: false }
      );
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(300, rect.width || 560);
      const h = Math.max(340, rect.height || 390);
      this.width = w;
      this.height = h;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.render();
    }

    // World point -> Camera space -> 2D screen
    project(pt) {
      const tx = pt[0] - this.target[0];
      const ty = pt[1] - this.target[1];
      const tz = (this.leftHandedDisplay ? -pt[2] : pt[2]) - this.target[2];

      const cy = Math.cos(this.yaw);
      const sy = Math.sin(this.yaw);
      const cp = Math.cos(this.pitch);
      const sp = Math.sin(this.pitch);

      // Orbit camera: yaw around Y, pitch around X
      const x1 = tx * cy + tz * sy;
      const z1 = -tx * sy + tz * cy;
      const y2 = ty * cp - z1 * sp;
      const z2 = ty * sp + z1 * cp;

      const camZ = this.dist - z2;
      if (camZ < 0.25) return null;

      const scale = (this.fov * (Math.min(this.width, this.height) / 420)) / camZ;
      return {
        x: this.width * 0.5 + x1 * scale,
        y: this.height * 0.5 - y2 * scale,
        z: camZ,
        scale,
      };
    }

    clearQueue() {
      this.primitives = [];
    }

    drawGrid(size = 4, step = 1, yLevel = 0, color = "rgba(148,163,184,0.12)") {
      for (let i = -size; i <= size; i += step) {
        this.addLine([i, yLevel, -size], [i, yLevel, size], { color, width: 1 });
        this.addLine([-size, yLevel, i], [size, yLevel, i], { color, width: 1 });
      }
    }

    drawAxes(len = 2.6, labels = ["X", "Y", "Z"], origin = [0, 0, 0], colors = null) {
      const cols = colors || ["#fb7185", "#34d399", "#38bdf8"];
      this.addArrow(origin, V3.add(origin, [len, 0, 0]), { color: cols[0], width: 2, label: labels[0] });
      this.addArrow(origin, V3.add(origin, [0, len, 0]), { color: cols[1], width: 2, label: labels[1] });
      this.addArrow(origin, V3.add(origin, [0, 0, len]), { color: cols[2], width: 2, label: labels[2] });
    }

    addLine(a, b, opts = {}) {
      const pa = this.project(a);
      const pb = this.project(b);
      if (!pa || !pb) return;
      this.primitives.push({
        type: "line",
        z: (pa.z + pb.z) * 0.5 + (opts.zBias || 0),
        pa,
        pb,
        color: opts.color || "#94a3b8",
        width: opts.width || 1.6,
        dash: opts.dash || null,
      });
    }

    addArrow(a, b, opts = {}) {
      const pa = this.project(a);
      const pb = this.project(b);
      if (!pa || !pb) return;
      this.primitives.push({
        type: "arrow",
        z: (pa.z + pb.z) * 0.5 - 0.05 + (opts.zBias || 0),
        pa,
        pb,
        color: opts.color || "#38bdf8",
        width: opts.width || 2.3,
        dash: opts.dash || null,
        label: opts.label || null,
        labelOffset: opts.labelOffset || [8, -6],
      });
    }

    addPoint(p, opts = {}) {
      const pp = this.project(p);
      if (!pp) return;
      this.primitives.push({
        type: "point",
        z: pp.z - 0.15 + (opts.zBias || 0),
        pp,
        r: opts.r || 4.5,
        color: opts.color || "#f8fafc",
        stroke: opts.stroke || "#070c17",
        label: opts.label || null,
        labelOffset: opts.labelOffset || [8, -8],
      });
    }

    addPoly(pts, opts = {}) {
      const proj = pts.map((p) => this.project(p));
      if (proj.some((p) => !p)) return;
      const avgZ = proj.reduce((acc, p) => acc + p.z, 0) / proj.length;
      this.primitives.push({
        type: "poly",
        z: avgZ + (opts.zBias || 0.1),
        proj,
        fill: opts.fill || "rgba(56, 189, 248, 0.12)",
        stroke: opts.stroke || "rgba(56, 189, 248, 0.45)",
        width: opts.width !== undefined ? opts.width : 1.2,
      });
    }

    addLabel(p, text, opts = {}) {
      const pp = this.project(p);
      if (!pp) return;
      this.primitives.push({
        type: "label",
        z: pp.z - 0.25,
        pp,
        text,
        color: opts.color || "#f8fafc",
        bg: opts.bg || "rgba(7, 12, 23, 0.72)",
        offset: opts.offset || [0, -10],
      });
    }

    addBox(corners8, opts = {}) {
      // corners: 0..3 front face (BL, BR, TR, TL), 4..7 back face (BL, BR, TR, TL)
      const faces = [
        [0, 1, 2, 3], // front
        [4, 5, 6, 7], // back
        [0, 1, 5, 4], // bottom
        [3, 2, 6, 7], // top
        [0, 3, 7, 4], // left
        [1, 2, 6, 5], // right
      ];
      faces.forEach((f, idx) => {
        let fill = opts.fill || "rgba(56,189,248,0.08)";
        if (idx === 0 && opts.frontFill) fill = opts.frontFill;
        if (idx === 1 && opts.backFill) fill = opts.backFill;
        this.addPoly(
          f.map((i) => corners8[i]),
          {
            fill,
            stroke: opts.stroke || "rgba(56,189,248,0.65)",
            width: opts.width || 1.5,
          }
        );
      });
    }

    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      if (!w || !h) return;

      // Rich radial dark backdrop
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      grad.addColorStop(0, "#111c33");
      grad.addColorStop(1, "#070c17");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      this.clearQueue();
      this.onRender(this);

      // Painter's sort: farthest (largest camZ) first
      this.primitives.sort((a, b) => b.z - a.z);

      for (const pr of this.primitives) {
        if (pr.type === "poly") {
          ctx.beginPath();
          ctx.moveTo(pr.proj[0].x, pr.proj[0].y);
          for (let i = 1; i < pr.proj.length; i++) {
            ctx.lineTo(pr.proj[i].x, pr.proj[i].y);
          }
          ctx.closePath();
          if (pr.fill) {
            ctx.fillStyle = pr.fill;
            ctx.fill();
          }
          if (pr.stroke && pr.width > 0) {
            ctx.strokeStyle = pr.stroke;
            ctx.lineWidth = pr.width;
            ctx.stroke();
          }
        } else if (pr.type === "line") {
          ctx.save();
          if (pr.dash) ctx.setLineDash(pr.dash);
          ctx.beginPath();
          ctx.moveTo(pr.pa.x, pr.pa.y);
          ctx.lineTo(pr.pb.x, pr.pb.y);
          ctx.strokeStyle = pr.color;
          ctx.lineWidth = pr.width;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.restore();
        } else if (pr.type === "arrow") {
          ctx.save();
          if (pr.dash) ctx.setLineDash(pr.dash);
          ctx.beginPath();
          ctx.moveTo(pr.pa.x, pr.pa.y);
          ctx.lineTo(pr.pb.x, pr.pb.y);
          ctx.strokeStyle = pr.color;
          ctx.lineWidth = pr.width;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.restore();

          // Arrowhead
          const dx = pr.pb.x - pr.pa.x;
          const dy = pr.pb.y - pr.pa.y;
          const len = Math.hypot(dx, dy);
          if (len > 6) {
            const ang = Math.atan2(dy, dx);
            const head = Math.min(11, Math.max(7, len * 0.22));
            ctx.beginPath();
            ctx.moveTo(pr.pb.x, pr.pb.y);
            ctx.lineTo(pr.pb.x - head * Math.cos(ang - 0.42), pr.pb.y - head * Math.sin(ang - 0.42));
            ctx.lineTo(pr.pb.x - head * Math.cos(ang + 0.42), pr.pb.y - head * Math.sin(ang + 0.42));
            ctx.closePath();
            ctx.fillStyle = pr.color;
            ctx.fill();
          }
          if (pr.label && _showLabels) {
            this._drawTag(pr.pb.x + pr.labelOffset[0], pr.pb.y + pr.labelOffset[1], pr.label, pr.color);
          }
        } else if (pr.type === "point") {
          ctx.beginPath();
          ctx.arc(pr.pp.x, pr.pp.y, pr.r, 0, Math.PI * 2);
          ctx.fillStyle = pr.color;
          ctx.fill();
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = pr.stroke;
          ctx.stroke();
          if (pr.label && _showLabels) {
            this._drawTag(pr.pp.x + pr.labelOffset[0], pr.pp.y + pr.labelOffset[1], pr.label, pr.color);
          }
        } else if (pr.type === "label") {
          if (_showLabels) {
            this._drawTag(pr.pp.x + pr.offset[0], pr.pp.y + pr.offset[1], pr.text, pr.color, pr.bg);
          }
        }
      }
    }

    _drawTag(x, y, text, color, bg = "rgba(7, 12, 23, 0.78)") {
      const ctx = this.ctx;
      const baseFont = '700 12.5px "Cambria Math", "STIX Two Math", Georgia, serif';
      const subFont = '700 9.2px "Cambria Math", "STIX Two Math", Georgia, serif';
      // Parse tokens like X_w, t_i, z_f, p_min into [{t, sub}] for crisp math subscripts on canvas
      const parts = [];
      const re = /([A-Za-z0-9′']+)_(\{[^}]+\}|[A-Za-z0-9′'−-]+)|([^_]+)/g;
      let m;
      while ((m = re.exec(text)) !== null) {
        if (m[1]) {
          parts.push({ t: m[1], sub: false });
          parts.push({ t: m[2].replace(/^\{|\}$/g, ""), sub: true });
        } else if (m[3]) {
          parts.push({ t: m[3], sub: false });
        }
      }
      let tw = 0;
      for (const p of parts) {
        ctx.font = p.sub ? subFont : baseFont;
        tw += ctx.measureText(p.t).width;
      }
      const padX = 5;
      const h = 19;
      ctx.fillStyle = bg;
      if (typeof ctx.roundRect === "function") {
        ctx.beginPath();
        ctx.roundRect(x - padX, y - h + 4, tw + padX * 2, h, 5);
        ctx.fill();
      } else {
        ctx.fillRect(x - padX, y - h + 4, tw + padX * 2, h);
      }
      ctx.fillStyle = color;
      let cx = x;
      for (const p of parts) {
        ctx.font = p.sub ? subFont : baseFont;
        ctx.fillText(p.t, cx, p.sub ? y + 3 : y);
        cx += ctx.measureText(p.t).width;
      }
    }
  }

  global.CG3D = {
    V3,
    M4,
    Scene3D,
    getShowLabels: () => _showLabels,
    setShowLabels,
    toggleShowLabels,
    syncLabelButtons,
  };
})(window);
