import type { Recipe } from "./types";

interface SeedData {
  title: string;
  summary: string;
  ingredients: string[];
  steps: string[];
  category: string;
  emoji: string;
}

const SEEDS: SeedData[] = [
  {
    title: "Spaghetti Carbonara",
    summary: "Römischer Klassiker mit Guanciale, Eigelb und Pecorino.",
    ingredients: ["400 g Spaghetti", "200 g Guanciale", "4 Eigelb", "100 g Pecorino", "Schwarzer Pfeffer"],
    steps: ["Spaghetti in Salzwasser al dente kochen.", "Guanciale in Streifen schneiden und knusprig braten.", "Eigelb mit geriebenem Pecorino und Pfeffer verrühren.", "Nudeln abgießen, mit dem Fett des Guanciale vermengen.", "Vom Herd nehmen, Ei-Käse-Masse unterrühren, servieren."],
    category: "Hauptgericht",
    emoji: "🍝",
  },
  {
    title: "Pad Thai",
    summary: "Thailändische gebratene Reisnudeln mit Tamarinde und Erdnüssen.",
    ingredients: ["200 g Reisnudeln", "150 g Hähnchen oder Tofu", "2 Eier", "100 g Sojasprossen", "Tamarindenpaste, Fischsauce, Zucker", "Geröstete Erdnüsse"],
    steps: ["Reisnudeln in warmem Wasser einweichen.", "Wok erhitzen, Protein anbraten, zur Seite schieben.", "Eier hineinschlagen, stocken lassen.", "Nudeln und Sauce hinzugeben, alles vermengen.", "Mit Sprossen und Erdnüssen bestreuen."],
    category: "Hauptgericht",
    emoji: "🍜",
  },
  {
    title: "Chicken Tikka Masala",
    summary: "Indisches Curry mit mariniertem, gegrilltem Hähnchen in Tomaten-Sahne-Sauce.",
    ingredients: ["500 g Hähnchenbrust", "Joghurt, Ingwer, Knoblauch, Garam Masala", "Passierte Tomaten", "Sahne", "Zwiebeln, Chilipulver"],
    steps: ["Hähnchen mit Joghurt und Gewürzen marinieren, 2 h ziehen lassen.", "Im Ofen oder in der Pfanne garen.", "Zwiebeln anschwitzen, Tomaten und Gewürze hinzugeben.", "Sahne unterrühren, Hähnchen in die Sauce geben.", "Mit Reis oder Naan servieren."],
    category: "Hauptgericht",
    emoji: "🍛",
  },
  {
    title: "Lachs-Maki",
    summary: "Sushi-Rollen mit frischem Lachs und Gurke.",
    ingredients: ["300 g Sushi-Reis", "200 g frischer Lachs", "1 Gurke", "Nori-Algenblätter", "Reisessig, Zucker, Salz", "Wasabi, Sojasauce"],
    steps: ["Reis kochen und mit gewürztem Reisessig abkühlen lassen.", "Lachs und Gurke in Streifen schneiden.", "Nori auf die Bambusmatte legen, Reis dünn auftragen.", "Füllung in die Mitte legen und fest aufrollen.", "In 6–8 Stücke schneiden, mit Wasabi servieren."],
    category: "Hauptgericht",
    emoji: "🍣",
  },
  {
    title: "Tacos al Pastor",
    summary: "Mexikanische Straßentacos mit mariniertem Schweinefleisch und Ananas.",
    ingredients: ["500 g Schweineschulter", "Ananassaft, Chili, Kreuzkümmel", "Mais-Tortillas", "Frische Ananas", "Zwiebeln, Koriander, Limette"],
    steps: ["Fleisch mit Marinade über Nacht ziehen lassen.", "Im Ofen oder in der Pfanne scharf anbraten.", "In kleine Stücke schneiden, mit Ananaswürfeln vermengen.", "In warme Tortillas füllen.", "Mit Zwiebeln, Koriander und Limette toppen."],
    category: "Hauptgericht",
    emoji: "🌮",
  },
  {
    title: "Ratatouille",
    summary: "Französischer Gemüseeintopf aus der Provence.",
    ingredients: ["1 Aubergine", "2 Zucchini", "2 Paprika", "4 Tomaten", "1 Zwiebel, Knoblauch, Thymian", "Olivenöl"],
    steps: ["Gemüse in gleich große Würfel schneiden.", "Zucchini, Aubergine und Paprika getrennt anbraten.", "Zwiebeln und Knoblauch anschwitzen, Tomaten hinzugeben.", "Alles in einem Topf schichten, würzen.", "30 Minuten bei niedriger Hitze schmoren lassen."],
    category: "Hauptgericht",
    emoji: "🍆",
  },
  {
    title: "Boeuf Bourguignon",
    summary: "Burgundischer Rinderschmorbraten in Rotwein.",
    ingredients: ["1 kg Rindergulasch", "750 ml kräftiger Rotwein", "200 g Speck", "Möhren, Zwiebeln, Knoblauch", "Rinderfond, Tomatenmark, Thymian, Lorbeer"],
    steps: ["Fleisch in Rotwein mit Gemüse über Nacht marinieren.", "Speck auslassen, Fleisch scharf anbraten.", "Marinade und Fond angießen.", "3 Stunden bei 150 °C schmoren.", "Mit Baguette oder Kartoffelpüree servieren."],
    category: "Hauptgericht",
    emoji: "🥩",
  },
  {
    title: "Caesar Salad",
    summary: "Amerikanischer Klassiker mit Croutons und Parmesan-Dressing.",
    ingredients: ["2 Romana-Salatherzen", "50 g Parmesan", "Weißbrot für Croutons", "1 Eigelb, Sardellen, Knoblauch, Zitrone", "Olivenöl, Worcestersauce"],
    steps: ["Salat waschen, trocken schleudern, in mundgerechte Stücke zupfen.", "Croutons in Olivenöl goldbraun rösten.", "Dressing aus Eigelb, Sardellen, Knoblauch, Zitrone und Öl mixen.", "Salat mit Dressing und Croutons vermengen.", "Mit Parmesanhobeln bestreuen."],
    category: "Salat",
    emoji: "🥗",
  },
  {
    title: "Shakshuka",
    summary: "Orientalische Pfanne mit pochierten Eiern in Tomatensauce.",
    ingredients: ["1 Dose stückige Tomaten", "1 Paprika", "1 Zwiebel, 2 Knoblauchzehen", "4 Eier", "Kreuzkümmel, Paprikapulver, Chili", "Fladenbrot"],
    steps: ["Zwiebeln, Knoblauch und Paprika würfeln und anschwitzen.", "Gewürze und Tomaten hinzugeben, 15 Minuten köcheln lassen.", "Mit dem Löffel Mulden eindrücken, Eier hineinschlagen.", "Zugedeckt pochieren, bis das Eiweiß stockt.", "Mit Fladenbrot servieren."],
    category: "Frühstück",
    emoji: "🍳",
  },
  {
    title: "Paella Valenciana",
    summary: "Spanische Reispfanne mit Huhn, Kaninchen und Bohnen.",
    ingredients: ["400 g Paella-Reis", "300 g Hähnchenschenkel", "200 g grüne Bohnen", "Tomaten, Safran, Knoblauch", "Hähnchenfond", "Zitrone"],
    steps: ["Fleisch in der Paella-Pfanne anbraten.", "Bohnen und Tomaten hinzugeben, kurz mitbraten.", "Reis und Fond angießen, Safran zugeben.", "Ca. 20 Minuten köcheln lassen, nicht umrühren.", "5 Minuten ruhen lassen, mit Zitrone servieren."],
    category: "Hauptgericht",
    emoji: "🥘",
  },
  {
    title: "Banh Mi",
    summary: "Vietnamesisches Sandwich mit eingelegtem Gemüse und Koriander.",
    ingredients: ["Baguette", "200 g gebratenes Schweinefleisch oder Tofu", "Möhre und Rettich (eingelegt)", "Gurke, Koriander, Chili", "Mayonnaise, Sojasauce, Limette"],
    steps: ["Möhre und Rettich in Essig-Zucker-Lake einlegen.", "Baguette aufschneiden, mit Mayonnaise bestreichen.", "Fleisch bzw. Tofu in die Mitte legen.", "Eingelegtes Gemüse, Gurke, Koriander und Chili daraufgeben.", "Mit Sojasauce-Limette-Mischung beträufeln."],
    category: "Snack",
    emoji: "🥪",
  },
  {
    title: "Kaiserschmarrn",
    summary: "Österreichische Süßspeise mit Rosinen und Puderzucker.",
    ingredients: ["250 g Mehl", "4 Eier", "300 ml Milch", "50 g Zucker", "Rosinen", "Butter, Puderzucker"],
    steps: ["Aus Mehl, Eiern, Milch und Zucker einen glatten Teig rühren.", "Rosinen unterheben, 10 Minuten quellen lassen.", "Butter in der Pfanne erhitzen, Teig hineingeben.", "Bei mittlerer Hitze goldbraun backen, wenden und zerreißen.", "Mit Puderzucker bestäuben, mit Apfelmus servieren."],
    category: "Dessert",
    emoji: "🥞",
  },
];

