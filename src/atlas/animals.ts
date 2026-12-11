import * as THREE from 'three';
import { cowHide } from '../world/models';
import { K, Kit, mat } from './kit';
import type { Shelf, Subject } from './types';

/* Animals: a dairy cow and a laying hen built in 3D, with the parts a farmer checks each day. The front is +z and the
   animal's left side is +x (the side the rumen is on). */

/* ---------------- dairy cow ---------------- */

const PINK = mat('#e9a3a0', 0, 0.6);
const DARK = mat('#26221f', 0, 0.7);

function cow() {
  const k = new Kit();
  const hide = new THREE.MeshStandardMaterial({ map: cowHide('friesian'), roughness: 0.85 });
  const white = mat('#f6f4ee', 0, 0.85);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.95, 8, 20), hide);
  body.rotation.x = Math.PI / 2;
  body.scale.set(0.88, 1, 1);
  body.position.set(0, 1.0, 0);
  k.add(body);
  k.sphere(white, [0, 1.17, 0.78], 0.2, [1, 1.05, 1.2]);
  k.sphere(white, [0, 0.95, 0.72], 0.14, [0.8, 1.2, 0.9]);
  k.rbox(DARK, [0, 1.17, 1.1], [0.3, 0.32, 0.46], 0.1, [0.55, 0, 0]);
  k.rbox(white, [0, 1.28, 1.02], [0.2, 0.12, 0.2], 0.05, [0.55, 0, 0]);
  k.rbox(PINK, [0, 1.0, 1.32], [0.26, 0.17, 0.14], 0.06);
  for (const s of [-1, 1]) {
    k.sphere(DARK, [s * 0.06, 1.02, 1.395], 0.018);
    k.sphere(K.black, [s * 0.15, 1.25, 1.16], 0.035);
    k.rbox(DARK, [s * 0.25, 1.32, 1.0], [0.17, 0.05, 0.09], 0.02, [0, 0, s * -0.25]);
    k.sphere(white, [s * 0.24, 1.34, -0.55], 0.06);
  }
  k.box(K.yellow, [0.31, 1.29, 1.0], [0.012, 0.07, 0.06]);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.5, 4, 10), sz > 0 ? white : hide);
      leg.position.set(sx * 0.2, 0.4, sz * 0.55);
      k.add(leg);
      k.cyl(DARK, [sx * 0.2, 0.045, sz * 0.55 + 0.02], 0.085, 0.09, undefined, 0.075);
    }
  k.sphere(PINK, [0, 0.64, -0.42], 0.2, [1, 0.75, 1.1]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(PINK, [sx * 0.075, 0.47, -0.42 + sz * 0.09], 0.022, 0.09, undefined, 0.018);
  k.tube(white, [[0, 1.28, -0.86], [0, 1.05, -0.93], [0, 0.7, -0.92], [0, 0.5, -0.9]], 0.025);
  k.cone(DARK, [0, 0.42, -0.9], 0.05, 0.16, [Math.PI, 0, 0]);
  return k.g;
}

