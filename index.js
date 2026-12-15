const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const express = require('express');

// --- KEEP-ALIVE WEB SERVER ---
const app = express();
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('Blox Fruits Bot is Online!'));
app.listen(PORT, () => console.log(`Web server running on port ${PORT}`));

// --- BOT SETUP ---
const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const TOKEN = process.env.TOKEN;

// --- META & COMBO DATABASE ---
const metaBuilds = {
  portal_sword: {
    name: "Portal Sword Main (Meta)",
    build: "Sanguine Art + Portal + Cursed Dual Katana (CDK) + Skull Guitar",
    race: "Cyborg V4 or Ghoul V4",
    stats: "Max Melee, Max Defense, Max Sword",
    combo: "Portal Z -> CDK Z (Hold) -> CDK X -> Sanguine Z -> Sanguine C -> Sanguine X -> Skull Guitar X"
  },
  kitsune_spam: {
    name: "Kitsune Speed/Spam (Meta)",
    build: "Godhuman + Kitsune + Yama + Skull Guitar",
    race: "Mink V4 or Angel V4",
    stats: "Max Melee, Max Defense, Max Blox Fruit",
    combo: "Yama X -> Kitsune C -> Kitsune X -> Kitsune Z -> Godhuman Z -> Godhuman C -> Godhuman X"
  },
  gravity_antispam: {
    name: "Gravity Anti-Spam Control",
    build: "Sanguine Art + Gravity + Yama + Skull Guitar",
    race: "Shark V4 or Cyborg V4",
    stats: "Max Melee, Max Defense, Max Blox Fruit",
    combo: "Gravity X -> Yama X -> Gravity V -> Sanguine C -> Sanguine Z -> Sanguine X -> Gravity C"
  }
};

// --- SLASH COMMANDS REGISTRATION ---
const commands = [
  new SlashCommandBuilder()
    .setName('combo')
    .setDescription('Generate a custom combo based on your build and race')
    .addStringOption(opt => opt.setName('fighting_style').setDescription('e.g., Sanguine Art, Godhuman').setRequired(true))
    .addStringOption(opt => opt.setName('fruit').setDescription('e.g., Portal, Kitsune, Gravity').setRequired(true))
    .addStringOption(opt => opt.setName('sword').setDescription('e.g., CDK, Yama, Tushita').setRequired(true))
    .addStringOption(opt => opt.setName('gun').setDescription('e.g., Skull Guitar, Kabucha').setRequired(true))
    .addStringOption(opt => opt.setName('race').setDescription('e.g., Cyborg V4, Ghoul V4, Shark').setRequired(true)),

  new SlashCommandBuilder()
    .setName('meta')
    .setDescription('View current updated meta PvP builds')
    .addStringOption(opt => 
      opt.setName('type')
        .setDescription('Choose a meta playstyle')
        .setRequired(true)
        .addChoices(
          { name: 'Portal Sword Main', value: 'portal_sword' },
          { name: 'Kitsune Fruit Main', value: 'kitsune_spam' },
          { name: 'Gravity Anti-Spam', value: 'gravity_antispam' }
        )),

  new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Get optimal stat distribution for your main damage type')
    .addStringOption(opt => 
      opt.setName('main')
        .setDescription('Your primary damage source')
        .setRequired(true)
        .addChoices(
          { name: 'Sword Main', value: 'sword' },
          { name: 'Fruit Main', value: 'fruit' },
          { name: 'Hybrid (Sword + Fruit)', value: 'hybrid' }
        )),

  new SlashCommandBuilder()
    .setName('race')
    .setDescription('Check the best PvP use and V3/V4 tips for a race')
    .addStringOption(opt => 
      opt.setName('name')
        .setDescription('Select a race')
        .setRequired(true)
        .addChoices(
          { name: 'Cyborg', value: 'cyborg' },
          { name: 'Ghoul', value: 'ghoul' },
          { name: 'Shark', value: 'shark' },
          { name: 'Angel', value: 'angel' }
        )),

  new SlashCommandBuilder()
    .setName('kenbreak')
    .setDescription('Check which common moves break Instinct (Ken)')
];

client.once('ready', async () => {
  console.log(`Logged in as ${client.user.tag}!`);
  const rest = new REST({ version: '10' }).setToken(TOKEN);
  try {
    await rest.put(Routes.applicationCommands(client.user.id), { body: commands });
    console.log('Successfully registered slash commands.');
  } catch (error) {
    console.error(error);
  }
});

