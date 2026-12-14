/* WomanUp meal plan: 7 days of Indian home food, five meals a day,
   scaled to her calorie target and checked against her protein figure.
   Calories and protein per portion are our own rough estimates for home cooking
   (built around the ICMR-NIN food-group day), not lab values. */

// Each dish: unit word(s), the dish name (blank when the unit is the dish), kcal and protein (g) per unit,
// what it needs (dairy, eggs, chicken), and for grains a step, min and max so portions can scale.
// g: raw groceries per unit, [item, amount].
const DISHES = {
  roti:      { u: ["roti", "rotis"], kcal: 85, p: 3, step: 1, min: 1, max: 4, g: [["atta", 30]] },
  rice:      { u: ["katori", "katoris"], name: "rice", kcal: 195, p: 4, step: 0.5, min: 0.5, max: 2, g: [["rice", 50]] },
  poha:      { u: ["plate", "plates"], name: "veg poha with peanuts", kcal: 220, p: 6, step: 0.5, min: 1, max: 2, g: [["poha", 40], ["peanuts", 10], ["veg", 50]] },
  upma:      { u: ["plate", "plates"], name: "vegetable rava upma", kcal: 210, p: 5, step: 0.5, min: 1, max: 2, g: [["rava", 40], ["veg", 50]] },
  idli:      { u: ["idli", "idlis"], kcal: 60, p: 2, step: 1, min: 2, max: 5, g: [["idliRice", 20], ["urad", 8]] },
  dosa:      { u: ["plain dosa", "plain dosas"], kcal: 140, p: 3, step: 1, min: 1, max: 3, g: [["idliRice", 35], ["urad", 12]] },
  oats:      { u: ["katori", "katoris"], name: "oats porridge", kcal: 150, p: 5, step: 0.5, min: 1, max: 2, g: [["oats", 40]] },
  dalia:     { u: ["katori", "katoris"], name: "vegetable dalia", kcal: 180, p: 6, step: 0.5, min: 1, max: 2, g: [["dalia", 45], ["veg", 50]] },
  khichdi:   { u: ["katori", "katoris"], name: "moong dal khichdi", kcal: 200, p: 8, step: 0.5, min: 1, max: 2.5, g: [["rice", 30], ["moong", 20], ["veg", 40]] },
  besanChilla: { u: ["besan chilla", "besan chillas"], kcal: 130, p: 6, step: 1, min: 2, max: 3, g: [["besan", 30], ["veg", 30]] },
  moongChilla: { u: ["moong dal chilla", "moong dal chillas"], kcal: 120, p: 7, step: 1, min: 2, max: 3, g: [["moong", 30], ["veg", 30]] },
  dhokla:    { u: ["piece", "pieces"], name: "besan dhokla", kcal: 75, p: 3, step: 1, min: 2, max: 3, g: [["besan", 20]] },

  dal:       { u: ["katori", "katoris"], name: "dal", kcal: 130, p: 7, g: [["toor", 30]] },
  sambar:    { u: ["katori", "katoris"], name: "sambar", kcal: 110, p: 5, g: [["toor", 20], ["veg", 60]] },
  rajma:     { u: ["katori", "katoris"], name: "rajma", kcal: 180, p: 9, g: [["rajma", 40]] },
  chole:     { u: ["katori", "katoris"], name: "chole", kcal: 180, p: 9, g: [["chana", 40]] },
  soya:      { u: ["katori", "katoris"], name: "soya chunk curry", kcal: 140, p: 13, g: [["soya", 25]] },
  tofu:      { u: ["katori", "katoris"], name: "tofu bhurji", kcal: 150, p: 11, g: [["tofu", 125]] },
  paneer:    { u: ["katori", "katoris"], name: "paneer bhurji", kcal: 240, p: 15, needs: "dairy", g: [["paneer", 75]] },
  chicken:   { u: ["katori", "katoris"], name: "chicken curry", kcal: 200, p: 22, needs: "chicken", g: [["chicken", 100]] },
  tikka:     { u: ["plate", "plates"], name: "grilled chicken tikka", kcal: 170, p: 24, needs: "chicken", g: [["chicken", 100]] },
  eggCurry:  { u: ["katori", "katoris"], name: "egg curry (2 eggs)", kcal: 220, p: 13, needs: "eggs", g: [["eggs", 2]] },
  eggBhurji: { u: ["plate", "plates"], name: "egg bhurji (2 eggs)", kcal: 200, p: 13, needs: "eggs", g: [["eggs", 2], ["veg", 40]] },
  boiledEgg: { u: ["boiled egg", "boiled eggs"], kcal: 75, p: 6, needs: "eggs", g: [["eggs", 1]] },
  sabzi:     { u: ["katori", "katoris"], name: "seasonal sabzi", kcal: 90, p: 3, g: [["veg", 150]] },
  salad:     { u: ["katori", "katoris"], name: "salad", kcal: 30, p: 1, g: [["veg", 100]] },
  curd:      { u: ["katori", "katoris"], name: "curd", kcal: 90, p: 5, needs: "dairy", g: [["curd", 150]] },
  soyCurd:   { u: ["katori", "katoris"], name: "soy curd", kcal: 80, p: 6, g: [["soyCurd", 150]] },
  milk:      { u: ["glass", "glasses"], name: "milk", kcal: 120, p: 6, needs: "dairy", g: [["milk", 200]] },
  soyMilk:   { u: ["glass", "glasses"], name: "fortified soy milk", kcal: 90, p: 7, g: [["soyMilk", 200]] },
  chaas:     { u: ["glass", "glasses"], name: "chaas", kcal: 40, p: 2, needs: "dairy", g: [["curd", 100]] },
  sprouts:   { u: ["katori", "katoris"], name: "sprouts chaat", kcal: 100, p: 7, g: [["moongWhole", 35], ["veg", 40]] },
  roastChana: { u: ["handful", "handfuls"], name: "roasted chana", kcal: 110, p: 6, g: [["roastChana", 30]] },
  peanuts:   { u: ["handful", "handfuls"], name: "peanuts", kcal: 115, p: 5, g: [["peanuts", 20]] },
  makhana:   { u: ["katori", "katoris"], name: "roasted makhana", kcal: 90, p: 3, g: [["makhana", 25]] },
  fruit:     { u: ["fruit", "fruits"], name: "", kcal: 70, p: 1, g: [["fruit", 1]] },

  // Swaps used only when she has an allergy.
  milletRoti:  { u: ["jowar or bajra roti", "jowar or bajra rotis"], kcal: 90, p: 3, step: 1, min: 1, max: 4, g: [["milletAtta", 30]] },
  pohaChana:   { u: ["plate", "plates"], name: "veg poha with roasted chana", kcal: 215, p: 6, step: 0.5, min: 1, max: 2, g: [["poha", 40], ["roastChana", 10], ["veg", 50]] },
  milletUpma:  { u: ["plate", "plates"], name: "vegetable millet upma", kcal: 200, p: 5, step: 0.5, min: 1, max: 2, g: [["millet", 40], ["veg", 50]] },
  ragi:        { u: ["katori", "katoris"], name: "ragi porridge", kcal: 150, p: 4, step: 0.5, min: 1, max: 2, g: [["ragi", 35]] },
  milletDalia: { u: ["katori", "katoris"], name: "vegetable millet khichdi", kcal: 185, p: 6, step: 0.5, min: 1, max: 2, g: [["millet", 40], ["moong", 10], ["veg", 50]] },
  seeds:       { u: ["handful", "handfuls"], name: "pumpkin seeds", kcal: 110, p: 6, g: [["pumpkinSeeds", 20]] },
  sattu:       { u: ["glass", "glasses"], name: "sattu drink", kcal: 110, p: 6, g: [["sattu", 30]] },
  coconutCurd: { u: ["katori", "katoris"], name: "coconut curd", kcal: 90, p: 1, g: [["coconutCurd", 150]] }
};