const COW: Subject = {
  id: 'dairy-cow',
  shelf: 'animals',
  name: 'Dairy cow',
  sub: 'Friesian · zero-grazing',
  kind: 'Livestock',
  icon: '🐄',
  blurb: ['A Friesian dairy cow gives 15–25 litres of milk a day on a small farm when she is fed, watered and kept healthy. She is checked every day, nose to tail.', 'The daily check is quick: a wet nose, bright eyes, a full left side, a clean, soft udder and sound feet.'],
  facts: [
    { icon: '🥛', label: 'Milk', value: '15–25 L a day' },
    { icon: '💧', label: 'Drinks', value: '60–100 L a day' },
    { icon: '🌾', label: 'Eats', value: '~70 kg fresh fodder' },
    { icon: '🌡️', label: 'Healthy temp', value: '38.0–39.2 °C' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The daily check',
      caption: 'Walk round her slowly, front to back, every morning.',
      model: { build: cow },
      yaw: 0.95,
      pitch: 0.14,
      zoom: 0.92,
      markers: [
        { id: 'muzzle', title: 'Muzzle', sub: 'Should be cool and wet', at: [0.1, 1.02, 1.39], detail: 'A healthy cow licks her nose and it stays moist. A dry, hot nose and thick discharge are early signs of fever.' },
        { id: 'eyes', title: 'Eyes', sub: 'Bright and alert', at: [0.17, 1.25, 1.17], detail: 'Bright, clear eyes that follow you. Dull, sunken eyes mean she is ill or short of water; tears and redness can mean pinkeye.' },
        { id: 'ear', title: 'Ear and tag', sub: 'Her record number', at: [0.33, 1.3, 1.0], detail: 'The ear tag links her to her records: calving, AI, treatments and milk. Drooping ears are a sign of illness.' },
        { id: 'rumen', title: 'Rumen (left side)', sub: 'Her first stomach', at: [0.31, 1.0, 0.05], detail: 'The big stomach on her left, where grass ferments. After a feed the left side is full and you feel it churn about once a minute. A hollow left side means she is not eating; a tight, drum-like swelling is bloat, an emergency.' },
        { id: 'hooks', title: 'Hip bones', sub: 'Body condition', at: [0.26, 1.36, -0.55], detail: 'If the hip and pin bones stick out sharply, she is too thin for her milk; if you cannot feel them at all, she is too fat. Aim between.' },
        { id: 'udder', title: 'Udder', sub: 'Soft, even, no heat', at: [0.17, 0.66, -0.42], detail: 'Feel all four quarters after milking: they should be soft and even. A hot, hard or swollen quarter is mastitis; check the milk for clots with a strip cup.' },
        { id: 'teats', title: 'Teats', sub: 'Clean before milking', at: [0.1, 0.46, -0.33], detail: 'Wash and dry them, strip the first squirts, milk fully, then dip them in teat dip. Clean teats are the best defence against mastitis.' },
        { id: 'hooves', title: 'Hooves', sub: 'Sound feet', at: [0.25, 0.06, 0.58], detail: 'Watch her walk: a lame cow eats and milks less. A dry, clean floor and a trim twice a year keep hooves healthy.' },
        { id: 'tail', title: 'Tail', sub: 'Clean underneath', at: [0.03, 0.85, -0.94], detail: 'Dung stuck under the tail can mean diarrhoea. A raised, swinging tail and restlessness can be a sign she is on heat.' },
      ],
    },
  ],
  cards: [
    { id: 'feed', icon: '🌾', title: 'Feeding', body: 'Chopped Napier or other fodder all day, dairy meal at milking for each 2 litres above 7, a mineral lick, and clean water always.', chips: ['Napier', 'Dairy meal', 'Minerals', 'Water'] },
    { id: 'house', icon: '🏠', title: 'Housing', body: 'A zero-grazing unit with a dry concrete floor, a feed trough, a water trough and a soft, dry place to lie. Clean out the dung every day.' },
    { id: 'vet', icon: '💉', title: 'Health calendar', body: 'Vaccinate on the vet’s schedule (foot-and-mouth every 6 months), deworm every 3 months and spray or dip against ticks.' },
  ],
  lesson: [
    { heading: 'Why the left side', paragraphs: ['A cow has four stomach parts. The rumen, the biggest, fills most of her left side. Grass ferments there for a day before it moves on, which is why her left side tells you so much.'] },
    { heading: 'Milk comes from water', paragraphs: ['Milk is almost 90% water. A cow giving 20 litres needs about 80 litres to drink. Short of water, she drops milk the same day.'] },
    { heading: 'Spotting heat', paragraphs: ['A cow comes on heat every 21 days. Signs: restless, mounting others, standing to be mounted, clear mucus. AI 12 hours after she first stands.'] },
  ],
  quiz: [
    { prompt: 'Which side of the cow is the rumen on?', options: ['Right', 'Left', 'Front', 'Underneath only'], answer: 1, explanation: 'The rumen fills most of her left side; that is where you check she is eating.' },
    { prompt: 'One quarter of the udder is hot and hard. What is it?', options: ['Normal', 'Mastitis', 'Heat', 'Bloat'], answer: 1, explanation: 'A hot, hard quarter is mastitis. Check the milk with a strip cup and call the vet.' },
    { prompt: 'A healthy cow’s nose is…', options: ['Dry and hot', 'Cool and moist', 'Bleeding', 'Covered in mucus'], answer: 1, explanation: 'She licks it and it stays moist. Dry and hot can mean fever.' },
    { prompt: 'How much water does a cow giving 20 L of milk drink?', options: ['About 10 L', 'About 20 L', 'About 80 L', 'None'], answer: 2, explanation: 'Milk is mostly water: she needs about 4 litres to drink for each litre she gives.' },
  ],
};

