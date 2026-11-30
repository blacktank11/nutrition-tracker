// Lebensmittel-Datenbank. Alle Nährwerte pro 100 g.
// Reihenfolge der Werte: [kcal, Protein g, Kohlenhydrate g, Fett g, Kalium mg, Natrium mg]
// Richtwerte, orientiert an USDA FoodData Central und üblichen deutschen Packungsangaben.
// est:true = Schätzwert (stark marken- oder zubereitungsabhängig).

export const CATS = [
  { id: 'protein', name: 'Protein' },
  { id: 'carbs', name: 'Kohlenhydrate' },
  { id: 'fruit', name: 'Obst' },
  { id: 'veg', name: 'Gemüse' },
  { id: 'fat', name: 'Gesunde Fette' },
  { id: 'other', name: 'Sonstiges' },
];

export const SLOTS = [
  { id: 'breakfast', name: 'Frühstück', icon: '🌅' },
  { id: 'lunch', name: 'Mittagessen', icon: '🍽️' },
  { id: 'snack', name: 'Snack', icon: '🍎' },
  { id: 'dinner', name: 'Abendessen', icon: '🌙' },
];

export const HABITS = [
  { id: 'water', icon: '💧', name: 'Regelmäßig Wasser trinken' },
  { id: 'slow', icon: '🐢', name: 'Langsam essen' },
  { id: 'fizz', icon: '🫧', name: 'Kohlensäure reduzieren' },
  { id: 'fiber', icon: '🌾', name: 'Ballaststoffe schrittweise steigern' },
  { id: 'plants', icon: '🥦', name: 'Obst und Gemüse essen' },
  { id: 'walk', icon: '🚶', name: 'Spazieren gehen' },
  { id: 'sleep', icon: '😴', name: 'Ausreichend schlafen' },
  { id: 'fresh', icon: '🥗', name: 'Wenig stark Verarbeitetes' },
];

export const SKIN = {
  am: [
    { id: 'clean', icon: '🫧', name: 'Gesicht sanft reinigen' },
    { id: 'moist', icon: '🧴', name: 'Feuchtigkeitspflege' },
    { id: 'sun', icon: '☀️', name: 'Sonnenschutz' },
  ],
  pm: [
    { id: 'clean', icon: '🫧', name: 'Gesicht reinigen' },
    { id: 'moist', icon: '🧴', name: 'Feuchtigkeitspflege' },
  ],
};

const F = (id, name, cat, icon, n, def, extra = {}) => ({
  id, name, cat, icon, def,
  n: { kcal: n[0], p: n[1], c: n[2], f: n[3], k: n[4], na: n[5] },
  ...extra,
});

