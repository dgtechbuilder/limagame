import { LIFE, issueOf, type Group, type IssueId } from './config';
import { FISH } from '../fish/model';

/* Examining a sick animal: the signs of a problem (config.ts ISSUES) seen on the animal itself, part by part, as a vet
   checks one. Each group has one standard set of PARTS in the order they are checked (head to tail, then what is round
   the animal: its feed, its water, its dung). Each part has a place on the drawing (ExamScene.tsx: a 480 × 270 scene)
   where the camera looks, how close it comes, and what a healthy animal shows there. A problem's FINDINGS say which
   parts show something, what it is, and how it is drawn. The examination visits the parts with a finding in the
   standard order; the player can also tap any part to look at it. */

export type CowPart = 'eyes' | 'nose' | 'mouth' | 'ears' | 'breath' | 'belly' | 'udder' | 'milk' | 'hooves' | 'temp' | 'dung' | 'stance' | 'feed' | 'water' | 'tank';
export type HenPart = 'comb' | 'eye' | 'beak' | 'neck' | 'feathers' | 'vent' | 'feet' | 'droppings' | 'perch' | 'nest' | 'eggs';
export type FishPart = 'mouth' | 'eyes' | 'gills' | 'fins' | 'scales' | 'belly' | 'tail' | 'swim' | 'surface' | 'colour' | 'feed' | 'inlet' | 'bank';
export type PartId = CowPart | HenPart | FishPart;

export interface Part {
  id: PartId;
  label: string;
  /** where the camera looks on the 480 × 270 scene, and how close (1: the whole scene) */
  at: { x: number; y: number; z: number };
  /** what a healthy animal shows here */
  normal: string;
}

