import * as THREE from 'three';
import { K, Kit, mat, spot, turned } from './kit';
import type { Shelf, Subject } from './types';

/* Hand tools: the tools a smallholder carries, each built in 3D (src/atlas/kit.ts) in metres, with its parts.
   Advice is typical Kenyan smallholder practice, for an agronomist to review like the Farm words. */

/* ---------------- hoe (jembe) ---------------- */

const HOE_TURN: [number, number, number] = [0, 0, 0.6];
const hoeAt = spot(HOE_TURN);
// the blade hangs from the eye at 70° to the handle, leaning back towards the farmer
const B = new THREE.Vector2(Math.cos(-1.22), Math.sin(-1.22));

function hoe() {
  const k = new Kit();
  k.rod(K.wood, [0.02, 0, 0], [1.1, 0, 0], 0.019);
  k.cyl(K.steelDark, [0, 0, 0], 0.034, 0.075, [Math.PI / 2, 0, 0]);
  // the blade itself: a wide steel plate, thicker at the eye, a sharp straight edge
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.22, 0.24), K.blade);
  blade.position.set(B.x * 0.11, B.y * 0.11, 0);
  blade.rotation.z = Math.atan2(B.y, B.x) - Math.PI / 2 + Math.PI;
  k.add(blade);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.018, 0.245), mat('#e8edf1', 0.9, 0.15));
  edge.position.set(B.x * 0.218, B.y * 0.218, 0);
  edge.rotation.z = blade.rotation.z;
  k.add(edge);
  k.cyl(K.woodDark, [1.1, 0, 0], 0.021, 0.02, [0, 0, Math.PI / 2]);
  return turned(k.g, HOE_TURN);
}

const HOE: Subject = {
  id: 'hoe',
  shelf: 'tools',
  name: 'Hoe (jembe)',
  sub: 'Hand tool · digging and weeding',
  kind: 'Hand tool',
  icon: '⛏️',
  blurb: [
    'The jembe is the farmer’s first tool: a wide steel blade on a wooden handle, swung to break soil, make holes and furrows, and chop weeds.',
    'A good one is light enough to swing all morning, with the blade set at the right angle and an edge kept sharp with a file.',
  ],
  facts: [
    { icon: '⚖️', label: 'Weight', value: 'About 1.5–2 kg' },
    { icon: '📏', label: 'Handle', value: '1–1.2 m' },
    { icon: '🔧', label: 'Blade', value: '20–25 cm wide' },
    { icon: '💰', label: 'Cost', value: 'KSh 400–800' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The hoe',
      caption: 'A wide blade set at an angle to the handle, so it bites into the soil and pulls it back.',
      model: { build: hoe },
      yaw: 1.05,
      pitch: 0.42,
      zoom: 0.95,
      targetY: 0.45,
      markers: [
        { id: 'edge', title: 'Cutting edge', sub: 'Keep it sharp', at: hoeAt(B.x * 0.218, B.y * 0.218, 0.06), detail: 'The front edge does the work: it cuts into soil and slices weeds at the root. File it at the start of each season and whenever it goes round; a sharp hoe needs half the effort.' },
        { id: 'blade', title: 'Blade', sub: 'Wide steel plate', at: hoeAt(B.x * 0.12, B.y * 0.12, 0.08), detail: 'The wide blade moves a lot of soil with each stroke. For weeding young crops, a narrower blade or a fork jembe gets between the plants without cutting them.' },
        { id: 'eye', title: 'Eye', sub: 'Where the handle goes in', at: hoeAt(0, 0, 0.035), detail: 'The thick ring the handle is pushed through. If the blade wobbles, push the handle further in and drive a small wooden wedge into it: a loose head can fly off.' },
        { id: 'angle', title: 'Blade angle', sub: 'About 70° to the handle', at: hoeAt(0.08, -0.05, 0.0), detail: 'The blade leans back towards you. That angle lets it dig in and pull soil towards the farmer. Lean it more for chopping, less for scraping weeds off the surface.' },
        { id: 'handle', title: 'Handle', sub: 'Smooth hard wood', at: hoeAt(0.65, 0, 0.019), detail: 'Long enough that you work with a straight back. Keep it smooth (sand off splinters) and out of the rain so it does not crack. A longer handle is kinder on the back.' },
      ],
    },
  ],
  cards: [
    { id: 'use', icon: '👨‍🌾', title: 'How to use it', body: 'Stand with feet apart, lift the hoe to about waist height and let its weight drop it into the soil, then pull back. Let the tool do the work: a full swing over the head wastes energy.', steps: [
      { label: 'Digging', detail: 'Chop down, then pull the loosened soil back towards you.' },
      { label: 'Making holes', detail: 'Two or three short chops to the planting depth on the label.' },
      { label: 'Weeding', detail: 'Shallow strokes just under the surface, cutting weeds at the root.' },
    ] },
    { id: 'care', icon: '🧰', title: 'Looking after it', body: 'Wipe off mud after use, keep it in the shed, file the edge each season and oil the steel before storing it.', chips: ['File', 'Oil', 'Dry store'] },
    { id: 'safe', icon: '⚠️', title: 'Safety', body: 'Wear closed shoes: a hoe that skips off a stone can hit a foot. Never leave it lying blade-up on the ground.' },
  ],
  lesson: [
    { heading: 'Why the hoe matters', paragraphs: ['Most of Africa’s small farms are still prepared and weeded by hand. A farmer who weeds maize twice with a hoe in the first six weeks can get double the harvest of one who does not.'] },
    { heading: 'Choosing one', paragraphs: ['Lift it before you buy: the head should feel solid on the handle and the blade should not bend when pressed on a stone.'], points: ['Forged steel keeps an edge longer than pressed sheet', 'A handle that reaches your hip when the blade is on the ground', 'A fork jembe (three or four prongs) for stony or hard ground'] },
    { heading: 'Saving your back', paragraphs: ['Work in short spells, swap hands, and keep the back straight by bending the knees. A blunt hoe and a short handle are the two biggest causes of back pain in hand farming.'] },
  ],
  quiz: [
    { prompt: 'The blade of a hoe wobbles on its handle. What do you do?', options: ['Keep working carefully', 'Push the handle in and wedge it', 'Tie it with string', 'Throw the hoe away'], answer: 1, explanation: 'A loose head can fly off. Push the handle further through the eye and drive a small wooden wedge into it.' },
    { prompt: 'When should the edge be filed?', options: ['Never: it sharpens itself', 'At the start of each season and when it goes round', 'Only when it breaks', 'Once in its life'], answer: 1, explanation: 'A sharp edge cuts soil and weeds with half the effort. File it each season and whenever it goes blunt.' },
    { prompt: 'Why is the blade set at an angle to the handle?', options: ['To look nice', 'So it bites into the soil and pulls it back', 'So it is lighter', 'To stop rust'], answer: 1, explanation: 'At about 70° the blade digs in on the down-stroke and pulls the loosened soil back towards the farmer.' },
    { prompt: 'Which hoe is best for stony, hard ground?', options: ['A wide flat jembe', 'A fork jembe with prongs', 'A rake', 'A spade'], answer: 1, explanation: 'The prongs of a fork jembe go between stones and break hard ground where a flat blade would bounce.' },
  ],
};