// Allergies. Which dishes hold each allergen (dairy and eggs also come through "needs"),
// and the Indian swaps to try in their place, in order.
const ALLERGENS = {
  peanut: ["poha", "peanuts"],
  treenut: [],
  dairy: ["paneer", "curd", "milk", "chaas"],
  gluten: ["roti", "upma", "oats", "dalia"],
  soy: ["soya", "tofu", "soyCurd", "soyMilk"],
  egg: ["eggCurry", "eggBhurji", "boiledEgg"],
  fish: [],
  sesame: ["dhokla"]
};
const ALLERGY_SWAPS = {
  roti: ["milletRoti"], poha: ["pohaChana", "milletUpma"], upma: ["milletUpma", "pohaChana"], oats: ["ragi"], dalia: ["milletDalia", "khichdi"],
  soya: ["paneer", "chole", "rajma"], tofu: ["paneer", "chole"], soyCurd: ["curd", "coconutCurd"], soyMilk: ["milk", "sattu"],
  peanuts: ["seeds", "roastChana"], dhokla: ["makhana", "roastChana"],
  eggCurry: ["paneer", "chole"], eggBhurji: ["paneer", "besanChilla"], boiledEgg: ["sprouts", "roastChana"],
  paneer: ["tofu", "chole"], curd: ["soyCurd", "coconutCurd"], milk: ["soyMilk", "sattu"], chaas: ["-"]
};

