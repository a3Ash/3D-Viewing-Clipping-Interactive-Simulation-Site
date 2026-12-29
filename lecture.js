/* ==========================================================================
   Chapter 8 Guided Lecture Engine
   Turns all 8 sections into a step-by-step Professor's Interactive Lecture
   with spoken-style transitions, native Web Speech narration, Pause & Check
   comprehension checkpoints, and Lecture Mode <-> Full Scroll toggle.
   ========================================================================== */

(function () {
  "use strict";

  const LECTURES = [
    {
      id: "sec-pipeline",
      num: 1,
      time: "~4 min",
      title: "Welcome & The 3D Photography Pipeline",
      speech:
        "Welcome to Chapter 8! Forget all the scary matrices for the next two minutes and picture yourself holding a camera inside a 3D room. Every single video game and 3D movie does the exact same six-step journey to turn 3D shapes into flat monitor pixels. Click through Stages 1 to 6 below — or hit Auto-Play — and watch how our House, Pine Tree, and out-of-view Red Crate travel from local blueprints all the way into pixels on your screen.",
      goals: [
        "See why 3D graphics works just like aiming a real camera",
        "Follow one 3D scene through all 6 pipeline stages (Fig. 8-11)",
        "Remember the golden rule: clip BEFORE projecting!",
      ],
      tryPrompt: "Click '▶ Auto-Play 1→6' below, then toggle between Perspective Flow and Parallel Flow!",
      checkpoint: {
        q: "Quick Check before Lecture 2: Why does 3D Clipping (CL) happen BEFORE Projection (Par / Per) in the pipeline?",
        opts: [
          "To prevent objects behind the camera from causing upside-down perspective anomalies, and to avoid wasting projection work on invisible points.",
          "Because 2D screens cannot store polygons.",
          "Because modeling transformations (CTM) run after projection.",
        ],
        ans: 0,
        why: "Spot on! Clipping in 3D before projecting discards everything outside the view volume (especially anything behind the eye!) so projection is both clean and fast.",
      },
    },
    {
      id: "sec-vcs",
      num: 2,
      time: "~8 min",
      title: "Building Your Camera's Coordinate System (WCS → VCS)",
      speech:
        "Now that you see the whole pipeline, let's build our virtual camera from scratch! First, we'll make sure right-handed versus left-handed 3D coordinates make 100 percent sense using your actual hands. Then we'll glue a flat glass screen — the View Plane — onto our camera using three ingredients: a reference origin R0, an aiming normal N, and an Up vector U that stops the camera from rolling sideways. Finally, we'll learn the exact three formulas for Uq, Jq, and Ip, plus how to convert points between World and Viewing space.",
      goals: [
        "Master Right-Handed (WCS) vs. Left-Handed (VCS) with the 3-second hand test",
        "Feel what Up Vector U actually does (and why U parallel to N crashes!)",
        "Derive Uq = U − (N·U)N, Jq, Ip = (N × Jq)/|N × Jq|, Prob. 8.1, and Twv (Prob. 8.3)",
      ],
      tryPrompt: "In Lab 1A, keep Front (N = −K) and click U = J, then U = I, then U = K to see the camera roll and crash live!",
      checkpoint: {
        q: "Quick Check before Lecture 3: Why do we compute Ip as (N × Jq) instead of (Jq × N)?",
        opts: [
          "Because [Ip, Jq, N] is a LEFT-HANDED coordinate system (so +N points into the monitor away from your eyes).",
          "Because dot products are not commutative.",
          "Because Jq is always zero.",
        ],
        ans: 0,
        why: "Exactly! In a right-handed world, crossing N × Jq gives the left-handed horizontal axis Ip. Always verify with Example 1: (−K) × J = +I!",
      },
    },
    {
      id: "sec-volumes",
      num: 3,
      time: "~5 min",
      title: "Carving Out the Finite 3D View Volume",
      speech:
        "Great work! Your camera now has its own view plane and axes. Next question: a plane stretches to infinity, so which finite chunk of 3D space should actually appear in our photo? We tape a rectangular window L to R on the glass, shoot projector rays from our eye C (perspective pyramid) or along direction V (parallel parallelepiped), and slice off the front and back with clipping planes at signed distances f and b. Pay special attention to Visual Example B — you'll literally see a line flip upside-down when it goes behind the eye without clipping!",
      goals: [
        "Compare Perspective frustums vs. Parallel parallelepipeds",
        "Understand signed clipping distances f and b (and why f can be negative!)",
        "See firsthand what a 'behind-the-eye perspective anomaly' looks like",
      ],
      tryPrompt: "In Lab 2, slide f below 0 to move the front plane in front of R0; then in Visual Example B, toggle 3D Clipping OFF vs. ON!",
      checkpoint: {
        q: "Quick Check before Lecture 4: If the front clipping plane sits IN FRONT of the view plane R0 (between the eye and the glass), what is the sign of f?",
        opts: [
          "Negative (f < 0), because f is measured from R0 along +N (away from the viewer).",
          "Always positive (f > 0).",
          "Always equal to 1.",
        ],
        ans: 0,
        why: "Yes! Both f and b are signed distances measured from R0 along +N. Behind R0 is positive; in front of R0 (toward the eye) is negative, and total depth is always d = b − f.",
      },
    },
    {
      id: "sec-norm",
      num: 4,
      time: "~7 min",
      title: "Normalizing Transformations: <span class='m'><i>N</i><sub>par</sub></span> & <span class='m'><i>N</i><sub>per</sub></span> (Exam MVP!)",
      speech:
        "Heads up — this lecture covers the single highest-value derivation on almost every Chapter 8 exam! Clipping against six tilted, skewed planes in world space is painful algebra. So instead, we apply a sequence of simple matrices — <span class='m'><i>N</i><sub>par</sub></span> for parallel, or <span class='m'><i>N</i><sub>per</sub></span> for perspective — to morph that crooked view volume into a super clean canonical shape: either the Unit Cube [0,1]³ or the 45-degree Truncated Pyramid. Step through Lab 3 from Step 0 to Step 7 right now and watch the entire 3D volume snap cleanly into place!",
      goals: [
        "Watch all 7 morph steps of <span class='m'><i>N</i><sub>par</sub></span> (→ Unit Cube) and <span class='m'><i>N</i><sub>per</sub></span> (→ Truncated Pyramid)",
        "Spot the #1 exam trap: <span class='m'><i>N</i><sub>par</sub></span> starts with <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>, while <span class='m'><i>N</i><sub>per</sub></span> starts with <span class='m'><i>T</i><sub>−<i>C</i></sub></span>!",
        "Understand the 2-line proof of Shear Sh and Perspective Scale <span class='m'><i>S</i><sub><i>s</i><sub><i>x</i></sub>, <i>s</i><sub><i>y</i></sub>, <i>s</i><sub><i>z</i></sub></sub></span>",
      ],
      tryPrompt: "In Lab 3, click through Steps 0→7 in Parallel mode first, then switch to Perspective mode and watch Step 1 translate C (not R0!) to the origin!",
      checkpoint: {
        q: "Quick Check before Lecture 5: What is the FIRST transformation applied (rightmost matrix) in Perspective Normalization <span class='m'><i>N</i><sub>per</sub></span>?",
        opts: [
          "<span class='m'><i>T</i><sub>−<i>C</i></sub></span> — translate the Center of Projection (eye C) to the origin (0,0,0)!",
          "<span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span> — translate the view reference point R0 to the origin.",
          "Sh — shear the centerline onto the z-axis first.",
        ],
        ans: 0,
        why: "Nailed it! Perspective needs the pyramid's apex (the eye C) sitting at (0,0,0) so all rays radiate from the origin. Parallel has no eye C, so <span class='m'><i>N</i><sub>par</sub></span> uses <span class='m'><i>T</i><sub>−<i>R</i><sub>0</sub></sub></span>.",
      },
    },
    {
      id: "sec-clip",
      num: 5,
      time: "~7 min",
      title: "3D Clipping Algorithms: Cohen-Sutherland & Liang-Barsky",
      speech:
        "Now that our scene sits comfortably inside the canonical Unit Cube or Canonical Pyramid, 3D clipping becomes super fast! We'll learn three exam-favorite tools: first, the 6-bit Cohen-Sutherland region codes — literally just checking 6 signs for Top, Bottom, Right, Left, Back, and Front; second, the parametric 3D Liang-Barsky inequalities pk·u ≤ qk that clip a line in one clean sweep; and third, the exact dot-product plane test and line-plane intersection formula ti. Play with Lab 4's presets — especially 'Candidate Misses!'",
      goals: [
        "Compute 6-bit region codes for both Parallel and Perspective canonical volumes",
        "Classify Visible, Trivially Rejected (AND ≠ 0), and Clipping Candidate lines",
        "Set up 3D Liang-Barsky (pk, qk) inequalities and exact plane intersections ti",
      ],
      tryPrompt: "In Lab 4, click 'Candidate Misses!' — see why bitwise AND = 000000 only means 'clipping candidate', not guaranteed visible!",
      checkpoint: {
        q: "Quick Check before Lecture 6: In the canonical PERSPECTIVE volume (−z ≤ x,y ≤ z, zf ≤ z ≤ 1), which inequality means a point is OUTSIDE to the RIGHT (Bit 3 = 1)?",
        opts: [
          "x > z, i.e., sign(x − z) = 1.",
          "x > 1, i.e., sign(x − 1) = 1.",
          "x < −z, i.e., sign(−z − x) = 1.",
        ],
        ans: 0,
        why: "Spot on! The canonical perspective side walls are slanted at 45° (x = ±z), NOT vertical at x = 1. So outside-right is x > z → x − z > 0!",
      },
    },
    {
      id: "sec-proj",
      num: 6,
      time: "~5 min",
      title: "Flattening 3D → 2D (Par / Per) & Camera Code Calls",
      speech:
        "We're almost at the monitor screen! Once objects are normalized and clipped, flattening them into 2D takes just one tiny matrix: Par simply sets z to zero, while Per uses similar triangles and homogeneous coordinate w' = z to divide x and y by depth z — creating realistic perspective foreshortening! Finally, we'll look at how real graphics APIs wrap all of Chapter 8 into three friendly function calls: perspective(), orthographic(), and lookat() for smooth fly-by camera animations.",
      goals: [
        "Understand how Par drops Z and how Per divides by Z using homogeneous w' = z",
        "Memorize VT = V2 · Par · CL · <span class='m'><i>N</i><sub>par</sub></span> and VT = V2 · Per · CL · <span class='m'><i>N</i><sub>per</sub></span>",
        "See how perspective(a, aw, zf, zb) and lookat() create animated fly-bys",
      ],
      tryPrompt: "Slide the yellow cube deeper in Visual Example D to compare Par vs. Per, then hit '▶ Play Fly-By' in Lab 5!",
      checkpoint: {
        q: "Quick Check before Lecture 7: Why does the Perspective Projection matrix Per put a '1' in row 4, column 3?",
        opts: [
          "It copies z into the homogeneous coordinate w' = z, so converting back to 3D automatically divides x and y by z!",
          "It flips right-handed coordinates to left-handed coordinates.",
          "It translates the view plane to z = 1.",
        ],
        ans: 0,
        why: "Brilliant! Multiplying Per · [x, y, z, 1]<sup>T</sup> yields [dx, dy, dz, z]<sup>T</sup>. Dividing by w' = z produces (dx/z, dy/z, d, 1) — exact similar-triangle foreshortening!",
      },
    },
    {
      id: "sec-cheatsheet",
      num: 7,
      time: "~5 min",
      title: "Worked Problem 8.2, Cheat Table & All 12 Problems",
      speech:
        "You have now learned every single concept in Chapter 8! Let's consolidate everything before your test. First, compare Parallel versus Perspective side by side in the master cheat table — professors love asking you to contrast them. Next, explore Worked Problem 8.2 live to see how a 3D unit cube projects onto a tilted view plane with two vanishing points VP1 and VP2. Then skim the expandable walkthroughs of all 12 textbook problems.",
      goals: [
        "Review the Parallel vs. Perspective side-by-side comparison table",
        "Inspect Worked Problem 8.2 (Fig. 8-14) vertex-by-vertex with VP1 and VP2",
        "Quick-check all 12 solved & supplementary Chapter 8 problems",
      ],
      tryPrompt: "Click vertices A through H in Visual Example E to verify p = 2(x − 1) and q = z live!",
      checkpoint: null,
    },
    {
      id: "sec-exam",
      num: 8,
      time: "~8 min",
      title: "Final Exam Simulator & 6-Bit Code Speed Drill",
      speech:
        "Time to prove you're 100 percent ready for tomorrow's exam! Work through all 17 curated test questions below — read the explanation whenever you miss one — and then hit a 5-in-a-row streak on the infinite 6-bit Cohen-Sutherland code drill. Afterwards, advance to Lecture 9 for your one-page Final Formula and Algorithm Review!",
      goals: [
        "Score 15/17 or higher on the Chapter 8 Practice Exam",
        "Hit a 5-streak on the Infinite 6-Bit Region Code Drill",
        "Review every missed explanation before the final cram sheet",
      ],
      tryPrompt: "Start with Question 1 below — aim for a 5-streak on the 6-bit numerical drill afterwards!",
      checkpoint: null,
    },
    {
      id: "sec-review",
      num: 9,
      time: "~5 min",
      title: "Final Formula & Algorithm Review (Night-Before Cram Sheet)",
      speech:
        "Congratulations on making it through all of Chapter 8! This final page puts every single formula, matrix, all seven step-by-step exam algorithms, and the top ten classic exam traps together on one clean review sheet. Spend five minutes scanning it tonight and five minutes tomorrow morning — you can even hit Print to save it as a PDF. You are completely ready for this test!",
      goals: [
        "Verify every Chapter 8 equation and 4×4 matrix in the Master Formula Vault",
        "Trace all 7 mechanical exam algorithms from memory",
        "Check the Top 10 Classic Exam Traps so you never lose easy marks",
      ],
      tryPrompt: "Use '🖨 Print Review' at the top right if you want a clean PDF cram sheet for right before the test!",
      checkpoint: null,
    },
  ];

  function initLectureEngine() {
    const sections = LECTURES.map((l) => document.getElementById(l.id)).filter(Boolean);
    if (!sections.length) return;

    let lectureMode = localStorage.getItem("ch8-lecture-mode") !== "scroll"; // Default: Guided Lecture Mode!
    let activeIdx = Math.max(0, Math.min(LECTURES.length - 1, +(localStorage.getItem("ch8-lecture-idx") || 0)));
    let speechRate = 1.05;
    let isSpeaking = false;

    const topBar = document.getElementById("lecture-top-bar");
    const hero = document.querySelector(".hero");
    const modeBtns = [
      document.getElementById("btn-mode-sidebar"),
      document.getElementById("btn-mode-topbar"),
      document.getElementById("btn-start-lecture"),
    ].filter(Boolean);

    function stopSpeech() {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
      isSpeaking = false;
      document.querySelectorAll("[data-speak-btn]").forEach((b) => {
        b.textContent = "🔊 Listen to Professor";
        b.classList.remove("active-tab");
      });
    }

    function speakLecture(idx, btn) {
      if (typeof window === "undefined" || !window.speechSynthesis) return;
      if (isSpeaking) {
        stopSpeech();
        return;
      }
      stopSpeech();
      const lec = LECTURES[idx];
      const strip = (s) => s.replace(/<[^>]+>/g, "");
      const text = strip(`Lecture ${lec.num}: ${lec.title}. ${lec.speech}`);
      try {
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = speechRate;
        utter.onend = () => stopSpeech();
        utter.onerror = () => stopSpeech();
        isSpeaking = true;
        btn.textContent = "⏹ Stop Audio";
        btn.classList.add("active-tab");
        window.speechSynthesis.speak(utter);
      } catch (_) {
        stopSpeech();
      }
    }

    // Inject Professor's Intro Card + Checkpoint + Lecture Navigation Footer into each section!
    LECTURES.forEach((lec, i) => {
      const sec = document.getElementById(lec.id);
      if (!sec) return;

      // 1. Professor's Intro Card right after .section-header
      const header = sec.querySelector(".section-header");
      const prof = document.createElement("div");
      prof.className = "professor-card";
      const hasSpeech = typeof window !== "undefined" && !!window.speechSynthesis;
      prof.innerHTML = `
        <div class="professor-head">
          <div class="professor-who">
            <span class="professor-avatar" aria-hidden="true">🎓</span>
            <div>
              <div style="font-size:0.74rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--accent);">
                Lecture ${lec.num} of ${LECTURES.length} &nbsp;•&nbsp; ${lec.time}
              </div>
              <div style="font-size:0.95rem;font-weight:800;color:var(--text-bright);">${lec.title}</div>
            </div>
          </div>
          ${
            hasSpeech
              ? `<div class="btn-row">
                   <button type="button" class="btn btn-sm" data-speak-btn="${i}">🔊 Listen to Professor</button>
                   <button type="button" class="btn btn-sm" data-rate-btn="${i}" title="Cycle narration speed">1.05×</button>
                 </div>`
              : ""
          }
        </div>
        <p class="professor-script">“${lec.speech}”</p>
        <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;color:var(--text-muted);margin-bottom:4px;">In This Lecture You Will Master:</div>
        <div class="professor-goals">
          ${lec.goals.map((g) => `<div class="professor-goal-chip"><strong>✓</strong> ${g}</div>`).join("")}
        </div>
        <div style="margin-top:10px;font-size:0.83rem;color:var(--amber);">
          <strong>👉 Interactive Prompt:</strong> ${lec.tryPrompt}
        </div>
      `;
      if (header && header.nextSibling) sec.insertBefore(prof, header.nextSibling);
      else sec.prepend(prof);

      const speakBtn = prof.querySelector("[data-speak-btn]");
      const rateBtn = prof.querySelector("[data-rate-btn]");
      if (speakBtn) speakBtn.addEventListener("click", () => speakLecture(i, speakBtn));
      if (rateBtn) {
        rateBtn.addEventListener("click", () => {
          const rates = [1.0, 1.25, 1.5];
          const cur = rates.findIndex((r) => Math.abs(r - speechRate) < 0.1);
          speechRate = rates[(cur + 1) % rates.length];
          document.querySelectorAll("[data-rate-btn]").forEach((b) => (b.textContent = `${speechRate}×`));
        });
      }

      // 2. Pause & Check Comprehension Checkpoint (Lectures 1..6)
      if (lec.checkpoint) {
        const cp = lec.checkpoint;
        const cpEl = document.createElement("div");
        cpEl.className = "checkpoint-card";
        cpEl.innerHTML = `
          <div class="checkpoint-head">✋ Pause &amp; Check (10-Second Understanding Test)</div>
          <div class="checkpoint-q">${cp.q}</div>
          <div class="checkpoint-opts">
            ${cp.opts
              .map(
                (opt, oi) =>
                  `<button type="button" class="quiz-opt" data-cp-opt="${oi}"><strong style="margin-right:6px;font-family:var(--font-mono);">${String.fromCharCode(65 + oi)}.</strong>${opt}</button>`
              )
              .join("")}
          </div>
          <div class="checkpoint-fb" style="display:none;"></div>
        `;
        const fb = cpEl.querySelector(".checkpoint-fb");
        const optBtns = cpEl.querySelectorAll("[data-cp-opt]");
        optBtns.forEach((btn) => {
          btn.addEventListener("click", () => {
            const pick = +btn.dataset.cpOpt;
            optBtns.forEach((b, bi) => {
              b.disabled = true;
              if (bi === cp.ans) b.classList.add("correct");
              else if (bi === pick) b.classList.add("wrong");
            });
            fb.style.display = "block";
            fb.innerHTML =
              pick === cp.ans
                ? `<strong style="color:var(--emerald)">✓ Exactly right!</strong> ${cp.why}`
                : `<strong style="color:var(--coral)">Not quite — here's the key idea:</strong> ${cp.why}`;
          });
        });
        sec.appendChild(cpEl);
      }

      // 3. Bottom Lecture Step Footer (Prev / Mark Mastered & Next Lecture)
      const prevLec = i > 0 ? LECTURES[i - 1] : null;
      const nextLec = i < LECTURES.length - 1 ? LECTURES[i + 1] : null;
      const navFoot = document.createElement("div");
      navFoot.className = "lecture-nav-footer";
      navFoot.innerHTML = `
        <button type="button" class="btn btn-sm" data-go-prev="${i}" ${!prevLec ? "disabled" : ""}>
          ← ${prevLec ? `Lecture ${prevLec.num}: ${prevLec.title.slice(0, 26)}…` : "Start of Course"}
        </button>
        <div class="lecture-nav-label">Lecture <strong>${lec.num}</strong> of ${LECTURES.length}</div>
        ${
          nextLec
            ? `<button type="button" class="btn btn-primary" data-go-next="${i}">
                 Mark Mastered &amp; Next: Lecture ${nextLec.num} →
               </button>`
            : `<button type="button" class="btn btn-primary" data-finish-course="1">
                 🎉 Complete Chapter 8 &amp; Mark Mastered!
               </button>`
        }
      `;
      const prevBtn = navFoot.querySelector("[data-go-prev]");
      const nextBtn = navFoot.querySelector("[data-go-next]");
      const finBtn = navFoot.querySelector("[data-finish-course]");
      if (prevBtn) prevBtn.addEventListener("click", () => goToLecture(i - 1));
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          const doneBtn = sec.querySelector(".btn-done");
          if (doneBtn && !doneBtn.classList.contains("completed")) doneBtn.click();
          goToLecture(i + 1);
        });
      }
      if (finBtn) {
        finBtn.addEventListener("click", () => {
          const doneBtn = sec.querySelector(".btn-done");
          if (doneBtn && !doneBtn.classList.contains("completed")) doneBtn.click();
          finBtn.textContent = "✓ Chapter 8 Completed — You're Ready!";
        });
      }
      sec.appendChild(navFoot);
    });

    function triggerCanvasResize() {
      // Newly unhidden canvases need one layout frame + resize so DPR & dimensions match cleanly!
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event("resize"));
      });
    }

    function applyView() {
      stopSpeech();
      document.body.classList.toggle("lecture-mode", lectureMode);
      if (hero) hero.classList.toggle("hero-collapsed", lectureMode && activeIdx > 0);

      LECTURES.forEach((lec, i) => {
        const sec = document.getElementById(lec.id);
        if (sec) sec.classList.toggle("lecture-active", !lectureMode || i === activeIdx);
      });

      // Sync sidebar active link
      if (lectureMode) {
        const curId = LECTURES[activeIdx].id;
        document.querySelectorAll(".nav-link").forEach((l) => {
          l.classList.toggle("active", l.getAttribute("href") === `#${curId}`);
        });
      }

      // Sync top lecture bar
      if (topBar) {
        const cur = LECTURES[activeIdx];
        const meta = document.getElementById("lecture-bar-meta");
        if (meta) {
          meta.innerHTML = lectureMode
            ? `<span class="lab-pill">🎓 Guided Lecture Mode</span><span>Lecture ${cur.num} of ${LECTURES.length}: ${cur.title}</span>`
            : `<span class="example-pill">📄 Full Page Scroll View</span><span>Viewing All 8 Lectures</span>`;
        }
        const bPrev = document.getElementById("lec-top-prev");
        const bNext = document.getElementById("lec-top-next");
        if (bPrev) {
          bPrev.style.display = lectureMode ? "inline-flex" : "none";
          bPrev.disabled = activeIdx === 0;
        }
        if (bNext) {
          bNext.style.display = lectureMode ? "inline-flex" : "none";
          bNext.disabled = activeIdx === LECTURES.length - 1;
        }
      }

      // Update mode toggle button labels
      ["btn-mode-sidebar", "btn-mode-topbar"].forEach((id) => {
        const b = document.getElementById(id);
        if (b) b.textContent = lectureMode ? "📄 Switch to Full Scroll" : "🎓 Switch to Lecture Mode";
      });

      localStorage.setItem("ch8-lecture-mode", lectureMode ? "lecture" : "scroll");
      localStorage.setItem("ch8-lecture-idx", String(activeIdx));
      triggerCanvasResize();
    }

    function goToLecture(idx, scrollTop = true) {
      activeIdx = Math.max(0, Math.min(LECTURES.length - 1, idx));
      if (!lectureMode) {
        const sec = document.getElementById(LECTURES[activeIdx].id);
        if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: "smooth" });
        return;
      }
      applyView();
      if (scrollTop && typeof window.scrollTo === "function") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }

    // Intercept sidebar nav clicks & internal hash buttons so they switch Lecture cleanly in Lecture Mode!
    document.querySelectorAll('a[href^="#sec-"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const targetId = link.getAttribute("href").slice(1);
        const foundIdx = LECTURES.findIndex((l) => l.id === targetId);
        if (foundIdx !== -1 && lectureMode) {
          e.preventDefault();
          goToLecture(foundIdx, true);
        }
      });
    });

    ["btn-mode-sidebar", "btn-mode-topbar"].forEach((id) => {
      const b = document.getElementById(id);
      if (b) {
        b.addEventListener("click", () => {
          lectureMode = !lectureMode;
          applyView();
        });
      }
    });

    const startBtn = document.getElementById("btn-start-lecture");
    if (startBtn) {
      startBtn.addEventListener("click", (e) => {
        e.preventDefault();
        lectureMode = true;
        goToLecture(0, true);
      });
    }

    const topPrev = document.getElementById("lec-top-prev");
    const topNext = document.getElementById("lec-top-next");
    if (topPrev) topPrev.addEventListener("click", () => goToLecture(activeIdx - 1));
    if (topNext) topNext.addEventListener("click", () => goToLecture(activeIdx + 1));

    // Expose tiny helper for debugging/testing
    window.Ch8Lecture = {
      goToLecture,
      setMode: (isLec) => { lectureMode = !!isLec; applyView(); },
      getState: () => ({ lectureMode, activeIdx }),
    };

    applyView();
  }

  document.addEventListener("DOMContentLoaded", initLectureEngine);
})();