/* ---------------- spade ---------------- */

function spade() {
  const k = new Kit();
  // the blade: slightly dished, a pointed digging edge
  k.plate(
    K.blade,
    [0, 0, 0.004],
    [
      [-0.095, 0.27],
      [0.095, 0.27],
      [0.095, 0.07],
      [0.05, 0.015],
      [0, 0.0],
      [-0.05, 0.015],
      [-0.095, 0.07],
    ],
    0.004,
  );
  // the treads: the top edge folded over for the foot
  k.box(K.steelDark, [0, 0.275, 0.004], [0.2, 0.012, 0.03]);
  k.cyl(K.steelDark, [0, 0.33, 0.004], 0.022, 0.11, undefined, 0.017);
  k.rod(K.wood, [0, 0.38, 0.004], [0, 0.95, 0.004], 0.017);
  // the D-grip
  k.torus(K.woodDark, [0, 1.02, 0.004], 0.065, 0.013, [0, 0, 0], Math.PI);
  k.rod(K.woodDark, [-0.065, 0.97, 0.004], [0.065, 0.97, 0.004], 0.012);
  k.rod(K.woodDark, [-0.065, 0.97, 0.004], [-0.065, 1.02, 0.004], 0.012);
  k.rod(K.woodDark, [0.065, 0.97, 0.004], [0.065, 1.02, 0.004], 0.012);
  k.rod(K.woodDark, [0, 0.95, 0.004], [0, 0.97, 0.004], 0.02);
  return k.g;
}

