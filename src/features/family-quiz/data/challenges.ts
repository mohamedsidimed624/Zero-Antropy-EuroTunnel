import { tx } from "../types";
import type { Category, ChoiceQuestion, Difficulty, Question, Text, Visual } from "../types";

type Pair = [string, string];
const text = ([fr, en]: Pair) => tx(fr, en);
const seq = (length: number) => Array.from({ length }, (_, index) => index);
const band = (value: number): Difficulty => (value % 4) as Difficulty;

const flags: [Visual, Pair, Pair][] = [
  ["fr", ["La France", "France"], ["Le tricolore français réunit le bleu, le blanc et le rouge.", "The French tricolour combines blue, white and red."]],
  ["gb", ["Le Royaume-Uni", "The United Kingdom"], ["L’Union Jack combine plusieurs croix de saint patron.", "The Union Jack combines several patron saints’ crosses."]],
  ["jp", ["Le Japon", "Japan"], ["Le disque rouge représente le soleil.", "The red disc represents the sun."]],
  ["ca", ["Le Canada", "Canada"], ["La feuille d’érable est au centre du drapeau canadien.", "The maple leaf is at the centre of the Canadian flag."]],
  ["ie", ["L’Irlande", "Ireland"], ["Le drapeau irlandais est vert, blanc et orange.", "The Irish flag is green, white and orange."]],
  ["it", ["L’Italie", "Italy"], ["Les bandes italiennes sont vert, blanc et rouge.", "The Italian bands are green, white and red."]],
  ["de", ["L’Allemagne", "Germany"], ["Le tricolore allemand a des bandes horizontales noires, rouges et or.", "The German tricolour has horizontal black, red and gold bands."]],
  ["se", ["La Suède", "Sweden"], ["La Suède utilise une croix nordique jaune sur fond bleu.", "Sweden uses a yellow Nordic cross on a blue field."]],
];

const monuments: [Visual, Category, Pair, Pair][] = [
  ["eiffel", "france", ["La tour Eiffel", "The Eiffel Tower"], ["La tour métallique a été construite pour l’Exposition universelle de 1889.", "The iron tower was built for the 1889 World’s Fair."]],
  ["westminster", "britain", ["L’Elizabeth Tower", "Elizabeth Tower"], ["Big Ben est le nom de la grande cloche de cette tour.", "Big Ben is the name of the Great Bell in this tower."]],
  ["arc", "france", ["L’Arc de Triomphe de Paris", "The Arc de Triomphe in Paris"], ["Il se trouve au centre de la place Charles-de-Gaulle.", "It stands at the centre of Place Charles de Gaulle."]],
  ["stones", "britain", ["Stonehenge", "Stonehenge"], ["Cet ensemble de mégalithes est dans le Wiltshire, en Angleterre.", "This group of megaliths is in Wiltshire, England."]],
  ["pisa", "geo", ["La tour de Pise", "The Leaning Tower of Pisa"], ["Ce campanile italien est célèbre pour son inclinaison.", "This Italian bell tower is famous for its tilt."]],
  ["pyramid", "geo", ["La grande pyramide de Gizeh", "The Great Pyramid of Giza"], ["Elle est associée au pharaon Khéops.", "It is associated with the pharaoh Khufu."]],
];

const visualQuestions: ChoiceQuestion[] = [
  ...flags.map(([visual, name, why], index): ChoiceQuestion => ({
    id: "flag-" + visual, category: index === 0 ? "france" : index === 1 ? "britain" : "geo",
    kind: "flag", difficulty: band(index), visual,
    prompt: tx("À quel pays appartient ce drapeau ?", "Which country does this flag belong to?"),
    options: [text(name), ...[1, 3, 5].map((step) => text(flags[(index + step) % flags.length][1]))],
    correct: 0, explanation: text(why),
  })),
  ...monuments.map(([visual, category, name, why], index): ChoiceQuestion => ({
    id: "monument-" + visual, category, kind: "monument", difficulty: band(index), visual,
    prompt: tx("Quel monument représente ce dessin ?", "Which landmark does this drawing depict?"),
    options: [text(name), ...[1, 2, 4].map((step) => text(monuments[(index + step) % monuments.length][2]))],
    correct: 0, explanation: text(why),
  })),
];

