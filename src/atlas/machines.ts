import * as THREE from 'three';
import { K, Kit, mat, type V3 } from './kit';
import type { Shelf, Subject } from './types';

/* Machines: the tractor and the implements it pulls, built in 3D (src/atlas/kit.ts) in metres. The front is +z. */

/** half a drum, for a mudguard over a wheel (axis along x) */
function guard(k: Kit, m: THREE.Material, p: V3, radius: number, width: number) {
  const face = (m as THREE.MeshStandardMaterial).clone();
  face.side = THREE.DoubleSide;
  const g = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 28, 1, true, 0, Math.PI), face);
  g.rotation.z = Math.PI / 2;
  g.position.set(...p);
  return k.add(g);
}

/* ---------------- tractor ---------------- */

const RED = mat('#c8372d', 0.25, 0.42);
const GREY = mat('#44494e', 0.5, 0.5);

function tractor() {
  const k = new Kit();
  for (const s of [-1, 1]) {
    k.wheel([s * 0.85, 0.78, -0.55], 0.78, 0.42, K.yellow);
    k.wheel([s * 0.72, 0.45, 1.35], 0.45, 0.26, K.yellow);
    guard(k, RED, [s * 0.85, 0.78, -0.55], 0.86, 0.5);
  }
  k.rod(GREY, [-0.72, 0.45, 1.35], [0.72, 0.45, 1.35], 0.05);
  k.box(GREY, [0, 0.72, 0.45], [0.55, 0.45, 2.0]);
  k.rbox(RED, [0, 1.2, 0.8], [0.78, 0.6, 1.55], 0.12);
  k.box(K.black, [0, 1.17, 1.585], [0.62, 0.48, 0.03]);
  for (let i = 0; i < 6; i++) k.box(GREY, [0, 0.98 + i * 0.075, 1.6], [0.6, 0.02, 0.02]);
  for (const s of [-1, 1]) {
    k.cyl(GREY, [s * 0.27, 1.34, 1.6], 0.075, 0.06, [Math.PI / 2, 0, 0]);
    k.cyl(mat('#fff6d8', 0.1, 0.1), [s * 0.27, 1.34, 1.635], 0.06, 0.012, [Math.PI / 2, 0, 0]);
  }
  k.rod(K.black, [0.28, 1.45, 1.05], [0.28, 2.15, 1.05], 0.045);
  k.cyl(K.black, [0.28, 2.17, 1.05], 0.055, 0.05);
  k.cyl(GREY, [-0.28, 1.68, 0.95], 0.07, 0.36);
  k.cyl(K.black, [0.15, 1.52, 0.35], 0.06, 0.04);
  k.box(RED, [0, 0.9, -0.5], [0.8, 0.7, 0.8]);
  k.box(GREY, [0, 1.2, -0.3], [1.3, 0.05, 0.75]);
  k.rbox(K.black, [0, 1.48, -0.6], [0.46, 0.12, 0.42], 0.05);
  k.rbox(K.black, [0, 1.72, -0.82], [0.46, 0.36, 0.08], 0.04);
  k.rod(K.black, [0, 1.25, 0.05], [0, 1.74, -0.15], 0.025);
  k.torus(K.black, [0, 1.77, -0.17], 0.2, 0.022, [-1.0, 0, 0]);
  // the roll bar and sun canopy
  for (const s of [-1, 1]) k.rod(K.black, [s * 0.62, 1.25, -0.95], [s * 0.62, 2.55, -0.95], 0.045);
  k.rod(K.black, [-0.62, 2.55, -0.95], [0.62, 2.55, -0.95], 0.045);
  k.rbox(K.yellow, [0, 2.6, -0.55], [1.45, 0.05, 1.1], 0.03);
  // the three-point hitch, PTO and drawbar at the back
  for (const s of [-1, 1]) {
    k.rod(GREY, [s * 0.3, 0.62, -0.95], [s * 0.42, 0.5, -1.55], 0.035);
    k.sphere(K.yellow, [s * 0.42, 0.5, -1.57], 0.05);
    k.rod(GREY, [s * 0.3, 1.25, -0.85], [s * 0.35, 0.9, -1.25], 0.025);
  }
  k.rod(K.yellow, [0, 1.15, -0.95], [0, 1.08, -1.5], 0.035);
  k.cyl(K.steel, [0, 0.72, -1.0], 0.04, 0.24, [Math.PI / 2, 0, 0]);
  k.box(K.yellow, [0, 0.82, -1.02], [0.24, 0.04, 0.22]);
  k.box(GREY, [0, 0.42, -1.15], [0.14, 0.05, 0.6]);
  return k.g;
}