// The week. Each meal lists items; "a|b" takes the first she eats, "a+b" is a pair, "-" is nothing.
const MEAL_NAMES = ["Breakfast", "Mid-morning", "Lunch", "Evening", "Dinner"];
const MEAL_SHARE = [0.25, 0.10, 0.30, 0.10, 0.25];
const WEEK_MEALS = [
  [["poha", "boiledEgg|milk|soyMilk"], ["fruit"], ["roti", "dal", "sabzi", "curd|soyCurd"], ["roastChana", "chaas|-"], ["roti", "chicken|eggCurry|paneer|tofu", "sabzi"]],
  [["eggBhurji+roti|besanChilla"], ["fruit"], ["rice", "rajma", "salad", "curd|soyCurd"], ["sprouts"], ["roti", "eggCurry|soya", "sabzi"]],
  [["idli", "sambar"], ["fruit", "peanuts"], ["roti", "chicken|dal", "sabzi", "curd|soyCurd"], ["makhana", "chaas|-"], ["khichdi", "curd|soyCurd", "salad"]],
  [["oats", "boiledEgg|milk|soyMilk"], ["fruit"], ["roti", "paneer|tofu", "sabzi", "salad"], ["roastChana"], ["rice", "chicken|eggCurry|dal", "sabzi"]],
  [["moongChilla", "curd|soyCurd"], ["fruit"], ["roti", "tikka|chole", "salad", "chaas|-"], ["dhokla"], ["roti", "dal", "sabzi"]],
  [["dosa", "sambar"], ["boiledEgg|milk|soyMilk"], ["roti", "eggCurry|soya", "sabzi", "curd|soyCurd"], ["fruit", "peanuts"], ["roti", "chicken|paneer|tofu", "salad"]],
  [["upma", "boiledEgg|curd|soyCurd"], ["fruit"], ["rice", "chicken|chole", "salad", "chaas|-"], ["sprouts"], ["dalia", "dal", "salad"]]
];
// Extra protein, in order, if a day falls short of her figure.
const TOP_UPS = ["boiledEgg", "curd", "roastChana", "sprouts", "soyMilk"];

