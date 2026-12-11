import * as THREE from 'three';
import { K, Kit, mat } from './kit';
import type { Shelf, Subject } from './types';

/* Water, storage and power: the tank, a drip kit, a solar panel and a grain silo, built in 3D in metres. */

/* ---------------- water tank ---------------- */

function waterTank() {
  const k = new Kit();
  k.cyl(mat('#b9b3a8', 0, 0.95), [0, 0.1, 0], 0.82, 0.2, undefined, 0.8, 40);
  const tank = mat('#2c3e66', 0.05, 0.55);
  const prof: [number, number][] = [[0, 0.2]];
  for (let i = 0; i <= 12; i++) prof.push([0.68 + (i % 2 ? 0.02 : 0), 0.22 + i * 0.115]);
  prof.push([0.6, 1.72], [0.2, 1.8], [0, 1.8]);
  k.lathe(tank, [0, 0, 0], prof, undefined, 40);
  k.cyl(mat('#1f2d4d', 0.05, 0.5), [0, 1.83, 0], 0.2, 0.07, undefined, 0.2, 28);
  // the inlet from the gutter, with a mesh basket
  k.tube(K.white, [[-0.9, 2.25, 0.1], [-0.5, 2.1, 0.1], [-0.22, 1.95, 0.1], [-0.12, 1.86, 0.1]], 0.045);
  k.cyl(mat('#d0d4d8', 0.6, 0.4), [-0.12, 1.84, 0.1], 0.08, 0.05);
  // first-flush pipe down the side
  k.rod(K.white, [-0.9, 2.25, 0.1], [-0.9, 0.5, 0.1], 0.04);
  k.cyl(K.white, [-0.9, 0.45, 0.1], 0.055, 0.1);
  // overflow near the top, the outlet tap near the bottom
  k.tube(K.white, [[0.66, 1.55, 0.2], [0.82, 1.55, 0.23], [0.9, 1.2, 0.25], [0.9, 0.3, 0.25]], 0.035);
  k.rod(K.steelDark, [0.15, 0.4, 0.66], [0.2, 0.4, 0.86], 0.025);
  k.box(mat('#b8862f', 0.7, 0.35), [0.2, 0.4, 0.88], [0.06, 0.08, 0.06]);
  k.rod(mat('#b8862f', 0.7, 0.35), [0.2, 0.44, 0.88], [0.2, 0.5, 0.88], 0.008);
  k.cyl(mat('#b8862f', 0.7, 0.35), [0.2, 0.33, 0.9], 0.015, 0.06);
  return k.g;
}