const SPADE: Subject = {
  id: 'spade',
  shelf: 'tools',
  name: 'Spade',
  sub: 'Hand tool · digging and moving soil',
  kind: 'Hand tool',
  icon: '🪏',
  blurb: ['A flat steel blade on a straight handle, pushed into the soil with the foot. It digs straight-sided holes and trenches, turns compost and moves manure.', 'Where the jembe chops, the spade slices: better for tree holes, drains and double-digging a kitchen garden.'],
  facts: [
    { icon: '📏', label: 'Length', value: 'About 1 m' },
    { icon: '🔧', label: 'Blade', value: '18–20 cm wide' },
    { icon: '⚖️', label: 'Weight', value: 'About 2 kg' },
    { icon: '💰', label: 'Cost', value: 'KSh 600–1,200' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The spade',
      caption: 'Foot on the tread, push down, lever back on the handle.',
      model: { build: spade },
      yaw: 0.45,
      pitch: 0.2,
      zoom: 0.95,
      markers: [
        { id: 'edge', title: 'Digging edge', sub: 'Pointed and sharp', at: [0, 0.03, 0.008], detail: 'The point enters the soil first, then the whole edge. Keep it sharp with a file so it slices roots instead of bouncing off them.' },
        { id: 'blade', title: 'Blade', sub: 'Slightly dished', at: [0.04, 0.16, 0.008], detail: 'The slight dish holds a load of soil when you lift. A blade that is too heavy tires you out; a thin one bends on stones.' },
        { id: 'tread', title: 'Tread', sub: 'Where the foot pushes', at: [0.07, 0.28, 0.02], detail: 'The folded top edge gives your boot a wide place to push. Push with the heel of a closed shoe, never a bare foot or sandal.' },
        { id: 'socket', title: 'Socket', sub: 'Holds the handle', at: [0, 0.33, 0.025], detail: 'A steel collar riveted round the handle. Check the rivet is tight: most spades break here when used as a crowbar.' },
        { id: 'shaft', title: 'Shaft', sub: 'Straight hard wood', at: [0, 0.65, 0.02], detail: 'Lever soil out by pulling back gently. For big roots and stones use a pick or a jembe; levering hard snaps the shaft.' },
        { id: 'grip', title: 'D-grip', sub: 'Steers the blade', at: [0, 1.03, 0.017], detail: 'Your top hand holds the grip to point and twist the blade. The D shape stops the hand sliding off when you lift a heavy load.' },
      ],
    },
  ],
  cards: [
    { id: 'use', icon: '👨‍🌾', title: 'How to use it', body: 'Stand the blade upright, push it in with your foot on the tread, pull the handle back to loosen the soil, then bend your knees and lift.', steps: [
      { label: 'Tree holes', detail: 'Cut a square outline first, then dig inside it, putting topsoil on one side and subsoil on the other.' },
      { label: 'Drains', detail: 'Straight, clean sides that do not crumble back in.' },
      { label: 'Compost and manure', detail: 'Turn the heap every two weeks so it rots evenly.' },
    ] },
    { id: 'care', icon: '🧰', title: 'Looking after it', body: 'Scrape off soil after use, file the edge, oil the steel and keep the handle dry.', chips: ['File', 'Oil'] },
  ],
  lesson: [
    { heading: 'Spade or shovel?', paragraphs: ['A spade has a flat, straight-sided blade for digging. A shovel has a wide, scooped blade with raised sides for moving loose things like sand, grain or manure.'] },
    { heading: 'Lift with the legs', paragraphs: ['Keep loads small, hold the spade close to your body and turn with your feet, not your back.'], points: ['Small loads, more often', 'Bend the knees, not the back', 'Turn the whole body to tip the load'] },
  ],
  quiz: [
    { prompt: 'What part of the spade does your foot push on?', options: ['The socket', 'The tread', 'The D-grip', 'The shaft'], answer: 1, explanation: 'The tread is the folded top edge of the blade: a wide place for the foot to push down.' },
    { prompt: 'Where do most spades break?', options: ['At the edge', 'At the socket, when used as a crowbar', 'At the D-grip', 'They never break'], answer: 1, explanation: 'Levering hard on stones and roots snaps the shaft or the socket rivet. Use a pick or a jembe for those.' },
    { prompt: 'Digging a tree hole, where do you put the topsoil?', options: ['Mixed with the subsoil', 'On its own side, to go back first round the roots', 'Throw it away', 'In the drain'], answer: 1, explanation: 'Topsoil is the rich layer. Keep it apart and put it back round the roots first.' },
  ],
};

/* ---------------- rake ---------------- */

function rake() {
  const k = new Kit();
  k.box(K.steelDark, [0, 0.12, 0], [0.42, 0.025, 0.025]);
  for (let i = 0; i < 12; i++) {
    const x = -0.19 + (i * 0.38) / 11;
    k.tube(K.steel, [[x, 0.12, 0], [x, 0.06, 0.04], [x, 0.0, 0.05]], 0.005);
  }
  k.rod(K.steelDark, [-0.2, 0.125, -0.005], [0, 0.26, -0.07], 0.006);
  k.rod(K.steelDark, [0.2, 0.125, -0.005], [0, 0.26, -0.07], 0.006);
  k.cyl(K.steelDark, [0, 0.27, -0.075], 0.02, 0.06, [-0.55, 0, 0], 0.016);
  k.rod(K.wood, [0, 0.28, -0.08], [0, 1.25, -0.62], 0.016);
  return k.g;
}

