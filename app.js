(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const DEFAULT_SHADE = 3; // shade 4 of 8

  const state = {
    basics: null,
    extras: { place: "home", diet: "veg", nonveg: "both", dairy: "yes", cycle: "skip", waist: "", allergies: [], allergyOther: "", skin: DEFAULT_SHADE }
  };

  const round = (n, to) => Math.round(n / to) * to;
  const fmt = (n) => n.toLocaleString("en-IN");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Saving on this device ---------- */
  const KEY = "movewell.profile.v1";
  const DEFAULT_EXTRAS = { place: "home", diet: "veg", nonveg: "both", dairy: "yes", cycle: "skip", waist: "", allergies: [], allergyOther: "", skin: DEFAULT_SHADE };

  function saveProfile() {
    if (!state.basics || !$("remember").checked) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ basics: state.basics, extras: state.extras, savedAt: Date.now() }));
      showSaved(Date.now());
    } catch (e) { $("savedBar").hidden = true; }
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (!p || !p.basics || !p.basics.age) return null;
      return p;
    } catch (e) { return null; }
  }

  function forgetProfile() {
    try { localStorage.removeItem(KEY); } catch (e) { /* storage blocked */ }
    $("savedBar").hidden = true;
    $("delWrap").hidden = !ticks.length;
  }

  function showSaved(ts) {
    const when = new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    $("savedText").textContent = `Saved on this device, ${when}`;
    $("savedBar").hidden = false;
    $("delWrap").hidden = false;
  }

  function fillForms() {
    const b = state.basics, x = state.extras;
    $("name").value = b.name || "";
    setHello(b.name || "");
    const g = b.goal && document.querySelector(`input[name="goal"][value="${b.goal}"]`);
    if (g) g.checked = true;
    $("age").value = b.age; $("height").value = b.height; $("weight").value = b.weight;
    $("activity").value = b.activity; $("steps").value = b.steps;
    [["day", b.activity], ["stepband", b.steps]].forEach(([n, v]) => {
      const el = document.querySelector(`input[name="${n}"][value="${v}"]`);
      if (el) el.checked = true;
    });
    $("waist").value = x.waist || "";
    const al = Array.isArray(x.allergies) ? x.allergies : [];
    document.querySelectorAll('input[name="allergy"]').forEach((c) => { c.checked = al.includes(c.value); });
    $("allergyOther").value = x.allergyOther || "";
    Object.keys(x).forEach((name) => {
      const el = document.querySelector(`input[name="${name}"][value="${x[name]}"]`);
      if (el) el.checked = true;
    });
    syncExtrasVisibility();
    applyShade(x.skin);
  }

  /* ---------- Her picture and shade ---------- */
  // Skin shades of the illustration, very light to deep: [name, swatch colour]. Image n is img/hero-shade-n.webp.
  const SHADES = [
    ["Very light", "#f0d0b8"], ["Light", "#e7bb9b"], ["Light wheat", "#d8a681"], ["Wheat", "#c8916d"],
    ["Tan", "#b47a57"], ["Brown", "#976142"], ["Deep brown", "#75492f"], ["Deep", "#573424"]
  ];
  const shadeSrc = (i) => `img/hero-shade-${i + 1}.webp`;

  // The plan-page picture follows how active she is: a calmer pose for a sitting day,
  // a more active one for a day on her feet. Add a set to READY_SETS once its 8 images are in img/;
  // until then, and if an image fails to load, the main picture stands in.
  const POSE_SET = { desk: "calm", mixed: "hero", feet: "active", heavy: "active" };
  const READY_SETS = new Set(["hero", "calm", "active"]);
  const missingSets = new Set();
  const poseSet = () => {
    const set = POSE_SET[state.basics && state.basics.activity] || "hero";
    return READY_SETS.has(set) && !missingSets.has(set) ? set : "hero";
  };
  const poseSrc = (i) => `img/${poseSet()}-shade-${i + 1}.webp`;
  const ART_ALT = {
    hero: "A woman kneeling on a yoga mat in a bright gym, lacing her sneaker before a workout.",
    calm: "A woman sitting cross-legged on a mat, stretching one arm over her head.",
    active: "A woman in a squat, holding a light dumbbell in each hand.",
    music: "A woman dancing with headphones on, one knee up and one arm in the air.",
    walk: "A woman walking briskly in sneakers."
  };
  // One picture for each question: her goal, her usual day, her steps.
  const STEP_SETS = ["active", "music", "walk"];
  let stepNow = -1, stepTimer = 0;
  const stepSrc = (set, i) => `img/${set}-shade-${i + 1}.webp`;
  function preloadSteps(i) { STEP_SETS.forEach((set) => { const im = new Image(); im.src = stepSrc(set, i); }); }
  function setStepArt(k, instant) {
    const set = STEP_SETS[k], img = $("stepImg"), src = stepSrc(set, state.extras.skin);
    stepNow = k;
    clearTimeout(stepTimer);
    const put = () => {
      $("stepArt").dataset.set = set;
      img.setAttribute("src", src);
      img.setAttribute("alt", ART_ALT[set]);
      img.classList.remove("out");
    };
    if (instant || !img.getAttribute("src") || img.getAttribute("src") === src) { put(); return; }
    img.classList.add("out");
    stepTimer = setTimeout(put, 160);
  }
  $("poseImg").addEventListener("error", () => {
    const set = poseSet();
    if (set === "hero") return;
    missingSets.add(set);
    $("poseArt").dataset.set = "hero";
    $("poseImg").setAttribute("src", poseSrc(state.extras.skin));
    $("poseImg").setAttribute("alt", ART_ALT.hero);
  });
  $("stepImg").addEventListener("error", () => {
    const img = $("stepImg");
    if ((img.getAttribute("src") || "").includes("hero-")) return;
    $("stepArt").dataset.set = "hero";
    img.setAttribute("src", shadeSrc(state.extras.skin));
    img.setAttribute("alt", ART_ALT.hero);
  });
  const swatches = SHADES.map((s, i) =>
    `<button type="button" class="sw" data-i="${i}" style="--c:${s[1]}" aria-label="${s[0]}" aria-pressed="false"></button>`).join("");
  $("shadesHero").innerHTML = swatches;
  $("shadesPose").innerHTML = swatches;

  let othersLoaded = false;
  function loadOtherShades() {
    if (othersLoaded) return;
    othersLoaded = true;
    SHADES.forEach((s, i) => {
      const im = new Image(); im.src = shadeSrc(i);
      if (poseSet() !== "hero") { const pm = new Image(); pm.src = poseSrc(i); }
    });
  }

  // Tapping her opens the shades next to her; picking one closes them.
  [["heroArt", "shadesHero"], ["poseArt", "shadesPose"]].forEach(([art, row]) => {
    $(art).addEventListener("click", () => {
      const open = $(row).hidden;
      $(row).hidden = !open;
      $(art).setAttribute("aria-expanded", String(open));
      if (open) {
        loadOtherShades();
        const cur = $(row).querySelector('[aria-pressed="true"]');
        if (cur) cur.focus({ preventScroll: true });
      }
    });
  });

  function applyShade(i) {
    i = Number.isInteger(+i) && SHADES[+i] ? +i : DEFAULT_SHADE;
    const src = shadeSrc(i);
    if ($("heroImg").getAttribute("src") !== src) $("heroImg").setAttribute("src", src);
    const pose = poseSrc(i);
    $("poseArt").dataset.set = poseSet();
    if ($("poseImg").getAttribute("src") !== pose) $("poseImg").setAttribute("src", pose);
    $("poseImg").setAttribute("alt", ART_ALT[poseSet()]);
    document.querySelectorAll(".sw").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
    state.extras.skin = i;
    if (stepNow >= 0) setStepArt(stepNow, true);
  }

  document.querySelectorAll(".shades").forEach((g) => g.addEventListener("click", (e) => {
    const b = e.target.closest(".sw");
    if (!b) return;
    applyShade(b.dataset.i);
    if (state.basics) saveProfile();
    g.hidden = true;
    const art = g.previousElementSibling;
    art.setAttribute("aria-expanded", "false");
    art.focus({ preventScroll: true });
  }));
  applyShade(typeof window.MW_SHADE === "number" ? window.MW_SHADE : DEFAULT_SHADE);

  /* ---------- Streak: ticked days, saved on this device ---------- */
  const SKEY = "movewell.streak.v1";
  let ticks = loadTicks();

  function dayKey(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function addDays(d, n) { const c = new Date(d.getFullYear(), d.getMonth(), d.getDate()); c.setDate(c.getDate() + n); return c; }

  function loadTicks() {
    try {
      const t = JSON.parse(localStorage.getItem(SKEY) || "null");
      return t && Array.isArray(t.days) ? t.days.filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k)) : [];
    } catch (e) { return []; }
  }
  function saveTicks() {
    if (!$("remember").checked) return;
    try { localStorage.setItem(SKEY, JSON.stringify({ days: ticks })); } catch (e) { /* storage blocked */ }
  }

  function streaks(now) {
    const set = new Set(ticks);
    let d = set.has(dayKey(now)) ? now : addDays(now, -1);
    let current = 0;
    while (set.has(dayKey(d))) { current++; d = addDays(d, -1); }
    let best = 0, run = 0, prev = null;
    ticks.slice().sort().forEach((k) => {
      const [y, m, dd] = k.split("-").map(Number);
      const day = new Date(y, m - 1, dd);
      run = prev && dayKey(addDays(prev, 1)) === k ? run + 1 : 1;
      best = Math.max(best, run);
      prev = day;
    });
    return { current, best };
  }

  function renderStreak() {
    const now = new Date();
    const today = dayKey(now);
    const done = ticks.includes(today);
    const { current, best } = streaks(now);
    $("streakNow").textContent = current;
    $("streakBest").textContent = `Best ${best}`;
    $("streakBest").hidden = best < 2 || best === current;
    const tb = $("tickBtn");
    if (tb) {
      tb.textContent = done ? "Ticked ✓ Tap to undo" : "Tick today";
      tb.setAttribute("aria-pressed", String(done));
      tb.classList.toggle("on", done);
    }
    for (let i = 0; i < 7; i++) { const l = $(`dvt${i}l`); if (l) l.textContent = trackPart(i).line; }
    let dots = "";
    for (let i = 6; i >= 0; i--) {
      const d = addDays(now, -i);
      const on = ticks.includes(dayKey(d));
      const label = d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
      dots += `<li class="${on ? "on" : ""}${i === 0 ? " today" : ""}" title="${label}"><span class="sr-only">${label}: ${on ? "ticked" : "not ticked"}</span><i></i><small>${DAYS[(d.getDay() + 6) % 7][0]}</small></li>`;
    }
    $("streakDots").innerHTML = dots;
    let line = "Tick today in today's row. Rest days count too.";
    if (done) line = current > 1 ? `${current} days in a row. Lovely.` : "Day one done. See you tomorrow.";
    else if (current > 0) line = "Tick today to keep it going.";
    else if (ticks.length) line = "A gap is fine. Tick today to start fresh.";
    $("streakLine").textContent = line;
    $("trackLine").textContent = done
      ? (current > 1 ? `${current} day streak · ticked today` : "Ticked today")
      : current > 0 ? `${current} day streak · tick today` : "Tick each day you show up";
    // Highlight today's row in the week.
    const idx = (now.getDay() + 6) % 7;
    document.querySelectorAll("#week > li").forEach((li) => li.classList.toggle("today", +li.dataset.i === idx));
    $("delWrap").hidden = !($("savedBar").hidden === false || ticks.length);
  }

  function toggleTick() {
    const today = dayKey(new Date());
    ticks = ticks.includes(today) ? ticks.filter((k) => k !== today) : ticks.concat(today);
    saveTicks();
    renderStreak();
  }

  // Track part of a day: today has the tick button, other days show how they went.
  function trackPart(i) {
    const now = new Date();
    const idx = (now.getDay() + 6) % 7;
    const on = ticks.includes(dayKey(addDays(now, i - idx)));
    if (i === idx) {
      return {
        line: on ? "Ticked today ✓" : "Not ticked yet",
        body: `<button type="button" class="btn tick small${on ? " on" : ""}" id="tickBtn" aria-pressed="${on}">${on ? "Ticked ✓ Tap to undo" : "Tick today"}</button>
          <p class="hint-s">Done for the day? Tick it. Rest days count too.</p>`
      };
    }
    if (i < idx) return { line: on ? "Ticked ✓" : "Not ticked", body: `<p class="hint-s">${on ? "You showed up. Nice." : "No tick. That's fine, today counts more."}</p>` };
    return { line: "Tick it on the day", body: `<p class="hint-s">Come back on the day to tick it.</p>` };
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && state.basics) renderStreak(); });

  $("forget").addEventListener("click", () => { $("delAsk").hidden = false; $("delYes").focus(); });
  $("delNo").addEventListener("click", () => { $("delAsk").hidden = true; });
  $("delYes").addEventListener("click", () => {
    forgetProfile();
    ticks = [];
    try { localStorage.removeItem(SKEY); localStorage.removeItem(GKEY); } catch (e) { /* storage blocked */ }
    $("groceryList").querySelectorAll("input:checked").forEach((c) => { c.checked = false; });
    $("delAsk").hidden = true;
    renderStreak();
  });

  /* ---------- Onboarding: name, then one question per screen ---------- */
  const goalName = (k) => (GOALS.find((g) => g[0] === k) || [])[1] || "";

  const ICON = {
    core: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.8"/>',
    fit: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    clean: '<path d="M5 19C5 11 11 5 19 5c0 8-6 14-14 14zM5 19l7-7"/>',
    lose: '<path d="M3 7l6 6 4-4 8 8M21 11v6h-6"/>',
    strength: '<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',
    ease: '<path d="M3 14c3-5 6-5 9 0s6 5 9 0M3 19h18"/>',
    walk: '<path d="M5 12h12M13 7l5 5-5 5"/>',
    stretch: '<path d="M3 14c3-5 6-5 9 0s6 5 9 0M3 19h18"/>',
    cardio: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    rest: '<path d="M20 13.5A8 8 0 1 1 10.5 4a6.5 6.5 0 0 0 9.5 9.5z"/>'
  };
  ICON.strengthDay = ICON.strength; ICON.coreDay = ICON.core;
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

  $("goalGrid").insertAdjacentHTML("beforeend", GOALS.map((g) =>
    `<label class="goal"><input type="radio" name="goal" value="${g[0]}" />${svg(g[0])}<b>${esc(g[1])}</b></label>`).join(""));

  const QS = ["q1", "q2", "q3"];
  let q = 0;

  function bar(pct) {
    $("bar").hidden = pct === null;
    if (pct !== null) $("bar").firstElementChild.style.width = pct + "%";
  }

  function show(id) {
    ["welcome", "step1", "results"].forEach((k) => { $(k).hidden = k !== id; });
    $(id).classList.remove("fade-in");
    void $(id).offsetWidth;
    $(id).classList.add("fade-in");
    if (id === "welcome") bar(null);
    if (id === "results") bar(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goQ(i) {
    q = Math.max(0, Math.min(QS.length - 1, i));
    QS.forEach((id, j) => { $(id).hidden = j !== q; });
    $(QS[q]).classList.remove("fade-in");
    void $(QS[q]).offsetWidth;
    $(QS[q]).classList.add("fade-in");
    $("formError").hidden = true;
    setStepArt(q);
    bar(((q + 1) / (QS.length + 1)) * 100);
    const f = $(QS[q]).querySelector("input:checked, input");
    if (f) f.focus({ preventScroll: true });
  }

  function setHello(name) {
    $("hello").innerHTML = (name ? `Hi ${esc(name)}. Your ` : "Hi! Your ") + '<span class="hl">goal</span>?';
  }

  $("nameForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("name").value.replace(/\s+/g, " ").trim();
    const err = $("nameError");
    if (!name) { err.textContent = "A name or nickname, please."; err.hidden = false; $("name").focus(); return; }
    const msg = bodyError();
    if (msg) { err.textContent = msg; err.hidden = false; return; }
    err.hidden = true;
    $("name").value = name;
    setHello(name);
    preloadSteps(state.extras.skin);
    show("step1");
    goQ(0);
  });

  $("backToName").addEventListener("click", () => {
    if (q > 0) goQ(q - 1);
    else { show("welcome"); $("name").focus({ preventScroll: true }); }
  });

  // A tap answers the question and moves on (a tap on the same answer does too).
  document.querySelectorAll('input[name="goal"]').forEach((el) => el.addEventListener("click", () => setTimeout(() => goQ(1), 180)));
  document.querySelectorAll('input[name="day"]').forEach((el) => el.addEventListener("click", () => {
    $("activity").value = el.value; setTimeout(() => goQ(2), 180);
  }));
  document.querySelectorAll('input[name="stepband"]').forEach((el) => el.addEventListener("click", () => {
    $("steps").value = el.value;
    setTimeout(() => $("basics").dispatchEvent(new Event("submit", { cancelable: true })), 180);
  }));

  function bodyError() {
    const age = parseFloat($("age").value), height = parseFloat($("height").value), weight = parseFloat($("weight").value);
    if (!age || !height || !weight) return "Height, weight and age, please.";
    if (age < 18) return "Made for adults (18+). For teens, a doctor or coach is the best guide.";
    if (age > 90) return "Double-check that age?";
    if (height < 120 || height > 210) return "Height in cm, like 160.";
    if (weight < 30 || weight > 200) return "Weight in kg, like 58.";
    return "";
  }

  function showError(msg) { $("formError").textContent = msg; $("formError").hidden = false; }

  $("basics").addEventListener("submit", (e) => {
    e.preventDefault();
    const age = parseFloat($("age").value);
    const height = parseFloat($("height").value);
    const weight = parseFloat($("weight").value);
    const activity = $("activity").value;
    const steps = $("steps").value;
    const goal = (document.querySelector('input[name="goal"]:checked') || {}).value;
    const name = $("name").value.replace(/\s+/g, " ").trim();

    if (!goal) { goQ(0); showError("Pick a goal."); return; }
    const bodyMsg = bodyError();
    if (bodyMsg) { show("welcome"); $("nameError").textContent = bodyMsg; $("nameError").hidden = false; return; }
    if (!activity) { goQ(1); showError("Pick one."); return; }
    if (!steps) { goQ(2); showError("Pick one."); return; }
    $("formError").hidden = true;

    state.basics = { name, goal, age, height, weight, activity, steps };
    if (!$("remember").checked) forgetProfile();
    render();
    saveProfile();
    show("results");
  });

  $("editBasics").addEventListener("click", () => { show("welcome"); $("name").focus({ preventScroll: true }); });

  $("startOver").addEventListener("click", () => {
    $("nameForm").reset();
    $("basics").reset();
    $("extras").reset();
    state.basics = null;
    state.extras = Object.assign({}, DEFAULT_EXTRAS);
    forgetProfile();
    syncExtrasVisibility();
    applyShade(DEFAULT_SHADE);
    $("moreBox").open = false;
    $("moreAll").open = false;
    setHello("");
    show("welcome");
  });

  /* ---------- Step 2 (optional) ---------- */
  function readExtras() {
    const val = (name) => (document.querySelector(`input[name="${name}"]:checked`) || {}).value;
    state.extras = {
      place: val("place"),
      diet: val("diet"),
      nonveg: val("nonveg"),
      dairy: val("diet") === "vegan" ? "no" : val("dairy"),
      cycle: val("cycle"),
      waist: $("waist").value,
      allergies: [...document.querySelectorAll('input[name="allergy"]:checked')].map((c) => c.value),
      allergyOther: $("allergyOther").value.trim().slice(0, 60),
      skin: state.extras.skin
    };
  }

  function syncExtrasVisibility() {
    const diet = (document.querySelector('input[name="diet"]:checked') || {}).value;
    $("nonvegBox").hidden = diet !== "nonveg";
    $("dairyBox").hidden = diet === "vegan";
  }

  $("extras").addEventListener("change", syncExtrasVisibility);
  $("extras").addEventListener("submit", (e) => {
    e.preventDefault();
    readExtras();
    render();
    saveProfile();
    $("moreBox").open = false;
    $("results").scrollIntoView({ behavior: "smooth" });
  });

  /* ---------- Calculations ---------- */
  function levelFor(b) {
    const a = { desk: 0, mixed: 1, feet: 2, heavy: 2 }[b.activity];
    const s = { low: 0, some: 1, good: 2, high: 3 }[b.steps];
    let level = a + s <= 1 ? "starting" : a + s <= 3 ? "building" : "active";
    if (b.age >= 55 && level === "active") level = "building";
    return level;
  }

  function numbers(b, x, level) {
    const goal = b.goal;
    const m = b.height / 100;
    const bmi = b.weight / (m * m);
    // Mifflin-St Jeor equation for women
    const bmr = 10 * b.weight + 6.25 * b.height - 5 * b.age - 161;
    let factor = { desk: 1.2, mixed: 1.35, feet: 1.45, heavy: 1.6 }[b.activity];
    factor += { low: 0, some: 0.05, good: 0.1, high: 0.15 }[b.steps];
    factor = Math.min(factor, 1.75);
    const maintain = bmr * factor;

    let target, targetLabel;
    const floor = Math.max(1400, bmr * 1.1);
    let goalNote = "";
    if (bmi < 18.5) {
      target = [maintain + 150, maintain + 300];
      targetLabel = "set to gently gain";
      if (goal === "lose") goalNote = "Your BMI is below the healthy range, so we won't help you lose weight. Worried about it? A doctor is the right person to ask.";
    } else if (goal === "strength" && bmi < 25) {
      target = [maintain - 100, maintain + 100];
      targetLabel = "set to fuel your strength work";
    } else if (bmi >= 23 || (goal === "lose" && bmi >= 21)) {
      target = [Math.max(floor, maintain - 400), Math.max(floor, maintain - 250)];
      targetLabel = "set for slow, steady fat loss";
    } else {
      target = [maintain - 100, maintain + 100];
      targetLabel = "set to keep you steady";
      if (goal === "lose") goalNote = "You're already in the healthy range, so no calorie cut. Strength and walks will make you feel firmer.";
    }
    // Never below 1,200 kcal a day, whatever the formula says for a very small frame.
    target = target.map((n) => round(Math.max(n, 1200), 50));
    if (target[0] === target[1]) target[1] += 100;

    // Protein: ICMR-NIN 2020 RDA, 0.83 g per kg body weight a day for adults, not scaled by activity.
    // Above a BMI of 25 it is worked on the weight for a BMI of 25, so the figure stays sensible.
    const refWeight = Math.min(b.weight, 25 * m * m);
    const protein = Math.round(refWeight * 0.83);
    const waist = parseFloat(x.waist) || 0;

    let water = b.weight * 0.033;
    if (b.activity === "feet" || b.activity === "heavy") water += 0.4;
    water = Math.min(Math.max(water, 1.8), 3.5);

    const stepGoal = {
      low: { now: "5,000", next: "Steps: add about 1,000 every week or two until you reach 7,000 to 8,000." },
      some: { now: "7,000", next: "Steps: then build towards 8,000 to 10,000 at your own pace." },
      good: { now: "8–10k", next: "Steps: you already move well, so strength matters more than more steps." },
      high: { now: "10k+", sub: "keep it up", next: "Steps: you move a lot, so strength and rest matter more than more steps." }
    }[b.steps];

    const targetShort = { "set to gently gain": "to gain gently", "set to fuel your strength work": "to fuel strength", "set for slow, steady fat loss": "for slow fat loss", "set to keep you steady": "to stay steady" }[targetLabel];
    return { bmi, maintain: round(maintain, 50), target, targetLabel, targetShort, protein, water, stepGoal, waist, goalNote };
  }

  function bmiWords(bmi) {
    if (bmi < 18.5) return "below healthy";
    if (bmi < 23) return "healthy (Indian range)";
    if (bmi < 25) return "overweight (Indian range)";
    return "obese (Indian range)";
  }

  /* ---------- Render ---------- */
  const KIND = {
    walk: "walk", treadmill: "walk", desk: "stretch", standing: "stretch", cyp: "stretch", cramps: "stretch",
    pilates: "core", hiit: "cardio", beginner: "strength", lowimpact: "strength", weights: "strength", dumbbells: "strength", gymBasics: "strength"
  };
  const KIND_LABEL = { walk: "Walk", stretch: "Yoga", core: "Core", cardio: "Cardio", strength: "Strength", rest: "Rest" };

  function render() {
    const b = state.basics;
    if (!b) return;
    const x = state.extras;
    const level = levelFor(b);
    const n = numbers(b, x, level);
    applyShade(x.skin); // picks the plan-page picture for her activity

    // Heading
    $("planTitle").innerHTML = (b.name ? `${esc(b.name)}'s ` : "Your ") + '<span class="hl">plan</span>';
    $("goalKicker").textContent = b.goal ? goalName(b.goal) : "Your plan";

    // Big numbers
    $("stats").innerHTML = [
      stat("kcal a day", `${fmt(n.target[0])}–${fmt(n.target[1])}`, "Eat about this much"),
      stat("protein", `${n.protein} g`, "Spread over your meals"),
      stat("water", `${n.water.toFixed(1)} L`, "Sip through the day"),
      stat("steps", n.stepGoal.now, "Your daily target")
    ].join("");
    $("bmiLine").textContent = `BMI ${n.bmi.toFixed(1)}, ${bmiWords(n.bmi)}. Energy is ${n.targetLabel}.`;
    $("goalNote").textContent = n.goalNote;
    $("goalNote").hidden = !n.goalNote;
    $("snapshotNote").textContent =
      `${n.stepGoal.next} BMI uses the Asian Indian ranges (healthy is 18.5 to 22.9). It's a rough guide: it can't see muscle.`;
    const wn = $("waistNote");
    if (n.waist >= 80) {
      wn.textContent = `Waist ${n.waist} cm is over the 80 cm mark. Strength, walks and less maida help.`;
      wn.hidden = false;
    } else if (n.waist > 0) {
      wn.textContent = `Waist ${n.waist} cm, under the 80 cm mark. Nice.`;
      wn.hidden = false;
    } else { wn.hidden = true; }

    // Week
    const plan = PLANS[level][x.place === "gym" ? "gym" : "home"].map((row) => row.slice());
    applyGoal(plan, b.goal, x.place === "gym", level);
    const onFeet = b.activity === "feet" || b.activity === "heavy";
    plan.forEach((row) => {
      if (onFeet && row[2] === "desk") { row[2] = "standing"; row[1] = row[1].replace("undo the sitting", "rest tired legs").replace("short stretch", "yoga for tired legs"); }
      if (b.age >= 55 && row[2] === "hiit") { row[0] = "Full body"; row[2] = "lowimpact"; row[1] = "Low-impact. Knees say thanks."; }
    });

    const tip = GOAL_TIPS[b.goal];
    $("goalTip").textContent = tip || "";
    $("goalTip").hidden = !tip;
    $("planIntro").textContent = b.activity === "desk" || b.activity === "mixed"
      ? "Desk days: stand up and move for 2 to 3 minutes every hour. Yes, even on rest days."
      : "On your feet all day? Good shoes, stretching and rest days count as training.";

    // Week: each day opens to three parts, Workout, Eat and Track, and each part unfolds on tap.
    const has = mealFlags(x);
    const mealWeek = buildMealWeek((n.target[0] + n.target[1]) / 2, n.protein, has);
    state.week = { plan, mealWeek };
    const todayIdx = (new Date().getDay() + 6) % 7;
    if (state.openDay === undefined) state.openDay = todayIdx;
    $("week").innerHTML = plan.map((row, i) => {
      const kind = row[0] === "Rest" ? "rest" : row[0].startsWith("Walk") ? "walk" : (KIND[row[2]] || "walk");
      const v = row[2] ? VIDEOS[row[2]] : null;
      const mins = v && v.mins ? `${v.mins} min · ` : "";
      const open = state.openDay === i;
      const line = `<span class="line"><b>${esc(row[0])}</b> <span>${mins}${esc(row[1])}</span></span>`;
      return `<li class="k-${kind}${open ? " open" : ""}" data-i="${i}">
        <button type="button" class="cell" data-i="${i}" aria-expanded="${open}" aria-controls="dv${i}"><span class="day">${DAYS[i]}</span>${svg(kind)}${line}<span class="go" aria-hidden="true">+</span></button>
        <div class="dayview" id="dv${i}"${open ? "" : " hidden"}>${dayView(row, v, mealWeek[i], i)}</div>
      </li>`;
    }).join("");
    const tRow = plan[todayIdx];
    const tv = tRow[2] ? VIDEOS[tRow[2]] : null;
    $("workLine").textContent = `All your videos · today: ${tRow[0]}${tv && tv.mins ? `, ${tv.mins} min` : ""}`;
    $("groceryList").innerHTML = groceryHtml(mealWeek, has.dairy);
    $("allergyLine").innerHTML = allergyNote(x, mealWeek, n.protein);
    $("printPlan").innerHTML = printHtml(b, n, x, plan, mealWeek);

    // Videos
    const keys = [];
    plan.forEach((row) => { if (row[2] && !keys.includes(row[2])) keys.push(row[2]); });
    if ((b.activity === "desk" || b.activity === "mixed") && !keys.includes("desk")) keys.push("desk");
    if (onFeet && !keys.includes("standing")) keys.push("standing");
    if ((x.cycle === "regular" || x.cycle === "irregular") && !keys.includes("cramps")) keys.push("cramps");
    if (!keys.includes("cyp")) keys.push("cyp");
    if (x.place === "gym") ["gymBasics", "treadmill"].forEach((k) => { if (!keys.includes(k)) keys.push(k); });

    $("videoIntro").textContent = x.place === "gym"
      ? "Home ones need nothing. Gym ones use dumbbells, weights or a treadmill."
      : "No equipment. A mat or a towel will do.";
    $("videos").innerHTML = keys.map((k) => videoCard(VIDEOS[k])).join("");
    $("hindiYoga").hidden = false;

    // Food
    $("diet").innerHTML = dietHtml(x, n, b);
    $("proteinChips").innerHTML = topProteins(x).map((p) => `<span>${esc(p)}</span>`).join("");

    // Cycle
    const cyc = cycleHtml(x.cycle);
    $("cycleCard").hidden = !cyc;
    $("cycle").innerHTML = cyc || "";
    renderStreak();
  }

  /* ---------- Goal tweaks ---------- */
  const GOAL_TIPS = {
    core: "Core goal: on two other days, finish with 3 rounds of a 30-second plank and 10 slow dead bugs.",
    fit: "Fitness goal: each week, walk a little faster or a little longer.",
    clean: "Eat-clean goal: the moves stay simple. The food section does the heavy lifting.",
    lose: "Gentle loss: walks plus strength, and about half a kilo a week at most.",
    strength: "Strength goal: add a rep or a little weight each week. Protein at every meal.",
    ease: "Ease goal: end every session with five slow breaths. Seriously, it helps."
  };

  // Swap one easier day for the goal's focus, as far as possible from days that already have it.
  function applyGoal(plan, goal, gym, level) {
    const swap = {
      core: { from: ["walk", "hiit", "treadmill"], near: ["pilates"], row: ["Core", "Pilates for core and posture.", "pilates"] },
      strength: {
        from: ["walk", "hiit", "treadmill"], near: ["beginner", "lowimpact", "weights", "dumbbells", "gymBasics"],
        row: gym
          ? (level === "starting" ? ["Weights", "Light, slow, good form.", "weights"] : ["Dumbbells", "Lighter than you think.", "dumbbells"])
          : ["Strength", "Full body. Slow is harder.", level === "starting" ? "lowimpact" : "beginner"]
      },
      ease: { from: ["walk", "hiit", "treadmill"], near: ["cyp", "desk", "standing"], row: ["Yoga", "Slow and gentle. Unclench.", "cyp"] }
    }[goal];
    if (!swap) return;
    const nearIdx = plan.map((r, i) => (swap.near.includes(r[2]) ? i : -1)).filter((i) => i >= 0);
    let best = -1, bestDist = -1;
    plan.forEach((r, i) => {
      if (i === 6 || !swap.from.includes(r[2])) return;
      const dist = nearIdx.length ? Math.min(...nearIdx.map((j) => Math.min(Math.abs(i - j), 7 - Math.abs(i - j)))) : 7;
      if (dist >= bestDist) { best = i; bestDist = dist; }
    });
    // Only swap when it keeps a day between two sessions of the same kind.
    if (best >= 0 && bestDist >= 2) plan[best] = swap.row.slice();
  }

  function mealFlags(x) {
    const vegan = x.diet === "vegan";
    const avoid = allergiesOf(x).tags;
    return {
      dairy: !vegan && x.dairy === "yes" && !avoid.includes("dairy"),
      eggs: x.diet === "nonveg" && x.nonveg !== "chicken" && !avoid.includes("egg"),
      chicken: x.diet === "nonveg" && x.nonveg !== "eggs",
      avoid
    };
  }

  /* ---------- The week on paper (print or save as PDF) ---------- */
  function printHtml(b, n, x, plan, week) {
    const nm = String(b.name || "").trim();
    const head = `<div class="pp-head"><img src="img/logo-wordmark.svg?v=2" alt="WomanUp" width="862" height="194" />
      <h2>${nm ? esc(nm) + "'s week" : "Your week"}</h2>
      <p>${b.goal ? esc(goalName(b.goal)) + " · " : ""}${fmt(n.target[0])}–${fmt(n.target[1])} kcal a day · ${n.protein} g protein · ${n.water.toFixed(1)} L water · ${n.stepGoal.now} steps</p></div>`;
    const days = plan.map((row, i) => {
      const v = row[2] ? VIDEOS[row[2]] : null;
      const mins = v && v.mins ? `, ${v.mins} min` : "";
      const vid = v ? ` Video: ${esc(v.title)} (${esc(v.channel)}).` : "";
      const d = week[i];
      const rows = d.meals.map((m) => `<tr><th>${m.name}</th><td>${esc(m.items.map(sayItem).join(", "))}</td><td>${Math.round(m.p)} g</td></tr>`).join("");
      return `<section class="pp-day"><h3>${DAYS[i]} · ${esc(row[0])}${mins}</h3><p>${esc(row[1])}${vid}</p>
        <table>${rows}</table><p class="pp-tot">About ${fmt(Math.round(d.kcal / 10) * 10)} kcal · ${Math.round(d.p)} g protein</p></section>`;
    }).join("");
    const groc = groceryList(week).map((g) => `<div><h4>${g.group}</h4><ul>${g.items.map((it) => `<li>${esc(it.label)} · ${esc(it.amt)}</li>`).join("")}</ul></div>`).join("");
    const al = allergyNote(x, week, n.protein);
    return `${head}${days}<section class="pp-groc"><h3>Grocery list for the week</h3><div class="pp-gcols">${groc}</div></section>
      ${al}<p class="pp-foot">General wellness guidance, not medical advice. Made with WomanUp: sonumbonweb.github.io/womens-fitness-guide</p>`;
  }
  $("savePdf").addEventListener("click", () => window.print());

  /* ---------- Allergies ---------- */
  const ALLERGY_NAMES = {
    peanut: "peanuts", treenut: "tree nuts", dairy: "dairy", gluten: "gluten", soy: "soy", egg: "eggs", fish: "seafood", sesame: "sesame"
  };
  // Words in the "other" box that we can match to an allergy we already swap for.
  const ALLERGY_WORDS = [
    ["peanut", /peanut|groundnut|moongphali|\bnuts?\b/], ["treenut", /almond|cashew|walnut|pista|hazelnut|pecan|badam|kaju|akhrot|tree ?nut|\bnuts?\b/],
    ["dairy", /milk|dairy|lactose|paneer|curd|dahi|ghee|cheese|butter/], ["gluten", /gluten|wheat|atta|maida|celiac|coeliac|barley|\brye\b/],
    ["soy", /\bsoy|soya|tofu/], ["egg", /\beggs?\b|anda/], ["fish", /fish|prawn|shrimp|shellfish|crab|lobster|seafood/], ["sesame", /sesame|\btil\b/]
  ];
  function allergiesOf(x) {
    const tags = (Array.isArray(x.allergies) ? x.allergies : []).filter((t) => ALLERGY_NAMES[t]);
    const other = String(x.allergyOther || "").toLowerCase();
    let unmatched = [];
    if (other) {
      other.split(/[,;/]| and /).map((w) => w.trim()).filter(Boolean).forEach((w) => {
        const hits = ALLERGY_WORDS.filter(([, re]) => re.test(w)).map(([t]) => t);
        hits.forEach((t) => { if (!tags.includes(t)) tags.push(t); });
        if (!hits.length) unmatched.push(w);
      });
    }
    return { tags, unmatched };
  }
  const listJoin = (a) => a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a[0] || "";
  // One quiet note for the Eat section: what we swapped, anything we couldn't, and protein if it ran short.
  function allergyNote(x, week, protein) {
    const { tags, unmatched } = allergiesOf(x);
    if (!tags.length && !unmatched.length) return "";
    const lines = [];
    if (tags.length) lines.push(`No ${esc(listJoin(tags.map((t) => ALLERGY_NAMES[t])).replace(/ and ([^,]*)$/, " or $1"))} in your meals or grocery list. We swapped in Indian alternatives.`);
    if (unmatched.length) lines.push(`We can't swap out ${esc(listJoin(unmatched.map((w) => `“${w}”`)))} for you, so check your meals for it.`);
    const short = week.filter((d) => d.p < protein * 0.95).length;
    if (short) lines.push(`With these swaps, ${short === 7 ? "most days come" : short === 1 ? "one day comes" : short + " days come"} in a little under your protein. An extra katori of dal${tags.includes("soy") ? "" : " or tofu"} or a sattu drink helps.`);
    lines.push("Not medical advice. With a severe allergy, check with your doctor and read labels.");
    return `<p class="allergy-note">${lines.join(" ")}</p>`;
  }

  const PART_IC = {
    work: '<path d="M7 7.5v9M17 7.5v9M4 10v4M20 10v4M7 12h10"/>',
    eat: '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 20h8"/><path d="M9.5 8c-.8-1 .8-2 0-3.5M14.5 8c-.8-1 .8-2 0-3.5"/>',
    track: '<rect x="4" y="5" width="16" height="15" rx="3.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/><path d="m9 15 2 2 4-4"/>'
  };
  function part(k, i, label, line, body) {
    const id = `dv${k[0]}${i}`;
    return `<div class="part p-${k}">
      <button type="button" class="part-btn" aria-expanded="false" aria-controls="${id}"><span class="part-ic" aria-hidden="true"><svg viewBox="0 0 24 24">${PART_IC[k]}</svg></span><span class="part-t"><b>${label}</b><span class="part-l" id="${id}l">${line}</span></span><span class="go" aria-hidden="true">+</span></button>
      <div class="part-panel" id="${id}" role="region" aria-label="${DAYS[i]} ${label}"><div class="fold-in"><div class="part-body">${body}</div></div></div>
    </div>`;
  }
  function dayView(row, v, day, i) {
    const mins = v && v.mins ? `${v.mins} min` : "";
    const move = `<div class="dv-move"><p><b>${esc(row[0])}</b>${mins ? ` · ${mins}` : ""}. ${esc(row[1])}</p>${v
      ? `<a class="btn primary small" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">Follow along ▶</a>`
      : ""}</div>`;
    const meals = day.meals.map((m) => `<li><span class="mn">${m.name}</span><span class="mi">${esc(m.items.map(sayItem).join(", "))}</span><span class="mp">${Math.round(m.p)} g</span></li>`).join("");
    const t = trackPart(i);
    return `<div class="parts">
      ${part("work", i, "Workout", esc(row[0] + (mins ? ` · ${mins}` : "")), move)}
      ${part("eat", i, "Eat", `about ${fmt(Math.round(day.kcal / 10) * 10)} kcal · ${Math.round(day.p)} g protein`, `<ul class="dv-meals">${meals}</ul>`)}
      ${part("track", i, "Track", t.line, t.body)}
    </div>`;
  }

  // Grocery list for the week, with ticks kept on this device for the current week.
  const GKEY = "movewell.grocery.v1";
  const weekStart = () => { const d = new Date(); return dayKey(addDays(d, -((d.getDay() + 6) % 7))); };
  function loadGot() {
    try {
      const g = JSON.parse(localStorage.getItem(GKEY) || "null");
      return g && g.week === weekStart() && Array.isArray(g.got) ? g.got : [];
    } catch (e) { return []; }
  }
  function saveGot(got) {
    if (!$("remember").checked) return;
    try { localStorage.setItem(GKEY, JSON.stringify({ week: weekStart(), got })); } catch (e) { /* storage blocked */ }
  }
  function groceryHtml(week, dairy) {
    const got = loadGot();
    return groceryList(week).map((g) => `<h4>${g.group}</h4><ul class="groc">${g.items.map((it) =>
      `<li><label><input type="checkbox" data-k="${it.key}"${got.includes(it.key) ? " checked" : ""} /> ${esc(it.label)} <span class="muted-inline">${it.amt}</span></label></li>`).join("")}</ul>`).join("")
      + `<p class="note">Plus cooking oil${dairy ? " or ghee" : ""}, about 150 ml for the week, and your usual masalas.</p>`;
  }
  $("groceryList").addEventListener("change", () => {
    saveGot([...$("groceryList").querySelectorAll("input:checked")].map((c) => c.dataset.k));
  });

  // One day open at a time. Inside a day, Workout, Eat and Track each unfold on tap.
  $("week").addEventListener("click", (e) => {
    if (e.target.closest("#tickBtn")) { toggleTick(); return; }
    const pb = e.target.closest(".part-btn");
    if (pb) {
      const open = pb.getAttribute("aria-expanded") !== "true";
      pb.setAttribute("aria-expanded", String(open));
      pb.closest(".part").classList.toggle("open", open);
      return;
    }
    const btn = e.target.closest("button.cell");
    if (!btn) return;
    const i = +btn.dataset.i;
    state.openDay = state.openDay === i ? -1 : i;
    $("week").querySelectorAll(":scope > li").forEach((li, j) => {
      const open = state.openDay === j;
      li.classList.toggle("open", open);
      li.querySelector("button.cell").setAttribute("aria-expanded", String(open));
      li.querySelector(".dayview").hidden = !open;
    });
  });

  // Eat, Workout and Track: each row unfolds on tap.
  document.querySelectorAll(".fold-btn").forEach((btn) => btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", String(open));
    btn.closest(".fold").classList.toggle("open", open);
  }));

  function stat(k, v, todo) {
    return `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div><div class="do">${todo}</div></div>`;
  }

  // Four short protein picks for the plate, matched to how she eats.
  function topProteins(x) {
    const vegan = x.diet === "vegan";
    const dairy = !vegan && x.dairy === "yes";
    const eggs = x.diet === "nonveg" && x.nonveg !== "chicken";
    const chicken = x.diet === "nonveg" && x.nonveg !== "eggs";
    const out = [];
    if (chicken) out.push("Chicken");
    if (eggs) out.push("Eggs");
    if (dairy) out.push("Paneer", "Curd");
    const no = mealFlags(x);
    out.push("Dal", "Chana", ...(no.avoid.includes("soy") ? ["Sattu", "Sprouts"] : ["Tofu", "Soya"]));
    return out.filter((p) => !(no.avoid.includes("egg") && p === "Eggs") && !(no.avoid.includes("dairy") && (p === "Paneer" || p === "Curd"))).slice(0, 4);
  }

  function videoCard(v) {
    const mins = v.mins ? ` · ${v.mins} min` : "";
    const where = v.place === "gym" ? '<span class="badge gym">Gym</span>' : '<span class="badge home">Home</span>';
    return `<a class="video" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">
      <div class="thumb"><img loading="lazy" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" /><div class="play"><span>▶</span></div></div>
      <div class="body">
        <div class="title">${esc(v.title)}</div>
        <div class="meta">${esc(v.channel)}${mins}</div>
        ${where}<span class="badge lvl">${esc(v.level)}</span>
      </div>
    </a>`;
  }

  const more = (title, body, open) => `<details class="mini"${open ? " open" : ""}><summary>${title}</summary>${body}</details>`;
  const list = (items) => `<ul class="clean">${items.map((t) => `<li>${t}</li>`).join("")}</ul>`;

  function dietHtml(x, n, b) {
    const vegan = x.diet === "vegan";
    const avoid = mealFlags(x).avoid;
    const dairy = !vegan && x.dairy === "yes" && !avoid.includes("dairy");
    const eggs = x.diet === "nonveg" && (x.nonveg === "eggs" || x.nonveg === "both") && !avoid.includes("egg");
    const chicken = x.diet === "nonveg" && (x.nonveg === "chicken" || x.nonveg === "both");

    const ateEggs = x.diet === "nonveg" && x.nonveg !== "chicken";
    let pattern = vegan ? "Vegan" : x.diet === "veg" ? "Vegetarian" : chicken && ateEggs ? "Chicken and eggs" : chicken ? "Chicken, no eggs" : "Eggs, no chicken";
    pattern += vegan ? "" : dairy ? ", with dairy" : ", no dairy";
    const allergic = avoid.filter((t) => t !== "dairy" && (t !== "egg" || ateEggs));
    if (allergic.length) pattern += ", no " + listJoin(allergic.map((t) => ALLERGY_NAMES[t]));

    let proteins = [];
    if (chicken) proteins = proteins.concat(PROTEIN.chicken);
    if (eggs) proteins = proteins.concat(PROTEIN.eggs);
    if (dairy) proteins = proteins.concat(PROTEIN.dairy);
    else proteins = proteins.concat(PROTEIN.noDairySwap);
    proteins = proteins.concat(PROTEIN.plant);
    // Leave out what she's allergic to.
    const BAD = { soy: /soy|tofu/i, peanut: /peanut/i, treenut: /nuts/i, sesame: /sesame|til\b/i };
    proteins = proteins.map((p) => (avoid.includes("peanut") || avoid.includes("treenut")) && /Peanuts, seeds and nuts/.test(p) ? "Pumpkin and sunflower seeds" : p)
      .filter((p) => !avoid.some((a) => BAD[a] && BAD[a].test(p)));
    if (avoid.includes("soy") && !dairy) proteins.push("Sattu drink");


    const quick = [];
    if (vegan) quick.push("Vegan? Ask your doctor about B12. Food alone rarely covers it.");
    else if (!dairy) quick.push(`No dairy? Get calcium from ${listJoin(["ragi", !avoid.includes("sesame") && "til", !avoid.includes("soy") && "tofu and fortified soy milk", "greens"].filter(Boolean))}.`);
    if (!chicken && !eggs) quick.push("Dal plus roti or rice makes a complete protein.");
    quick.push("Chai and coffee an hour away from meals. They block iron.");

    if (avoid.includes("gluten")) quick.push("No gluten? Jowar, bajra and ragi rotis, rice, millets and poha all work.");
    const goalClean = b.goal === "clean" || b.goal === "lose";
    return `
      <p class="sub"><span class="tagline">${esc(pattern)}</span>${x.diet === "veg" && x.dairy === "yes" ? ` <span class="muted-inline">Not you? Tap Personalise.</span>` : ""}</p>
      <h4>Protein ideas</h4>
      <div class="chips">${proteins.map((p) => `<span>${esc(p)}</span>`).join("")}</div>
      ${list(quick.map(esc))}
      <p class="note">No calorie counting needed. Regular meals, protein each time, fewer fried snacks. And no crash diets, please.</p>
      <div class="deeper">
        ${more("Eat-clean basics", list(EAT_CLEAN.map(esc)), goalClean)}
        ${icmrDay(b, dairy, eggs, chicken, avoid)}
        ${lowOn(vegan, dairy, eggs, chicken, avoid)}
        ${more("Swaps from across India", list(SWAPS.map((r) => `<strong>${esc(r[0])}:</strong> ${esc(r[1])}`)))}
        ${more("Fasting and festival days", list(FASTING.map(esc)))}
      </div>
    `;
  }

  function icmrDay(b, dairy, eggs, chicken, avoid) {
    const active = b.activity !== "desk";
    const d = active ? ICMR_DAY.moderate : ICMR_DAY.sedentary;
    const rows = d.rows.map((r) => {
      let [name, amt, looks] = r;
      if (name === "Milk or curd" && !dairy) {
        if (avoid.includes("soy")) { name = "Calcium foods"; amt = "daily"; looks = "ragi, greens, sattu and rajma, since milk and soy are out"; }
        else name = "Fortified soy milk or soy curd";
      }
      if (name === "Pulses and beans" && (eggs || chicken)) { looks += `. Swap some for ${eggs && chicken ? "an egg or some chicken" : eggs ? "an egg" : "some chicken"}`; }
      return `<strong>${esc(name)}:</strong> ${esc(amt)} <span class="muted-inline">(${esc(looks)})</span>`;
    });
    return more("Your day by food group (ICMR-NIN)",
      `<p class="note">For ${active ? "a moderately active" : "a mostly sitting"} woman of about 55 kg: ${d.kcal} kcal, ${d.protein} g protein. Raw weights; the everyday sizes are our rough guide.</p>${list(rows)}`);
  }

  function lowOn(vegan, dairy, eggs, chicken, avoid) {
    const animal = [dairy && "milk, curd and paneer", eggs && "eggs", chicken && "chicken"].filter(Boolean);
    const join = (a) => a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a[0];
    const b12 = vegan || !animal.length
      ? "Mostly from animal foods, so ask your doctor about a test or supplement."
      : "From " + join(animal) + "." + (!eggs && !chicken ? " Have dairy daily." : "");
    const items = [
      `<strong>Iron (29 mg):</strong> 57% of Indian women are anaemic. Dals, greens, ragi, dates and jaggery, with lemon or amla${eggs || chicken ? ", plus " + join([eggs && "eggs", chicken && "chicken"].filter(Boolean)) : ""}.`,
      `<strong>B12 (2.2 µg):</strong> ${b12}`,
      "<strong>Vitamin D (600 IU):</strong> sunlight on your skin, regularly.",
      `<strong>Calcium (1,000 mg):</strong> ${(dairy ? ["milk", "curd", "paneer", "ragi", !avoid.includes("sesame") && "til"]
        : ["ragi", !avoid.includes("sesame") && "til", !avoid.includes("soy") && "calcium-set tofu", !avoid.includes("soy") && "fortified soy milk", "greens"]).filter(Boolean).join(", ")}.`
    ];
    return more("What Indian women often run low on",
      list(items) + `<p class="note">Daily amounts are ICMR-NIN's. A yearly blood test for haemoglobin, B12 and vitamin D is worth asking about. Supplements only on a doctor's advice.</p>`);
  }

  function cycleHtml(c) {
    if (c === "regular") {
      return `
        <div class="phases">
          <div><b>On your period</b>Walks and yoga. Rest if you need it.</div>
          <div><b>Week after</b>Often your strongest. Push a little.</div>
          <div><b>Week before</b>Go easier. Sleep more.</div>
        </div>
        <p class="note">Heavy periods? Lean on iron foods, and mention very heavy or painful ones to a doctor.</p>`;
    }
    if (c === "irregular") {
      return `
        <p class="callout warm">Worth a chat with a gynaecologist. Stress, weight changes, thyroid or PCOS can all play a part, and only a doctor can tell which.</p>
        <p class="note">What helps meanwhile: strength 2 to 3 times a week, daily walks, regular meals, good sleep. Skip crash diets and punishing workouts.</p>
        ${more("When to see a doctor", list([
          "Periods that are irregular, or that change from your usual",
          "Lasting more than a week, or spotting between periods",
          "With tiredness, unwanted facial hair or acne",
          "Trouble getting pregnant"
        ]) + `<p class="note">PCOS affects about 10 to 13% of women worldwide, and most don't know it (WHO).</p>`)}`;
    }
    if (c === "none") {
      return `
        <p class="sub">Pregnancy, menopause, contraception or something else: movement still helps.</p>
        ${list([
          "Strength training keeps bones and muscles strong.",
          "Calcium and vitamin D matter more now. Ask your doctor about a test.",
          "Pregnant or just had a baby? Check with your doctor before starting."
        ])}`;
    }
    return "";
  }
  /* ---------- Restore a saved plan ---------- */
  const saved = loadProfile();
  if (saved) {
    state.basics = saved.basics;
    state.extras = Object.assign({}, DEFAULT_EXTRAS, saved.extras || {});
    fillForms();
    render();
    showSaved(saved.savedAt || Date.now());
    show("results");
  }
})();

(() => {
  const btn = document.getElementById("srcBtn"), list = document.getElementById("srcList");
  if (!btn || !list) return;
  btn.addEventListener("click", () => {
    const open = list.hidden;
    list.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
  });
})();
