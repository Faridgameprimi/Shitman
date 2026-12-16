// backgrounds.js - Fight Stages, Background Images & Arena Floor Cracks
const ArenaBackgrounds = (() => {
  const STAGES = {
    desktop_arena: {
      id: "desktop_arena",
      name: "Animator's Desktop",
      imageSrc: "images/backgrounds/desktop_arena.png",
      groundColor: "#1e293b",
      accentColor: "#38bdf8",
      crackColor: "#0f172a"
    },
    minecraft_plains: {
      id: "minecraft_plains",
      name: "Minecraft Overworld",
      imageSrc: "images/backgrounds/minecraft_plains.png",
      groundColor: "#56b042",
      accentColor: "#86efac",
      crackColor: "#2d1d10"
    },
    nether_throne: {
      id: "nether_throne",
      name: "King Orange's Nether Throne",
      imageSrc: "images/backgrounds/nether_throne.png",
      groundColor: "#30161c",
      accentColor: "#fb923c",
      crackColor: "#ff7b00"
    },
    outernet_city: {
      id: "outernet_city",
      name: "The Outernet City",
      imageSrc: "images/backgrounds/outernet_city.png",
      groundColor: "#141c2e",
      accentColor: "#38bdf8",
      crackColor: "#7dd3fc"
    },
    training_dojo: {
      id: "training_dojo",
      name: "Animator Training Grid",
      imageSrc: "images/backgrounds/training_dojo.png",
      groundColor: "#262a34",
      accentColor: "#ff7a00",
      crackColor: "#ff7a00"
    }
  };

  const loadedImages = {};
  Object.values(STAGES).forEach((st) => {
    const img = new Image();
    img.src = st.imageSrc;
    loadedImages[st.id] = img;
  });

  let currentStageId = "desktop_arena";
  let floorCracks = [];

  function setStage(stageId) {
    if (STAGES[stageId]) {
      currentStageId = stageId;
    }
  }

  function clearCracks() {
    floorCracks = [];
  }

  function addCrack(worldX, intensity = 1.0) {
    const branches = [];
    const count = Math.min(9, Math.floor(4 + intensity * 3));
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
    if (floorCracks.length > 18) {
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
    } else {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, worldWidth, worldHeight);
      ctx.fillStyle = stage.groundColor;
      ctx.fillRect(0, groundY, worldWidth, worldHeight - groundY);
    }

    // Ground highlight line
    ctx.save();
    ctx.strokeStyle = stage.accentColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(worldWidth, groundY);
    ctx.stroke();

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
    STAGE_LIST: Object.values(STAGES),
    setStage,
    getStageId: () => currentStageId,
    addCrack,
    clearCracks,
    update,
    draw
  };
})();
