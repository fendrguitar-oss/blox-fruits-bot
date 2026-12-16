/**

 * Blox Fruits PvP Discord Bot — discord.js v14

 * Node.js 18.17+ (Node 20 LTS recommended)

 *

 * Install: npm i discord.js express

 * Run:     node index.js

 *

 * Environment:

 *   TOKEN=your_discord_bot_token

 *   CLIENT_ID=your_application_id

 *   GUILD_ID=optional_test_server_id   (guild deploy is instant; otherwise global deploy)

 *   PORT=3000

 *

 * Enable the Guilds intent. No privileged intents are required.

 *

 * Challenge submissions are held in memory; active challenges are lost on restart.

 * This bot provides curated PvP suggestions, not guaranteed frame-perfect or

 * tournament-verified combos. Move names and balance can change with game patches.

 */

 

'use strict';

 

const {

  Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder,

  ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder,

  TextInputBuilder, TextInputStyle, StringSelectMenuBuilder, Events

} = require('discord.js');

const express = require('express');

 

const PORT = Number(process.env.PORT) || 3000;

const TOKEN = process.env.TOKEN;

const CLIENT_ID = process.env.CLIENT_ID;

const GUILD_ID = process.env.GUILD_ID || null;

 

if (!TOKEN) {

  console.error('Missing TOKEN environment variable.');

  process.exit(1);

}

 

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const app = express();

app.get('/', (_req, res) => res.status(200).send('Blox Fruits PvP Bot is online.'));

app.get('/health', (_req, res) => res.json({ ok: true, uptime: Math.round(process.uptime()) }));

const server = app.listen(PORT, '0.0.0.0', () => console.log(`Health server listening on ${PORT}`));

server.on('error', err => console.error('[HTTP] Server error:', err.message));

 

const ITEMS = {

  fruits: [

    'Rocket','Spin','Blade','Spring','Bomb','Smoke','Spike','Flame','Eagle','Ice','Sand',

    'Dark','Diamond','Light','Rubber','Creation','Ghost','Magma','Quake','Buddha','Love',

    'Spider','Sound','Phoenix','Portal','Lightning','Pain','Blizzard','Gravity','Mammoth',

    'T-Rex','Dough','Shadow','Venom','Control','Gas','Spirit','Tiger','Yeti','Kitsune','Dragon','Magnet'

  ],

  swords: [

    'Katana','Cutlass','Dual Katana','Iron Mace','Shark Saw','Triple Katana','Twin Hooks',

    'Dragon Trident','Dual-Headed Blade','Flail','Gravity Blade','Gravity Cane','Longsword','Pipe','Soul Cane',

    'Trident','Warden Sword','Bisento','Buddy Sword','Canvander','Dark Dagger','Fox Lamp',

    'Koko','Midnight Blade','Pole (1st Form)','Pole (2nd Form)','Rengoku','Saber','Saishi',

    'Shark Anchor','Shisui','Spikey Trident','Tushita','Wando','Yama','Cursed Dual Katana',

    'Dark Blade','Hallow Scythe','True Triple Katana','Triple Dark Blade','Dragonheart'

  ],

  guns: [

    'Slingshot','Musket','Flintlock','Refined Slingshot','Refined Musket','Refined Flintlock',

    'Cannon','Kabucha','Bizarre Rifle','Bazooka','Acidum Rifle','Serpent Bow','Skull Guitar','Dragonstorm'

  ],

  styles: [

    'Combat','Dark Step','Electric','Water Kung Fu','Dragon Breath','Superhuman','Death Step',

    'Sharkman Karate','Electric Claw','Dragon Talon','Godhuman','Sanguine Art','Advanced Combat'

  ],

  races: ['Human','Angel','Shark','Rabbit','Ghoul','Cyborg','Draco'],

  accessories: [

    'Pale Scarf','Hunter Cape','Swan Glasses','Valkyrie Helm','Leviathan Shield',

    'Dino Hood','Kitsune Ribbon','Pilot Helmet','Dark Coat','Feathered Visage','None'

  ],

  trinkets: [

    'Ring of Might','Ring of Spirit','Ring of Steelheart','Ring of the Arcanist',

    'Ring of the Outlaw','Ring of Twin Blades'

  ],

  mutations: [

    'None','Eastern Dragon','Western Dragon','Eclipse (Chromatic)','Ember (Chromatic)',

    'Frostbite (Chromatic)','Pure Red','Snow White','Winter Sky','Awakened (V2)'

  ]

};

 

const ALIASES = {

  cdk:'Cursed Dual Katana', ttk:'True Triple Katana', tdb:'Triple Dark Blade',

  db:'Dark Blade', gh:'Godhuman', sg:'Skull Guitar', eclaw:'Electric Claw',

  dt:'Dragon Talon', sanguin:'Sanguine Art', sanguine:'Sanguine Art',

  smk:'Sharkman Karate', kit:'Kitsune', portl:'Portal', leo:'Tiger',

  leopard:'Tiger', rumble:'Lightning', lightning:'Lightning', falcon:'Eagle',

  barrier:'Creation', east:'Dragon', west:'Dragon', dh:'Dragonheart',

  ds:'Dragonstorm', gc:'Gravity Cane', st:'Spikey Trident', sa:'Shark Anchor',

  'pole v2':'Pole (2nd Form)', 'pole 2':'Pole (2nd Form)'

};

 

const MOVE_DATA = {

  fruits: {

    Portal:{role:'utility',ground:'Portal Z → Portal X',air:'Portal Z (air) → Portal F',slam:'Portal Z → selected weapon pull/slam',ken:'Portal catches can be escaped with good timing; confirm the catch before committing.'},

    Dough:{role:'stun',ground:'Dough V → Dough X (ground) → Dough C',air:'Dough X (air) → Dough V → Dough C',slam:'Dough X (air slam) → Dough V → Dough C',ken:'Confirm Dough X before extending; do not assume the air and ground variants behave identically.'},

    Lightning:{role:'stun',ground:'Lightning X → Lightning V',air:'Lightning F → Lightning C → Lightning X (air)',slam:'Lightning C → sword pull → Lightning V (ground)',ken:'Confirm with a stun before using a narrow aerial follow-up.'},

    Ice:{role:'stun',ground:'Ice V (ground) → Ice C → Ice Z',air:'Ice C (air) → pull down → Ice V (ground)',slam:'Gravity Cane / Spikey Trident pull → Ice V → Ice C',ken:'Ground-locked Ice moves can miss airborne targets; pull them down first.'},

    Dark:{role:'stun',ground:'Dark X (ground) → Dark C',air:'Dark X (air grab) → Dark Z',slam:'Dark X (air grab) → weapon slam → Dark C',ken:'Dark C knockback can give the opponent an escape window; cancel into a confirmed follow-up.'},

    Sand:{role:'stun',ground:'Sand X (ground) → Sand V → Sand C',air:'Sand C (air) → Sand X → Sand Z',slam:'Sand X → pull down → Sand V (ground)',ken:'Prefer the larger ground hitbox after a reliable pull.'},

    Tiger:{role:'burst',ground:'Tiger form pressure → confirmed engage move → burst follow-up',air:'Tiger mobility engage → aerial pressure → finisher',slam:'Tiger engage → pull/slam with selected weapon → ground pressure',ken:'Treat form pressure as damage/mobility, not guaranteed stun.'},

    Kitsune:{role:'burst',ground:'Kitsune C → Kitsune X → Kitsune Z',air:'Kitsune F → Kitsune C → Kitsune X',slam:'Kitsune X (air) → pull/slam → Kitsune C',ken:'Large bursts can still be Instinct-dodged; open with a confirmed stun.'},

    Dragon:{role:'burst',ground:'Dragon C (ground) → Dragon X → Dragon Z',air:'Dragon C (air) → Dragon X (grab)',slam:'Dragon C (air) → Dragon X → ground finisher',ken:'Dragon grabs are not a substitute for a confirmed opener; punish missed mobility.'},

    Yeti:{role:'burst',ground:'Yeti X (ground slam) → Yeti C → Yeti Z',air:'Yeti F (air grab) → Yeti X → Yeti C',slam:'Yeti X (air slam) → Yeti C → Yeti Z',ken:'Stay close enough to confirm the follow-up; do not fire long animations at range.'},

    Gas:{role:'stun',ground:'Gas X (ground) → Gas V → Gas C',air:'Gas X (air) → Gas C → Gas Z',slam:'Gas X (air) → weapon slam → Gas V',ken:'Damage-over-time pressure is not a hard stun; use a weapon or style confirm.'},

    Gravity:{role:'stun',ground:'Gravity X (ground) → Gravity V → Gravity C',air:'Gravity X (air) → Gravity C → Gravity Z',slam:'Gravity X (air) → Yama X → Gravity V (ground)',ken:'Gravity startup can be punished; secure a catch first.'},

    Quake:{role:'stun',ground:'Quake V (ground) → Quake X',air:'Quake V (air) → Quake C',slam:'Quake V (air) → pull down → Quake X',ken:'Large effects are not guaranteed hits; use stun confirmation.'},

    Magma:{role:'burst',ground:'Magma V (ground) → Magma X → Magma C',air:'Magma V (air) → Magma C',slam:'Magma C (air) → Magma V (ground)',ken:'Use Magma damage zones after a reliable stun or forced landing.'},

    Light:{role:'burst',ground:'Light V (ground) → Light X → Light C',air:'Light C (air) → Light V → Light Z',slam:'Light C (air) → Light V (ground)',ken:'Avoid predictable linear follow-ups into available Instinct dodges.'}

  },

  swords: {

    'Cursed Dual Katana':{opener:'CDK Z (hold) → CDK X',mid:'CDK Z (hold) → CDK X',ken:'Time the held move; do not assume every hit bypasses Instinct.'},

    Yama:{opener:'Yama X',mid:'Yama X → Yama Z',ken:'Use the second move only after the first connects.'},

    'Spikey Trident':{opener:'Spikey Trident X (pull)',mid:'Spikey Trident X → Z',ken:'Pull is strongest after a stun confirm; raw pulls can be dodged.'},

    'Gravity Blade':{opener:'Gravity Blade Z (Dimensional Grasp)',mid:'Gravity Blade Z → X',ken:'Community move tables report Z as an Instinct breaker; confirm the hit before extending.'},

    'Gravity Cane':{opener:'Gravity Cane Z (pull)',mid:'Gravity Cane Z → X',ken:'Confirm the pull before spending the follow-up.'},

    'Shark Anchor':{opener:'Shark Anchor X',mid:'Shark Anchor X → Z',ken:'Use the armor-breaker before the slower follow-up.'},

    Dragonheart:{opener:'Dragonheart X',mid:'Dragonheart X → Z',ken:'Use X to establish contact; delay or reposition if the target escapes.'},

    'True Triple Katana':{opener:'TTK X',mid:'TTK X → Z',ken:'Large rushes can be avoided if used raw.'},

    'Dark Blade':{opener:'Dark Blade X',mid:'Dark Blade X → Z',ken:'Use a confirmed stun before committing to the longer slash.'}

  },

  guns: {

    'Skull Guitar':{stun:'Skull Guitar X (stun)',ken:'Use the stun as a confirm, not as a guaranteed Ken bypass.'},

    Kabucha:{stun:'Kabucha Z → Kabucha X',ken:'Projectile timing and range matter.'},

    Dragonstorm:{stun:'Dragonstorm X',ken:'Use after a catch; avoid firing into mobility.'},

    'Acidum Rifle':{stun:'Acidum Rifle Z → X',ken:'Pressure is strongest when the target is already controlled.'},

    'Serpent Bow':{stun:'Serpent Bow X',ken:'Do not label it a guaranteed Ken bypass; verify current patch behavior.'}

  },

  styles: {

    'Sanguine Art':{chain:'Sanguine Z → C → X',ken:'Confirm the chain and watch for escape windows.'},

    Godhuman:{chain:'Godhuman Z → C (hold) → X',ken:'Held follow-ups can improve confirm reliability.'},

    'Electric Claw':{chain:'Electric Claw C → Z → X',ken:'Avoid predictable gaps between moves.'},

    'Dragon Talon':{chain:'Dragon Talon X → Z → C',ken:'Start with a confirmed hit before the slower sequence.'},

    'Sharkman Karate':{chain:'Sharkman X → C → Z',ken:'Use its close-range pressure after a catch.'},

    'Death Step':{chain:'Death Step C → X → Z',ken:'Do not open with a slow move at neutral.'},

    Superhuman:{chain:'Superhuman Z → C → X',ken:'Use gun/sword confirmation before the sequence.'}

  }

};

 

