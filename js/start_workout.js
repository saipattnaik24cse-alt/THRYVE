

const el = {
  recBanner: document.getElementById("recBanner"),
  recTitle: document.getElementById("recTitle"),
  recIntensity: document.getElementById("recIntensity"),
  recDesc: document.getElementById("recDesc"),
  workoutName: document.getElementById("workoutName"),
  workoutLevel: document.getElementById("workoutLevel"),
  workoutSubtitle: document.getElementById("workoutSubtitle"),
  stepsList: document.getElementById("stepsList"),
  estTime: document.getElementById("estTime"),
  estCalories: document.getElementById("estCalories"),

  // timer area
  timer: document.getElementById("timer"),
  currentStepName: document.getElementById("currentStepName"),
  btnStart: document.getElementById("btnStart"),
  btnPause: document.getElementById("btnPause"),
  btnSkip: document.getElementById("btnSkip"),
  btnReset: document.getElementById("btnReset"),

  // notes
  notes: document.getElementById("notes"),
  notesSaved: document.getElementById("notesSaved"),
  saveNotesBtn: document.getElementById("saveNotes"),
};

/* ---------- helpers ---------- */
const qs = (k) => new URLSearchParams(window.location.search).get(k);
const pad = (n) => String(n).padStart(2, "0");
const fmt = (s) => `${pad(Math.floor(s/60))}:${pad(s%60)}`;
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function renderError(msg) {
  if (el.stepsList) el.stepsList.innerHTML = `<li style="color:#b91c1c">${msg}</li>`;
  else alert(msg);
}


function hydrateQuickStart() {
  let qsHeader = $$(".h6").find(h => h.textContent.trim().toUpperCase() === "QUICK START");

  if (!qsHeader) {
    qsHeader = $$(".card .h6").find(h => /quick\s*start/i.test(h.textContent));
  }

  const card = qsHeader?.closest(".card");
  if (!card) return;

  // prefer a .btn-bar; else create one
  let bar = card.querySelector(".btn-bar");
  if (!bar) {
    bar = document.createElement("div");
    bar.className = "btn-bar";
    card.appendChild(bar);
  }

  const labels = ["Running", "Cycling", "Swimming", "Yoga"];
  let links = $$("a,button", bar);

  // if empty/blank, rebuild cleanly
  if (links.length < 4 || links.every(x => !x.textContent.trim())) {
    bar.innerHTML = "";
    labels.forEach(l => {
      const a = document.createElement("a");
      a.className = "btn ghost";
      a.href = `start-workout.html?w=${encodeURIComponent(l)}`;
      a.textContent = l;
      bar.appendChild(a);
    });
  } else {
    // normalize first 4
    labels.forEach((l, i) => {
      if (!links[i]) return;
      const a = links[i];
      if (a.tagName !== "A") {
        // convert button to link for navigation
        const newA = document.createElement("a");
        newA.className = "btn ghost";
        newA.href = `start-workout.html?w=${encodeURIComponent(l)}`;
        newA.textContent = l;
        a.replaceWith(newA);
        links[i] = newA;
      } else {
        a.classList.add("btn","ghost");
        a.href = `start-workout.html?w=${encodeURIComponent(l)}`;
        if (!a.textContent.trim()) a.textContent = l;
      }
    });
  }
}

/** Find the timer button row and ensure labels exist for Skip/Reset */
function hydrateTimerButtons() {
  // try explicit ids first
  let { btnSkip, btnReset, btnStart, btnPause } = el;

  // fallback: detect the bar that is right after the timer block
  let timerCard = el.timer ? el.timer.closest(".card") : null;
  let bar = timerCard ? timerCard.querySelector(".btn-bar") : null;
  if (!bar) {
    // fallback: any .btn-bar containing Start or Pause
    bar = $$(".btn-bar").find(b =>
      $$("button,a", b).some(x => /start|pause/i.test(x.textContent))
    ) || $$(".btn-bar")[0];
  }
  if (!bar) return;

  // get all buttons in order
  const btns = $$("button, a", bar);

  // map by likely order: 0 Start, 1 Pause, 2 Skip, 3 Reset
  if (!btnStart) btnStart = btns[0];
  if (!btnPause) btnPause = btns[1];
  if (!btnSkip)  btnSkip  = btns[2];
  if (!btnReset) btnReset = btns[3];

  // label them if blank
  if (btnStart && !btnStart.textContent.trim()) btnStart.textContent = "Start";
  if (btnPause && !btnPause.textContent.trim()) btnPause.textContent = "Pause";

  if (btnSkip) {
    if (!btnSkip.textContent.trim()) btnSkip.textContent = "Skip Step";
    btnSkip.id = btnSkip.id || "btnSkip";
    el.btnSkip = btnSkip;
  }
  if (btnReset) {
    if (!btnReset.textContent.trim()) btnReset.textContent = "Reset";
    btnReset.id = btnReset.id || "btnReset";
    el.btnReset = btnReset;
  }

  // ensure button elements (not links) fire JS without navigation
  [btnStart, btnPause, btnSkip, btnReset].forEach(b => {
    if (!b) return;
    if (b.tagName === "A") {
      b.setAttribute("href", "javascript:void(0)");
      b.classList.remove("ghost"); // keep visual, but avoid blue link style if any
    }
  });

  // save back
  el.btnStart = btnStart;
  el.btnPause = btnPause;
}

/* ---------- state ---------- */
let PLAN = null, IDX = 0, REMAINING = 0, TIMER_ID = null, RUNNING = false, NOTES_KEY = "";