export const FOODS = [
  // ---------- Protein ----------
  F('ei', 'Ei', 'protein', '🥚', [143, 12.6, 0.7, 9.5, 138, 142], 110, { unit: ['Stück', 55, 6], note: 'Größe M, ca. 55 g ohne Schale' }),
  F('magerquark', 'Magerquark', 'protein', '🥣', [67, 12, 4, 0.3, 130, 40], 250, { portions: [['150 g', 150], ['250 g', 250], ['500 g', 500]] }),
  F('haehnchen_roh', 'Hähnchenbrust (roh gewogen)', 'protein', '🍗', [120, 22.5, 0, 2.6, 334, 45], 100, { portions: [['100 g', 100], ['150 g', 150], ['200 g', 200]] }),
  F('haehnchen_gegart', 'Hähnchenbrust (gegart gewogen)', 'protein', '🍗', [165, 31, 0, 3.6, 256, 74], 100, { portions: [['100 g', 100], ['150 g', 150]], note: 'ohne Salz gegart' }),
  F('joghurt', 'Naturjoghurt 3,5 %', 'protein', '🥛', [61, 3.5, 4.7, 3.3, 155, 46], 200, { portions: [['150 g', 150], ['200 g', 200], ['500 g', 500]] }),
  F('joghurt15', 'Naturjoghurt 1,5 %', 'protein', '🥛', [48, 3.8, 5, 1.5, 160, 50], 200, { portions: [['150 g', 150], ['200 g', 200]], est: true }),
  F('skyr', 'Skyr natur', 'protein', '🥛', [63, 11, 4, 0.2, 150, 50], 200, { portions: [['150 g', 150], ['200 g', 200], ['450 g', 450]], est: true }),
  F('huettenkaese', 'Hüttenkäse', 'protein', '🧀', [98, 11.1, 3.4, 4.3, 104, 364], 200, { portions: [['100 g', 100], ['200 g', 200]] }),
  F('linsen_tr', 'Linsen (trocken)', 'protein', '🫘', [352, 24.6, 52, 1.1, 677, 6], 80, { portions: [['60 g', 60], ['80 g', 80], ['100 g', 100]] }),
  F('linsen_gek', 'Linsen (gekocht)', 'protein', '🫘', [116, 9, 20, 0.4, 369, 2], 200, { portions: [['150 g', 150], ['200 g', 200]], note: 'ohne Salz gekocht' }),
  F('rote_linsen', 'Rote Linsen (trocken)', 'protein', '🫘', [358, 24, 54, 2.2, 668, 7], 80, { portions: [['60 g', 60], ['80 g', 80]] }),
  F('kidney', 'Kidneybohnen (Dose, abgetropft)', 'protein', '🫘', [105, 7, 15, 0.6, 250, 230], 125, { portions: [['125 g', 125], ['250 g', 250]], est: true }),
  F('kichererbsen', 'Kichererbsen (Dose, abgetropft)', 'protein', '🫘', [139, 7, 20, 2.6, 144, 212], 125, { portions: [['125 g', 125], ['250 g', 250]], est: true }),
  F('lachs', 'Lachs (roh)', 'protein', '🐟', [208, 20.4, 0, 13.4, 363, 59], 125, { portions: [['125 g', 125], ['150 g', 150]] }),
  F('kabeljau', 'Kabeljau / Seelachs (roh)', 'protein', '🐟', [82, 17.8, 0, 0.7, 413, 54], 150, { portions: [['125 g', 125], ['150 g', 150]] }),
  F('thunfisch', 'Thunfisch im eigenen Saft (Dose)', 'protein', '🐟', [116, 25.5, 0, 0.8, 237, 247], 100, { portions: [['1 Dose, 100 g', 100]], est: true }),
  F('pute', 'Putenbrust (roh)', 'protein', '🍗', [114, 23.7, 0, 1.5, 293, 60], 100, { portions: [['100 g', 100], ['150 g', 150]], est: true }),
  F('rinderhack', 'Rinderhack mager (roh)', 'protein', '🥩', [176, 20, 0, 10, 321, 66], 125, { portions: [['125 g', 125], ['250 g', 250]] }),
  F('tofu', 'Tofu natur', 'protein', '⬜', [125, 13, 1.5, 7.5, 150, 10], 150, { portions: [['100 g', 100], ['200 g', 200]], est: true }),
  F('milch', 'Milch 1,5 %', 'protein', '🥛', [47, 3.4, 4.9, 1.5, 155, 44], 250, { portions: [['200 ml', 206], ['250 ml', 258]] }),
  F('erbsen', 'Erbsen (TK)', 'protein', '🟢', [77, 5.2, 11, 0.4, 153, 108], 150, { portions: [['100 g', 100], ['150 g', 150]], est: true }),
  F('gouda', 'Gouda / Schnittkäse', 'protein', '🧀', [356, 25, 2.2, 27.4, 121, 819], 30, { portions: [['1 Scheibe, 30 g', 30], ['60 g', 60]] }),

  // ---------- Kohlenhydrate ----------
  F('haferflocken', 'Haferflocken', 'carbs', '🌾', [372, 13.5, 59, 7, 360, 6], 60, { portions: [['40 g', 40], ['60 g', 60], ['80 g', 80]] }),
  F('reis_roh', 'Reis weiß (trocken)', 'carbs', '🍚', [365, 7.1, 80, 0.7, 115, 5], 75, { portions: [['60 g', 60], ['75 g', 75], ['100 g', 100]] }),
  F('reis_gek', 'Reis weiß (gekocht)', 'carbs', '🍚', [130, 2.7, 28, 0.3, 35, 1], 200, { portions: [['150 g', 150], ['200 g', 200], ['250 g', 250]], note: 'ohne Salz gekocht' }),
  F('nudeln_roh', 'Nudeln (trocken)', 'carbs', '🍝', [371, 13, 75, 1.5, 223, 6], 100, { portions: [['80 g', 80], ['100 g', 100], ['125 g', 125]] }),
  F('nudeln_gek', 'Nudeln (gekocht)', 'carbs', '🍝', [158, 5.8, 31, 0.9, 44, 1], 250, { portions: [['200 g', 200], ['250 g', 250]], note: 'ohne Salz gekocht' }),
  F('vknudeln', 'Vollkornnudeln (trocken)', 'carbs', '🍝', [350, 13.5, 66, 2.5, 215, 8], 100, { portions: [['80 g', 80], ['100 g', 100]], est: true }),
  F('kartoffeln_roh', 'Kartoffeln (roh)', 'carbs', '🥔', [77, 2, 17, 0.1, 421, 6], 300, { portions: [['200 g', 200], ['300 g', 300], ['400 g', 400]] }),
  F('kartoffeln_gek', 'Kartoffeln (gekocht)', 'carbs', '🥔', [86, 1.7, 20, 0.1, 328, 5], 300, { portions: [['200 g', 200], ['300 g', 300]], note: 'ohne Salz gekocht' }),
  F('suesskartoffel', 'Süßkartoffel (roh)', 'carbs', '🍠', [86, 1.6, 20, 0.1, 337, 55], 250, { portions: [['200 g', 200], ['250 g', 250]] }),
  F('vollkornbrot', 'Vollkornbrot', 'carbs', '🍞', [220, 7.5, 40, 1.5, 250, 480], 100, { unit: ['Scheibe', 50, 4], est: true }),
  F('quinoa', 'Quinoa (trocken)', 'carbs', '🌾', [368, 14, 64, 6, 563, 5], 70, { portions: [['60 g', 60], ['80 g', 80]] }),

  // ---------- Obst ----------
  F('banane', 'Banane', 'fruit', '🍌', [89, 1.1, 23, 0.3, 358, 1], 120, { unit: ['Stück', 120, 3], note: 'mittelgroß, ohne Schale ca. 120 g' }),
  F('apfel', 'Apfel', 'fruit', '🍎', [52, 0.3, 14, 0.2, 107, 1], 180, { unit: ['Stück', 180, 2] }),
  F('orange', 'Orange', 'fruit', '🍊', [47, 0.9, 12, 0.1, 181, 0], 150, { unit: ['Stück', 150, 2] }),
  F('kiwi', 'Kiwi', 'fruit', '🥝', [61, 1.1, 15, 0.5, 312, 3], 75, { unit: ['Stück', 75, 3] }),
  F('erdbeeren', 'Erdbeeren', 'fruit', '🍓', [32, 0.7, 7.7, 0.3, 153, 1], 150, { portions: [['100 g', 100], ['150 g', 150], ['250 g', 250]] }),
  F('trauben', 'Trauben', 'fruit', '🍇', [69, 0.7, 18, 0.2, 191, 2], 125, { portions: [['100 g', 100], ['125 g', 125]] }),
  F('blaubeeren', 'Blaubeeren', 'fruit', '🫐', [57, 0.7, 14.5, 0.3, 77, 1], 125, { portions: [['75 g', 75], ['125 g', 125]] }),
  F('himbeeren', 'Himbeeren', 'fruit', '🍓', [52, 1.2, 12, 0.7, 151, 1], 125, { portions: [['75 g', 75], ['125 g', 125]] }),
  F('birne', 'Birne', 'fruit', '🍐', [57, 0.4, 15, 0.1, 116, 1], 170, { unit: ['Stück', 170, 2] }),
  F('mandarine', 'Mandarine', 'fruit', '🍊', [53, 0.8, 13.3, 0.3, 166, 2], 70, { unit: ['Stück', 70, 4] }),
  F('wassermelone', 'Wassermelone', 'fruit', '🍉', [30, 0.6, 7.6, 0.2, 112, 1], 250, { portions: [['150 g', 150], ['250 g', 250]] }),

  // ---------- Gemüse ----------
  F('brokkoli', 'Brokkoli', 'veg', '🥦', [34, 2.8, 6.6, 0.4, 316, 33], 150, { portions: [['100 g', 100], ['150 g', 150], ['250 g', 250]] }),
  F('spinat', 'Spinat', 'veg', '🥬', [23, 2.9, 3.6, 0.4, 558, 79], 100, { portions: [['50 g', 50], ['100 g', 100], ['200 g', 200]] }),
  F('tomaten', 'Tomaten', 'veg', '🍅', [18, 0.9, 3.9, 0.2, 237, 5], 120, { unit: ['Stück', 120, 3] }),
  F('karotten', 'Karotten', 'veg', '🥕', [41, 0.9, 9.6, 0.2, 320, 69], 100, { unit: ['Stück', 80, 3] }),
  F('gurke', 'Gurke', 'veg', '🥒', [15, 0.7, 3.6, 0.1, 147, 2], 150, { portions: [['100 g', 100], ['½ Gurke, 200 g', 200]] }),
  F('paprika', 'Paprika rot', 'veg', '🫑', [31, 1, 6, 0.3, 211, 4], 150, { unit: ['Stück', 150, 2] }),
  F('zucchini', 'Zucchini', 'veg', '🥒', [17, 1.2, 3.1, 0.3, 261, 8], 200, { portions: [['150 g', 150], ['200 g', 200]] }),
  F('champignons', 'Champignons', 'veg', '🍄', [22, 3.1, 3.3, 0.3, 318, 5], 150, { portions: [['100 g', 100], ['250 g', 250]] }),
  F('blumenkohl', 'Blumenkohl', 'veg', '🥦', [25, 1.9, 5, 0.3, 299, 30], 200, { portions: [['150 g', 150], ['200 g', 200]] }),
  F('zwiebel', 'Zwiebel', 'veg', '🧅', [40, 1.1, 9.3, 0.1, 146, 4], 80, { unit: ['Stück', 80, 2] }),
  F('salat', 'Blattsalat', 'veg', '🥬', [14, 0.9, 3, 0.1, 141, 10], 80, { portions: [['50 g', 50], ['80 g', 80]] }),
  F('mais', 'Mais (Dose, abgetropft)', 'veg', '🌽', [80, 2.5, 15, 1.2, 135, 200], 140, { portions: [['70 g', 70], ['140 g', 140]], est: true }),

  // ---------- Gesunde Fette ----------
  F('mandeln', 'Mandeln', 'fat', '🌰', [579, 21.2, 21.6, 49.9, 733, 1], 30, { portions: [['20 g', 20], ['30 g', 30]] }),
  F('walnuesse', 'Walnüsse', 'fat', '🌰', [654, 15.2, 13.7, 65.2, 441, 2], 30, { portions: [['20 g', 20], ['30 g', 30]] }),
  F('cashews', 'Cashewkerne', 'fat', '🥜', [553, 18.2, 30.2, 43.9, 660, 12], 30, { portions: [['20 g', 20], ['30 g', 30]] }),
  F('kuerbiskerne', 'Kürbiskerne', 'fat', '🎃', [559, 30.2, 10.7, 49, 809, 7], 20, { portions: [['10 g', 10], ['20 g', 20]] }),
  F('avocado', 'Avocado', 'fat', '🥑', [160, 2, 8.5, 14.7, 485, 7], 75, { portions: [['½ Stück, 75 g', 75], ['1 Stück, 150 g', 150]] }),
  F('olivenoel', 'Olivenöl', 'fat', '🫒', [884, 0, 0, 100, 1, 2], 12, { unit: ['EL', 12, 3] }),
  F('erdnussmus', 'Erdnussmus (100 % Erdnuss)', 'fat', '🥜', [596, 26, 12, 49, 650, 5], 20, { portions: [['1 TL, 10 g', 10], ['1 EL, 20 g', 20]], est: true }),
  F('leinsamen', 'Leinsamen', 'fat', '🌱', [534, 18.3, 28.9, 42.2, 813, 30], 10, { unit: ['EL', 10, 3] }),
  F('chia', 'Chiasamen', 'fat', '🌱', [486, 16.5, 42, 30.7, 407, 16], 10, { unit: ['EL', 10, 3] }),

  // ---------- Sonstiges ----------
  F('salz', 'Salz (zum Kochen / Nachsalzen)', 'other', '🧂', [0, 0, 0, 0, 8, 38758], 1, { portions: [['Prise, 0,5 g', 0.5], ['1 g', 1], ['½ TL, 3 g', 3]], note: 'Gekochte Lebensmittel sind hier ohne Salz gerechnet.' }),
  F('honig', 'Honig', 'other', '🍯', [304, 0.3, 82, 0, 52, 4], 10, { unit: ['TL', 10, 3] }),
  F('schokolade', 'Zartbitterschokolade 70 %', 'other', '🍫', [598, 7.8, 46, 43, 715, 20], 20, { portions: [['2 Stück, 20 g', 20], ['40 g', 40]] }),
  F('schinken', 'Kochschinken', 'other', '🥓', [110, 19, 1, 3.5, 290, 1000], 30, { unit: ['Scheibe', 30, 4], est: true }),
  F('pizza', 'Tiefkühlpizza', 'other', '🍕', [250, 10, 30, 10, 180, 500], 350, { portions: [['½ Pizza, 175 g', 175], ['1 Pizza, 350 g', 350]], est: true }),
  F('chips', 'Kartoffelchips', 'other', '🥔', [536, 7, 53, 35, 1196, 527], 30, { portions: [['30 g', 30], ['50 g', 50]], est: true }),
];

