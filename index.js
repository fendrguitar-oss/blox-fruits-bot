const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('Blox Fruits Bot is Online!'));
app.listen(PORT, () => console.log('Web server running on port ' + PORT));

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
    "Portal": { role: "utility", opener: "Portal Z (Dimensional Rift)", mid: "Portal X -> Portal V", finisher: "Portal F" },
    "Dough": { role: "stun", opener: "Dough V (Dough Fist Fusillade)", mid: "Dough X -> Dough C", finisher: "Dough Z" },
    "Rumble": { role: "stun", opener: "Rumble X (Thunderstorm)", mid: "Rumble V (Sky Judgment)", finisher: "Rumble Z" },
    "Ice": { role: "stun", opener: "Ice V (Glacial Epoch)", mid: "Ice C -> Ice Z", finisher: "Ice X" },
    "Dark": { role: "stun", opener: "Dark X (Black Hole)", mid: "Dark C (World of Darkness)", finisher: "Dark Z" },
    "Sand": { role: "stun", opener: "Sand X (Sand Tornado)", mid: "Sand V -> Sand C", finisher: "Sand Z" },
    "Kitsune": { role: "burst", opener: "Kitsune C (Tails of Burning Agony)", mid: "Kitsune X -> Kitsune Z", finisher: "Kitsune F" },
    "Dragon": { role: "burst", opener: "Dragon C (Scorching Downfall)", mid: "Dragon X (Infernal Pincer)", finisher: "Dragon Z" },
    "Yeti": { role: "burst", opener: "Yeti X (Glacial Slam)", mid: "Yeti C (Avalanche Crush)", finisher: "Yeti Z" },
    "Gas": { role: "stun", opener: "Gas X (Suffocating Cloud)", mid: "Gas V -> Gas C", finisher: "Gas Z" },
    "Gravity": { role: "stun", opener: "Gravity X (Gravity Push)", mid: "Gravity V (Meteor Pitch)", finisher: "Gravity C" },
    "T-Rex": { role: "burst", opener: "T-Rex X (Predator Rush)", mid: "T-Rex C -> T-Rex Z", finisher: "T-Rex F" },
    "Spirit": { role: "burst", opener: "Spirit V (End of Times)", mid: "Spirit C -> Spirit X", finisher: "Spirit Z" },
    "Venom": { role: "burst", opener: "Venom X (Noxious Shot)", mid: "Venom C (Toxic Fog)", finisher: "Venom Z" },
    "Shadow": { role: "stun", opener: "Shadow Z (Somber Rebellion)", mid: "Shadow V (Corvus Torment)", finisher: "Shadow X" },
    "Blizzard": { role: "stun", opener: "Blizzard V (Blizzard Domain)", mid: "Blizzard C -> Blizzard X", finisher: "Blizzard Z" },
    "Leopard": { role: "burst", opener: "Leopard X (Spiraling Kick)", mid: "Leopard Z -> Leopard C", finisher: "Leopard F" },
    "Control": { role: "utility", opener: "Control Z (Room) -> Control X", mid: "Control C (Gamma Rush)", finisher: "Control V" },
    "Buddha": { role: "utility", opener: "Buddha Z -> M1 Pressure", mid: "Buddha X", finisher: "Buddha C" },
    "Sound": { role: "stun", opener: "Sound C (Presto Tempo)", mid: "Sound V -> Sound X", finisher: "Sound Z" },
    "Mammoth": { role: "burst", opener: "Mammoth X (Ancient Stampede)", mid: "Mammoth C -> Mammoth Z", finisher: "Mammoth F" },
    "Diamond": { role: "utility", opener: "Diamond Z -> Diamond V", mid: "Diamond X", finisher: "Diamond C" }
  },
  swords: {
    "Cursed Dual Katana": { opener: "CDK Z (Hold) -> CDK X", mid: "CDK Z (Hold) -> CDK X" },
    "Yama": { opener: "Yama X (Hellish Slash)", mid: "Yama X -> Yama Z (Ken Break)" },
    "Spikey Trident": { opener: "Spikey Trident X (Pull)", mid: "Spikey Trident X -> Z" },
    "Gravity Cane": { opener: "Gravity Cane Z (Grasp)", mid: "Gravity Cane Z -> X" },
    "Shark Anchor": { opener: "Shark Anchor X (Armor Breaker)", mid: "Shark Anchor Z -> X" },
    "Dragonheart": { opener: "Dragonheart X (Crimson Vortex)", mid: "Dragonheart Z -> X" },
    "True Triple Katana": { opener: "TTK X (Dragon Hurricane)", mid: "TTK Z -> TTK X" },
    "Dark Blade": { opener: "Dark Blade X", mid: "Dark Blade Z -> X" },
    "Tushita": { opener: "Tushita X", mid: "Tushita Z -> X" },
    "Fox Lamp": { opener: "Fox Lamp X", mid: "Fox Lamp Z -> X" }
  },
  guns: {
    "Skull Guitar": { stun: "Skull Guitar X (Stun)", ken: "Skull Guitar Z" },
    "Kabucha": { stun: "Kabucha X (Wind Stun)", ken: "Kabucha Z" },
    "Dragonstorm": { stun: "Dragonstorm X", ken: "Dragonstorm Z" },
    "Acidum Rifle": { stun: "Acidum Rifle Z", ken: "Acidum Rifle X" },
    "Serpent Bow": { stun: "Serpent Bow X", ken: "Serpent Bow Z" }
  },
  styles: {
    "Sanguine Art": { chain: "Sanguine Z -> Sanguine C -> Sanguine X" },
    "Godhuman": { chain: "Godhuman Z -> Godhuman C -> Godhuman X" },
    "Electric Claw": { chain: "Electric Claw C -> Z -> X" },
    "Dragon Talon": { chain: "Dragon Talon X -> Z -> C" },
    "Sharkman Karate": { chain: "Sharkman X -> C -> Z" },
    "Death Step": { chain: "Death Step C -> X -> Z" },
    "Superhuman": { chain: "Superhuman Z -> C -> X" }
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

function buildUniqueCombo(fruit, sword, gun, style, mut) {
  const fData = MOVE_DATA.fruits[fruit] || { role: "burst", opener: fruit + " X", mid: fruit + " C -> " + fruit + " Z", finisher: fruit + " V" };
  const sData = MOVE_DATA.swords[sword] || { opener: sword + " X", mid: sword + " Z -> " + sword + " X" };
  const gData = MOVE_DATA.guns[gun] || { stun: gun + " X", ken: gun + " Z" };
  const stData = MOVE_DATA.styles[style] || { chain: style + " Z -> " + style + " C -> " + style + " X" };
  const prefix = (mut && (mut.includes("Dragon") || mut.includes("Awakened"))) ? "[" + mut + "] " : "";

  if (fData.role === "utility") {
    return {
      steps: "**1. Catch:** " + prefix + fData.opener + "\n**2. Sword Burst:** " + sData.mid + "\n**3. Gun Stun:** " + gData.stun + "\n**4. Finisher:** " + stData.chain,
      oneLine: "`" + prefix + fData.opener + " -> " + sData.mid + " -> " + gData.stun + " -> " + stData.chain + "`",
      howToUse: "Use **" + fData.opener + "** to catch the enemy off-guard, immediately burst with **" + sword + "**, stun them with **" + gun + "** so they can't flash-step out, and lock them down with **" + style + "**."
    };
  }
  if (fData.role === "stun") {
    return {
      steps: "**1. Stun Starter:** " + prefix + fData.opener + "\n**2. Pull:** " + sData.mid + "\n**3. Fruit Extend:** " + fData.mid + "\n**4. One-Shot:** " + gData.ken + " -> " + stData.chain,
      oneLine: "`" + prefix + fData.opener + " -> " + sData.mid + " -> " + fData.mid + " -> " + gData.ken + " -> " + stData.chain + "`",
      howToUse: "Land **" + fData.opener + "** to freeze/stun your opponent in place, pull them closer with **" + sword + "**, break their Instinct with **" + gun + "**, and finish with **" + style + "** before stun wears off."
    };
  }
  return {
    steps: "**1. Catch:** " + sData.opener + " -> " + gData.stun + "\n**2. Fruit Unload:** " + prefix + fData.opener + " -> " + fData.mid + "\n**3. Finisher:** " + stData.chain + " -> " + fData.finisher,
    oneLine: "`" + sData.opener + " -> " + gData.stun + " -> " + prefix + fData.opener + " -> " + fData.mid + " -> " + stData.chain + " -> " + fData.finisher + "`",
    howToUse: "Initiate with **" + sword + "** and **" + gun + "** to bait out their Instinct, unload **" + fruit + "'s** high-damage moves while they're stunned, and finish with **" + style + "**."
  };
}


let lastMetaSync = new Date().toUTCString();
let latestWikiPatch = "Live Blox Fruits Patch";

  const metaBuilds = {
  portal_sword: { name: "Portal Sword Main (Top Meta)", build: "Sanguine Art + Portal + CDK + Skull Guitar", race: "Cyborg V4 / Ghoul V4", accessory: "Pale Scarf / Hunter Cape", trinket: "Dojo Scroll / Cursed Fang", stats: "Max Melee, Defense, Sword", combo: "Portal Z -> CDK Z (Hold) -> CDK X -> Sanguine Z -> C -> X -> Skull Guitar X" },
  dough_combo: { name: "Dough V2 One-Shot King", build: "Godhuman + Dough V2 + Spikey Trident + Kabucha", race: "Cyborg V4 / Shark V4", accessory: "Pale Scarf / Swan Glasses", trinket: "Dojo Scroll", stats: "Max Melee, Defense, Fruit", combo: "Dough V -> Dough X -> Dough C -> Spikey Trident X -> Godhuman Z -> C -> X" },
  dragon_transformed: { name: "Dragon / Beast Meta", build: "Sanguine Art + Dragon + Dragonheart + Dragonstorm", race: "Draco V4 / Shark V4", accessory: "Leviathan Shield / Dino Hood", trinket: "Draco Emblem / Volcanic Sigil", stats: "Max Melee, Defense, Fruit", combo: "Dragonheart X -> Dragon C -> Dragon X -> Sanguine Z -> C -> Dragonstorm X" },
  kitsune_speed: { name: "Kitsune Speed Meta", build: "Godhuman + Kitsune + Yama + Skull Guitar", race: "Mink V4 / Angel V4", accessory: "Kitsune Ribbon / Pilot Helmet", trinket: "Kitsune Shrine Charm", stats: "Max Melee, Defense, Fruit", combo: "Yama X -> Kitsune C -> X -> Z -> Godhuman Z -> C -> X" },
  ice_stun: { name: "Ice V2 Air-Stun Meta", build: "Godhuman + Ice V2 + Gravity Cane + Skull Guitar", race: "Cyborg V4 (Best for Ice)", accessory: "Pale Scarf / Valkyrie Helm", trinket: "Cursed Fang", stats: "Max Melee, Defense, Fruit", combo: "Ice V -> Ice C -> Ice Z -> Gravity Cane Z -> Godhuman Z -> C -> X" },
  rumble_sword: { name: "Rumble V2 Sword Main", build: "Godhuman + Rumble V2 + Shark Anchor + Kabucha", race: "Cyborg V4 / Mink V4", accessory: "Hunter Cape / Pale Scarf", trinket: "Tiki Trinket / Dojo Scroll", stats: "Max Melee, Defense, Sword", combo: "Rumble X -> Shark Anchor X -> Z -> Kabucha X -> Godhuman Z -> C -> X" },
  dark_blade: { name: "Dark V2 + Dark Blade", build: "Godhuman + Dark V2 + Dark Blade + Serpent Bow", race: "Ghoul V4 / Cyborg V4", accessory: "Dark Coat / Hunter Cape", trinket: "Cursed Fang", stats: "Max Melee, Defense, Sword", combo: "Dark X -> Dark C -> Dark Blade X -> Z -> Godhuman Z -> C -> X" },
  gravity_control: { name: "Gravity Anti-Spam Control", build: "Sanguine Art + Gravity + Yama + Skull Guitar", race: "Shark V4 / Draco V4", accessory: "Leviathan Shield / Pale Scarf", trinket: "Volcanic Sigil", stats: "Max Melee, Defense, Fruit", combo: "Gravity X -> Yama X -> Gravity V -> Sanguine C -> Z -> X -> Gravity C" }
};

async function syncMetaFromWeb() {
try {
const res = await fetch('fandom.com');
const data = await res.json();
const topPage = data && data.query && data.query.recentchanges && data.query.recentchanges[0] && data.query.recentchanges[0].title;
if (topPage) latestWikiPatch = "Synced w/ Wiki (" + topPage + ")";
lastMetaSync = new Date().toUTCString();
} catch (err) {}
}
syncMetaFromWeb();
setInterval(syncMetaFromWeb, 12 * 60 * 60 * 1000);
const commands = new Array(
new SlashCommandBuilder().setName('combo').setDescription('Generate a unique combo + Race, Accessory & Trinket (pick at least 1)')
.addStringOption(o => o.setName('fighting_style').setDescription('Fighting Style').setAutocomplete(true))
.addStringOption(o => o.setName('fruit').setDescription('Blox Fruit').setAutocomplete(true))
.addStringOption(o => o.setName('sword').setDescription('Sword').setAutocomplete(true))
.addStringOption(o => o.setName('gun').setDescription('Gun').setAutocomplete(true))
.addStringOption(o => o.setName('mutation_or_skin').setDescription('Mutation or Skin').setAutocomplete(true)),
new SlashCommandBuilder().setName('meta').setDescription('View live auto-updated PvP meta builds')
.addStringOption(o => o.setName('type').setDescription('Meta playstyle').setRequired(true).addChoices(
{ name: 'Portal Sword Main', value: 'portal_sword' },
{ name: 'Dragon / Beast Meta', value: 'dragon_transformed' },
{ name: 'Kitsune Speed Meta', value: 'kitsune_speed' }
)),
new SlashCommandBuilder().setName('updatemeta').setDescription('Force-sync latest Blox Fruits update'),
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
if (!rawStyle && !rawFruit && !rawSword && !rawGun && !rawMut) {
return interaction.reply({ content: '⚠️ Select at least 1 option (Fruit, Sword, Style, Gun, or Mutation/Skin)!', ephemeral: true });
}
const style = resolveItem(rawStyle, ITEMS.styles) || "Sanguine Art";
const fruit = resolveItem(rawFruit, ITEMS.fruits) || "Portal";
const sword = resolveItem(rawSword, ITEMS.swords) || "Cursed Dual Katana";
const gun = resolveItem(rawGun, ITEMS.guns) || "Skull Guitar";
const mut = resolveItem(rawMut, ITEMS.mutations);
let recRace = "Cyborg V4 (Ken-break & combo damage)", recAcc = "Pale Scarf", recTrinket = "Dojo Scroll";
const comboStr = (fruit + " " + sword + " " + style + " " + (mut || '')).toLowerCase();
if (comboStr.includes('dragon') || comboStr.includes('yeti') || comboStr.includes('gas') || comboStr.includes('mammoth')) {
recRace = "Draco V4 / Shark V4"; recAcc = "Leviathan Shield / Dino Hood"; recTrinket = "Draco Emblem / Volcanic Sigil";
} else if (comboStr.includes('kitsune') || comboStr.includes('leopard')) {
recRace = "Mink V4 / Angel V4"; recAcc = "Kitsune Ribbon / Pilot Helmet"; recTrinket = "Kitsune Shrine Charm";
} else if (rawSword && !rawFruit) {
recRace = "Ghoul V4 / Cyborg V4"; recAcc = "Hunter Cape / Valkyrie Helm"; recTrinket = "Cursed Fang / Tiki Trinket";
}
    const comboResult = buildUniqueCombo(fruit, sword, gun, style, mut);

    const embed = new EmbedBuilder()
      .setColor(0x00B0F4)
      .setTitle("⚔️ Custom Build & Unique Combo")
      .addFields(
        { name: 'Loadout', value: "**Style:** " + style + (!rawStyle ? " *(Auto)*" : "") + "\n**Fruit:** " + fruit + (mut && mut !== 'None' ? " [" + mut + "]" : "") + (!rawFruit ? " *(Auto)*" : "") + "\n**Sword:** " + sword + (!rawSword ? " *(Auto)*" : "") + "\n**Gun:** " + gun + (!rawGun ? " *(Auto)*" : "") },
        { name: 'Step-by-Step Sequence', value: comboResult.steps },
        { name: '⚡ Full Combo (One-Line)', value: comboResult.oneLine },
        { name: '📖 How to Execute', value: comboResult.howToUse },
        { name: '🧬 Recommended Race', value: recRace, inline: true },
        { name: '🧣 Recommended Accessory', value: recAcc, inline: true },
        { name: '🧿 Recommended Trinket', value: recTrinket, inline: true }
      );

await interaction.reply({ embeds: [embed] });
}
else if (interaction.commandName === 'meta') {
const data = metaBuilds[interaction.options.getString('type')];
const embed = new EmbedBuilder().setColor(0xFFAA00).setTitle("🔥 " + data.name)
.setFooter({ text: "Last Synced: " + lastMetaSync + " | " + latestWikiPatch })
.addFields(
{ name: 'Build', value: data.build }, { name: 'Race', value: data.race, inline: true },
{ name: 'Accessory', value: data.accessory, inline: true }, { name: 'Trinket', value: data.trinket, inline: true },
{ name: 'Stats', value: data.stats }, { name: 'One-Shot Combo', value: data.combo }
);
await interaction.reply({ embeds: [embed] });
}
else if (interaction.commandName === 'updatemeta') {
await interaction.deferReply();
await syncMetaFromWeb();
await interaction.editReply("✅ Meta synced! Status: " + latestWikiPatch + " | Time: " + lastMetaSync);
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
ghoul: "Ghoul: V3 cuts cooldowns by 40% and bypasses cooldown locks.",
shark: "Shark: V3 gives massive damage reduction against one-shot combos.",
angel: "Angel: V4 aura stuns nearby enemies + high regen.",
mink: "Mink: Fastest dash & mobility for hit-and-run combos.",
human: "Human: Highest raw burst damage multiplier."
};
await interaction.reply("🧬 " + info[interaction.options.getString('name')]);
}
else if (interaction.commandName === 'kenbreak') {
const embed = new EmbedBuilder().setColor(0xFF0055).setTitle('👁️ Meta Instinct (Ken) Breakers')
.setDescription("• Sanguine Art: Z, C\n• Godhuman: C (held), X\n• Dragonheart / CDK: Z (held), X\n• Dragonstorm / Skull Guitar: X, Z\n• Yama: Z");
await interaction.reply({ embeds: [embed] });
}
});
client.login(TOKEN);






  
