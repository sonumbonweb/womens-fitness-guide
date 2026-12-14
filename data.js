/* Content for MoveWell. Every video below was checked as available on YouTube (via YouTube's oEmbed) on 14 Dec 2026. */

const VIDEOS = {
  beginner: {
    id: "LqW9gdpctKE",
    title: "20 min full body workout for total beginners",
    channel: "MadFit",
    mins: 20, place: "home", level: "Beginner"
  },
  lowimpact: {
    id: "niOb21Uj414",
    title: "20 min low impact full body (no jumping)",
    channel: "Amanda Soha",
    mins: 20, place: "home", level: "Beginner"
  },
  walk: {
    id: "njeZ29umqVE",
    title: "1 mile happy walk at home",
    channel: "Walk at Home",
    mins: null, place: "home", level: "All levels"
  },
  pilates: {
    id: "kxYN_vHZY5o",
    title: "20 min pilates cardio and abs (low impact)",
    channel: "Move With Nicole",
    mins: 20, place: "home", level: "All levels"
  },
  hiit: {
    id: "zBTz636KeMA",
    title: "30 min full body HIIT, no equipment",
    channel: "Heather Robertson",
    mins: 30, place: "home", level: "Intermediate"
  },
  desk: {
    id: "M-8FvC3GD8c",
    title: "Office break yoga",
    channel: "Yoga With Adriene",
    mins: 14, place: "home", level: "All levels"
  },
  standing: {
    id: "BgGGnLaZe_0",
    title: "Yoga for people on their feet all day",
    channel: "Yoga With Adriene",
    mins: null, place: "home", level: "All levels"
  },
  cramps: {
    id: "4JaCcp39iVI",
    title: "Yoga for cramps and PMS",
    channel: "Yoga With Adriene",
    mins: 20, place: "home", level: "All levels"
  },
  gymBasics: {
    id: "oBs-PE34x7g",
    title: "How to use basic gym equipment (beginner full body)",
    channel: "SELF",
    mins: null, place: "gym", level: "Beginner"
  },
  weights: {
    id: "dfnMaDaBk1c",
    title: "How to start weight training for women",
    channel: "Shelley Darlington",
    mins: null, place: "gym", level: "Beginner"
  },
  dumbbells: {
    id: "ScInpT_5dIQ",
    title: "30 min full body workout with dumbbells",
    channel: "Caroline Girvan",
    mins: 30, place: "gym", level: "Intermediate"
  },
  cyp: {
    id: "wruWTVgd6HU",
    title: "Common Yoga Protocol (Ministry of AYUSH), English",
    channel: "Morarji Desai National Institute of Yoga",
    mins: null, place: "home", level: "All levels"
  },
  treadmill: {
    id: "M0P64m0SXH4",
    title: "30 min treadmill walking workout for beginners",
    channel: "Treadchic",
    mins: 30, place: "gym", level: "Beginner"
  }
};

/* Goals shown in step 2. [key, title, playful line] */
const GOALS = [
  ["core", "Core strength", "Posture, planks, power"],
  ["fit", "Be fitter", "Stairs without the huffing"],
  ["clean", "Eat clean", "Less maida, more dal"],
  ["lose", "Lose weight gently", "No crash diets, promise"],
  ["strength", "Build strength", "All the shopping bags, one trip"],
  ["ease", "Ease stress and stiffness", "For desk necks and busy minds"]
];

/* Eat-clean basics, in line with ICMR-NIN's 2024 Dietary Guidelines for Indians */
const EAT_CLEAN = [
  "Cook at home most days. Easy on oil, ghee and salt.",
  "Millets and whole grains over maida.",
  "Fewer packets: chips, namkeen, biscuits, instant noodles. Read the label.",
  "Water, chaas or nimbu pani over sugary drinks.",
  "Whole fruit over juice, and a vegetable at every meal.",
  "Sweets and fried snacks for festivals and weekends."
];