export const PARTS: Record<Group, Part[]> = {
  cows: [
    { id: 'eyes', label: 'Eyes', at: { x: 96, y: 79, z: 2.3 }, normal: 'Bright and clear, no tears. A dull, sunken or weeping eye is the first thing to see.' },
    { id: 'nose', label: 'Nose', at: { x: 68, y: 103, z: 2.2 }, normal: 'A cool, moist muzzle with clean nostrils: no drips, no crust.' },
    { id: 'mouth', label: 'Mouth', at: { x: 82, y: 118, z: 2.1 }, normal: 'Closed, chewing the cud. No drool, no sores on the tongue or gums.' },
    { id: 'ears', label: 'Ears & neck', at: { x: 124, y: 82, z: 2.0 }, normal: 'Feel under the ear and in front of the shoulder: the lymph nodes are small and hard to find.' },
    { id: 'breath', label: 'Breathing', at: { x: 200, y: 120, z: 1.6 }, normal: 'Watch the flank rise and fall: 10 to 30 breaths a minute at rest, quiet and even.' },
    { id: 'belly', label: 'Belly & left flank', at: { x: 290, y: 96, z: 1.7 }, normal: 'The hollow high on her left side dips in a little; the belly is round but soft.' },
    { id: 'udder', label: 'Udder', at: { x: 322, y: 158, z: 2.0 }, normal: 'Four even quarters, soft after milking, the same warmth as the skin round them.' },
    { id: 'milk', label: 'Milk', at: { x: 252, y: 224, z: 2.1 }, normal: 'About 10 L a day, smooth and white. Squirt the first milk into a cup to check it.' },
    { id: 'hooves', label: 'Legs & hooves', at: { x: 204, y: 226, z: 2.0 }, normal: 'She stands square on four feet and walks without a limp; the skin between the claws is clean.' },
    { id: 'temp', label: 'Temperature', at: { x: 372, y: 84, z: 1.9 }, normal: 'A thermometer under the tail reads 38 to 39.5 °C.' },
    { id: 'dung', label: 'Dung', at: { x: 392, y: 246, z: 2.2 }, normal: 'Soft pats that stack a little. Very runny, very hard or bloody dung is a sign.' },
    { id: 'stance', label: 'How she stands', at: { x: 246, y: 140, z: 1.15 }, normal: 'Alert, head up, weight on all four feet, in the sun or the shade as she likes.' },
    { id: 'feed', label: 'Feed trough', at: { x: 62, y: 214, z: 1.8 }, normal: 'Licked clean by the next feed: a cow eats every day.' },
    { id: 'water', label: 'Water trough', at: { x: 440, y: 212, z: 1.9 }, normal: 'Full and clean, dry ground round it, the float valve quiet.' },
    { id: 'tank', label: 'Water tank', at: { x: 446, y: 142, z: 1.7 }, normal: 'The level drops by what the farm uses: about 50 L a cow a day.' },
  ],
  hens: [
    { id: 'comb', label: 'Comb', at: { x: 167, y: 50, z: 2.4 }, normal: 'Bright red and plump on a laying hen. A pale comb means sick or not laying.' },
    { id: 'eye', label: 'Eyes', at: { x: 172, y: 66, z: 2.6 }, normal: 'Round, bright and open, watching you.' },
    { id: 'beak', label: 'Beak & breathing', at: { x: 153, y: 72, z: 2.3 }, normal: 'Beak closed, breathing quiet: no gasping, coughing or rattle.' },
    { id: 'neck', label: 'Neck & head', at: { x: 182, y: 100, z: 1.9 }, normal: 'Head held up and straight, the neck moving freely.' },
    { id: 'feathers', label: 'Feathers', at: { x: 236, y: 136, z: 1.6 }, normal: 'Smooth and glossy, lying flat. A hen fluffs up only to sleep or sit.' },
    { id: 'vent', label: 'Vent', at: { x: 276, y: 172, z: 2.1 }, normal: 'Clean, moist feathers round it. Lift the feathers to look for mites.' },
    { id: 'feet', label: 'Legs & feet', at: { x: 226, y: 222, z: 2.0 }, normal: 'Smooth scales, straight toes, no swelling. She walks and scratches.' },
    { id: 'droppings', label: 'Droppings', at: { x: 352, y: 246, z: 2.2 }, normal: 'Firm and brown with a white cap. Green, watery or bloody ones are a sign.' },
    { id: 'perch', label: 'Perch', at: { x: 402, y: 96, z: 1.7 }, normal: 'Every hen up on it at night, the wood clean. Check it with a torch after dark.' },
    { id: 'nest', label: 'Nest boxes', at: { x: 66, y: 206, z: 1.9 }, normal: 'Dry straw and whole, clean eggs.' },
    { id: 'eggs', label: 'Egg tray', at: { x: 66, y: 78, z: 2.1 }, normal: 'About 4 eggs a day from 5 hens, every day the same.' },
  ],
  // a tilapia netted and held up in the pond (src/inspect/scenes/Fish.tsx), then the water and the pond round it
  fish: [
    { id: 'mouth', label: 'Mouth', at: { x: 120, y: 150, z: 2.6 }, normal: 'Closed and whole, no sores at the lips. It gulps air only when the water is short of oxygen.' },
    { id: 'eyes', label: 'Eyes', at: { x: 151, y: 132, z: 2.8 }, normal: 'Clear, dark and bright. Not cloudy, not bulging.' },
    { id: 'gills', label: 'Gills', at: { x: 188, y: 148, z: 2.6 }, normal: 'Lift the gill cover: deep red and clean. Pale or brown gills are a sign.' },
    { id: 'fins', label: 'Fins', at: { x: 262, y: 98, z: 2.2 }, normal: 'Whole and spread wide, not ragged or frayed at the edges.' },
    { id: 'scales', label: 'Skin & scales', at: { x: 262, y: 150, z: 2.2 }, normal: 'Scales flat and shiny under a thin coat of slime: no red spots, no white tufts.' },
    { id: 'belly', label: 'Belly', at: { x: 250, y: 190, z: 2.4 }, normal: 'Firm and pale, not swollen or red.' },
    { id: 'tail', label: 'Tail', at: { x: 362, y: 148, z: 2.4 }, normal: 'Whole, with a strong flick when the fish is held.' },
    { id: 'swim', label: 'How they swim', at: { x: 400, y: 228, z: 1.9 }, normal: 'Together in a school, darting off when your shadow falls on the water.' },
    { id: 'surface', label: 'Water surface', at: { x: 250, y: 54, z: 2.0 }, normal: 'Calm at dawn: no fish gulping air at the top.' },
    { id: 'colour', label: 'Water colour', at: { x: 70, y: 214, z: 2.0 }, normal: 'Pea-green: a Secchi disc goes out of sight at 30 to 40 cm.' },
    { id: 'feed', label: 'Feeding spot', at: { x: 372, y: 72, z: 2.2 }, normal: 'The pellets are gone in 5 minutes, the fish boiling at the top for them.' },
    { id: 'inlet', label: 'Inlet screen', at: { x: 40, y: 80, z: 2.4 }, normal: 'The mesh whole and clear of leaves, fresh water trickling in.' },
    { id: 'bank', label: 'Bank', at: { x: 160, y: 26, z: 2.0 }, normal: 'Firm and grassed, with no wet patches or holes.' },
  ],
};