type Binary = [Category, Difficulty, Pair, boolean, Pair];
const truth: Binary[] = [
  ["tunnel", 2, ["Les équipes françaises et britanniques ont réalisé leur première jonction en 1990.", "The French and British teams first met in the tunnel in 1990."], true, ["La jonction du tunnel de service a eu lieu le 1er décembre 1990.", "The service-tunnel breakthrough was on 1 December 1990."]],
  ["tunnel", 1, ["Les voitures roulent sur une autoroute dans le tunnel sous la Manche.", "Cars drive along a motorway through the Channel Tunnel."], false, ["Les voitures embarquent dans des navettes ferroviaires.", "Cars are carried on rail shuttles."]],
  ["tunnel", 2, ["Le tunnel de service a connu la première jonction sous la Manche.", "The first undersea breakthrough took place in the service tunnel."], true, ["Les jonctions dans les tunnels ferroviaires ont suivi en 1991.", "The rail tunnel breakthroughs followed in 1991."]],
  ["science", 0, ["Le Soleil est une étoile.", "The Sun is a star."], true, ["Le Soleil produit son énergie par fusion nucléaire.", "The Sun makes energy through nuclear fusion."]],
  ["science", 1, ["Les ondes sonores se propagent normalement dans le vide.", "Sound waves normally travel through a vacuum."], false, ["Le son a besoin d’un milieu matériel pour se propager.", "Sound needs a material medium to travel through."]],
  ["science", 3, ["Un kilomètre carré contient un million de mètres carrés.", "A square kilometre contains one million square metres."], true, ["1 000 m × 1 000 m = 1 000 000 m².", "1,000 m × 1,000 m = 1,000,000 m²."]],
  ["ocean", 0, ["Les baleines respirent avec des branchies.", "Whales breathe with gills."], false, ["Elles ont des poumons et remontent à la surface.", "They have lungs and return to the surface."]],
  ["ocean", 2, ["À conditions identiques, l’eau salée gèle généralement à plus basse température que l’eau douce.", "Under comparable conditions, salt water generally freezes at a lower temperature than fresh water."], true, ["Les sels dissous abaissent le point de congélation.", "Dissolved salts lower the freezing point."]],
  ["food", 1, ["Le cacao provient des graines d’un arbre.", "Cocoa comes from the seeds of a tree."], true, ["Les fèves poussent dans les cabosses du cacaoyer.", "Cocoa beans grow inside the cacao tree’s pods."]],
  ["food", 2, ["Un œuf de poule contient naturellement du gluten.", "A chicken egg naturally contains gluten."], false, ["Le gluten est un ensemble de protéines présentes dans certaines céréales.", "Gluten is a group of proteins found in certain grains."]],
  ["britain", 1, ["Les voitures roulent à gauche au Royaume-Uni.", "Cars drive on the left in the UK."], true, ["En France, elles roulent à droite.", "In France, they drive on the right."]],
  ["france", 2, ["L’île de la Cité se trouve à Paris.", "The Île de la Cité is in Paris."], true, ["Notre-Dame de Paris est construite sur cette île de la Seine.", "Notre-Dame stands on this island in the Seine."]],
  ["geo", 0, ["Le Japon est relié au continent asiatique par une frontière terrestre.", "Japan shares a land border with mainland Asia."], false, ["Le pays est un archipel.", "The country is an archipelago."]],
  ["curious", 2, ["Le chiffre romain L représente 50.", "The Roman numeral L means 50."], true, ["L = 50 et X = 10, donc LX = 60.", "L = 50 and X = 10, so LX = 60."]],
];

const binary: ChoiceQuestion[] = truth.map(([category, difficulty, prompt, answer, why], index) => ({
  id: "truth-" + index, kind: "binary", category, difficulty, prompt: text(prompt), explanation: text(why),
  options: [tx("Vrai", "True"), tx("Faux", "False")], correct: answer ? 0 : 1,
}));

const wordSets: Pair[][] = [
  [["Train","Train"],["Pont","Bridge"],["Gare","Station"]],
  [["Vague","Wave"],["Marée","Tide"],["Rivage","Shore"]],
  [["Dauphin","Dolphin"],["Requin","Shark"],["Phoque","Seal"]],
  [["Pomme","Apple"],["Poire","Pear"],["Pêche","Peach"]],
  [["Ticket","Ticket"],["Quai","Platform"],["Bagage","Luggage"]],
  [["Lumière","Light"],["Ombre","Shadow"],["Étoile","Star"]],
  [["Boussole","Compass"],["Carte","Map"],["Frontière","Border"]],
  [["Cloche","Bell"],["Tour","Tower"],["Horloge","Clock"]],
  [["Carotte","Carrot"],["Oignon","Onion"],["Ail","Garlic"]],
  [["Boulanger","Baker"],["Pêcheur","Fisher"],["Ingénieur","Engineer"]],
  [["Phare","Lighthouse"],["Galet","Pebble"],["Algue","Seaweed"]],
  [["Hibou","Owl"],["Hirondelle","Swallow"],["Goéland","Gull"]],
  [["Croisement","Junction"],["Aiguillage","Railway switch"],["Traversée","Crossing"]],
  [["Mouette","Seagull"],["Brume","Mist"],["Éclaircie","Sunny spell"]],
  [["Fond marin","Seabed"],["Fosse océanique","Ocean trench"],["Embouchure","River mouth"]],
  [["Étincelle","Spark"],["Tension","Voltage"],["Courant","Current"]],
];