// --- COMMAND LOGIC ---
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === 'combo') {
    const fs = interaction.options.getString('fighting_style');
    const fruit = interaction.options.getString('fruit');
    const sword = interaction.options.getString('sword');
    const gun = interaction.options.getString('gun');
    const race = interaction.options.getString('race');

    let raceTip = "Pop V3 during stun to maximize damage or defense.";
    if (race.toLowerCase().includes('cyborg')) raceTip = "Use Cyborg V3 right before your main melee moves to break Ken and add tick damage!";
    if (race.toLowerCase().includes('ghoul')) raceTip = "Use Ghoul V3 to reset cooldowns if you miss your starter!";
    if (race.toLowerCase().includes('shark')) raceTip = "Save Shark V3 for when the enemy counters your starter.";

    const generatedSequence = `**1. Starter:** ${fruit} Z/X or ${sword} X *(Stun/Pull)*\n` +
                              `**2. Follow-up:** ${sword} Z -> ${fs} C\n` +
                              `**3. Extender:** ${gun} X *(Stun)* -> ${fruit} C/V\n` +
                              `**4. Finisher:** ${fs} Z -> ${fs} X`;

    const embed = new EmbedBuilder()
      .setColor(0x0099FF)
      .setTitle(`⚔️ Custom Combo: ${fruit} + ${sword}`)
      .addFields(
        { name: 'Loadout', value: `**Style:** ${fs} | **Fruit:** ${fruit}\n**Sword:** ${sword} | **Gun:** ${gun}\n**Race:** ${race}` },
        { name: 'Combo Rotation', value: generatedSequence },
        { name: '🧬 Race Synergy Tip', value: raceTip }
      );

    await interaction.reply({ embeds: [embed] });
  }

  else if (interaction.commandName === 'meta') {
    const choice = interaction.options.getString('type');
    const data = metaBuilds[choice];

    const embed = new EmbedBuilder()
      .setColor(0xFFAA00)
      .setTitle(`🔥 ${data.name}`)
      .addFields(
        { name: 'Build', value: data.build },
        { name: 'Recommended Race', value: data.race },
        { name: 'Stats', value: data.stats },
        { name: 'One-Shot Combo', value: `\`${data.combo}\`` }
      );

    await interaction.reply({ embeds: [embed] });
  }

  else if (interaction.commandName === 'stats') {
    const main = interaction.options.getString('main');
    let statText = "";
    if (main === 'sword') statText = "**Melee:** Max | **Defense:** Max | **Sword:** Max\n*(Use utility fruits like Portal, Rumble, or Ice)*";
    if (main === 'fruit') statText = "**Melee:** Max | **Defense:** Max | **Blox Fruit:** Max\n*(Use stun swords like Yama, Spikey Trident, or Gravity Cane)*";
    if (main === 'hybrid') statText = "**Melee:** Max | **Defense:** Max | **Sword:** 50% | **Blox Fruit:** 50%\n*(Best used with Strong Grip enchantments)*";

    await interaction.reply({ content: `📊 **Stat Build (${main.toUpperCase()}):**\n${statText}` });
  }

  else if (interaction.commandName === 'race') {
    const race = interaction.options.getString('name');
    const info = {
      cyborg: "**Cyborg:** Best anti-Ken race. V3 breaks Instinct and damages through combos. V4 chains lightning to nearby enemies.",
      ghoul: "**Ghoul:** Best for aggressive spamming. V3 reduces cooldowns by 40% and lets you use moves while on cooldown.",
      shark: "**Shark:** Best for survivability. V3 gives massive damage reduction against one-shot combos.",
      angel: "**Angel:** Best for air camping and healing. V4 aura stuns enemies who get too close."
    };
    await interaction.reply({ content: `🧬 ${info[race]}` });
  }

  else if (interaction.commandName === 'kenbreak') {
    const embed = new EmbedBuilder()
      .setColor(0xFF0055)
      .setTitle('👁️ Common Meta Ken-Breakers')
      .setDescription("Use these moves to break your opponent's Instinct mid-combo:\n\n• **Sanguine Art:** Z (direct hit), C (explosion)\n• **Godhuman:** C (held), X\n• **CDK:** Z (held), X\n• **Yama:** Z\n• **Skull Guitar:** X, Z");
    await interaction.reply({ embeds: [embed] });
  }
});

client.login(TOKEN);