// Pair-specific sequencing is prioritized over generic filler.

const SYNERGIES = [

  {items:['Portal','Cursed Dual Katana'],line:'Portal Z → CDK Z (hold) → CDK X',why:'Portal catch into a sword burst; requires a clean Portal confirm.'},

  {items:['Dough','Spikey Trident'],line:'Dough V → Dough X (ground) → Spikey Trident X → Dough C',why:'Dough control followed by a trident pull/extension.'},

  {items:['Lightning','Pole (2nd Form)'],line:'Pole V2 catch → Lightning X → Lightning V',why:'Pole control creates a window for Lightning follow-up.'},

  {items:['Lightning','Shark Anchor'],line:'Shark Anchor X → Lightning X → Shark Anchor Z',why:'Anchor pressure into Lightning control; confirm range.'},

  {items:['Lightning','Acidum Rifle'],line:'Acidum Rifle Z → Lightning X → Lightning V',why:'Projectile pressure supports a Lightning confirm.'},

  {items:['Ice','Gravity Cane'],line:'Gravity Cane Z → Ice V (ground) → Ice C',why:'Pulls an aerial opponent into Ice ground control.'},

  {items:['Tiger','Yama'],line:'Yama X → Tiger engage → Yama Z',why:'Sword catch supports Tiger pressure.'},

  {items:['Kitsune','Yama'],line:'Yama X → Yama Z → Kitsune C → Kitsune X',why:'Sword catch before Kitsune burst.'},

  {items:['Dragon','Dragonheart'],line:'Dragonheart X → Dragon C → Dragon X',why:'Weapon catch into Dragon burst.'},

  {items:['Sand','Spikey Trident'],line:'Spikey Trident X → Sand X → Sand V',why:'Pull into Sand ground-area pressure.'},

  {items:['Dark','Dark Blade'],line:'Dark X → Dark C → Dark Blade X',why:'Dark control into sword follow-up.'},

  {items:['Gas','Dragonstorm'],line:'Gas X → Gas V → Dragonstorm X',why:'Gas pressure creates a window for ranged follow-up.'},

  {items:['Yeti','Shark Anchor'],line:'Shark Anchor X → Yeti X → Yeti C',why:'Anchor catch into Yeti close-range burst.'}

];

 

const META_BUILDS = {

  portal_sword:{name:'Portal Sword Control',build:'Sanguine Art + Portal + Cursed Dual Katana + Skull Guitar',race:'Cyborg V4 / Ghoul V4',accessory:'Pale Scarf / Hunter Cape',trinket:'Ring of Might IV (Sword) or Ring of Twin Blades IV (hybrid); choose modifiers matching your damage stat',stats:'Melee + Defense + Sword',steps:'Portal catch → CDK held sequence → Sanguine confirm → Skull Guitar pressure',line:'Portal Z → CDK Z (hold) → CDK X → Sanguine Z → C → X → Skull Guitar X',note:'Portal is utility; confirm the catch and do not overcommit if the target escapes.'},

  dough_combo:{name:'Dough Control Burst',build:'Godhuman + Dough + Spikey Trident + Kabucha',race:'Cyborg V4 / Shark V4',accessory:'Pale Scarf / Swan Glasses',trinket:'Ring of the Arcanist IV (Fruit) or Ring of Spirit IV (Fruit/Melee); favor Overcharged or Fruity for fruit damage',stats:'Melee + Defense + Blox Fruit',steps:'Dough V → Dough X (ground) → Spikey Trident X → Kabucha Z → Godhuman chain',line:'Dough V → Dough X (ground) → Spikey Trident X → Kabucha Z → Godhuman Z → C (hold) → X',note:'Air and ground variants differ; only use the ground grab when the opponent is grounded.'},

  dragon_transformed:{name:'Dragon Beast Pressure',build:'Sanguine Art + Dragon + Dragonheart + Dragonstorm',race:'Draco V4 / Shark V4',accessory:'Leviathan Shield / Dino Hood',trinket:'Ring of the Arcanist IV (Fruit) or Ring of Spirit IV (Fruit/Melee); favor Overcharged or Fruity',stats:'Melee + Defense + Blox Fruit',steps:'Dragonheart catch → Dragon burst → Sanguine extension → Dragonstorm pressure',line:'Dragonheart X → Dragon C → Dragon X → Sanguine Z → C → Dragonstorm X',note:'Dragon forms and move behavior are patch-sensitive; test timing in a safe server.'},

  kitsune_speed:{name:'Kitsune Mobility Burst',build:'Godhuman + Kitsune + Yama + Skull Guitar',race:'Rabbit V4 / Angel V4',accessory:'Kitsune Ribbon / Pilot Helmet',trinket:'Ring of Spirit IV (Fruit/Melee); select modifiers for your primary damage stat',stats:'Melee + Defense + Blox Fruit',steps:'Yama catch → Kitsune pressure → Godhuman finish',line:'Yama X → Kitsune C → Kitsune X → Godhuman Z → C (hold) → X',note:'Do not use the full burst until the first catch is confirmed.'},

  ice_stun:{name:'Ice Ground Control',build:'Godhuman + Ice + Gravity Cane + Kabucha',race:'Cyborg V4',accessory:'Pale Scarf / Valkyrie Helm',trinket:'Ring of the Arcanist IV (Fruit) or Ring of Spirit IV (Fruit/Melee)',stats:'Melee + Defense + Blox Fruit',steps:'Gravity Cane pull → Ice ground freeze → Kabucha check → Godhuman finish',line:'Gravity Cane Z → Ice V (ground) → Ice C → Kabucha Z → Godhuman Z → C (hold) → X',note:'Ice V ground control is unreliable against airborne targets unless you pull them down.'},

  lightning_sword:{name:'Lightning Sword Pressure',build:'Godhuman + Lightning + Shark Anchor + Kabucha',race:'Cyborg V4 / Rabbit V4',accessory:'Hunter Cape / Pale Scarf',trinket:'Ring of Might IV (Melee/Sword) or Ring of Twin Blades IV (Fruit/Sword)',stats:'Melee + Defense + Sword',steps:'Kabucha check → Lightning control → Shark Anchor pressure → Godhuman finish',line:'Kabucha Z → Lightning X → Shark Anchor X → Shark Anchor Z → Godhuman Z → C (hold) → X',note:'Use a confirmed gun tag before committing to the Lightning follow-up.'}

};

 

let lastMetaSync = new Date().toISOString();

let latestPatchNote = 'Curated local PvP data (network sync not yet run)';

let syncBusy = false;

 

