const API = 'http://localhost:4321/api';

const tagsRes = await fetch(`${API}/tags`);
const { data: tags } = await tagsRes.json();
const tag = (...names) => names.map(n => tags.find(t => t.name === n || t.name.startsWith(n))?.id).filter(Boolean);

const recipes = [
  // ─── Batch 1 (already imported) ──────────────────────────────────────────
  // Minestrone, Bhindi Masala, Slacker Bowl, Gochujang Shredded Chicken,
  // Chicken Tacos, Mediterranean Lasagna, Egg Bake, Jamaican Rice and Beans,
  // Colombian Chicken Bowl

  // ─── Batch 2 ─────────────────────────────────────────────────────────────

  {
    title: "Chipotle Sweet Potato + Saag Dal + Meatloaf",
    story: "From Whole Foods hot bar.",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Dinner"),
  },

  {
    title: "Side Salad",
    story: "From Central Market.",
    ingredients: [
      { amount: null, unit: null, ingredient: "Black beans" },
      { amount: null, unit: null, ingredient: "Corn" },
      { amount: null, unit: null, ingredient: "Bell pepper" },
      { amount: null, unit: null, ingredient: "Red onion" },
      { amount: null, unit: null, ingredient: "Jicama" },
      { amount: null, unit: null, ingredient: "Oil" },
      { amount: null, unit: null, ingredient: "Cilantro" },
    ],
    instructions: [],
    tag_ids: tag("Salad", "Vegetarian", "Vegan", "Sides"),
  },

  {
    title: "Summer Salad",
    ingredients: [
      { amount: null, unit: null, ingredient: "Corn" },
      { amount: null, unit: null, ingredient: "Walnuts" },
      { amount: null, unit: null, ingredient: "Cucumber" },
      { amount: null, unit: null, ingredient: "Shredded carrot" },
      { amount: null, unit: null, ingredient: "Sunflower seeds" },
      { amount: null, unit: null, ingredient: "Cherry tomatoes" },
      { amount: null, unit: null, ingredient: "Chickpeas" },
      { amount: null, unit: null, ingredient: "Some kind of fruit" },
      { amount: null, unit: null, ingredient: "Rice" },
      { amount: null, unit: null, ingredient: "Shredded chicken" },
      { amount: null, unit: null, ingredient: "Sauce" },
    ],
    instructions: [],
    tag_ids: tag("Salad", "Lunch", "Chicken"),
  },

  {
    title: "Christmas Eggplant and Barley",
    story: "With roast broccoli.",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Vegetarian", "Dinner"),
  },

  {
    title: "White Bean Chorizo Chili",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Dinner", "Soup"),
  },

  {
    title: "Couscous with Sausage",
    ingredients: [
      { amount: null, unit: null, ingredient: "Meatballs, sausage, sauce" },
      { amount: null, unit: null, ingredient: "Cauliflower" },
      { amount: null, unit: null, ingredient: "Yellow squash" },
      { amount: null, unit: null, ingredient: "Carrot" },
      { amount: null, unit: null, ingredient: "Polenta or couscous" },
    ],
    instructions: [],
    tag_ids: tag("Dinner"),
  },

  {
    title: "Mexican Shredded Chicken",
    source_url: "https://www.thechunkychef.com/instant-pot-mexican-shredded-chicken/",
    source_name: "thechunkychef.com",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Chicken", "Dinner", "Meal Prep"),
  },

  {
    title: "Bean Burgers",
    source_url: "https://www.bowlofdelicious.com/black-bean-burgers/",
    source_name: "bowlofdelicious.com",
    story: "It can be done.",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Vegetarian", "Dinner"),
  },

  {
    title: "One-Pot Orzo",
    source_url: "https://cooking.nytimes.com/recipes/1022465-one-pot-orzo-with-tomatoes-corn-and-zucchini",
    source_name: "cooking.nytimes.com",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Vegetarian", "Pasta", "Dinner"),
  },

  {
    title: "Slow Cooker Chipotle/Honey Chicken Tacos",
    source_url: "https://cooking.nytimes.com/recipes/1019693-slow-cooker-chipotle-honey-chicken-tacos",
    source_name: "cooking.nytimes.com",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Chicken", "Dinner"),
  },

  {
    title: "Frozen Tilapia",
    source_url: "https://www.wikihow.com/Bake-Frozen-Tilapia",
    source_name: "wikihow.com",
    prep_time: 5,
    cook_time: 22,
    servings: 2,
    servings_unit: "fillets",
    effort: "easy",
    ingredients: [
      { amount: "2", unit: null, ingredient: "frozen tilapia fillets (~1 lb)" },
      { amount: null, unit: null, ingredient: "Olive oil spray" },
      { amount: "3", unit: "tbsp", ingredient: "paprika", group: "Blackening Seasoning" },
      { amount: "1", unit: "tsp", ingredient: "salt", group: "Blackening Seasoning" },
      { amount: "1", unit: "tbsp", ingredient: "onion powder", group: "Blackening Seasoning" },
      { amount: "1", unit: "tsp", ingredient: "black pepper", group: "Blackening Seasoning" },
      { amount: "¼–1", unit: "tsp", ingredient: "cayenne pepper", group: "Blackening Seasoning" },
      { amount: "1", unit: "tsp", ingredient: "dried thyme", group: "Blackening Seasoning" },
      { amount: "1", unit: "tsp", ingredient: "dried oregano", group: "Blackening Seasoning" },
      { amount: "½", unit: "tsp", ingredient: "garlic powder", group: "Blackening Seasoning" },
    ],
    instructions: [
      { step: 1, text: "Preheat oven to 450°F. Line a glass pan with aluminum foil, spray with olive oil." },
      { step: 2, text: "Rinse frozen tilapia fillets, pat dry." },
      { step: 3, text: "Spray with oil. Mix blackening seasoning and pour over fillets." },
      { step: 4, text: "Bake 20–22 minutes. Test by dragging a fork across the center — done when it flakes easily. Return for another 5 minutes if needed." },
    ],
    tag_ids: tag("Seafood", "Dinner", "Easy"),
  },

  {
    title: "Pineapple Fried Rice",
    source_url: "https://cookieandkate.com/thai-pineapple-fried-rice-recipe/",
    source_name: "cookieandkate.com",
    story: "Add a pound or so of chicken thighs and ⅓–½ cup of Trader Joe's Soyaki sauce. Pairs nicely with that black bean and jicama side salad and chard.",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Chicken", "Dinner", "Carbs"),
  },

  {
    title: "Turkey Meatballs",
    source_url: "https://www.culinaryhill.com/turkey-meatballs/",
    source_name: "culinaryhill.com",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Dinner", "Meal Prep"),
  },

  {
    title: "Lemon Potatoes",
    source_url: "https://natashaskitchen.com/greek-lemon-potatoes/",
    source_name: "natashaskitchen.com",
    story: "But more lemon. More garlic. It's got a lot of oil though.\n\nAlternate: https://cooking.nytimes.com/recipes/1020478-greek-lemon-potatoes",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Sides", "Vegetarian", "Easy"),
  },

  {
    title: "Frozen Chicken and Brown Rice",
    source_url: "https://feedyourfamilytonight.com/instant-pot-chicken-and-brown-rice/",
    source_name: "feedyourfamilytonight.com",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Chicken", "Dinner", "Meal Prep"),
  },

  {
    title: "Walnut Bars",
    source_url: "https://elanaspantry.com/date-walnut-bars/",
    source_name: "elanaspantry.com",
    story: "Use half the honey. Add more walnuts. I used coconut oil. It was fine.",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Snack", "Dessert"),
  },

  {
    title: "Lentil Curry",
    source_url: "https://pinchofyum.com/instant-pot-red-curry-lentils",
    source_name: "pinchofyum.com",
    story: "More lentils:\n- https://detoxinista.com/instant-pot-red-lentil-kale-curry/\n- https://www.wellplated.com/cauliflower-curry/\n- https://www.pcrm.org/good-nutrition/plant-based-diets/recipes/lentil-artichoke-stew\n- https://www.americastestkitchen.com/recipes/8661-red-lentil-soup-with-north-african-spices (from Autumn — double the spices)\n\nBonus: Sauté veggies beforehand.",
    prep_time: 15,
    cook_time: 25,
    servings: 6,
    servings_unit: "servings",
    effort: "easy",
    ingredients: [
      { amount: "2", unit: "cups", ingredient: "red lentils (add extra half cup)" },
      { amount: "4", unit: "cups", ingredient: "vegetable broth" },
      { amount: "1", unit: null, ingredient: "cauliflower" },
      { amount: "1", unit: null, ingredient: "eggplant" },
      { amount: "3", unit: "tbsp", ingredient: "red curry paste" },
      { amount: "14", unit: "oz", ingredient: "canned tomato sauce" },
      { amount: null, unit: null, ingredient: "Coconut milk (don't use entire can)" },
      { amount: "2", unit: "tsp", ingredient: "garam masala", group: "Spices" },
      { amount: "2", unit: "tsp", ingredient: "curry powder", group: "Spices" },
      { amount: "1", unit: "tsp", ingredient: "turmeric", group: "Spices" },
    ],
    instructions: [
      { step: 1, text: "Sauté veggies beforehand." },
      { step: 2, text: "Add everything. Double the spices from the original recipe." },
      { step: 3, text: "Cook 15 minutes on High." },
      { step: 4, text: "Natural release 10 minutes." },
    ],
    tag_ids: tag("Vegetarian", "Vegan", "Dinner", "Soup", "Meal Prep"),
  },

  {
    title: "Risotto",
    story: "Risotto is easy. Rice is always cooked Low Pressure for best results. (The rice button is automatically low, but if you do manual as most recipes recommend make sure you adjust to LP)\n\n2 cups of veg (frozen butternut squash cubes or peas are simple), 2 cups dry glutinous rice, a little more than the same amount of water (depending on how much liquid the veg will release), seasonings.\n\nI usually run 7 min LP, NPR 10 min, release and use sauté if needed to finish (push off, then sauté adjust to high) and add the finishing touches. You can sauté veg first, like mushrooms, always deglaze. If anything is stuck to the bottom it won't come to pressure, which is a safety feature.\n\n+ red onion\n+ ½ tsp lemon juice\n\nBarley Risotto: https://veganbell.com/recipes/mushroom-barley-risotto/",
    prep_time: 10,
    cook_time: 20,
    servings: 4,
    servings_unit: "servings",
    effort: "easy",
    ingredients: [
      { amount: "2", unit: "cups", ingredient: "dry glutinous rice" },
      { amount: "2", unit: "cups", ingredient: "frozen veg (butternut squash cubes or peas)" },
      { amount: null, unit: null, ingredient: "Water (a little more than volume of rice)" },
      { amount: null, unit: null, ingredient: "Seasonings" },
      { amount: null, unit: null, ingredient: "Red onion" },
      { amount: "½", unit: "tsp", ingredient: "lemon juice" },
    ],
    instructions: [
      { step: 1, text: "Sauté veg first if using mushrooms — always deglaze." },
      { step: 2, text: "Add rice, water, and seasonings. Cook 7 minutes Low Pressure." },
      { step: 3, text: "Natural release 10 minutes." },
      { step: 4, text: "Release and switch to sauté (high) if needed to finish." },
    ],
    tag_ids: tag("Vegetarian", "Dinner", "Carbs", "Easy"),
  },

  {
    title: "Barley Risotto",
    source_url: "https://veganbell.com/recipes/mushroom-barley-risotto/",
    source_name: "veganbell.com",
    prep_time: 10,
    cook_time: 30,
    servings: 4,
    servings_unit: "servings",
    ingredients: [
      { amount: "2", unit: "cups", ingredient: "barley" },
      { amount: "3", unit: "cups", ingredient: "broth" },
      { amount: "2", unit: "cups", ingredient: "frozen veg (asparagus)" },
      { amount: "10", unit: null, ingredient: "shiitake mushrooms" },
      { amount: "½", unit: null, ingredient: "onion" },
      { amount: null, unit: null, ingredient: "Garlic" },
      { amount: "1", unit: "tbsp", ingredient: "thyme" },
      { amount: "1", unit: "tbsp", ingredient: "rosemary" },
    ],
    instructions: [
      { step: 1, text: "Sauté olive oil + onion + mushroom + garlic + spices. Deglaze." },
      { step: 2, text: "High Pressure 25 minutes." },
      { step: 3, text: "Release after ~3 minutes." },
    ],
    tag_ids: tag("Vegetarian", "Vegan", "Dinner", "Carbs"),
  },

  {
    title: "Instant Pot Chicken + Pad Thai Noodles",
    source_url: "https://pinchofyum.com/instant-pot-noodles",
    source_name: "pinchofyum.com",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Chicken", "Dinner"),
  },

  {
    title: "Sunday Gravy",
    source_url: "https://www.platingsandpairings.com/authentic-italian-sunday-gravy/",
    source_name: "platingsandpairings.com",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Dinner"),
  },

  {
    title: "Mediterranean Rice",
    source_url: "https://www.naturalgrocers.com/recipe/one-pan-mediterranean-rice",
    source_name: "naturalgrocers.com",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Vegetarian", "Dinner", "Carbs", "Easy"),
  },

  {
    title: "Sweet Potato Fries",
    source_url: "https://www.skinnytaste.com/crispy-air-fryer-sweet-potato-fries/",
    source_name: "skinnytaste.com",
    prep_time: 15,
    cook_time: 18,
    servings: 2,
    servings_unit: "servings",
    effort: "easy",
    ingredients: [
      { amount: null, unit: null, ingredient: "Sweet potatoes, sliced" },
      { amount: null, unit: null, ingredient: "A little oil" },
      { amount: null, unit: null, ingredient: "Salt, pepper, spice" },
    ],
    instructions: [
      { step: 1, text: "Slice. Soak in hot water for 10 minutes." },
      { step: 2, text: "Dry. Add a little oil." },
      { step: 3, text: "350°F for 8 minutes. Shake." },
      { step: 4, text: "350°F for 5 minutes." },
      { step: 5, text: "Little oil. Salt, pepper, spice." },
      { step: 6, text: "380°F for 5 minutes." },
    ],
    tag_ids: tag("Sides", "Vegetarian", "Vegan", "Easy"),
  },

  {
    title: "Air Fryer Tofu",
    source_url: "https://pinchofyum.com/ridiculously-good-air-fryer-tofu",
    source_name: "pinchofyum.com",
    story: "See if we can do it with a little less soy sauce and oil.",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Vegetarian", "Vegan", "Sides"),
  },

  {
    title: "Chicken Tikka Masala",
    source_url: "https://www.paintthekitchenred.com/easy-instant-pot-chicken-tikka-masala/#recipecard",
    source_name: "paintthekitchenred.com",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Chicken", "Dinner"),
  },

  {
    title: "Air Fryer Whole Chicken",
    source_url: "https://recipeteacher.com/best-damn-air-fryer-whole-chicken/",
    source_name: "recipeteacher.com",
    cook_time: 60,
    servings: 4,
    servings_unit: "servings",
    ingredients: [
      { amount: "1", unit: null, ingredient: "whole chicken" },
    ],
    instructions: [
      { step: 1, text: "350°F for an hour." },
      { step: 2, text: "Breasts down for first 40 minutes." },
      { step: 3, text: "Flip for last 20 minutes." },
      { step: 4, text: "Add 5–10 minutes if not at 165°F internal." },
    ],
    tag_ids: tag("Chicken", "Dinner"),
  },

  {
    title: "Greek Tomato Sauce Baked Lima Beans",
    source_url: "https://holycowvegan.net/greek-style-baked-lima-beans/",
    source_name: "holycowvegan.net",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Vegetarian", "Vegan", "Dinner"),
  },

  {
    title: "Butternut Squash",
    source_url: "https://www.marthastewart.com/1554942/butternut-squash-roast-pistachio-yogurt-grain-relish",
    source_name: "marthastewart.com",
    cook_time: 70,
    servings: 4,
    servings_unit: "servings",
    ingredients: [
      { amount: "1", unit: null, ingredient: "butternut squash" },
    ],
    instructions: [
      { step: 1, text: "Cut in half, cut sides up. Cook at 425°F for 1 hour 10 minutes or so." },
    ],
    tag_ids: tag("Vegetarian", "Vegan", "Sides", "Easy"),
  },

  {
    title: "Mujadara",
    source_url: "https://www.feastingathome.com/instant-pot-mujadara/",
    source_name: "feastingathome.com",
    story: "This works perfectly.",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Vegetarian", "Vegan", "Dinner"),
  },

  {
    title: "Peanutty Tofu Bowls",
    source_url: "https://ohmyveggies.com/recipe-peanutty-quinoa-bowls-two-make-baked-tofu/",
    source_name: "ohmyveggies.com",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Vegetarian", "Vegan", "Dinner"),
  },

  {
    title: "Lentil and Rice Soup",
    prep_time: 10,
    cook_time: 15,
    servings: 6,
    servings_unit: "servings",
    effort: "easy",
    story: "Burned with 5 cups of stock — use 7.\n\nOptions:\n- 1-inch cubed eggplant baked at 425°F for 35 minutes\n- Heavily spiced\n- 1-inch cubed cauliflower baked at 425°F for 35 minutes",
    ingredients: [
      { amount: "1½", unit: "cups", ingredient: "red lentils" },
      { amount: "¾", unit: "cup", ingredient: "white rice" },
      { amount: "7", unit: "cups", ingredient: "vegetable stock or water" },
      { amount: "15", unit: "oz", ingredient: "chopped tomatoes" },
      { amount: "3", unit: "tbsp", ingredient: "curry paste" },
      { amount: "15", unit: "oz", ingredient: "tomato sauce" },
    ],
    instructions: [
      { step: 1, text: "Pressure cook on high for 12 minutes. Quick release." },
    ],
    tag_ids: tag("Soup", "Vegetarian", "Vegan", "Dinner", "Meal Prep", "Easy"),
  },

  {
    title: "Indian Eggplant Stir Fry",
    source_url: "https://www.indianhealthyrecipes.com/brinjal-fry-vankaya-vepudu/",
    source_name: "indianhealthyrecipes.com",
    prep_time: 35,
    cook_time: 15,
    servings: 2,
    servings_unit: "servings",
    story: "Salt eggplant pieces for 30 minutes beforehand in salt water. ½ tablespoon would be for a medium sized normal eggplant. Rinse in cold water afterwards. Press dry a bit. Cook immediately.",
    ingredients: [
      { amount: "1", unit: null, ingredient: "eggplant, cut into pieces" },
      { amount: "2", unit: "tbsp", ingredient: "oil" },
      { amount: "½", unit: "tsp", ingredient: "mustard seed" },
      { amount: "½", unit: "tsp", ingredient: "cumin seed" },
      { amount: "2", unit: "cloves", ingredient: "garlic" },
      { amount: null, unit: null, ingredient: "Ginger" },
      { amount: "⅛", unit: "tsp", ingredient: "turmeric" },
      { amount: "¼", unit: "tsp", ingredient: "salt" },
      { amount: "½", unit: "tsp", ingredient: "red chili powder" },
      { amount: "½", unit: "tsp", ingredient: "garam masala" },
      { amount: "1½", unit: "tsp", ingredient: "lemon juice" },
    ],
    instructions: [
      { step: 1, text: "Salt eggplant in salt water 30 minutes. Rinse, press dry, cook immediately." },
      { step: 2, text: "Add oil, mustard seed, cumin seed." },
      { step: 3, text: "Add garlic and ginger." },
      { step: 4, text: "Add eggplant, turmeric, salt. Cook over low flame until soft." },
      { step: 5, text: "Add red chili powder and garam masala. Cook 2–3 more minutes until aromatic." },
      { step: 6, text: "Add lemon juice. Transfer to different bowl, serve." },
    ],
    tag_ids: tag("Vegetarian", "Vegan", "Sides", "Dinner"),
  },

  {
    title: "Turkish Garbanzo Beans",
    ingredients: [
      { amount: null, unit: null, ingredient: "Garbanzo beans" },
      { amount: null, unit: null, ingredient: "Dried apricots" },
      { amount: null, unit: null, ingredient: "Parsley" },
      { amount: null, unit: null, ingredient: "Red onion" },
      { amount: null, unit: null, ingredient: "Olive oil" },
      { amount: null, unit: null, ingredient: "Red wine vinegar" },
      { amount: null, unit: null, ingredient: "Dijon mustard" },
      { amount: null, unit: null, ingredient: "Olive juice" },
      { amount: null, unit: null, ingredient: "Garlic" },
      { amount: null, unit: null, ingredient: "Oregano" },
      { amount: null, unit: null, ingredient: "Marjoram" },
    ],
    instructions: [],
    tag_ids: tag("Vegetarian", "Vegan", "Sides", "Salad"),
  },

  {
    title: "Honey Mustard Chicken",
    source_url: "https://www.thepioneerwoman.com/food-cooking/recipes/a45988722/honey-mustard-chicken-recipe/",
    source_name: "thepioneerwoman.com",
    prep_time: 35,
    cook_time: 18,
    servings: 4,
    servings_unit: "servings",
    effort: "easy",
    story: "Reserve ⅓ cup of sauce + 2 tbsp mayo as a dipping sauce for later.",
    ingredients: [
      { amount: "¼", unit: "cup", ingredient: "dijon mustard", group: "Sauce" },
      { amount: "¼", unit: "cup", ingredient: "honey", group: "Sauce" },
      { amount: "¼", unit: "cup", ingredient: "yellow mustard", group: "Sauce" },
      { amount: "2", unit: "tbsp", ingredient: "olive oil", group: "Sauce" },
      { amount: "2", unit: "tbsp", ingredient: "apple cider vinegar", group: "Sauce" },
      { amount: "½", unit: "tsp", ingredient: "dried rosemary", group: "Sauce" },
      { amount: "2", unit: "cloves", ingredient: "garlic, chopped", group: "Sauce" },
      { amount: "½", unit: "tsp", ingredient: "paprika", group: "Sauce" },
      { amount: null, unit: null, ingredient: "Chicken breast" },
    ],
    instructions: [
      { step: 1, text: "Mix sauce: dijon, honey, yellow mustard, olive oil, apple cider vinegar, rosemary, garlic, paprika. Reserve ⅓ cup + 2 tbsp mayo as dipping sauce." },
      { step: 2, text: "Marinate chicken in ⅔ of the sauce for 30 minutes to 4 hours." },
      { step: 3, text: "Remove from marinade. Pat dry with paper towel." },
      { step: 4, text: "Air Fryer: 360°F, 18 minutes, flip at 9 minutes, don't crowd (~2 chicken breasts). 165°F internal temperature." },
    ],
    tag_ids: tag("Chicken", "Dinner", "Easy"),
  },

  {
    title: "Instant Pot Beets",
    source_url: "https://www.pressurecookrecipes.com/instant-pot-beets/",
    source_name: "pressurecookrecipes.com",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Vegetarian", "Vegan", "Sides", "Easy"),
  },

  {
    title: "Yellow Split Pea Soup",
    source_url: "https://delightfuladventures.com/curried-instant-pot-split-pea-soup/",
    source_name: "delightfuladventures.com",
    story: "Don't include the 2 cups of water if you want curry instead. Adding baked squash is great. Don't forget the salt.",
    ingredients: [],
    instructions: [],
    tag_ids: tag("Soup", "Vegetarian", "Vegan", "Dinner"),
  },

  {
    title: "Enchilada Bake",
    prep_time: 10,
    cook_time: 30,
    servings: 6,
    servings_unit: "servings",
    effort: "easy",
    ingredients: [
      { amount: "18", unit: null, ingredient: "corn tortillas" },
      { amount: "2", unit: "15oz cans", ingredient: "enchilada sauce" },
      { amount: "1", unit: null, ingredient: "rotisserie chicken" },
      { amount: "~12", unit: "oz", ingredient: "shredded cheese" },
    ],
    instructions: [
      { step: 1, text: "Use a 13x9 glass tray." },
      { step: 2, text: "Layer: sauce, 6 tortillas, half the chicken, cheese, ½ cup of sauce. (Tortillas can and should overlap.)" },
      { step: 3, text: "Second layer: 6 tortillas, other half of chicken, cheese, ½ cup of sauce." },
      { step: 4, text: "Final layer: tortilla, cheese, enchilada sauce." },
      { step: 5, text: "Bake until hot and bubbly." },
    ],
    tag_ids: tag("Chicken", "Dinner", "Easy", "Meal Prep"),
  },

  {
    title: "Air Fryer Eggplant",
    source_url: "https://www.pinkwhen.com/air-fryer-eggplant/",
    source_name: "pinkwhen.com",
    prep_time: 5,
    cook_time: 15,
    servings: 2,
    servings_unit: "servings",
    effort: "easy",
    ingredients: [
      { amount: "1", unit: null, ingredient: "eggplant" },
      { amount: "2", unit: "tbsp", ingredient: "olive oil, extra virgin" },
      { amount: "1", unit: "tsp", ingredient: "garlic powder" },
      { amount: "½", unit: "tsp", ingredient: "ground black pepper" },
      { amount: "1", unit: "tsp", ingredient: "smoked paprika" },
      { amount: "1", unit: "tsp", ingredient: "Italian seasoning" },
      { amount: null, unit: null, ingredient: "Fresh parsley, to finish" },
    ],
    instructions: [
      { step: 1, text: "Slice eggplant into 1-inch pieces." },
      { step: 2, text: "Toss in olive oil until fully coated." },
      { step: 3, text: "Add seasonings and toss." },
      { step: 4, text: "Single layer in air fryer basket. 350°F for 13–15 minutes, tossing halfway. Tops should be golden brown." },
      { step: 5, text: "Top with fresh parsley before serving." },
    ],
    tag_ids: tag("Vegetarian", "Vegan", "Sides", "Easy"),
  },

  {
    title: "Spicy Maple Acorn Squash",
    source_url: "https://blackgirlseat.com/spicy-maple-acorn-squash-made-easy-in-the-oven/",
    source_name: "blackgirlseat.com",
    prep_time: 5,
    cook_time: 30,
    servings: 4,
    servings_unit: "servings",
    effort: "easy",
    ingredients: [
      { amount: "1", unit: null, ingredient: "acorn squash" },
      { amount: "2", unit: "tbsp", ingredient: "olive oil" },
      { amount: "2", unit: "tbsp", ingredient: "maple syrup" },
      { amount: null, unit: null, ingredient: "Cayenne pepper (Japanese 7 spice from Central Market)" },
    ],
    instructions: [
      { step: 1, text: "Cut into slices." },
      { step: 2, text: "Brush oil, maple syrup, and cayenne onto slices." },
      { step: 3, text: "Bake 30 minutes at 400°F." },
    ],
    tag_ids: tag("Vegetarian", "Vegan", "Sides", "Easy"),
  },

  {
    title: "Szechwan Green Beans",
    source_url: "https://www.allrecipes.com/recipe/247349/spicy-szechuan-green-beans/",
    source_name: "allrecipes.com",
    prep_time: 5,
    cook_time: 10,
    servings: 2,
    servings_unit: "servings",
    effort: "easy",
    ingredients: [
      { amount: null, unit: null, ingredient: "Green beans" },
      { amount: "¼", unit: "cup", ingredient: "water" },
      { amount: "1", unit: "tbsp", ingredient: "rice vinegar" },
      { amount: "2", unit: "tbsp", ingredient: "soy sauce" },
      { amount: "1", unit: "tsp", ingredient: "sesame oil" },
      { amount: null, unit: null, ingredient: "Peppercorn" },
    ],
    instructions: [
      { step: 1, text: "Steam beans with ¼ cup water for ~5 minutes." },
      { step: 2, text: "Add rice vinegar, soy sauce, sesame oil, and peppercorn. Toss." },
    ],
    tag_ids: tag("Vegetarian", "Vegan", "Sides", "Easy"),
  },
];

let created = 0, failed = 0;
for (const recipe of recipes) {
  const res = await fetch(`${API}/recipes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(recipe),
  });
  const json = await res.json();
  if (res.ok) {
    console.log(`✓ ${recipe.title}`);
    created++;
  } else {
    console.log(`✗ ${recipe.title}: ${json.error}`);
    failed++;
  }
}
console.log(`\n${created} created, ${failed} failed`);