const TANK: Subject = {
  id: 'water-tank',
  shelf: 'water',
  name: 'Water tank',
  sub: 'Water store · rainwater harvesting',
  kind: 'Water store',
  icon: '🛢️',
  blurb: ['A plastic tank that stores rain from the roof. A 100 m² roof catches about 1,000 litres in a 10 mm shower, enough to water a kitchen garden for days.', 'With drip lines it carries crops through dry spells between rains.'],
  facts: [
    { icon: '💧', label: 'Size', value: '1,000–10,000 L' },
    { icon: '🏠', label: 'Catch', value: '1 L per m² per mm' },
    { icon: '⏳', label: 'Lasts', value: '15–20 years' },
    { icon: '💰', label: 'Cost', value: '~KSh 20,000 for 5,000 L' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The tank',
      caption: 'Gutter in at the top, a first flush to throw away the dirty first rain, a tap at the bottom.',
      model: { build: waterTank },
      yaw: 0.45,
      pitch: 0.25,
      zoom: 0.95,
      markers: [
        { id: 'base', title: 'Base', sub: 'Level and strong', at: [0.45, 0.12, 0.66], detail: 'Full, a 5,000 litre tank weighs 5 tonnes. Stand it on a level concrete or compacted base, or it cracks. Raising it higher gives more pressure at the tap and for drip lines.' },
        { id: 'wall', title: 'Tank wall', sub: 'Dark, keeps light out', at: [0.1, 0.95, 0.69], detail: 'A dark, thick wall stops sunlight reaching the water, so green algae cannot grow inside.' },
        { id: 'inlet', title: 'Inlet and filter', sub: 'Gutter water in', at: [-0.4, 2.08, 0.15], detail: 'Rain comes off the roof down the gutter. A mesh basket at the inlet catches leaves and keeps out mosquitoes and rats.' },
        { id: 'first-flush', title: 'First flush', sub: 'Throws away the dirty first rain', at: [-0.9, 0.9, 0.14], detail: 'The first rain washes dust, bird droppings and leaves off the roof. This pipe fills with that dirty water first; once full, clean water flows to the tank. Empty it after each rain.' },
        { id: 'lid', title: 'Lid', sub: 'Shut tight', at: [0.05, 1.87, 0.12], detail: 'Keep it closed: an open tank breeds mosquitoes and children can fall in. Open it once a year to clean the tank.' },
        { id: 'overflow', title: 'Overflow', sub: 'Where extra water goes', at: [0.9, 0.9, 0.29], detail: 'When the tank is full, the overflow takes the water away. Lead it to a garden bed or a soak pit, not against the tank’s base.' },
        { id: 'tap', title: 'Outlet tap', sub: 'A little above the bottom', at: [0.2, 0.42, 0.92], detail: 'It sits a little above the floor so the dirt that settles stays behind. Connect a drip line here, or fill watering cans.' },
      ],
    },
  ],
  cards: [
    { id: 'size', icon: '🧮', title: 'How big a tank', body: 'Roof area in m² × rain in mm = litres caught. A 60 m² roof in a 500 mm year collects about 30,000 litres, more than one tank holds, so it refills through the season.' },
    { id: 'clean', icon: '🧽', title: 'Keeping it clean', body: 'Clean the gutters before the rains, empty the first flush after each storm and scrub the tank once a year.' },
  ],
  lesson: [
    { heading: 'Why harvest rain', paragraphs: ['Rain falls in a few heavy months, crops need water every week. A tank moves water from the wet weeks to the dry ones.'] },
    { heading: 'Safe to drink?', paragraphs: ['Roof water with a first flush and a clean tank is good for animals and crops. For people, boil it or treat it first.'] },
  ],
  quiz: [
    { prompt: 'What does the first flush do?', options: ['Fills the tank faster', 'Throws away the dirty first rain off the roof', 'Cools the water', 'Stops overflow'], answer: 1, explanation: 'The first rain carries dust and droppings; the first flush catches it so clean water goes into the tank.' },
    { prompt: 'Why is the tap a little above the bottom?', options: ['It is easier to reach', 'So settled dirt stays behind', 'To save water', 'No reason'], answer: 1, explanation: 'Silt settles on the floor; a raised outlet draws clean water above it.' },
    { prompt: 'A 100 m² roof in a 10 mm shower catches about…', options: ['10 litres', '100 litres', '1,000 litres', '10,000 litres'], answer: 2, explanation: 'One litre per square metre per millimetre: 100 × 10 = 1,000 litres.' },
  ],
};

/* ---------------- drip kit ---------------- */

const LATERALS = [-0.45, 0, 0.45];
const EMIT = [0.32, 0.02, -0.28];

function dripKit() {
  const k = new Kit();
  k.box(mat('#6e4a2c', 0, 1), [0, 0.04, -0.05], [1.5, 0.08, 1.1]);
  k.rod(K.black, [-0.95, 0.12, 0.45], [0.65, 0.12, 0.45], 0.028);
  k.rod(K.black, [-1.4, 0.12, 0.45], [-1.15, 0.12, 0.45], 0.028);
  k.cyl(K.blue, [-1.05, 0.2, 0.45], 0.07, 0.24);
  k.cyl(mat('#1f5d97', 0.1, 0.5), [-1.05, 0.34, 0.45], 0.075, 0.04);
  k.cyl(K.steelDark, [-1.25, 0.12, 0.45], 0.04, 0.08, [0, 0, Math.PI / 2]);
  k.box(K.red, [-1.25, 0.2, 0.45], [0.03, 0.08, 0.12]);
  for (const x of LATERALS) {
    k.rod(K.black, [x, 0.1, 0.45], [x, 0.1, -0.55], 0.012);
    k.box(K.black, [x, 0.1, -0.57], [0.03, 0.03, 0.04]);
    for (const z of EMIT) {
      k.box(mat('#3a3a3a', 0, 0.6), [x, 0.1, z], [0.03, 0.03, 0.05]);
      k.cyl(mat('#3d2716', 0, 1), [x, 0.081, z], 0.08, 0.002, undefined, 0.08, 20);
      // a seedling beside each dripper
      k.cone(K.green, [x + 0.08, 0.16, z], 0.04, 0.14, undefined, 8);
    }
  }
  return k.g;
}