async function syncBalanceAndMetaFromWeb() {

  if (syncBusy) return;

  syncBusy = true;

  const endpoints = [

    'https://blox-fruits.fandom.com/api.php?action=query&list=recentchanges&format=json',

    'https://gamerrobot.com/blogs/news'

  ];

  try {

    if (typeof fetch !== 'function') throw new Error('Node fetch unavailable; use Node 18+.');

    const results = await Promise.allSettled(endpoints.map(async url => {

      const controller = new AbortController();

      const timer = setTimeout(() => controller.abort(), 8000);

      try {

        const response = await fetch(url, {

          signal: controller.signal,

          headers: { 'User-Agent': 'BloxFruitsPvPBot/1.0 (metadata refresh)' }

        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        return url.includes('api.php') ? await response.json() : await response.text();

      } finally { clearTimeout(timer); }

    }));

    const wiki = results[0].status === 'fulfilled' ? results[0].value : null;

    const blog = results[1].status === 'fulfilled' ? results[1].value : '';

    const latest = wiki?.query?.recentchanges?.[0]?.title;

    const blogReadable = typeof blog === 'string' && blog.length > 0;

    const successes = results.filter(r => r.status === 'fulfilled').length;

    latestPatchNote = successes

      ? `Checked ${successes}/2 sources${latest ? `; wiki activity: ${String(latest).slice(0, 70)}` : ''}${blogReadable ? '; official news page reachable' : ''}. Curated move data unchanged.`

      : 'External sources unavailable; using cached curated PvP data.';

    lastMetaSync = new Date().toISOString();

    console.log('[Meta sync]', latestPatchNote);

  } catch (error) {

    latestPatchNote = 'Network check failed safely; using cached curated PvP data.';

    console.warn('[Meta sync] skipped:', error.message);

  } finally { syncBusy = false; }

}

 

const norm = s => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');

function levenshtein(a, b) {

  const row = Array.from({length:b.length + 1}, (_, i) => i);

  for (let i = 1; i <= a.length; i++) {

    let prev = row[0]; row[0] = i;

    for (let j = 1; j <= b.length; j++) {

      const old = row[j];

      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));

      prev = old;

    }

  }

  return row[b.length];

}

function resolveItem(input, list) {

  if (!input) return null;

  const raw = String(input).trim();

  const alias = ALIASES[norm(raw)];

  if (alias && list.includes(alias)) return alias;

  const exact = list.find(x => norm(x) === norm(raw));

  if (exact) return exact;

  const partial = list.find(x => norm(x).includes(norm(raw)));

  if (partial && norm(raw).length >= 3) return partial;

  let best = null, distance = Infinity;

  for (const item of list) {

    const d = levenshtein(norm(raw), norm(item));

    if (d < distance) { distance = d; best = item; }

  }

  return distance <= Math.max(2, Math.floor(norm(raw).length * 0.35)) ? best : null;

}

function resolveAcross(input) {

  for (const key of ['fruits','swords','guns','styles']) {

    const found = resolveItem(input, ITEMS[key]);

    if (found) return { item: found, category: key };

  }

  return null;

}

function rankStyle(rank) {

  return ({Beginner:{color:0x2ecc71,badge:'🟢 BEGINNER',tip:'Use the first confirmed hit as your trigger; prioritize spacing and cooldown discipline.'},

    Amateur:{color:0x3498db,badge:'🔵 AMATEUR',tip:'Practice move buffering, camera tracking, and switching between air and ground routes.'},

    Pro:{color:0x9b59b6,badge:'🟣 PRO',tip:'Bait Instinct, punish mobility recovery, and cancel extensions when the confirm is lost.'}})[rank] || {color:0x3498db,badge:'🔵 AMATEUR',tip:'Confirm before extending.'};

}

function getSelected(interaction) {

  const keys = [['fighting_style','styles'],['fruit','fruits'],['sword','swords'],['gun','guns']];

  return keys.map(([option, group]) => {

    const raw = interaction.options.getString(option);

    return raw ? {slot:option, value:resolveItem(raw, ITEMS[group]), raw} : null;

  }).filter(Boolean);

}

function makeCombo(selected, position, rank, playstyle) {

  const names = selected.map(x => x.value);

  const fruit = selected.find(x => x.slot === 'fruit')?.value;

  const sword = selected.find(x => x.slot === 'sword')?.value;

  const gun = selected.find(x => x.slot === 'gun')?.value;

  const style = selected.find(x => x.slot === 'fighting_style')?.value;

  const mode = position || 'hybrid';

  const matching = SYNERGIES.filter(s => s.items.every(x => names.includes(x))).sort((x,y)=>y.items.length-x.items.length);

  const synergy = matching[0] || null;

  const chunks = [];

  if (synergy) chunks.push(synergy.line);

  else {

    const fruitRoute = fruit && MOVE_DATA.fruits[fruit]?.[mode === 'air' ? 'air' : mode === 'ground' ? 'ground' : 'slam'];

    const swordRoute = sword && (MOVE_DATA.swords[sword]?.opener || MOVE_DATA.swords[sword]?.mid);

    const gunRoute = gun && MOVE_DATA.guns[gun]?.stun;

    const styleRoute = style && MOVE_DATA.styles[style]?.chain;

    const opener = gunRoute || swordRoute || (fruit && MOVE_DATA.fruits[fruit]?.role === 'stun' ? fruitRoute : null);

    const extension = fruitRoute && fruitRoute !== opener ? fruitRoute : (swordRoute && swordRoute !== opener ? swordRoute : null);

    const finisher = styleRoute && styleRoute !== opener && styleRoute !== extension ? styleRoute : null;

    if (playstyle === 'Skilled') {

      if (swordRoute) chunks.push(swordRoute);

      if (extension || fruitRoute) chunks.push(extension || fruitRoute);

    } else if (playstyle === 'Spammy / No-Skill') {

      if (fruitRoute) chunks.push(fruitRoute);

      if (styleRoute && chunks.length < 2) chunks.push(styleRoute);

    } else {

      if (opener) chunks.push(opener);

      if (extension) chunks.push(extension);

      if (finisher && chunks.length < 3) chunks.push(finisher);

      if (!chunks.length && fruitRoute) chunks.push(fruitRoute);

    }

  }

  const line = chunks.join(' → ') || 'No verified move route is stored for these selections yet. The bot will not invent move names.';

  const modeLabel = mode === 'air' ? 'Air PvP' : mode === 'ground' ? 'Ground PvP' : 'Air-to-Ground Slam';

  const warnings = [fruit && MOVE_DATA.fruits[fruit]?.ken,sword && MOVE_DATA.swords[sword]?.ken,gun && MOVE_DATA.guns[gun]?.ken,style && MOVE_DATA.styles[style]?.ken].filter(Boolean);

  const rankInfo = rankStyle(rank);

  const complexity = rank === 'Beginner' ? 'Use the first two confirmed stages, then disengage if the target escapes.' : rank === 'Pro' ? 'Bait a dodge or movement option, confirm the opener, and only extend while the hit is secured.' : 'Practice the opener and conversion separately; consistency matters more than adding extra moves.';

  const styleTip = playstyle === 'Skilled' ? 'Precision route: use the narrowest reliable catch and avoid unnecessary moves.' : playstyle === 'Spammy / No-Skill' ? 'Pressure route: prioritize repeatable pressure and save a cooldown for the next opening.' : 'Meta route: use only the pieces with the best synergy. Unused equipped items remain utility or matchup options.';

  return {modeLabel,line,rankInfo,steps:chunks.length ? `1. Opener / catch: ${chunks[0]}\n2. Best conversion: ${chunks.slice(1).join(' → ') || 'Continue only with a confirmed follow-up.'}\n3. Stop the route if the opponent escapes; do not force a dropped combo.` : 'No verified step-by-step route is stored for this combination. Check the move database before practicing it.',notes:[synergy?.why,complexity,styleTip].filter(Boolean).join('\n\n'),ken:warnings.join('\n') || 'No item-specific warning is stored; test the route against Instinct in-game.'};

}

 

function embed(title, color, fields = []) {

  const e = new EmbedBuilder().setColor(color).setTitle(title).setTimestamp();

  for (const f of fields) e.addFields({name:f.name, value:String(f.value || '—').slice(0, 1024), inline:!!f.inline});

  return e;

}

function codeLine(s) { return `\`\`\`\n${String(s).slice(0, 900)}\n\`\`\``; }

 

function scoreBuild(textValue) {

  const raw = String(textValue || '');

  const found = [...new Set(raw.split(/[,;\n+|]+/).map(x => resolveAcross(x.trim())).filter(Boolean).map(x => x.item))];

  const hay = norm(raw);

  const has = (...xs) => xs.some(x => hay.includes(norm(x)));

  const synergyScore = SYNERGIES.reduce((best, s) => Math.max(best, s.items.every(x => found.includes(x)) ? 18 : 0), 0);

  const stun = (has('Ice','Dough','Dark','Lightning','Gravity','Gravity Blade','Sand','Spikey Trident','Shark Anchor','Skull Guitar','Kabucha','Sanguine Art','Godhuman','Sharkman Karate') ? 18 : 8);

  const ken = has('Serpent Bow','Cyborg','Yama','Cursed Dual Katana','Dragonheart','Sanguine Art','Electric Claw','Gravity Blade','Godhuman','Shark Anchor') ? 15 : 7;

  const mobility = has('Portal','Kitsune','Tiger','Rabbit','Lightning','Dragon','Yeti') ? 17 : 8;

  const meta = has('Portal','Dough','Dragon','Kitsune','Tiger','Lightning','Ice','Gas','Yeti','Spikey Trident','Shark Anchor','Dragonheart') ? 17 : 8;

  const completeness = Math.min(15, found.length * 4);

  const total = Math.min(100, synergyScore + stun + ken + mobility + meta + completeness);

  return {total, synergy:synergyScore, stun, ken, mobility, meta, items:found};

}

 

