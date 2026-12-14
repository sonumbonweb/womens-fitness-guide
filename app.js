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
    $("savedText").textContent = `Saved on this device · ${when}. Only you can see it.`;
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
    $("hello").textContent = name ? `Hi ${name}! What are we working on?` : "Hi! What are we working on?";
  }

  $("nameForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("name").value.replace(/\s+/g, " ").trim();
    const err = $("nameError");
    if (!name) { err.textContent = "A name, a nickname, anything. We just like to know who we're planning for."; err.hidden = false; return; }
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
    if (!goal) msg = "Pick one goal to start. You can change it any time.";
    else if (!age || !height || !weight || !activity || !steps) msg = "Just the five boxes below, then we're done.";
    else if (age < 18) msg = "This one's built for adults (18+). For teens, a doctor, coach or PE teacher is the best guide.";
    else if (age > 90) msg = "Double-check that age?";
    else if (height < 120 || height > 210) msg = "Height in centimetres, please (like 160).";
    else if (weight < 30 || weight > 200) msg = "Weight in kilograms, please (like 58).";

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

    // Heading
    $("planTitle").textContent = b.name ? `${b.name}'s plan` : "Your plan";
    $("goalKicker").textContent = b.goal ? `Goal · ${goalName(b.goal)}` : "Your plan";
    $("planSub").textContent = {
      starting: "Small, doable, yours. Showing up beats being perfect.",
      building: "You already move. Now we make it count.",
      active: "You're active. Let's add muscle and smart rest."
    }[level];

    // At a glance
    $("stats").innerHTML = [
      stat("BMI", n.bmi.toFixed(1), bmiWords(n.bmi)),
      stat("Energy", `${fmt(n.target[0])}–${fmt(n.target[1])}`, `kcal/day ${n.targetShort}`),
      stat("Protein", `${n.protein[0]}–${n.protein[1]} g`, "a day, across meals"),
      stat("Water", `${n.water.toFixed(1)} L`, "more on hot days"),
      stat("Steps", n.stepGoal.now, n.stepGoal.sub || "a day, for now")
    ].join("");
    $("goalNote").textContent = n.goalNote;
    $("goalNote").hidden = !n.goalNote;
    $("snapshotNote").textContent =
      `${n.stepGoal.next} The BMI ranges are the ones set for Asian Indians, lower than global ones (healthy is 18.5 to 22.9). ` +
      `Energy is ${n.targetLabel}. BMI is a rough guide: it can't see muscle, and how you feel, sleep and move matters just as much.`;
    const wn = $("waistNote");
    if (n.waist >= 80) {
      wn.textContent = `Waist ${n.waist} cm: at or over the 80 cm mark Indian guidelines flag for belly fat. Strength days, daily walks and less maida and sugar help most.`;
      wn.hidden = false;
    } else if (n.waist > 0) {
      wn.textContent = `Waist ${n.waist} cm: under the 80 cm mark. Nice.`;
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

    $("week").innerHTML = plan.map((row, i) => {
      const kind = row[0] === "Rest" ? "rest" : row[0].startsWith("Walk") ? "walk" : (KIND[row[2]] || "walk");
      const v = row[2] ? VIDEOS[row[2]] : null;
      const link = v ? `<a class="play-link" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener" aria-label="Watch: ${esc(v.title)}">▶ Watch</a>` : "";
      return `<li class="k-${kind}"><span class="day">${DAYS[i]}</span><span class="chip">${KIND_LABEL[kind]}</span><span class="what"><b>${esc(row[0])}</b> ${esc(row[1])}</span>${link}</li>`;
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
      ? "Home ones need nothing. Gym ones use dumbbells, weights or a treadmill."
      : "No equipment. A mat or a towel will do.";
    $("videos").innerHTML = keys.map((k) => videoCard(VIDEOS[k])).join("");
    $("hindiYoga").hidden = false;

    // Food
    $("diet").innerHTML = dietHtml(x, n, b);

    // Cycle
    const cyc = cycleHtml(x.cycle);
    $("cycleCard").hidden = !cyc;
    $("cycle").innerHTML = cyc || "";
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

  const more = (title, body, open) => `<details class="mini"${open ? " open" : ""}><summary>${title}</summary>${body}</details>`;
  const list = (items) => `<ul class="clean">${items.map((t) => `<li>${t}</li>`).join("")}</ul>`;

  function dietHtml(x, n, b) {
    const vegan = x.diet === "vegan";
    const dairy = !vegan && x.dairy === "yes";
    const eggs = x.diet === "nonveg" && (x.nonveg === "eggs" || x.nonveg === "both");
    const chicken = x.diet === "nonveg" && (x.nonveg === "chicken" || x.nonveg === "both");

    let pattern = vegan ? "Vegan" : x.diet === "veg" ? "Vegetarian" : chicken && eggs ? "Chicken and eggs" : chicken ? "Chicken, no eggs" : "Eggs, no chicken";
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

    const quick = [];
    if (vegan) quick.push("Vegan? Ask your doctor about B12. Food alone rarely covers it.");
    else if (!dairy) quick.push("No dairy? Get calcium from ragi, til, tofu and fortified soy milk.");
    if (!chicken && !eggs) quick.push("Dal plus roti or rice makes a complete protein.");
    quick.push("Chai and coffee an hour away from meals. They block iron.");

    const goalClean = b.goal === "clean" || b.goal === "lose";
    return `
      <p class="sub"><span class="tagline">${esc(pattern)}</span>${x.diet === "veg" && x.dairy === "yes" ? ` <span class="muted-inline">Not you? Change it in “Make it more you”.</span>` : ""}</p>
      <div class="plate">
        <div class="half"><b>½ veggies</b>Sabzi, salad, greens</div>
        <div class="qtr1"><b>¼ protein</b>${Math.round(n.protein[0] / 3)}–${Math.round(n.protein[1] / 3)} g a meal</div>
        <div class="qtr2"><b>¼ grains</b>Roti, rice, millets</div>
      </div>
      <h3>Your protein heroes</h3>
      <div class="chips">${proteins.map((p) => `<span>${esc(p)}</span>`).join("")}</div>
      <h3>A day on a plate</h3>
      <div class="meals">${meals}</div>
      ${list(quick.map(esc))}
      <p class="note">No calorie counting needed. Regular meals, protein each time, fewer fried snacks. And no crash diets, please.</p>
      <div class="deeper">
        ${more("Eat-clean basics", list(EAT_CLEAN.map(esc)), goalClean)}
        ${icmrDay(b, dairy, eggs, chicken)}
        ${lowOn(vegan, dairy, eggs, chicken)}
        ${more("Swaps from across India", list(SWAPS.map((r) => `<strong>${esc(r[0])}:</strong> ${esc(r[1])}`)))}
        ${more("Fasting and festival days", list(FASTING.map(esc)))}
      </div>
    `;
  }

  function icmrDay(b, dairy, eggs, chicken) {
    const active = b.activity !== "desk";
    const d = active ? ICMR_DAY.moderate : ICMR_DAY.sedentary;
    const rows = d.rows.map((r) => {
      let [name, amt, looks] = r;
      if (name === "Milk or curd" && !dairy) { name = "Fortified soy milk or soy curd"; }
      if (name === "Pulses and beans" && (eggs || chicken)) { looks += `. Swap some for ${eggs && chicken ? "an egg or some chicken" : eggs ? "an egg" : "some chicken"}`; }
      return `<strong>${esc(name)}:</strong> ${esc(amt)} <span class="muted-inline">(${esc(looks)})</span>`;
    });
    return more("Your day by food group (ICMR-NIN)",
      `<p class="note">For ${active ? "a moderately active" : "a mostly sitting"} woman of about 55 kg: ${d.kcal} kcal, ${d.protein} g protein. Raw weights; the everyday sizes are our rough guide.</p>${list(rows)}`);
  }

  function lowOn(vegan, dairy, eggs, chicken) {
    const animal = [dairy && "milk, curd and paneer", eggs && "eggs", chicken && "chicken"].filter(Boolean);
    const join = (a) => a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a[0];
    const b12 = vegan || !animal.length
      ? "Mostly from animal foods, so ask your doctor about a test or supplement."
      : "From " + join(animal) + "." + (!eggs && !chicken ? " Have dairy daily." : "");
    const items = [
      `<strong>Iron (29 mg):</strong> 57% of Indian women are anaemic. Dals, greens, ragi, dates and jaggery, with lemon or amla${eggs || chicken ? ", plus " + join([eggs && "eggs", chicken && "chicken"].filter(Boolean)) : ""}.`,
      `<strong>B12 (2.2 µg):</strong> ${b12}`,
      "<strong>Vitamin D (600 IU):</strong> sunlight on your skin, regularly.",
      `<strong>Calcium (1,000 mg):</strong> ${dairy ? "milk, curd, paneer, ragi, til." : "ragi, til, calcium-set tofu, fortified soy milk, greens."}`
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
    $("welcome").hidden = true;
    $("step1").hidden = true;
    $("results").hidden = false;
  }
})();