const TRACTOR: Subject = {
  id: 'tractor',
  shelf: 'machines',
  name: 'Tractor',
  sub: 'Machine · about 60 hp',
  kind: 'Machine',
  icon: '🚜',
  blurb: ['A tractor is an engine on wheels built to pull and to power other tools. On its own it does no farm work: the implement behind it (plough, harrow, planter, trailer) does.', 'The engine’s power reaches the job two ways: through the big rear wheels to pull, and through the PTO shaft at the back to drive a machine.'],
  facts: [
    { icon: '🐎', label: 'Power', value: '35–100 hp' },
    { icon: '⛽', label: 'Fuel', value: 'Diesel, 4–8 L/h' },
    { icon: '🌾', label: 'Ploughs', value: '~0.4 ha an hour' },
    { icon: '💰', label: 'Hire', value: 'KSh 2,500–3,500/acre' },
  ],
  views: [
    {
      id: 'front',
      label: 'Engine and driver',
      caption: 'The engine at the front, the driver over the big driving wheels.',
      model: { build: tractor },
      yaw: 0.75,
      pitch: 0.26,
      zoom: 0.95,
      markers: [
        { id: 'engine', title: 'Engine under the bonnet', sub: 'Diesel', at: [0.39, 1.2, 0.85], detail: 'A diesel engine, from about 35 hp on a compact tractor to 100 hp on a large one. Check the oil and water every morning before starting.' },
        { id: 'radiator', title: 'Grille and radiator', sub: 'Keeps the engine cool', at: [0.15, 1.1, 1.6], detail: 'Air through the grille cools the radiator. Brush out chaff and dust daily during harvest: a blocked grille is the commonest cause of overheating.' },
        { id: 'lights', title: 'Headlights', sub: 'See and be seen', at: [0.27, 1.34, 1.645], detail: 'For early starts and moving on the road at dusk. On the road a tractor is slow; lights and a reflector triangle keep other drivers from hitting it.' },
        { id: 'exhaust', title: 'Exhaust', sub: 'Engine smoke out, up high', at: [0.28, 1.95, 1.1], detail: 'Thick black smoke means a dirty air filter, too much load, or a fuel problem. A tractor that smokes wastes diesel.' },
        { id: 'air', title: 'Air cleaner', sub: 'Dust out of the engine', at: [-0.21, 1.72, 0.98], detail: 'Field dust destroys an engine fast. Knock the filter clean and empty the pre-cleaner bowl every day in dry weather.' },
        { id: 'fuel', title: 'Fuel cap', sub: 'Diesel only, clean', at: [0.15, 1.545, 0.37], detail: 'Fill through a funnel with a filter. Water or dirt in diesel blocks the injectors, the most costly repair on a tractor.' },
        { id: 'front-wheels', title: 'Front wheels', sub: 'Steer', at: [0.86, 0.45, 1.35], detail: 'Smaller wheels that turn to steer. On a four-wheel-drive tractor they also pull, which helps on wet clay and slopes.' },
        { id: 'rear-wheels', title: 'Rear wheels', sub: 'Pull the load', at: [1.07, 0.78, -0.55], detail: 'Big tyres with deep lugs grip the soil. Pump them to the pressure on the side of the tyre: too hard slips, too soft wears out.' },
        { id: 'seat', title: 'Seat and controls', sub: 'One rider only', at: [0, 1.56, -0.6], detail: 'The driver sits over the rear axle. Never carry a passenger on the mudguard or drawbar: falling under the wheels is the commonest tractor death.' },
        { id: 'steering', title: 'Steering wheel', sub: 'Turns the front wheels', at: [0.15, 1.85, -0.1], detail: 'Turn at the end of each row in the headland. Slow down before a turn, especially with a heavy implement on the back.' },
        { id: 'rops', title: 'Roll bar (ROPS)', sub: 'Saves the driver if it tips', at: [0.62, 2.2, -0.95], detail: 'If the tractor rolls over, the bar keeps a space for the driver. It only works with the seat belt on. Never drive across a steep slope.' },
      ],
    },
    {
      id: 'back',
      label: 'Hitch and PTO',
      caption: 'Where the implements join: the three-point hitch, the PTO and the drawbar.',
      model: { build: tractor },
      yaw: 2.55,
      pitch: 0.32,
      zoom: 0.9,
      targetY: 0.4,
      markers: [
        { id: 'lower-links', title: 'Lower links', sub: 'Two arms that lift the implement', at: [0.39, 0.53, -1.42], detail: 'The two lower arms of the three-point hitch hold the implement’s lower pins. The hydraulics raise them to carry the plough out of the ground at the end of a row.' },
        { id: 'top-link', title: 'Top link', sub: 'Sets the angle', at: [0, 1.15, -1.25], detail: 'The third point. Turning it longer or shorter tilts the implement forward or back, so a plough cuts at an even depth.' },
        { id: 'lift-arms', title: 'Lift arms', sub: 'Worked by the hydraulics', at: [0.33, 1.05, -1.1], detail: 'They pull up the lower links with oil pressure. The lever by the seat raises and lowers them.' },
        { id: 'pto', title: 'PTO shaft', sub: 'Power take-off', at: [0, 0.72, -1.13], detail: 'A spinning shaft that drives machines like a mower, a sprayer pump or a thresher. Keep its guard on and never step over a turning shaft: it catches clothes in a second.' },
        { id: 'drawbar', title: 'Drawbar', sub: 'Pulls trailers', at: [0, 0.45, -1.4], detail: 'A trailer hooks here with a pin. Pulling from the drawbar, low down, is safe; never tie a load to the top link or the axle, the tractor can flip backwards.' },
      ],
    },
  ],
  cards: [
    { id: 'daily', icon: '✅', title: 'Daily checks before starting', body: 'A five-minute walk round saves the costly breakdowns.', steps: [
      { label: 'Fluids', detail: 'Engine oil, radiator water, diesel, hydraulic oil.' },
      { label: 'Air', detail: 'Clean the air filter and grille.' },
      { label: 'Tyres', detail: 'Pressure and cuts.' },
      { label: 'Grease', detail: 'Grease nipples on the front axle and hitch.' },
    ] },
    { id: 'size', icon: '🐎', title: 'Which size', body: 'A walking tractor (15 hp) suits terraces and vegetables; a compact (35 hp) light work; a standard (60 hp) most jobs on a small farm; a large (100 hp) big fields, but it packs the soil and burns the most diesel.', chips: ['Walking', 'Compact', 'Standard', 'Large'] },
    { id: 'safe', icon: '⚠️', title: 'Safety', body: 'One rider, seat belt on with the roll bar up, PTO guard on, and the engine off before you touch the implement.' },
  ],
  lesson: [
    { heading: 'Hire or buy?', paragraphs: ['Most small farmers hire a tractor by the acre. Buying makes sense only with enough land (yours and your neighbours’) to keep it busy for many days a season.'] },
    { heading: 'Soil compaction', paragraphs: ['A heavy tractor on wet soil presses it hard, and roots cannot get through. Keep off wet fields and use the same wheel tracks each pass.'] },
    { heading: 'Power to the job', paragraphs: ['Pulling power comes through the wheels; driving power through the PTO; lifting power through the hydraulics. Every implement uses one or more of the three.'], points: ['Wheels: plough, harrow, trailer', 'PTO: mower, thresher, pump', 'Hydraulics: lifts the implement and tips trailers'] },
  ],
  quiz: [
    { prompt: 'What does the PTO shaft do?', options: ['Steers the tractor', 'Drives a machine behind the tractor', 'Holds diesel', 'Cools the engine'], answer: 1, explanation: 'The power take-off spins to drive machines like mowers, pumps and threshers.' },
    { prompt: 'Which part sets the angle of a plough?', options: ['The top link', 'The exhaust', 'The front wheels', 'The fuel cap'], answer: 0, explanation: 'Lengthening or shortening the top link tilts the implement so it cuts evenly.' },
    { prompt: 'Where can a passenger ride?', options: ['On the mudguard', 'On the drawbar', 'Nowhere: one rider only', 'On the bonnet'], answer: 2, explanation: 'Passengers fall under the wheels. A tractor carries the driver only.' },
    { prompt: 'Thick black smoke from the exhaust usually means…', options: ['All is well', 'A dirty air filter or too much load', 'It needs water', 'The tyres are flat'], answer: 1, explanation: 'Black smoke is unburnt fuel: often a choked air filter or an overloaded engine.' },
  ],
};