const RAKE: Subject = {
  id: 'rake',
  shelf: 'tools',
  name: 'Rake',
  sub: 'Hand tool · levelling and clearing',
  kind: 'Hand tool',
  icon: '🧹',
  blurb: ['A row of steel teeth on a long handle. It breaks the last clods into a fine, level seedbed and gathers stones, weeds and trash off the surface.', 'A level bed waters evenly and small seeds like kale, onions and carrots come up together.'],
  facts: [
    { icon: '🦷', label: 'Teeth', value: '12–16' },
    { icon: '📏', label: 'Head', value: '35–45 cm' },
    { icon: '⏱️', label: 'Used', value: 'Before sowing' },
    { icon: '💰', label: 'Cost', value: 'KSh 400–900' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The rake',
      caption: 'Teeth that comb the soil, on a head braced to the handle.',
      model: { build: rake },
      yaw: 0.7,
      pitch: 0.4,
      zoom: 0.95,
      markers: [
        { id: 'teeth', title: 'Teeth (tines)', sub: 'Comb the soil', at: [0.1, 0.04, 0.045], detail: 'Short curved steel teeth that break small clods and catch stones and roots. Rake in one direction, then across, for a fine even bed.' },
        { id: 'head', title: 'Head', sub: 'Steel bar', at: [-0.14, 0.12, 0.014], detail: 'The bar holds the teeth in a straight line. Turn the rake over and use the flat back of the head to level and firm the bed before sowing.' },
        { id: 'bow', title: 'Bow braces', sub: 'Stiffen the head', at: [0.12, 0.18, -0.03], detail: 'Two braces from the ends of the head to the handle stop it twisting when one side catches a stone.' },
        { id: 'ferrule', title: 'Ferrule', sub: 'Joins head and handle', at: [0, 0.28, -0.06], detail: 'A metal collar that grips the handle. If the head turns on the handle, tighten or replace the screw in the ferrule.' },
        { id: 'handle', title: 'Handle', sub: 'Long and light', at: [0, 0.8, -0.34], detail: 'A long handle lets you reach across a bed without stepping on it. Stepping on a prepared bed packs the soil again.' },
      ],
    },
  ],
  cards: [
    { id: 'use', icon: '👨‍🌾', title: 'How to use it', body: 'After digging, push and pull the rake across the bed with the teeth down, then turn it over and level with the back.', steps: [
      { label: 'Break', detail: 'Rake the dug soil until no clod is bigger than a thumb.' },
      { label: 'Clear', detail: 'Pull stones, roots and weeds to the edge and lift them off.' },
      { label: 'Level', detail: 'Use the back of the head to make the bed flat for even watering.' },
    ] },
    { id: 'safe', icon: '⚠️', title: 'Safety', body: 'Never leave a rake teeth-up on the ground: stepping on it swings the handle into your face. Lean it against a wall, teeth inwards.' },
  ],
  lesson: [
    { heading: 'Why a fine seedbed', paragraphs: ['Small seeds need soil in close contact all round to take up water. Big clods leave air gaps; the seed dries out and fails to come up.'] },
    { heading: 'Raking trash for mulch', paragraphs: ['Gathered dry grass and leaves are not rubbish: put them back between the rows as mulch once the seedlings are up, to keep the soil cool and damp.'] },
  ],
  quiz: [
    { prompt: 'Why rake a bed before sowing small seeds?', options: ['To make it look tidy', 'So the seed is in close contact with fine, level soil', 'To kill the soil', 'To make holes'], answer: 1, explanation: 'Fine soil touches the seed all round so it takes up water; a level bed waters evenly.' },
    { prompt: 'How do you leave a rake when you put it down?', options: ['Teeth up on the ground', 'Teeth down, or leaning teeth inwards against a wall', 'In the water', 'Anywhere'], answer: 1, explanation: 'Teeth-up on the ground, a step on it swings the handle into your face.' },
    { prompt: 'What are the braces between the head and handle for?', options: ['Decoration', 'They stop the head twisting', 'Hanging it up', 'Measuring rows'], answer: 1, explanation: 'The bow braces stiffen the head so it stays straight when one end catches a stone.' },
  ],
};

/* ---------------- sickle ---------------- */

const SC = { x: 0.12, y: 0.25 };
const arc = (r: number, cx: number, cy: number, from: number, to: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = THREE.MathUtils.degToRad(from + ((to - from) * i) / n);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as [number, number];
  });

function sickle() {
  const k = new Kit();
  const outer = arc(0.17, SC.x, SC.y, 190, 20, 24);
  const inner = arc(0.138, SC.x, SC.y - 0.028, 20, 190, 24);
  k.plate(K.blade, [0, 0, 0], [...outer, ...inner], 0.003);
  // the serrated inner edge
  for (const [x, y] of arc(0.136, SC.x, SC.y - 0.028, 40, 170, 18)) k.cone(mat('#e8edf1', 0.9, 0.15), [x, y, 0], 0.004, 0.01, [0, 0, Math.atan2(y - (SC.y - 0.028), x - SC.x) - Math.PI / 2], 3);
  k.cyl(K.steelDark, [-0.033, 0.2, 0], 0.02, 0.025);
  k.cyl(K.wood, [-0.033, 0.1, 0], 0.017, 0.18, undefined, 0.019);
  k.cyl(K.woodDark, [-0.033, 0.0, 0], 0.019, 0.012);
  return k.g;
}

