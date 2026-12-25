// VorratPilot: Orte, Arten, Einheiten, Vorlagen, Rezepte und Symbole. Aus dieser Datei entstehen auch die Android-Daten.
/** Ort: Name, Symbol, kühlt? */
export const ZONES = {
  FRIDGE: ["Kühlschrank", "fridge", true], FREEZER: ["Gefrierfach", "snow", true], PANTRY: ["Vorratsschrank", "shelf", false], FRUIT_BASKET: ["Obstkorb", "apple", false], CELLAR: ["Keller", "stairs", false], HOUSEHOLD: ["Haushalt", "spray", false], EMERGENCY: ["Notvorrat", "torch", false],
};
/** Art: Name, Farbe, Symbol, Tage im Gefrierfach. Reihenfolge wie im Supermarkt. */
export const CATEGORIES = {
  PRODUCE: ["Obst und Gemüse", "#4f8a3a", "apple", 240], BAKERY: ["Brot und Gebäck", "#a9702c", "bread", 90], DAIRY: ["Milch, Käse, Eier", "#5b8fb0", "milk", 90], MEAT_FISH: ["Fleisch und Fisch", "#b04a42", "fish", 120], GRAINS: ["Nudeln, Reis, Mehl", "#c08a2e", "wheat", 365], CANNED: ["Dosen und Gläser", "#a03d5c", "jar", 90], SPICES_OILS: ["Öle, Soßen, Gewürze", "#8a7a1f", "drop", 180], FROZEN: ["Tiefkühlkost", "#4a7fa8", "snow", 180], BEVERAGES: ["Getränke", "#2f7f8c", "cup", 90], SNACKS: ["Nüsse und Süßes", "#8b5a3c", "cookie", 180], HOUSEHOLD: ["Haushalt und Drogerie", "#6d6a86", "spray", 0], OTHER: ["Sonstiges", "#6f6a63", "box", 90],
};
export const EXPIRY = { MHD: "Mindestens haltbar bis", VERBRAUCHSDATUM: "Zu verbrauchen bis", KEIN_MHD: "Kein Datum" };
/** Einheit: Einzahl, Mehrzahl, Gramm je Einheit, Schritt. */
export const UNITS = { STUECK: ["Stück", "Stück", 120, 1], PACKUNG: ["Packung", "Packungen", 400, 1], GRAMM: ["g", "g", 1, 100], KILOGRAMM: ["kg", "kg", 1000, 0.25], MILLILITER: ["ml", "ml", 1, 100], LITER: ["Liter", "Liter", 1000, 0.25], DOSE: ["Dose", "Dosen", 400, 1], GLAS: ["Glas", "Gläser", 350, 1], FLASCHE: ["Flasche", "Flaschen", 1000, 1], BUND: ["Bund", "Bund", 150, 1] };
export const OUTCOMES = { CONSUMED_SAVED: "Verbraucht", WASTED: "Weggeworfen", DONATED: "Verschenkt" };
/** Gruppe: Name, Einheit, Menge je Person für 10 Tage, Beispiele, Eintrag für die Einkaufsliste, Art. */
export const GROUPS = {
  WATER: ["Getränke", "l", 20, "Wasser und Säfte, rund 2 Liter am Tag", "Mineralwasser", "BEVERAGES", "LITER"], GRAINS: ["Getreide, Brot, Kartoffeln", "kg", 3.5, "Nudeln, Reis, Haferflocken, Knäckebrot", "Knäckebrot", "BAKERY", "PACKUNG"], VEGETABLES: ["Gemüse und Hülsenfrüchte", "kg", 4, "Dosengemüse, Bohnen, Linsen, Tomaten", "Kidneybohnen", "CANNED", "DOSE"], FRUIT_NUTS: ["Obst und Nüsse", "kg", 2.5, "Apfelmus, Obst im Glas, Trockenobst, Nüsse", "Apfelmus", "CANNED", "GLAS"], DAIRY: ["Milch und Milchprodukte", "kg", 2.6, "H-Milch, Milchpulver, Hartkäse", "H-Milch", "DAIRY", "LITER"], PROTEIN: ["Fisch, Fleisch, Eier", "kg", 1.5, "Fisch und Fleisch in Dosen", "Thunfisch", "CANNED", "DOSE"], FATS: ["Fette und Öle", "kg", 0.357, "Speiseöl, Butter, Nussmus", "Rapsöl", "SPICES_OILS", "FLASCHE"],
};