const orderSets: [Category, Difficulty, Pair, Pair[], Pair][] = [
  ["science", 1, ["Classe ces planètes de la plus proche à la plus éloignée du Soleil.", "Order these planets from closest to farthest from the Sun."], [["Mercure","Mercury"],["Vénus","Venus"],["Terre","Earth"],["Mars","Mars"]], ["Ce sont les quatre planètes les plus proches du Soleil.", "These are the four closest planets to the Sun."]],
  ["science", 2, ["Classe ces géantes selon leur distance moyenne au Soleil.", "Order these giant planets by average distance from the Sun."], [["Jupiter","Jupiter"],["Saturne","Saturn"],["Uranus","Uranus"],["Neptune","Neptune"]], ["Neptune est la planète la plus éloignée du Soleil.", "Neptune is the planet farthest from the Sun."]],
  ["tunnel", 2, ["Replace les étapes historiques du tunnel dans l’ordre.", "Put these Channel Tunnel milestones in order."], [["Signature du traité","Treaty signed"],["Premier percement commun","First breakthrough"],["Inauguration","Official opening"],["Eurostar commercial","Commercial Eurostar"]], ["Les dates sont 1986, 1990 et deux dates distinctes en 1994.", "The years are 1986, 1990 and two separate dates in 1994."]],
  ["tunnel", 1, ["Reconstitue le trajet d’une voiture de France vers le Royaume-Uni.", "Put a car journey from France to the UK in order."], [["Arriver à Coquelles","Reach Coquelles"],["Monter dans la navette","Board the shuttle"],["Passer sous la Manche","Cross under the Channel"],["Descendre à Folkestone","Unload at Folkestone"]], ["La navette transporte voiture et passagers pendant la traversée.", "The shuttle carries the car and passengers during the crossing."]],
  ["ocean", 1, ["Suis une goutte d’eau de la mer vers la pluie.", "Follow a drop of water from the sea to rain."], [["Eau à la surface","Surface water"],["Évaporation","Evaporation"],["Condensation en nuage","Condensation in a cloud"],["Précipitation","Precipitation"]], ["La condensation transforme la vapeur en gouttelettes.", "Condensation turns water vapour into droplets."]],
  ["geo", 2, ["Classe ces villes de la plus méridionale à la plus septentrionale.", "Order these cities from southernmost to northernmost."], [["Madrid","Madrid"],["Paris","Paris"],["Londres","London"],["Édimbourg","Edinburgh"]], ["Leurs latitudes sont environ 40°, 49°, 51° et 56° nord.", "Their latitudes are about 40°, 49°, 51° and 56° north."]],
  ["logic", 0, ["Classe du temps le plus court au plus long.", "Order these from shortest to longest."], [["Une seconde","One second"],["Une minute","One minute"],["Une heure","One hour"],["Un jour","One day"]], ["Un jour ordinaire dure 24 heures.", "An ordinary day is 24 hours long."]],
  ["logic", 3, ["Classe ces nombres du plus petit au plus grand.", "Order these numbers from smallest to largest."], [["−7","−7"],["−2","−2"],["0","0"],["3","3"]], ["Les nombres négatifs diminuent en s’éloignant de zéro.", "Negative numbers get smaller as they move farther from zero."]],
  ["science", 3, ["Classe les unités du plus petit au plus grand.", "Order the units from smallest to largest."], [["Millimètre","Millimetre"],["Centimètre","Centimetre"],["Décimètre","Decimetre"],["Mètre","Metre"]], ["Chaque unité vaut dix fois la précédente.", "Each unit is ten times as large as the previous one."]],
  ["food", 0, ["Remets cette recette de limonade maison dans l’ordre.", "Put this homemade lemonade recipe in order."], [["Couper les citrons","Cut the lemons"],["Presser les moitiés","Squeeze the halves"],["Mélanger le jus et l’eau","Mix juice and water"],["Verser dans les verres","Pour into glasses"]], ["Le jus pressé donne le goût. L’eau le dilue.", "The squeezed juice gives flavour. Water dilutes it."]],
  ["curious", 3, ["Trie ces chiffres romains par valeur croissante.", "Order these Roman numerals by increasing value."], [["I","I"],["V","V"],["X","X"],["L","L"]], ["Ils valent 1, 5, 10 et 50.", "They are worth 1, 5, 10 and 50."]],
  ["tunnel", 3, ["Ordonne les événements entre 1986 et 1991.", "Order these events from 1986 to 1991."], [["Signature du traité","Treaty signed"],["Début du tunnel de service côté britannique","Service tunnel work begins on the UK side"],["Jonction du tunnel de service","Service tunnel breakthrough"],["Jonction du tube ferroviaire nord","North rail tunnel breakthrough"]], ["Ils ont eu lieu en 1986, 1987, 1990 et 1991.", "They happened in 1986, 1987, 1990 and 1991."]],
];

