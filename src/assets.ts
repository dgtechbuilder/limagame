// Every image below was exported from the Figma file "29 Oct Farm Management App"
// (fileKey dvRxEJtTy8rGBPIVmCLb4E) and lives in /public/assets.

const BASE: string = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? './';

export const asset = (file: string) => `${BASE}assets/${file}`;
/** A Twemoji picture from public/assets/icons (scripts/twemoji-icons.mjs). */
export const icon = (name: string) => asset(`icons/${name}.svg`);

export const img = {
  // farm scene + HUD
  bg: asset('bg-farm.webp'),
  /** the same Figma farm map at 2× (1748 × 804), for phone screens */
  bg2x: asset('bg-farm@2x.webp'),
  /** the first session's backdrop: a picture of the 3D farm itself, taken from above (FarmWorld.setOverview), 1× and 2× */
  bgWorld: asset('bg-world.webp'),
  bgWorld2x: asset('bg-world@2x.webp'),
  avatar: asset('avatar.png'),
  // icons: Twemoji, the game's one icon pack (scripts/twemoji-icons.mjs writes public/assets/icons; the icon font in
  // src/fonts/twemoji.css draws the same pictures for emoji in text)
  star: icon('star'),
  coin: icon('coin'),
  coin20: icon('coin'),
  coinBig: icon('coin'),
  drop: icon('drop'),
  sack: icon('gift'),
  cart: icon('cart'),
  infoBtn: icon('info'),
  sprout: icon('sprout'),
  milk: icon('milk'),
  egg: icon('egg'),
  plank: asset('title-plank.png'),
  plotHighlight: asset('plot-highlight.webp'),
  arrows: [asset('arrow-1.png'), asset('arrow-2.png'), asset('arrow-3.png'), asset('arrow-4.png')],
  farmInfo: icon('info'),
  farmFarm: icon('sprout'),
  farmUpgrade: icon('hammer'),
  farmHarvest: icon('basket'),

  // modal chrome
  modalShop: asset('modal-shop.webp'),
  modalWide: asset('modal-wide.webp'),
  modalTall: asset('modal-tall.webp'),
  close: asset('close.png'),
  bubble: asset('bubble.png'),
  tipBubble: asset('tip-bubble.webp'),
  shopkeeper: asset('shopkeeper.webp'),
  guide: asset('guide.webp'),
  partner: icon('handshake'),
  cash: icon('cash'),
  idea: icon('idea'),

  // produce + misc
  corn: asset('corn.webp'),
  cornPreview: asset('corn-preview.webp'),
  maizeMini: icon('corn'),
  timingMaize: asset('timing-maize.png'),
  yieldIcon: icon('rice'),
  aiBot: icon('robot'),
  farmPhoto: asset('farm-photo.webp'),
  clock: icon('clock'),
  coupon: icon('ticket'),
  rewardAvatar: asset('reward-avatar.png'),
  waterInput: icon('drop'),
} as const;

export type ImageKey = keyof typeof img;