const MHD = "MHD", VB = "VERBRAUCHSDATUM";
/** Name, Art, Ort, übliche Menge, Einheit, Tage haltbar, Tage nach dem Öffnen, Datumsart, Preis je Einheit, Gramm je Einheit, Notvorratsgruppe, weitere Wörter (Kassenbon, Suche) */
export const TEMPLATES = [
  ["Milch", "DAIRY", "FRIDGE", 1, "LITER", 8, 3, MHD, 1.19, 1000, "DAIRY", "vollmilch frischmilch weidemilch landmilch"],
  ["H-Milch", "DAIRY", "PANTRY", 1, "LITER", 90, 4, MHD, 1.09, 1000, "DAIRY", "hmilch haltbare"],
  ["Haferdrink", "DAIRY", "PANTRY", 1, "LITER", 180, 5, MHD, 1.49, 1000, "DAIRY", "hafermilch sojadrink mandeldrink"],
  ["Eier", "DAIRY", "FRIDGE", 10, "STUECK", 21, 0, MHD, 0.3, 60, "PROTEIN", "freilandeier bioeier"],
  ["Butter", "DAIRY", "FRIDGE", 1, "PACKUNG", 40, 21, MHD, 2.19, 250, "FATS", "markenbutter margarine"],
  ["Joghurt", "DAIRY", "FRIDGE", 1, "PACKUNG", 18, 4, MHD, 1.19, 500, "DAIRY", "naturjoghurt jogurt skyr"],
  ["Quark", "DAIRY", "FRIDGE", 1, "PACKUNG", 16, 3, MHD, 1.29, 500, "DAIRY", "magerquark speisequark"],
  ["Käse in Scheiben", "DAIRY", "FRIDGE", 1, "PACKUNG", 28, 5, MHD, 2.29, 250, "DAIRY", "gouda emmentaler edamer cheddar"],
  ["Parmesan", "DAIRY", "FRIDGE", 1, "PACKUNG", 90, 28, MHD, 3.99, 200, "DAIRY", "hartkaese grana"],
  ["Frischkäse", "DAIRY", "FRIDGE", 1, "PACKUNG", 25, 7, MHD, 1.49, 200, "DAIRY", ""],
  ["Sahne", "DAIRY", "FRIDGE", 1, "PACKUNG", 21, 3, MHD, 1.09, 200, "DAIRY", "schlagsahne"],
  ["Mozzarella", "DAIRY", "FRIDGE", 1, "PACKUNG", 18, 2, MHD, 1.09, 125, "DAIRY", ""],
  ["Hähnchenbrust", "MEAT_FISH", "FRIDGE", 1, "PACKUNG", 0, 1, VB, 5.49, 400, "PROTEIN", "haehnchen haehnchenfilet haehnchenbrustfilet pute putenbrust"],
  ["Hackfleisch", "MEAT_FISH", "FRIDGE", 1, "PACKUNG", 0, 1, VB, 4.99, 500, "PROTEIN", "rinderhack hack"],
  ["Lachsfilet", "MEAT_FISH", "FRIDGE", 1, "PACKUNG", 0, 1, VB, 5.99, 250, "PROTEIN", "lachs"],
  ["Salami", "MEAT_FISH", "FRIDGE", 1, "PACKUNG", 21, 5, MHD, 2.29, 100, "PROTEIN", ""],
  ["Kochschinken", "MEAT_FISH", "FRIDGE", 1, "PACKUNG", 12, 3, MHD, 2.29, 150, "PROTEIN", "schinken aufschnitt"],
  ["Tofu", "MEAT_FISH", "FRIDGE", 1, "PACKUNG", 45, 3, MHD, 1.99, 400, "PROTEIN", "raeuchertofu"],
  ["Äpfel", "PRODUCE", "FRUIT_BASKET", 1, "KILOGRAMM", 21, 0, MHD, 2.49, 1000, "FRUIT_NUTS", "apfel elstar braeburn"],
  ["Bananen", "PRODUCE", "FRUIT_BASKET", 1, "BUND", 5, 0, MHD, 1.59, 900, "FRUIT_NUTS", "banane"],
  ["Tomaten", "PRODUCE", "FRUIT_BASKET", 1, "PACKUNG", 7, 0, MHD, 2.29, 500, "VEGETABLES", "rispentomaten cherrytomaten"],
  ["Kartoffeln", "PRODUCE", "CELLAR", 2, "KILOGRAMM", 35, 0, MHD, 1.29, 1000, "GRAINS", "speisekartoffeln"],
  ["Möhren", "PRODUCE", "FRIDGE", 1, "KILOGRAMM", 18, 0, MHD, 1.29, 1000, "VEGETABLES", "karotten moehre"],
  ["Zwiebeln", "PRODUCE", "CELLAR", 1, "KILOGRAMM", 45, 0, MHD, 1.49, 1000, "VEGETABLES", "zwiebel"],
  ["Knoblauch", "PRODUCE", "PANTRY", 1, "STUECK", 40, 0, MHD, 0.79, 60, "VEGETABLES", ""],
  ["Paprika", "PRODUCE", "FRIDGE", 1, "PACKUNG", 8, 3, MHD, 2.29, 500, "VEGETABLES", ""],
  ["Gurke", "PRODUCE", "FRIDGE", 1, "STUECK", 7, 3, MHD, 0.89, 400, "VEGETABLES", "salatgurke schlangengurke"],
  ["Zucchini", "PRODUCE", "FRIDGE", 1, "STUECK", 8, 3, MHD, 0.89, 300, "VEGETABLES", ""],
  ["Brokkoli", "PRODUCE", "FRIDGE", 1, "STUECK", 5, 2, MHD, 1.59, 500, "VEGETABLES", "broccoli"],
  ["Champignons", "PRODUCE", "FRIDGE", 1, "PACKUNG", 5, 2, MHD, 1.99, 250, "VEGETABLES", "champignon pilze"],
  ["Salat", "PRODUCE", "FRIDGE", 1, "STUECK", 5, 2, MHD, 1.49, 300, "VEGETABLES", "kopfsalat eisbergsalat feldsalat rucola"],
  ["Zitronen", "PRODUCE", "FRIDGE", 3, "STUECK", 21, 4, MHD, 0.45, 100, "FRUIT_NUTS", "zitrone limette"],
  ["Brot", "BAKERY", "PANTRY", 1, "PACKUNG", 6, 5, MHD, 2.29, 500, "GRAINS", "vollkornbrot mischbrot bauernbrot"],
  ["Toastbrot", "BAKERY", "PANTRY", 1, "PACKUNG", 9, 6, MHD, 1.29, 500, "GRAINS", "toast buttertoast vollkorntoast"],
  ["Knäckebrot", "BAKERY", "EMERGENCY", 1, "PACKUNG", 240, 30, MHD, 1.49, 250, "GRAINS", "knaecke zwieback"],
  ["Aufbackbrötchen", "BAKERY", "PANTRY", 1, "PACKUNG", 30, 3, MHD, 1.29, 360, "GRAINS", "broetchen baguette"],
  ["Wraps", "BAKERY", "PANTRY", 1, "PACKUNG", 45, 4, MHD, 1.79, 320, "GRAINS", "tortilla wrap"],
  ["Nudeln", "GRAINS", "PANTRY", 1, "PACKUNG", 540, 0, MHD, 1.19, 500, "GRAINS", "spaghetti pasta penne fusilli"],
  ["Reis", "GRAINS", "PANTRY", 1, "KILOGRAMM", 540, 0, MHD, 2.49, 1000, "GRAINS", "basmati basmatireis langkornreis"],
  ["Haferflocken", "GRAINS", "PANTRY", 1, "PACKUNG", 270, 0, MHD, 0.89, 500, "GRAINS", "muesli"],
  ["Mehl", "GRAINS", "PANTRY", 1, "KILOGRAMM", 365, 0, MHD, 0.79, 1000, "GRAINS", "weizenmehl dinkelmehl"],
  ["Zucker", "GRAINS", "PANTRY", 1, "KILOGRAMM", 0, 0, "KEIN_MHD", 0.99, 1000, "", ""],
  ["Rote Linsen", "GRAINS", "PANTRY", 1, "PACKUNG", 540, 0, MHD, 1.79, 500, "VEGETABLES", "linsen"],
  ["Couscous", "GRAINS", "PANTRY", 1, "PACKUNG", 365, 0, MHD, 1.49, 500, "GRAINS", "bulgur"],
  ["Gehackte Tomaten", "CANNED", "PANTRY", 1, "DOSE", 700, 3, MHD, 0.79, 400, "VEGETABLES", "dosentomaten"],
  ["Passierte Tomaten", "CANNED", "PANTRY", 1, "PACKUNG", 450, 3, MHD, 0.89, 500, "VEGETABLES", "passata"],
  ["Kidneybohnen", "CANNED", "EMERGENCY", 1, "DOSE", 900, 3, MHD, 0.79, 400, "VEGETABLES", "bohnen"],
  ["Kichererbsen", "CANNED", "PANTRY", 1, "DOSE", 900, 3, MHD, 0.89, 400, "VEGETABLES", ""],
  ["Mais", "CANNED", "PANTRY", 1, "DOSE", 900, 3, MHD, 0.89, 285, "VEGETABLES", "gemuesemais"],
  ["Thunfisch", "CANNED", "EMERGENCY", 1, "DOSE", 1000, 2, MHD, 1.49, 185, "PROTEIN", ""],
  ["Kokosmilch", "CANNED", "PANTRY", 1, "DOSE", 540, 3, MHD, 1.29, 400, "FATS", ""],
  ["Apfelmus", "CANNED", "PANTRY", 1, "GLAS", 540, 7, MHD, 1.29, 700, "FRUIT_NUTS", ""],
  ["Pesto", "CANNED", "PANTRY", 1, "GLAS", 365, 7, MHD, 1.79, 190, "FATS", ""],
  ["Marmelade", "CANNED", "PANTRY", 1, "GLAS", 540, 60, MHD, 1.99, 340, "FRUIT_NUTS", "konfituere fruchtaufstrich"],
  ["Olivenöl", "SPICES_OILS", "PANTRY", 1, "FLASCHE", 450, 180, MHD, 6.99, 500, "FATS", ""],
  ["Rapsöl", "SPICES_OILS", "EMERGENCY", 1, "FLASCHE", 365, 180, MHD, 1.99, 900, "FATS", "sonnenblumenoel speiseoel"],
  ["Gemüsebrühe", "SPICES_OILS", "PANTRY", 1, "GLAS", 450, 180, MHD, 1.79, 250, "", "bruehe"],
  ["Sojasoße", "SPICES_OILS", "PANTRY", 1, "FLASCHE", 540, 180, MHD, 2.29, 250, "", "sojasauce"],
  ["Tiefkühl-Erbsen", "FROZEN", "FREEZER", 1, "PACKUNG", 365, 0, MHD, 1.59, 750, "VEGETABLES", "erbsen mischgemuese buttergemuese"],
  ["Tiefkühl-Spinat", "FROZEN", "FREEZER", 1, "PACKUNG", 365, 0, MHD, 1.29, 450, "VEGETABLES", "spinat rahmspinat blattspinat"],
  ["Tiefkühl-Beeren", "FROZEN", "FREEZER", 1, "PACKUNG", 365, 0, MHD, 2.99, 500, "FRUIT_NUTS", "beeren beerenmix himbeeren heidelbeeren"],
  ["Tiefkühlpizza", "FROZEN", "FREEZER", 1, "PACKUNG", 270, 0, MHD, 2.79, 350, "", "pizza steinofenpizza"],
  ["Mineralwasser", "BEVERAGES", "EMERGENCY", 9, "LITER", 400, 3, MHD, 0.25, 1000, "WATER", "wasser sprudel"],
  ["Apfelsaft", "BEVERAGES", "CELLAR", 1, "LITER", 270, 4, MHD, 1.39, 1000, "WATER", "saft orangensaft multivitaminsaft"],
  ["Kaffee", "BEVERAGES", "PANTRY", 1, "PACKUNG", 365, 30, MHD, 6.49, 500, "", "kaffeebohnen filterkaffee espresso"],
  ["Nüsse", "SNACKS", "EMERGENCY", 1, "PACKUNG", 180, 30, MHD, 2.29, 200, "FRUIT_NUTS", "studentenfutter mandeln walnuesse cashew"],
  ["Schokolade", "SNACKS", "PANTRY", 1, "PACKUNG", 240, 30, MHD, 1.19, 100, "", ""],
  ["Toilettenpapier", "HOUSEHOLD", "HOUSEHOLD", 1, "PACKUNG", 0, 0, "KEIN_MHD", 3.79, 800, "", "klopapier"],
  ["Spülmittel", "HOUSEHOLD", "HOUSEHOLD", 1, "FLASCHE", 0, 0, "KEIN_MHD", 0.99, 500, "", ""],
].map(([name, category, zone, quantity, unit, days, open, type, price, grams, group, words]) => ({ name, category, zone, quantity, unit, days, open, type, price, grams, group: group || "NONE", words }));

