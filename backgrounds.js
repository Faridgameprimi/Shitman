// backgrounds.js - Offscreen-Cached Procedural Arenas, Custom Uploaded Maps & Zero-Blur Floor Cracks
const ArenaBackgrounds = (() => {
  const CUSTOM_MAPS_KEY = "shitman_custom_maps_v1";
  const CACHE_W = 1600;
  const CACHE_H = 720;
  const GROUND_Y = 575;

  const BUILTIN_STAGES = {
    desktop_arena: {
      id: "desktop_arena",
      name: "Animator's Desktop",
      groundColor: "#141d2e",
      accentColor: "#38bdf8",
      crackColor: "#090f1a",
      isCustom: false
    },
    minecraft_plains: {
      id: "minecraft_plains",
      name: "Minecraft Overworld",
      groundColor: "#3f7d32",
      accentColor: "#86efac",
      crackColor: "#2a1b0e",
      isCustom: false
    },
    nether_throne: {
      id: "nether_throne",
      name: "King Orange's Nether Throne",
      groundColor: "#2a1218",
      accentColor: "#fb923c",
      crackColor: "#ff6a00",
      isCustom: false
    },
    outernet_city: {
      id: "outernet_city",
      name: "The Outernet City",
      groundColor: "#11192b",
      accentColor: "#38bdf8",
      crackColor: "#7dd3fc",
      isCustom: false
    },
    training_dojo: {
      id: "training_dojo",
      name: "Animator Training Grid",
      groundColor: "#1c202a",
      accentColor: "#ff7a00",
      crackColor: "#ff9e2c",
      isCustom: false
    }
  };

  const STAGES = { ...BUILTIN_STAGES };
  const loadedImages = {};
  const bakedCache = {}; // Offscreen canvas cache per stageId!

  function bakeBuiltinStage(id) {
    const c = document.createElement("canvas");
    c.width = CACHE_W;
    c.height = CACHE_H;
    const g = c.getContext("2d");

    if (id === "desktop_arena") {
      // Sleek Alan Becker Animator Desktop Monitor
      const sky = g.createLinearGradient(0, 0, 0, GROUND_Y);
      sky.addColorStop(0, "#0b1930");
      sky.addColorStop(0.55, "#152b4f");
      sky.addColorStop(1, "#1e3a5f");
      g.fillStyle = sky;
      g.fillRect(0, 0, CACHE_W, GROUND_Y);

      // Soft ambient glow behind center fight zone
      const rg = g.createRadialGradient(800, 310, 40, 800, 310, 620);
      rg.addColorStop(0, "rgba(56, 189, 248, 0.22)");
      rg.addColorStop(1, "rgba(11, 25, 48, 0)");
      g.fillStyle = rg;
      g.fillRect(0, 0, CACHE_W, GROUND_Y);

      // Subtle drafting window frame lines
      g.strokeStyle = "rgba(148, 163, 184, 0.08)";
      g.lineWidth = 1;
      for (let x = 0; x <= CACHE_W; x += 80) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, GROUND_Y); g.stroke();
      }
      for (let y = 0; y <= GROUND_Y; y += 80) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(CACHE_W, y); g.stroke();
      }

      // Stylized desktop icons left side
      const icons = [
        { x: 90, y: 120, col: "#facc15", label: "Flash" },
        { x: 90, y: 225, col: "#38bdf8", label: "Assets" },
        { x: 90, y: 330, col: "#fb7185", label: "Trash" },
        { x: 1455, y: 120, col: "#4ade80", label: "MC.exe" },
        { x: 1455, y: 225, col: "#c084fc", label: "Net" }
      ];
      icons.forEach((ic) => {
        g.fillStyle = "rgba(255,255,255,0.08)";
        g.fillRect(ic.x - 10, ic.y - 10, 68, 74);
        g.fillStyle = ic.col;
        g.fillRect(ic.x + 8, ic.y + 4, 32, 28);
        g.fillStyle = "rgba(255,255,255,0.55)";
        g.fillRect(ic.x + 6, ic.y + 42, 36, 5);
      });

      // Faint floating animator toolbar window silhouette
      g.fillStyle = "rgba(15, 23, 42, 0.45)";
      g.strokeStyle = "rgba(125, 211, 252, 0.25)";
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(500, 110, 600, 290, 14);
      g.fill();
      g.stroke();
      g.fillStyle = "rgba(56, 189, 248, 0.14)";
      g.fillRect(500, 110, 600, 28);
      g.fillStyle = "#fb7185"; g.beginPath(); g.arc(522, 124, 5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#facc15"; g.beginPath(); g.arc(540, 124, 5, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#4ade80"; g.beginPath(); g.arc(558, 124, 5, 0, Math.PI * 2); g.fill();

      // Taskbar ground floor
      const floor = g.createLinearGradient(0, GROUND_Y, 0, CACHE_H);
      floor.addColorStop(0, "#17253d");
      floor.addColorStop(1, "#090f1d");
      g.fillStyle = floor;
      g.fillRect(0, GROUND_Y, CACHE_W, CACHE_H - GROUND_Y);

      // Subtle taskbar buttons across floor
      for (let i = 0; i < 9; i++) {
        g.fillStyle = i === 0 ? "rgba(56,189,248,0.28)" : "rgba(255,255,255,0.08)";
        g.fillRect(240 + i * 124, GROUND_Y + 38, 76, 42);
      }
    } else if (id === "minecraft_plains") {
      // Sunset Minecraft Overworld hills
      const sky = g.createLinearGradient(0, 0, 0, GROUND_Y);
      sky.addColorStop(0, "#1d4ed8");
      sky.addColorStop(0.55, "#60a5fa");
      sky.addColorStop(0.88, "#fde68a");
      sky.addColorStop(1, "#fed7aa");
      g.fillStyle = sky;
      g.fillRect(0, 0, CACHE_W, GROUND_Y);

      // Blocky sun
      g.fillStyle = "rgba(254, 240, 138, 0.35)";
      g.fillRect(1140, 76, 118, 118);
      g.fillStyle = "#fef08a";
      g.fillRect(1160, 96, 78, 78);

      // Blocky clouds
      const clouds = [[160, 100, 180], [520, 140, 220], [880, 90, 150], [1340, 150, 170]];
      g.fillStyle = "rgba(255, 255, 255, 0.72)";
      clouds.forEach(([cx, cy, cw]) => {
        g.fillRect(cx, cy, cw, 28);
        g.fillRect(cx + 28, cy - 18, cw * 0.55, 18);
      });

      // Distant blocky mountains
      g.fillStyle = "#256338";
      const hills = [
        [0, 440, 260], [210, 400, 310], [490, 460, 220],
        [720, 410, 290], [1000, 385, 340], [1320, 435, 300]
      ];
      hills.forEach(([hx, hy, hw]) => {
        g.fillRect(hx, hy, hw, GROUND_Y - hy);
        g.fillStyle = "#4ade80";
        g.fillRect(hx, hy, hw, 18);
        g.fillStyle = "#256338";
      });

      // Blocky trees
      const trees = [180, 390, 1190, 1420];
      trees.forEach((tx) => {
        g.fillStyle = "#5c3a21";
        g.fillRect(tx, GROUND_Y - 120, 26, 120);
        g.fillStyle = "#166534";
        g.fillRect(tx - 38, GROUND_Y - 180, 102, 70);
        g.fillStyle = "#22c55e";
        g.fillRect(tx - 24, GROUND_Y - 210, 74, 38);
      });

      // Grass + Dirt voxel floor
      g.fillStyle = "#5c3a21";
      g.fillRect(0, GROUND_Y, CACHE_W, CACHE_H - GROUND_Y);
      g.fillStyle = "#49a83b";
      g.fillRect(0, GROUND_Y, CACHE_W, 28);
      g.fillStyle = "#2d7c22";
      for (let x = 0; x < CACHE_W; x += 40) {
        g.fillRect(x, GROUND_Y + 20 + ((x * 7) % 16), 24, 10);
      }
      g.fillStyle = "rgba(0,0,0,0.16)";
      for (let x = 0; x < CACHE_W; x += 64) {
        for (let y = GROUND_Y + 40; y < CACHE_H; y += 36) {
          g.fillRect(x + ((y / 36) % 2) * 32, y, 22, 18);
        }
      }
    } else if (id === "nether_throne") {
      // Dramatic Crimson Nether Citadel
      const sky = g.createLinearGradient(0, 0, 0, GROUND_Y);
      sky.addColorStop(0, "#12060b");
      sky.addColorStop(0.55, "#3b0d14");
      sky.addColorStop(1, "#6b1b11");
      g.fillStyle = sky;
      g.fillRect(0, 0, CACHE_W, GROUND_Y);

      const lavaGlow = g.createRadialGradient(800, GROUND_Y, 40, 800, GROUND_Y, 680);
      lavaGlow.addColorStop(0, "rgba(251, 146, 60, 0.34)");
      lavaGlow.addColorStop(1, "rgba(59, 13, 20, 0)");
      g.fillStyle = lavaGlow;
      g.fillRect(0, 0, CACHE_W, GROUND_Y);

      // Basalt citadel pillars
      const pillars = [120, 350, 620, 940, 1220, 1440];
      pillars.forEach((px, idx) => {
        const w = idx % 2 === 0 ? 78 : 54;
        g.fillStyle = "#1f0e14";
        g.fillRect(px, 0, w, GROUND_Y);
        g.fillStyle = "rgba(251, 146, 60, 0.16)";
        g.fillRect(px + w - 8, 0, 8, GROUND_Y);
      });

      // Distant glowing command throne arch
      g.strokeStyle = "rgba(251, 146, 60, 0.35)";
      g.lineWidth = 6;
      g.beginPath();
      g.arc(800, 460, 210, Math.PI, 0);
      g.stroke();

      // Floor obsidian + glowing lava veins
      const floor = g.createLinearGradient(0, GROUND_Y, 0, CACHE_H);
      floor.addColorStop(0, "#2d1218");
      floor.addColorStop(1, "#120608");
      g.fillStyle = floor;
      g.fillRect(0, GROUND_Y, CACHE_W, CACHE_H - GROUND_Y);
      g.fillStyle = "rgba(255, 106, 0, 0.35)";
      for (let x = 60; x < CACHE_W; x += 220) {
        g.fillRect(x, GROUND_Y + 46, 110, 16);
      }
    } else if (id === "outernet_city") {
      // Sleek Neon Outernet Skyline
      const sky = g.createLinearGradient(0, 0, 0, GROUND_Y);
      sky.addColorStop(0, "#050b18");
      sky.addColorStop(0.6, "#0c1f3f");
      sky.addColorStop(1, "#143055");
      g.fillStyle = sky;
      g.fillRect(0, 0, CACHE_W, GROUND_Y);

      // Stars
      g.fillStyle = "rgba(255,255,255,0.6)";
      for (let i = 0; i < 60; i++) {
        const sx = (i * 197) % CACHE_W;
        const sy = (i * 73) % 300;
        g.fillRect(sx, sy, (i % 3) + 1, (i % 3) + 1);
      }

      // Skyscrapers
      const bldgs = [
        [20, 230, 110], [150, 160, 130], [310, 270, 95], [430, 190, 120],
        [580, 135, 145], [750, 210, 115], [900, 120, 150], [1080, 240, 100],
        [1210, 175, 135], [1370, 210, 120], [1510, 260, 90]
      ];
      bldgs.forEach(([bx, by, bw], idx) => {
        g.fillStyle = idx % 2 === 0 ? "#091224" : "#0e1a33";
        g.fillRect(bx, by, bw, GROUND_Y - by);
        g.fillStyle = idx % 3 === 0 ? "rgba(56, 189, 248, 0.3)" : "rgba(192, 132, 252, 0.25)";
        for (let wy = by + 22; wy < GROUND_Y - 24; wy += 28) {
          for (let wx = bx + 14; wx < bx + bw - 18; wx += 24) {
            if (((wx + wy) % 5) !== 0) g.fillRect(wx, wy, 10, 12);
          }
        }
      });

      // Floor cyber bridge
      const floor = g.createLinearGradient(0, GROUND_Y, 0, CACHE_H);
      floor.addColorStop(0, "#112038");
      floor.addColorStop(1, "#050b16");
      g.fillStyle = floor;
      g.fillRect(0, GROUND_Y, CACHE_W, CACHE_H - GROUND_Y);
      g.strokeStyle = "rgba(56, 189, 248, 0.25)";
      g.lineWidth = 2;
      for (let x = 0; x <= CACHE_W; x += 120) {
        g.beginPath();
        g.moveTo(x, GROUND_Y);
        g.lineTo(x + (x - 800) * 0.25, CACHE_H);
        g.stroke();
      }
    } else {
      // training_dojo - Crisp Animator Blueprint Grid
      g.fillStyle = "#161a24";
      g.fillRect(0, 0, CACHE_W, CACHE_H);
      g.strokeStyle = "rgba(255, 122, 0, 0.08)";
      g.lineWidth = 1;
      for (let x = 0; x <= CACHE_W; x += 50) {
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, CACHE_H); g.stroke();
      }
      for (let y = 0; y <= CACHE_H; y += 50) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(CACHE_W, y); g.stroke();
      }
      g.strokeStyle = "rgba(255, 122, 0, 0.2)";
      g.lineWidth = 2;
      g.beginPath();
      g.arc(800, 340, 180, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.arc(800, 340, 90, 0, Math.PI * 2);
      g.stroke();

      g.fillStyle = "#202634";
      g.fillRect(0, GROUND_Y, CACHE_W, CACHE_H - GROUND_Y);
      g.strokeStyle = "rgba(255, 158, 44, 0.24)";
      for (let x = 0; x <= CACHE_W; x += 100) {
        g.beginPath(); g.moveTo(x, GROUND_Y); g.lineTo(x, CACHE_H); g.stroke();
      }
    }

    bakedCache[id] = c;
  }

  // Bake all built-in stages once upfront for instantaneous stage switching
  Object.keys(BUILTIN_STAGES).forEach(bakeBuiltinStage);

  function registerStageImage(st) {
    if (!st.imageSrc) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = CACHE_W;
      c.height = CACHE_H;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0, CACHE_W, CACHE_H);
      const grad = g.createLinearGradient(0, GROUND_Y - 12, 0, CACHE_H);
      grad.addColorStop(0, "rgba(0,0,0,0.22)");
      grad.addColorStop(1, "rgba(0,0,0,0.68)");
      g.fillStyle = grad;
      g.fillRect(0, GROUND_Y, CACHE_W, CACHE_H - GROUND_Y);
      bakedCache[st.id] = c;
    };
    img.src = st.imageSrc;
    loadedImages[st.id] = img;
  }

  function loadCustomMaps() {
    try {
      const raw = localStorage.getItem(CUSTOM_MAPS_KEY);
      if (!raw) return;
      const customList = JSON.parse(raw);
      if (Array.isArray(customList)) {
        customList.forEach((st) => {
          if (st && st.id && st.imageSrc) {
            st.isCustom = true;
            STAGES[st.id] = st;
            registerStageImage(st);
          }
        });
      }
    } catch (e) {}
  }

  function saveCustomMaps() {
    try {
      const customs = Object.values(STAGES).filter((s) => s.isCustom);
      localStorage.setItem(CUSTOM_MAPS_KEY, JSON.stringify(customs));
      return true;
    } catch (e) {
      return false;
    }
  }

  loadCustomMaps();

  function addCustomStage({ name, imageSrc, groundColor = "#1e293b", accentColor = "#ff7b00", crackColor = "#0f172a" }) {
    const cleanName = (name || "").trim();
    if (!cleanName) return { ok: false, message: "Nama map wajib diisi!" };
    if (!imageSrc) return { ok: false, message: "Gambar map belum dipilih atau URL kosong!" };

    const id = "custom_map_" + Date.now();
    const newStage = {
      id,
      name: cleanName,
      imageSrc,
      groundColor,
      accentColor,
      crackColor,
      isCustom: true
    };

    STAGES[id] = newStage;
    registerStageImage(newStage);
    const saved = saveCustomMaps();
    if (!saved) {
      delete STAGES[id];
      delete loadedImages[id];
      delete bakedCache[id];
      return { ok: false, message: "Penyimpanan browser penuh! Coba gambar lebih kecil." };
    }
    return { ok: true, stage: newStage, message: "Map baru '" + cleanName + "' berhasil ditambahkan!" };
  }

  function removeCustomStage(stageId) {
    const st = STAGES[stageId];
    if (!st || !st.isCustom) return false;
    delete STAGES[stageId];
    delete loadedImages[stageId];
    delete bakedCache[stageId];
    saveCustomMaps();
    if (currentStageId === stageId) {
      currentStageId = "desktop_arena";
    }
    return true;
  }

  let currentStageId = "desktop_arena";
  let floorCracks = [];

  function setStage(stageId) {
    currentStageId = STAGES[stageId] ? stageId : "desktop_arena";
  }

  function clearCracks() {
    floorCracks = [];
  }

  function addCrack(worldX, intensity = 1.0) {
    const branches = [];
    const count = Math.min(8, Math.floor(3 + intensity * 3));
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 0.15 + Math.random() * (Math.PI * 0.7);
      const len = (22 + Math.random() * 44) * intensity;
      const midX = Math.cos(angle) * (len * 0.5) + (Math.random() - 0.5) * 14;
      const midY = Math.sin(angle) * (len * 0.5);
      const endX = Math.cos(angle) * len + (Math.random() - 0.5) * 18;
      const endY = Math.sin(angle) * len;
      branches.push({ midX, midY, endX, endY });
    }
    floorCracks.push({
      x: worldX,
      alpha: 1.0,
      width: 2 + intensity * 1.2,
      branches
    });
    if (floorCracks.length > 14) {
      floorCracks.shift();
    }
  }

  function update(dt) {
    for (let i = floorCracks.length - 1; i >= 0; i--) {
      floorCracks[i].alpha -= dt * 0.04;
      if (floorCracks[i].alpha <= 0) {
        floorCracks.splice(i, 1);
      }
    }
  }

  function draw(ctx, worldWidth, worldHeight, groundY) {
    const stage = STAGES[currentStageId] || STAGES.desktop_arena;
    const cached = bakedCache[stage.id];

    if (cached) {
      ctx.drawImage(cached, 0, 0, worldWidth, worldHeight);
    } else {
      ctx.fillStyle = "#162033";
      ctx.fillRect(0, 0, worldWidth, worldHeight);
      ctx.fillStyle = stage.groundColor;
      ctx.fillRect(0, groundY, worldWidth, worldHeight - groundY);
    }

    // Ultra-fast layered ground glow line (ZERO shadowBlur!)
    ctx.strokeStyle = stage.accentColor;
    ctx.globalAlpha = 0.24;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(worldWidth, groundY);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(worldWidth, groundY);
    ctx.stroke();

    // Arena floor cracks
    if (floorCracks.length > 0) {
      ctx.lineCap = "round";
      ctx.strokeStyle = stage.crackColor;
      for (let i = 0; i < floorCracks.length; i++) {
        const crack = floorCracks[i];
        ctx.globalAlpha = Math.max(0, crack.alpha);
        ctx.lineWidth = crack.width;
        ctx.beginPath();
        for (let j = 0; j < crack.branches.length; j++) {
          const b = crack.branches[j];
          ctx.moveTo(crack.x, groundY + 1);
          ctx.lineTo(crack.x + b.midX, groundY + b.midY);
          ctx.lineTo(crack.x + b.endX, groundY + b.endY);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  return {
    STAGES,
    getStageList: () => Object.values(STAGES),
    get STAGE_LIST() { return Object.values(STAGES); },
    setStage,
    getStageId: () => currentStageId,
    addCustomStage,
    removeCustomStage,
    addCrack,
    clearCracks,
    update,
    draw
  };
})();
