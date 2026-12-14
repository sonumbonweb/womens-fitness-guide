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

/* Goals shown in step 2. [key, title, short line] */
const GOALS = [
  ["core", "Increase core strength", "A stronger middle, better posture"],
  ["fit", "Be more fit", "More stamina for everyday life"],
  ["clean", "Eat clean", "Simpler, home-cooked food"],
  ["lose", "Lose weight gently", "Slow, steady and sustainable"],
  ["strength", "Build strength", "Stronger arms, legs and back"],
  ["ease", "Ease stiffness and stress", "Move freely, feel calmer"]
];

/* Eat-clean basics, in line with ICMR-NIN's 2024 Dietary Guidelines for Indians */
const EAT_CLEAN = [
  "Cook at home on most days and go easy on oil, ghee and salt.",
  "Pick whole grains and millets (jowar, bajra, ragi) over maida and white bread.",
  "Cut down on packaged foods high in fat, sugar and salt: chips, namkeen, biscuits, instant noodles. Read the label before you buy.",
  "Drink water, chaas or nimbu pani instead of sugary drinks, packaged juices and colas.",
  "Eat whole fruit rather than juice, and some vegetables at every meal.",
  "Keep sweets and fried snacks for festivals and weekends, not every day."
];

/* Weekly plans. Each entry: [label, short description, video key or null] */
const PLANS = {
  starting: {
    home: [
      ["Full body", "Gentle full body session. Pause whenever you need to.", "beginner"],
      ["Walk", "Indoor walk, or a 15 to 20 minute walk outside.", "walk"],
      ["Core", "Low-impact pilates for your core and posture.", "pilates"],
      ["Walk + stretch", "A short walk, then office yoga to undo the sitting.", "desk"],
      ["Full body", "Low-impact full body. Try a few more reps than Monday.", "lowimpact"],
      ["Walk", "A longer walk at an easy, chatty pace.", "walk"],
      ["Rest", "Rest, or the gentle Common Yoga Protocol if you feel like moving.", "cyp"]
    ],
    gym: [
      ["Gym basics", "Learn the main machines with a simple full body routine.", "gymBasics"],
      ["Walk", "Indoor walk, or 15 to 20 minutes outside.", "walk"],
      ["Treadmill", "Easy treadmill walk. Keep the pace comfortable.", "treadmill"],
      ["Core + stretch", "Low-impact pilates, then a short stretch.", "pilates"],
      ["Weights", "Start lifting light weights with good form.", "weights"],
      ["Walk", "A longer walk at an easy pace.", "walk"],
      ["Rest", "Rest, or the gentle Common Yoga Protocol if you feel like moving.", "cyp"]
    ]
  },
  building: {
    home: [
      ["Full body", "Low-impact strength for the whole body.", "lowimpact"],
      ["Walk", "Two rounds of the 1 mile walk, or 30 minutes outside.", "walk"],
      ["Core", "Pilates cardio and abs.", "pilates"],
      ["Full body", "Beginner full body. Slow the moves down to make them harder.", "beginner"],
      ["Walk + stretch", "A brisk walk, then a short yoga stretch.", "desk"],
      ["Cardio", "HIIT if you feel ready, otherwise repeat Monday.", "hiit"],
      ["Rest", "Rest day. A relaxed walk is fine.", null]
    ],
    gym: [
      ["Weights", "Full body weights. Pick a load you can lift 10 to 12 times.", "weights"],
      ["Treadmill", "Treadmill walk with some brisk minutes.", "treadmill"],
      ["Core", "Pilates cardio and abs.", "pilates"],
      ["Dumbbells", "Full body dumbbell session. Go lighter than you think.", "dumbbells"],
      ["Walk + stretch", "A brisk walk, then a short yoga stretch.", "desk"],
      ["Full body", "Low-impact full body at home or in the gym.", "lowimpact"],
      ["Rest", "Rest day. A relaxed walk is fine.", null]
    ]
  },
  active: {
    home: [
      ["Cardio", "Full body HIIT, no equipment.", "hiit"],
      ["Core", "Pilates cardio and abs.", "pilates"],
      ["Full body", "Low-impact strength to give your joints a break.", "lowimpact"],
      ["Recovery", "Yoga to loosen your legs, hips and back.", "standing"],
      ["Cardio", "HIIT again, or a fast walk if you're tired.", "hiit"],
      ["Walk", "A long walk outside, or two rounds of the indoor walk.", "walk"],
      ["Rest", "Full rest. Your body gets stronger on rest days.", null]
    ],
    gym: [
      ["Dumbbells", "Full body dumbbell strength.", "dumbbells"],
      ["Treadmill", "Treadmill session with brisk or incline intervals.", "treadmill"],
      ["Core", "Pilates cardio and abs.", "pilates"],
      ["Recovery", "Yoga to loosen your legs, hips and back.", "standing"],
      ["Weights", "Full body weights. Add a little load when it feels easy.", "weights"],
      ["Cardio", "Home HIIT or a long walk.", "hiit"],
      ["Rest", "Full rest. Your body gets stronger on rest days.", null]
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
  "On fasting days, pick a walk or gentle yoga over HIIT or heavy weights.",
  "If your fast allows food, build it around protein: curd or paneer if you have dairy, peanuts, rajgira or kuttu roti, plus fruit. Keep sabudana and fried snacks small.",
  "On a nirjala (no-water) fast, skip the workout and drink plenty of water once you break it.",
  "At festivals, enjoy the food. There's no need to skip meals before or after to make up for it."
];
