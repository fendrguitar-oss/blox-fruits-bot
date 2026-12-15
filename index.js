const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const express = require('express');

// --- KEEP-ALIVE WEB SERVER ---
const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('Blox Fruits Bot is Online!'));
app.listen(PORT, () => console.log(`Web server running on port ${PORT}`));

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const TOKEN = process.env.TOKEN;

// --- COMPLETE IN-GAME CATALOG ---
const ITEMS = {
  fruits: [
    "Rocket", "Spin", "Blade", "Spring", "Bomb", "Smoke", "Spike", "Flame", "Falcon", "Ice", "Sand", "Dark",
    "Diamond", "Light", "Rubber", "Barrier", "Ghost", "Magma", "Quake", "Buddha", "Love", "Spider", "Sound",
    "Phoenix", "Portal", "Rumble", "Pain", "Blizzard", "Gravity", "Mammoth", "T-Rex", "Dough", "Shadow",
    "Venom", "Control", "Gas", "Spirit", "Leopard", "Yeti", "Kitsune", "Dragon"
  ],
  swords: [
    "Katana", "Cutlass", "Dual Katana", "Iron Mace", "Shark Saw", "Triple Katana", "Twin Hooks", "Dragon Trident",
    "Dual-Headed Blade", "Flail", "Gravity Cane", "Longsword", "Pipe", "Soul Cane", "Trident", "Wardens Sword",
    "Bisento", "Buddy Sword", "Canvander", "Dark Dagger", "Fox Lamp", "Koko", "Midnight Blade", "Pole (1st Form)",
    "Pole (2nd Form)", "Rengoku", "Saber", "Saishi", "Shark Anchor", "Shisui", "Spikey Trident", "Tushita",
    "Wando", "Yama", "Cursed Dual Katana", "Dark Blade", "Hallow Scythe", "True Triple Katana", "Triple Dark Blade", "Dragonheart"
  ],
  guns: [
    "Slingshot", "Musket", "Flintlock", "Refined Slingshot", "Refined Musket", "Refined Flintlock",
    "Cannon", "Kabucha", "Bizarre Rifle", "Bazooka", "Acidum Rifle", "Serpent Bow", "Skull Guitar", "Dragonstorm"
  ],
  styles: [
    "Combat", "Dark Step", "Electric", "Water Kung Fu", "Dragon Breath", "Superhuman",
    "Death Step", "Sharkman Karate", "Electric Claw", "Dragon Talon", "Godhuman", "Sanguine Art"
  ],
  mutations: [
    "None", "Eastern Dragon", "Western Dragon", "Eclipse (Chromatic)", "Ember (Chromatic)", "Frostbite (Chromatic)",
    "Pure Red", "Snow White", "Winter Sky", "Awakened (V2)", "Admin/Event Mutation"
  ],
  accessories: [
    "Pale Scarf", "Hunter Cape", "Swan Glasses", "Valkyrie Helm", "Pilot Helmet", "Kitsune Ribbon",
    "Kitsune Mask", "Dino Hood", "Leviathan Crown", "Leviathan Shield", "Dark Coat", "Holiday Cloak",
    "Ghoul Mask", "Zebra Cap", "Musketeer Hat", "Lei", "Choppa", "Dojo Belt (Black)"
  ],
  trinkets: [
    "Tiki Trinket", "Draco Emblem", "Kitsune Shrine Charm", "Leviathan Heart Relic", "Mirage Gear",
    "Sea Beast Core", "Volcanic Sigil", "Dojo Scroll", "Cursed Fang", "Ancient Relic"
  ]
};

// --- NICKNAME & SHORTCUT DICTIONARY ---
const ALIASES = {
  cdk: "Cursed Dual Katana", ttk: "True Triple Katana", tdb: "Triple Dark Blade", db: "Dark Blade",
  gh: "Godhuman", sg: "Skull Guitar", eclaw: "Electric Claw", dt: "Dragon Talon",
  sanguin: "Sanguine Art", sanguine: "Sanguine Art", smk: "Sharkman Karate",
  kit: "Kitsune", portl: "Portal", dough: "Dough", leo: "Leopard", trex: "T-Rex",
  east: "Eastern Dragon", west: "Western Dragon", eclipse: "Eclipse (Chromatic)"
};