/* ---------------- disc plough ---------------- */

const beam = (t: number): V3 => [-0.15 + 0.7 * t, 0.95, 0.75 - 1.75 * t];
const DISC_T = [0.2, 0.5, 0.8];
const DISC_TILT = 0.7;
const discAt = (t: number): V3 => {
  const b = beam(t);
  return [b[0] - 0.15, 0.36, b[2]];
};

function discPlough() {
  const k = new Kit();
  const blue = mat('#2f6fb3', 0.3, 0.45);
  k.rod(blue, [-0.48, 0.45, 0.85], [0.38, 0.45, 0.85], 0.045);
  for (const x of [-0.53, 0.43]) k.cyl(K.steel, [x, 0.45, 0.85], 0.025, 0.14, [0, 0, Math.PI / 2]);
  k.rod(blue, [-0.4, 0.45, 0.85], [-0.15, 1.25, 0.8], 0.04);
  k.rod(blue, [0.3, 0.45, 0.85], [-0.15, 1.25, 0.8], 0.04);
  k.cyl(K.steel, [-0.15, 1.27, 0.8], 0.022, 0.16, [0, 0, Math.PI / 2]);
  k.rod(blue, [-0.15, 0.95, 0.78], [0.55, 0.95, -1.0], 0.065);
  k.rod(blue, [-0.15, 1.25, 0.8], [0.2, 0.95, -0.1], 0.035);
  for (const t of DISC_T) {
    const b = beam(t);
    const c = discAt(t);
    k.rod(blue, b, [c[0] + 0.06, c[1] + 0.12, c[2]], 0.04);
    k.disc(mat('#c4ccd3', 0.85, 0.3), c, 0.33, DISC_TILT);
    k.box(K.steelDark, [c[0] - 0.1, c[1] + 0.2, c[2] + 0.08], [0.03, 0.18, 0.1], [0, DISC_TILT, 0.3]);
  }
  k.rod(blue, beam(1), [0.6, 0.3, -1.15], 0.04);
  k.wheel([0.6, 0.3, -1.15], 0.3, 0.1, K.steelDark);
  return k.g;
}