// Grocery list names, groups and how each item is counted.
const GROCERY = {
  atta: ["Atta (whole wheat)", "Grains", "g"], rice: ["Rice", "Grains", "g"], idliRice: ["Idli or dosa rice", "Grains", "g"],
  poha: ["Poha", "Grains", "g"], rava: ["Rava (sooji)", "Grains", "g"], oats: ["Oats", "Grains", "g"], dalia: ["Dalia", "Grains", "g"],
  toor: ["Toor or moong dal", "Dals and beans", "g"], moong: ["Moong dal", "Dals and beans", "g"], urad: ["Urad dal", "Dals and beans", "g"],
  besan: ["Besan", "Dals and beans", "g"], rajma: ["Rajma", "Dals and beans", "g"], chana: ["Kabuli chana", "Dals and beans", "g"],
  moongWhole: ["Whole moong (for sprouts)", "Dals and beans", "g"], roastChana: ["Roasted chana", "Dals and beans", "g"], soya: ["Soya chunks", "Dals and beans", "g"],
  chicken: ["Chicken, boneless", "Protein", "g"], eggs: ["Eggs", "Protein", "n"], paneer: ["Paneer", "Protein", "g"], tofu: ["Tofu", "Protein", "g"],
  milk: ["Milk", "Milk and curd", "ml"], curd: ["Curd", "Milk and curd", "g"], soyMilk: ["Soy milk, calcium-fortified", "Milk and curd", "ml"], soyCurd: ["Soy curd", "Milk and curd", "g"],
  veg: ["Vegetables, mixed", "Fruit and veg", "g"], fruit: ["Fruit", "Fruit and veg", "n"],
  peanuts: ["Peanuts", "Nuts and seeds", "g"], makhana: ["Makhana", "Nuts and seeds", "g"],
  milletAtta: ["Jowar or bajra atta", "Grains", "g"], millet: ["Foxtail or little millet", "Grains", "g"], ragi: ["Ragi flour", "Grains", "g"],
  sattu: ["Sattu (roasted chana flour)", "Dals and beans", "g"], pumpkinSeeds: ["Pumpkin seeds", "Nuts and seeds", "g"],
  coconutCurd: ["Coconut curd", "Milk and curd", "g"]
};

function buildMealWeek(kcalTarget, proteinTarget, has) {
  const avoid = has.avoid || [];
  const safe = (id) => id === "-" || !avoid.some((a) => (ALLERGENS[a] || []).includes(id));
  const fits = (id) => id === "-" || !DISHES[id].needs || has[DISHES[id].needs];
  const ok = (id) => fits(id) && safe(id);
  // The first swap that suits her, for a dish she's allergic to.
  const swap = (id) => (ok(id) ? id : fits(id) ? (ALLERGY_SWAPS[id] || []).find(ok) : undefined);
  const pick = (token) => {
    const alts = token.split("|").map((alt) => alt.split("+"));
    const exact = alts.find((alt) => alt.every(ok));
    if (exact) return exact;
    for (const alt of alts) {
      if (!alt.every(fits)) continue;
      const swapped = alt.map(swap);
      if (swapped.every(Boolean)) return swapped;
    }
    return [];
  };

  return WEEK_MEALS.map((day) => {
    const meals = day.map((items, mi) => {
      const list = [];
      items.forEach((t) => pick(t).forEach((id) => { if (id !== "-") list.push({ id, q: DISHES[id].min || 1 }); }));
      return list;
    });
    const kcalOf = (list) => list.reduce((s, it) => s + DISHES[it.id].kcal * it.q, 0);
    const protOf = (list) => list.reduce((s, it) => s + DISHES[it.id].p * it.q, 0);
    const scalable = (list) => list.filter((it) => DISHES[it.id].step);

    // Grow the grains in each meal towards that meal's share of the day.
    // Bigger targets get bigger portions, up to twice the usual maximum.
    const boost = Math.min(2, Math.max(1, kcalTarget / 2200));
    meals.forEach((list, mi) => {
      const goal = kcalTarget * MEAL_SHARE[mi];
      let grew = true;
      while (grew) {
        grew = false;
        for (const it of scalable(list)) {
          const d = DISHES[it.id];
          const add = d.kcal * d.step;
          if (it.q + d.step <= d.max * boost && kcalOf(list) + add / 2 <= goal) { it.q += d.step; grew = true; }
        }
      }
    });

    // Top up protein if the day falls short, then trim grains back towards the calorie target.
    const dayKcal = () => meals.reduce((s, l) => s + kcalOf(l), 0);
    const dayProt = () => meals.reduce((s, l) => s + protOf(l), 0);
    const extra = TOP_UPS.map(swap).filter((id, k, a) => id && id !== "-" && a.indexOf(id) === k);
    const addTo = (slot, id) => {
      const have = meals[slot].find((it) => it.id === id);
      if (have) have.q += 1; else meals[slot].push({ id, q: 1 });
    };
    for (let i = 0; i < 6 && dayProt() < proteinTarget && extra.length; i++) addTo(i % 2 ? 1 : 3, extra[i % extra.length]);
    // For higher targets, add a snack or two if the grains have reached their usual maximum.
    const milk = swap(has.dairy ? "milk" : "soyMilk");
    const nuts = swap("peanuts");
    const fillers = [[nuts, 3], ["fruit", 1], [milk, 3], ["fruit", 3], [milk, 1], [nuts, 1]].filter((f) => f[0]);
    for (let i = 0; i < fillers.length * 3 && dayKcal() <= kcalTarget - 120; i++) addTo(fillers[i % fillers.length][1], fillers[i % fillers.length][0]);
    // Trim grains back towards the calorie target, keeping the day at her protein figure.
    for (const mi of [4, 2, 0]) {
      for (const it of scalable(meals[mi])) {
        const d = DISHES[it.id];
        while (dayKcal() - d.kcal * d.step / 2 > kcalTarget && it.q - d.step >= d.min && dayProt() - d.p * d.step >= proteinTarget) it.q -= d.step;
      }
    }
    return {
      meals: meals.map((list, mi) => ({ name: MEAL_NAMES[mi], items: list, kcal: kcalOf(list), p: protOf(list) })),
      kcal: dayKcal(), p: dayProt()
    };
  });
}