const DRIP: Subject = {
  id: 'drip-kit',
  shelf: 'water',
  name: 'Drip kit',
  sub: 'Watering · drip irrigation',
  kind: 'Watering',
  icon: '💧',
  blurb: ['Thin pipes with a small dripper beside each plant. Water from a raised tank drips slowly into the root zone, so almost none is lost to the air or the weeds.', 'Drip uses about half the water of a watering can or hose, and the leaves stay dry, which means less disease.'],
  facts: [
    { icon: '💧', label: 'Saves', value: '30–60% water' },
    { icon: '📏', label: 'Dripper gap', value: '20–30 cm' },
    { icon: '⏱️', label: 'Flow', value: '1–4 L an hour each' },
    { icon: '🛢️', label: 'Tank height', value: '1 m or more' },
  ],
  views: [
    {
      id: 'whole',
      label: 'A drip bed',
      caption: 'Filter and valve, the main line across the top, drip lines down the rows.',
      model: { build: dripKit },
      yaw: 0.55,
      pitch: 0.65,
      zoom: 0.85,
      markers: [
        { id: 'filter', title: 'Filter', sub: 'Stops the drippers blocking', at: [-1.0, 0.25, 0.52], detail: 'The tiny drippers block with one grain of sand. Open and rinse the filter screen every week; it is the most important part of the kit.' },
        { id: 'valve', title: 'Valve', sub: 'On and off', at: [-1.25, 0.22, 0.51], detail: 'Opens the water to the bed. Water in the early morning; one or two hours is often enough for a vegetable bed.' },
        { id: 'main', title: 'Main line', sub: 'Feeds the drip lines', at: [0.3, 0.12, 0.47], detail: 'A thicker pipe from the tank that carries water to every drip line. Bury it or shade it to keep it out of the sun.' },
        { id: 'lateral', title: 'Drip line', sub: 'One down each row', at: [0.45, 0.1, -0.1], detail: 'The thin pipe that runs beside the plants. Lay it on the surface under mulch so you can see when a dripper stops.' },
        { id: 'emitter', title: 'Dripper (emitter)', sub: 'Drips by the root', at: [0, 0.115, 0.02], detail: 'Lets out 1 to 4 litres an hour. Space them 20–30 cm apart for vegetables, so the wet patches join into a strip.' },
        { id: 'wet', title: 'Wet spot', sub: 'Where the roots drink', at: [-0.45, 0.085, -0.33], detail: 'The water spreads in a bulb under the dripper. Plant beside it, not on top of the pipe.' },
        { id: 'end', title: 'End cap', sub: 'Flush it out', at: [0.45, 0.11, -0.58], detail: 'Open the end once a month and let the water run to flush out silt.' },
      ],
    },
  ],
  cards: [
    { id: 'setup', icon: '🔧', title: 'Setting it up', body: 'Raise the tank at least a metre, run the main line across the top of the bed, punch the drip lines into it, and cap the ends.', steps: [
      { label: 'Tank', detail: 'Up on a stand for pressure.' },
      { label: 'Filter and valve', detail: 'Right after the tank.' },
      { label: 'Lines', detail: 'One per row, drippers by the plants.' },
    ] },
  ],
  lesson: [
    { heading: 'Water to the root, not the air', paragraphs: ['A sprinkler wets the whole field, the leaves and the paths; much of it evaporates in the sun. Drip puts it only at the roots, slowly, so it soaks in deep.'] },
  ],
  quiz: [
    { prompt: 'Which part stops the drippers from blocking?', options: ['The end cap', 'The filter', 'The valve', 'The tank lid'], answer: 1, explanation: 'Sand and silt block drippers; the filter catches them. Rinse it weekly.' },
    { prompt: 'Why does drip save water?', options: ['It uses salty water', 'Water goes only to the roots, slowly', 'It only works at night', 'It doesn’t'], answer: 1, explanation: 'Less water is lost to the air, the paths and the weeds.' },
    { prompt: 'How do you clear silt from the drip lines?', options: ['Blow into them', 'Open the end caps and flush', 'Cut them', 'Add fertilizer'], answer: 1, explanation: 'Run water through with the end open once a month.' },
  ],
};

/* ---------------- solar panel ---------------- */