const PLOUGH: Subject = {
  id: 'disc-plough',
  shelf: 'machines',
  name: 'Disc plough',
  sub: 'Tractor implement · first tillage',
  kind: 'Tractor implement',
  icon: '⚙️',
  blurb: ['Big, round, dished steel discs that roll through the soil at an angle, cutting it and turning it over. It is the first, deepest pass on hard or unploughed ground.', 'Discs ride over stones and roots that would break the share of a mouldboard plough, which is why they are so common in East Africa.'],
  facts: [
    { icon: '💿', label: 'Discs', value: '2–4' },
    { icon: '📏', label: 'Depth', value: '20–30 cm' },
    { icon: '🐎', label: 'Needs', value: '50 hp and up' },
    { icon: '🔗', label: 'Hitch', value: 'Three-point' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The plough',
      caption: 'Three angled discs on a beam, hung from the tractor’s three-point hitch.',
      model: { build: discPlough },
      yaw: -0.62,
      pitch: 0.32,
      zoom: 0.8,
      markers: [
        { id: 'disc', title: 'Disc', sub: 'Cuts and turns the soil', at: discAt(0.2), detail: 'A dished steel disc about 65 cm across. Set at an angle, it rolls, cuts a slice of soil and turns it over. Worn thin discs dig shallow: change them before the edge is sharp as paper.' },
        { id: 'standard', title: 'Standard', sub: 'Holds a disc', at: (() => { const b = beam(0.5); return [b[0] - 0.05, 0.7, b[2]] as V3; })(), detail: 'The strong arm from the beam down to each disc’s bearing. Check the bolts: a loose standard makes the disc wobble and plough unevenly.' },
        { id: 'scraper', title: 'Scraper', sub: 'Keeps the disc clean', at: (() => { const c = discAt(0.5); return [c[0] - 0.11, c[1] + 0.2, c[2] + 0.1] as V3; })(), detail: 'A steel blade beside each disc that scrapes off sticky soil so the disc keeps cutting. Most needed in wet clay.' },
        { id: 'beam', title: 'Beam', sub: 'The backbone', at: beam(0.35), detail: 'The long frame that holds the discs in a diagonal line, each one cutting beside the last furrow.' },
        { id: 'headstock', title: 'Headstock', sub: 'Joins to the tractor', at: [0.05, 0.85, 0.85], detail: 'The upright frame at the front. Its two lower pins go into the tractor’s lower links, the top pin into the top link.' },
        { id: 'pins', title: 'Hitch pins', sub: 'Lower link pins', at: [-0.53, 0.45, 0.87], detail: 'Lock each pin with its clip. A pin that falls out drops the plough in the field.' },
        { id: 'wheel', title: 'Furrow wheel', sub: 'Steadies the plough', at: [0.65, 0.3, -1.15], detail: 'Runs in the last furrow and takes the side push of the discs, so the plough runs straight and the tractor does not pull sideways.' },
      ],
    },
  ],
  cards: [
    { id: 'when', icon: '📅', title: 'When to plough', body: 'When the soil is moist but not sticky: a handful should crumble, not smear. Plough before the rains so weeds and old roots rot.', chips: ['Before the rains', 'Moist, not wet'] },
    { id: 'less', icon: '🌱', title: 'Plough less', body: 'Ploughing every season breaks up soil life and makes a hard layer (plough pan) below. Many farms now rip only the planting lines (minimum tillage) and keep a mulch on top.' },
  ],
  lesson: [
    { heading: 'Primary tillage', paragraphs: ['Ploughing is the first, deepest pass. A harrow then breaks the big clods into a seedbed. Together they bury weeds and loosen soil for roots.'] },
    { heading: 'Setting it right', paragraphs: ['Level the plough side to side with the lift-arm screw, then set the depth with the top link and furrow wheel. Every furrow should be the same depth and lie flat against the last.'] },
  ],
  quiz: [
    { prompt: 'Why is a disc plough good on stony ground?', options: ['It is lighter', 'The discs roll over stones and roots', 'It needs no tractor', 'It is cheaper'], answer: 1, explanation: 'A rolling disc rides over obstacles that would snap a fixed share.' },
    { prompt: 'What does the scraper do?', options: ['Sharpens the disc', 'Scrapes sticky soil off the disc', 'Holds the pins', 'Measures depth'], answer: 1, explanation: 'In wet clay soil sticks to the disc; the scraper clears it so it keeps cutting.' },
    { prompt: 'When is the right time to plough?', options: ['When the soil is soaking wet', 'When it is moist and crumbly', 'In the middle of the dry season when rock-hard', 'Any time'], answer: 1, explanation: 'Moist, crumbly soil ploughs well. Wet soil smears and compacts; dry soil breaks the plough.' },
  ],
};