/* ---------------- laying hen ---------------- */

function hen() {
  const k = new Kit();
  const brown = mat('#a85a28', 0, 0.85);
  const dark = mat('#6e3717', 0, 0.85);
  const red = mat('#d6302a', 0, 0.55);
  const yellow = mat('#e8b23a', 0, 0.6);
  k.sphere(brown, [0, 0.3, 0], 0.17, [0.85, 0.9, 1.15]);
  k.sphere(mat('#b86a32', 0, 0.85), [0, 0.37, 0.15], 0.085);
  k.sphere(brown, [0, 0.46, 0.12], 0.07, [0.9, 1.3, 0.9]);
  k.sphere(brown, [0, 0.52, 0.16], 0.075);
  for (let i = 0; i < 4; i++) k.sphere(red, [0, 0.59 + (i === 1 || i === 2 ? 0.015 : 0), 0.105 + i * 0.03], 0.025);
  for (const s of [-1, 1]) {
    k.sphere(red, [s * 0.018, 0.43, 0.21], 0.026, [0.8, 1.3, 0.8]);
    k.sphere(K.black, [s * 0.055, 0.53, 0.2], 0.013);
    k.sphere(mat('#f0e6d6', 0, 0.6), [s * 0.068, 0.49, 0.14], 0.014);
    k.sphere(dark, [s * 0.135, 0.32, -0.02], 0.1, [0.4, 0.95, 1.6]);
    k.rod(yellow, [s * 0.05, 0.17, 0.02], [s * 0.05, 0.03, 0.03], 0.012);
    for (const a of [-0.5, 0, 0.5]) k.rod(yellow, [s * 0.05, 0.02, 0.03], [s * 0.05 + Math.sin(a) * 0.06, 0.012, 0.03 + Math.cos(a) * 0.06], 0.007);
    k.rod(yellow, [s * 0.05, 0.02, 0.03], [s * 0.05, 0.012, -0.03], 0.006);
  }
  k.cone(yellow, [0, 0.51, 0.245], 0.022, 0.06, [Math.PI / 2, 0, 0], 8);
  for (const [x, rx] of [[-0.035, -0.5], [0, -0.35], [0.035, -0.5]] as const) k.cone(dark, [x, 0.46, -0.2], 0.04, 0.2, [rx, 0, 0], 8);
  k.sphere(PINK, [0, 0.25, -0.19], 0.022);
  return k.g;
}