function cellsTexture() {
  const c = document.createElement('canvas');
  c.width = 360;
  c.height = 600;
  const g = c.getContext('2d')!;
  g.fillStyle = '#d8dee4';
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 10; j++) {
      g.fillStyle = (i + j) % 2 ? '#16294d' : '#1a2f57';
      g.fillRect(6 + i * 58.5, 6 + j * 58.8, 55, 55);
      g.strokeStyle = 'rgba(200,210,225,0.35)';
      g.lineWidth = 1;
      for (let b = 1; b < 4; b++) {
        g.beginPath();
        g.moveTo(6 + i * 58.5 + (b * 55) / 4, 6 + j * 58.8);
        g.lineTo(6 + i * 58.5 + (b * 55) / 4, 6 + j * 58.8 + 55);
        g.stroke();
      }
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const TILT = 0.26;
function solarPanel() {
  const k = new Kit();
  const alu = mat('#c9ced3', 0.8, 0.35);
  const panel = new THREE.Group();
  panel.position.set(0, 0.95, 0);
  panel.rotation.x = TILT;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.035, 1.7), alu);
  const cells = new THREE.Mesh(new THREE.PlaneGeometry(0.97, 1.67), new THREE.MeshStandardMaterial({ map: cellsTexture(), metalness: 0.3, roughness: 0.18 }));
  cells.rotation.x = -Math.PI / 2;
  cells.position.y = 0.0185;
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.12), K.black);
  box.position.set(0, -0.032, 0.5);
  panel.add(frame, cells, box);
  k.add(panel);
  // the rack: short legs at the front, tall at the back, so it faces the sun
  const yFront = 0.95 - Math.sin(TILT) * 0.75;
  const yBack = 0.95 + Math.sin(TILT) * 0.75;
  for (const x of [-0.42, 0.42]) {
    k.rod(alu, [x, 0, 0.72], [x, yFront - 0.03, 0.72], 0.02);
    k.rod(alu, [x, 0, -0.72], [x, yBack - 0.03, -0.72], 0.02);
    k.rod(alu, [x, yFront - 0.03, 0.75], [x, yBack - 0.03, -0.75], 0.018);
    k.rod(alu, [x, 0.05, 0.72], [x, yBack - 0.1, -0.72], 0.012);
    for (const z of [0.72, -0.72]) k.cyl(mat('#8f8a82', 0, 0.9), [x, 0.03, z], 0.06, 0.06);
  }
  k.tube(K.black, [[-0.05, yBack - 0.08, -0.42], [-0.12, 0.6, -0.6], [-0.2, 0.15, -0.75], [-0.5, 0.02, -0.9]], 0.012);
  k.tube(K.red, [[0.05, yBack - 0.08, -0.42], [0.1, 0.6, -0.6], [0.15, 0.15, -0.75], [-0.4, 0.02, -0.95]], 0.012);
  return k.g;
}

const panelAt = (x: number, z: number, up = 0.02): [number, number, number] => [x, 0.95 + Math.sin(TILT) * -z * 1 + up, z * Math.cos(TILT)];