type ClueRow = [Category, Difficulty, Pair[], Pair[], Pair];
const clues: ClueRow[] = [
  ["tunnel", 2, [["On y travaille surtout à la maintenance.","It is mainly used for maintenance."],["Il est entre deux voies ferrées.","It lies between two railway tunnels."],["Il offre une voie d’évacuation.","It provides an evacuation route."]], [["Le tunnel de service","The service tunnel"],["Un wagon","A carriage"],["Un quai","A platform"],["Un signal","A signal"]], ["Le tunnel de service est le tube central.", "The service tunnel is the central tube."]],
  ["france", 1, [["Je suis au bord de la Seine.","I am beside the Seine."],["Une pyramide marque mon entrée.","A pyramid marks my entrance."],["J’abrite la Joconde.","I house the Mona Lisa."]], [["Le Louvre","The Louvre"],["Versailles","Versailles"],["La tour Eiffel","The Eiffel Tower"],["Le Mont-Saint-Michel","Mont-Saint-Michel"]], ["La pyramide du Louvre sert d’entrée au musée.", "The Louvre pyramid serves as an entrance to the museum."]],
  ["britain", 1, [["Je suis un pont de Londres.","I am a London bridge."],["J’ai deux grandes tours.","I have two tall towers."],["Je peux me relever.","Parts of me can lift."]], [["Tower Bridge","Tower Bridge"],["London Bridge","London Bridge"],["Westminster Bridge","Westminster Bridge"],["Millennium Bridge","Millennium Bridge"]], ["Tower Bridge comporte un tablier basculant.", "Tower Bridge has a movable central span."]],
  ["ocean", 2, [["Je vis souvent près des côtes.","I often live near coasts."],["J’ai huit bras.","I have eight arms."],["Je peux libérer de l’encre.","I can release ink."]], [["La pieuvre","An octopus"],["La méduse","A jellyfish"],["Le crabe","A crab"],["L’hippocampe","A seahorse"]], ["L’encre peut aider la pieuvre à échapper à un prédateur.", "Ink can help an octopus escape a predator."]],
  ["science", 3, [["Mon unité est le pascal.","My unit is the pascal."],["Je varie généralement avec l’altitude.","I generally change with altitude."],["Un baromètre me mesure.","A barometer measures me."]], [["La pression atmosphérique","Atmospheric pressure"],["La température","Temperature"],["La lumière","Light"],["La vitesse","Speed"]], ["La pression correspond à une force par unité de surface.", "Pressure is force per unit of area."]],
  ["food", 3, [["Je suis une pâte de graines.","I am a seed paste."],["Mes graines sont du sésame.","My seeds are sesame."],["Je parfume bien le houmous.","I am often used to flavour hummus."]], [["Le tahini","Tahini"],["Le pesto","Pesto"],["La moutarde","Mustard"],["Le miso","Miso"]], ["Le tahini est fabriqué avec des graines de sésame broyées.", "Tahini is made from ground sesame seeds."]],
  ["geo", 3, [["Je relie deux océans.","I connect two oceans."],["L’Alaska se trouve d’un côté.","Alaska is on one side."],["La Russie est de l’autre côté.","Russia is on the other side."]], [["Le détroit de Béring","The Bering Strait"],["Le détroit de Gibraltar","The Strait of Gibraltar"],["Le canal de Suez","The Suez Canal"],["Le détroit de Douvres","The Strait of Dover"]], ["Le détroit se situe entre le Pacifique et l’Arctique.", "The strait is between the Pacific and Arctic Oceans."]],
  ["curious", 1, [["J’ai des cordes.","I have strings."],["On joue sur mon clavier.","I am played with a keyboard."],["Mes marteaux frappent les cordes.","My hammers strike the strings."]], [["Le piano","A piano"],["La guitare","A guitar"],["La flûte","A flute"],["La harpe","A harp"]], ["Les marteaux d’un piano sont actionnés par les touches.", "The piano’s keys operate its hammers."]],
];