const SICKLE: Subject = {
  id: 'sickle',
  shelf: 'tools',
  name: 'Sickle',
  sub: 'Hand tool · harvesting and cutting',
  kind: 'Hand tool',
  icon: '🌙',
  blurb: ['A curved, toothed blade on a short handle. One hand gathers a bunch of stems, the other draws the sickle through them low down.', 'It harvests rice, wheat and beans, cuts Napier grass for the cows and clears weeds round the farm.'],
  facts: [
    { icon: '📏', label: 'Blade', value: '25–35 cm curve' },
    { icon: '🦷', label: 'Edge', value: 'Serrated or plain' },
    { icon: '🌾', label: 'For', value: 'Grain, fodder' },
    { icon: '💰', label: 'Cost', value: 'KSh 200–500' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The sickle',
      caption: 'The curve gathers stems towards the hand; the teeth cut on the pull.',
      model: { build: sickle },
      yaw: 0.15,
      pitch: 0.12,
      zoom: 0.95,
      markers: [
        { id: 'edge', title: 'Cutting edge', sub: 'Teeth on the inside', at: [0.04, 0.31, 0.002], detail: 'The fine saw-teeth point back towards the handle, so they bite on the pull stroke. A serrated edge stays sharp longer than a plain one.' },
        { id: 'tip', title: 'Point', sub: 'Hooks the stems', at: [0.27, 0.29, 0.002], detail: 'The point reaches round a bunch of stems and pulls them into the curve. Keep it away from your other hand: cut away from the gathering hand.' },
        { id: 'back', title: 'Back of the blade', sub: 'Thicker steel', at: [0.12, 0.395, 0.002], detail: 'The back is thicker so the curve holds its shape. Never hammer on it to straighten it; it snaps.' },
        { id: 'ferrule', title: 'Ferrule', sub: 'Holds the tang', at: [-0.033, 0.2, 0.02], detail: 'The blade’s tang runs into the handle and the steel collar stops the wood splitting.' },
        { id: 'handle', title: 'Handle', sub: 'Short wooden grip', at: [-0.033, 0.1, 0.018], detail: 'Hold it firmly but relaxed. A dry, clean handle does not slip when your hand sweats.' },
      ],
    },
  ],
  cards: [
    { id: 'use', icon: '👨‍🌾', title: 'How to use it', body: 'Grip a bunch of stems in your free hand, hook the sickle round below your hand and pull it towards you in one smooth stroke, low to the ground.' },
    { id: 'safe', icon: '⚠️', title: 'Safety', body: 'Cut away from your legs and keep your gathering hand above the blade. Hang the sickle up when not in use, out of reach of children.', chips: ['Gloves help', 'Hang it up'] },
  ],
  lesson: [
    { heading: 'When to harvest grain', paragraphs: ['Cut beans when most pods are dry and rattle, and rice or wheat when the grain is hard and the straw yellow. Cutting in the cool of the morning stops pods shattering and losing seed.'] },
    { heading: 'Cutting fodder', paragraphs: ['Cut Napier grass at about a metre tall, leaving 10 cm of stem to grow back. Chop it before feeding so the cow eats the stems too.'] },
  ],
  quiz: [
    { prompt: 'A serrated sickle cuts on which stroke?', options: ['The push', 'The pull, towards you', 'A chop from above', 'Neither'], answer: 1, explanation: 'The teeth point back to the handle, so they bite when the sickle is drawn towards you.' },
    { prompt: 'Where does the free hand go?', options: ['Below the blade', 'Above the blade, gathering the stems', 'On the point', 'Behind the back'], answer: 1, explanation: 'Gather the stems with the free hand above where the blade cuts, and cut away from yourself.' },
    { prompt: 'When is the best time of day to cut dry beans?', options: ['Midday heat', 'Cool of the morning', 'At night', 'In the rain'], answer: 1, explanation: 'In the cool, damp morning the dry pods are less likely to split open and drop their seed.' },
  ],
};

/* ---------------- watering can ---------------- */

function wateringCan() {
  const k = new Kit();
  const g = mat('#2f8a5a', 0.3, 0.45);
  k.lathe(g, [0, 0, 0], [[0, 0], [0.13, 0], [0.14, 0.04], [0.14, 0.22], [0.12, 0.26], [0.05, 0.28], [0, 0.28]]);
  k.cyl(g, [-0.03, 0.29, 0.02], 0.05, 0.03);
  k.torus(mat('#24694a', 0.3, 0.45), [-0.03, 0.305, 0.02], 0.05, 0.006, [Math.PI / 2, 0, 0]);
  k.tube(g, [[0.11, 0.05, 0], [0.24, 0.12, 0], [0.4, 0.28, 0]], 0.017);
  k.cone(g, [0.42, 0.3, 0], 0.04, 0.05, [0, 0, -0.75]);
  k.cyl(mat('#d9b44a', 0.6, 0.35), [0.44, 0.32, 0], 0.042, 0.012, [0, 0, -0.75]);
  k.tube(g, [[-0.12, 0.2, 0], [-0.17, 0.33, 0], [-0.05, 0.38, 0], [0.06, 0.27, 0]], 0.012);
  return k.g;
}