const SOLAR: Subject = {
  id: 'solar-panel',
  shelf: 'water',
  name: 'Solar panel',
  sub: 'Power · sunlight to electricity',
  kind: 'Power',
  icon: '☀️',
  blurb: ['A panel of silicon cells that turns sunlight into electricity. On a farm it pumps water, charges phones, lights the coop and cools milk, with no diesel.', 'One 400 W panel in a sunny place gives about 1.6 kWh a day: enough to run a small pump for several hours.'],
  facts: [
    { icon: '⚡', label: 'Power', value: '300–450 W' },
    { icon: '🔋', label: 'A day', value: '~4× its kW in kWh' },
    { icon: '⏳', label: 'Lasts', value: '25 years' },
    { icon: '🧭', label: 'Faces', value: 'The equator, tilted ~15°' },
  ],
  views: [
    {
      id: 'whole',
      label: 'Panel on its rack',
      caption: 'Cells under glass in an aluminium frame, on a rack tilted to the sun.',
      model: { build: solarPanel },
      yaw: 0.6,
      pitch: 0.55,
      zoom: 0.95,
      markers: [
        { id: 'cells', title: 'Cells', sub: 'Make the electricity', at: panelAt(-0.15, 0.25), detail: 'Sixty silicon cells, each making about half a volt in sunlight. One shaded cell slows the whole row, so keep leaves, dust and shadows off.' },
        { id: 'glass', title: 'Glass front', sub: 'Wipe it clean', at: panelAt(0.25, -0.3), detail: 'Tough glass protects the cells. Dust can cut the output by a fifth: wipe it with water and a soft cloth in the early morning, never with soap or a brush.' },
        { id: 'frame', title: 'Frame', sub: 'Aluminium edge', at: [0.5, 0.85, 0.5], detail: 'Holds the glass and bolts to the rack. Bolt it at the frame’s marked holes, never by drilling the panel.' },
        { id: 'tilt', title: 'Tilt angle', sub: 'About 10–15°', at: [0.43, 0.6, 0.0], detail: 'Near the equator panels lie almost flat but tilted at least 10° so rain washes the dust off. They face the equator: north in southern countries, south in northern ones.' },
        { id: 'box', title: 'Junction box', sub: 'Underneath', at: [0, 0.78, 0.55], detail: 'On the back, where the cells join the cables. It has diodes that keep a shaded panel from dragging down the others.' },
        { id: 'cables', title: 'Cables', sub: 'Red +, black −', at: [0.1, 0.55, -0.6], detail: 'Sun-proof cables with click-together plugs run to the charge controller. Never unplug them in full sun under load: it sparks.' },
        { id: 'feet', title: 'Rack feet', sub: 'Tied down', at: [0.42, 0.04, 0.78], detail: 'A panel is a sail in the wind. Concrete feet or ground screws hold the rack down.' },
      ],
    },
  ],
  cards: [
    { id: 'system', icon: '🔌', title: 'The whole system', body: 'Panels make power; a charge controller (MPPT) fills the batteries; the batteries store it for the night; an inverter turns it into mains power for the pump or the cooler.', chips: ['Panels', 'MPPT', 'Battery', 'Inverter'] },
  ],
  lesson: [
    { heading: 'How much power', paragraphs: ['Multiply the panel’s watts by the hours of strong sun (about 4–5 near the equator): 400 W × 4 h = 1.6 kWh a day.'] },
    { heading: 'Why it pays on a farm', paragraphs: ['A solar pump has no fuel to buy. It runs hardest on the sunniest days, exactly when the crop needs water most.'] },
  ],
  quiz: [
    { prompt: 'How much does a 400 W panel give in a sunny day, roughly?', options: ['0.4 kWh', '1.6 kWh', '40 kWh', '400 kWh'], answer: 1, explanation: 'About 4 hours of strong sun: 0.4 kW × 4 h = 1.6 kWh.' },
    { prompt: 'Why tilt a panel near the equator at least 10°?', options: ['To look nice', 'So rain washes the dust off', 'To make it cooler', 'It must face down'], answer: 1, explanation: 'A flat panel collects dust and water; a small tilt keeps it clean.' },
    { prompt: 'How should you clean the glass?', options: ['Soap and a hard brush at noon', 'Water and a soft cloth in the early morning', 'Sand it', 'Never'], answer: 1, explanation: 'Cold water on hot glass can crack it, and brushes scratch it. Soft cloth, early morning.' },
  ],
};

/* ---------------- metal silo ---------------- */

function silo() {
  const k = new Kit();
  const galv = mat('#b9c0c6', 0.8, 0.38);
  for (const x of [-0.3, 0, 0.3]) k.box(K.woodDark, [x, 0.05, 0], [0.12, 0.1, 1.05]);
  k.box(K.wood, [0, 0.13, 0], [1.05, 0.05, 1.05]);
  k.cyl(galv, [0, 0.76, 0], 0.48, 1.2, undefined, 0.48, 40);
  for (const y of [0.32, 0.72, 1.12]) k.torus(mat('#a2aab1', 0.8, 0.35), [0, y, 0], 0.485, 0.012, [Math.PI / 2, 0, 0]);
  k.cone(galv, [0, 1.48, 0], 0.5, 0.25, undefined, 40);
  k.cyl(mat('#9aa2a9', 0.8, 0.35), [0, 1.63, 0], 0.12, 0.08);
  k.cyl(K.black, [0, 1.595, 0], 0.125, 0.012);
  k.box(galv, [0, 0.3, 0.52], [0.16, 0.14, 0.12]);
  k.box(mat('#9aa2a9', 0.8, 0.35), [0, 0.39, 0.57], [0.18, 0.03, 0.03]);
  k.cyl(K.black, [0.06, 0.42, 0.57], 0.012, 0.05);
  return k.g;
}

