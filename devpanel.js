// devpanel.js - Upgraded Authenticated Developer Control Center (Username: Mrfarid, Password: farid@255)
const DevPanel = (() => {
  const DEV_USER = "Mrfarid";
  const DEV_PASS = "farid@255";
  let isAuthenticated = false;
  let activeSubTab = "devSubMaps"; // 'devSubMaps' | 'devSubCombat' | 'devSubAccounts' | 'devSubUi'
  let charFilter = "all";
  let pendingUploadedImageData = "";

  function authenticate(username, password) {
    if (username === DEV_USER && password === DEV_PASS) {
      isAuthenticated = true;
      return { ok: true, message: "Akses Developer Diterima! Selamat datang, Mrfarid." };
    }
    return { ok: false, message: "Username atau Password Developer salah!" };
  }

  function switchSubTab(subId) {
    activeSubTab = subId;
    renderPanel();
  }

  function setCharFilter(val) {
    charFilter = val;
    renderCombatEditor();
  }

  // Handle Map Image File Upload (resizes to 1600x720 JPEG/PNG for crisp 120 FPS rendering & safe storage)
  function handleMapFileUpload(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const offCanvas = document.createElement("canvas");
        offCanvas.width = 1600;
        offCanvas.height = 720;
        const octx = offCanvas.getContext("2d");
        octx.drawImage(img, 0, 0, 1600, 720);
        pendingUploadedImageData = offCanvas.toDataURL("image/jpeg", 0.82);

        const prev = document.getElementById("devMapPreviewImg");
        if (prev) {
          prev.src = pendingUploadedImageData;
          prev.style.display = "block";
        }
        const msg = document.getElementById("devMapUploadMsg");
        if (msg) {
          msg.style.color = "#4ade80";
          msg.textContent = "Gambar siap diupload! Isi nama map lalu klik Simpan Map.";
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function handleMapUrlChange(urlVal) {
    const clean = (urlVal || "").trim();
    if (!clean) return;
    pendingUploadedImageData = clean;
    const prev = document.getElementById("devMapPreviewImg");
    if (prev) {
      prev.src = clean;
      prev.style.display = "block";
    }
  }

  function saveUploadedMap() {
    const nameEl = document.getElementById("devMapNameInput");
    const groundEl = document.getElementById("devMapGroundColor");
    const accentEl = document.getElementById("devMapAccentColor");
    const crackEl = document.getElementById("devMapCrackColor");
    const msgEl = document.getElementById("devMapUploadMsg");

    const name = nameEl ? nameEl.value : "";
    const res = ArenaBackgrounds.addCustomStage({
      name,
      imageSrc: pendingUploadedImageData,
      groundColor: groundEl ? groundEl.value : "#1e293b",
      accentColor: accentEl ? accentEl.value : "#ff7b00",
      crackColor: crackEl ? crackEl.value : "#0f172a"
    });

    if (msgEl) {
      msgEl.style.color = res.ok ? "#4ade80" : "#fb7185";
      msgEl.textContent = res.message;
    }

    if (res.ok && res.stage) {
      pendingUploadedImageData = "";
      changeStage(res.stage.id);
      renderPanel();
      if (window.refreshLobbyUI) window.refreshLobbyUI();
    }
  }

  function deleteCustomMap(stageId) {
    if (confirm("Hapus custom map ini?")) {
      ArenaBackgrounds.removeCustomStage(stageId);
      GameData.saveSettings({ selectedStage: ArenaBackgrounds.getStageId() });
      renderPanel();
      if (window.refreshLobbyUI) window.refreshLobbyUI();
    }
  }

  function renderCombatEditor() {
    const dmgContainer = document.getElementById("devDamageEditor");
    if (!dmgContainer) return;

    const list = charFilter === "all"
      ? CHARACTER_LIST
      : CHARACTER_LIST.filter((c) => c.id === charFilter);

    dmgContainer.innerHTML = list.map((ch) => {
      const cStats = DamageSystem.getCharacterStats(ch.id);
      const allSkills = [ch.basicSkill, ...ch.skills];
      const skillInputs = allSkills.map((sk) => {
        const sStats = DamageSystem.getSkillStats(sk.id);
        return `
          <div class="dev-skill-row">
            <span>${sk.name}</span>
            <div style="display:flex; gap:6px; align-items:center;">
              <label>DMG: <input type="number" value="${sStats.damage}" onchange="DevPanel.updateSkill('${sk.id}', this.value, undefined)" /></label>
              <label>CD(s): <input type="number" step="0.1" value="${sStats.cooldown}" onchange="DevPanel.updateSkill('${sk.id}', undefined, this.value)" /></label>
            </div>
          </div>
        `;
      }).join("");

      return `
        <div class="glass-card dev-char-block">
          <div class="dev-char-top">
            <strong style="color:${ch.color}; font-size:13px;">● ${ch.name}</strong>
            <label>Nyawa (HP): <input type="number" value="${cStats.hp}" onchange="DevPanel.updateHP('${ch.id}', this.value)" /></label>
          </div>
          ${skillInputs}
        </div>
      `;
    }).join("");
  }

  function renderPanel() {
    const authBox = document.getElementById("devAuthBox");
    const contentBox = document.getElementById("devContentBox");
    if (!authBox || !contentBox) return;

    if (!isAuthenticated) {
      authBox.style.display = "block";
      contentBox.style.display = "none";
      return;
    }

    authBox.style.display = "none";
    contentBox.style.display = "block";

    // Highlight active Dev Sub-Tab
    document.querySelectorAll("[data-dev-sub]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-dev-sub") === activeSubTab);
    });
    document.querySelectorAll(".dev-sub-section").forEach((sec) => {
      sec.style.display = sec.id === activeSubTab ? "block" : "none";
    });

    const settings = GameData.getSettings();

    // --- SUB-TAB 1: MAPS & ARENA PHYSICS ---
    const bgSelect = document.getElementById("devStageSelect");
    if (bgSelect) {
      bgSelect.innerHTML = ArenaBackgrounds.getStageList().map(
        (st) => `<option value="${st.id}" ${st.id === ArenaBackgrounds.getStageId() ? "selected" : ""}>${st.name}${st.isCustom ? " [CUSTOM]" : ""}</option>`
      ).join("");
    }

    const customListEl = document.getElementById("devCustomMapsList");
    if (customListEl) {
      const customs = ArenaBackgrounds.getStageList().filter((s) => s.isCustom);
      if (customs.length === 0) {
        customListEl.innerHTML = `<small style="color:#94a3b8;">Belum ada custom map yang diupload.</small>`;
      } else {
        customListEl.innerHTML = customs.map((cm) => `
          <div class="dev-acc-row" style="padding:6px 0; border-bottom:1px solid rgba(255,255,255,0.08);">
            <div style="display:flex; align-items:center; gap:8px;">
              <img src="${cm.imageSrc}" style="width:54px; height:32px; object-fit:cover; border-radius:6px; border:1px solid ${cm.accentColor};" />
              <strong>${cm.name}</strong>
            </div>
            <div style="display:flex; gap:6px;">
              <button class="glass-btn secondary sm" onclick="DevPanel.changeStage('${cm.id}'); DevPanel.renderPanel();">Pakai</button>
              <button class="glass-btn danger sm" onclick="DevPanel.deleteCustomMap('${cm.id}')">Hapus</button>
            </div>
          </div>
        `).join("");
      }
    }

    // Sync Arena Physics Inputs
    const gravEl = document.getElementById("devGravityInput");
    const spdEl = document.getElementById("devGameSpeedInput");
    const awkEl = document.getElementById("devAwakenRateInput");
    const godEl = document.getElementById("devGodModeCheck");
    const hitEl = document.getElementById("devHitboxCheck");
    if (gravEl) gravEl.value = settings.gravityScale;
    if (spdEl) spdEl.value = settings.gameSpeed;
    if (awkEl) awkEl.value = settings.awakenRate;
    if (godEl) godEl.checked = Boolean(settings.devGodMode);
    if (hitEl) hitEl.checked = Boolean(settings.hitboxDebug);

    // --- SUB-TAB 2: CHARACTERS & SKILLS ---
    const filterSelect = document.getElementById("devCharFilterSelect");
    if (filterSelect) {
      filterSelect.innerHTML = `<option value="all">Semua Karakter (11 Stickmen)</option>` +
        CHARACTER_LIST.map((c) => `<option value="${c.id}" ${c.id === charFilter ? "selected" : ""}>${c.name}</option>`).join("");
    }
    renderCombatEditor();

    // --- SUB-TAB 3: PLAYER ACCOUNTS ---
    const accContainer = document.getElementById("devAccountsList");
    if (accContainer) {
      const accounts = GameData.adminGetAllAccounts();
      if (accounts.length === 0) {
        accContainer.innerHTML = "<p style='color:#94a3b8; font-size:12px;'>Belum ada akun player yang terdaftar.</p>";
      } else {
        accContainer.innerHTML = accounts.map((acc) => `
          <div class="glass-card dev-acc-row">
            <div>
              <strong>${acc.username}</strong> (Pass: <code>${acc.password}</code>)<br/>
              <small style="color:#94a3b8;">Unlocked: ${acc.unlockedCharacters.length}/11 | Wins: ${acc.wins || 0}</small>
            </div>
            <div class="dev-acc-controls" style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
              <label>Money: <input type="number" value="${acc.money}" onchange="DevPanel.editAccount('${acc.username}', 'money', this.value)" /></label>
              <label>Level: <input type="number" value="${acc.level}" onchange="DevPanel.editAccount('${acc.username}', 'level', this.value)" /></label>
              <button class="glass-btn secondary sm" onclick="DevPanel.unlockAllForUser('${acc.username}')">Unlock All</button>
              <button class="glass-btn danger sm" onclick="DevPanel.deleteUser('${acc.username}')">Hapus</button>
            </div>
          </div>
        `).join("");
      }
    }

    // --- SUB-TAB 4: UI & CONTROLS DEFAULTS ---
    const devCtrlRange = document.getElementById("devCtrlSizeRange");
    const devSkillRange = document.getElementById("devSkillSizeRange");
    if (devCtrlRange) devCtrlRange.value = settings.controlSize;
    if (devSkillRange) devSkillRange.value = settings.skillSize;
  }

  function updatePhysicsSetting(key, val) {
    GameData.saveSettings({ [key]: val });
  }

  function createNewPlayerAccount() {
    const uEl = document.getElementById("devNewAccUser");
    const pEl = document.getElementById("devNewAccPass");
    const mEl = document.getElementById("devNewAccMoney");
    const res = GameData.adminCreateAccount(
      uEl ? uEl.value : "",
      pEl ? pEl.value : "",
      mEl ? mEl.value : 1000,
      1
    );
    alert(res.message);
    if (res.ok) {
      if (uEl) uEl.value = "";
      if (pEl) pEl.value = "";
      renderPanel();
    }
  }

  function updateHP(charId, hp) {
    DamageSystem.setCharacterHP(charId, hp);
  }

  function updateSkill(skillId, dmg, cd) {
    DamageSystem.setSkillDamage(skillId, dmg, cd);
  }

  function changeStage(stageId) {
    ArenaBackgrounds.setStage(stageId);
    GameData.saveSettings({ selectedStage: stageId });
    if (window.refreshLobbyUI) window.refreshLobbyUI();
  }

  function editAccount(username, field, value) {
    GameData.adminUpdateAccount(username, { [field]: Math.max(0, Number(value) || 0) });
    if (window.refreshLobbyUI) window.refreshLobbyUI();
  }

  function unlockAllForUser(username) {
    const allIds = CHARACTER_LIST.map((c) => c.id);
    const allCos = StickmanShop.COSMETICS.map((c) => c.id);
    GameData.adminUpdateAccount(username, { unlockedCharacters: allIds, ownedCosmetics: allCos });
    renderPanel();
    if (window.refreshLobbyUI) window.refreshLobbyUI();
  }

  function deleteUser(username) {
    if (confirm("Hapus akun " + username + "?")) {
      GameData.adminDeleteAccount(username);
      renderPanel();
      if (window.refreshLobbyUI) window.refreshLobbyUI();
    }
  }

  function resetAllDamages() {
    DamageSystem.resetDefaults();
    renderPanel();
    alert("Semua damage & HP dikembalikan ke default!");
  }

  return {
    authenticate,
    switchSubTab,
    setCharFilter,
    handleMapFileUpload,
    handleMapUrlChange,
    saveUploadedMap,
    deleteCustomMap,
    updatePhysicsSetting,
    createNewPlayerAccount,
    renderPanel,
    updateHP,
    updateSkill,
    changeStage,
    editAccount,
    unlockAllForUser,
    deleteUser,
    resetAllDamages
  };
})();