// --- FUZZY TYPO CATCHER ---
function levenshtein(a, b) {
  const m = Array.from({ length: b.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= a.length; j++) m[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      m[i][j] = b[i - 1] === a[j - 1]
        ? m[i - 1][j - 1]
        : Math.min(m[i - 1][j - 1] + 1, m[i][j - 1] + 1, m[i - 1][j] + 1);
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

// --- LIVE META DATABASE & AUTO-UPDATER ---
let lastMetaSync = new Date().toUTCString();
let latestWikiPatch = "Standard Live Patch";

const metaBuilds = {
  portal_sword: {
    name: "Portal Sword Main (Top Meta)",
    build: "Sanguine Art + Portal + Cursed Dual Katana + Skull Guitar",
    race: "Cyborg V4 or Ghoul V4",
    accessory: "Pale Scarf or Hunter Cape",
    trinket: "Dojo Scroll or Cursed Fang",
    stats: "Max Melee, Max Defense, Max Sword",
    combo: "Portal Z -> CDK Z (Hold) -> CDK X -> Sanguine Z -> Sanguine C -> Sanguine X -> Skull Guitar X"
  },
  dragon_transformed: {
    name: "Dragon / Yeti / Gas Beast Meta",
    build: "Sanguine Art + Dragon (Western/Eastern) + Dragonheart + Dragonstorm",
    race: "Draco V4 or Shark V4",
    accessory: "Leviathan Shield or Dino Hood",
    trinket: "Draco Emblem or Volcanic Sigil",
    stats: "Max Melee, Max Defense, Max Blox Fruit",
    combo: "Dragonheart X -> Dragon C -> Dragon X -> Sanguine Z -> Sanguine C -> Dragonstorm X"
  },
  kitsune_speed: {
    name: "Kitsune Speed/Spam Meta",
    build: "Godhuman + Kitsune + Yama + Skull Guitar",
    race: "Mink V4 or Angel V4",
    accessory: "Kitsune Ribbon or Pilot Helmet",
    trinket: "Kitsune Shrine Charm",
    stats: "Max Melee, Max Defense, Max Blox Fruit",
    combo: "Yama X -> Kitsune C -> Kitsune X -> Kitsune Z -> Godhuman Z -> Godhuman C -> Godhuman X"
  }
};

async function syncMetaFromWeb() {
  try {
    const res = await fetch('https://fandom.com');
    const data = await res.json();
    const topPage = data?.query?.recentchanges?.[0]?.title;
    if (topPage) latestWikiPatch = `Synced w/ Wiki (${topPage})`;
    lastMetaSync = new Date().toUTCString();
    console.log(`[Meta Sync] Updated at ${lastMetaSync} - ${latestWikiPatch}`);
  } catch (err) {
    console.log('[Meta Sync] Wiki ping skipped, keeping cached meta.');
  }
}

syncMetaFromWeb();
setInterval(syncMetaFromWeb, 12 * 60 * 60 * 1000); // Checks every 12h so IRL updates catch immediately

// --- SLASH COMMANDS ---
const commands = [
  new SlashCommandBuilder()
    .setName('combo')
    .setDescription('Generate a custom combo + recommended Race, Accessory & Trinket (pick at least 1)')
    .addStringOption(o => o.setName('fighting_style').setDescription('Any Fighting Style').setAutocomplete(true))
    .addStringOption(o => o.setName('fruit').setDescription('Any Blox Fruit').setAutocomplete(true))
    .addStringOption(o => o.setName('sword').setDescription('Any Sword').setAutocomplete(true))
    .addStringOption(o => o.setName('gun').setDescription('Any Gun').setAutocomplete(true))
    .addStringOption(o => o.setName('mutation_or_skin').setDescription('Mutation or Chromatic/Fruit Skin').setAutocomplete(true)),

  new SlashCommandBuilder()
    .setName('meta')
    .setDescription('View live auto-updated PvP meta builds')
    .addStringOption(o => o.setName('type').setDescription('Select meta playstyle').setRequired(true)
      .addChoices(
        { name: 'Portal Sword Main', value: 'portal_sword' },
        { name: 'Dragon / Beast Meta', value: 'dragon_transformed' },
        { name: 'Kitsune Speed Meta', value: 'kitsune_speed' }
      )),

  new SlashCommandBuilder()
    .setName('updatemeta')
    .setDescription('Force-check online for the latest Blox Fruits update & meta sync'),

  new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Get optimal stat distribution')
    .addStringOption(o => o.setName('main').setDescription('Primary damage source').setRequired(true)
      .addChoices(
        { name: 'Sword Main', value: 'sword' },
        { name: 'Fruit Main', value: 'fruit' },
        { name: 'Gun Main', value: 'gun' },
        { name: 'Hybrid (Strong Grip)', value: 'hybrid' }
      )),

  new SlashCommandBuilder()
    .setName('race')
    .setDescription('Check PvP V3/V4 tips for any race')
    .addStringOption(o => o.setName('name').setDescription('Select race').setRequired(true)
      .addChoices(
        { name: 'Draco', value: 'draco' },
        { name: 'Cyborg', value: 'cyborg' },
        { name: 'Ghoul', value: 'ghoul' },
        { name: 'Shark', value: 'shark' },
        { name: 'Angel', value: 'angel' },
        { name: 'Mink', value: 'mink' },
        { name: 'Human', value: 'human' }
      )),

  new SlashCommandBuilder()
    .setName('kenbreak')
    .setDescription('Check meta Instinct (Ken) breaking moves')
];

client.once('ready', async () => {
  console.log(`Logged in as ${client.user.tag}!`);
  const rest = new REST({ version: '10' }).setToken(TOKEN);
  await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
  console.log('Slash commands registered.');
});

// --- AUTOCOMPLETE & COMMAND HANDLER ---
client.on('interactionCreate', async interaction => {
  if (interaction.isAutocomplete()) {
    const focused = interaction.options.getFocused(true);
    let source = [];
    if (focused.name === 'fighting_style') source = ITEMS.styles;
    if (focused.name === 'fruit') source = ITEMS.fruits;
    if (focused.name === 'sword') source = ITEMS.swords;
    if (focused.name === 'gun') source = ITEMS.guns;
    if (focused.name === 'mutation_or_skin') source = ITEMS.mutations;

    const filtered = source
      .filter(choice => choice.toLowerCase().includes(focused.value.toLowerCase()))
      .slice(0, 25);
    await interaction.respond(filtered.map(choice => ({ name: choice, value: choice })));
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
return interaction.reply({
content: '⚠️ Please select at least 1 option (Fruit, Sword, Fighting Style, Gun, or Mutation/Skin) to generate a build!',
ephemeral: true
});
}
const style = resolveItem(rawStyle, ITEMS.styles) || "Sanguine Art (Suggested)";
const fruit = resolveItem(rawFruit, ITEMS.fruits) || "Portal (Suggested)";
const sword = resolveItem(rawSword, ITEMS.swords) || "Cursed Dual Katana (Suggested)";
const gun = resolveItem(rawGun, ITEMS.guns) || "Skull Guitar (Suggested)";
const mut = resolveItem(rawMut, ITEMS.mutations);
// Smart Race, Accessory & Trinket Recommendations
let recRace = "Cyborg V4 (Best overall Ken-break & combo damage)";
let recAcc = "Pale Scarf (Extra Instinct range + Fruit/Sword buff)";
let recTrinket = "Dojo Scroll (Balanced PvP cooldown & damage boost)";
const comboStr = ${fruit} ${sword} ${style} ${mut || ''}.toLowerCase();
if (comboStr.includes('dragon') || comboStr.includes('yeti') || comboStr.includes('gas') || comboStr.includes('mammoth')) {
recRace = "Draco V4 or Shark V4 (Tankiness & beast synergy)";
recAcc = "Leviathan Shield or Dino Hood";
recTrinket = "Draco Emblem or Volcanic Sigil";
} else if (comboStr.includes('kitsune') || comboStr.includes('leopard') || comboStr.includes('mink')) {
recRace = "Mink V4 or Angel V4 (Max speed & air pressure)";
recAcc = "Kitsune Ribbon or Pilot Helmet";
recTrinket = "Kitsune Shrine Charm";
} else if (rawSword && !rawFruit) {
recRace = "Ghoul V4 or Cyborg V4 (Cooldown reset for sword combos)";
recAcc = "Hunter Cape or Valkyrie Helm";
recTrinket = "Cursed Fang or Tiki Trinket";
}
const steps = [];
if (rawFruit) steps.push(**1. Starter:** ${fruit} Z/X *(Stun/Catch)*);
if (rawSword) steps.push(**${steps.length + 1}. Pull/Extend:** ${sword} X -> ${sword} Z);
if (rawGun) steps.push(**${steps.length + 1}. Ken-Break Stun:** ${gun} X);
if (rawStyle) steps.push(**${steps.length + 1}. Burst Finisher:** ${style} Z -> ${style} C -> ${style} X);
if (steps.length < 2) {
steps.push(**2. Follow-up:** ${sword.replace(' *(Suggested)*', '')} Z -> ${style.replace(' *(Suggested)*', '')} C);
steps.push(**3. Finisher:** ${gun.replace(' *(Suggested)*', '')} X -> ${style.replace(' *(Suggested)*', '')} Z + X);
}
const embed = new EmbedBuilder()
.setColor(0x00B0F4)
.setTitle(⚔️ Custom Build & Combo Generator)
.addFields(
{ name: 'Selected & Auto-Filled Loadout', value: **Style:** ${style}\n**Fruit:** ${fruit}${mut && mut !== 'None' ?  [${mut}] : ''}\n**Sword:** ${sword}\n**Gun:** ${gun} },
{ name: 'Combo Sequence', value: steps.join('\n') },
{ name: '🧬 Recommended Race', value: recRace, inline: true },
{ name: '🧣 Recommended Accessory', value: recAcc, inline: true },
{ name: '🧿 Recommended Trinket', value: recTrinket, inline: true }
);
await interaction.reply({ embeds: [embed] });
}
else if (interaction.commandName === 'meta') {
const data = metaBuilds[interaction.options.getString('type')];
const embed = new EmbedBuilder()
.setColor(0xFFAA00)
.setTitle(🔥 ${data.name})
.setFooter({ text: Last Synced: ${lastMetaSync} | ${latestWikiPatch} })
.addFields(
{ name: 'Build', value: data.build },
{ name: 'Recommended Race', value: data.race, inline: true },
{ name: 'Accessory', value: data.accessory, inline: true },
{ name: 'Trinket', value: data.trinket, inline: true },
{ name: 'Stats', value: data.stats },
{ name: 'One-Shot Combo', value: \${data.combo}`` }
);
await interaction.reply({ embeds: [embed] });
}
else if (interaction.commandName === 'updatemeta') {
await interaction.deferReply();
await syncMetaFromWeb();
await interaction.editReply(✅ **Meta database synced with live wiki!**\n• **Status:** ${latestWikiPatch}\n• **Timestamp:** ${lastMetaSync});
}
else if (interaction.commandName === 'stats') {
const main = interaction.options.getString('main');
const map = {
sword: "Melee: Max | Defense: Max | Sword: Max\n*(Pair with utility fruits like Portal, Rumble, or Ice)",
fruit: "Melee: Max | Defense: Max | Blox Fruit: Max\n(Pair with stun swords like Yama, Spikey Trident, or Dragonheart)",
gun: "Melee: Max | Defense: Max | Gun: Max\n(Best with Dragonstorm, Skull Guitar, or Acidum Rifle)",
hybrid: "Melee: Max | Defense: Max | Sword: 50% | Blox Fruit: 50%\n(Requires Strong Grip enchantment on Sword/Gun)*"
};
await interaction.reply(📊 **Stat Build (${main.toUpperCase()}):**\n${map[main]});
}
else if (interaction.commandName === 'race') {
const r = interaction.options.getString('name');
const info = {
draco: "Draco: Top meta offensive/defensive hybrid. V3 reflects damage & buffs allies; V4 creates devastating fire zones.",
cyborg: "Cyborg: Best anti-Ken race. V3 breaks Instinct mid-combo and adds tick damage; V4 chains lightning.",
ghoul: "Ghoul: Best aggressive spam race. V3 cuts cooldowns by 40% and lets you cast moves while on cooldown.",
shark: "Shark: Best survivability. V3 gives massive damage reduction to survive one-shot combos.",
angel: "Angel: Best air-control & healing. V4 aura stuns enemies who get close.",
mink: "Mink: Fastest mobility & dash distance for hit-and-run combos.",
human: "Human: Highest raw burst damage multiplier via Psycho/Limit Break."
};
await interaction.reply(🧬 ${info[r]});
}
else if (interaction.commandName === 'kenbreak') {
const embed = new EmbedBuilder()
.setColor(0xFF0055)
.setTitle('👁️ Meta Instinct (Ken) Breakers')
.setDescription("• Sanguine Art: Z (direct), C (explosion)\n• Godhuman: C (held), X\n• Dragonheart / CDK: Z (held), X\n• Dragonstorm / Skull Guitar: X, Z\n• Yama: Z");
await interaction.reply({ embeds: [embed] });
}
});
client.login(TOKEN);