export const partOf = (g: Group, id: PartId) => PARTS[g].find(p => p.id === id)!;

/** How a finding is drawn on the animal (ExamScene.tsx). */
export type Mark =
  // cows
  | 'lump' | 'fever' | 'fastBreath' | 'tears' | 'runny' | 'noFeed' | 'tongueBlisters' | 'hoofBlisters' | 'milkLow' | 'quarter' | 'clots'
  | 'bloat' | 'kick' | 'pant' | 'shade' | 'drinkMore' | 'mud' | 'tankDrop'
  // hens
  | 'gasp' | 'greenDrop' | 'twist' | 'dead' | 'bloodDrop' | 'ruffled' | 'halfShut' | 'pale' | 'pecking' | 'bareVent' | 'specks' | 'brokenEggs' | 'eggBeak' | 'fewerEggs'
  // fish (drawn by src/inspect/scenes/Fish.tsx; 'gasp' is the fish at the surface there)
  | 'paleGills' | 'leftFeed' | 'crowdInlet' | 'fungus' | 'finTufts' | 'rub' | 'popEye' | 'darkSkin' | 'spin' | 'deadFloat' | 'scum' | 'bankLeak' | 'lowLevel';

/** A measure the examination shows beside the finding: the reading, and what is normal. */
export type Reading =
  | { kind: 'temp'; value: number; normal: [number, number] }
  | { kind: 'rate'; value: number; normal: [number, number]; unit: string }
  | { kind: 'days'; what: string }
  | { kind: 'amount'; value: number; usual: number; unit: string };

export interface Finding {
  part: PartId;
  mark: Mark;
  /** what you see, in a few words (never the disease's name) */
  title: string;
  /** a line more: what it looks like, felt or measured */
  see: string;
  reading?: Reading;
  /** where it shows, when the animal's pose moves it from the part's usual place (a hen's head turned or twisted) */
  at?: { x: number; y: number };
}

const fishLeft = (id: IssueId) => Math.round(FISH.perFeed * issueOf(id).output);
const milkLeft = (id: IssueId) => Math.round(LIFE.milk.perCow * issueOf(id).output);