const CAN: Subject = {
  id: 'watering-can',
  shelf: 'tools',
  name: 'Watering can',
  sub: 'Hand tool · watering',
  kind: 'Hand tool',
  icon: '🚿',
  blurb: ['A can with a long spout and a rose: a cap full of small holes that turns a stream into a gentle shower.', 'It waters nursery beds and transplants without washing out the soil or knocking over seedlings.'],
  facts: [
    { icon: '💧', label: 'Holds', value: '10–15 litres' },
    { icon: '⚖️', label: 'Full', value: '10–15 kg' },
    { icon: '🌱', label: 'Best for', value: 'Nurseries' },
    { icon: '💰', label: 'Cost', value: 'KSh 500–1,500' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The can',
      caption: 'Fill at the top, carry by the handle, tilt to shower through the rose.',
      model: { build: wateringCan },
      yaw: 0.55,
      pitch: 0.28,
      zoom: 0.95,
      markers: [
        { id: 'rose', title: 'Rose', sub: 'Turns a stream into a shower', at: [0.445, 0.325, 0.03], detail: 'Many small holes spread the water like rain so it soaks in instead of digging a hole. Clear blocked holes with a thorn; take the rose off to pour a strong stream at one plant.' },
        { id: 'spout', title: 'Spout', sub: 'Long, from the bottom', at: [0.27, 0.16, 0.017], detail: 'It starts near the bottom so the can empties fully, and is long so you can reach the middle of a bed without stepping on it.' },
        { id: 'mouth', title: 'Filling mouth', sub: 'Wide opening', at: [-0.03, 0.31, 0.07], detail: 'Fill from a tank or drum. A wide mouth fills fast; keep a mesh over it if you draw from a pond, so leaves and insects stay out.' },
        { id: 'handle', title: 'Handle', sub: 'Over the top and down the back', at: [-0.15, 0.33, 0.012], detail: 'Hold the top of the handle to carry, the back to pour. The long handle balances the weight as you tip.' },
        { id: 'body', title: 'Body', sub: 'Holds the water', at: [0.02, 0.12, 0.14], detail: 'Ten litres weighs ten kilograms. Carry two cans, one in each hand, to keep your back straight.' },
      ],
    },
  ],
  cards: [
    { id: 'use', icon: '💧', title: 'How much water', body: 'Water at the base of the plant in the early morning or late afternoon, not over the leaves in the midday sun. A nursery bed needs about 5 litres a square metre a day in dry weather.', chips: ['Morning or evening', 'At the base'] },
    { id: 'drip', icon: '🔁', title: 'When to change to drip', body: 'Watering by can is fine for a nursery. For a whole field it is hours of carrying a day: drip lines from a tank water every plant at once and use far less water.' },
  ],
  lesson: [
    { heading: 'Why a rose', paragraphs: ['A heavy stream of water splashes soil onto leaves (spreading disease), washes seeds out and leaves a hard crust when it dries. Small drops soak in gently.'] },
    { heading: 'When to water', paragraphs: ['Early morning is best: the plant has water for the hot day and leaves dry quickly. Evening is next best. At midday much of the water evaporates before it reaches the roots.'] },
  ],
  quiz: [
    { prompt: 'What does the rose on the spout do?', options: ['Makes it look pretty', 'Turns the stream into a gentle shower', 'Stops the can leaking', 'Measures the water'], answer: 1, explanation: 'Its many small holes spread the water like rain so it soaks in without washing the soil away.' },
    { prompt: 'When is the best time to water?', options: ['Midday', 'Early morning', 'Only when it rains', 'Midnight'], answer: 1, explanation: 'In the cool morning less water evaporates, and the plant has it for the hot day.' },
    { prompt: 'Where should the water go?', options: ['Over the leaves', 'At the base of the plant', 'Between the beds', 'On the path'], answer: 1, explanation: 'Water the soil round the base where the roots are. Wet leaves in the sun can scorch and spread disease.' },
  ],
};

/* ---------------- knapsack sprayer ---------------- */

function knapsack() {
  const k = new Kit();
  const tank = mat('#f0c02a', 0.05, 0.45);
  k.rbox(tank, [0, 0.33, 0], [0.36, 0.52, 0.18], 0.07);
  k.cyl(mat('#c9372d', 0.1, 0.5), [0.06, 0.61, 0.01], 0.055, 0.04);
  k.rbox(K.black, [0, 0.02, 0], [0.37, 0.04, 0.19], 0.015);
  // the shoulder straps on the back
  for (const x of [-0.1, 0.1]) k.tube(K.black, [[x, 0.55, -0.09], [x, 0.4, -0.13], [x, 0.18, -0.1]], 0.012);
  // the pump lever down the side, its handle forward
  k.rod(K.steelDark, [0.2, 0.12, 0], [0.2, 0.58, 0.02], 0.01);
  k.rod(K.steelDark, [0.2, 0.58, 0.02], [0.2, 0.62, 0.18], 0.01);
  k.cyl(K.black, [0.2, 0.62, 0.2], 0.016, 0.07, [Math.PI / 2, 0, 0]);
  // hose, trigger valve and lance with nozzle
  k.tube(mat('#2f6fb3', 0, 0.6), [[0.14, 0.1, 0.09], [0.26, 0.04, 0.22], [0.38, 0.12, 0.3], [0.4, 0.2, 0.32]], 0.011);
  k.rbox(K.red, [0.4, 0.23, 0.32], [0.05, 0.08, 0.04], 0.01);
  k.rod(K.steel, [0.4, 0.26, 0.32], [0.46, 0.78, 0.38], 0.007);
  k.cone(K.black, [0.462, 0.8, 0.382], 0.012, 0.03);
  return k.g;
}