type Riddle = [Difficulty, Pair, Pair[], Pair];
const riddles: Riddle[] = [
  [0, ["Qu’est-ce qui a des dents mais ne mord jamais ?", "What has teeth but never bites?"], [["Un peigne","A comb"],["Un gant","A glove"],["Un crayon","A pencil"],["Une chaussette","A sock"]], ["Les pointes d’un peigne s’appellent des dents.", "The points of a comb are called teeth."]],
  [0, ["Qu’est-ce qui monte quand la pluie descend ?", "What goes up when the rain comes down?"], [["Un parapluie","An umbrella"],["Un chapeau","A hat"],["Un nuage","A cloud"],["Un caillou","A pebble"]], ["On lève le parapluie pour s’abriter.", "You raise the umbrella to keep dry."]],
  [1, ["Qu’est-ce qui peut remplir une pièce sans occuper de place au sol ?", "What can fill a room without taking up any floor space?"], [["La lumière","Light"],["Une table","A table"],["Une chaise","A chair"],["Un tapis","A rug"]], ["Une lampe éclaire toute la pièce.", "A lamp can light the whole room."]],
  [1, ["Qu’est-ce qui devient plus humide en te séchant ?", "What gets wetter as it dries you?"], [["Une serviette","A towel"],["Un peigne","A comb"],["Un miroir","A mirror"],["Un sablier","An hourglass"]], ["Une serviette absorbe l’eau sur ta peau.", "A towel absorbs water from your skin."]],
  [2, ["Quel objet a un cadran et des aiguilles sans pouvoir coudre ?", "What has a face and hands but cannot sew?"], [["Une horloge","A clock"],["Un ballon","A ball"],["Un tambour","A drum"],["Une poche","A pocket"]], ["Les aiguilles indiquent l’heure au lieu de coudre.", "The hands show the time."]],
  [2, ["Plus on m’enlève de terre, plus je grandis. Qui suis-je ?", "The more earth you remove from me, the bigger I become. What am I?"], [["Un trou","A hole"],["Une pierre","A stone"],["Un arbre","A tree"],["Un vase","A vase"]], ["Creuser retire de la terre et agrandit le trou.", "Digging removes earth and makes a hole bigger."]],
  [3, ["Deux pères et deux fils partagent trois billets, un chacun. Combien y a-t-il de personnes ?", "Two fathers and two sons share three tickets, one each. How many people are there?"], [["3","3"],["4","4"],["5","5"],["6","6"]], ["Le grand-père, son fils et son petit-fils forment trois générations.", "A grandfather, his son and his grandson form three generations."]],
  [3, ["Dans une course, tu dépasses la personne qui est deuxième. Quelle est ta place ?", "In a race you overtake the person in second place. What position are you in?"], [["Deuxième","Second"],["Première","First"],["Troisième","Third"],["Quatrième","Fourth"]], ["Tu prends la place de la personne que tu viens de dépasser.", "You take the position of the person you overtook."]],
];

const signals = [tx("Phare", "Lighthouse"), tx("Train", "Train"), tx("Vague", "Wave"), tx("Étoile", "Star"), tx("Ancre", "Anchor")];
const patterns = [[0,1,2], [1,3,0], [2,4,1], [3,0,4], [4,2,3], [1,2,4,0], [3,4,1,2], [0,4,3,1], [4,0,2,3,1], [2,1,4,0,3], [3,4,2,1,0], [1,0,3,2,4]];