function scoreCombo(comboText, buildText, opponentText) {

  const combo=String(comboText||'').trim(), opponent=String(opponentText||'');

  const items=[...new Set(String(buildText).split(/[,;+|\n]+/).map(x=>resolveAcross(x.trim())).filter(Boolean).map(x=>x.item))];

  const mentions=items.filter(x=>norm(combo).includes(norm(x))).length;

  const steps=combo.split(/(?:→|->|\bthen\b|,)/i).map(x=>x.trim()).filter(Boolean);

  const opener=/stun|catch|pull|grab|confirm|trap|freeze|hold|opener/i.test(combo);

  const extension=steps.length>=2;

  const finisher=/finish|finisher|burst|slam|execute|damage/i.test(combo)||steps.length>=3;

  const purpose=/because|so that|pull|stun|freeze|break|cancel|launch|trap|force|bait|punish|counter|immun|pressure|confirm|escape|range|cooldown/i.test(combo);

  const matchup=/against|counter|avoid|bait|punish|immune|immunity|range|cooldown|mobility|airborne|grounded|escape/i.test(combo);

  const opp=norm(opponent);

  const oppFruit=String(opponent).split(/[,;+|\n]+/).map(x=>resolveAcross(x.trim())).find(x=>x?.category==='fruits')?.item;

  const badRubber=opp.includes('rubber') && /(lightning|rumble|ordinary gun|kabucha)/i.test(combo);

  const badBlade=oppFruit==='Blade' && /sword damage/i.test(combo);

  const efficient=steps.length>=2&&steps.length<=5;

  const score=Math.max(0,Math.min(35,Math.round(Math.min(10,Math.max(0,steps.length-1)*2.5)+(opener?4:0)+(extension?3:0)+(finisher?3:0)+Math.min(6,mentions*2)+(purpose?6:0)+(matchup?5:0)+(efficient?5:0)-(badRubber||badBlade?8:0))));

  return {total:score,steps:steps.length,mentions,opener,extension,finisher,purpose,matchup,efficient,badCounter:badRubber||badBlade};

}

function scoreSubmission(submission, opponent) {

  const build=scoreBuild(`${submission.build}\n${submission.race}\n${submission.accessory}\n${submission.stats}`);

  const combo=scoreCombo(submission.combo,submission.build,`${opponent?.build||''} ${opponent?.race||''} ${opponent?.accessory||''}`);

  const buildPart=Math.round(build.total*.65);

  const total=Math.min(100,buildPart+combo.total+(submission.race&&/cyborg/i.test(submission.race)&&/v3|energy core/i.test(submission.raceStage||'')?3:0));

  return {...build,total,buildPart,comboScore:combo.total,combo,accessory:submission.accessory,stats:submission.stats,race:submission.race};

}

 

function buildChallengeModal(challengeId, userId) {

  const modal = new ModalBuilder().setCustomId(`challenge_submit:${challengeId}:${userId}`).setTitle('Submit build, combo & setup');

  const combo = new TextInputBuilder().setCustomId('combo').setLabel('Your actual combo — explain each move').setStyle(TextInputStyle.Paragraph).setRequired(true).setMaxLength(900).setPlaceholder('Opener → stun/catch → extension → finisher; explain what each move does and why it works');

  const accessory = new TextInputBuilder().setCustomId('accessory').setLabel('Accessory (or type None)').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(80).setPlaceholder('Pale Scarf');

  const race = new TextInputBuilder().setCustomId('race').setLabel('Race + stage (Cyborg V3 Energy Core)').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(100).setPlaceholder('Cyborg V3 — Energy Core (T)');

  const stats = new TextInputBuilder().setCustomId('stats').setLabel('Stat allocation').setStyle(TextInputStyle.Short).setRequired(true).setMaxLength(120).setPlaceholder('Melee 2550 / Defense 2550 / Fruit 2550');

  modal.addComponents(new ActionRowBuilder().addComponents(combo),new ActionRowBuilder().addComponents(accessory),new ActionRowBuilder().addComponents(race),new ActionRowBuilder().addComponents(stats));

  return modal;

}

 

const challenges = new Map();

 

// Each duel participant gets their own draft; four dropdowns make the loadout explicit.

function challengeBuildRows(id, userId) {

  const menu = (slot, label, items) => new ActionRowBuilder().addComponents(

    new StringSelectMenuBuilder()

      .setCustomId(`challenge_pick:${id}:${userId}:${slot}`)

      .setPlaceholder(`${label} — choose one (or None)`)

      .addOptions([

        {label:'None / not equipped', value:'__none', description:'Leave this slot empty'},

        ...items.slice(0, 24).map(x => ({label:x, value:x}))

      ])

  );

  return [

    menu('fruit','Fruit', ['Dough','Portal','Kitsune','Dragon','Tiger','Yeti','Lightning','Ice','Gas','Magnet','Buddha','Control','Magma','Blizzard','Spirit','Venom','Shadow','Dark','Sand','Quake','Sound','Phoenix','Gravity','Rubber']),

    menu('style','Fighting style', ITEMS.styles),

    menu('sword','Sword', ['Cursed Dual Katana','Shark Anchor','Gravity Blade','Dragonheart','Spikey Trident','Yama','Tushita','Dark Blade','True Triple Katana','Rengoku','Saber','Pole (2nd Form)','Midnight Blade','Buddy Sword','Hallow Scythe','Canvander','Koko','Fox Lamp','Dragon Trident','Wando','Shisui','Saishi','Bisento','Twin Hooks']),

    menu('gun','Gun', ITEMS.guns),

    new ActionRowBuilder().addComponents(

      new ButtonBuilder().setCustomId(`challenge:submit:${id}:${userId}`).setLabel('Enter combo, accessory, race & stats').setEmoji('🏁').setStyle(ButtonStyle.Success)

    )

  ];

}

 

function scoreBreakdownText(score) {

  return [

    `Build potential: **${score.buildPart ?? score.total}/65** — synergy, control, Instinct pressure, mobility and meta coverage.`,

    `Actual combo: **${score.comboScore ?? 0}/35** — sequence, opener, conversion, finisher, move purpose and matchup awareness.`,

    `Combo checks: ${score.combo?.steps ?? 0} steps; ${score.combo?.mentions ?? 0} equipped items named; opener ${score.combo?.opener?'yes':'unclear'}; finisher ${score.combo?.finisher?'yes':'unclear'}; purpose ${score.combo?.purpose?'explained':'unclear'}; matchup-aware ${score.combo?.matchup?'yes':'not detected'}; efficient ${score.combo?.efficient?'yes':'no'}.`,

    `Setup: race ${score.race||'not supplied'}; accessory ${score.accessory||'not supplied'}; stats ${score.stats||'not supplied'}.`

  ].join('\n');

}

 

function explainWinner(a, b, winnerName) {

  const categories = [

    ['synergy','build synergy'],['stun','control / stun'],['ken','Instinct pressure'],

    ['mobility','mobility'],['meta','meta relevance'],['comboScore','combo quality']

  ];

  const edges = categories.map(([key,label]) => ({label, delta:a.score[key]-b.score[key]}));

  const positive = edges.filter(x => winnerName === 'A' ? x.delta > 0 : x.delta < 0)

    .sort((x,y)=>Math.abs(y.delta)-Math.abs(x.delta));

  const reasons = positive.slice(0,3).map(x => `• ${x.label}: ${Math.abs(x.delta)} point advantage`).join('\n');

  const winningScore=winnerName==='A'?a.score:b.score;

  const comboNote = winningScore.combo ? `

Combo review: ${winningScore.combo.purpose?'move purpose explained':'move purpose unclear'}; ${winningScore.combo.matchup?'matchup-aware':'not clearly matchup-aware'}; ${winningScore.combo.badCounter?'possible hard-counter mistake detected':'no obvious hard-counter mistake detected'}.` : '';

  return (reasons || 'The builds were extremely close; no single category created a clear advantage.') + comboNote + '\nThis is a text-based heuristic, not a live fight simulation.';

}

 