/* ---------------- disc harrow ---------------- */

const GANG = [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72];
const frontDisc = (x: number): V3 => [x, 0.24, 0.38 + x * 0.2];
const rearDisc = (x: number): V3 => [x, 0.24, -0.38 - x * 0.2];

function discHarrow() {
  const k = new Kit();
  const frame = mat('#d9822b', 0.3, 0.45);
  const disc = mat('#c4ccd3', 0.85, 0.3);
  for (const z of [0.55, -0.55]) k.rod(frame, [-0.92, 0.62, z], [0.92, 0.62, z], 0.04);
  for (const x of [-0.92, 0.92]) k.rod(frame, [x, 0.62, 0.55], [x, 0.62, -0.55], 0.04);
  for (const x of GANG) {
    k.disc(disc, frontDisc(x), 0.22, Math.PI + 0.2);
    k.disc(disc, rearDisc(x), 0.22, -0.2);
  }
  k.rod(K.steelDark, frontDisc(-0.8), frontDisc(0.8), 0.02);
  k.rod(K.steelDark, rearDisc(-0.8), rearDisc(0.8), 0.02);
  for (const x of [-0.5, 0.5]) {
    for (const p of [frontDisc(x), rearDisc(x)]) {
      k.rod(frame, [p[0], 0.62, p[2] > 0 ? 0.55 : -0.55], [p[0], p[1] + 0.05, p[2]], 0.03);
      k.box(K.steelDark, [p[0], p[1], p[2]], [0.09, 0.1, 0.1]);
    }
  }
  k.rbox(frame, [0, 0.67, 0], [0.9, 0.05, 0.7], 0.02);
  for (const x of [-0.25, 0.05, 0.3]) k.box(mat('#a7a29a', 0, 0.9), [x, 0.76, 0.05], [0.22, 0.14, 0.32]);
  k.rod(frame, [-0.92, 0.62, 0.55], [0, 0.55, 1.45], 0.04);
  k.rod(frame, [0.92, 0.62, 0.55], [0, 0.55, 1.45], 0.04);
  k.torus(K.steelDark, [0, 0.55, 1.52], 0.07, 0.018, [Math.PI / 2, 0, 0]);
  return k.g;
}