const KNAPSACK: Subject = {
  id: 'knapsack',
  shelf: 'tools',
  name: 'Knapsack sprayer',
  sub: 'Sprayer · carried on the back',
  kind: 'Sprayer',
  icon: '🎒',
  blurb: ['A 16–20 litre tank carried on the back. One hand pumps the lever to build pressure, the other points the lance and opens the trigger.', 'It sprays pesticides, fungicides, herbicides and foliar feed. Used well, the right dose lands on the leaves and not on you.'],
  facts: [
    { icon: '🛢️', label: 'Tank', value: '16–20 litres' },
    { icon: '🌾', label: 'Covers', value: '~0.1 ha a tank' },
    { icon: '⚖️', label: 'Full', value: 'About 20 kg' },
    { icon: '💰', label: 'Cost', value: 'KSh 3,000–6,000' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The sprayer',
      caption: 'Tank on the back, pump lever at the side, lance and nozzle in the hand.',
      model: { build: knapsack },
      yaw: 0.65,
      pitch: 0.22,
      zoom: 0.95,
      markers: [
        { id: 'tank', title: 'Tank', sub: '16–20 litres', at: [-0.06, 0.34, 0.092], detail: 'Marked in litres on the side. Mix the dose for the exact litres you put in: half a tank needs half the product.' },
        { id: 'lid', title: 'Lid and strainer', sub: 'Filter as you fill', at: [0.06, 0.635, 0.02], detail: 'Always pour through the strainer: one grain of sand blocks the nozzle in the middle of the field. Close the lid tight so nothing runs down your back.' },
        { id: 'lever', title: 'Pump lever', sub: 'Builds the pressure', at: [0.2, 0.62, 0.2], detail: 'Pump steadily, about once every two seconds, to keep an even pressure. Pumping hard and stopping gives big drops, then a mist that drifts.' },
        { id: 'hose', title: 'Hose', sub: 'Tank to lance', at: [0.27, 0.05, 0.22], detail: 'Check it for cracks before each use. A leaking hose wets your legs with poison.' },
        { id: 'trigger', title: 'Trigger valve', sub: 'Opens and shuts the spray', at: [0.4, 0.24, 0.345], detail: 'Squeeze to spray, let go to stop. Stop at the end of each row so you do not spray the path or yourself as you turn.' },
        { id: 'nozzle', title: 'Nozzle', sub: 'Sets drop size and width', at: [0.462, 0.8, 0.39], detail: 'Different nozzles for different jobs: a fan nozzle for herbicide, a cone for insects and fungus on leaves. Never blow through a blocked nozzle; clear it with a soft brush.' },
      ],
    },
  ],
  cards: [
    { id: 'kit', icon: '🧤', title: 'Spray in the right kit', body: 'Gloves, boots, long sleeves and trousers, a face mask and goggles. Wash the kit and yourself after spraying, away from the house and the well.', chips: ['Gloves', 'Mask', 'Boots'] },
    { id: 'when', icon: '🌬️', title: 'When to spray', body: 'Spray in the calm of the early morning or evening. Not in wind (it drifts onto you and the neighbour’s crop), not before rain (it washes off), and not over flowers when bees are working.' },
    { id: 'clean', icon: '🧽', title: 'After spraying', body: 'Rinse the tank three times and spray the rinse water on the same field. Never wash a sprayer in a river or a pond.' },
  ],
  lesson: [
    { heading: 'Calibrate first', paragraphs: ['Fill with clean water and spray a measured strip at your normal walking pace. How much water you used tells you how many litres a hectare you spray, so you can mix the right dose.'] },
    { heading: 'Walk and spray evenly', paragraphs: ['Keep the nozzle at the same height above the crop, walk at a steady pace and pump at a steady rhythm. Overlap each pass a little.'], points: ['Same height', 'Same pace', 'Same pumping'] },
    { heading: 'Battery and mist sprayers', paragraphs: ['A battery knapsack does the pumping for you and keeps an even pressure. A motorised mist blower covers ground fast for tall crops, but drifts much more.'] },
  ],
  quiz: [
    { prompt: 'Why pour through the strainer when filling?', options: ['It is faster', 'Dirt would block the nozzle', 'It mixes the product', 'It is the law'], answer: 1, explanation: 'Sand or leaves block the nozzle mid-field. The strainer keeps them out.' },
    { prompt: 'When is the best time to spray?', options: ['A windy afternoon', 'A calm early morning', 'Just before rain', 'Midday heat'], answer: 1, explanation: 'Calm air keeps the spray on the crop. Wind drifts it, rain washes it off, and heat evaporates it.' },
    { prompt: 'The nozzle is blocked. What do you do?', options: ['Blow through it', 'Clear it with a soft brush, gloves on', 'Spray harder', 'Poke it with a nail'], answer: 1, explanation: 'Never put a nozzle to your mouth. A soft brush clears it without damaging the hole.' },
    { prompt: 'Where do you wash the sprayer?', options: ['In the river', 'Rinse it three times and spray the rinse on the field', 'In the kitchen', 'At the well'], answer: 1, explanation: 'Triple rinse, and spray the rinse water on the field you treated, far from water and the house.' },
  ],
};

/* ---------------- wheelbarrow ---------------- */

