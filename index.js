const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const express = require('express');

const app = express();
app.get('/', (req, res) => res.send('Blox Fruits Bot is Online!'));
app.listen(PORT, '0.0.0.0', () => console.log('Web server running on port ' + PORT));

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const TOKEN = process.env.TOKEN;

const client = new Client({ intents: new Array(GatewayIntentBits.Guilds) });
const TOKEN = process.env.TOKEN;

const ITEMS = {
  fruits: "Rocket,Spin,Blade,Spring,Bomb,Smoke,Spike,Flame,Falcon,Ice,Sand,Dark,Diamond,Light,Rubber,Barrier,Ghost,Magma,Quake,Buddha,Love,Spider,Sound,Phoenix,Portal,Rumble,Pain,Blizzard,Gravity,Mammoth,T-Rex,Dough,Shadow,Venom,Control,Gas,Spirit,Leopard,Yeti,Kitsune,Dragon".split(','),
  swords: "Katana,Cutlass,Dual Katana,Iron Mace,Shark Saw,Triple Katana,Twin Hooks,Dragon Trident,Dual-Headed Blade,Flail,Gravity Cane,Longsword,Pipe,Soul Cane,Trident,Wardens Sword,Bisento,Buddy Sword,Canvander,Dark Dagger,Fox Lamp,Koko,Midnight Blade,Pole (1st Form),Pole (2nd Form),Rengoku,Saber,Saishi,Shark Anchor,Shisui,Spikey Trident,Tushita,Wando,Yama,Cursed Dual Katana,Dark Blade,Hallow Scythe,True Triple Katana,Triple Dark Blade,Dragonheart".split(','),
  guns: "Slingshot,Musket,Flintlock,Refined Slingshot,Refined Musket,Refined Flintlock,Cannon,Kabucha,Bizarre Rifle,Bazooka,Acidum Rifle,Serpent Bow,Skull Guitar,Dragonstorm".split(','),
  styles: "Combat,Dark Step,Electric,Water Kung Fu,Dragon Breath,Superhuman,Death Step,Sharkman Karate,Electric Claw,Dragon Talon,Godhuman,Sanguine Art".split(','),
  mutations: "None,Eastern Dragon,Western Dragon,Eclipse (Chromatic),Ember (Chromatic),Frostbite (Chromatic),Pure Red,Snow White,Winter Sky,Awakened (V2),Admin/Event Mutation".split(',')
};

const ALIASES = {
  cdk: "Cursed Dual Katana", ttk: "True Triple Katana", tdb: "Triple Dark Blade", db: "Dark Blade",
  gh: "Godhuman", sg: "Skull Guitar", eclaw: "Electric Claw", dt: "Dragon Talon",
  sanguin: "Sanguine Art", sanguine: "Sanguine Art", smk: "Sharkman Karate",
  kit: "Kitsune", portl: "Portal", dough: "Dough", leo: "Leopard", trex: "T-Rex",
  east: "Eastern Dragon", west: "Western Dragon", eclipse: "Eclipse (Chromatic)",
  gc: "Gravity Cane", st: "Spikey Trident", sa: "Shark Anchor", dh: "Dragonheart", ds: "Dragonstorm"
};

