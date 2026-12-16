// backgrounds.js - Fight Stages, Custom Uploaded Maps, Background Images & Arena Floor Cracks
const ArenaBackgrounds = (() => {
  const CUSTOM_MAPS_KEY = "shitman_custom_maps_v1";

  const BUILTIN_STAGES = {
    desktop_arena: {
      id: "desktop_arena",
      name: "Animator's Desktop",
      imageSrc: "images/backgrounds/desktop_arena.png",
      groundColor: "#1e293b",
      accentColor: "#38bdf8",
      crackColor: "#0f172a",
      isCustom: false
    },
    minecraft_plains: {
      id: "minecraft_plains",
      name: "Minecraft Overworld",
      imageSrc: "images/backgrounds/minecraft_plains.png",
      groundColor: "#56b042",
      accentColor: "#86efac",
      crackColor: "#2d1d10",
      isCustom: false
    },
    nether_throne: {
      id: "nether_throne",
      name: "King Orange's Nether Throne",
      imageSrc: "images/backgrounds/nether_throne.png",
      groundColor: "#30161c",
      accentColor: "#fb923c",
      crackColor: "#ff7b00",
      isCustom: false
    },
    outernet_city: {
      id: "outernet_city",
      name: "The Outernet City",
      imageSrc: "images/backgrounds/outernet_city.png",
      groundColor: "#141c2e",
      accentColor: "#38bdf8",
      crackColor: "#7dd3fc",
      isCustom: false
    },
    training_dojo: {
      id: "training_dojo",
      name: "Animator Training Grid",
      imageSrc: "images/backgrounds/training_dojo.png",
      groundColor: "#262a34",
      accentColor: "#ff7a00",
      crackColor: "#ff7a00",
      isCustom: false
    }
  };

  const STAGES = { ...BUILTIN_STAGES };
  const loadedImages = {};

  function registerStageImage(st) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = st.imageSrc;
    loadedImages[st.id] = img;
  }

  Object.values(STAGES).forEach(registerStageImage);

  // Load persisted custom maps from Developer Panel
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
      return { ok: false, message: "Penyimpanan browser penuh! Coba gambar ukuran lebih kecil." };
    }
    return { ok: true, stage: newStage, message: "Map baru '" + cleanName + "' berhasil ditambahkan!" };
  }

  function removeCustomStage(stageId) {
    const st = STAGES[stageId];
    if (!st || !st.isCustom) return false;
    delete STAGES[stageId];
    delete loadedImages[stageId];
    saveCustomMaps();
    if (currentStageId === stageId) {
      currentStageId = "desktop_arena";
    }
    return true;
  }

  let currentStageId = "desktop_arena";
  let floorCracks = [];

  function setStage(stageId) {
    if (STAGES[stageId]) {
      currentStageId = stageId;
    } else {
      currentStageId = "desktop_arena";
    }
  }

  function clearCracks() {
    floorCracks = [];
  }

  function addCrack(worldX, intensity = 1.0) {
    const branches = [];
    const count = Math.min(10, Math.floor(4 + intensity * 3));
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 0.15) + Math.random() * (Math.PI * 0.7);
      const len = (24 + Math.random() * 48) * intensity;
      const midX = Math.cos(angle) * (len * 0.5) + (Math.random() - 0.5) * 14;
      const midY = Math.sin(angle) * (len * 0.5);
      const endX = Math.cos(angle) * len + (Math.random() - 0.5) * 20;
      const endY = Math.sin(angle) * len;
      branches.push({ midX, midY, endX, endY });
    }
    floorCracks.push({
      x: worldX,
      alpha: 1.0,
      width: 2 + intensity * 1.4,
      branches
    });
    if (floorCracks.length > 20) {
      floorCracks.shift();
    }
  }

  function update(dt) {
    for (let i = floorCracks.length - 1; i >= 0; i--) {
      floorCracks[i].alpha -= dt * 0.035;
      if (floorCracks[i].alpha <= 0) {
        floorCracks.splice(i, 1);
      }
    }
  }

  function draw(ctx, worldWidth, worldHeight, groundY) {
    const stage = STAGES[currentStageId] || STAGES.desktop_arena;
    const img = loadedImages[stage.id];

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, 0, 0, worldWidth, worldHeight);
      // Subtle lower floor shading for custom uploaded maps so stickmen remain crisp
      if (stage.isCustom) {
        const grad = ctx.createLinearGradient(0, groundY - 12, 0, worldHeight);
        grad.addColorStop(0, "rgba(0,0,0,0.22)");
        grad.addColorStop(1, "rgba(0,0,0,0.68)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, groundY, worldWidth, worldHeight - groundY);
      }
    } else {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, worldWidth, worldHeight);
      ctx.fillStyle = stage.groundColor;
      ctx.fillRect(0, groundY, worldWidth, worldHeight - groundY);
    }

    // Ground highlight line with subtle glow
    ctx.save();
    ctx.strokeStyle = stage.accentColor;
    ctx.shadowColor = stage.accentColor;
    ctx.shadowBlur = 10;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(worldWidth, groundY);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Render persistent arena cracks on the floor
    floorCracks.forEach((crack) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, crack.alpha);
      ctx.strokeStyle = stage.crackColor;
      ctx.lineWidth = crack.width;
      ctx.lineCap = "round";
      crack.branches.forEach((b) => {
        ctx.beginPath();
        ctx.moveTo(crack.x, groundY + 1);
        ctx.lineTo(crack.x + b.midX, groundY + b.midY);
        ctx.lineTo(crack.x + b.endX, groundY + b.endY);
        ctx.stroke();
      });
      ctx.restore();
    });

    ctx.restore();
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