const structured: Question[] = [
  ...wordSets.map((pairs, index): Question => ({
    id: "match-" + index, kind: "match", category: "words", difficulty: band(index),
    prompt: tx("Associe les mots français à leur traduction anglaise.", "Match the French words with their English translations."),
    pairs: pairs.map(([fr, en]) => ({ left: tx(fr, fr), right: tx(en, en) })),
    explanation: tx(pairs.map(([fr,en]) => fr + " = " + en).join(" · "), pairs.map(([fr,en]) => en + " = " + fr).join(" · ")),
  })),
  ...orderSets.map(([category,difficulty,prompt,items,why], index): Question => ({
    id: "order-" + index, kind: "order", category, difficulty, prompt: text(prompt), items: items.map(text), explanation: text(why),
  })),
  ...patterns.map((sequence, index): Question => ({
    id: "memory-" + index, category: index % 3 === 0 ? "tunnel" : index % 3 === 1 ? "curious" : "logic", difficulty: band(index),
    kind: "memory", prompt: tx("Mémorise les signaux, puis reproduis leur ordre.", "Memorise the signals, then repeat their order."),
    items: signals, sequence,
    explanation: tx("Ordre des signaux : " + sequence.map((i) => signals[i].fr).join(" → "), "Signal order: " + sequence.map((i) => signals[i].en).join(" → ")),
  })),
  ...clues.map(([category,difficulty,hints,options,why], index): Question => ({
    id: "mystery-" + index, category, difficulty, kind: "mystery",
    prompt: tx("Identifie le sujet à partir des indices.", "Use the clues to identify the subject."),
    clues: hints.map(text), options: options.map(text), correct: 0, explanation: text(why),
  })),
  ...riddles.map(([difficulty,prompt,options,why], index): Question => ({
    id: "riddle-" + index, category: "logic", difficulty, kind: "riddle", prompt: text(prompt), options: options.map(text), correct: 0, explanation: text(why),
  })),
  ...seq(16).map((index): Question => {
    const count = 3 + index;
    const seats = 4 + index % 5;
    const offset = 2 + index % 7;
    const num = (n: number) => tx(String(n), String(n));
    const style = Math.floor(index / 4);
    const puzzles = [
      {
        prompt: tx(
          "Dans notre train fictif, " + count + " rangées comptent " + seats + " sièges chacune. " + offset + " places sont réservées. Combien sont libres ?",
          "In our imaginary train, " + count + " rows each have " + seats + " seats. " + offset + " seats are reserved. How many are free?",
        ),
        answer: count * seats - offset,
        work: count + " × " + seats + " − " + offset,
      },
      {
        prompt: tx(
          "Une navette part à 14 h " + count + ". Le trajet fictif dure " + (60 - count + offset) + " minutes. Combien de minutes après 15 h arrive-t-elle ?",
          "A shuttle leaves at 14:" + String(count).padStart(2, "0") + ". Its imaginary journey takes " + (60 - count + offset) + " minutes. How many minutes after 15:00 does it arrive?",
        ),
        answer: offset,
        work: count + " + " + (60 - count + offset) + " − 60",
      },
      {
        prompt: tx(
          "Les balises clignotent d’abord " + offset + " fois, puis " + (offset + seats) + " et " + (offset + 2 * seats) + " fois. Si elles ajoutent toujours le même nombre, combien de fois clignotent-elles ensuite ?",
          "The beacons flash " + offset + " times, then " + (offset + seats) + " and " + (offset + 2 * seats) + " times. If the increase is always the same, how many times do they flash next?",
        ),
        answer: offset + 3 * seats,
        work: (offset + 2 * seats) + " + " + seats,
      },
      {
        prompt: tx(
          "On partage " + (count * seats + offset % seats) + " tickets entre " + seats + " équipes. Chaque équipe reçoit le même nombre de tickets entiers. Combien reste-t-il de tickets ?",
          "We share " + (count * seats + offset % seats) + " tickets between " + seats + " teams. Each team gets the same number of whole tickets. How many tickets are left over?",
        ),
        answer: offset % seats,
        work: (count * seats + offset % seats) + " − " + seats + " × " + count,
      },
    ];
    const { prompt, answer, work } = puzzles[style];
    return {
      id: "logic-" + index, category: index % 2 === 0 ? "logic" : "tunnel", kind: "logic", difficulty: band(index), prompt,
      options: [num(answer), num(answer + 1), num(answer + 2), num(answer > 0 ? answer - 1 : 3)],
      correct: 0, explanation: tx(work + " = " + answer + ".", work + " = " + answer + "."),
    };
  }),
];

export const challengeQuestions = [...visualQuestions, ...binary, ...structured];
export const questionItems = (question: Question): readonly Text[] => {
  if (question.kind === "match") return question.pairs.map(({ right }) => right);
  return "options" in question ? question.options : question.items;
};