function fmtQty(q) {
  const whole = Math.floor(q);
  const half = q - whole >= 0.5;
  return (whole ? String(whole) : "") + (half ? "½" : "") || "0";
}

function sayItem(it) {
  const d = DISHES[it.id];
  const unit = it.q > 1 ? d.u[1] : d.u[0];
  return `${fmtQty(it.q)} ${unit}${d.name ? " " + d.name : ""}`;
}

// The week's shopping, rounded up to sizes you'd buy.
function groceryList(week) {
  const tot = {};
  week.forEach((day) => day.meals.forEach((m) => m.items.forEach((it) =>
    DISHES[it.id].g.forEach(([k, a]) => { tot[k] = (tot[k] || 0) + a * it.q; }))));
  const groups = {};
  Object.keys(tot).forEach((k) => {
    const [label, group, kind] = GROCERY[k];
    let v = tot[k], amt;
    if (kind === "n") amt = `${Math.ceil(v)}`;
    else if (kind === "ml") amt = v >= 1000 ? `${(Math.ceil(v / 250) * 0.25).toFixed(2).replace(/\.?0+$/, "")} L` : `${Math.ceil(v / 100) * 100} ml`;
    else amt = v >= 1000 ? `${(Math.ceil(v / 100) / 10).toFixed(1).replace(/\.0$/, "")} kg` : `${Math.ceil(v / 50) * 50} g`;
    (groups[group] = groups[group] || []).push({ key: k, label, amt });
  });
  const order = ["Grains", "Dals and beans", "Protein", "Milk and curd", "Fruit and veg", "Nuts and seeds"];
  return order.filter((g) => groups[g]).map((g) => ({
    group: g !== "Milk and curd" ? g
      : groups[g].every((it) => it.key.startsWith("soy")) ? "Soy milk and curd"
      : groups[g].every((it) => it.key !== "milk" && it.key !== "curd") ? "Dairy-free milk and curd" : g,
    items: groups[g]
  }));
}