/* ---------- init ---------- */
(async function init() {
  try {
    hydrateQuickStart();
    hydrateTimerButtons();
    if (el.stepsList) el.stepsList.innerHTML = `<li>Loading workout…</li>`;

    const res = await fetch("data/workouts.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Unable to load workouts.json");
    const PLANS = await res.json();

    const workoutKey = (qs("w") || "Running").trim();
    PLAN = PLANS[workoutKey] || PLANS["Running"];
    if (!PLAN || !Array.isArray(PLAN.steps) || !PLAN.steps.length) {
      throw new Error("Invalid workout data.");
    }

    NOTES_KEY = `notes:${workoutKey}`;

    // header
    if (el.workoutName) el.workoutName.textContent = workoutKey;
    if (el.workoutLevel) el.workoutLevel.textContent = PLAN.level || "—";
    if (el.workoutSubtitle) el.workoutSubtitle.textContent = PLAN.subtitle || "Structured plan";

    // banner
    if (workoutKey === "Moderate Cardio" && el.recBanner) {
      el.recBanner.style.display = "block";
      if (el.recTitle) el.recTitle.textContent = "Moderate Activity";
      if (el.recIntensity) el.recIntensity.textContent = "Ready";
      if (el.recDesc) el.recDesc.textContent = "Good recovery with some fatigue – perfect for steady-state training.";
    }

    // steps + est
    let totalSeconds = 0;
    if (el.stepsList) el.stepsList.innerHTML = "";
    PLAN.steps.forEach((s,i) => {
      totalSeconds += Number(s.seconds || 0);
      const li = document.createElement("li");
      li.innerHTML = `<span>${i+1}. ${s.name}</span><span class="chip">${fmt(s.seconds||0)}</span>`;
      el.stepsList && el.stepsList.appendChild(li);
    });
    if (el.estTime) el.estTime.textContent = fmt(totalSeconds);
    if (el.estCalories) el.estCalories.textContent = Math.round((totalSeconds/60) * Number(PLAN.kcalPerMin || 0));

    // timer init
    IDX = 0;
    REMAINING = Number(PLAN.steps[0].seconds || 0);
    paint();

    // notes
    if (el.notes) el.notes.value = localStorage.getItem(NOTES_KEY) || "";
    if (el.saveNotesBtn) {
      el.saveNotesBtn.addEventListener("click", () => {
        localStorage.setItem(NOTES_KEY, el.notes.value || "");
        if (el.notesSaved) {
          el.notesSaved.style.display = "block";
          setTimeout(() => (el.notesSaved.style.display = "none"), 1200);
        }
      });
    }

    // controls (attach even if we had to discover buttons)
    el.btnStart?.addEventListener("click", onStart);
    el.btnPause?.addEventListener("click", onPause);
    el.btnSkip ?.addEventListener("click", onSkip);
    el.btnReset?.addEventListener("click", onReset);

    // laptop shortcuts
    document.addEventListener("keydown", (e) => {
      if (["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) return;
      if (e.code === "Space") { e.preventDefault(); RUNNING ? onPause() : onStart(); }
      else if (e.key.toLowerCase() === "n") { e.preventDefault(); onSkip(); }
      else if (e.key.toLowerCase() === "r") { e.preventDefault(); onReset(); }
    });

  } catch (err) {
    console.error(err);
    renderError("Could not load workout plan. Please try again.");
  }
})();

/* ---------- timer/render ---------- */
function paint() {
  if (el.timer) el.timer.textContent = fmt(REMAINING);
  if (el.currentStepName) el.currentStepName.textContent = PLAN?.steps[IDX]?.name || "Complete";
  if (el.btnPause) el.btnPause.disabled = !RUNNING;
  if (el.btnSkip)  el.btnSkip.disabled  = !RUNNING;
}

function tick() {
  if (!RUNNING) return;
  REMAINING -= 1;
  if (REMAINING <= 0) {
    IDX += 1;
    if (IDX >= PLAN.steps.length) {
      clearInterval(TIMER_ID); TIMER_ID = null; RUNNING = false;
      if (el.timer) el.timer.textContent = "DONE";
      if (el.currentStepName) el.currentStepName.textContent = "Workout Complete 🎉";
      if (el.btnPause) el.btnPause.disabled = true;
      if (el.btnSkip)  el.btnSkip.disabled  = true;
      return;
    }
    REMAINING = Number(PLAN.steps[IDX].seconds || 0);
  }
  paint();
}

/* ---------- handlers ---------- */
function onStart(){ if(!RUNNING){ RUNNING = true; if(!TIMER_ID) TIMER_ID = setInterval(tick, 1000);} paint(); }
function onPause(){ RUNNING = false; paint(); }
function onSkip(){
  IDX += 1;
  if (IDX >= PLAN.steps.length) {
    clearInterval(TIMER_ID); TIMER_ID = null; RUNNING = false;
    if (el.timer) el.timer.textContent = "DONE";
    if (el.currentStepName) el.currentStepName.textContent = "Workout Complete 🎉";
    if (el.btnPause) el.btnPause.disabled = true;
    if (el.btnSkip)  el.btnSkip.disabled  = true;
  } else {
    REMAINING = Number(PLAN.steps[IDX].seconds || 0);
    paint();
  }
}
function onReset(){ clearInterval(TIMER_ID); TIMER_ID=null; RUNNING=false; IDX=0; REMAINING=Number(PLAN?.steps?.[0]?.seconds||0); paint(); }