const HARROW: Subject = {
  id: 'disc-harrow',
  shelf: 'machines',
  name: 'Disc harrow',
  sub: 'Tractor implement · seedbed',
  kind: 'Tractor implement',
  icon: '⚙️',
  blurb: ['Two rows (gangs) of smaller discs on shafts, set at opposite angles. Pulled after the plough, they chop the big clods and level the field into a seedbed.', 'The front gang throws soil out, the back gang throws it back in, so the field stays level.'],
  facts: [
    { icon: '💿', label: 'Discs', value: '12–24 small' },
    { icon: '📏', label: 'Depth', value: '8–15 cm' },
    { icon: '🔁', label: 'Passes', value: '1–2 after ploughing' },
    { icon: '🐎', label: 'Needs', value: '35 hp and up' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The harrow',
      caption: 'Two gangs of discs at opposite angles under a frame, pulled by a hitch ring.',
      model: { build: discHarrow },
      yaw: 0.8,
      pitch: 0.48,
      zoom: 0.9,
      markers: [
        { id: 'front-gang', title: 'Front gang', sub: 'Throws soil outwards', at: frontDisc(0.48), detail: 'A row of discs on one shaft, angled so they cut and throw the soil to the side. The bigger the angle, the deeper and more aggressive the cut.' },
        { id: 'rear-gang', title: 'Rear gang', sub: 'Throws it back', at: rearDisc(0.24), detail: 'Angled the other way, it throws the soil back into the middle and breaks what the front gang missed, leaving the field level.' },
        { id: 'bearing', title: 'Gang bearing', sub: 'Grease it', at: [0.5, 0.24, 0.53], detail: 'Each gang turns on bearings. Grease them every day of work; a seized bearing drags the discs and wears them flat on one side.' },
        { id: 'frame', title: 'Frame', sub: 'Holds the gangs', at: [0.92, 0.62, 0.1], detail: 'A strong steel frame. Its bolts shake loose in work: check and tighten them every morning.' },
        { id: 'weights', title: 'Weight tray', sub: 'Pushes the discs in', at: [0.3, 0.84, 0.05], detail: 'Blocks or stones on the tray press the discs deeper into hard ground. Take them off on soft soil, where they only waste fuel.' },
        { id: 'hitch', title: 'Hitch ring', sub: 'Joins the drawbar', at: [0, 0.55, 1.52], detail: 'This harrow is pulled from the tractor’s drawbar, not carried on the three-point hitch. Use a pin with a safety clip.' },
      ],
    },
  ],
  cards: [
    { id: 'how', icon: '🧭', title: 'How to harrow', body: 'Harrow across the plough furrows, not along them, at a steady speed. Stop when clods are fist-size or smaller: over-harrowing makes dust that crusts in the first rain.' },
  ],
  lesson: [
    { heading: 'Secondary tillage', paragraphs: ['After ploughing, the harrow finishes the seedbed: smaller clods, a level surface, and young weeds cut down just before planting.'] },
  ],
  quiz: [
    { prompt: 'Why are the two gangs set at opposite angles?', options: ['To look balanced', 'One throws soil out, the other throws it back, keeping the field level', 'To go faster', 'To save discs'], answer: 1, explanation: 'Opposite angles cancel out, so the field stays level and the harrow pulls straight.' },
    { prompt: 'What is the weight tray for?', options: ['Carrying seed', 'Pressing the discs deeper into hard soil', 'Sitting on', 'Storing tools'], answer: 1, explanation: 'Extra weight pushes the discs in on hard ground. Remove it on soft soil.' },
    { prompt: 'When should you stop harrowing?', options: ['When the soil is dust', 'When clods are fist-size or smaller', 'After ten passes', 'Never'], answer: 1, explanation: 'Too fine a seedbed crusts in the first rain and seedlings cannot push through.' },
  ],
};

