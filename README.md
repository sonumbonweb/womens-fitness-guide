# MoveWell

A simple, free fitness and food guide for women, kept as bare as a search page. The landing page has an illustration and one small form: name, age, height and weight. Then one question per screen, answered with a tap: her goal (core strength, fitness, eating clean, gentle weight loss, strength, or easing stress and stiffness), her usual day, and her daily steps. Her plan shows four big numbers, a daily streak tracker, a 7-day strip that links each day to its video, and a plate. Everything else sits behind "Personalise" and "More":

- a 7-day movement plan matched to how active you already are
- follow-along YouTube workouts (home, no equipment, or a basic gym if you have one)
- general food guidance and a sample day for vegetarian, vegan, eggs, chicken, dairy or no dairy
- gentle guidance on training through your cycle, if you choose to share it
- guidance tailored for Indian women: Asian Indian BMI and waist cut-offs, ICMR-NIN food groups and nutrient amounts, regional meal swaps, fasting-day tips and the Ministry of AYUSH Common Yoga Protocol
- a sources section that links every guideline used and marks our own rules of thumb

## Her shade

The illustration of a woman lacing her sneaker (made in Figma) comes in 8 skin shades, from very light to deep (`img/hero-shade-1.webp` to `hero-shade-8.webp`). Only her chosen shade loads at first; the rest load when she opens the picker. She taps the woman (on the landing page or the plan) to open the shades, and picking one recolours her and closes them. There is no label for it: it is a small surprise for whoever taps her. The choice is saved with her plan.

On the plan page the picture follows how active she said she is: `calm-shade-n.webp` for a mostly sitting day, the main picture for a bit of both, and `active-shade-n.webp` for a day on her feet or physical work. Every picture is shown whole and fades softly into the page on all sides (a CSS mask in `style.css`). If a picture fails to load, the main picture stands in.

Each question has its own picture in her shade, which fades over as she moves between them: `active-shade-n.webp` for her goal, `music-shade-n.webp` (dancing with headphones) for her usual day, and `walk-shade-n.webp` for her steps.

## Meal plan

Each day of the week opens when tapped, showing that day's workout (with its video), five meals (breakfast, mid-morning, lunch, evening, dinner) with everyday portions and roughly how much protein each carries, the day's total, and a tick for today's streak. Only one day is open at a time.

The meals are Indian home dishes that rotate through the week (`meals.js`), picked for how she eats: vegan, vegetarian with or without dairy, eggs, chicken, or both. Grain portions grow or shrink to sit in her calorie range (never planned below 1,200 kcal a day), and each day is checked to reach at least her protein figure. A grocery list for the week sits under the days; its ticks are kept on her device for that week. Calories, protein and grocery amounts per portion are our own rough estimates for home cooking.

## Protein

Protein follows ICMR-NIN 2020: 0.83 g per kg of body weight a day for adult women, the same at every activity level. Above a BMI of 25 it is worked on the weight for a BMI of 25.

## Streak

Each day she can tick off that day's row (today's row is highlighted). The tracker shows her current streak, her best streak and the last 7 days. A tick can be undone the same day. Ticks are kept by local date, and stay when she edits or rebuilds her plan.

## Saving

Everything runs in the browser and nothing is sent anywhere. With "Remember me on this device" ticked, her answers, shade and ticks are kept in her browser (localStorage). "Delete saved plan" removes all of it, after she confirms. "Start over" clears her answers but keeps her streak.

This is general wellness guidance, not medical advice.

## Files

- `index.html` – the page
- `style.css` – light theme in slate blue and blush; layout after the "Travel Website Landing Page" Figma community file (Volkhov and Poppins fonts)
- `img/` – the illustration, one picture per skin shade
- `data.js` – videos, weekly plans and meal ideas (edit this to change content)
- `meals.js` – dishes, the 7-day meal plan and the grocery list
- `app.js` – the logic

Videos were checked as live on YouTube on 14 Dec 2026.