/** Zur Auswahl beim ersten Start. Nichts mit Verbrauchsdatum: Das muss man von der Packung ablesen. */
export const STARTERS = ["Milch", "Eier", "Butter", "Joghurt", "Käse in Scheiben", "Brot", "Äpfel", "Bananen", "Tomaten", "Kartoffeln", "Zwiebeln", "Möhren", "Nudeln", "Reis", "Haferflocken", "Mehl", "Gehackte Tomaten", "Kichererbsen", "Olivenöl", "Apfelmus", "Tiefkühl-Erbsen", "Tiefkühlpizza", "Mineralwasser", "Kaffee"];

/** Zutat im Rezept: [passt auf, passt nicht auf]. Verglichen wird in Kleinschrift mit ae, oe, ue, ss. */
export const FOODS = {
  Nudeln: ["nudel|pasta|spaghetti|penne|fusilli|farfalle|linguine|tagliatelle|makkaroni|rigatoni", "suppe|salat"], Tomaten: ["tomate|passata", "ketchup|mark|suppe"], Zwiebeln: ["zwiebel|schalotte", "suppe|roest"], Knoblauch: ["knoblauch", "baguette|sosse"], Olivenöl: ["oel\\b", "erdnuss|kokos"], Öl: ["oel\\b", "kokos"], Parmesan: ["parmesan|grana|pecorino|hartkaese", ""], Reis: ["(^|[^p])reis\\b", "milchreis|waffel"], Kokosmilch: ["kokosmilch", ""], Möhren: ["moehre|karotte", "saft"], Paprika: ["paprika", "pulver|gewuerz|chips"], Zucchini: ["zucchini", ""], Kichererbsen: ["kichererbse", ""], Kartoffeln: ["kartoffel", "chips|salat|pueree|mehl"], Eier: ["eier\\b|\\bei\\b", "likoer|nudel"], Butter: ["butter\\b|margarine", "erdnuss"], Salami: ["salami|schinken|speck", "pizza"], Brot: ["brot\\b|broetchen|toast|baguette", "knaecke"], Linsen: ["linsen", "suppe"], Bananen: ["banane", "chips"], Haferflocken: ["haferflocken|muesli", ""], Milch: ["(^|voll|frisch|weide|land|mager|h-|\\s)milch\\b", ""], Quark: ["quark", ""], Thunfisch: ["thunfisch", ""], Zitronen: ["zitrone|limette", "limonade"], Erbsen: ["erbse|mischgemuese", "kicher|suppe"], Sojasoße: ["sojaso|sojasauce", ""], Bohnen: ["bohnen", "kaffee|gruene"], Mais: ["mais\\b", ""], Hackfleisch: ["hackfleisch|\\bhack\\b|rinderhack", ""], Pesto: ["pesto", ""], Spinat: ["spinat", ""], Mozzarella: ["mozzarella", ""], Mehl: ["mehl\\b", ""], Apfelmus: ["apfelmus|apfelmark", ""], Wraps: ["wrap|tortilla", "chips"], Frischkäse: ["frischkaese", ""], Gurke: ["gurke", "gewuerz|essig"], Käse: ["gouda|emmentaler|edamer|cheddar|kaese\\b|kaese in", "frisch|kuchen"], Champignons: ["champignon|pilze", ""], Sahne: ["sahne", "sprueh"], Gemüsebrühe: ["bruehe", ""], Äpfel: ["apfel\\b|aepfel", ""], Joghurt: ["joghurt|jogurt|skyr", ""], Couscous: ["couscous|bulgur", ""], Hähnchen: ["haehnchen|pute", ""], Brokkoli: ["brokkoli|broccoli", ""], Beeren: ["beere", "tee"], Nüsse: ["nuesse|nuss|mandel|studentenfutter", "butter|muskat|drink"], Tofu: ["tofu", ""], Lachs: ["lachs", ""],
};