function wheelbarrow() {
  const k = new Kit();
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.26, 0.26, 4, 1, true), Object.assign(mat('#2f7fc4', 0.35, 0.45).clone(), { side: THREE.DoubleSide }));
  tray.rotation.y = Math.PI / 4;
  tray.scale.set(0.9, 1, 1.25);
  tray.position.set(0, 0.5, 0.02);
  k.add(tray);
  k.box(mat('#2a6aa6', 0.35, 0.45), [0, 0.372, 0.02], [0.33, 0.01, 0.45]);
  k.wheel([0, 0.2, 0.62], 0.2, 0.08, K.red);
  k.rod(K.steelDark, [-0.07, 0.2, 0.62], [0.07, 0.2, 0.62], 0.012);
  for (const s of [-1, 1]) {
    k.rod(K.steelDark, [s * 0.06, 0.2, 0.62], [s * 0.26, 0.42, -0.2], 0.016);
    k.rod(K.steelDark, [s * 0.26, 0.42, -0.2], [s * 0.3, 0.52, -0.72], 0.016);
    k.cyl(K.black, [s * 0.3, 0.525, -0.8], 0.02, 0.14, [Math.PI / 2 - 0.2, 0, 0]);
    k.rod(K.steelDark, [s * 0.24, 0.4, -0.28], [s * 0.24, 0.0, -0.33], 0.013);
    k.box(K.rubber, [s * 0.24, 0.01, -0.33], [0.05, 0.02, 0.06]);
  }
  return k.g;
}

const BARROW: Subject = {
  id: 'wheelbarrow',
  shelf: 'tools',
  name: 'Wheelbarrow',
  sub: 'Hand tool · carrying loads',
  kind: 'Hand tool',
  icon: '🛒',
  blurb: ['One wheel at the front, two handles at the back: the wheel takes most of the weight, so one person can move 60–100 kg of manure, soil or harvest.', 'It saves more back pain on a small farm than any other tool.'],
  facts: [
    { icon: '📦', label: 'Holds', value: '65–90 litres' },
    { icon: '⚖️', label: 'Load', value: 'Up to ~100 kg' },
    { icon: '🛞', label: 'Wheel', value: 'Pneumatic or solid' },
    { icon: '💰', label: 'Cost', value: 'KSh 4,000–8,000' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The barrow',
      caption: 'The wheel is the pivot: lift the handles and the load rolls.',
      model: { build: wheelbarrow },
      yaw: 0.85,
      pitch: 0.42,
      zoom: 0.9,
      markers: [
        { id: 'tray', title: 'Tray', sub: 'Steel or plastic pan', at: [0, 0.39, 0.05], detail: 'Load it heaviest at the front, over the wheel: then the wheel carries the weight and your arms only balance it.' },
        { id: 'wheel', title: 'Wheel and tyre', sub: 'Takes the weight', at: [0.045, 0.24, 0.62], detail: 'An air-filled tyre rolls easily over rough ground but can puncture; a solid one never goes flat but is harder to push. Keep an air tyre well pumped.' },
        { id: 'axle', title: 'Axle', sub: 'Oil it', at: [0.07, 0.2, 0.62], detail: 'A drop of oil on the axle now and then keeps the wheel turning freely. A squeaking, stiff wheel doubles the push.' },
        { id: 'handles', title: 'Handles', sub: 'Lift and steer', at: [0.3, 0.55, -0.78], detail: 'Lift with your legs, back straight, arms straight down. Push, do not pull, except up steps.' },
        { id: 'legs', title: 'Legs', sub: 'Rest it level', at: [0.24, 0.15, -0.31], detail: 'The legs stand it level for loading. Tip it to unload by lifting the handles high over the wheel.' },
      ],
    },
  ],
  cards: [
    { id: 'use', icon: '👨‍🌾', title: 'Loading right', body: 'Put the heavy part of the load at the front over the wheel, keep it below the rim, and go round slopes rather than straight across them.', chips: ['Heavy at the front', 'Below the rim'] },
    { id: 'care', icon: '🧰', title: 'Looking after it', body: 'Wash out manure and fertilizer (they rust steel fast), store it upside down so rain does not collect, oil the axle and check the tyre.' },
  ],
  lesson: [
    { heading: 'Why one wheel works', paragraphs: ['The wheel is a pivot, like a see-saw. With the load near the wheel and the handles far behind, your hands lift only a small share of the weight.'] },
    { heading: 'What it carries on a farm', paragraphs: ['Manure to the beds, harvest to the store, feed to the cows, stones off the field: jobs that would take many trips with a basket on the head.'] },
  ],
  quiz: [
    { prompt: 'Where should the heaviest part of the load go?', options: ['Near the handles', 'At the front, over the wheel', 'Hanging over the side', 'It does not matter'], answer: 1, explanation: 'Over the wheel, the wheel carries the weight; near the handles, your arms do.' },
    { prompt: 'How do you store a steel wheelbarrow?', options: ['Full of rainwater', 'Washed, upside down, out of the rain', 'In the river', 'Full of manure'], answer: 1, explanation: 'Manure, fertilizer and standing water rust the tray. Wash it and keep it upside down.' },
    { prompt: 'Why does the wheel make the load lighter?', options: ['It is magic', 'It works as a pivot, so your hands lift only part of the weight', 'It removes weight', 'It does not'], answer: 1, explanation: 'Like a see-saw: the load sits near the pivot and your hands far from it.' },
  ],
};

export const TOOLS_SHELF: Shelf = {
  id: 'tools',
  label: 'Hand tools',
  icon: '🧰',
  lead: 'The tools a farmer carries: what each part is for, and how to use and look after them.',
  subjects: [HOE, SPADE, RAKE, SICKLE, CAN, KNAPSACK, BARROW],
};