const OWN_SEEDS: SeedData[] = [
  { title: "Linsendahl", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🍛" },
  { title: "Shakshuka", summary: "", ingredients: [], steps: [], category: "Frühstück", emoji: "🍳" },
  { title: "Flammkuchen", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🥨" },
  { title: "Pizza", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🍕" },
  { title: "Melanzani-Burger", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🍔" },
  { title: "Thailändische Kokossuppe", summary: "", ingredients: [], steps: [], category: "Suppe", emoji: "🥥" },
  { title: "Topfennockerl", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🥟" },
  { title: "Parmigiana", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🍆" },
  { title: "Blattspinatsalat mit Erdbeeren und Feta", summary: "", ingredients: [], steps: [], category: "Salat", emoji: "🥗" },
  { title: "Thunfisch mit Crème fraîche", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🐟" },
  { title: "Tomatenrisotto", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🍅" },
  { title: "Halloumi-Burger", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🍔" },
  { title: "Schmortopf divers", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🍲" },
  { title: "Salat mit Ziegenkäse", summary: "", ingredients: [], steps: [], category: "Salat", emoji: "🐐" },
  { title: "Tarte", summary: "", ingredients: [], steps: [], category: "Dessert", emoji: "🥧" },
  { title: "Gnocchi mit Rucolabutter", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🥬" },
  { title: "Risotto mit Zucchini und Walnüssen", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🥜" },
  { title: "Gnocchi-Auflauf", summary: "", ingredients: [], steps: [], category: "Hauptgericht", emoji: "🧀" },
];

export const EXTERNAL_RECIPES: Recipe[] = SEEDS.map((seed, index) => ({
  id: `external-${index}`,
  source: "external",
  createdAt: 0,
  ...seed,
}));

export const OWN_SEED_RECIPES: Recipe[] = OWN_SEEDS.map((seed, index) => ({
  id: `seed-own-${index}`,
  source: "own",
  createdAt: 0,
  ...seed,
}));