const HEN: Subject = {
  id: 'laying-hen',
  shelf: 'animals',
  name: 'Laying hen',
  sub: 'Layer or improved kienyeji',
  kind: 'Poultry',
  icon: '🐔',
  blurb: ['A good layer gives about 250 eggs a year when she has layers mash, clean water, light and a clean, dry coop.', 'Her head tells you most: a bright red comb and wattles, bright eyes, a clean beak.'],
  facts: [
    { icon: '🥚', label: 'Eggs', value: '~5 a week' },
    { icon: '🥣', label: 'Eats', value: '~120 g mash a day' },
    { icon: '💧', label: 'Drinks', value: '~250 ml a day' },
    { icon: '📅', label: 'Starts laying', value: 'About 20 weeks' },
  ],
  views: [
    {
      id: 'whole',
      label: 'The daily check',
      caption: 'Watch her move and eat, then look her over head to feet.',
      model: { build: hen },
      yaw: 1.3,
      pitch: 0.16,
      zoom: 0.9,
      markers: [
        { id: 'comb', title: 'Comb', sub: 'Red means laying', at: [0.02, 0.62, 0.14], detail: 'A laying hen has a large, bright red comb. A pale, shrunken comb means she has stopped laying, is moulting or is sick; dark purple can mean a serious illness.' },
        { id: 'wattles', title: 'Wattles', sub: 'Under the beak', at: [0.04, 0.43, 0.22], detail: 'Like the comb, bright red in a healthy layer. Swollen wattles can be a sign of fowl cholera.' },
        { id: 'eye', title: 'Eye', sub: 'Bright and round', at: [0.066, 0.53, 0.2], detail: 'Clear and bright. Watery, swollen or closed eyes and a bubbly nose are signs of a respiratory disease; separate her from the flock.' },
        { id: 'beak', title: 'Beak', sub: 'Clean, no discharge', at: [0.015, 0.51, 0.27], detail: 'Should be clean and closed when resting. Gasping with an open beak means heat stress or disease such as Newcastle.' },
        { id: 'crop', title: 'Crop', sub: 'Full at night', at: [0.04, 0.37, 0.23], detail: 'A pouch in the throat where food is stored. It should feel full at bedtime and empty by morning. Still hard and full in the morning means it is blocked.' },
        { id: 'wing', title: 'Wings and feathers', sub: 'Smooth and clean', at: [0.19, 0.33, 0.0], detail: 'Feathers lie smooth. Ruffled feathers, drooping wings and sitting hunched are signs of illness. Missing feathers on the back can mean mites or pecking.' },
        { id: 'vent', title: 'Vent', sub: 'Moist and clean', at: [0.015, 0.25, -0.21], detail: 'Where the eggs and droppings come out. In a layer it is large and moist. Dirty feathers round it mean diarrhoea.' },
        { id: 'legs', title: 'Shanks', sub: 'Smooth scales', at: [0.062, 0.1, 0.03], detail: 'Smooth, flat scales. Raised, crusty scales mean scaly-leg mites. Yellow shanks fade as a hen lays, because the colour goes into the egg yolks.' },
        { id: 'feet', title: 'Feet', sub: 'No swelling', at: [0.1, 0.015, 0.08], detail: 'Check the soles for swelling (bumblefoot) from a hard, dirty floor. Clean, dry litter keeps feet healthy.' },
      ],
    },
  ],
  cards: [
    { id: 'feed', icon: '🥣', title: 'Feeding', body: 'Layers mash (with extra calcium for strong shells), clean water every day, and some greens. Short of water for a day, she stops laying for a week.', chips: ['Layers mash', 'Water', 'Greens'] },
    { id: 'coop', icon: '🏠', title: 'The coop', body: 'Dry litter on the floor, perches to roost on, one nest box for every five hens, and wire mesh against predators.' },
    { id: 'vet', icon: '💉', title: 'Health calendar', body: 'Vaccinate against Newcastle every three months and gumboro as chicks. Deworm every three months.' },
  ],
  lesson: [
    { heading: 'Why the comb tells you', paragraphs: ['Laying hormones bring blood to the comb and wattles. When a hen is laying they are big and red; when she stops, they shrink and pale within days.'] },
    { heading: 'Light and laying', paragraphs: ['Hens lay best with about 16 hours of light a day. Near the equator the day is 12 hours, so many farmers add a light in the coop in the evening.'] },
  ],
  quiz: [
    { prompt: 'A hen’s comb has gone pale and small. What does it most likely mean?', options: ['She is laying well', 'She has stopped laying or is unwell', 'She is too fat', 'Nothing'], answer: 1, explanation: 'A laying hen has a big red comb. Pale and shrunken means she has stopped, is moulting or is sick.' },
    { prompt: 'Her crop is still hard and full in the morning. What is wrong?', options: ['Normal', 'It may be blocked', 'She is laying', 'She is cold'], answer: 1, explanation: 'The crop should empty overnight. Full and hard in the morning means it may be impacted.' },
    { prompt: 'How many nest boxes for 20 hens?', options: ['1', '4', '20', '40'], answer: 1, explanation: 'About one nest box for every five hens.' },
    { prompt: 'Why does a hen’s yellow shank fade?', options: ['Disease', 'The yellow goes into her egg yolks', 'Old age only', 'Sunburn'], answer: 1, explanation: 'Laying hens move the yellow pigment into yolks, so busy layers have pale legs.' },
  ],
};

export const ANIMALS_SHELF: Shelf = {
  id: 'animals',
  label: 'Animals',
  icon: '🐄',
  lead: 'The daily health check: what to look at on a cow and a hen, and what each sign means.',
  subjects: [COW, HEN],
};