const commands = [

  new SlashCommandBuilder().setName('combo').setDescription('Generate a synergy-first combo using your full setup')

    .addStringOption(o=>o.setName('accessory').setDescription('Your equipped accessory (choose None if not using one)').setRequired(true).setAutocomplete(true))

    .addStringOption(o=>o.setName('race').setDescription('Your race').setRequired(true).addChoices(...ITEMS.races.map(x=>({name:x,value:x.toLowerCase()}))))

    .addStringOption(o=>o.setName('race_stage').setDescription('Race stage / ability').setRequired(true).addChoices({name:'V1',value:'v1'},{name:'V2',value:'v2'},{name:'V3 — Cyborg Energy Core',value:'v3'},{name:'V4',value:'v4'}))

    .addStringOption(o=>o.setName('stats').setDescription('Your stat split (e.g. Melee 2550 / Defense 2550 / Fruit 2550)').setRequired(true))

    .addStringOption(o=>o.setName('fighting_style').setDescription('Fighting style').setAutocomplete(true))

    .addStringOption(o=>o.setName('fruit').setDescription('Fruit').setAutocomplete(true))

    .addStringOption(o=>o.setName('sword').setDescription('Sword').setAutocomplete(true))

    .addStringOption(o=>o.setName('gun').setDescription('Gun').setAutocomplete(true))

    .addStringOption(o=>o.setName('mutation_or_skin').setDescription('Optional Dragon form / skin').setAutocomplete(true))

    .addStringOption(o=>o.setName('position').setDescription('Combo position').addChoices({name:'Ground',value:'ground'},{name:'Air',value:'air'},{name:'Air-to-Ground Slam',value:'hybrid'}))

    .addStringOption(o=>o.setName('rank').setDescription('Execution difficulty').addChoices({name:'Beginner',value:'Beginner'},{name:'Amateur',value:'Amateur'},{name:'Pro',value:'Pro'}))

    .addStringOption(o=>o.setName('style_type').setDescription('Combo playstyle').addChoices({name:'Skilled',value:'Skilled'},{name:'Spammy / No-Skill',value:'Spammy / No-Skill'},{name:'Balanced / Meta',value:'Balanced / Meta'})),

  new SlashCommandBuilder().setName('meta').setDescription('View a curated PvP meta template')

    .addStringOption(o=>o.setName('type').setDescription('Meta template').setRequired(true).addChoices(

      {name:'Portal Sword Control',value:'portal_sword'},{name:'Dough Control Burst',value:'dough_combo'},

      {name:'Dragon Beast Pressure',value:'dragon_transformed'},{name:'Kitsune Mobility Burst',value:'kitsune_speed'},

      {name:'Ice Ground Control',value:'ice_stun'},{name:'Lightning Sword Pressure',value:'lightning_sword'})),

  new SlashCommandBuilder().setName('updatemeta').setDescription('Check update sources (does not silently rewrite move data)'),

  new SlashCommandBuilder().setName('stats').setDescription('Get a baseline stat allocation')

    .addStringOption(o=>o.setName('main').setDescription('Damage source').setRequired(true).addChoices(

      {name:'Sword Main',value:'sword'},{name:'Fruit Main',value:'fruit'},{name:'Gun Main',value:'gun'},{name:'Hybrid',value:'hybrid'})),

  new SlashCommandBuilder().setName('race').setDescription('Get PvP race guidance')

    .addStringOption(o=>o.setName('name').setDescription('Race').setRequired(true).addChoices(...ITEMS.races.map(x=>({name:x,value:x.toLowerCase()})))),

  new SlashCommandBuilder().setName('kenbreak').setDescription('Get 3 randomized Instinct-break practice moves'),

  new SlashCommandBuilder().setName('challenge').setDescription('Challenge a member to a build/combo matchup')

    .addUserOption(o=>o.setName('opponent').setDescription('Member to challenge').setRequired(true))

    .addIntegerOption(o=>o.setName('time_limit').setDescription('Submission window in seconds').setRequired(true).addChoices(

      {name:'60 seconds',value:60},{name:'90 seconds',value:90},{name:'120 seconds',value:120})),

  new SlashCommandBuilder().setName('counterbuild').setDescription('Analyse the opponent’s full build and create your full counter-build')

    .addStringOption(o=>o.setName('opponent_fruit').setDescription('Opponent fruit').setRequired(true).setAutocomplete(true))

    .addStringOption(o=>o.setName('opponent_style').setDescription('Opponent fighting style').setAutocomplete(true))

    .addStringOption(o=>o.setName('opponent_sword').setDescription('Opponent sword').setAutocomplete(true))

    .addStringOption(o=>o.setName('opponent_gun').setDescription('Opponent gun').setAutocomplete(true))

    .addStringOption(o=>o.setName('opponent_race').setDescription('Opponent race').addChoices(...ITEMS.races.map(x=>({name:x,value:x.toLowerCase()}))))

    .addStringOption(o=>o.setName('opponent_race_stage').setDescription('Opponent race stage').addChoices({name:'V1',value:'v1'},{name:'V2',value:'v2'},{name:'V3',value:'v3'},{name:'V4',value:'v4'}))

    .addStringOption(o=>o.setName('opponent_accessory').setDescription('Opponent accessory').setAutocomplete(true))

    .addStringOption(o=>o.setName('opponent_stats').setDescription('Opponent stat split (e.g. Melee 2550 / Defense 2550 / Sword 2550)').setMaxLength(150)),

].map(c=>c.toJSON());

 

async function registerCommands() {

  const rest = new REST({version:'10'}).setToken(TOKEN);

  const appId = CLIENT_ID || client.user.id;

  const route = GUILD_ID ? Routes.applicationGuildCommands(appId, GUILD_ID) : Routes.applicationCommands(appId);

  await rest.put(route, {body:commands});

  console.log(`Registered ${commands.length} slash commands (${GUILD_ID ? 'guild' : 'global'}).`);

}

 

client.once(Events.ClientReady, async readyClient => {

  console.log(`Logged in as ${readyClient.user.tag}`);

  try { await registerCommands(); } catch (err) { console.error('[Commands] Registration failed:', err); }

  syncBalanceAndMetaFromWeb();

  setInterval(syncBalanceAndMetaFromWeb, 12 * 60 * 60 * 1000).unref?.();

});

 

