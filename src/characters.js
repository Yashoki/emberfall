// Emberfall roster: 33 fighters + 12 bosses = 45 characters.
// Data-driven: select screen, shop, save, boss ladder, and the 3D model
// builder all read this table. Bosses unlock by beating them (then buying
// with Ember Shards) or instantly via in-app purchase productId.
// Row: [id, name, title, rarity, weaponType, primaryWeapon, secondaryWeapon,
//       superpower, superpowerDesc, armorColor, trimColor, isBoss]
const RAW = [
  ["ashen_knight", "Ashen Knight", "The Last Knight of Emberfall", "Starter", "greatsword", "Ember Greatsword", "Ashen Shield", "Ember Slash", "A burning arc that ignites the ground", 2829107, 16729088, false],
  ["ember_witch", "Ember Witch", "She Who Bargained With Fire", "Rare", "staff", "Cinder Staff", "Hex Dagger", "Cinder Hex", "Curses the enemy to burn over time", 3805232, 16746496, false],
  ["grave_revenant", "Grave Revenant", "Death Refused Him", "Epic", "scythe", "Soulreaper Scythe", null, "Undying Grasp", "Drains health with every hit", 1976868, 6750105, false],
  ["cinder_archer", "Cinder Archer", "Arrows Made of Falling Stars", "Epic", "bow", "Ashwood Bow", "Flint Daggers", "Ashstep Volley", "Teleports back and fires a volley", 3351578, 16763972, false],
  ["void_paladin", "Void Paladin", "Oathbound to the Dark Between Stars", "Legendary", "greatsword", "Voidblade", "Aegis of Nothing", "Void Verdict", "A collapsing void explosion", 1315880, 11167487, false],
  ["kael_thornblade", "Kael Thornblade", "The Briar Duelist", "Rare", "katana", "Thorn Katana", "Throwing Thorns", "Briar Dash", "Dashes through enemies leaving thorns", 1911576, 7855428, false],
  ["seraphina_vale", "Seraphina Vale", "Dawn's Champion", "Epic", "spear", "Dawn Spear", "Sun Shield", "Solar Judgment", "Calls down a pillar of sunlight", 3813144, 16768341, false],
  ["rook_maddox", "Rook Maddox", "The Siege Breaker", "Rare", "hammer", "Chain Hammer", null, "Seismic Slam", "Shockwave that launches enemies", 3024416, 16742195, false],
  ["yuna_frostveil", "Yuna Frostveil", "Winter's Blade", "Epic", "spear", "Ice Naginata", "Frost Fans", "Absolute Zero", "Freezes the arena floor and enemy", 1583160, 8969727, false],
  ["dante_raze", "Dante Raze", "Hellfire Gunslinger", "Epic", "crossbows", "Twin Ember Crossbows", "Boot Blade", "Inferno Barrage", "A storm of burning bolts", 3347476, 16733474, false],
  ["mira_nightshade", "Mira Nightshade", "The Poison Garden", "Rare", "daggers", "Poison Daggers", "Smoke Bombs", "Venom Bloom", "Poison cloud that grows stronger", 1846044, 11206485, false],
  ["bram_ironhide", "Bram Ironhide", "The Unbroken Wall", "Rare", "axe", "War Axe", "Tower Shield", "Iron Rampage", "Unstoppable armored charge", 2764083, 13421772, false],
  ["lyra_stormsong", "Lyra Stormsong", "Voice of the Tempest", "Epic", "whip", "Lightning Whip", "Storm Chakram", "Thunder Chorus", "Chain lightning between hits", 1710648, 16772693, false],
  ["fenris_wolfborn", "Fenris Wolfborn", "The Beast Within", "Epic", "claws", "Wolf Claws", null, "Feral Frenzy", "Attack speed doubles as HP drops", 2826520, 16750916, false],
  ["isolde_bloodrose", "Isolde Bloodrose", "The Crimson Waltz", "Legendary", "rapier", "Blood Rapier", "Rose Thorn Whip", "Crimson Waltz", "Bleeding dance of a hundred cuts", 3346460, 16724821, false],
  ["orion_starforge", "Orion Starforge", "Smith of Falling Stars", "Epic", "hammer", "Meteor Hammer", "Star Shield", "Falling Star", "Summons a meteor strike", 1843256, 16759620, false],
  ["nyx_umbra", "Nyx Umbra", "The Eclipse Assassin", "Legendary", "scythe", "Shadow Scythe", "Umbra Kunai", "Eclipse Step", "Vanishes and strikes from shadow", 1184286, 10053375, false],
  ["tiberius_rex", "Tiberius Rex", "Emperor of Ashes", "Epic", "sword", "Imperial Gladius", "Lion Shield", "Emperor's Decree", "Golden shockwave command", 3352335, 16763955, false],
  ["sakura_hanami", "Sakura Hanami", "The Petal Storm", "Rare", "katana", "Petal Katana", "Sakura Shuriken", "Thousand Petals", "Blinding storm of razor petals", 3678252, 16751035, false],
  ["viktor_graves", "Viktor Graves", "The Mortician", "Rare", "spade", "Mortician's Spade", "Coffin Shield", "Six Feet Under", "Buries enemies in grave earth", 1973796, 10070664, false],
  ["aisha_sandstorm", "Aisha Sandstorm", "Queen of the Dunes", "Epic", "scimitar", "Dune Scimitar", "Sand Chakrams", "Dune Mirage", "Creates sand clones", 3680788, 16764006, false],
  ["bjorn_frostaxe", "Bjorn Frostaxe", "The Winter Jarl", "Rare", "axe", "Frost War Axe", null, "Winter's Wrath", "Freezing whirlwind", 1715256, 11197951, false],
  ["celeste_moonfall", "Celeste Moonfall", "The Lunar Oracle", "Epic", "glaive", "Moon Glaive", "Crescent Daggers", "Lunar Eclipse", "Gravity flips for the enemy", 1842228, 13424383, false],
  ["kaito_ryujin", "Kaito Ryujin", "The Tidal Dragon", "Legendary", "katana", "Dragon Katana", "Water Shuriken", "Tidal Dragon", "A dragon of water crashes down", 1058874, 3390463, false],
  ["helena_pyre", "Helena Pyre", "The Phoenix Knight", "Epic", "spear", "Flame Lance", "Pyre Shield", "Phoenix Rise", "Revives once in a burst of flame", 3676688, 16742178, false],
  ["silas_crow", "Silas Crow", "The Murder", "Rare", "claws", "Crow Talons", "Feather Blades", "Murder of Crows", "A flock tears at the enemy", 1315864, 8947882, false],
  ["zara_venom", "Zara Venom", "The Serpent Priestess", "Epic", "spear", "Serpent Spear", "Venom Vials", "Serpent's Kiss", "Deadly stacking venom", 1323036, 5635976, false],
  ["magnus_runehand", "Magnus Runehand", "The Living Rune", "Rare", "gauntlets", "Rune Gauntlets", null, "Runic Overcharge", "Runes detonate on impact", 2891796, 16755251, false],
  ["freya_valkyrie", "Freya the Valkyrie", "Chooser of the Slain", "Legendary", "spear", "Valkyrie Spear", "Wing Shield", "Chooser of the Slain", "Wings of light carry her strikes", 2894906, 16771496, false],
  ["ronan_ashwalker", "Ronan Ashwalker", "The Afterimage", "Epic", "twinblades", "Ash Twin Blades", null, "Ashen Afterimage", "Leaves burning copies of himself", 2499102, 16746564, false],
  ["jblack", "JBlack", "The Purple Storm", "Legendary", "kyoketsu", "Kyoketsu-Shoge", "Voltaic Katana + Arc Gauntlet", "Purple Lightning + Regeneration (2x)", "Purple lightning strikes, and he regenerates twice per fight", 0x14101e, 0xaa33ff, false],
  ["nova_reign", "Nova Reign", "The Solar Sovereign", "Legendary", "spear", "Radiant Spear", "Solar Wings", "Supernova Wings", "Solar wings unleash a blinding nova", 0x2c2414, 0xffcc33, false],
  ["sable_quinn", "Sable Quinn", "The Crimson Shadow", "Epic", "daggers", "Twin Crimson Daggers", "Shadow Smoke", "Shadow Waltz", "Vanishes in smoke between strikes", 0x1c1014, 0xff2244, false],
  ["ember_warden", "The Ember Warden", "Guardian of the First Gate", "Boss I", "maul", "Molten Maul", null, "Lava Slam", "Ground cracks open with lava", 2169894, 16729088, true],
  ["sister_cinder", "Sister Cinder", "The Burning Confessor", "Boss II", "whip", "Cinder Rosary Whip", "Prayer Dagger", "Burning Confession", "Forces enemies to kneel and burn", 2887702, 16737826, true],
  ["ghor_hollow", "Ghor the Hollow", "The Soul Hunger", "Boss III", "club", "Hollow Greatclub", "Ribcage Shield", "Soul Hunger", "Devours stamina and health", 1844256, 8978346, true],
  ["lady_vesper", "Lady Vesper", "Mistress of Dusk", "Boss IV", "rapier", "Dusk Rapier", "Bat Swarm", "Nightfall Waltz", "Darkness blinds the arena", 1971244, 12285951, true],
  ["bruk_titan", "Bruk, Magma Titan", "The Walking Volcano", "Boss V", "fists", "Magma Fists", null, "Volcanic Eruption", "Erupts the whole arena floor", 2890256, 16733440, true],
  ["pale_executioner", "The Pale Executioner", "Final Sentence", "Boss VI", "axe", "Executioner's Axe", "Guillotine Chain", "Final Sentence", "Instant heavy execution strike", 2236968, 14540253, true],
  ["queen_ashara", "Queen Ashara", "Reign of Ash", "Boss VII", "staff", "Ash Scepter", "Phoenix Fan", "Reign of Ash", "Ash storm that burns and blinds", 3347484, 16750916, true],
  ["malachar", "Dread Knight Malachar", "The Fallen Champion", "Boss VIII", "greatsword", "Dread Greatsword", "Skull Shield", "Dread Nova", "Wave of pure dread energy", 1315870, 16720452, true],
  ["vex_hydra", "Vex, Hydra Matriarch", "Many Heads, One Hunger", "Boss IX", "trident", "Serpent Trident", "Venom Spit", "Many Heads", "Spectral serpent heads strike", 1060894, 4521881, true],
  ["zharok", "Archdemon Zharok", "Lord of the Hellgate", "Boss X", "greatsword", "Hellfire Blade", "Demon Wings", "Hellgate", "Opens a gate that pulls enemies in", 2887439, 16724736, true],
  ["ignis", "Ignis, the Ember God", "The Living Sun", "Boss XI", "spear", "Sun Spear", "Solar Crown", "Supernova", "A miniature sun detonates", 3678730, 16763938, true],
  ["pyrrhos", "Pyrrhos, the First Flame", "End of the World", "Final Boss", "greatsword", "Primordial Greatsword", null, "Worldfire", "The arena itself becomes fire", 1706504, 16737792, true],
];