/* Weekly plans. Each entry: [label, one-line description, video key or null] */
const PLANS = {
  starting: {
    home: [
      ["Full body", "Gentle. Pause whenever you like.", "beginner"],
      ["Walk", "15 to 20 minutes, inside or out.", "walk"],
      ["Core", "Low-impact pilates for posture.", "pilates"],
      ["Walk + stretch", "Short walk, then undo the sitting.", "desk"],
      ["Full body", "Same moves, a few more reps.", "lowimpact"],
      ["Walk", "Longer, chatty pace.", "walk"],
      ["Rest", "Or gentle yoga if you feel like it.", "cyp"]
    ],
    gym: [
      ["Gym basics", "Meet the machines.", "gymBasics"],
      ["Walk", "15 to 20 minutes, inside or out.", "walk"],
      ["Treadmill", "Easy pace. Chat-able.", "treadmill"],
      ["Core + stretch", "Pilates, then a stretch.", "pilates"],
      ["Weights", "Light weights, good form.", "weights"],
      ["Walk", "Longer, easy pace.", "walk"],
      ["Rest", "Or gentle yoga if you feel like it.", "cyp"]
    ]
  },
  building: {
    home: [
      ["Full body", "Low-impact strength.", "lowimpact"],
      ["Walk", "30 minutes.", "walk"],
      ["Core", "Pilates cardio and abs.", "pilates"],
      ["Full body", "Go slow. Slow is harder.", "beginner"],
      ["Walk + stretch", "Brisk walk, short stretch.", "desk"],
      ["Cardio", "HIIT if you're up for it.", "hiit"],
      ["Rest", "A lazy walk counts.", null]
    ],
    gym: [
      ["Weights", "10 to 12 reps a set.", "weights"],
      ["Treadmill", "Throw in some brisk minutes.", "treadmill"],
      ["Core", "Pilates cardio and abs.", "pilates"],
      ["Dumbbells", "Lighter than you think.", "dumbbells"],
      ["Walk + stretch", "Brisk walk, short stretch.", "desk"],
      ["Full body", "Low-impact, home or gym.", "lowimpact"],
      ["Rest", "A lazy walk counts.", null]
    ]
  },
  active: {
    home: [
      ["Cardio", "Full body HIIT.", "hiit"],
      ["Core", "Pilates cardio and abs.", "pilates"],
      ["Full body", "Low-impact. Joints say thanks.", "lowimpact"],
      ["Recovery", "Yoga for legs, hips and back.", "standing"],
      ["Cardio", "HIIT, or a fast walk if tired.", "hiit"],
      ["Walk", "Long one, outside if you can.", "walk"],
      ["Rest", "Muscles grow on rest days.", null]
    ],
    gym: [
      ["Dumbbells", "Full body strength.", "dumbbells"],
      ["Treadmill", "Brisk or incline intervals.", "treadmill"],
      ["Core", "Pilates cardio and abs.", "pilates"],
      ["Recovery", "Yoga for legs, hips and back.", "standing"],
      ["Weights", "Add load when it feels easy.", "weights"],
      ["Cardio", "HIIT or a long walk.", "hiit"],
      ["Rest", "Muscles grow on rest days.", null]
    ]
  }
};

/* Food content */
const PROTEIN = {
  dairy: ["Curd or hung curd", "Paneer", "Milk or chaas"],
  plant: ["Dals (moong, masoor, toor)", "Chana, rajma, lobia", "Soya chunks", "Tofu", "Sprouts", "Peanuts, seeds and nuts"],
  noDairySwap: ["Soy milk (calcium-fortified)", "Soy curd"],
  eggs: ["Eggs (boiled, bhurji, omelette)"],
  chicken: ["Chicken (grilled, curry, tikka)"]
};