client.on(Events.InteractionCreate, async interaction => {

  try {

    if (interaction.isAutocomplete()) {

      const focused = interaction.options.getFocused(true);

      let source = [];

      if (focused.name === 'fighting_style') source = ITEMS.styles;

      if (focused.name === 'fruit') source = ITEMS.fruits;

      if (focused.name === 'sword') source = ITEMS.swords;

      if (focused.name === 'gun') source = ITEMS.guns;

      if (focused.name === 'mutation_or_skin') source = ITEMS.mutations;

      if (focused.name === 'opponent_fruit') source = ITEMS.fruits;

      if (focused.name === 'opponent_style') source = ITEMS.styles;

      if (focused.name === 'opponent_sword') source = ITEMS.swords;

      if (focused.name === 'opponent_gun') source = ITEMS.guns;

      if (focused.name === 'opponent_accessory') source = ITEMS.accessories;

      const q = norm(focused.value);

      const matches = source.map(x=>({x, d:q ? levenshtein(q,norm(x)) : 0}))

        .filter(v=>!q || norm(v.x).includes(q) || v.d <= Math.max(2, Math.floor(q.length*.35)))

        .sort((a,b)=>a.d-b.d).slice(0,25);

      await interaction.respond(matches.map(v=>({name:v.x,value:v.x})));

      return;

    }

 

    if (interaction.isModalSubmit() && interaction.customId.startsWith('challenge_submit:')) {

      const [,id,userId]=interaction.customId.split(':');

      const session=challenges.get(id);

      if(!session||Date.now()>session.deadline) return interaction.reply({content:'This challenge has expired.',ephemeral:true});

      if(interaction.user.id!==userId||![session.challenger.id,session.opponent.id].includes(userId)) return interaction.reply({content:'This submission is not assigned to your account.',ephemeral:true});

      const draft=session.drafts.get(userId)||{};

      const build=[draft.style,draft.fruit,draft.sword,draft.gun].filter(Boolean).join(', ');

      const combo=interaction.fields.getTextInputValue('combo').trim();

      const accessory=interaction.fields.getTextInputValue('accessory').trim();

      const race=interaction.fields.getTextInputValue('race').trim();

      const stats=interaction.fields.getTextInputValue('stats').trim();

      const raceStage=/v3|energy core/i.test(race)?'V3 — Energy Core':/v4/i.test(race)?'V4':/v2/i.test(race)?'V2':'V1';

      const finalCombo=/cyborg/i.test(race)&&/v3|energy core/i.test(raceStage)&&!/energy core/i.test(combo)?`Cyborg V3 Energy Core (T) — close-range lightning-field pressure / Instinct disruption → ${combo}`:combo;

      const submission={build,combo:finalCombo,accessory,race,raceStage,stats};

      session.submissions.set(userId,submission);

      await interaction.reply({content:'Your full build, actual combo, accessory, race and stats have been submitted. The combo will be judged against the other player’s setup.',ephemeral:true});

      await publishChallengeResultIfReady(session);

      return;

    }

 

    if (interaction.isStringSelectMenu() && interaction.customId.startsWith('challenge_pick:')) {

      const [, id, userId, slot] = interaction.customId.split(':');

      const session = challenges.get(id);

      if (!session || Date.now() > session.deadline) return interaction.reply({content:'This challenge has expired.',ephemeral:true});

      if (interaction.user.id !== userId || ![session.challenger.id,session.opponent.id].includes(userId))

        return interaction.reply({content:'That dropdown belongs to the other player.',ephemeral:true});

      const value = interaction.values[0];

      const draft = session.drafts.get(userId) || {};

      draft[slot] = value === '__none' ? null : value;

      session.drafts.set(userId,draft);

      return interaction.reply({content:`Saved **${slot}**: ${value === '__none' ? 'None' : value}. Choose the other slots, then press **Submit my build**.`,ephemeral:true});

    }

 

    if (interaction.isButton() && interaction.customId.startsWith('challenge:')) {

      const [, action, id] = interaction.customId.split(':');

      const session = challenges.get(id);

      if (!session || Date.now() > session.deadline) return interaction.reply({content:'This challenge has expired.',ephemeral:true});

      if ((action === 'accept' || action === 'decline') && interaction.user.id !== session.opponent.id) {

        return interaction.reply({content:'Only the challenged opponent can accept or decline.',ephemeral:true});

      }

      if (action === 'decline') {

        challenges.delete(id);

        await interaction.update({content:`${interaction.user} declined the challenge.`,embeds:[],components:[]});

        return;

      }

      if (action === 'accept') {

        if (session.accepted) return interaction.reply({content:'Challenge already accepted.',ephemeral:true});

        session.accepted = true;

        await interaction.update({content:`⚔️ **Challenge accepted!**\nBoth players must select their build using the private dropdown setup. Press **Choose my build** below.\nDeadline: <t:${Math.floor(session.deadline/1000)}:R>`,components:[new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`challenge:choose:${id}`).setLabel('Choose my build').setEmoji('🧩').setStyle(ButtonStyle.Primary))]});

        return;

      }

      if (action === 'choose') {

        if (![session.challenger.id,session.opponent.id].includes(interaction.user.id)) return interaction.reply({content:'You are not part of this challenge.',ephemeral:true});

        await interaction.reply({content:'Select your equipped items below. Leave unused slots as None; then enter your actual combo, accessory, race and stats.',components:challengeBuildRows(id,interaction.user.id),ephemeral:true});

        return;

      }

      if (action === 'submit') {

        const [, , , targetUserId] = interaction.customId.split(':');

        if (!session.accepted) return interaction.reply({content:'The opponent must accept first.',ephemeral:true});

        if (![session.challenger.id,session.opponent.id].includes(interaction.user.id) || (targetUserId && targetUserId !== interaction.user.id)) return interaction.reply({content:'This submit button belongs to the other player.',ephemeral:true});

        const draft=session.drafts.get(interaction.user.id)||{};

        const selected=[draft.style&&{slot:'fighting_style',value:draft.style},draft.fruit&&{slot:'fruit',value:draft.fruit},draft.sword&&{slot:'sword',value:draft.sword},draft.gun&&{slot:'gun',value:draft.gun}].filter(Boolean);

        if(selected.length<2) return interaction.reply({content:'Choose at least two equipped items first.',ephemeral:true});

        return interaction.showModal(buildChallengeModal(id,interaction.user.id));

      }

    }

 

 

    if (!interaction.isChatInputCommand()) return;

    const command = interaction.commandName;

 

    if (command === 'combo') {

      const selected = getSelected(interaction);

      if (selected.length < 2) return interaction.reply({content:'Select at least **2 loadout items** from Fighting Style, Fruit, Sword, or Gun. Mutation/skin does not count.',ephemeral:true});

      const invalid = selected.find(x=>!x.value);

      if (invalid) return interaction.reply({content:`I couldn't resolve "${invalid.raw}". Choose a listed item or use a recognized alias.`,ephemeral:true});

      const rank = interaction.options.getString('rank') || 'Amateur';

      const playstyle = interaction.options.getString('style_type') || 'Balanced / Meta';

      const result = makeCombo(selected, interaction.options.getString('position'), rank, playstyle);

      const accessory=interaction.options.getString('accessory');

      const race=interaction.options.getString('race');

      const raceStage=interaction.options.getString('race_stage');

      const stats=interaction.options.getString('stats');

      const comboLine=race==='cyborg'&&raceStage==='v3'?`Cyborg V3 Energy Core (T) — activate close to the opponent for lightning-field damage / Instinct pressure → ${result.line}`:result.line;

      const mutation = interaction.options.getString('mutation_or_skin');

      const embedOut = embed(`⚔️ ${result.modeLabel} — ${rank}`, result.rankInfo.color, [

        {name:'Loadout & setup',value:selected.map(x=>`${x.slot.replace('_',' ')}: **${x.value}**`).join('\n')+`\nAccessory: **${accessory}**\nRace: **${race} ${raceStage.toUpperCase()}**\nStats: **${stats}**`+(mutation?`\nMutation / skin: **${resolveItem(mutation,ITEMS.mutations)||mutation}**`: '')},

        {name:'Combo sequence — best synergy only',value:codeLine(comboLine)},

        {name:'Why these moves',value:'The generator uses the best stored pair synergy or a compact opener → conversion route. It intentionally leaves out equipped items that do not improve this combo; keep them for utility or matchup swaps.'},

        {name:'Execution plan',value:result.steps},

        {name:'Playstyle & difficulty',value:`**${result.rankInfo.badge}**\n${result.rankInfo.tip}\n\n${result.notes}`},

        {name:'Instinct / Ken notes',value:result.ken}

      ]).setFooter({text:`${playstyle} • ${latestPatchNote}`});

      return interaction.reply({embeds:[embedOut]});

    }

 

    if (command === 'meta') {

      const data = META_BUILDS[interaction.options.getString('type')];

      const e = embed(`🔥 ${data.name}`,0xe67e22,[

        {name:'Build & baseline stats',value:`${data.build}\nStats: ${data.stats}`},

        {name:'Combo route',value:data.steps},

        {name:'One-line combo',value:codeLine(data.line)},

        {name:'Race / accessory / trinket',value:`Race: ${data.race}\nAccessory: ${data.accessory}\nTrinket: ${data.trinket}`},

        {name:'Execution note',value:data.note}

      ]).setFooter({text:`Last checked ${lastMetaSync} • ${latestPatchNote}`});

      return interaction.reply({embeds:[e]});

    }

 

    if (command === 'updatemeta') {

      await interaction.deferReply();

      await syncBalanceAndMetaFromWeb();

      return interaction.editReply(`Metadata check complete.\n${latestPatchNote}\nLast check: ${lastMetaSync}\n\nNote: external page reachability does not automatically validate or rewrite move data.`);

    }

 

    if (command === 'stats') {

      const main = interaction.options.getString('main');

      const stats = {

        sword:'Melee: Max • Defense: Max • Sword: Max (adjust to your level cap)',

        fruit:'Melee: Max • Defense: Max • Blox Fruit: Max (adjust to your level cap)',

        gun:'Melee: Max • Defense: Max • Gun: Max (specialized build; verify current damage scaling)',

        hybrid:'Melee: Max • Defense: Max • split remaining points between Sword and Blox Fruit'

      };

      return interaction.reply({embeds:[embed(`📊 ${main.toUpperCase()} stat template`,0x3498db,[{name:'Baseline',value:stats[main]},{name:'Reminder',value:'These are templates, not exact point counts. Allocate only up to your current level cap and test against your accessories/race.'}])]});

    }

 

    if (command === 'race') {

      const tips = {

        draco:'Draco: strong pressure and area denial; choose it when you can capitalize on close-range engagements.',

        cyborg:'Cyborg V3 Energy Core (T) is an active close-range lightning-field attack: use it to add damage ticks and Instinct pressure during a confirmed combo window. It is not a long-range opener; opponents can leave its radius. V4 effects are separate.',

        ghoul:'Ghoul: sustain and cooldown-oriented pressure; strongest when you stay active at close range.',

        shark:'Shark: defensive option for surviving burst and resetting neutral.',

        angel:'Angel: aerial control and defensive sustain; useful for controlling vertical space.',

        rabbit:'Rabbit: mobility and chase potential; use speed to force whiffs and reposition.',

        human:'Human: burst-oriented option; best when you can reliably confirm damage.'

      };

      return interaction.reply({embeds:[embed(`🧬 ${interaction.options.getString('name').toUpperCase()} PvP guide`,0x1abc9c,[{name:'Use case',value:tips[interaction.options.getString('name')]}])]});

    }

 

    if (command === 'kenbreak') {

      const routes = [

        {name:'Electric Claw C — Thunderclap and Flash',mastery:'330',note:'Reported as a consistent Instinct breaker; use it as the opener, then confirm the next hit.'},

        {name:'Gravity Blade Z — Dimensional Grasp',mastery:'125',note:'Reported to break Instinct reliably and pull targets into follow-ups.'},

        {name:'Cursed Dual Katana Z — Revolving Ravager (hold)',mastery:'175',note:'The held version is the relevant Instinct-break interaction; a tap is not the same route.'},

        {name:'Godhuman X — Heaven and Earth',mastery:'250',note:'Both versions are reported to break Instinct; the tap can be dodged at the edge.'},

        {name:'Sanguine Art Z — Bloodbane Drain',mastery:'125',note:'Needs a direct hit; do not treat a miss as a break.'},

        {name:'Shark Anchor X — Armor Breaker',mastery:'350',note:'The initial slash is the Instinct-breaking part; confirm the hit before extending.'}

      ];

      const shuffled = [...routes];

      for (let i=shuffled.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]; }

      const chosenRoutes = shuffled.slice(0,3);

      return interaction.reply({embeds:[embed('👁️ Random Instinct-break practice set',0xe84393,[

        {name:'🎲 Your randomized moves this time',value:chosenRoutes.map((r,i)=>`**${i+1}. ${r.name}**\nMastery: ${r.mastery}\n${r.note}`).join('\n\n')},

        {name:'How to practice',value:'Try each opener separately in a safe PvP session. Confirm the hit before extending; if it misses, reset neutral instead of forcing the combo.'},

        {name:'Important accuracy note',value:'These are community-documented Instinct interactions, not guaranteed hits. Move behavior, mastery and balance can change; test in-game after patches. This list is randomized on every command use.'}

      ]).setFooter({text:'Community move table cross-check: 7 Dec 2026 • verify in-game'})]});

    }

 

    if (command === 'challenge') {

      const opponent = interaction.options.getUser('opponent');

      const seconds = interaction.options.getInteger('time_limit');

      if (opponent.bot || opponent.id === interaction.user.id) return interaction.reply({content:'Choose another human server member.',ephemeral:true});

      const id = `${interaction.id}`;

      const deadline = Date.now() + seconds * 1000;

      const session = {id, challenger:interaction.user, opponent, deadline, accepted:false, drafts:new Map(), submissions:new Map(), channelId:interaction.channelId, messageId:null};

      challenges.set(id,session);

      const row = new ActionRowBuilder().addComponents(

        new ButtonBuilder().setCustomId(`challenge:accept:${id}`).setLabel('Accept Challenge').setStyle(ButtonStyle.Success),

        new ButtonBuilder().setCustomId(`challenge:decline:${id}`).setLabel('Decline').setStyle(ButtonStyle.Danger)

      );

      const msg = await interaction.reply({content:`⚔️ ${interaction.user} challenges ${opponent} to a PvP build + combo matchup!\nSubmission window: **${seconds}s** • Deadline: <t:${Math.floor(deadline/1000)}:R>\nIf accepted, both players submit their build and combo using the button.`,components:[row],fetchReply:true});

      session.messageId = msg.id;

      setTimeout(async()=>{

        const current = challenges.get(id);

        if (!current) return;

        challenges.delete(id);

        try {

          const channel = await client.channels.fetch(current.channelId);

          if (current.submissions.size === 2) return;

          const zero = {total:0,buildPart:0,comboScore:0,synergy:0,stun:0,ken:0,mobility:0,meta:0,items:[],combo:{steps:0,mentions:0}};

          const a = current.submissions.get(current.challenger.id);

          const b = current.submissions.get(current.opponent.id);

          const as = a?.score || zero;

          const bs = b?.score || zero;

          const winner = current.submissions.size === 0 ? null

            : as.total === bs.total ? null

            : as.total > bs.total ? current.challenger : current.opponent;

          const breakdown = (name, score, submitted) =>

            `${name}: **${score.total}/100**${submitted ? '' : ' (no submission / forfeit)'} — synergy ${score.synergy}, stun ${score.stun}, Ken ${score.ken}, mobility ${score.mobility}, meta ${score.meta}, item coverage ${score.items.length}`;

          const timeoutEmbed = embed('⏱️ PvP Challenge — Time Expired',0xe67e22,[

            {name:'Outcome',value:winner ? `Winner by submission: **${winner.username}**` : 'No winner — no valid submission or tied score.'},

            {name:`${current.challenger.username} — score breakdown`,value:scoreBreakdownText(as)},

            {name:`${current.opponent.username} — score breakdown`,value:scoreBreakdownText(bs)},

            {name:'Why the result happened',value:!a || !b ? 'A player did not submit before the deadline. This is a forfeit result, not a judgement that the submitted build would win a real fight.' : 'The score is a heuristic comparison, not a live combat simulation.'},

            {name:'Scoring note',value:'An absent submission scores zero. Submitted builds are scored heuristically for synergy, stun/control, likely Instinct pressure, mobility, meta-item presence and completeness; this is not a live combat simulation.'}

          ]);

          await channel.send({embeds:[timeoutEmbed]});

        } catch(e) { console.warn('[Challenge timeout]',e.message); }

      }, seconds * 1000).unref?.();

      return;

    }

 

    if (command === 'counterbuild') {

      const fruitRaw = interaction.options.getString('opponent_fruit');

      const styleRaw = interaction.options.getString('opponent_style');

      const swordRaw = interaction.options.getString('opponent_sword');

      const gunRaw = interaction.options.getString('opponent_gun');

      const fruit = resolveItem(fruitRaw, ITEMS.fruits);

      const style = resolveItem(styleRaw, ITEMS.styles);

      const sword = resolveItem(swordRaw, ITEMS.swords);

      const gun = resolveItem(gunRaw, ITEMS.guns);

      if (!fruit) return interaction.reply({content:'Choose a valid opponent fruit from the autocomplete list.',ephemeral:true});

 

      const race = interaction.options.getString('opponent_race') || 'Not supplied';

      const raceStage = interaction.options.getString('opponent_race_stage') || 'Not supplied';

      const accessory = interaction.options.getString('opponent_accessory') || 'Not supplied';

      const stats = interaction.options.getString('opponent_stats') || 'Not supplied';

      const opponentItems = [fruit, style, sword, gun].filter(Boolean);

      const opponentNames = opponentItems.join(' ');

      const opponentHay = norm(`${opponentNames} ${race} ${raceStage} ${accessory} ${stats}`);

      const has = (...xs) => xs.some(x => opponentHay.includes(norm(x)));

 

      // Predict a likely game plan from each populated slot, rather than pretending

      // the bot knows the opponent's exact inputs or execution.

      const predictionParts = [];

      if (gun && MOVE_DATA.guns[gun]?.stun) predictionParts.push(`Gun check: ${MOVE_DATA.guns[gun].stun}`);

      if (sword && MOVE_DATA.swords[sword]?.opener) predictionParts.push(`Sword catch / pressure: ${MOVE_DATA.swords[sword].opener}`);

      if (fruit && MOVE_DATA.fruits[fruit]) {

        const route = MOVE_DATA.fruits[fruit].ground || MOVE_DATA.fruits[fruit].air || MOVE_DATA.fruits[fruit].slam;

        if (route) predictionParts.push(`Fruit conversion: ${route}`);

      }

      if (style && MOVE_DATA.styles[style]?.chain) predictionParts.push(`Fighting-style extension: ${MOVE_DATA.styles[style].chain}`);

      if (race.toLowerCase() === 'cyborg' && raceStage === 'v3') {

        predictionParts.push('Cyborg V3 Energy Core: likely close-range Energy Core activation for area damage and Instinct pressure during an engage.');

      }

      if (race.toLowerCase() === 'draco' && raceStage === 'v3') predictionParts.push('Draco V3: expect race-skill pressure layered into a close-range engage.');

      const prediction = predictionParts.length

        ? predictionParts.join('\n')

        : 'The bot has no move route stored for the remaining slots. Expect the opponent to open with their most reliable catch, then convert with their fruit; exact move order cannot be inferred from a build alone.';

 

      const trueCounters = [];

      if (fruit === 'Lightning') trueCounters.push('**Rubber is the genuine fruit matchup counter to Lightning/Rumble fruit attacks:** Rubber Body nullifies ordinary Lightning/Rumble fruit damage. Do not overstate this as total immunity—Lightning Z can still stun, and Electric Claw plus Pole (both forms) are exceptions that can still hurt Rubber.');

      if (fruit === 'Rubber') trueCounters.push('**Do not choose Lightning as your main damage source into Rubber.** Rubber Body blocks ordinary Lightning/Rumble fruit attacks; Electric Claw and Pole are exceptions, so they can still be used as parts of a wider setup.');

      if (fruit === 'Blade') trueCounters.push('**Blade is the true sword-damage counter:** its passive makes the user immune to sword attacks. Do not build your win condition around sword damage; prioritize fruit, fighting style and gun damage.');

      if (sword) trueCounters.push(`Opponent has **${sword}** equipped. ${fruit === 'Blade' ? 'Blade Body directly answers the sword-damage slot.' : 'A sword alone does not prove the opponent is sword-main; check their stats before choosing a hard counter.'}`);

      if (fruit === 'Buddha') trueCounters.push('**Buddha matchup:** avoid extended melee trades and predictable close-range approaches. Use mobility, spacing and confirmed control; there is no universal guaranteed fruit counter.');

      if (fruit === 'Portal') trueCounters.push('**Portal matchup:** do not chase through portals or waste cooldowns on travel. Hold space, cover likely re-entry points and punish the actual engage.');

      if (fruit === 'Dough') trueCounters.push('**Dough matchup:** respect its catch/ground-control threat. Keep an escape option and punish a missed grab or long recovery instead of trading into its opener.');

      if (fruit === 'Kitsune' || fruit === 'Tiger' || fruit === 'Dragon' || fruit === 'Yeti') trueCounters.push('**High-mobility / burst matchup:** avoid trading into the opponent’s burst window. Use a defensive race or mobility, force a whiff, then confirm control before extending.');

      if (race.toLowerCase() === 'cyborg' && raceStage === 'v3') trueCounters.push('**Against Cyborg V3 Energy Core:** do not stand beside the opponent while the core is active. Disengage beyond its close-range field, bait the activation, then re-enter after its pressure window.');

 

      // Read the opponent's other slots too: fruit is only one part of the matchup.

      const slotNotes = [];

      if (style) {

        if (['Sanguine Art','Godhuman','Electric Claw','Sharkman Karate','Dragon Talon','Death Step','Superhuman'].includes(style)) {

          slotNotes.push(`**Fighting style (${style}):** expect close-range conversion after a catch. Keep spacing, avoid trading through the full chain, and punish a whiff or recovery.`);

        } else {

          slotNotes.push(`**Fighting style (${style}):** include its range and cooldowns in your spacing; the exact combo depends on which move they open with.`);

        }

      }

      if (sword) {

        slotNotes.push(`**Sword (${sword}):** respect its listed catch/pressure route${MOVE_DATA.swords[sword]?.opener ? ` (${MOVE_DATA.swords[sword].opener})` : ''}. Do not assume the opponent is sword-main unless their stats support it.`);

      }

      if (gun) {

        slotNotes.push(`**Gun (${gun}):** ${MOVE_DATA.guns[gun]?.stun ? `watch for ${MOVE_DATA.guns[gun].stun} as a possible confirm` : 'watch for ranged checks and bait the shot before committing'}.`);

      }

      if (race !== 'Not supplied') {

        slotNotes.push(`**Race (${race} ${raceStage !== 'Not supplied' ? raceStage.toUpperCase() : ''}):** account for its active ability and defensive/mobility value; do not assume race alone determines their combo.`);

      }

      if (accessory !== 'Not supplied') {

        slotNotes.push(`**Accessory (${accessory}):** include its likely stat/utility effect when judging range and damage, but verify the exact modifier in-game.`);

      }

      if (stats !== 'Not supplied') {

        slotNotes.push(`**Stats:** ${stats}. Use this to identify their actual damage main; do not mistake an equipped weapon for their main damage stat.`);

      }

 

      // Full counter-build: each slot has a role and changes when a known hard

      // matchup rule or a clear opponent damage-main clue is present.

      let counter = {

        fruit: 'Ice',

        style: 'Godhuman',

        sword: 'Spikey Trident',

        gun: 'Kabucha',

        race: 'Rabbit',

        accessory: 'Pale Scarf',

        reason: 'Balanced control setup: Ice offers grounded control, Spikey Trident helps convert confirmed catches, Kabucha checks approaches, Godhuman provides close-range conversion, and Rabbit supports repositioning.'

      };

      const opponentIsSwordMain = /(?:^|[^a-z])sword(?:[^a-z]|$)/i.test(stats) && /(?:sword\s*[:=]?\s*(?:2[0-9]{3}|max)|sword\s*main)/i.test(stats);

      if (opponentIsSwordMain && fruit !== 'Blade') {

        counter = {

          fruit:'Blade', style:'Godhuman', sword:'Spikey Trident', gun:'Kabucha',

          race:'Rabbit', accessory:'Pale Scarf',

          reason:'The opponent stats identify Sword as their main damage source. Blade Body is the genuine defensive answer to sword damage; keep your own damage split across fighting style, fruit utility and gun pressure, and use the sword slot for control rather than relying on sword damage.'

        };

      } else if (fruit === 'Lightning') {

        counter = {

          fruit:'Rubber', style:'Godhuman', sword:'Spikey Trident', gun:'Kabucha',

          race:'Rabbit', accessory:'Hunter Cape',

          reason:'Rubber is the actual fruit counter to ordinary Lightning/Rumble fruit attacks. The remaining slots add mobility, a confirmed pull, ranged checking and a reliable fighting-style conversion. Watch for Lightning Z, Electric Claw and Pole exceptions.'

        };

      } else if (fruit === 'Rubber') {

        counter = {

          fruit:'Ice', style:'Electric Claw', sword:'Pole (2nd Form)', gun:'Skull Guitar',

          race:'Rabbit', accessory:'Pale Scarf',

          reason:'Avoid Lightning fruit damage into Rubber. Ice supplies control; Electric Claw and Pole are notable exceptions to Rubber Body, while Skull Guitar can provide a check. Confirm each hit—none is an automatic combo.'

        };

      } else if (fruit === 'Blade' || (sword && /sword/i.test(stats))) {

        counter = {

          fruit:'Ice', style:'Godhuman', sword:'Spikey Trident', gun:'Kabucha',

          race:'Rabbit', accessory:'Pale Scarf',

          reason:'The opponent’s Blade Body makes sword damage a poor win condition for them, not a reason for you to copy their sword. This setup keeps your own damage spread across fruit, style and gun while retaining a sword for control utility.'

        };

      } else if (fruit === 'Portal') {

        counter = {

          fruit:'Ice', style:'Godhuman', sword:'Gravity Cane', gun:'Kabucha',

          race:'Rabbit', accessory:'Pale Scarf',

          reason:'Ice and Gravity Cane give grounded control after a confirmed catch; Kabucha checks an approach and Rabbit helps you reposition. Do not chase Portal movement blindly.'

        };

      } else if (fruit === 'Dough') {

        counter = {

          fruit:'Ice', style:'Sharkman Karate', sword:'Spikey Trident', gun:'Skull Guitar',

          race:'Shark', accessory:'Swan Glasses',

          reason:'A defensive control build intended to interrupt Dough extensions, survive burst and punish a missed catch. Keep Shark defensive value for the opponent’s engage.'

        };

      } else if (['Kitsune','Tiger','Dragon','Yeti'].includes(fruit)) {

        counter = {

          fruit:'Ice', style:'Godhuman', sword:'Shark Anchor', gun:'Kabucha',

          race:'Shark', accessory:'Leviathan Shield',

          reason:'A defensive, control-oriented answer to a burst/mobility loadout: Shark and Leviathan Shield improve survivability, while Ice and Shark Anchor help create a punish window.'

        };

      } else if (fruit === 'Buddha') {

        counter = {

          fruit:'Magma', style:'Godhuman', sword:'Spikey Trident', gun:'Kabucha',

          race:'Rabbit', accessory:'Pale Scarf',

          reason:'Magma provides area pressure while Rabbit helps avoid prolonged close-range trades. Spikey Trident and Kabucha are for confirmed checks, not blind spam.'

        };

      }

 

      const opponentSummary = [

        `Fruit: **${fruit}**`,

        `Fighting style: **${style || 'Not supplied'}**`,

        `Sword: **${sword || 'Not supplied'}**`,

        `Gun: **${gun || 'Not supplied'}**`,

        `Race: **${race} ${raceStage !== 'Not supplied' ? raceStage.toUpperCase() : ''}**`,

        `Accessory: **${accessory}**`,

        `Stats: **${stats}**`

      ].join('\n');

 

      const counterSummary = [

        `Fruit: **${counter.fruit}**`,

        `Fighting style: **${counter.style}**`,

        `Sword: **${counter.sword}**`,

        `Gun: **${counter.gun}**`,

        `Race: **${counter.race}**`,

        `Accessory: **${counter.accessory}**`

      ].join('\n');

 

      const responsePlan = [

        '1. Do not start by throwing every move. Bait the opponent’s opener and keep an escape route.',

        `2. Use **${counter.gun}** or **${counter.sword}** only to confirm a catch; do not fire into their mobility.`,

        `3. Convert with **${counter.fruit}** control, then **${counter.style}** only while the hit is confirmed.`,

        '4. Reset neutral if the opponent escapes. Change the plan if their stats show a different main damage source.'

      ].join('\n');

 

      return interaction.reply({embeds:[embed('🛡️ Full-build counter analysis',0x16a085,[

        {name:'Opponent’s complete build',value:opponentSummary},

        {name:'Predicted combo / likely game plan',value:codeLine(prediction)},

        {name:'True fruit counters and matchup mechanics',value:trueCounters.join('\n\n') || 'No specific hard-counter rule matched. This is a tactical matchup analysis, not a guaranteed counter.'},

        {name:'How each opponent slot changes the matchup',value:slotNotes.join('\n\n') || 'Only the opponent fruit was supplied; add their other slots and stats for a more complete read.'},

        {name:'Your complete recommended counter-build',value:counterSummary},

        {name:'Why each slot was selected',value:counter.reason},

        {name:'How to use the counter-build',value:responsePlan},

        {name:'Important limitations',value:'The prediction is inferred from equipped items and the bot’s stored move routes; it is not the opponent’s actual combo. Matchups, balance, hitboxes and move behavior can change between patches. Check the opponent’s stats and adapt before treating a recommendation as definitive.'}

      ])]});

    }

 

  } catch (error) {

    console.error(`[Interaction ${interaction.commandName || interaction.customId || 'unknown'}]`,error);

    const message = 'Something went wrong while processing that interaction. Please try again.';

    try {

      if (interaction.deferred || interaction.replied) await interaction.followUp({content:message,ephemeral:true});

      else await interaction.reply({content:message,ephemeral:true});

    } catch (replyError) { console.error('[Interaction reply failed]',replyError.message); }

  }

});

 