const R = (id, title, minutes, servings, foods, steps) => ({ id, title, minutes, servings, foods: foods.split(","), steps });
export const RECIPES = [
  R("tomatennudeln", "Tomaten-Nudelpfanne", 18, 2, "Nudeln,Tomaten,Zwiebeln,Knoblauch,Olivenöl,Parmesan", ["Zwiebeln und Knoblauch fein würfeln und in Olivenöl glasig dünsten.", "Tomaten zugeben und 8 Minuten einkochen.", "Nudeln bissfest kochen und mit etwas Kochwasser in die Soße geben.", "Mit Parmesan bestreuen."]),
  R("curry", "Gemüsecurry mit Reis", 25, 3, "Reis,Kokosmilch,Möhren,Paprika,Zucchini,Zwiebeln,Kichererbsen", ["Reis aufsetzen.", "Gemüse klein schneiden und mit Zwiebeln und Currypulver anbraten.", "Kokosmilch und Kichererbsen zugeben, 12 Minuten köcheln.", "Abschmecken und mit Reis anrichten."]),
  R("bauernfruehstueck", "Bauernfrühstück", 20, 2, "Kartoffeln,Eier,Zwiebeln,Butter,Salami", ["Gekochte Kartoffeln in Scheiben schneiden und in Butter goldbraun braten.", "Zwiebeln und Salami oder Schinken kurz mitbraten.", "Verquirlte Eier darübergießen und stocken lassen."]),
  R("shakshuka", "Shakshuka", 22, 2, "Tomaten,Eier,Paprika,Zwiebeln,Knoblauch,Brot", ["Zwiebeln, Knoblauch und Paprika in Öl weich dünsten.", "Tomaten zugeben, würzen und 10 Minuten einkochen.", "Mulden formen, Eier hineinschlagen und zugedeckt 6 Minuten garen.", "Mit Brot essen."]),
  R("dal", "Rote-Linsen-Dal", 25, 3, "Linsen,Tomaten,Kokosmilch,Zwiebeln,Knoblauch,Reis", ["Linsen abspülen.", "Zwiebeln und Knoblauch andünsten, Linsen und Tomaten zugeben.", "Mit Kokosmilch und etwas Wasser 15 Minuten kochen.", "Mit Reis servieren."]),
  R("bananenpancakes", "Bananen-Pancakes", 15, 2, "Bananen,Haferflocken,Eier,Milch,Butter", ["Bananen mit einer Gabel zerdrücken.", "Mit Haferflocken, Eiern und einem Schuss Milch verrühren.", "Kleine Pancakes in Butter von beiden Seiten ausbacken."]),
  R("ofengemuese", "Ofengemüse mit Quark", 35, 2, "Kartoffeln,Möhren,Zucchini,Paprika,Olivenöl,Quark", ["Gemüse grob schneiden, mit Öl und Gewürzen mischen.", "Bei 200 °C etwa 30 Minuten rösten.", "Quark mit Salz und Kräutern verrühren und dazu reichen."]),
  R("thunfischnudeln", "Nudeln mit Thunfisch", 15, 2, "Nudeln,Thunfisch,Tomaten,Zwiebeln,Knoblauch,Zitronen", ["Nudeln bissfest kochen.", "Zwiebeln und Knoblauch andünsten, Tomaten und abgetropften Thunfisch zugeben.", "Mit Zitronensaft abschmecken und mit den Nudeln mischen."]),
  R("bratreis", "Bratreis mit Ei", 15, 2, "Reis,Eier,Erbsen,Möhren,Zwiebeln,Sojasoße", ["Gemüse fein würfeln und in heißem Öl anbraten.", "Gekochten Reis zugeben, kräftig anrösten und mit Sojasoße würzen.", "An den Rand schieben, Eier stocken lassen und alles mischen."]),
  R("chili", "Chili aus dem Vorrat", 30, 3, "Bohnen,Mais,Tomaten,Zwiebeln,Paprika,Hackfleisch", ["Zwiebeln und Hackfleisch kräftig anbraten, bis nichts mehr rosa ist.", "Paprika, Bohnen, Mais und Tomaten zugeben.", "15 Minuten kochen und scharf abschmecken. Geht auch ohne Fleisch."]),
  R("pestonudeln", "Pesto-Nudeln mit Spinat", 14, 2, "Nudeln,Pesto,Spinat,Mozzarella,Tomaten", ["Nudeln kochen, in den letzten Minuten den Spinat mitgaren.", "Mit Pesto und etwas Kochwasser verrühren.", "Mozzarella und Tomaten darübergeben."]),
  R("pfannkuchen", "Pfannkuchen mit Apfelmus", 20, 2, "Mehl,Milch,Eier,Butter,Apfelmus", ["Mehl, Eier, Milch und eine Prise Salz glatt rühren.", "Teig 5 Minuten ruhen lassen.", "Dünn in Butter ausbacken und mit Apfelmus essen."]),
  R("wraps", "Bunte Wraps", 10, 2, "Wraps,Frischkäse,Gurke,Paprika,Tomaten,Käse", ["Wraps kurz erwärmen und mit Frischkäse bestreichen.", "Gemüse, Käse und Reste darauf verteilen.", "Fest aufrollen und halbieren."]),
  R("champignonpfanne", "Champignon-Rahmnudeln", 18, 2, "Champignons,Sahne,Zwiebeln,Knoblauch,Nudeln,Butter", ["Champignons in Scheiben schneiden und in Butter scharf anbraten.", "Zwiebeln und Knoblauch kurz mitdünsten, Sahne zugeben.", "Etwas einkochen und mit Nudeln mischen."]),
  R("moehrensuppe", "Möhren-Kartoffel-Suppe", 25, 3, "Möhren,Kartoffeln,Zwiebeln,Gemüsebrühe,Sahne", ["Gemüse würfeln und kurz andünsten.", "Mit Brühe bedecken und 18 Minuten weich kochen.", "Pürieren und mit Sahne verfeinern."]),
  R("crumble", "Apfel-Crumble", 35, 3, "Äpfel,Haferflocken,Mehl,Butter,Joghurt", ["Äpfel würfeln und in eine Auflaufform geben.", "Haferflocken, Mehl, Butter und etwas Zucker zu Streuseln kneten.", "Bei 180 °C etwa 25 Minuten backen und mit Joghurt essen."]),
  R("couscoussalat", "Couscous-Salat", 10, 2, "Couscous,Gurke,Tomaten,Paprika,Olivenöl,Zitronen", ["Couscous mit kochendem Wasser übergießen und 5 Minuten quellen lassen.", "Gemüse fein würfeln und untermischen.", "Mit Öl, Zitronensaft und Salz abschmecken."]),
  R("brotpizza", "Brotpizza", 15, 2, "Brot,Tomaten,Käse,Salami,Paprika", ["Brotscheiben mit Tomaten bestreichen.", "Mit Gemüse, Salami und Käse belegen.", "Bei 200 °C etwa 10 Minuten überbacken."]),
  R("haehnchenpfanne", "Hähnchen-Brokkoli-Pfanne", 22, 2, "Hähnchen,Brokkoli,Reis,Sojasoße,Knoblauch,Öl", ["Hähnchen würfeln und in heißem Öl ganz durchbraten.", "Brokkoli und Knoblauch mitbraten, Sojasoße zugeben.", "Mit Reis servieren."]),
  R("beerenjoghurt", "Joghurt mit Beeren", 5, 1, "Joghurt,Beeren,Haferflocken,Nüsse,Bananen", ["Joghurt in eine Schüssel geben.", "Mit Beeren, Banane, Haferflocken und Nüssen bestreuen."]),
  R("tofupfanne", "Tofu-Gemüse-Pfanne", 20, 2, "Tofu,Paprika,Zucchini,Möhren,Sojasoße,Reis", ["Tofu trocken tupfen, würfeln und kross anbraten.", "Gemüse zugeben, bissfest garen und mit Sojasoße würzen.", "Mit Reis servieren."]),
  R("lachsnudeln", "Lachs-Spinat-Nudeln", 20, 2, "Lachs,Spinat,Sahne,Nudeln,Zitronen,Knoblauch", ["Nudeln kochen. Lachs würfeln und durchbraten.", "Spinat, Knoblauch und Sahne zugeben und kurz ziehen lassen.", "Mit Zitronensaft abschmecken und mit den Nudeln mischen."]),
  R("hackpfanne", "Hack-Kartoffel-Pfanne", 30, 3, "Hackfleisch,Kartoffeln,Paprika,Zwiebeln,Tomaten", ["Kartoffelwürfel 10 Minuten anbraten, Hackfleisch zugeben und krümelig durchbraten.", "Zwiebeln, Paprika und Tomaten zugeben und 10 Minuten garen."]),
  R("oats", "Haferflocken über Nacht", 5, 1, "Haferflocken,Milch,Äpfel,Nüsse", ["Haferflocken mit der doppelten Menge Milch im Glas verrühren.", "Über Nacht kalt stellen, morgens mit Apfel und Nüssen essen."]),
  R("frittata", "Zucchini-Frittata", 20, 2, "Eier,Zucchini,Zwiebeln,Käse,Milch", ["Zucchini und Zwiebeln in der Pfanne anbraten.", "Eier mit Milch und Käse verquirlen, darübergießen und stocken lassen."]),
  R("kichererbsen", "Kichererbsen-Eintopf", 20, 2, "Kichererbsen,Tomaten,Spinat,Zwiebeln,Knoblauch,Brot", ["Zwiebeln und Knoblauch andünsten, Kichererbsen und Tomaten zugeben.", "10 Minuten köcheln, Spinat unterheben und mit Brot essen."]),
  R("brotchips", "Brotchips mit Dip", 15, 2, "Brot,Olivenöl,Knoblauch,Quark,Gurke", ["Altes Brot dünn schneiden, mit Öl und Knoblauch bestreichen und 10 Minuten bei 180 °C rösten.", "Quark mit geraspelter Gurke und Salz verrühren."]),
  R("milchreis", "Milchreis mit Apfelmus", 35, 3, "Milch,Reis,Apfelmus", ["1 Liter Milch aufkochen, 250 g Rundkornreis einrühren.", "Bei kleiner Hitze 30 Minuten quellen lassen, dabei öfter umrühren.", "Mit Apfelmus essen."]),
  R("armeritter", "Arme Ritter", 12, 2, "Brot,Eier,Milch,Butter", ["Eier mit Milch und einer Prise Zucker verquirlen.", "Altes Brot darin wenden, bis es sich vollgesogen hat.", "In Butter goldbraun braten."]),
  R("kartoffelsuppe", "Linsen-Kartoffel-Eintopf", 30, 3, "Linsen,Kartoffeln,Möhren,Zwiebeln,Gemüsebrühe", ["Gemüse würfeln und andünsten.", "Linsen und Brühe zugeben und 20 Minuten kochen.", "Mit etwas Essig abschmecken."]),
];