const SILO: Subject = {
  id: 'metal-silo',
  shelf: 'water',
  name: 'Metal silo',
  sub: 'Grain storage · airtight',
  kind: 'Grain storage',
  icon: '🛢️',
  blurb: ['A sealed steel drum for dry grain. With no air getting in, weevils and grain borers die, rats cannot chew in, and maize keeps for a year or more.', 'It lets a farmer hold the harvest and sell months later, when prices are higher.'],
  facts: [
    { icon: '⚖️', label: 'Holds', value: '0.5–1.8 tonnes' },
    { icon: '🌽', label: 'Grain', value: 'Below 13% moisture' },
    { icon: '⏳', label: 'Lasts', value: '20+ years' },
    { icon: '💰', label: 'Cost', value: 'KSh 15,000–30,000' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The silo',
      caption: 'Filled from the top, emptied from a small gate at the bottom, sealed airtight.',
      model: { build: silo },
      yaw: 0.4,
      pitch: 0.3,
      zoom: 0.95,
      markers: [
        { id: 'inlet', title: 'Inlet lid', sub: 'Fill from the top', at: [0.06, 1.67, 0.08], detail: 'Pour dry grain in through the top, then seal the lid. Its rubber seal must be whole: an airtight silo is a pest-free silo.' },
        { id: 'roof', title: 'Cone roof', sub: 'Sheds rain', at: [0.2, 1.47, 0.32], detail: 'Even indoors, keep the silo under a roof and out of the sun: heat makes moisture move inside and the top layer goes mouldy.' },
        { id: 'body', title: 'Steel body', sub: 'Rat- and insect-proof', at: [0.25, 0.9, 0.42], detail: 'Galvanised steel sheet soldered at every seam, so no rat or insect gets in and no air leaks.' },
        { id: 'seams', title: 'Seams', sub: 'Soldered airtight', at: [-0.15, 0.72, 0.465], detail: 'Check them each season: a pinhole lets air in and the insects survive.' },
        { id: 'outlet', title: 'Outlet gate', sub: 'Take grain from the bottom', at: [0.02, 0.3, 0.585], detail: 'A small sliding door at the bottom. Open it, take what you need, close it at once.' },
        { id: 'base', title: 'Base', sub: 'Off the floor', at: [0.4, 0.14, 0.4], detail: 'Stand it on a pallet or blocks so it does not rust from a damp floor.' },
      ],
    },
  ],
  cards: [
    { id: 'dry', icon: '☀️', title: 'Dry the grain first', body: 'Grain must be below 13% moisture. Bite test: a dry maize grain cracks; a damp one squashes. Damp grain in a sealed silo goes mouldy, and mouldy maize can carry aflatoxin.', chips: ['Below 13%', 'Bite test'] },
    { id: 'seal', icon: '🕯️', title: 'Burning out the air', body: 'Some farmers light a candle on the grain before closing the lid: it uses up the last air, killing any insects faster.' },
  ],
  lesson: [
    { heading: 'Why airtight works', paragraphs: ['Insects need oxygen. In a sealed silo the insects and grain use up the oxygen within days and the pests die without chemicals.'] },
    { heading: 'Selling later', paragraphs: ['Maize is cheapest just after harvest, when everyone sells. Grain kept safe for three to six months often sells for half as much again.'] },
  ],
  quiz: [
    { prompt: 'What moisture must grain be below before it goes in?', options: ['30%', '20%', '13%', 'It does not matter'], answer: 2, explanation: 'Above about 13%, sealed grain heats and goes mouldy.' },
    { prompt: 'Why do weevils die in a sealed silo?', options: ['It is cold', 'They run out of oxygen', 'The steel poisons them', 'They do not'], answer: 1, explanation: 'With no air coming in, the oxygen is used up and the insects die.' },
    { prompt: 'Where should the silo stand?', options: ['In the sun', 'On a damp floor', 'Under a roof, on a pallet', 'In the field'], answer: 2, explanation: 'Shade stops moisture moving inside; a pallet keeps rust off the base.' },
  ],
};

export const WATER_SHELF: Shelf = {
  id: 'water',
  label: 'Water & power',
  icon: '💧',
  lead: 'Keeping water for the crop, power from the sun, and keeping the harvest safe.',
  subjects: [TANK, DRIP, SOLAR, SILO],
};
