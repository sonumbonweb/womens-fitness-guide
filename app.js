(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  const state = {
    basics: null,
    extras: { place: "home", diet: "veg", nonveg: "both", dairy: "yes", cycle: "skip", waist: "" }
  };

  const round = (n, to) => Math.round(n / to) * to;
  const fmt = (n) => n.toLocaleString("en-IN");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Saving on this device ---------- */
  const KEY = "movewell.profile.v1";
  const DEFAULT_EXTRAS = { place: "home", diet: "veg", nonveg: "both", dairy: "yes", cycle: "skip", waist: "" };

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
  }

  function showSaved(ts) {
    const when = new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    $("savedText").textContent = `Your plan is saved on this device (last updated ${when}). Only you can see it here.`;
    $("savedBar").hidden = false;
  }

  function fillForms() {
    const b = state.basics, x = state.extras;
    $("name").value = b.name || "";
    setHello(b.name || "");
    const g = b.goal && document.querySelector(`input[name="goal"][value="${b.goal}"]`);
    if (g) g.checked = true;
    $("age").value = b.age; $("height").value = b.height; $("weight").value = b.weight;
    $("activity").value = b.activity; $("steps").value = b.steps;
    $("waist").value = x.waist || "";
    Object.keys(x).forEach((name) => {
      const el = document.querySelector(`input[name="${name}"][value="${x[name]}"]`);
      if (el) el.checked = true;
    });
    syncExtrasVisibility();
  }

  $("forget").addEventListener("click", forgetProfile);

  /* ---------- Onboarding: name first, then details and goal ---------- */
  const goalName = (k) => (GOALS.find((g) => g[0] === k) || [])[1] || "";

  $("goalGrid").innerHTML = GOALS.map((g) =>
    `<label class="goal"><input type="radio" name="goal" value="${g[0]}" /><b>${esc(g[1])}</b><small>${esc(g[2])}</small></label>`).join("");

  function show(id) {
    ["welcome", "step1", "results"].forEach((k) => { $(k).hidden = k !== id; });
    $(id).classList.remove("fade-in");
    void $(id).offsetWidth;
    $(id).classList.add("fade-in");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setHello(name) {
    $("hello").textContent = name ? `Nice to meet you, ${name}.` : "Nice to meet you.";
  }

  $("nameForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("name").value.replace(/\s+/g, " ").trim();
    const err = $("nameError");
    if (!name) { err.textContent = "Please tell us your name, or a nickname, to begin."; err.hidden = false; return; }
    err.hidden = true;
    $("name").value = name;
    setHello(name);
    show("step1");
    const first = document.querySelector('input[name="goal"]:checked') || document.querySelector('input[name="goal"]');
    if (first) first.focus({ preventScroll: true });
  });

  $("backToName").addEventListener("click", () => { show("welcome"); $("name").focus({ preventScroll: true }); });

  /* ---------- Step 2: details ---------- */
  $("basics").addEventListener("submit", (e) => {
    e.preventDefault();
    const age = parseFloat($("age").value);
    const height = parseFloat($("height").value);
    const weight = parseFloat($("weight").value);
    const activity = $("activity").value;
    const steps = $("steps").value;
    const goal = (document.querySelector('input[name="goal"]:checked') || {}).value;
    const name = $("name").value.replace(/\s+/g, " ").trim();
    const err = $("formError");

    let msg = "";
    if (!goal) msg = "Please pick the goal that matters most to you right now.";
    else if (!age || !height || !weight || !activity || !steps) msg = "Please answer all five questions.";
    else if (age < 18) msg = "This guide is made for adults (18+). For teens, a doctor, coach or school PE teacher is the best person to help plan exercise and food.";
    else if (age > 90) msg = "Please check the age you entered.";
    else if (height < 120 || height > 210) msg = "Please enter your height in centimetres (for example 160).";
    else if (weight < 30 || weight > 200) msg = "Please enter your weight in kilograms (for example 58).";

    if (msg) { err.textContent = msg; err.hidden = false; return; }
    err.hidden = true;

    state.basics = { name, goal, age, height, weight, activity, steps };
    if (!$("remember").checked) forgetProfile();
    render();
    saveProfile();
    show("results");
  });

  $("editBasics").addEventListener("click", () => show("step1"));

  $("startOver").addEventListener("click", () => {
    $("nameForm").reset();
    $("basics").reset();
    $("extras").reset();
    state.basics = null;
    state.extras = Object.assign({}, DEFAULT_EXTRAS);
    forgetProfile();
    syncExtrasVisibility();
    $("moreBox").open = false;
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
      waist: $("waist").value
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
      targetLabel = "to gently gain";
      if (goal === "lose") goalNote = "Your BMI is below the healthy range, so we don't suggest losing weight. Please talk to a doctor if you're worried about your weight.";
    } else if (goal === "strength" && bmi < 25) {
      target = [maintain - 100, maintain + 100];
      targetLabel = "to fuel your strength work";
    } else if (bmi >= 23 || (goal === "lose" && bmi >= 21)) {
      target = [Math.max(floor, maintain - 400), Math.max(floor, maintain - 250)];
      targetLabel = "for slow, steady fat loss";
    } else {
      target = [maintain - 100, maintain + 100];
      targetLabel = "to stay where you are";
      if (goal === "lose") goalNote = "You're already in the healthy range, so we haven't set a calorie cut. Strength days and daily walks will help you feel firmer and fitter.";
    }
    target = target.map((n) => round(n, 50));
    if (target[0] === target[1]) target[1] += 100;

    // Protein: ICMR-NIN 2020 RDA is 0.83 g/kg. We suggest a little more for women who strength-train.
    // Weight is capped at a BMI of 25 so numbers stay sensible.
    const refWeight = Math.min(b.weight, 25 * m * m);
    const pk = level === "starting" && x.place !== "gym" && goal !== "strength" && goal !== "lose" ? [0.83, 1.0] : [1.0, 1.2];
    const protein = [round(refWeight * pk[0], 5), round(refWeight * pk[1], 5)];
    const waist = parseFloat(x.waist) || 0;

    let water = b.weight * 0.033;
    if (b.activity === "feet" || b.activity === "heavy") water += 0.4;
    water = Math.min(Math.max(water, 1.8), 3.5);

    const stepGoal = {
      low: { now: "5,000", next: "Add about 1,000 steps every week or two until you reach 7,000 to 8,000." },
      some: { now: "7,000", next: "Then build towards 8,000 to 10,000 at your own pace." },
      good: { now: "8,000 to 10,000", next: "You're already moving well. Keep it up and focus on strength." },
      high: { now: "Keep your current steps", next: "You move a lot. Strength work and rest matter more for you than more steps." }
    }[b.steps];

    return { bmi, maintain: round(maintain, 50), target, targetLabel, protein, water, stepGoal, waist, goalNote };
  }

  function bmiWords(bmi) {
    if (bmi < 18.5) return "below the healthy range";
    if (bmi < 23) return "in the healthy range for Indian adults";
    if (bmi < 25) return "overweight range for Indian adults";
    return "obesity range for Indian adults";
  }

  /* ---------- Render ---------- */
  function render() {
    const b = state.basics;
    if (!b) return;
    const x = state.extras;
    const level = levelFor(b);
    const n = numbers(b, x, level);

    // Heading
    $("planTitle").textContent = b.name ? `${b.name}'s plan` : "Your plan";
    $("goalKicker").textContent = b.goal ? `Goal: ${goalName(b.goal)}` : "Your plan";

    // Snapshot
    $("stats").innerHTML = [
      stat("BMI", n.bmi.toFixed(1), bmiWords(n.bmi)),
      stat("Daily energy", `${fmt(n.target[0])}–${fmt(n.target[1])}`, `kcal ${n.targetLabel}`),
      stat("Protein", `${n.protein[0]}–${n.protein[1]} g`, "spread across meals"),
      stat("Water", `${n.water.toFixed(1)} L`, "more on hot or sweaty days")
    ].join("");
    $("snapshotNote").textContent =
      `Step goal: ${n.stepGoal.now} a day. ${n.stepGoal.next} ` +
      (n.goalNote ? n.goalNote + " " : "") +
      "We use the BMI ranges set for Asian Indians, which are lower than global ones (healthy is 18.5 to 22.9). BMI is only a rough guide: it doesn't see muscle, and how you feel, sleep and move matters just as much.";
    const wn = $("waistNote");
    if (n.waist >= 80) {
      wn.textContent = `Your waist (${n.waist} cm) is at or above 80 cm, the level Indian guidelines flag for belly fat in women, even when BMI looks normal. Strength training, daily walks and fewer refined carbs (maida, sugar, fried snacks) help most.`;
      wn.hidden = false;
    } else if (n.waist > 0) {
      wn.textContent = `Your waist (${n.waist} cm) is under 80 cm, the level Indian guidelines flag for belly fat in women.`;
      wn.hidden = false;
    } else { wn.hidden = true; }

    // Weekly plan
    const plan = PLANS[level][x.place === "gym" ? "gym" : "home"].map((row) => row.slice());
    applyGoal(plan, b.goal, x.place === "gym", level);
    const onFeet = b.activity === "feet" || b.activity === "heavy";
    plan.forEach((row) => {
      if (onFeet && row[2] === "desk") { row[2] = "standing"; row[1] = row[1].replace("office yoga to undo the sitting", "yoga for tired legs and back").replace("a short yoga stretch", "yoga for tired legs and back"); }
      if (b.age >= 55 && row[2] === "hiit") { row[0] = "Full body"; row[2] = "lowimpact"; row[1] = "Low-impact full body. Easy on the knees."; }
    });

    const intro = {
      starting: "You're starting gently: short sessions, lots of walking, and one rest day. Two weeks of showing up beats one perfect week.",
      building: "You already move a fair bit, so this mixes strength, core work and walking. Rest whenever your body asks for it.",
      active: "You're quite active, so this focuses on strength, harder cardio and proper recovery."
    }[level];
    const deskTip = b.activity === "desk" || b.activity === "mixed"
      ? " Since you sit a lot, stand up and move for 2 to 3 minutes every 45 to 60 minutes, even on rest days."
      : " Since you're on your feet a lot, good shoes, stretching and rest days count as training too.";
    const homeTip = b.activity === "mixed" ? " Housework and running errands count as movement, but they rarely build strength, so keep the strength days." : "";
    $("planIntro").textContent = intro + deskTip + homeTip;
    const tip = GOAL_TIPS[b.goal];
    $("goalTip").textContent = tip || "";
    $("goalTip").hidden = !tip;

    $("week").innerHTML = plan.map((row, i) => {
      const v = row[2] ? VIDEOS[row[2]] : null;
      const link = v ? ` <a href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">Watch</a>` : "";
      return `<li><span class="day">${DAYS[i]}</span><span><span class="what">${esc(row[0])}</span><br><span class="how">${esc(row[1])}${link}</span></span></li>`;
    }).join("");

    // Videos
    const keys = [];
    plan.forEach((row) => { if (row[2] && !keys.includes(row[2])) keys.push(row[2]); });
    if ((b.activity === "desk" || b.activity === "mixed") && !keys.includes("desk")) keys.push("desk");
    if (onFeet && !keys.includes("standing")) keys.push("standing");
    if ((x.cycle === "regular" || x.cycle === "irregular") && !keys.includes("cramps")) keys.push("cramps");
    if (!keys.includes("cyp")) keys.push("cyp");
    if (x.place === "gym") ["gymBasics", "treadmill"].forEach((k) => { if (!keys.includes(k)) keys.push(k); });

    $("videoIntro").textContent = x.place === "gym"
      ? "Home videos need no equipment. Gym videos use dumbbells, weights or a treadmill. Each opens on YouTube."
      : "All of these need no equipment, just a mat or a towel. Each opens on YouTube. Got gym access? Tell us below.";
    $("videos").innerHTML = keys.map((k) => videoCard(VIDEOS[k])).join("");
    $("hindiYoga").hidden = false;

    // Diet
    $("diet").innerHTML = dietHtml(x, n, b);

    // Cycle
    const cyc = cycleHtml(x.cycle);
    $("cycleCard").hidden = !cyc;
    $("cycle").innerHTML = cyc || "";
  }

  /* ---------- Goal tweaks ---------- */
  const GOAL_TIPS = {
    core: "Core days are the heart of your plan. On two other days, add a short finisher: 3 rounds of a 20 to 30 second plank and 10 slow dead bugs.",
    fit: "To get fitter, the walks and cardio days matter most. Each week, go a little faster or a little longer, and keep the strength days.",
    clean: "Your movement stays simple. Your food section below starts with eat-clean basics.",
    lose: "Daily walks and strength days, plus a small change in what you eat, work best. Strength helps you keep muscle while you lose fat. Aim for no more than about half a kilo a week.",
    strength: "Strength days are the heart of your plan. Add a few reps or a little more weight each week, and have some protein at every meal.",
    ease: "Yoga and stretch days are the heart of your plan. Slow breathing at the end of each session helps you wind down."
  };

  // Swap one easier day for the goal's focus, as far as possible from days that already have it.
  function applyGoal(plan, goal, gym, level) {
    const swap = {
      core: { from: ["walk", "hiit", "treadmill"], near: ["pilates"], row: ["Core", "Pilates for your core and posture. Breathe out as you brace.", "pilates"] },
      strength: {
        from: ["walk", "hiit", "treadmill"], near: ["beginner", "lowimpact", "weights", "dumbbells", "gymBasics"],
        row: gym
          ? (level === "starting" ? ["Weights", "Light weights, slow and controlled. Focus on form.", "weights"] : ["Dumbbells", "Full body dumbbell strength. Go lighter than you think.", "dumbbells"])
          : ["Strength", "Full body strength. Slow the moves down and add a few reps each week.", level === "starting" ? "lowimpact" : "beginner"]
      },
      ease: { from: ["walk", "hiit", "treadmill"], near: ["cyp", "desk", "standing"], row: ["Yoga", "Slow, gentle yoga for stiffness and stress.", "cyp"] }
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

  function stat(k, v, s) {
    return `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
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

  function dietHtml(x, n, b) {
    const vegan = x.diet === "vegan";
    const dairy = !vegan && x.dairy === "yes";
    const eggs = x.diet === "nonveg" && (x.nonveg === "eggs" || x.nonveg === "both");
    const chicken = x.diet === "nonveg" && (x.nonveg === "chicken" || x.nonveg === "both");

    let pattern = vegan ? "vegan" : x.diet === "veg" ? "vegetarian" : chicken && eggs ? "chicken and eggs" : chicken ? "chicken (no eggs)" : "eggs (no chicken)";
    pattern += vegan ? "" : dairy ? ", with dairy" : ", no dairy";

    let proteins = [];
    if (chicken) proteins = proteins.concat(PROTEIN.chicken);
    if (eggs) proteins = proteins.concat(PROTEIN.eggs);
    if (dairy) proteins = proteins.concat(PROTEIN.dairy);
    else proteins = proteins.concat(PROTEIN.noDairySwap);
    proteins = proteins.concat(PROTEIN.plant);

    const base = dairy ? "dairy" : "noDairy";
    const pick = {
      breakfast: eggs ? "eggs" : base,
      lunch: chicken ? "chicken" : eggs ? "eggs" : base,
      snack: eggs && !chicken ? "eggs" : base,
      dinner: chicken ? "chicken" : eggs ? "eggs" : base
    };

    const meals = ["breakfast", "lunch", "snack", "dinner"].map((m) =>
      `<div class="meal"><b>${m}</b>${esc(MEALS[m][pick[m]])}</div>`).join("");

    const notes = [];
    if (vegan || !dairy) notes.push("Without dairy, get calcium from ragi, sesame (til), calcium-set tofu, fortified soy milk, rajma and green leafy vegetables.");
    if (vegan) notes.push("On a vegan diet, vitamin B12 is hard to get from food. Ask your doctor about a B12 test or supplement. Add flax, chia or walnuts for omega-3.");
    if (!chicken && !eggs) notes.push("Pair dal or chana with a grain (rice, roti) across the day for a complete protein, and add a protein at every meal.");
    notes.push("Have tea and coffee an hour away from meals. They block iron.");

    return `
      <p class="sub">Showing ideas for your diet: <strong>${pattern}</strong>. ${x.diet === "veg" && x.dairy === "yes" ? "You can change this under “Want a more personal plan?”." : ""}</p>
      ${b.goal === "clean" || b.goal === "lose" ? `<h3>Eating clean, simply</h3><ul class="clean">${EAT_CLEAN.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
      <h3>Build your plate</h3>
      <div class="plate">
        <div class="half"><b>Half: vegetables</b>Sabzi, salad, greens, soups</div>
        <div class="qtr1"><b>Quarter: protein</b>About ${Math.round(n.protein[0] / 3)}–${Math.round(n.protein[1] / 3)} g at each main meal</div>
        <div class="qtr2"><b>Quarter: grains</b>Roti, rice, millets, poha, oats</div>
      </div>
      <h3>Your best protein sources</h3>
      <ul class="clean"><li>${proteins.map(esc).join("</li><li>")}</li></ul>
      <h3>A sample day</h3>
      <div class="meals">${meals}</div>
      <div class="callout">${notes.map(esc).join("<br><br>")}</div>
      ${icmrDay(x, b, dairy, eggs, chicken)}
      ${lowOn(vegan, dairy, eggs, chicken)}
      <h3>Swap ideas from across India</h3>
      <ul class="clean">${SWAPS.map((r) => `<li><strong>${esc(r[0])}:</strong> ${esc(r[1])}</li>`).join("")}</ul>
      <h3>On fasting and festival days</h3>
      <ul class="clean">${FASTING.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      <p class="note">Aim to eat close to ${fmt(n.target[0])}–${fmt(n.target[1])} kcal on most days. You don't need to count every calorie: regular meals, a palm-sized protein each time and fewer fried snacks and sugary drinks get you most of the way. Please don't go on crash diets or skip meals.</p>
    `;
  }

  function icmrDay(x, b, dairy, eggs, chicken) {
    const active = b.activity !== "desk";
    const d = active ? ICMR_DAY.moderate : ICMR_DAY.sedentary;
    const rows = d.rows.map((r) => {
      let [name, amt, looks] = r;
      if (name === "Milk or curd" && !dairy) { name = "Fortified soy milk or soy curd"; }
      if (name === "Pulses and beans" && (eggs || chicken)) { looks += `. You can swap some of this for ${eggs && chicken ? "an egg or a piece of chicken" : eggs ? "an egg" : "a piece of chicken"}`; }
      return `<li><strong>${esc(name)}:</strong> ${esc(amt)} <span class="muted-inline">(${esc(looks)})</span></li>`;
    }).join("");
    return `
      <h3>A day in food groups, the ICMR-NIN way</h3>
      <p class="sub">India's national nutrition institute suggests roughly this for ${active ? "a moderately active" : "a sitting-most-of-the-day"} woman of about 55 kg (about ${d.kcal} kcal and ${d.protein} g protein). Scale a little up or down for your size. Amounts are raw weights; the everyday sizes are our rough guide.</p>
      <ul class="clean">${rows}</ul>`;
  }

  function lowOn(vegan, dairy, eggs, chicken) {
    const animal = [dairy && "milk, curd and paneer", eggs && "eggs", chicken && "chicken"].filter(Boolean);
    const list = (a) => a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a[0];
    let b12;
    if (vegan || !animal.length) b12 = "It comes mainly from animal foods, so " + (vegan ? "on a vegan diet" : "without dairy, eggs or meat") + " please ask your doctor about a test or supplement.";
    else b12 = (animal.length > 1 || dairy ? "Your best sources are " : "Your best source is ") + list(animal) + "." + (!eggs && !chicken ? " Vegetarians often run low, so have dairy every day." : "");
    const items = [
      ["Iron", "57% of Indian women aged 15 to 49 are anaemic (NFHS-5). ICMR suggests 29 mg a day. Eat dals, greens, ragi, rajgira, dates and jaggery with something sour (lemon, amla, tomato)" + (eggs || chicken ? ", plus " + list([eggs && "eggs", chicken && "chicken"].filter(Boolean)) : "") + "."],
      ["Vitamin B12", "ICMR suggests 2.2 µg a day. " + b12],
      ["Vitamin D", "Many Indians run low despite the sun. ICMR suggests regular sunlight on your skin, and 600 IU a day."],
      ["Calcium", "ICMR suggests 1,000 mg a day. " + (dairy ? "Milk, curd and paneer are the easiest sources, plus ragi and til." : "Try ragi, til, calcium-set tofu, fortified soy milk and greens.")]
    ];
    return `
      <h3>What Indian women often run low on</h3>
      <ul class="clean">${items.map((r) => `<li><strong>${r[0]}:</strong> ${esc(r[1])}</li>`).join("")}</ul>
      <p class="note">A yearly blood test for haemoglobin, B12 and vitamin D is worth asking your doctor about. Please take iron, B12 or vitamin D supplements only on a doctor's advice.</p>`;
  }

  function cycleHtml(c) {
    if (c === "regular") {
      return `
        <p class="sub">Your energy can shift through the month. It's fine to train with it.</p>
        <ul class="clean">
          <li><strong>During your period:</strong> walks, yoga and lighter sessions are great. Move if it helps, rest if it doesn't. The cramps yoga video above can ease discomfort.</li>
          <li><strong>The week after:</strong> many women feel strongest now. A good time to push a little in strength or cardio.</li>
          <li><strong>The week before:</strong> you may feel tired or bloated. Keep moving, but go easier and sleep well.</li>
        </ul>
        <div class="callout">Iron matters, especially if your periods are heavy. Include dals, greens, dates and, if you eat them, eggs or chicken. Very heavy or very painful periods are worth mentioning to a doctor.</div>`;
    }
    if (c === "irregular") {
      return `
        <p class="sub">Irregular cycles are common, and a doctor can help find out why.</p>
        <div class="callout warm">Please see a gynaecologist if your periods are irregular or your usual pattern changes, if they last more than a week, if you spot between periods, if they come with tiredness, unwanted facial hair or acne, or if you're finding it hard to get pregnant. Stress, big weight changes, over-training, thyroid problems or PCOS can all play a part, and only a doctor can tell which.</div>
        <p class="note">PCOS affects an estimated 10 to 13% of women worldwide, and most don't know they have it (WHO). Healthy eating and regular movement help with PCOS even when weight doesn't change.</p>
        <ul class="clean">
          <li>Steady, moderate exercise helps most: strength two or three times a week, plus daily walking.</li>
          <li>Avoid crash diets and very intense training while you sort it out. Under-eating and over-training can both make cycles more irregular.</li>
          <li>Eat regular meals with protein and fibre, and go easy on sugary foods and drinks.</li>
          <li>Sleep and stress matter. The yoga videos above are a gentle way to wind down.</li>
        </ul>`;
    }
    if (c === "none") {
      return `
        <p class="sub">Whether it's pregnancy, menopause, contraception or something else, movement still helps.</p>
        <ul class="clean">
          <li>Strength training keeps your bones and muscles strong, which matters more with age.</li>
          <li>Get enough calcium and vitamin D. Ask your doctor whether you need a test or supplement.</li>
          <li>If you're pregnant or recently gave birth, please check with your doctor before starting this plan.</li>
        </ul>`;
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
    $("welcome").hidden = true;
    $("step1").hidden = true;
    $("results").hidden = false;
  }
})();
