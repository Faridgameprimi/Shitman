// characters.js - Daftar 11 Karakter Alan Becker Berserta Semua Skill Asli
const CHARACTER_ROSTER = {
  tsc: {
    id: "tsc",
    name: "THE SECOND COMING",
    shortName: "TSC",
    title: "The Chosen One's Return",
    color: "#ff7600",
    glowColor: "#3cff7a",
    hollowHead: true,
    canFly: true,
    weapon: "none",
    archetype: "rushdown",
    price: 0,
    portrait: "images/characters/tsc.png",
    description: "Stickman oranye berkepala berongga ciptaan Alan Becker. Memiliki potensi Awakened Form dengan petir hijau mematikan, energi murni, dan kemampuan terbang.",
    passiveTraits: ["Flight (Double Jump / Hover)", "Enhanced Durability (+20% Armor)"],
    allSkillsList: [
      "Awakened Form", "Energy Manipulation", "Flight",
      "Super Strength", "Super Speed", "Energy Projection", "Enhanced Durability"
    ],
    skills: [
      { key: "s1", name: "Energy Manipulation", type: "projectile", icon: "images/skills/energy.png", color: "#3cff7a", desc: "Menembakkan bola energi hijau ke arah bidikan kepala." },
      { key: "s2", name: "Energy Projection", type: "beam", icon: "images/skills/energy.png", color: "#00ff88", desc: "Menembakkan sinar laser energi hijau jarak jauh." },
      { key: "s3", name: "Super Strength", type: "slam", icon: "images/skills/awakened.png", color: "#ff9900", desc: "Pukulan penghancur tanah dengan gelombang kejut." },
      { key: "s4", name: "Super Speed", type: "dash_strike", icon: "images/skills/flight.png", color: "#66ffaa", desc: "Meluncur super cepat menembus musuh." },
      { key: "ult", name: "Awakened Form", type: "awaken_ult", icon: "images/skills/awakened.png", color: "#22ff66", desc: "Mengaktifkan mode Awakened Form! Meningkatkan damage, speed, terbang & ledakan energi." }
    ]
  },

  tco: {
    id: "tco",
    name: "THE CHOSEN ONE",
    shortName: "TCO",
    title: "The Legendary Outcast",
    color: "#1e222b",
    glowColor: "#ff5500",
    hollowHead: true,
    canFly: true,
    weapon: "none",
    archetype: "rushdown",
    price: 1200,
    portrait: "images/characters/tco.png",
    description: "Stickman legendaris berkepala hitam berongga yang menguasai api, sinar laser mata, kecepatan supersonik, dan kekuatan penghancur.",
    passiveTraits: ["Flight (Aerial Mastery)", "High Durability (+24% Armor)"],
    allSkillsList: [
      "Fire Manipulation", "Energy Manipulation", "Flight",
      "Super Strength", "Super Speed", "Energy Projection", "High Durability"
    ],
    skills: [
      { key: "s1", name: "Fire Manipulation", type: "projectile", icon: "images/skills/fire.png", color: "#ff5500", desc: "Menembakkan bola api membara mengikuti arah kepala." },
      { key: "s2", name: "Energy Projection", type: "beam", icon: "images/skills/fire.png", color: "#ff2200", desc: "Menembakkan laser panas dari mata ke arah musuh." },
      { key: "s3", name: "Super Strength", type: "slam", icon: "images/skills/fire.png", color: "#ff8800", desc: "Hantaman meteor bertenaga super." },
      { key: "s4", name: "Super Speed", type: "dash_strike", icon: "images/skills/flight.png", color: "#ffaa33", desc: "Serangan kilat berkecepatan tinggi." },
      { key: "ult", name: "Energy Manipulation", type: "nova_ult", icon: "images/skills/fire.png", color: "#ff3300", desc: "Ledakan energi & api raksasa yang membakar seluruh arena." }
    ]
  },

  tdl: {
    id: "tdl",
    name: "THE DARK LORD",
    shortName: "TDL",
    title: "Creator of ViraBots",
    color: "#e6192e",
    glowColor: "#ff1a3c",
    hollowHead: true,
    canFly: true,
    weapon: "virablade",
    archetype: "trickster",
    price: 1500,
    portrait: "images/characters/tdl.png",
    description: "Stickman merah berongga dengan ViraBand di tangannya. Mampu memanipulasi virus komputer, pedang energi, dan teleportasi.",
    passiveTraits: ["Flight", "High Durability (+24% Armor)"],
    allSkillsList: [
      "Virus Manipulation", "Technology Manipulation", "Energy Projection",
      "Flight", "Teleportation", "Super Strength", "High Durability"
    ],
    skills: [
      { key: "s1", name: "Virus Manipulation", type: "projectile", icon: "images/skills/virus.png", color: "#ff1a3c", desc: "Meluncurkan kawanan ViraBot & duri virus merah." },
      { key: "s2", name: "Technology Manipulation", type: "wave", icon: "images/skills/virus.png", color: "#ff4d6d", desc: "Tebasan ViraBlade energi digital berkecepatan tinggi." },
      { key: "s3", name: "Energy Projection", type: "beam", icon: "images/skills/virus.png", color: "#cc0022", desc: "Meriam plasma merah Vira-Core." },
      { key: "s4", name: "Teleportation", type: "teleport", icon: "images/skills/virus.png", color: "#ff3355", desc: "Teleportasi instan ke belakang musuh dan menyerang." },
      { key: "ult", name: "Super Strength", type: "nova_ult", icon: "images/skills/virus.png", color: "#ff002b", desc: "Hantaman Vira-Overload menghancurkan kode arena." }
    ]
  },

  king_orange: {
    id: "king_orange",
    name: "KING ORANGE",
    shortName: "KING",
    title: "Wielder of Command Block Staff",
    color: "#e65c00",
    glowColor: "#ff9900",
    hollowHead: false,
    canFly: false,
    weapon: "command_staff",
    archetype: "zoner",
    price: 2000,
    portrait: "images/characters/king_orange.png",
    description: "Penguasa Nether dengan tongkat Command Block. Mampu memanipulasi blok Minecraft, ikon aplikasi, senjata legendaris, dan realitas.",
    passiveTraits: ["Staff Power (Jangkauan Melee Luas)", "High Armor (+26%)"],
    allSkillsList: [
      "Minecraft Icon Manipulation", "Block Manipulation", "Item Manipulation",
      "Energy Projection", "Staff Power", "Reality Manipulation (Minecraft World)"
    ],
    skills: [
      { key: "s1", name: "Block Manipulation", type: "projectile", icon: "images/skills/command_block.png", color: "#ff8800", desc: "Melempar blok Obsidian & TNT ke arah bidikan." },
      { key: "s2", name: "Minecraft Icon Manipulation", type: "projectile", icon: "images/skills/minecraft_icon.png", color: "#55cc44", desc: "Meluncurkan ikon Minecraft raksasa yang berputar." },
      { key: "s3", name: "Item Manipulation", type: "wave", icon: "images/skills/command_block.png", color: "#33ddff", desc: "Menyerang dengan kombo Diamond Sword & Trident." },
      { key: "s4", name: "Energy Projection", type: "beam", icon: "images/skills/command_block.png", color: "#ff6600", desc: "Sinar energi Command Block dari ujung tongkat." },
      { key: "ult", name: "Reality Manipulation (Minecraft World)", type: "nova_ult", icon: "images/skills/command_block.png", color: "#ffaa00", desc: "Staff Power Vortex: menarik musuh & meledakkan realitas Minecraft!" }
    ]
  },

  victim: {
    id: "victim",
    name: "VICTIM",
    shortName: "VICTIM",
    title: "The First Creation",
    color: "#5f6670",
    glowColor: "#aeb8c4",
    hollowHead: false,
    canFly: false,
    weapon: "none",
    archetype: "tactician",
    price: 1100,
    portrait: "images/characters/victim.png",
    description: "Stickman pertama yang selamat dari penghapusan. Mengandalkan kecerdasan taktis, seni bela diri, dan manipulasi alat animasi.",
    passiveTraits: ["Enhanced Durability (+22% Armor)", "Tactical Counter"],
    allSkillsList: [
      "Super Strength", "Combat Skills", "Tactical Intelligence",
      "Animation Manipulation", "Enhanced Durability"
    ],
    skills: [
      { key: "s1", name: "Animation Manipulation", type: "stun_projectile", icon: "images/skills/animation_tool.png", color: "#cbd5e1", desc: "Menembakkan Lasso Tool yang mengunci pergerakan musuh sejenak." },
      { key: "s2", name: "Combat Skills", type: "dash_strike", icon: "images/skills/animation_tool.png", color: "#94a3b8", desc: "Kombo bela diri jarak dekat super presisi." },
      { key: "s3", name: "Tactical Intelligence", type: "counter_shield", icon: "images/skills/shield.png", color: "#e2e8f0", desc: "Mengaktifkan perisai taktis & meledakkan gelombang balik." },
      { key: "s4", name: "Super Strength", type: "slam", icon: "images/skills/animation_tool.png", color: "#64748b", desc: "Bantingan kekuatan penuh ke lantai." },
      { key: "ult", name: "Enhanced Durability", type: "awaken_ult", icon: "images/skills/shield.png", color: "#f8fafc", desc: "Mode Overdrive Box: meningkatkan pertahanan, memulihkan HP & serangan balik." }
    ]
  },

  herobrine: {
    id: "herobrine",
    name: "HEROBRINE",
    shortName: "HEROBRINE",
    title: "The Mythical Entity",
    color: "#36251b",
    glowColor: "#e0f7ff",
    hollowHead: false,
    canFly: true,
    weapon: "none",
    archetype: "trickster",
    price: 1800,
    portrait: "images/characters/herobrine.png",
    description: "Entitas misterius bermata putih bercahaya. Menguasai teleportasi, bayangan ilusi, manipulasi blok, dan petir supernatural.",
    passiveTraits: ["Glowing White Eyes", "Supernatural Hover"],
    allSkillsList: [
      "Teleportation", "Illusion", "Block Manipulation", "Supernatural Powers"
    ],
    skills: [
      { key: "s1", name: "Teleportation", type: "teleport", icon: "images/skills/herobrine_bolt.png", color: "#e0f7ff", desc: "Menghilang dan muncul di belakang lawan." },
      { key: "s2", name: "Illusion", type: "clone_rush", icon: "images/skills/herobrine_bolt.png", color: "#90e0ef", desc: "Memanggil klon bayangan ilusi yang menyerbu musuh." },
      { key: "s3", name: "Block Manipulation", type: "slam", icon: "images/skills/command_block.png", color: "#48cae4", desc: "Memunculkan pilar Bedrock dari bawah tanah." },
      { key: "s4", name: "Supernatural Powers", type: "projectile", icon: "images/skills/herobrine_bolt.png", color: "#ffffff", desc: "Tembakan petir supernatural bermata putih." },
      { key: "ult", name: "Supernatural Powers", type: "nova_ult", icon: "images/skills/herobrine_bolt.png", color: "#caf0f8", desc: "Badai Petir Supernatural yang menyambar seluruh arena!" }
    ]
  },

  purple: {
    id: "purple",
    name: "PURPLE",
    shortName: "PURPLE",
    title: "Agile Parkour Archer",
    color: "#9d4edd",
    glowColor: "#c77dff",
    hollowHead: false,
    canFly: false,
    weapon: "bow",
    archetype: "trickster",
    price: 850,
    portrait: "images/characters/purple.png",
    description: "Stickman ungu yang lincah dengan kemampuan parkour tinggi, busur panah, dan taktik akrobatik.",
    passiveTraits: ["High Agility (+Speed)", "Parkour Double Jump"],
    allSkillsList: [
      "Combat Skills", "Weapon Mastery", "Agility", "Tactical Intelligence", "Parkour"
    ],
    skills: [
      { key: "s1", name: "Weapon Mastery", type: "projectile", icon: "images/skills/bow_arrow.png", color: "#c77dff", desc: "Menembakkan panah berkecepatan tinggi sesuai bidikan kepala." },
      { key: "s2", name: "Parkour", type: "dash_strike", icon: "images/skills/flight.png", color: "#e0aaff", desc: "Lompatan parkour akrobatik diikuti tendangan udara." },
      { key: "s3", name: "Agility", type: "teleport", icon: "images/skills/flight.png", color: "#9d4edd", desc: "Gerakan menghindar cepat meninggalkan asap ungu." },
      { key: "s4", name: "Tactical Intelligence", type: "wave", icon: "images/skills/bow_arrow.png", color: "#7b2cbf", desc: "Panah jebakan firework dengan ledakan area." },
      { key: "ult", name: "Combat Skills", type: "nova_ult", icon: "images/skills/bow_arrow.png", color: "#e0aaff", desc: "Badai panah Elytra & serangan bela diri beruntun!" }
    ]
  },

  green: {
    id: "green",
    name: "GREEN",
    shortName: "GREEN",
    title: "Martial Artist & Musician",
    color: "#2ecc58",
    glowColor: "#69f0ae",
    hollowHead: false,
    canFly: false,
    weapon: "staff",
    archetype: "rushdown",
    price: 800,
    portrait: "images/characters/green.png",
    description: "Stickman hijau yang jago bela diri, pancingan/tongkat, dan manipulasi gelombang musik Note Block.",
    passiveTraits: ["Kung-Fu Combo Speed", "Musical Resonance"],
    allSkillsList: [
      "Sound Manipulation (Music)", "Combat Skills", "Agility", "Weapon Skills"
    ],
    skills: [
      { key: "s1", name: "Sound Manipulation (Music)", type: "projectile", icon: "images/skills/music_note.png", color: "#69f0ae", desc: "Menembakkan gelombang nada musik sonik." },
      { key: "s2", name: "Weapon Skills", type: "wave", icon: "images/skills/music_note.png", color: "#2ecc58", desc: "Sabetan tongkat bambu & pancingan jarak menengah." },
      { key: "s3", name: "Agility", type: "dash_strike", icon: "images/skills/flight.png", color: "#00e676", desc: "Tendangan berputar akrobatik." },
      { key: "s4", name: "Combat Skills", type: "slam", icon: "images/skills/music_note.png", color: "#1de9b6", desc: "Pukulan kung-fu bertenaga dalam." },
      { key: "ult", name: "Sound Manipulation (Music)", type: "nova_ult", icon: "images/skills/music_note.png", color: "#00ff7f", desc: "Simfoni Note Block raksasa yang menghempaskan musuh!" }
    ]
  },

  yellow: {
    id: "yellow",
    name: "YELLOW",
    shortName: "YELLOW",
    title: "Redstone & Tech Engineer",
    color: "#f5ca18",
    glowColor: "#ffe548",
    hollowHead: false,
    canFly: false,
    weapon: "redstone_staff",
    archetype: "zoner",
    price: 850,
    portrait: "images/characters/yellow.png",
    description: "Insinyur jenius tim stickman. Menguasai Redstone, meriam otomatis, piston peluncur, dan hacking sistem.",
    passiveTraits: ["High Max Energy (+115)", "Redstone Tech"],
    allSkillsList: [
      "Redstone Manipulation", "Technology Creation", "Engineering", "Hacking"
    ],
    skills: [
      { key: "s1", name: "Redstone Manipulation", type: "beam", icon: "images/skills/redstone.png", color: "#ff3333", desc: "Menembakkan sinar energi Redstone bertegangan tinggi." },
      { key: "s2", name: "Technology Creation", type: "turret", icon: "images/skills/redstone.png", color: "#ffaa00", desc: "Membangun Turret Redstone otomatis yang menembaki musuh!" },
      { key: "s3", name: "Engineering", type: "slam", icon: "images/skills/command_block.png", color: "#ffd60a", desc: "Peluncur Piston mekanik yang melontarkan lawan." },
      { key: "s4", name: "Hacking", type: "stun_projectile", icon: "images/skills/redstone.png", color: "#ff5555", desc: "Meretas musuh untuk memberi efek stun & gangguan sistem." },
      { key: "ult", name: "Technology Creation", type: "nova_ult", icon: "images/skills/redstone.png", color: "#ff2222", desc: "Overload Reaktor Redstone & hujan TNT otomatis!" }
    ]
  },

  red: {
    id: "red",
    name: "RED",
    shortName: "RED",
    title: "Animal Tamer & Fierce Brawler",
    color: "#eb3434",
    glowColor: "#ff6b6b",
    hollowHead: false,
    canFly: false,
    weapon: "sword",
    archetype: "rushdown",
    price: 750,
    portrait: "images/characters/red.png",
    description: "Petarung pemberani yang dekat dengan hewan-hewan Minecraft. Mengandalkan serangan jarak dekat buas dan panggilan hewan.",
    passiveTraits: ["Fierce Brawler", "Animal Spirit Bond"],
    allSkillsList: [
      "Animal Control", "Combat Skills", "Agility", "Weapon Skills"
    ],
    skills: [
      { key: "s1", name: "Animal Control", type: "clone_rush", icon: "images/skills/animal.png", color: "#ff7b54", desc: "Memanggil roh Serigala & Ravager untuk menerjang musuh." },
      { key: "s2", name: "Weapon Skills", type: "wave", icon: "images/skills/animal.png", color: "#ff3333", desc: "Tebasan pedang ganda beruntun." },
      { key: "s3", name: "Agility", type: "dash_strike", icon: "images/skills/flight.png", color: "#ff5252", desc: "Lompatan terkaman cepat ke arah target." },
      { key: "s4", name: "Combat Skills", type: "slam", icon: "images/skills/animal.png", color: "#d90429", desc: "Hantaman tinju brawler penuh tenaga." },
      { key: "ult", name: "Animal Control", type: "nova_ult", icon: "images/skills/animal.png", color: "#ff4d4d", desc: "Amukan Kawanan Ravager & Piglin yang menggilas arena!" }
    ]
  },

  blue: {
    id: "blue",
    name: "BLUE",
    shortName: "BLUE",
    title: "Master Alchemist & Survivalist",
    color: "#2d8af5",
    glowColor: "#64b5f6",
    hollowHead: false,
    canFly: false,
    weapon: "bow",
    archetype: "zoner",
    price: 750,
    portrait: "images/characters/blue.png",
    description: "Ahli ramuan (Potion Brewing) dan alkimia. Mampu melempar ramuan berbahaya sekaligus menyembuhkan diri sendiri.",
    passiveTraits: ["Alchemist Regeneration", "High Max Energy (+115)"],
    allSkillsList: [
      "Potion Brewing", "Alchemy", "Item Usage", "Survival Skills"
    ],
    skills: [
      { key: "s1", name: "Potion Brewing", type: "projectile", icon: "images/skills/potion.png", color: "#3b82f6", desc: "Melempar Splash Potion of Harming ke arah bidikan." },
      { key: "s2", name: "Alchemy", type: "heal_buff", icon: "images/skills/potion.png", color: "#38bdf8", desc: "Meminum Ramuan Penyembuh & Kecepatan (Heal HP + Buff)." },
      { key: "s3", name: "Item Usage", type: "projectile", icon: "images/skills/bow_arrow.png", color: "#60a5fa", desc: "Kombo panah & Fire Charge bertubi-tubi." },
      { key: "s4", name: "Survival Skills", type: "slam", icon: "images/skills/shield.png", color: "#2563eb", desc: "Bantingan taktis bertahan hidup & gelombang perisai." },
      { key: "ult", name: "Potion Brewing", type: "nova_ult", icon: "images/skills/potion.png", color: "#00b4d8", desc: "Hujan Ramuan Alkimia & ledakan Nether Wart!" }
    ]
  }
};