const SKIN = [0xf2c9a4, 0xd9a066, 0xa96b3f, 0x7a4a2b, 0xe8b48c, 0x8c5a34];
const HAIR = [0x17120e, 0x3a2412, 0x6b4423, 0xb8b0a4, 0x8c1d00, 0x22222e, 0xd8c49a, 0x442255];

export const CHARACTERS = RAW.map((r, i) => {
  const [id, name, title, rarity, weaponType, primaryWeapon, secondaryWeapon,
    superpower, superpowerDesc, armor, trim, isBoss] = r;
  const bossIndex = isBoss ? RAW.slice(0, i).filter((r) => r[11]).length : -1;
  const tier = rarity === "Legendary" ? 4 : rarity === "Epic" ? 3 : rarity === "Rare" ? 2 : 1;
  return {
    id, name, title, rarity, weaponType, primaryWeapon, secondaryWeapon,
    superpower, superpowerDesc, isBoss, bossIndex,
    // Bosses get gradually harder: +HP, +damage, +speed, smarter AI per step.
    difficulty: isBoss ? 1 + bossIndex * 0.16 : 1,
    priceShards: isBoss ? 1500 + bossIndex * 600 : (rarity === "Starter" ? 0 : 500 * tier),
    productId: rarity === "Starter" ? null : `emberfall.char.${id}`,
    stats: isBoss
      ? { health: Math.round(240 + bossIndex * 55), speed: 6.5 + bossIndex * 0.35,
           damage: Math.round(26 + bossIndex * 4.5), stamina: 120 }
      : { health: 120 + tier * 22, speed: 8 + (i % 5) * 0.7,
           damage: 24 + tier * 5, stamina: 100 + (i % 4) * 12 },
    colors: { armor, trim, cape: 0x111116, weapon: trim },
    appearance: {
      skin: SKIN[i % SKIN.length],
      hair: HAIR[i % HAIR.length],
      longHair: i % 3 === 1,
      scale: isBoss ? 1.22 + bossIndex * 0.045 : 1,
      horns: isBoss,
      wings: isBoss && bossIndex >= 7,
    },
    ability: `${superpower} — ${superpowerDesc}`,
  };
});

export const FIGHTERS = CHARACTERS.filter((c) => !c.isBoss);
export const BOSSES = CHARACTERS.filter((c) => c.isBoss)
  .sort((a, b) => a.bossIndex - b.bossIndex);

export function getCharacter(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}