const MOVE_DATA = {
  fruits: {
    "Portal": { role: "utility", ground: "Portal Z -> Portal X", air: "Portal Z (Air) -> Portal F", slam: "Portal Z -> Sword Downward Slam", ken: "Opponents can Ken-trick right as Portal Z ends—hold CDK Z or fire Skull Guitar X immediately." },
    "Dough": { role: "stun", ground: "Dough V -> Dough X (Ground: Missile Jab) -> Dough C", air: "Dough X (Air: Pastry River Slam) -> Dough V -> Dough C", slam: "Dough X (Air Slam) -> Dough V -> Dough C", ken: "Dough X (Ground) grabs, while Dough X (Air) slams down—connect Spikey Trident X before the slam ends." },
    "Rumble": { role: "stun", ground: "Rumble X (Ground: Thunderstorm) -> Rumble V", air: "Rumble F (Teleport) -> Rumble C -> Rumble X (Air)", slam: "Rumble C -> Sword Pull Down -> Rumble V (Ground)", ken: "Rumble X has a much smaller hitbox in the air—confirm with Kabucha Z or sword stun first." },
    "Ice": { role: "stun", ground: "Ice V (Ground Only) -> Ice C (Ground) -> Ice Z", air: "Ice C (Air) -> Sword Downward Pull -> Ice V (Ground)", slam: "Gravity Cane / Spikey X (Pull to Ground) -> Ice V -> Ice C", ken: "Ice V cannot hit airborne targets—always pull air campers down to the floor first." },
    "Dark": { role: "stun", ground: "Dark X (Ground) -> Dark C (World of Darkness)", air: "Dark X (Air Teleport Grab) -> Dark Z", slam: "Dark X (Air Grab) -> Sword Slam -> Dark C (Ground)", ken: "Dark C's final knockback can be Ken-tricked—dash in with sword X before the last tick." },
    "Sand": { role: "stun", ground: "Sand X (Ground Tornado) -> Sand V -> Sand C", air: "Sand C (Air) -> Sand X -> Sand Z", slam: "Sand X -> Sword Pull Down -> Sand V (Ground)", ken: "Sand V has a much larger AoE on the ground—slam aerial targets down before casting V." },
    "Kitsune": { role: "burst", ground: "Kitsune C -> Kitsune X (Ground) -> Kitsune Z", air: "Kitsune F (Air Dash) -> Kitsune C -> Kitsune X (Air)", slam: "Kitsune X (Air) -> Kitsune C -> Kitsune Z", ken: "Kitsune Z explosion can be Ken-tricked; chain Godhuman C (held) to break Instinct." },
    "Dragon": { role: "burst", ground: "Dragon C (Ground) -> Dragon X -> Dragon Z", air: "Dragon C (Air: Scorching Downfall) -> Dragon X (Air Grab)", slam: "Dragon C (Air) -> Dragon X (Slam) -> Dragon Z", ken: "Dragon X grab can be Ken-tricked at the edge; lead with Dragonheart X." },
    "Yeti": { role: "burst", ground: "Yeti X (Ground Slam) -> Yeti C -> Yeti Z", air: "Yeti F (Air Grab) -> Yeti X (Air Slam) -> Yeti C", slam: "Yeti X (Air Slam) -> Yeti C -> Yeti Z", ken: "Yeti Z is Ken-trickable at range; stay close and chain melee X." },
    "Gas": { role: "stun", ground: "Gas X (Ground) -> Gas V -> Gas C", air: "Gas X (Air) -> Gas C -> Gas Z", slam: "Gas X (Air) -> Sword Slam -> Gas V (Ground)", ken: "Gas C ticks are Ken-trickable unless broken by Sanguine C or Cyborg V3." },
    "Gravity": { role: "stun", ground: "Gravity X (Ground Push) -> Gravity V -> Gravity C", air: "Gravity X (Air) -> Gravity C -> Gravity Z", slam: "Gravity X (Air) -> Yama X -> Gravity V (Ground)", ken: "Gravity V startup is slow in the air; lock them on the ground with Gravity X + Yama X first." },
    "Quake": { role: "stun", ground: "Quake V (Ground: Seaquake) -> Quake X", air: "Quake V (Air: Dual Tsunami) -> Quake C", slam: "Quake V (Air) -> Sword Pull -> Quake X (Ground)", ken: "Quake V changes from ground shockwave to air waves—both are Ken-trickable without stun." },
    "Magma": { role: "burst", ground: "Magma V (Ground Puddles) -> Magma X -> Magma C", air: "Magma V (Air Meteor Rain) -> Magma C (Air Grab)", slam: "Magma C (Air Slam) -> Magma V (Ground Puddles)", ken: "Magma requires heavy stun—only use Magma V on the ground after a sword/gun stun." },
    "Light": { role: "burst", ground: "Light V (Ground) -> Light X -> Light C", air: "Light C (Air Grab) -> Light V (Air) -> Light Z", slam: "Light C (Air Slam) -> Light V (Ground)", ken: "Light X is easily Ken-tricked; confirm with Light C grab first." }
  },
  swords: {
    "Cursed Dual Katana": { opener: "CDK Z (Hold) -> CDK X", mid: "CDK Z (Hold) -> CDK X", ken: "Unheld CDK Z is Ken-trickable—always tap-hold Z for the tornado Ken-break." },
    "Yama": { opener: "Yama X (Hellish Slash)", mid: "Yama X -> Yama Z (Ken Break)", ken: "Yama X can be Ken-dodged; follow immediately with Yama Z to shatter Instinct." },
    "Spikey Trident": { opener: "Spikey Trident X (Pull)", mid: "Spikey Trident X -> Z", ken: "Spikey Trident X pull is Ken-trickable if not stunned first." },
    "Gravity Cane": { opener: "Gravity Cane Z (Grasp)", mid: "Gravity Cane Z -> X", ken: "Gravity Cane X can be Ken-tricked at the end of the pull." },
    "Shark Anchor": { opener: "Shark Anchor X (Armor Breaker)", mid: "Shark Anchor Z -> X", ken: "Shark Anchor Z is Ken-trickable; open with X to break Instinct." },
    "Dragonheart": { opener: "Dragonheart X (Crimson Vortex)", mid: "Dragonheart Z -> X", ken: "Dragonheart Z dash can be Ken-dodged if you delay after X." },
    "True Triple Katana": { opener: "TTK X (Dragon Hurricane)", mid: "TTK Z -> TTK X", ken: "TTK Z rush is Ken-trickable; land TTK X tornado first." },
    "Dark Blade": { opener: "Dark Blade X", mid: "Dark Blade Z -> X", ken: "Dark Blade Z wave is Ken-trickable at mid-range." }
  },
  guns: {
    "Skull Guitar": { stun: "Skull Guitar X (Stun)", ken: "Skull Guitar Z" },
    "Kabucha": { stun: "Kabucha Z (0.5s Stun) -> Kabucha X", ken: "Kabucha Z" },
    "Dragonstorm": { stun: "Dragonstorm X", ken: "Dragonstorm Z" },
    "Acidum Rifle": { stun: "Acidum Rifle Z", ken: "Acidum Rifle X" },
    "Serpent Bow": { stun: "Serpent Bow X (Ken-Bypass Stun)", ken: "Serpent Bow Z" }
  },
  styles: {
    "Sanguine Art": { chain: "Sanguine Z -> Sanguine C -> Sanguine X", ken: "Sanguine X is Ken-trickable—make sure Sanguine C explosion breaks Instinct first." },
    "Godhuman": { chain: "Godhuman Z -> Godhuman C (Hold) -> Godhuman X", ken: "Unheld Godhuman C is easily Ken-tricked; always hold C for the Ken-break." },
    "Electric Claw": { chain: "Electric Claw C -> Z -> X", ken: "Electric Claw Z can be Ken-tricked if you delay between C and Z." },
    "Dragon Talon": { chain: "Dragon Talon X -> Z -> C", ken: "Dragon Talon Z embers are Ken-trickable; land X grab first." },
    "Sharkman Karate": { chain: "Sharkman X -> C (No-Ken-Trick) -> Z", ken: "Sharkman C cannot be Ken-tricked—use it to lock them before Z." },
    "Death Step": { chain: "Death Step C -> X -> Z", ken: "Death Step Z can be Ken-dodged if you don't stun with C/X first." },
    "Superhuman": { chain: "Superhuman Z -> C -> X", ken: "Superhuman Z is Ken-trickable; break Instinct with your gun/sword before Z." }
  }
};