export const FINDINGS: Record<IssueId, Finding[]> = {
  ecf: [
    { part: 'eyes', mark: 'tears', title: 'Tears down her face', see: 'Both eyes weep; the tears leave wet streaks down her cheeks.' },
    { part: 'nose', mark: 'runny', title: 'A runny nose', see: 'Clear drips from both nostrils, and her muzzle is hot and dry above them.' },
    { part: 'ears', mark: 'lump', title: 'A swollen lump under the ear', see: 'The lymph node below the ear is the size of an egg: firm, and warm to the hand.' },
    { part: 'breath', mark: 'fastBreath', title: 'Fast breathing', see: 'Her flank heaves quickly even lying still.', reading: { kind: 'rate', value: 64, normal: [10, 30], unit: 'breaths a minute' } },
    { part: 'temp', mark: 'fever', title: 'A high fever', see: 'The thermometer under her tail climbs well past normal.', reading: { kind: 'temp', value: 41.2, normal: [38, 39.5] } },
    { part: 'feed', mark: 'noFeed', title: 'She will not eat', see: 'Her feed lies untouched in the trough.', reading: { kind: 'days', what: 'feed left' } },
  ],
  mastitis: [
    { part: 'udder', mark: 'quarter', title: 'One quarter hot, hard and swollen', see: 'The back left quarter is red and bigger than the others, and she flinches when you touch it.' },
    { part: 'milk', mark: 'clots', title: 'Clots and flakes in the milk', see: 'The first squirts from that teat into a dark cup show yellow flakes and clots.' },
  ],
  fmd: [
    { part: 'mouth', mark: 'tongueBlisters', title: 'Blisters on the tongue, and drool', see: 'White blisters on her tongue and gums; strings of drool, and she smacks her lips.' },
    { part: 'milk', mark: 'milkLow', title: 'The milk dropped at once', see: 'From one day to the next, most of her milk is gone.', reading: { kind: 'amount', value: milkLeft('fmd'), usual: LIFE.milk.perCow, unit: 'L of milk' } },
    { part: 'hooves', mark: 'hoofBlisters', title: 'Blisters between the claws; she limps', see: 'Raw blisters between the claws of a front foot. She holds it up and will not walk on it.' },
  ],
  bloat: [
    { part: 'breath', mark: 'fastBreath', title: 'Breathing hard', see: 'Short, hard breaths: the swollen belly presses on her lungs.', reading: { kind: 'rate', value: 58, normal: [10, 30], unit: 'breaths a minute' } },
    { part: 'belly', mark: 'bloat', title: 'Her left side swollen like a drum', see: 'High on the left, the belly is round and tight. Tap it: it sounds hollow, like a drum.' },
    { part: 'hooves', mark: 'kick', title: 'She kicks at her belly', see: 'She lifts a back leg and kicks up at her side, and cannot settle.' },
  ],
  heat: [
    { part: 'mouth', mark: 'pant', title: 'Panting with her mouth open', see: 'Mouth open, tongue out, drool: she breathes fast to lose heat.' },
    { part: 'milk', mark: 'milkLow', title: 'Less milk', see: 'A hot cow eats less, so she makes less milk.', reading: { kind: 'amount', value: milkLeft('heat'), usual: LIFE.milk.perCow, unit: 'L of milk' } },
    { part: 'stance', mark: 'shade', title: 'Standing in the only shade', see: 'The sun beats on the pen; she will not leave the one patch of shade.' },
    { part: 'water', mark: 'drinkMore', title: 'Drinking more', see: 'She keeps going back to the trough.', reading: { kind: 'amount', value: 80, usual: 50, unit: 'L of water a day' } },
  ],
  leak: [
    { part: 'water', mark: 'mud', title: 'Mud all round the trough', see: 'The ground is wet all round, and the float valve hisses and drips day and night.' },
    { part: 'tank', mark: 'tankDrop', title: 'The tank drops too fast', see: 'It falls faster than the cows drink: water is running to waste.', reading: { kind: 'amount', value: 400, usual: 100, unit: 'L gone from the tank a day' } },
  ],
  newcastle: [
    { part: 'beak', mark: 'gasp', at: { x: 147, y: 66 }, title: 'Gasping and coughing', see: 'Beaks open, necks stretched, a cough and a rattle from the flock.' },
    { part: 'neck', mark: 'twist', title: 'A twisted neck', see: 'One hen holds her head upside down and walks in circles.' },
    { part: 'droppings', mark: 'greenDrop', title: 'Green, watery droppings', see: 'Bright green and runny, all over the floor.' },
    { part: 'perch', mark: 'dead', title: 'Dead on the perch in the morning', see: 'One did not come down at dawn; she is cold and stiff on the perch.' },
  ],
  cocci: [
    { part: 'comb', mark: 'pale', at: { x: 167, y: 60 }, title: 'A pale comb', see: 'Pink, not red: she has lost blood.' },
    { part: 'eye', mark: 'halfShut', at: { x: 172, y: 76 }, title: 'Eyes half shut', see: 'Dull and drowsy, she hardly looks up.' },
    { part: 'feathers', mark: 'ruffled', title: 'Huddled, feathers ruffled', see: 'Hunched in a corner, puffed up, standing still in the day.' },
    { part: 'droppings', mark: 'bloodDrop', title: 'Bloody droppings', see: 'Red streaks and blood in the droppings on the wet litter.' },
  ],
  mites: [
    { part: 'comb', mark: 'pale', at: { x: 242, y: 90 }, title: 'A pale comb', see: 'Pink, not red: something is feeding on her blood.' },
    { part: 'feathers', mark: 'pecking', title: 'Pecking at her feathers', see: 'She keeps picking and pulling at her own feathers.' },
    { part: 'vent', mark: 'bareVent', title: 'Bare patches round the vent', see: 'Lift the tail feathers: the skin is bare, red and scabby.' },
    { part: 'perch', mark: 'specks', title: 'Red specks on the perch at night', see: 'With a torch after dark: tiny red dots moving on the perch.' },
  ],
  eggEating: [
    { part: 'beak', mark: 'eggBeak', title: 'Egg on her beak', see: 'Yolk dried on her beak and face.' },
    { part: 'nest', mark: 'brokenEggs', title: 'Broken shells and yolk in the nest', see: 'Pecked shells and yolk smeared on the straw.' },
    { part: 'eggs', mark: 'fewerEggs', title: 'Fewer eggs every day', see: 'Fewer reach the tray each day.', reading: { kind: 'days', what: 'eggs' } },
  ],
  lowOxygen: [
    { part: 'gills', mark: 'paleGills', title: 'Pale gills', see: 'Under the gill cover the gills are pink, not deep red: the fish cannot get enough oxygen.' },
    { part: 'surface', mark: 'gasp', title: 'Fish gulping air at the top', see: 'At first light, mouths at the surface all over the pond, gulping.' },
    { part: 'feed', mark: 'leftFeed', title: 'Last night’s pellets still floating', see: 'Short of breath, they would not eat: the feed is going soft on the water.' },
    { part: 'inlet', mark: 'crowdInlet', title: 'Crowding the inlet', see: 'Fish packed where the fresh water trickles in: it holds the most oxygen.' },
  ],
  fungus: [
    { part: 'fins', mark: 'finTufts', title: 'White tufts on the fins', see: 'Soft white threads like cotton wool on the back fin, where it was scraped.' },
    { part: 'tail', mark: 'fungus', title: 'Cotton wool on the tail', see: 'Fluffy white patches on the tail; underneath, the skin is raw.' },
    { part: 'swim', mark: 'rub', title: 'Rubbing on the bottom', see: 'Some fish flash and scrape their sides on the bottom and the bank.' },
  ],
  strep: [
    { part: 'eyes', mark: 'popEye', title: 'A bulging, cloudy eye', see: 'The eye stands out of its socket, milky white.' },
    { part: 'scales', mark: 'darkSkin', title: 'Dark skin', see: 'The fish has gone dark all over, and the scales lie rough.' },
    { part: 'swim', mark: 'spin', title: 'Spinning in circles', see: 'A few fish swim in tight circles near the top and cannot keep upright.' },
    { part: 'surface', mark: 'deadFloat', title: 'Dead fish floating in the morning', see: 'Belly up at the edge of the pond, a few more each day.' },
  ],
  bloom: [
    { part: 'colour', mark: 'scum', title: 'Thick, dark water with a scum', see: 'Dark green turning brown, a smelly scum on top: the Secchi disc vanishes at once.', reading: { kind: 'amount', value: 10, usual: 35, unit: 'cm before the disc vanishes' } },
    { part: 'surface', mark: 'gasp', title: 'Fish gasping at dawn', see: 'The dying algae use the oxygen up in the night: mouths at the top at first light.' },
    { part: 'belly', mark: 'leftFeed', title: 'Thin fish', see: `Off their feed for days: each feed puts on about ${fishLeft('bloom')} g, not ${FISH.perFeed}.`, reading: { kind: 'amount', value: fishLeft('bloom'), usual: FISH.perFeed, unit: 'g a feed' } },
  ],
  pondLeak: [
    { part: 'bank', mark: 'bankLeak', title: 'A wet, soft patch below the bank', see: 'Water seeps out through a burrow: the ground outside is soft and muddy.' },
    { part: 'colour', mark: 'lowLevel', title: 'The water line has dropped', see: 'A band of bare, wet bank shows above the water: it drops every day.', reading: { kind: 'amount', value: 250, usual: 0, unit: 'L topped up from the tank a day' } },
  ],
};

/** One stop of the examination: a part, and what it shows. */
export interface Step {
  part: Part;
  findings: Finding[];
}

/** The examination of a problem: the parts with a finding, in the standard order. */
export function stepsOf(id: IssueId): Step[] {
  const g = issueOf(id).group;
  const f = FINDINGS[id];
  return PARTS[g]
    .filter(p => f.some(x => x.part === p.id))
    .map(p => {
      const findings = f.filter(x => x.part === p.id);
      const moved = findings.find(x => x.at)?.at;
      return { part: moved ? { ...p, at: { ...p.at, ...moved } } : p, findings };
    });
}

/** Where each part shows on this problem's animal (its usual place, or where the pose moved it). */
export function spotsOf(id: IssueId | null): Partial<Record<PartId, { x: number; y: number }>> {
  const out: Partial<Record<PartId, { x: number; y: number }>> = {};
  for (const f of id ? FINDINGS[id] : []) if (f.at) out[f.part] = f.at;
  return out;
}

/** The marks to draw for a problem. */
export const marksOf = (id: IssueId | null) => new Set<Mark>(id ? FINDINGS[id].map(f => f.mark) : []);