export const ICONS = {
  box: '<path d="M4 8l8-4 8 4v8.500l-8 4-8-4zM4 8l8 4 8-4M12 12v8.500"/>',
  jar: '<path d="M7.500 4h9v3h-9zM8 7c-1.800 1-2.500 2.200-2.500 4v6.500A2.500 2.500 0 0 0 8 20h8a2.500 2.500 0 0 0 2.500-2.500V11c0-1.800-.7-3-2.500-4M5.500 11.500h13M5.500 16h13"/>',
  shelf: '<path d="M4 9.500h16M4 18.500h16M6 9.500V5h3.500v4.500M12 9.500V6.500h5v3M7 18.500V14h5v4.500M15 18.500V13h3v5.500"/>',
  fridge: '<rect x="6" y="3.500" width="12" height="17" rx="2"/><path d="M6 10h12M9 6v1.500M9 12.500v3"/>',
  snow: '<path d="M12 3.500v17M4.600 7.800l14.800 8.500M19.400 7.800L4.600 16.300M9.500 5L12 7l2.500-2M9.500 19l2.500-2 2.500 2"/>',
  apple: '<path d="M12 8c-1.500-1.200-3-1.500-4.500-1C5 8 4.500 11 5.200 14c.8 3.500 3 6 4.800 6 .8 0 1.200-.5 2-.5s1.200.5 2 .5c1.800 0 4-2.500 4.800-6 .7-3 .2-6-2.300-7-1.500-.5-3-.2-4.500 1zM12 8c0-2 .8-3.500 2.500-4.500"/>',
  stairs: '<path d="M4 19.500h4v-4h4v-4h4v-4h4"/>', spray: '<path d="M8 10h7v9.500a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1zM9.500 10V5h4l2-1M13.500 7h2M18 4.500h1M18 7l1 .5"/>', torch: '<path d="M8 4h8v4l-2 3v9h-4v-9L8 8zM8 7.500h8M12 13v2.500"/>',
  bread: '<path d="M6 11c-1.800-.5-2.500-1.700-2.500-3C3.500 6 5.500 5 8 5h8c2.500 0 4.500 1 4.500 3 0 1.300-.7 2.500-2.500 3v8H6zM10 9v2M14 9v2"/>', milk: '<path d="M8 3.500h8v3l2 3.500v9a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 6 19v-9l2-3.500zM8 6.500h8M6 11h12"/>', fish: '<path d="M4 12c2.500-3.700 5.500-5.500 9-5.500 2.500 0 4.500 1.500 6.500 5.500-2 4-4 5.500-6.500 5.500-3.500 0-6.500-1.800-9-5.500zM4 12L3 8M4 12l-1 4M15.500 10.500v.1"/>',
  wheat: '<path d="M12 21V9M12 9c-2-1-2.500-3 0-5.500 2.500 2.500 2 4.500 0 5.500zM12 13.500c-3 .3-4.500-1-4.500-3.700 2.800 0 4.300 1.200 4.500 3.700zM12 13.500c3 .3 4.500-1 4.500-3.700-2.800 0-4.300 1.200-4.500 3.700zM12 18c-3 .3-4.500-1-4.500-3.700 2.800 0 4.300 1.200 4.500 3.700zM12 18c3 .3 4.500-1 4.500-3.700-2.800 0-4.300 1.200-4.500 3.700z"/>', drop: '<path d="M12 3.500c4 4.700 6 7.700 6 10.500a6 6 0 0 1-12 0c0-2.800 2-5.800 6-10.500zM9 14.500a3 3 0 0 0 3 3"/>', cup: '<path d="M6 5h12l-1.500 15h-9zM6.800 10.500h10.400"/>', cookie: '<circle cx="12" cy="12" r="8.500"/><path d="M9 9v.1M14 8.500v.1M15.500 13v.1M11 13v.1M9 16v.1M13.500 16.500v.1"/>',
  cart: '<path d="M3.500 4.500H6l2 10.500h9.500l2-7.500H7"/><circle cx="9.500" cy="19" r="1.300"/><circle cx="16" cy="19" r="1.300"/>', pot: '<path d="M5 10h14v7a2.500 2.500 0 0 1-2.500 2.500h-9A2.500 2.500 0 0 1 5 17zM3 12h2M19 12h2M4.500 10h15M10 7c0-1.500 1-1.500 1-3M14 7c0-1.500 1-1.500 1-3"/>', gift: '<path d="M5 11h14v9H5zM4 7.500h16V11H4zM12 7.500V20M12 7.500C9 7.500 7.500 6.500 8 5s3-1 4 2.500c1-3.500 3.500-4 4-2.500s-1 2.500-4 2.500z"/>', open: '<path d="M7.500 8h9M8 8c-1.800 1-2.500 2-2.500 4v5.500A2.500 2.500 0 0 0 8 20h8a2.500 2.500 0 0 0 2.500-2.500V12c0-2-.7-3-2.500-4M8.500 5.500l8-2"/>',
};