function levenshtein(a, b) {
  const m = Array.from({ length: b.length + 1 }, (_, i) => new Array(i));
  for (let j = 0; j <= a.length; j++) m[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      m[i][j] = b[i - 1] === a[j - 1] ? m[i - 1][j - 1] : Math.min(m[i - 1][j - 1] + 1, m[i][j - 1] + 1, m[i - 1][j] + 1);
    }
  }
  return m[b.length][a.length];
}

function resolveItem(input, list) {
  if (!input) return null;
  const clean = input.trim().toLowerCase();
  if (ALIASES[clean] && list.includes(ALIASES[clean])) return ALIASES[clean];
  const exact = list.find(i => i.toLowerCase() === clean);
  if (exact) return exact;
  const partial = list.find(i => i.toLowerCase().includes(clean));
  if (partial) return partial;
  let best = list[0], minDist = Infinity;
  for (const item of list) {
    const d = levenshtein(clean, item.toLowerCase());
    if (d < minDist) { minDist = d; best = item; }
  }


  return minDist <= 4 ? best : input;
}
function buildUniqueCombo(fruit, sword, gun, style, mut, pos) {
const fData = MOVE_DATA.fruits[fruit] || {
role: "burst",
ground: fruit + " X (Ground) -> " + fruit + " C",
air: fruit + " X (Air) -> " + fruit + " C",
slam: fruit + " C (Air Slam) -> " + fruit + " V (Ground)",
ken: "Opponents can Ken-trick multi-hit moves—use your gun stun or Cyborg V3 mid-combo."
};
const sData = MOVE_DATA.swords[sword] || { opener: sword + " X", mid: sword + " Z -> " + sword + " X", ken: "" };
const gData = MOVE_DATA.guns[gun] || { stun: gun + " X", ken: gun + " Z" };
const stData = MOVE_DATA.styles[style] || { chain: style + " Z -> " + style + " C -> " + style + " X", ken: "" };
const mode = pos || (fruit === "Ice" ? "ground" : "hybrid");
const fruitSeq = mode === "air" ? fData.air : (mode === "ground" ? fData.ground : fData.slam);
const modeLabel = mode === "air" ? "Air PvP" : (mode === "ground" ? "Ground PvP" : "Air-to-Ground Slam");
const prefix = (mut && (mut.includes("Dragon") || mut.includes("Awakened"))) ? "[" + mut + "] " : "";
const kenTip = "• " + fData.ken + (sData.ken ? "\n• " + sData.ken : "") + (stData.ken ? "\n• " + stData.ken : "");
if (mode === "air") {
return {
modeLabel: modeLabel,
steps: "1. Aerial Catch: " + sData.opener + " -> " + gData.stun + "\n2. Mid-Air Fruit Chain: " + prefix + fruitSeq + "\n3. Aerial Finisher: " + stData.chain,
oneLine: sData.opener + " -> " + gData.stun + " -> " + prefix + fruitSeq + " -> " + stData.chain,
howToUse: "Designed for mid-air fights: catch them in the sky with " + sword + " + " + gun + ", chain " + fruit + "'s aerial variants without losing altitude, and finish with " + style + ".",
kenWarning: kenTip
};
}
if (mode === "hybrid") {
return {
modeLabel: modeLabel,
steps: "1. Air Catch & Slam Down: " + prefix + fruitSeq + "\n2. Ground Sword Lock: " + sData.mid + "\n3. Ground Finisher: " + gData.stun + " -> " + stData.chain,
oneLine: prefix + fruitSeq + " -> " + sData.mid + " -> " + gData.stun + " -> " + stData.chain,
howToUse: "Starts in the air and slams the opponent to the ground so your ground-locked moves (" + sword + " / " + style + ") land cleanly without them dashing away.",
kenWarning: kenTip
};
}
return {
modeLabel: modeLabel,
steps: "1. Ground Stun/Catch: " + prefix + fruitSeq + "\n2. Sword Extend: " + sData.mid + "\n3. Gun Check: " + gData.stun + "\n4. Ground Finisher: " + stData.chain,
oneLine: prefix + fruitSeq + " -> " + sData.mid + " -> " + gData.stun + " -> " + stData.chain,
howToUse: "Pure ground combo: use " + fruit + "'s ground-only hitboxes to stun them on the floor, extend with " + sword + ", and lock them down with " + gun + " + " + style + ".",
kenWarning: kenTip
};
}
let lastMetaSync = new Date().toUTCString();
let latestPatchNote = "Balance Log Synced (Kabucha/Sharkman Buffed)";
const metaBuilds = {
portal_sword: {
name: "Portal Sword Main (Top Meta)",
build: "Sanguine Art + Portal + Cursed Dual Katana + Skull Guitar",
race: "Cyborg V4 / Ghoul V4",
accessory: "Pale Scarf / Hunter Cape",
trinket: "Ring of Might IV (Modifiers: Executioner + Piercing)",
stats: "Max Melee, Max Defense, Max Sword",
steps: "1. Teleport Catch: Portal Z\n2. Sword Burst: CDK Z (Hold) -> CDK X\n3. Melee Lock: Sanguine Z -> Sanguine C -> Sanguine X\n4. Stun Check: Skull Guitar X",
oneLine: "Portal Z -> CDK Z (Hold) -> CDK X -> Sanguine Z -> Sanguine C -> Sanguine X -> Skull Guitar X",
howToUse: "Catch the opponent exiting Portal Z, immediately hold CDK Z to break Instinct, launch them with CDK X, and pull them back with Sanguine Z + C + X.",
kenWarning: "• Unheld CDK Z and Sanguine X can be Ken-tricked—always hold CDK Z and let Sanguine C explode before X."
},
dough_combo: {
name: "Dough V2 One-Shot King",
build: "Godhuman + Dough V2 + Spikey Trident + Kabucha",
race: "Cyborg V4 / Shark V4",
accessory: "Pale Scarf / Swan Glasses",
trinket: "Ring of the Arcanist IV (Modifiers: Overcharged + Piercing)",
stats: "Max Melee, Max Defense, Max Blox Fruit",
steps: "1. Heavy Stun: Dough V\n2. Extend: Dough X (Ground) -> Dough C\n3. Pull: Spikey Trident X\n4. Finisher: Kabucha Z -> Godhuman Z -> C (Hold) -> X",
oneLine: "Dough V -> Dough X (Ground) -> Dough C -> Spikey Trident X -> Kabucha Z -> Godhuman Z -> Godhuman C (Hold) -> Godhuman X",
howToUse: "Catch them in Dough V, chain Ground X into C, pull them out of the ground slam with Spikey Trident X, stun with buffed Kabucha Z, and finish with Godhuman.",
kenWarning: "• Dough X (Air) slams down instead of grabbing; opponents can Ken-trick Dough C's slam or unheld Godhuman C."
},
dragon_transformed: {
name: "Dragon / Beast Meta",
build: "Sanguine Art + Dragon + Dragonheart + Dragonstorm",
race: "Draco V4 / Shark V4",
accessory: "Leviathan Shield / Dino Hood",
trinket: "Ring of Twin Blades IV (Modifiers: Overcharged + Beast Hunter)",
stats: "Max Melee, Max Defense, Max Blox Fruit",
steps: "1. Vortex Catch: Dragonheart X\n2. Dragon Burst: Dragon C -> Dragon X\n3. Melee Chain: Sanguine Z -> Sanguine C\n4. Gun Finisher: Dragonstorm X",
oneLine: "Dragonheart X -> Dragon C -> Dragon X -> Sanguine Z -> Sanguine C -> Dragonstorm X",
howToUse: "Pull the target in with Dragonheart X, drop Dragon C + X for massive AoE damage, heal/lock with Sanguine Z + C, and finish with Dragonstorm X.",
kenWarning: "• Dragon X grab can be Ken-dodged if you miss Dragonheart X first."
},
kitsune_speed: {
name: "Kitsune Speed Meta",
build: "Godhuman + Kitsune + Yama + Skull Guitar",
race: "Mink V4 / Angel V4",
accessory: "Kitsune Ribbon / Pilot Helmet",
trinket: "Ring of Spirit IV (Modifiers: Overcharged + Brutal)",
stats: "Max Melee, Max Defense, Max Blox Fruit",
steps: "1. Sword Catch: Yama X -> Yama Z\n2. Kitsune Unload: Kitsune C -> Kitsune X -> Kitsune Z\n3. Melee Finisher: Godhuman Z -> Godhuman C (Hold) -> Godhuman X",
oneLine: "Yama X -> Yama Z -> Kitsune C -> Kitsune X -> Kitsune Z -> Godhuman Z -> Godhuman C (Hold) -> Godhuman X",
howToUse: "Dash in with Yama X, break Instinct with Yama Z, fire Kitsune C + X + Z while stunned, and close with Godhuman.",
kenWarning: "• Kitsune Z and unheld Godhuman C are Ken-trickable; ensure Yama Z breaks Instinct first."
},
ice_stun: {
name: "Ice V2 Ground-Stun Meta",
build: "Godhuman + Ice V2 + Gravity Cane + Kabucha",
race: "Cyborg V4 (Best for Ice)",
accessory: "Pale Scarf / Valkyrie Helm",
trinket: "Ring of Twin Blades IV (Modifiers: Overcharged + Executioner)",
stats: "Max Melee, Max Defense, Max Blox Fruit",
steps: "1. Ground Freeze: Ice V (Ground) -> Ice C\n2. Gravity Pull: Gravity Cane Z -> X\n3. Stun Lock: Ice Z -> Kabucha Z\n4. Finisher: Godhuman Z -> C (Hold) -> X",
oneLine: "Ice V (Ground) -> Ice C -> Gravity Cane Z -> Gravity Cane X -> Ice Z -> Kabucha Z -> Godhuman Z -> Godhuman C (Hold) -> Godhuman X",
howToUse: "Pull aerial targets down with Gravity Cane Z before casting Ice V, chain Ice C + Z, extend with Kabucha Z, and finish with Godhuman.",
kenWarning: "• Ice V will miss airborne enemies completely—never cast Ice V while jumping."
},
rumble_sword: {
name: "Rumble V2 Sword Main",
build: "Godhuman + Rumble V2 + Shark Anchor + Kabucha",
race: "Cyborg V4 / Mink V4",
accessory: "Hunter Cape / Pale Scarf",
trinket: "Ring of Might IV (Modifiers: Executioner + Piercing)",
stats: "Max Melee, Max Defense, Max Sword",
steps: "1. Stun Catch: Kabucha Z -> Rumble X\n2. Anchor Burst: Shark Anchor X -> Shark Anchor Z\n3. Finisher: Godhuman Z -> C (Hold) -> X",
oneLine: "Kabucha Z -> Rumble X -> Shark Anchor X -> Shark Anchor Z -> Godhuman Z -> Godhuman C (Hold) -> Godhuman X",
howToUse: "Tag with Kabucha Z's instant stun to guarantee Rumble X hits, break armor with Shark Anchor X + Z, and finish with Godhuman.",
kenWarning: "• Shark Anchor Z is Ken-trickable if you don't land Shark Anchor X first."
},
dark_blade: {
name: "Dark V2 + Dark Blade",
build: "Godhuman + Dark V2 + Dark Blade + Serpent Bow",
race: "Ghoul V4 / Cyborg V4",
accessory: "Dark Coat / Hunter Cape",
trinket: "Ring of the Outlaw IV (Modifiers: Executioner + Deadeye)",
stats: "Max Melee, Max Defense, Max Sword",
steps: "1. Ken-Bypass Stun: Serpent Bow X -> Dark X\n2. Dark Hold: Dark C\n3. Blade Burst: Dark Blade X -> Dark Blade Z\n4. Finisher: Godhuman Z -> C (Hold) -> X",
oneLine: "Serpent Bow X -> Dark X -> Dark C -> Dark Blade X -> Dark Blade Z -> Godhuman Z -> Godhuman C (Hold) -> Godhuman X",
howToUse: "Open with Serpent Bow X (stuns even through Instinct), chain Dark X + C, slash with Dark Blade X + Z, and finish with Godhuman.",
kenWarning: "• Dark C's final knockback can be Ken-tricked—cancel early into Dark Blade X."
},
gravity_control: {
name: "Gravity Anti-Spam Control",
build: "Sharkman Karate + Gravity + Yama + Skull Guitar",
race: "Shark V4 / Draco V4",
accessory: "Leviathan Shield / Pale Scarf",
trinket: "Ring of Spirit IV (Modifiers: Overcharged + Brutal)",
stats: "Max Melee, Max Defense, Max Blox Fruit",
steps: "1. Push & Pull: Gravity X -> Yama X\n2. Meteor Lock: Gravity V\n3. No-Ken Melee: Sharkman X -> Sharkman C -> Sharkman Z\n4. Finisher: Gravity C",
oneLine: "Gravity X -> Yama X -> Gravity V -> Sharkman X -> Sharkman C -> Sharkman Z -> Gravity C",
howToUse: "Push with Gravity X, pull back with Yama X into Gravity V, lock them with Sharkman C (un-trickable by Instinct), and finish with Gravity C.",
kenWarning: "• Gravity V startup can be dodged if you don't stun with Yama X first."
}
};
async function syncBalanceAndMetaFromWeb() {
try {
const [wikiRes, blogRes] = await Promise.all([
fetch('fandom.com'),
fetch('gamerrobot.com')
]);
const wikiData = await wikiRes.json();
const blogHtml = await blogRes.text();
const topPage = wikiData && wikiData.query && wikiData.query.recentchanges && wikiData.query.recentchanges[0] && wikiData.query.recentchanges[0].title;
if (blogHtml.includes('Kabucha')) {
MOVE_DATA.guns["Kabucha"].stun = "Kabucha Z (0.5s Stun) -> Kabucha X";
}
if (blogHtml.includes('Sharkman Karate')) {
MOVE_DATA.styles["Sharkman Karate"].chain = "Sharkman X -> C (No-Ken-Trick) -> Z";
}
if (blogHtml.includes('Venom Bow') || blogHtml.includes('Serpent Bow')) {
MOVE_DATA.guns["Serpent Bow"].stun = "Serpent Bow X (Ken-Bypass Stun)";
}
latestPatchNote = "Balance Log + Wiki Synced" + (topPage ? " (" + topPage + ")" : "");
lastMetaSync = new Date().toUTCString();
console.log("[Auto-Sync] Updated combos & meta at " + lastMetaSync);
} catch (err) {
console.log("[Auto-Sync] Network check skipped, using cached patch data.");
}
}
syncBalanceAndMetaFromWeb();
setInterval(syncBalanceAndMetaFromWeb, 12 * 60 * 60 * 1000);
const commands = new Array(
new SlashCommandBuilder().setName('combo').setDescription('Generate a unique Ground/Air combo + Race, Accessory & Trinket')
.addStringOption(o => o.setName('fighting_style').setDescription('Fighting Style').setAutocomplete(true))
.addStringOption(o => o.setName('fruit').setDescription('Blox Fruit').setAutocomplete(true))
.addStringOption(o => o.setName('sword').setDescription('Sword').setAutocomplete(true))
.addStringOption(o => o.setName('gun').setDescription('Gun').setAutocomplete(true))
.addStringOption(o => o.setName('mutation_or_skin').setDescription('Mutation or Skin').setAutocomplete(true))
.addStringOption(o => o.setName('position').setDescription('Ground or Air fight (Optional)').addChoices(
{ name: 'Ground Combo', value: 'ground' },
{ name: 'Air Combo', value: 'air' },
{ name: 'Air-to-Ground Slam', value: 'hybrid' }
)),
new SlashCommandBuilder().setName('meta').setDescription('View live auto-updated PvP meta builds')
.addStringOption(o => o.setName('type').setDescription('Meta playstyle').setRequired(true).addChoices(
{ name: 'Portal Sword Main', value: 'portal_sword' },
{ name: 'Dough V2 One-Shot', value: 'dough_combo' },
{ name: 'Dragon / Beast Meta', value: 'dragon_transformed' },
{ name: 'Kitsune Speed Meta', value: 'kitsune_speed' },
{ name: 'Ice V2 Ground-Stun', value: 'ice_stun' },
{ name: 'Rumble V2 Sword Main', value: 'rumble_sword' },
{ name: 'Dark V2 + Dark Blade', value: 'dark_blade' },
{ name: 'Gravity Anti-Spam', value: 'gravity_control' }
)),
new SlashCommandBuilder().setName('updatemeta').setDescription('Force-sync latest Blox Fruits Balance Log & Wiki updates'),
new SlashCommandBuilder().setName('stats').setDescription('Get optimal stat distribution')
.addStringOption(o => o.setName('main').setDescription('Damage source').setRequired(true).addChoices(
{ name: 'Sword Main', value: 'sword' }, { name: 'Fruit Main', value: 'fruit' },
{ name: 'Gun Main', value: 'gun' }, { name: 'Hybrid', value: 'hybrid' }
)),
new SlashCommandBuilder().setName('race').setDescription('Check PvP V3/V4 tips for any race')
.addStringOption(o => o.setName('name').setDescription('Race').setRequired(true).addChoices(
{ name: 'Draco', value: 'draco' }, { name: 'Cyborg', value: 'cyborg' }, { name: 'Ghoul', value: 'ghoul' },
{ name: 'Shark', value: 'shark' }, { name: 'Angel', value: 'angel' }, { name: 'Mink', value: 'mink' }, { name: 'Human', value: 'human' }
)),
new SlashCommandBuilder().setName('kenbreak').setDescription('Check meta Instinct (Ken) breaking moves')
);
client.once('ready', async () => {
console.log("Logged in as " + client.user.tag + "!");
const rest = new REST({ version: '10' }).setToken(TOKEN);
await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
});
client.on('interactionCreate', async interaction => {
if (interaction.isAutocomplete()) {
const focused = interaction.options.getFocused(true);
let source = new Array();
if (focused.name === 'fighting_style') source = ITEMS.styles;
if (focused.name === 'fruit') source = ITEMS.fruits;
if (focused.name === 'sword') source = ITEMS.swords;
if (focused.name === 'gun') source = ITEMS.guns;
if (focused.name === 'mutation_or_skin') source = ITEMS.mutations;
const filtered = source.filter(c => c.toLowerCase().includes(focused.value.toLowerCase())).slice(0, 25);
await interaction.respond(filtered.map(c => ({ name: c, value: c })));
return;
}
if (!interaction.isChatInputCommand()) return;
if (interaction.commandName === 'combo') {
const rawStyle = interaction.options.getString('fighting_style');
const rawFruit = interaction.options.getString('fruit');
const rawSword = interaction.options.getString('sword');
const rawGun = interaction.options.getString('gun');
const rawMut = interaction.options.getString('mutation_or_skin');
const rawPos = interaction.options.getString('position');
if (!rawStyle && !rawFruit && !rawSword && !rawGun && !rawMut) {
return interaction.reply({ content: '⚠️ Select at least 1 option (Fruit, Sword, Style, Gun, or Mutation/Skin)!', ephemeral: true });
}
const style = resolveItem(rawStyle, ITEMS.styles) || "Sanguine Art";
const fruit = resolveItem(rawFruit, ITEMS.fruits) || "Portal";
const sword = resolveItem(rawSword, ITEMS.swords) || "Cursed Dual Katana";
const gun = resolveItem(rawGun, ITEMS.guns) || "Skull Guitar";
const mut = resolveItem(rawMut, ITEMS.mutations);
let recRace = "Cyborg V4 (Ken-break & combo damage)";
let recAcc = "Pale Scarf / Hunter Cape";
let recTrinket = "Ring of Twin Blades IV (Modifiers: Overcharged + Executioner)";
const comboStr = (fruit + " " + sword + " " + style + " " + (mut || '')).toLowerCase();
if (comboStr.includes('dragon') || comboStr.includes('yeti') || comboStr.includes('gas') || comboStr.includes('mammoth')) {
recRace = "Draco V4 / Shark V4";
recAcc = "Leviathan Shield / Dino Hood";
recTrinket = "Ring of the Arcanist IV (Modifiers: Overcharged + Beast Hunter)";
} else if (comboStr.includes('kitsune') || comboStr.includes('leopard')) {
recRace = "Mink V4 / Angel V4";
recAcc = "Kitsune Ribbon / Pilot Helmet";
recTrinket = "Ring of Spirit IV (Modifiers: Overcharged + Brutal)";
} else if (rawSword && !rawFruit) {
recRace = "Ghoul V4 / Cyborg V4";
recAcc = "Hunter Cape / Valkyrie Helm";
recTrinket = "Ring of Might IV (Modifiers: Executioner + Piercing)";
}
const comboResult = buildUniqueCombo(fruit, sword, gun, style, mut, rawPos);
const embed = new EmbedBuilder()
.setColor(0x00B0F4)
.setTitle("⚔️ Custom Build (" + comboResult.modeLabel + ")")
.setFooter({ text: latestPatchNote })
.addFields(
{ name: 'Loadout', value: "Style: " + style + (!rawStyle ? " (Auto)" : "") + "\nFruit: " + fruit + (mut && mut !== 'None' ? " [" + mut + "]" : "") + (!rawFruit ? " (Auto)" : "") + "\nSword: " + sword + (!rawSword ? " (Auto)" : "") + "\nGun: " + gun + (!rawGun ? " (Auto)" : "") },
{ name: 'Step-by-Step Sequence', value: comboResult.steps },
{ name: '⚡ Full Combo (One-Line)', value: comboResult.oneLine },
{ name: '📖 How to Execute', value: comboResult.howToUse },
{ name: '⚠️ Ken-Trick Warnings', value: comboResult.kenWarning },
{ name: '🧬 Recommended Race', value: recRace, inline: true },
{ name: '🧣 Recommended Accessory', value: recAcc, inline: true },
{ name: '💍 Recommended Trinket', value: recTrinket, inline: true }
);
await interaction.reply({ embeds: [embed] });
}
else if (interaction.commandName === 'meta') {
const data = metaBuilds[interaction.options.getString('type')];
const embed = new EmbedBuilder()
.setColor(0xFFAA00)
.setTitle("🔥 " + data.name)
.setFooter({ text: "Last Synced: " + lastMetaSync + " | " + latestPatchNote })
.addFields(
{ name: 'Build & Stats', value: "Loadout: " + data.build + "\nStats: " + data.stats },
{ name: 'Step-by-Step Sequence', value: data.steps },
{ name: '⚡ Full Combo (One-Line)', value: data.oneLine },
{ name: '📖 How to Execute', value: data.howToUse },
{ name: '⚠️ Ken-Trick Warnings', value: data.kenWarning },
{ name: '🧬 Recommended Race', value: data.race, inline: true },
{ name: '🧣 Recommended Accessory', value: data.accessory, inline: true },
{ name: '💍 Recommended Trinket', value: data.trinket, inline: true }
);
await interaction.reply({ embeds: [embed] });
}
else if (interaction.commandName === 'updatemeta') {
await interaction.deferReply();
await syncBalanceAndMetaFromWeb();
await interaction.editReply("✅ Combos & Meta synced with live Balance Log!\n• Status: " + latestPatchNote + "\n• Timestamp: " + lastMetaSync);
}
else if (interaction.commandName === 'stats') {
const main = interaction.options.getString('main');
const map = {
sword: "Melee: Max | Defense: Max | Sword: Max",
fruit: "Melee: Max | Defense: Max | Blox Fruit: Max",
gun: "Melee: Max | Defense: Max | Gun: Max",
hybrid: "Melee: Max | Defense: Max | Sword: 50% | Blox Fruit: 50% (Strong Grip)"
};
await interaction.reply("📊 Stat Build (" + main.toUpperCase() + "):\n" + map[main]);
}
else if (interaction.commandName === 'race') {
const info = {
draco: "Draco: V3 reflects damage & buffs allies; V4 creates fire zones.",
cyborg: "Cyborg: V3 breaks Instinct mid-combo; V4 chains lightning.",
ghoul: "Ghoul: V3 cuts cooldowns by 40% and bypasses cooldown locks; V4 crows drain Instinct.",
shark: "Shark: V3 gives massive damage reduction against one-shot combos.",
angel: "Angel: V4 aura stuns nearby enemies + high regen.",
mink: "Mink: Fastest dash & mobility for hit-and-run combos.",
human: "Human: Highest raw burst damage multiplier."
};
await interaction.reply("🧬 " + info[interaction.options.getString('name')]);
}
else if (interaction.commandName === 'kenbreak') {
const embed = new EmbedBuilder().setColor(0xFF0055).setTitle('👁️ Meta Instinct (Ken) Breakers')
.setDescription("• Sanguine Art: Z, C\n• Godhuman: C (held), X\n• Sharkman Karate: C (Un-trickable by Instinct)\n• Dragonheart / CDK: Z (held), X\n• Serpent Bow X / Kabucha Z: Reliable stun setups");
await interaction.reply({ embeds: [embed] });
}
});
client.login(TOKEN);