/* ---------------- trailer ---------------- */

function trailer() {
  const k = new Kit();
  const g = mat('#2f8f4e', 0.25, 0.45);
  k.rbox(g, [0, 0.75, 0], [1.6, 0.08, 2.4], 0.02);
  for (const s of [-1, 1]) k.box(g, [s * 0.8, 0.99, 0], [0.04, 0.4, 2.4]);
  k.box(g, [0, 0.99, 1.2], [1.64, 0.4, 0.04]);
  k.box(mat('#27784a', 0.25, 0.45), [0, 0.99, -1.2], [1.64, 0.4, 0.04]);
  for (const x of [-0.6, 0, 0.6]) k.cyl(K.steelDark, [x, 0.79, -1.22], 0.025, 0.14, [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) {
    k.wheel([s * 0.95, 0.42, -0.15], 0.42, 0.22, K.steelDark);
    guard(k, K.black, [s * 0.95, 0.44, -0.15], 0.5, 0.28);
    k.box(K.steelDark, [s * 0.55, 0.63, -0.15], [0.07, 0.06, 0.9]);
    k.box(K.red, [s * 0.7, 0.82, -1.235], [0.14, 0.06, 0.02]);
  }
  k.rod(K.steelDark, [-0.95, 0.42, -0.15], [0.95, 0.42, -0.15], 0.04);
  for (const s of [-1, 1]) k.rod(g, [s * 0.5, 0.68, 1.15], [0, 0.6, 2.2], 0.045);
  k.torus(K.steelDark, [0, 0.6, 2.27], 0.07, 0.02, [Math.PI / 2, 0, 0]);
  k.rod(K.steelDark, [0.15, 0.64, 1.8], [0.15, 0.04, 1.8], 0.03);
  k.box(K.steelDark, [0.15, 0.02, 1.8], [0.14, 0.03, 0.14]);
  k.cyl(K.black, [0.15, 0.72, 1.8], 0.02, 0.12, [0, 0, Math.PI / 2]);
  return k.g;
}

const TRAILER: Subject = {
  id: 'trailer',
  shelf: 'machines',
  name: 'Trailer',
  sub: 'Tractor implement · carting',
  kind: 'Tractor implement',
  icon: '🛻',
  blurb: ['A flat steel bed on two wheels, pulled from the tractor’s drawbar. It carries the harvest to the store, manure to the field and inputs from town.', 'Drop sides and a tailgate open for loading; a jack holds it level when unhitched.'],
  facts: [
    { icon: '⚖️', label: 'Load', value: '2–5 tonnes' },
    { icon: '🛞', label: 'Axles', value: '1 or 2' },
    { icon: '🔗', label: 'Hitch', value: 'Drawbar pin' },
    { icon: '💰', label: 'Hire', value: 'By the trip' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The trailer',
      caption: 'A bed with drop sides on one axle, and a drawbar to the tractor.',
      model: { build: trailer },
      yaw: 0.85,
      pitch: 0.4,
      zoom: 0.9,
      markers: [
        { id: 'bed', title: 'Bed', sub: 'Steel floor', at: [0.1, 0.8, 0.2], detail: 'Spread the load evenly with a little more in front of the axle, so the drawbar presses down on the tractor. Too much at the back lifts the tractor’s front wheels.' },
        { id: 'sides', title: 'Drop sides', sub: 'Open for loading', at: [0.82, 1.0, 0.6], detail: 'Hinged sides drop down for loading sacks from the side. Lock every catch before moving.' },
        { id: 'tailgate', title: 'Tailgate and lights', sub: 'Shows the back', at: [0.7, 0.85, -1.25], detail: 'The back opens to unload. The red lights and reflectors tell drivers behind that a slow load is ahead.' },
        { id: 'wheels', title: 'Wheels and axle', sub: 'Carry the weight', at: [1.07, 0.42, -0.15], detail: 'Check the tyre pressure and the wheel nuts before a heavy trip. An overloaded trailer bursts tyres and bends the axle.' },
        { id: 'springs', title: 'Leaf springs', sub: 'Soften the bumps', at: [0.55, 0.6, 0.15], detail: 'Steel springs between the axle and bed absorb the jolts of a rough farm track, so eggs and tomatoes arrive whole.' },
        { id: 'drawbar', title: 'Drawbar', sub: 'A-frame to the tractor', at: [0.15, 0.66, 1.7], detail: 'The triangle frame that pulls the trailer. Its ring goes over the tractor’s drawbar pin.' },
        { id: 'ring', title: 'Hitch ring', sub: 'Pin and clip', at: [0, 0.6, 2.34], detail: 'Always use the pin’s safety clip and a chain as a back-up: a trailer that comes loose on a slope runs away.' },
        { id: 'jack', title: 'Jack stand', sub: 'Holds it level', at: [0.17, 0.35, 1.8], detail: 'Wind it down before unhitching and up before driving. Unhitch only on level ground with the wheels chocked.' },
      ],
    },
  ],
  cards: [
    { id: 'load', icon: '📦', title: 'Loading right', body: 'A little more weight in front of the axle, the load tied down, and never above the sides on a slope. Drive slowly downhill in a low gear.' },
  ],
  lesson: [
    { heading: 'Moving the harvest', paragraphs: ['A trailer moves in one trip what a wheelbarrow does in fifty. Grain sacks, though, must stay dry: cover them with a tarpaulin against rain and dust.'] },
  ],
  quiz: [
    { prompt: 'Where should most of the load sit?', options: ['Far behind the axle', 'A little in front of the axle', 'On the drawbar', 'On the tailgate'], answer: 1, explanation: 'A little in front keeps a light downward push on the tractor’s hitch. Too far back lifts the tractor’s front.' },
    { prompt: 'What keeps the trailer level when it is unhitched?', options: ['The leaf springs', 'The jack stand', 'The tailgate', 'The lights'], answer: 1, explanation: 'Wind the jack down before unhitching, on level ground with the wheels chocked.' },
  ],
};

export const MACHINES_SHELF: Shelf = {
  id: 'machines',
  label: 'Machines',
  icon: '🚜',
  lead: 'The tractor and the implements it pulls: what every part does, and how to use them safely.',
  subjects: [TRACTOR, PLOUGH, HARROW, TRAILER],
};