export const FOOD_BY_ID = Object.fromEntries(FOODS.map(f => [f.id, f]));

// Beispiel-Mahlzeiten aus dem Plan (frei anpassbar).
export const SEED_MEALS = [
  { id: 'seed1', name: 'Haferflocken-Bowl', slot: 'breakfast', icon: '🥣', fav: true, items: [{ foodId: 'haferflocken', g: 60 }, { foodId: 'banane', g: 120 }, { foodId: 'joghurt', g: 200 }] },
  { id: 'seed2', name: 'Hähnchen mit Kartoffeln & Spinat', slot: 'lunch', icon: '🍗', fav: false, items: [{ foodId: 'haehnchen_roh', g: 150 }, { foodId: 'kartoffeln_gek', g: 300 }, { foodId: 'spinat', g: 100 }] },
  { id: 'seed3', name: 'Obst & Mandeln', slot: 'snack', icon: '🍊', fav: false, items: [{ foodId: 'orange', g: 150 }, { foodId: 'kiwi', g: 75 }, { foodId: 'mandeln', g: 30 }] },
  { id: 'seed4', name: 'Reis mit Ei & Brokkoli', slot: 'dinner', icon: '🍚', fav: false, items: [{ foodId: 'reis_gek', g: 200 }, { foodId: 'ei', g: 110 }, { foodId: 'brokkoli', g: 150 }, { foodId: 'tomaten', g: 120 }] },
  { id: 'seed5', name: 'Magerquark pur', slot: 'snack', icon: '🥣', fav: false, items: [{ foodId: 'magerquark', g: 250 }] },
];
