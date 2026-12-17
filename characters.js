// characters.js - All 11 Alan Becker Stickmen, Skills, Awakening & Visual Profiles
const CHARACTERS = {
  tsc: {
    id: "tsc",
    name: "THE SECOND COMING",
    shortName: "TSC",
    title: "The Chosen One's Return",
    color: "#ff7b00",
    secondaryColor: "#4ade80",
    hollowHead: true,
    eyeGlow: null,
    awakenedEyeGlow: "#22c55e",
    weaponType: "pencil",
    price: 0,
    icon: "images/skills/tsc_beam.png",
    description: "Stickman oranye berkepala berongga ciptaan Animator. Memiliki potensi kekuatan hijau tersembunyi (Awakened Form), manipulasi energi, kecepatan super, dan daya tahan tinggi.",
    awakeningName: "AWAKENED GREEN FORM",
    basicSkill: {
      id: "tsc_basic",
      name: "Pencil Slash",
      type: "dash_melee",
      color: "#ff9e2c",
      icon: "images/skills/tsc_beam.png"
    },
    skills: [
      { id: "tsc_s1", name: "Energy Projection", desc: "Menembakkan bola energi oranye berkecepatan tinggi.", type: "projectile", color: "#ff7b00", icon: "images/skills/tsc_beam.png" },
      { id: "tsc_s2", name: "Super Speed & Strength", desc: "Kombo pukulan kilat beruntun yang menjatuhkan lawan.", type: "rush", color: "#fb923c", icon: "images/skills/tsc_beam.png" },
      { id: "tsc_s3", name: "Tactical Flight Dash", desc: "Dash udara cepat dengan hantaman energi.", type: "air_dash", color: "#fdba74", icon: "images/skills/tsc_beam.png" },
      { id: "tsc_s4", name: "Awakened Laser Beam", desc: "Tembakan laser hijau raksasa yang meretakkan arena.", type: "beam", color: "#22c55e", icon: "images/skills/tsc_beam.png" }
    ]
  },

  tco: {
    id: "tco",
    name: "THE CHOSEN ONE",
    shortName: "TCO",
    title: "Legendary Hollow-Head",
    color: "#18181b",
    secondaryColor: "#ff4500",
    hollowHead: true,
    eyeGlow: "#ff5500",
    awakenedEyeGlow: "#ffbe0b",
    weaponType: "fire_hands",
    price: 1200,
    icon: "images/skills/tco_fire.png",
    description: "Stickman hitam legendaris dengan kekuatan manipulasi api, laser mata, penerbangan taktis, kekuatan super, dan ketahanan ekstrem.",
    awakeningName: "INFERNO OVERDRIVE",
    basicSkill: {
      id: "tco_basic",
      name: "Flame Jab",
      type: "dash_melee",
      color: "#ff5500",
      icon: "images/skills/tco_fire.png"
    },
    skills: [
      { id: "tco_s1", name: "Fire Manipulation", desc: "Rentetan bola api panas mengikuti arah kepala.", type: "projectile", color: "#ff4500", icon: "images/skills/tco_fire.png" },
      { id: "tco_s2", name: "Energy Projection", desc: "Laser mata merah-oranye menembus pertahanan.", type: "beam", color: "#ffbe0b", icon: "images/skills/tco_fire.png" },
      { id: "tco_s3", name: "Flight Meteor Dash", desc: "Terjang cepat berbalut api yang melempar musuh.", type: "air_dash", color: "#f97316", icon: "images/skills/tco_fire.png" },
      { id: "tco_s4", name: "Supernova Explosion", desc: "Ledakan energi & api area luas di sekitar tubuh.", type: "nova", color: "#ef4444", icon: "images/skills/tco_fire.png" }
    ]
  },

  tdl: {
    id: "tdl",
    name: "THE DARK LORD",
    shortName: "TDL",
    title: "Vira-Band Destroyer",
    color: "#dc2626",
    secondaryColor: "#111827",
    hollowHead: true,
    eyeGlow: "#ef4444",
    awakenedEyeGlow: "#ff0033",
    weaponType: "virablade",
    price: 1500,
    icon: "images/skills/tdl_virus.png",
    description: "Penguasa virus komputer dengan Vira-Blade merah, manipulasi teknologi, teleportasi kilat, dan proyeksi energi penghancur.",
    awakeningName: "VIRA-BAND UNLEASHED",
    basicSkill: {
      id: "tdl_basic",
      name: "Vira-Blade Cut",
      type: "dash_melee",
      color: "#ef4444",
      icon: "images/skills/tdl_virus.png"
    },
    skills: [
      { id: "tdl_s1", name: "Virus Manipulation", desc: "Melepas kubus virus merah yang meledak saat kena.", type: "projectile", color: "#dc2626", icon: "images/skills/tdl_virus.png" },
      { id: "tdl_s2", name: "Teleportation Strike", desc: "Teleport ke belakang musuh dan menebas.", type: "teleport", color: "#991b1b", icon: "images/skills/tdl_virus.png" },
      { id: "tdl_s3", name: "Tech Manipulation", desc: "Gelombang kode virus yang meng-stun lawan.", type: "nova", color: "#f87171", icon: "images/skills/tdl_virus.png" },
      { id: "tdl_s4", name: "Vira-Energy Beam", desc: "Meriam energi gelap merah berdaya hancur tinggi.", type: "beam", color: "#ef4444", icon: "images/skills/tdl_virus.png" }
    ]
  },

  ko: {
    id: "ko",
    name: "KING ORANGE",
    shortName: "KING",
    title: "Wielder of the Command Staff",
    color: "#ea580c",
    secondaryColor: "#facc15",
    hollowHead: false,
    hasCrown: true,
    weaponType: "ko_staff",
    price: 1600,
    icon: "images/skills/ko_staff.png",
    description: "Raja dunia Minecraft dengan tongkat ikon Minecraft & Command Block. Mampu memanipulasi blok, item, dan realitas Minecraft.",
    awakeningName: "DOUBLE MINECRAFT ICON",
    basicSkill: {
      id: "ko_basic",
      name: "Staff Slam",
      type: "dash_melee",
      color: "#f97316",
      icon: "images/skills/ko_staff.png"
    },
    skills: [
      { id: "ko_s1", name: "Block Manipulation", desc: "Melempar blok Obsidian & Magma raksasa.", type: "projectile", color: "#f97316", icon: "images/skills/minecraft_block.png" },
      { id: "ko_s2", name: "Item Manipulation", desc: "Tembakan proyektil TNT & Fire Charge beruntun.", type: "rush", color: "#facc15", icon: "images/skills/ko_staff.png" },
      { id: "ko_s3", name: "Staff Power Beam", desc: "Sinar energi ikon Minecraft dari ujung tongkat.", type: "beam", color: "#fb923c", icon: "images/skills/ko_staff.png" },
      { id: "ko_s4", name: "Reality Black Hole", desc: "Pusaran realitas Minecraft yang menarik & membanting lawan.", type: "nova", color: "#1e1b4b", icon: "images/skills/ko_staff.png" }
    ]
  },

  victim: {
    id: "victim",
    name: "VICTIM",
    shortName: "VICTIM",
    title: "The First Stickman",
    color: "#475569",
    secondaryColor: "#94a3b8",
    hollowHead: true,
    weaponType: "lasso",
    price: 900,
    icon: "images/skills/victim_lasso.png",
    description: "Stickman pertama yang selamat dari penghapusan Animator. Mengandalkan kecerdasan taktis, manipulasi alat animasi, dan kekuatan fisik terlatih.",
    awakeningName: "ANIMATION MASTER",
    basicSkill: {
      id: "vic_basic",
      name: "Pencil Whip",
      type: "dash_melee",
      color: "#64748b",
      icon: "images/skills/victim_lasso.png"
    },
    skills: [
      { id: "vic_s1", name: "Animation Manipulation", desc: "Menjerat lawan dengan tali lasso toolbar dan membantingnya.", type: "projectile", color: "#94a3b8", icon: "images/skills/victim_lasso.png" },
      { id: "vic_s2", name: "Tactical Intelligence", desc: "Serangan balik presisi tinggi dengan kecepatan penuh.", type: "rush", color: "#cbd5e1", icon: "images/skills/victim_lasso.png" },
      { id: "vic_s3", name: "Super Strength Slam", desc: "Hantaman berat yang meretakkan tanah arena.", type: "nova", color: "#475569", icon: "images/skills/victim_lasso.png" },
      { id: "vic_s4", name: "Toolbar Eraser Beam", desc: "Garis seleksi animator yang mengikis HP lawan.", type: "beam", color: "#38bdf8", icon: "images/skills/victim_lasso.png" }
    ]
  },

  herobrine: {
    id: "herobrine",
    name: "HEROBRINE",
    shortName: "HEROBRINE",
    title: "Supernatural Minecraft Entity",
    color: "#1e293b",
    secondaryColor: "#a855f7",
    hollowHead: false,
    whiteEyes: true,
    weaponType: "none",
    price: 1400,
    icon: "images/skills/herobrine_lightning.png",
    description: "Entitas supranatural bermata putih bercahaya. Ahli teleportasi, ilusi bayangan, manipulasi blok bedrock, dan petir langit.",
    awakeningName: "SUPERNATURAL OVERLORD",
    basicSkill: {
      id: "hb_basic",
      name: "Shadow Palm",
      type: "dash_melee",
      color: "#a855f7",
      icon: "images/skills/herobrine_lightning.png"
    },
    skills: [
      { id: "hb_s1", name: "Teleportation", desc: "Menghilang dan muncul tepat di dekat musuh.", type: "teleport", color: "#c084fc", icon: "images/skills/herobrine_lightning.png" },
      { id: "hb_s2", name: "Illusion Rush", desc: "Serangan bayangan berkecepatan tinggi.", type: "rush", color: "#e879f9", icon: "images/skills/herobrine_lightning.png" },
      { id: "hb_s3", name: "Block Manipulation", desc: "Melempar blok Bedrock & Netherrack.", type: "projectile", color: "#6366f1", icon: "images/skills/minecraft_block.png" },
      { id: "hb_s4", name: "Supernatural Lightning", desc: "Gelombang petir putih-ungu yang menyambar area.", type: "nova", color: "#f8fafc", icon: "images/skills/herobrine_lightning.png" }
    ]
  },

  purple: {
    id: "purple",
    name: "PURPLE",
    shortName: "PURPLE",
    title: "Acrobatic Elytra Warrior",
    color: "#9333ea",
    secondaryColor: "#e879f9",
    hollowHead: false,
    weaponType: "purple_sword",
    price: 750,
    icon: "images/skills/purple_blade.png",
    description: "Petarung lincah ahli parkour, penguasaan pedang & panah, serta taktik pertarungan udara akrobatik.",
    awakeningName: "DRAGON WINGS ASCENSION",
    basicSkill: {
      id: "pur_basic",
      name: "Elytra Dive Kick",
      type: "dash_melee",
      color: "#a855f7",
      icon: "images/skills/purple_blade.png"
    },
    skills: [
      { id: "pur_s1", name: "Weapon Mastery", desc: "Tembakan panah ungu & tebasan pedang cepat.", type: "projectile", color: "#c084fc", icon: "images/skills/purple_blade.png" },
      { id: "pur_s2", name: "Parkour Flip Combo", desc: "Kombo tendangan akrobatik beruntun.", type: "rush", color: "#9333ea", icon: "images/skills/purple_blade.png" },
      { id: "pur_s3", name: "Agility Air-Dash", desc: "Lompatan jauh di udara untuk menyerang dari atas.", type: "air_dash", color: "#e879f9", icon: "images/skills/purple_blade.png" },
      { id: "pur_s4", name: "Tactical Dragon Burst", desc: "Ledakan nafas naga ungu di sekitar arena.", type: "nova", color: "#7e22ce", icon: "images/skills/purple_blade.png" }
    ]
  },

  green: {
    id: "green",
    name: "GREEN",
    shortName: "GREEN",
    title: "Master of Combat & Music",
    color: "#16a34a",
    secondaryColor: "#86efac",
    hollowHead: false,
    weaponType: "note_staff",
    price: 700,
    icon: "images/skills/green_music.png",
    description: "Stickman hijau yang memadukan seni bela diri lincah, penguasaan senjata, dan manipulasi gelombang suara musik.",
    awakeningName: "SYMPHONY OVERDRIVE",
    basicSkill: {
      id: "grn_basic",
      name: "Note Block Jab",
      type: "dash_melee",
      color: "#22c55e",
      icon: "images/skills/green_music.png"
    },
    skills: [
      { id: "grn_s1", name: "Sound Manipulation", desc: "Menembakkan gelombang not balok sonik.", type: "projectile", color: "#22c55e", icon: "images/skills/green_music.png" },
      { id: "grn_s2", name: "Combat & Agility", desc: "Serangan kombo bela diri cepat.", type: "rush", color: "#4ade80", icon: "images/skills/green_music.png" },
      { id: "grn_s3", name: "Weapon Dash", desc: "Terjangan tongkat musik berkecepatan tinggi.", type: "air_dash", color: "#15803d", icon: "images/skills/green_music.png" },
      { id: "grn_s4", name: "Sonic Bass Shockwave", desc: "Ledakan bass musik yang menggetarkan seluruh layar.", type: "nova", color: "#86efac", icon: "images/skills/green_music.png" }
    ]
  },

  yellow: {
    id: "yellow",
    name: "YELLOW",
    shortName: "YELLOW",
    title: "Redstone & Command Genius",
    color: "#eab308",
    secondaryColor: "#ef4444",
    hollowHead: false,
    weaponType: "redstone_staff",
    price: 700,
    icon: "images/skills/yellow_redstone.png",
    description: "Insinyur jenius ahli Redstone, penciptaan teknologi, dan hacking sistem lawan.",
    awakeningName: "COMMAND BLOCK MODE",
    basicSkill: {
      id: "yel_basic",
      name: "Redstone Spark",
      type: "dash_melee",
      color: "#facc15",
      icon: "images/skills/yellow_redstone.png"
    },
    skills: [
      { id: "yel_s1", name: "Redstone Manipulation", desc: "Menembakkan pulsa listrik Redstone bermuatan tinggi.", type: "projectile", color: "#ef4444", icon: "images/skills/yellow_redstone.png" },
      { id: "yel_s2", name: "Hacking Pulse", desc: "Meretas sistem musuh hingga terkena stun singkat.", type: "nova", color: "#eab308", icon: "images/skills/yellow_redstone.png" },
      { id: "yel_s3", name: "Engineering Rush", desc: "Serangan piston mekanik beruntun.", type: "rush", color: "#fde047", icon: "images/skills/yellow_redstone.png" },
      { id: "yel_s4", name: "Technology Beam", desc: "Meriam laser Command Block berpresisi tinggi.", type: "beam", color: "#f97316", icon: "images/skills/yellow_redstone.png" }
    ]
  },

  red: {
    id: "red",
    name: "RED",
    shortName: "RED",
    title: "Fierce Animal Tamer",
    color: "#ef4444",
    secondaryColor: "#fca5a5",
    hollowHead: false,
    weaponType: "katana",
    price: 0,
    icon: "images/skills/red_wolf.png",
    description: "Petarung agresif dengan kelincahan tinggi, penguasaan senjata, dan kemampuan memanggil hewan Minecraft untuk membantu bertarung.",
    awakeningName: "BEAST PACK FURY",
    basicSkill: {
      id: "red_basic",
      name: "Agile Claw Combo",
      type: "dash_melee",
      color: "#ef4444",
      icon: "images/skills/red_wolf.png"
    },
    skills: [
      { id: "red_s1", name: "Animal Control", desc: "Memanggil roh serigala/lebah yang menerjang lawan.", type: "projectile", color: "#f87171", icon: "images/skills/red_wolf.png" },
      { id: "red_s2", name: "Combat & Weapon Skills", desc: "Tebasan pedang cepat bertubi-tubi.", type: "rush", color: "#dc2626", icon: "images/skills/red_wolf.png" },
      { id: "red_s3", name: "Agility Pounce", desc: "Lompatan menerkam secepat kilat.", type: "air_dash", color: "#fca5a5", icon: "images/skills/red_wolf.png" },
      { id: "red_s4", name: "Wild Stampede", desc: "Gelombang serangan kawanan hewan liar.", type: "nova", color: "#b91c1c", icon: "images/skills/red_wolf.png" }
    ]
  },

  blue: {
    id: "blue",
    name: "BLUE",
    shortName: "BLUE",
    title: "Master Alchemist & Archer",
    color: "#2563eb",
    secondaryColor: "#93c5fd",
    hollowHead: false,
    weaponType: "potion",
    price: 0,
    icon: "images/skills/blue_potion.png",
    description: "Ahli meracik ramuan (Alchemy), penggunaan item bertarung, panahan akurat, dan teknik bertahan hidup.",
    awakeningName: "NETHER WART OVERCHARGE",
    basicSkill: {
      id: "blu_basic",
      name: "Nether Wart Strike",
      type: "dash_melee",
      color: "#3b82f6",
      icon: "images/skills/blue_potion.png"
    },
    skills: [
      { id: "blu_s1", name: "Potion Brewing", desc: "Melempar Splash Potion of Harming ke arah lawan.", type: "projectile", color: "#8b5cf6", icon: "images/skills/blue_potion.png" },
      { id: "blu_s2", name: "Alchemy Elixir", desc: "Memulihkan sebagian HP & meningkatkan energi!", type: "heal", color: "#22c55e", icon: "images/skills/blue_potion.png" },
      { id: "blu_s3", name: "Item Usage Volley", desc: "Tembakan panah & ramuan beruntun.", type: "rush", color: "#60a5fa", icon: "images/skills/blue_potion.png" },
      { id: "blu_s4", name: "Survival Cauldron Blast", desc: "Ledakan alkimia biru yang mendorong musuh jauh.", type: "nova", color: "#2563eb", icon: "images/skills/blue_potion.png" }
    ]
  }
};

const CHARACTER_LIST = Object.values(CHARACTERS);
if (typeof StickmanIcons !== "undefined") {
  CHARACTER_LIST.forEach((ch) => {
    ch.icon = StickmanIcons.getCharacterDataUri(ch);
    ch.basicSkill.icon = StickmanIcons.getSkillDataUri(ch.basicSkill.type, ch.basicSkill.color);
    ch.skills.forEach((sk) => {
      sk.icon = StickmanIcons.getSkillDataUri(sk.type, sk.color);
    });
  });
}