async function publishChallengeResultIfReady(session) {

  if (session.submissions.size < 2) return;

  challenges.delete(session.id);

  const a = session.submissions.get(session.challenger.id);

  const b = session.submissions.get(session.opponent.id);

  a.score=scoreSubmission(a,b); b.score=scoreSubmission(b,a);

  const winner = a.score.total === b.score.total ? null : a.score.total > b.score.total ? session.challenger : session.opponent;

  const scoreLines = (label, s) => `${label}: **${s.total}/100** — synergy ${s.synergy}, stun ${s.stun}, Ken ${s.ken}, mobility ${s.mobility}, meta ${s.meta}, item coverage ${s.items.length}`;

  const result = embed('🏆 PvP Challenge Results',0xf1c40f,[

    {name:'Outcome',value:winner ? `Winner: **${winner.username}**` : 'Draw — both builds scored equally.'},

    {name:`${session.challenger.username} — score breakdown`,value:scoreBreakdownText(a.score)},

    {name:`${session.opponent.username} — score breakdown`,value:scoreBreakdownText(b.score)},

    {name:'Why the winner won',value:winner ? explainWinner(a,b,winner.id === session.challenger.id ? 'A' : 'B') : 'No winner: the heuristic scores were tied.'},

    {name:'Builds & setup submitted',value:`**${session.challenger.username}:** ${a.build.slice(0,160)}\nCombo: ${a.combo.slice(0,160)}\nAccessory: ${a.accessory} • Race: ${a.race} • Stats: ${a.stats}\n\n**${session.opponent.username}:** ${b.build.slice(0,160)}\nCombo: ${b.combo.slice(0,160)}\nAccessory: ${b.accessory} • Race: ${b.race} • Stats: ${b.stats}`},

    {name:'Why the score differed',value:'Scores compare the submitted build AND the actual combo. Combo points reward a clear opener, useful extension, finisher, explanation of what moves do, matchup awareness and efficient sequencing. This remains a text-based heuristic: the bot cannot verify hitboxes, timing, damage, aim, ping or player execution.'}

  ]);

  try {

    const channel = await client.channels.fetch(session.channelId);

    await channel.send({embeds:[result]});

  } catch (err) { console.error('[Challenge result publish]',err.message); }

}

 

client.on(Events.Error, error => console.error('[Discord client error]',error));

process.on('unhandledRejection', error => console.error('[Unhandled rejection]',error));

process.on('uncaughtException', error => {

  console.error('[Uncaught exception]',error);

  // Do not silently continue after an unknown fatal state.

  process.exitCode = 1;

});

 

client.login(TOKEN).catch(error => {

  console.error('Discord login failed:',error.message);

  process.exit(1);

});

 

process.on('SIGINT', () => {

  console.log('Shutting down...');

  server.close();

  client.destroy();

  process.exit(0);

});

process.on('SIGTERM', () => {

  server.close();

  client.destroy();

  process.exit(0);

});
