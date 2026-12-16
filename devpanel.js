// devpanel.js - Authenticated Developer Panel (Username: Mrfarid, Password: farid@255)
const DevPanel = (() => {
  const DEV_USER = "Mrfarid";
  const DEV_PASS = "farid@255";
  let isAuthenticated = false;

  function authenticate(username, password) {
    if (username === DEV_USER && password === DEV_PASS) {
      isAuthenticated = true;
      return { ok: true, message: "Akses Developer Diterima! Selamat datang, Mrfarid." };
    }
    return { ok: false, message: "Username atau Password Developer salah!" };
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

    // 1. Render Character HP & Skill Damage Editor
    const dmgContainer = document.getElementById("devDamageEditor");
    if (dmgContainer) {
      dmgContainer.innerHTML = CHARACTER_LIST.map((ch) => {
        const cStats = DamageSystem.getCharacterStats(ch.id);
        const allSkills = [ch.basicSkill, ...ch.skills];
        const skillInputs = allSkills.map((sk) => {
          const sStats = DamageSystem.getSkillStats(sk.id);
          return `
            <div class="dev-skill-row">
              <span>${sk.name}</span>
              <label>DMG: <input type="number" value="${sStats.damage}" onchange="DevPanel.updateSkill('${sk.id}', this.value, undefined)" /></label>
              <label>CD(s): <input type="number" step="0.1" value="${sStats.cooldown}" onchange="DevPanel.updateSkill('${sk.id}', undefined, this.value)" /></label>
            </div>
          `;
        }).join("");

        return `
          <div class="glass-card dev-char-block">
            <div class="dev-char-top">
              <strong style="color:${ch.color}">${ch.name}</strong>
              <label>Nyawa (HP): <input type="number" value="${cStats.hp}" onchange="DevPanel.updateHP('${ch.id}', this.value)" /></label>
            </div>
            ${skillInputs}
          </div>
        `;
      }).join("");
    }

    // 2. Render Background Selector
    const bgSelect = document.getElementById("devStageSelect");
    if (bgSelect) {
      bgSelect.innerHTML = ArenaBackgrounds.STAGE_LIST.map(
        (st) => `<option value="${st.id}" ${st.id === ArenaBackgrounds.getStageId() ? "selected" : ""}>${st.name}</option>`
      ).join("");
    }

    // 3. Render Player Accounts Manager
    const accContainer = document.getElementById("devAccountsList");
    if (accContainer) {
      const accounts = GameData.adminGetAllAccounts();
      if (accounts.length === 0) {
        accContainer.innerHTML = "<p>Belum ada akun player yang terdaftar.</p>";
      } else {
        accContainer.innerHTML = accounts.map((acc) => `
          <div class="glass-card dev-acc-row">
            <div>
              <strong>${acc.username}</strong> (Pass: <code>${acc.password}</code>)<br/>
              <small>Unlocked: ${acc.unlockedCharacters.length}/11 | Wins: ${acc.wins || 0}</small>
            </div>
            <div class="dev-acc-controls">
              <label>Money: <input type="number" value="${acc.money}" onchange="DevPanel.editAccount('${acc.username}', 'money', this.value)" /></label>
              <label>Level: <input type="number" value="${acc.level}" onchange="DevPanel.editAccount('${acc.username}', 'level', this.value)" /></label>
              <button class="glass-btn secondary sm" onclick="DevPanel.unlockAllForUser('${acc.username}')">Unlock All</button>
              <button class="glass-btn danger sm" onclick="DevPanel.deleteUser('${acc.username}')">Hapus</button>
            </div>
          </div>
        `).join("");
      }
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
  }

  function editAccount(username, field, value) {
    GameData.adminUpdateAccount(username, { [field]: Math.max(0, Number(value) || 0) });
    if (window.refreshLobbyUI) window.refreshLobbyUI();
  }

  function unlockAllForUser(username) {
    const allIds = CHARACTER_LIST.map((c) => c.id);
    GameData.adminUpdateAccount(username, { unlockedCharacters: allIds });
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