const MEALS = {
  breakfast: {
    dairy: "Vegetable poha or upma with a bowl of curd",
    noDairy: "Besan chilla with mint chutney, or sprouts chaat",
    eggs: "2-egg bhurji or omelette with a roti and veggies",
    chicken: "Moong dal chilla with veggies, or chicken sandwich on whole wheat"
  },
  lunch: {
    dairy: "2 rotis or 1 cup rice, dal, sabzi, salad, curd",
    noDairy: "2 rotis or 1 cup rice, rajma or chana, sabzi, salad",
    eggs: "Roti or rice, egg curry, sabzi, salad",
    chicken: "Roti or rice, chicken curry, sabzi, salad"
  },
  snack: {
    dairy: "Buttermilk with roasted chana, or fruit with a handful of nuts",
    noDairy: "Roasted chana or makhana, fruit with peanuts",
    eggs: "Boiled egg with fruit, or roasted chana",
    chicken: "Roasted chana, or fruit with a handful of nuts"
  },
  dinner: {
    dairy: "Paneer or tofu with sautéed veggies, plus 1 to 2 rotis",
    noDairy: "Tofu or soya chunk stir-fry with veggies, plus 1 to 2 rotis",
    eggs: "Egg and veggie stir-fry with dal, or khichdi with an egg on the side",
    chicken: "Grilled chicken with veggies, or dal and sabzi with 1 to 2 rotis"
  }
};

/* ICMR-NIN Dietary Guidelines for Indians 2024, Table 1.6 (woman, 55 kg). Raw weights.
   The "everyday" sizes are our own rough conversions, not ICMR's. */
const ICMR_DAY = {
  sedentary: {
    kcal: "1,660", protein: 57,
    rows: [
      ["Cereals and millets", "190 g", "about 6 rotis' worth across the day; make a quarter of it millets like ragi, jowar or bajra"],
      ["Pulses and beans", "60 g", "about 2 katoris of cooked dal, chana or rajma"],
      ["Milk or curd", "300 ml", "about 1½ glasses or katoris"],
      ["Green leafy vegetables", "100 g", "a big handful of palak, methi or other saag"],
      ["Other vegetables", "200 g", "about 2 katoris of sabzi or salad"],
      ["Roots and tubers", "100 g", "1 medium potato, or some carrot or beetroot"],
      ["Fruit", "100 g", "1 medium fruit"],
      ["Nuts and seeds", "30 g", "a small handful"],
      ["Oil and ghee", "25 g", "about 5 teaspoons across the day"]
    ]
  },
  moderate: {
    kcal: "2,125", protein: 72,
    rows: [
      ["Cereals and millets", "270 g", "about 8 to 9 rotis' worth across the day; make a quarter of it millets like ragi, jowar or bajra"],
      ["Pulses and beans", "90 g", "about 3 katoris of cooked dal, chana or rajma"],
      ["Milk or curd", "300 ml", "about 1½ glasses or katoris"],
      ["Green leafy vegetables", "100 g", "a big handful of palak, methi or other saag"],
      ["Other vegetables", "200 g", "about 2 katoris of sabzi or salad"],
      ["Roots and tubers", "100 g", "1 medium potato, or some carrot or beetroot"],
      ["Fruit", "100 g", "1 medium fruit"],
      ["Nuts and seeds", "40 g", "a generous handful"],
      ["Oil and ghee", "30 g", "about 6 teaspoons across the day"]
    ]
  }
};

const SWAPS = [
  ["North", "besan or moong chilla, dal or paneer paratha with little oil, rajma or chole with rice and salad"],
  ["South", "idli or dosa with sambar, pesarattu, ragi dosa or ragi mudde with sambar"],
  ["West", "thepla with curd, poha with peanuts and vegetables, jowar bhakri with usal"],
  ["East and North-east", "chirer pulao with vegetables, dal and rice with plenty of saag, a glass of sattu"]
];

const FASTING = [
  "Fasting day: walk or gentle yoga, not HIIT or heavy weights.",
  "If you eat: curd or paneer, peanuts, rajgira or kuttu roti, fruit. Go easy on sabudana and fried bits.",
  "Nirjala fast: skip the workout, and drink plenty once you break it.",
  "Festivals: enjoy the food. No skipping meals to make up for it."
];
