// ============================================================
// 《给小冯的圣诞惊喜》16-bit 掌机 RPG 核心引擎
// ============================================================

(function () {
  const CFG = window.CARD_CONFIG;
  const Audio = window.retroAudio;
  const Sprites = window.PixelSprites;

  const W = 280;
  let H = 360;

  // DOM 元素
  const screenFrame = document.getElementById("screenFrame");
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const titleMiniCanvas = document.getElementById("titleMiniCanvas");
  const titleMiniCtx = titleMiniCanvas ? titleMiniCanvas.getContext("2d") : null;
  if (titleMiniCtx) titleMiniCtx.imageSmoothingEnabled = false;

  const titleOverlay = document.getElementById("titleOverlay");
  const passcodeOverlay = document.getElementById("passcodeOverlay");
  const passcodeCard = passcodeOverlay.querySelector(".passcode-card");
  const passcodeSlots = Array.from(document.querySelectorAll("#passcodeSlots .slot"));
  const passcodeFeedback = document.getElementById("passcodeFeedback");

  const hudBar = document.getElementById("hudBar");
  const hudGiftCount = document.getElementById("hudGiftCount");
  const hudTreeStatus = document.getElementById("hudTreeStatus");
  const hudSoundBtn = document.getElementById("hudSoundBtn");
  const toastBanner = document.getElementById("toastBanner");
  const bezelStatus = document.getElementById("bezelStatus");

  const dialogueBox = document.getElementById("dialogueBox");
  const portraitCanvas = document.getElementById("portraitCanvas");
  const dialogueSpeaker = document.getElementById("dialogueSpeaker");
  const dialogueText = document.getElementById("dialogueText");
  const dialogueChoices = document.getElementById("dialogueChoices");
  const dialogueNextArrow = document.getElementById("dialogueNextArrow");

  const photoModal = document.getElementById("photoModal");
  const photoModalTag = document.getElementById("photoModalTag");
  const photoModalImg = document.getElementById("photoModalImg");
  const photoModalTitle = document.getElementById("photoModalTitle");
  const photoModalCaption = document.getElementById("photoModalCaption");
  const polaroidFrame = document.getElementById("polaroidFrame");

  const voiceModal = document.getElementById("voiceModal");
  const voiceAudio = document.getElementById("voiceAudio");
  const cassetteBody = document.getElementById("cassetteBody");
  const voiceTitle = document.getElementById("voiceTitle");
  const voiceSubtitle = document.getElementById("voiceSubtitle");
  const voiceNote = document.getElementById("voiceNote");
  const voicePlayBtn = document.getElementById("voicePlayBtn");
  const voiceProgressTrack = document.getElementById("voiceProgressTrack");
  const voiceProgressFill = document.getElementById("voiceProgressFill");
  const voiceCurrentTime = document.getElementById("voiceCurrentTime");
  const voiceDuration = document.getElementById("voiceDuration");

  const letterModal = document.getElementById("letterModal");
  const letterPhotoFrame = document.getElementById("letterPhotoFrame");
  const letterPhotoImg = document.getElementById("letterPhotoImg");
  const letterPhotoCaption = document.getElementById("letterPhotoCaption");
  const letterHeading = document.getElementById("letterHeading");
  const letterBody = document.getElementById("letterBody");
  const letterDate = document.getElementById("letterDate");
  const letterSignature = document.getElementById("letterSignature");
  const letterVoiceBtn = document.getElementById("letterVoiceBtn");
  const letterBackBtn = document.getElementById("letterBackBtn");

  const photoLightbox = document.getElementById("photoLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");

  // 应用配置文案到界面
  document.title = `《${CFG.title}》`;
  document.getElementById("titleText").textContent = CFG.title;
  document.getElementById("subtitleText").textContent = CFG.subtitle;
  document.getElementById("consoleBadge").textContent = CFG.consoleBadge;
  document.getElementById("passcodeTitle").textContent = CFG.passcodeTitle;
  document.getElementById("passcodeHint").textContent = CFG.passcodeHint;
  voiceTitle.textContent = CFG.voice.title;
  voiceSubtitle.textContent = CFG.voice.subtitle;
  voiceNote.textContent = CFG.voice.note;
  voiceAudio.src = CFG.voice.src;

  letterHeading.textContent = CFG.finalLetter.heading;
  letterBody.textContent = CFG.finalLetter.body;
  letterSignature.textContent = `—— ${CFG.finalLetter.signature}`;
  letterDate.textContent = CFG.finalLetter.date;
  letterPhotoImg.src = CFG.finalLetter.photo;
  letterPhotoCaption.textContent = CFG.finalLetter.photoCaption;

  // ============================================================
  // 游戏状态
  // ============================================================
  const state = {
    mode: "TITLE", // TITLE | PASSCODE | PLAYING | DIALOGUE | CEREMONY | MODAL
    activeModal: null,
    time: 0,
    passInput: "",
    wrongCount: 0,
    treeLit: false,
    lightProgress: 0,
    ceremonyTimer: 0,
    ceremonyLastTier: -1,
    openedGifts: new Set(),
    toastTimer: null,
    eggCursor: {},

    // 玩家（小冯）
    player: {
      x: 140,
      y: 286,
      dir: "up",
      speed: 72,
      walkTimer: 0,
      walkFrame: 0,
      stepSfxTimer: 0,
      footprintTimer: 0,
      target: null
    },

    // 输入状态
    keys: {
      up: false,
      down: false,
      left: false,
      right: false
    },

    // 对话系统状态
    dialogue: {
      speakerKey: "laozhang",
      speakerName: "",
      lines: [],
      lineIndex: 0,
      fullText: "",
      shownChars: 0,
      charTimer: 0,
      choices: null,
      choiceIndex: 0,
      onChoice: null,
      onEnd: null
    },

    // 视觉特效
    stars: [],
    snow: [],
    footprints: [],
    fireworks: [],
    hearts: [],
    parrotHappyTimer: 0,
    nearestObj: null
  };

  // ============================================================
  // 场景静态物件与互动点定义（自适应竖屏比例，绝不裁切边缘）
  // ============================================================
  const MAP_BOUNDS = { minX: 20, maxX: W - 20, minY: 112, maxY: H - 22 };

  const interactables = [
    { id: "tree", type: "tree", label: "圣诞树", x: 140, y: 196, solidR: 18, interactR: 40 },
    { id: "laozhang", type: "npc", label: `找${CFG.sender}`, x: 100, y: 214, solidR: 11, interactR: 36 },
    { id: "parrot", type: "parrot", label: "小鹦鹉", x: 180, y: 214, solidR: 10, interactR: 34 },
    { id: "gift1", type: "gift", giftIndex: 0, label: "拆礼物 #1", x: 46, y: 156, solidR: 10, interactR: 32 },
    { id: "gift2", type: "gift", giftIndex: 1, label: "拆礼物 #2", x: 234, y: 156, solidR: 10, interactR: 32 },
    { id: "gift3", type: "gift", giftIndex: 2, label: "拆礼物 #3", x: 52, y: 282, solidR: 10, interactR: 32 },
    { id: "tape", type: "tape", label: "听语音 ♪", x: 226, y: 278, solidR: 11, interactR: 34 },
    { id: "snowman", type: "snowman", label: "小雪人", x: 236, y: 226, solidR: 11, interactR: 32 },
    { id: "lamp", type: "lamp", label: "暖街灯", x: 48, y: 224, solidR: 9, interactR: 30 },
    { id: "signpost", type: "signpost", label: "看告示", x: 98, y: 292, solidR: 9, interactR: 30 }
  ];

  function syncCanvasSize(isInit = false) {
    const rect = screenFrame.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nextH = Math.max(270, Math.min(430, Math.round((W * rect.height) / rect.width)));
    if (nextH === H && !isInit) return;
    H = nextH;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    const skyH = Math.round(H * 0.25);
    MAP_BOUNDS.minY = skyH + 22;
    MAP_BOUNDS.maxY = H - 20;

    const treeY = Math.round(skyH + (H - skyH) * 0.42);
    const byId = Object.fromEntries(interactables.map((o) => [o.id, o]));
    byId.tree.y = treeY;
    byId.laozhang.y = treeY + 18;
    byId.parrot.y = treeY + 18;
    byId.gift1.y = skyH + 48;
    byId.gift2.y = skyH + 48;
    byId.lamp.y = treeY + 26;
    byId.snowman.y = treeY + 28;
    byId.gift3.y = H - 54;
    byId.tape.y = H - 56;
    byId.signpost.y = H - 44;

    if (isInit) {
      state.player.x = 140;
      state.player.y = H - 46;
    } else {
      state.player.y = Math.max(MAP_BOUNDS.minY, Math.min(MAP_BOUNDS.maxY, state.player.y));
    }
  }

  syncCanvasSize(true);
  window.addEventListener("resize", () => syncCanvasSize(false));

  // 初始化星星与飘雪
  for (let i = 0; i < 36; i++) {
    state.stars.push({
      x: Math.floor(Math.random() * W),
      y: Math.floor(Math.random() * 54) + 4,
      phase: Math.random() * Math.PI * 2,
      size: Math.random() > 0.78 ? 2 : 1
    });
  }

  for (let i = 0; i < 58; i++) {
    state.snow.push({
      x: Math.random() * W,
      y: Math.random() * H,
      vy: 14 + Math.random() * 20,
      vx: -6 + Math.random() * 12,
      size: Math.random() > 0.75 ? 2 : 1,
      phase: Math.random() * Math.PI * 2
    });
  }

  // ============================================================
  // 辅助工具：提示、烟花、漂浮爱心、随机彩蛋
  // ============================================================
  function showToast(msg, duration = 2800) {
    toastBanner.textContent = msg;
    toastBanner.classList.remove("hidden");
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      toastBanner.classList.add("hidden");
    }, duration);
  }

  function updateHud() {
    hudGiftCount.textContent = `🎁 ${state.openedGifts.size}/${CFG.gifts.length}`;
    hudTreeStatus.textContent = state.treeLit ? "🎄 已点亮" : "🌲 待点亮";
    hudSoundBtn.textContent = Audio.bgmEnabled ? "🔊" : "🔇";
  }

  function pickEggLine(key, pool) {
    if (!pool || !pool.length) return "";
    // 轮播 + 随机感，避免连续两次抽到同一句
    const prev = state.eggCursor[key];
    let idx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && idx === prev) {
      idx = (idx + 1) % pool.length;
    }
    state.eggCursor[key] = idx;
    return pool[idx];
  }

  function spawnHeart(x, y) {
    state.hearts.push({
      x: x + (Math.random() * 8 - 4),
      y,
      vy: -16 - Math.random() * 10,
      life: 1.5,
      maxLife: 1.5
    });
  }

  function spawnFirework(x, y) {
    const colors = ["#ff5e5e", "#ffe066", "#70e1ff", "#ff8fd8", "#90f58c", "#ffae42"];
    const baseColor = colors[Math.floor(Math.random() * colors.length)];
    const secondary = colors[Math.floor(Math.random() * colors.length)];
    const fx = x !== undefined ? x : 48 + Math.random() * (W - 96);
    const fy = y !== undefined ? y : 20 + Math.random() * 52;
    const count = 20;
    const particles = [];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() * 0.16 - 0.08);
      const spd = 22 + Math.random() * 34;
      particles.push({
        x: fx,
        y: fy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color: i % 2 === 0 ? baseColor : secondary,
        life: 0.9 + Math.random() * 0.45,
        maxLife: 1.35
      });
    }
    state.fireworks.push({ particles });
    Audio.sfxFirework();
  }

  // ============================================================
  // 界面流转：封面 -> 暗号锁 -> 进入雪夜广场
  // ============================================================
  function enterPasscodeScreen() {
    Audio.unlock();
    Audio.sfxClick();
    state.mode = "PASSCODE";
    state.passInput = "";
    renderPasscodeSlots();
    passcodeFeedback.textContent = "";
    passcodeFeedback.classList.remove("success");
    titleOverlay.classList.add("hidden");
    passcodeOverlay.classList.remove("hidden");
    bezelStatus.textContent = "LOCKED • 0502";
  }

  function renderPasscodeSlots() {
    passcodeSlots.forEach((slot, i) => {
      const ch = state.passInput[i] || "";
      slot.textContent = ch;
      slot.classList.toggle("filled", Boolean(ch));
    });
  }

  function handlePassKey(key) {
    if (state.mode !== "PASSCODE") return;
    Audio.unlock();

    if (key === "clear") {
      Audio.sfxClick();
      state.passInput = "";
      passcodeFeedback.textContent = "";
      renderPasscodeSlots();
      return;
    }
    if (key === "back") {
      Audio.sfxClick();
      state.passInput = state.passInput.slice(0, -1);
      renderPasscodeSlots();
      return;
    }
    if (!/^\d$/.test(key) || state.passInput.length >= 4) return;

    Audio.sfxKey();
    state.passInput += key;
    renderPasscodeSlots();

    if (state.passInput.length === 4) {
      if (state.passInput === String(CFG.passcode)) {
        Audio.sfxUnlock();
        passcodeFeedback.textContent = "✨ 暗号正确！欢迎来到专属雪夜";
        passcodeFeedback.classList.add("success");
        setTimeout(() => {
          startPlaying();
        }, 550);
      } else {
        Audio.sfxError();
        const tips = CFG.passcodeWrongTips || ["不对哦，再试试看！"];
        passcodeFeedback.textContent = tips[Math.min(state.wrongCount, tips.length - 1)];
        state.wrongCount++;
        passcodeCard.classList.remove("shake");
        void passcodeCard.offsetWidth;
        passcodeCard.classList.add("shake");
        setTimeout(() => {
          state.passInput = "";
          renderPasscodeSlots();
        }, 650);
      }
    }
  }

  function startPlaying() {
    passcodeOverlay.classList.add("hidden");
    hudBar.classList.remove("hidden");
    state.mode = "PLAYING";
    bezelStatus.textContent = "XMAS SQUARE";
    updateHud();
    Audio.startBgm();
    showToast(`方向键移动 · 靠近按 A 互动 · ${CFG.sender}在树下等你`, 3600);
  }

  // ============================================================
  // 经典 RPG 对话系统
  // ============================================================
  function startDialogue({ speakerKey, speakerName, lines, choices = null, onChoice = null, onEnd = null }) {
    state.mode = "DIALOGUE";
    state.player.target = null;
    clearMovementKeys();

    const d = state.dialogue;
    d.speakerKey = speakerKey;
    d.speakerName = speakerName;
    d.lines = Array.isArray(lines) ? lines : [lines];
    d.lineIndex = 0;
    d.choices = choices;
    d.choiceIndex = 0;
    d.onChoice = onChoice;
    d.onEnd = onEnd;

    Sprites.drawPortrait(portraitCanvas, speakerKey);
    dialogueSpeaker.textContent = speakerName;
    dialogueBox.classList.remove("hidden");
    loadCurrentDialogueLine();
  }

  function loadCurrentDialogueLine() {
    const d = state.dialogue;
    d.fullText = d.lines[d.lineIndex] || "";
    d.shownChars = 0;
    d.charTimer = 0;
    dialogueText.textContent = "";
    dialogueChoices.classList.add("hidden");
    dialogueChoices.innerHTML = "";
    dialogueNextArrow.classList.add("hidden");
  }

  function renderDialogueChoices() {
    const d = state.dialogue;
    if (!d.choices || !d.choices.length) return;
    dialogueChoices.innerHTML = "";
    d.choices.forEach((choice, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn" + (idx === d.choiceIndex ? " active" : "");
      btn.textContent = (idx === d.choiceIndex ? "▶ " : "  ") + choice.label;
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        d.choiceIndex = idx;
        confirmDialogueChoice();
      });
      dialogueChoices.appendChild(btn);
    });
    dialogueChoices.classList.remove("hidden");
    dialogueNextArrow.classList.add("hidden");
  }

  function advanceDialogue() {
    const d = state.dialogue;
    // 打字机尚未播完 -> 立刻补全本句
    if (d.shownChars < d.fullText.length) {
      d.shownChars = d.fullText.length;
      dialogueText.textContent = d.fullText;
      onDialogueLineComplete();
      return;
    }

    // 还有下一句
    if (d.lineIndex < d.lines.length - 1) {
      Audio.sfxClick();
      d.lineIndex++;
      loadCurrentDialogueLine();
      return;
    }

    // 最后一句且有选项 -> 确认当前选项
    if (d.choices && d.choices.length) {
      confirmDialogueChoice();
      return;
    }

    // 结束对话
    Audio.sfxClick();
    closeDialogue();
    if (d.onEnd) d.onEnd();
  }

  function onDialogueLineComplete() {
    const d = state.dialogue;
    const isLast = d.lineIndex >= d.lines.length - 1;
    if (isLast && d.choices && d.choices.length) {
      renderDialogueChoices();
    } else {
      dialogueNextArrow.classList.remove("hidden");
    }
  }

  function confirmDialogueChoice() {
    const d = state.dialogue;
    const picked = d.choices[d.choiceIndex];
    Audio.sfxClick();
    closeDialogue();
    if (d.onChoice && picked) {
      d.onChoice(picked.id);
    }
  }

  function closeDialogue() {
    dialogueBox.classList.add("hidden");
    if (state.mode === "DIALOGUE") {
      state.mode = "PLAYING";
    }
  }

  // ============================================================
  // 点亮圣诞树 + 像素烟花大仪式
  // ============================================================
  function startLightingCeremony() {
    state.mode = "CEREMONY";
    state.ceremonyTimer = 0;
    state.ceremonyLastTier = -1;
    state.player.target = null;
    bezelStatus.textContent = "LIGHTING UP ✨";
    showToast("✨ 正在点亮属于你们的圣诞树...", 2600);
    const lz = interactables.find((o) => o.id === "laozhang");
    const pr = interactables.find((o) => o.id === "parrot");
    spawnHeart(lz.x, lz.y - 24);
    spawnHeart(state.player.x, state.player.y - 22);
    spawnHeart(pr.x, pr.y - 20);
  }

  function updateCeremony(dt) {
    state.ceremonyTimer += dt;
    // 0 ~ 2.2s：逐层点亮圣诞树
    const p = Math.min(1, state.ceremonyTimer / 2.2);
    state.lightProgress = p;
    const tier = Math.floor(p * 6);
    const treeObj = interactables.find((o) => o.id === "tree");
    if (tier > state.ceremonyLastTier && tier < 6) {
      state.ceremonyLastTier = tier;
      Audio.sfxLightTier(tier);
      spawnHeart(treeObj.x + (Math.random() * 24 - 12), treeObj.y - 10 - tier * 10);
    }

    // 2.2s：完全点亮，奏响圣诞欢呼并燃放像素烟花
    if (state.ceremonyTimer >= 2.2 && !state.treeLit) {
      state.treeLit = true;
      updateHud();
      Audio.sfxFanfare();
      bezelStatus.textContent = "MERRY XMAS 🎄";
      spawnFirework(68, 36);
      setTimeout(() => spawnFirework(212, 30), 260);
      setTimeout(() => spawnFirework(140, 22), 540);
      setTimeout(() => spawnFirework(92, 48), 860);
      setTimeout(() => spawnFirework(190, 44), 1150);
    }

    // 3.9s：自动展开最终圣诞情书 + 合照
    if (state.ceremonyTimer >= 3.9) {
      openModal("letterModal");
    }
  }

  // ============================================================
  // 弹窗管理（照片礼盒 / 语音磁带 / 最终情书 / 灯箱）
  // ============================================================
  function openModal(id) {
    state.mode = "MODAL";
    state.activeModal = id;
    state.player.target = null;
    clearMovementKeys();
    photoModal.classList.add("hidden");
    voiceModal.classList.add("hidden");
    letterModal.classList.add("hidden");
    const el = document.getElementById(id);
    if (el) el.classList.remove("hidden");
  }

  function closeAllModals() {
    // 关闭语音弹窗时若正在播放则暂停并恢复 BGM
    if (state.activeModal === "voiceModal" && !voiceAudio.paused) {
      voiceAudio.pause();
    }
    photoModal.classList.add("hidden");
    voiceModal.classList.add("hidden");
    letterModal.classList.add("hidden");
    state.activeModal = null;
    if (state.mode === "MODAL") {
      state.mode = "PLAYING";
    }
  }

  function openGiftModal(giftIndex) {
    const gift = CFG.gifts[giftIndex];
    if (!gift) return;
    Audio.sfxGift();
    state.openedGifts.add(gift.id);
    updateHud();

    photoModalTag.textContent = gift.tag || `礼物 #${giftIndex + 1}`;
    photoModalImg.src = gift.photo;
    photoModalTitle.textContent = gift.title;
    photoModalCaption.textContent = gift.caption;
    openModal("photoModal");
  }

  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxCaption.textContent = caption || "";
    photoLightbox.classList.remove("hidden");
  }

  // 语音播放器逻辑
  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  voiceAudio.addEventListener("loadedmetadata", () => {
    voiceDuration.textContent = formatTime(voiceAudio.duration);
  });

  voiceAudio.addEventListener("timeupdate", () => {
    voiceCurrentTime.textContent = formatTime(voiceAudio.currentTime);
    if (voiceAudio.duration > 0) {
      const pct = (voiceAudio.currentTime / voiceAudio.duration) * 100;
      voiceProgressFill.style.width = `${pct}%`;
    }
  });

  voiceAudio.addEventListener("play", () => {
    Audio.pauseBgmForVoice();
    cassetteBody.classList.add("playing");
    voicePlayBtn.textContent = "⏸ 暂停语音";
  });

  voiceAudio.addEventListener("pause", () => {
    cassetteBody.classList.remove("playing");
    voicePlayBtn.textContent = "▶ 继续播放";
    Audio.resumeBgmAfterVoice();
  });

  voiceAudio.addEventListener("ended", () => {
    cassetteBody.classList.remove("playing");
    voicePlayBtn.textContent = "▶ 再听一遍";
    voiceProgressFill.style.width = "0%";
    voiceCurrentTime.textContent = "0:00";
    Audio.resumeBgmAfterVoice();
  });

  voicePlayBtn.addEventListener("click", () => {
    Audio.unlock();
    if (voiceAudio.paused) {
      voiceAudio.play().catch(() => {
        showToast("请再轻点一次播放键以开启语音哦");
      });
    } else {
      voiceAudio.pause();
    }
  });

  voiceProgressTrack.addEventListener("click", (ev) => {
    if (!voiceAudio.duration) return;
    const rect = voiceProgressTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
    voiceAudio.currentTime = ratio * voiceAudio.duration;
  });

  // ============================================================
  // 与地图物件互动
  // ============================================================
  function interactWithObject(obj) {
    if (!obj) return;

    if (obj.type === "npc") {
      Audio.sfxClick();
      spawnHeart(obj.x, obj.y - 22);
      if (!state.treeLit) {
        startDialogue({
          speakerKey: "laozhang",
          speakerName: CFG.npc.name,
          lines: CFG.npc.beforeLightLines,
          choices: CFG.npc.beforeLightChoices,
          onChoice: (choiceId) => {
            if (choiceId === "light_tree") {
              startLightingCeremony();
            } else {
              showToast("好呀，礼盒和小录音机都藏着惊喜哦～");
            }
          }
        });
      } else {
        startDialogue({
          speakerKey: "laozhang",
          speakerName: CFG.npc.name,
          lines: CFG.npc.afterLightLines,
          choices: CFG.npc.afterLightChoices,
          onChoice: (choiceId) => {
            if (choiceId === "open_letter") {
              openModal("letterModal");
            } else if (choiceId === "fireworks") {
              spawnFirework(92, 34);
              setTimeout(() => spawnFirework(228, 30), 250);
              setTimeout(() => spawnFirework(160, 22), 520);
            }
          }
        });
      }
      return;
    }

    if (obj.type === "parrot") {
      Audio.sfxChirp();
      state.parrotHappyTimer = 2.4;
      spawnHeart(obj.x, obj.y - 18);
      const egg = CFG.easterEggs.parrot;
      startDialogue({
        speakerKey: "parrot",
        speakerName: egg.name,
        lines: [pickEggLine("parrot", egg.lines)]
      });
      return;
    }

    if (obj.type === "gift") {
      openGiftModal(obj.giftIndex);
      return;
    }

    if (obj.type === "tape") {
      Audio.sfxClick();
      openModal("voiceModal");
      return;
    }

    if (obj.type === "snowman") {
      Audio.sfxClick();
      const egg = CFG.easterEggs.snowman;
      startDialogue({
        speakerKey: "snowman",
        speakerName: egg.name,
        lines: [pickEggLine("snowman", egg.lines)]
      });
      return;
    }

    if (obj.type === "lamp") {
      Audio.sfxClick();
      const egg = CFG.easterEggs.lamp;
      startDialogue({
        speakerKey: "tree",
        speakerName: egg.name,
        lines: [pickEggLine("lamp", egg.lines)]
      });
      return;
    }

    if (obj.type === "signpost") {
      Audio.sfxClick();
      const egg = CFG.easterEggs.signpost;
      startDialogue({
        speakerKey: "tree",
        speakerName: egg.name,
        lines: [pickEggLine("signpost", egg.lines)]
      });
      return;
    }

    if (obj.type === "tree") {
      Audio.sfxClick();
      if (!state.treeLit) {
        const egg = CFG.easterEggs.treeUnlit;
        startDialogue({
          speakerKey: "tree",
          speakerName: egg.name,
          lines: egg.lines
        });
      } else {
        spawnFirework(160, 26);
        const egg = CFG.easterEggs.treeLit;
        startDialogue({
          speakerKey: "tree",
          speakerName: egg.name,
          lines: [pickEggLine("treeLit", egg.lines)]
        });
      }
    }
  }

  // ============================================================
  // 统一按键操作（A / B / START / SELECT / 方向键）
  // ============================================================
  function clearMovementKeys() {
    state.keys.up = false;
    state.keys.down = false;
    state.keys.left = false;
    state.keys.right = false;
  }

  function handleActionA() {
    Audio.unlock();
    if (state.mode === "TITLE") {
      enterPasscodeScreen();
      return;
    }
    if (state.mode === "DIALOGUE") {
      advanceDialogue();
      return;
    }
    if (state.mode === "MODAL") {
      // 在弹窗里按 A 对语音弹窗切换播放，其他无冲突
      if (state.activeModal === "voiceModal") {
        voicePlayBtn.click();
      }
      return;
    }
    if (state.mode === "PLAYING") {
      if (state.nearestObj) {
        interactWithObject(state.nearestObj);
      } else {
        Audio.sfxClick();
        showToast(`走近${CFG.sender}、小鹦鹉、礼盒或小录音机再按 A 哦`, 1900);
      }
    }
  }

  function handleActionB() {
    Audio.unlock();
    if (!photoLightbox.classList.contains("hidden")) {
      photoLightbox.classList.add("hidden");
      return;
    }
    if (state.mode === "PASSCODE") {
      handlePassKey("back");
      return;
    }
    if (state.mode === "MODAL") {
      Audio.sfxClick();
      closeAllModals();
      return;
    }
    if (state.mode === "DIALOGUE") {
      advanceDialogue();
      return;
    }
    if (state.mode === "PLAYING") {
      // 漫步时按 B 随时放一朵浪漫像素烟花！
      spawnFirework();
      if (!state.treeLit) {
        showToast("🎆 放了一朵圣诞小烟花！找老张可以点亮整棵圣诞树哦", 2200);
      }
    }
  }

  function handleActionStart() {
    Audio.unlock();
    if (state.mode === "TITLE") {
      enterPasscodeScreen();
      return;
    }
    if (state.mode === "PLAYING") {
      Audio.sfxClick();
      if (state.treeLit) {
        openModal("letterModal");
      } else {
        showToast(`先走到圣诞树下找${CFG.sender}点亮圣诞树，就能拆开情书啦！`, 2600);
      }
    }
  }

  function handleToggleBgm() {
    Audio.unlock();
    const enabled = Audio.toggleBgm();
    updateHud();
    showToast(enabled ? "🎵 圣诞八音盒 BGM 已开启" : "🔇 背景音乐已静音", 1500);
  }

  function handleDialogueNav(delta) {
    const d = state.dialogue;
    if (state.mode !== "DIALOGUE" || !d.choices || !d.choices.length) return;
    if (d.shownChars < d.fullText.length) return;
    Audio.sfxClick();
    d.choiceIndex = (d.choiceIndex + delta + d.choices.length) % d.choices.length;
    renderDialogueChoices();
  }

  // ============================================================
  // 绑定所有触摸、点击与键盘事件
  // ============================================================
  document.getElementById("startBtn").addEventListener("click", enterPasscodeScreen);

  document.getElementById("pixelKeypad").addEventListener("click", (ev) => {
    const btn = ev.target.closest(".key-btn");
    if (!btn) return;
    handlePassKey(btn.dataset.key);
  });

  // 十字方向键支持长按（触摸 & 鼠标统一 pointer 事件）
  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    const dir = btn.dataset.dir;
    const press = (ev) => {
      ev.preventDefault();
      Audio.unlock();
      btn.classList.add("pressed");
      if (state.mode === "DIALOGUE") {
        if (dir === "up") handleDialogueNav(-1);
        if (dir === "down") handleDialogueNav(1);
        return;
      }
      if (state.mode === "PLAYING") {
        state.player.target = null;
        state.keys[dir] = true;
      }
    };
    const release = () => {
      btn.classList.remove("pressed");
      state.keys[dir] = false;
    };
    btn.addEventListener("pointerdown", press);
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("pointerleave", release);
  });

  document.getElementById("btnA").addEventListener("click", handleActionA);
  document.getElementById("btnB").addEventListener("click", handleActionB);
  document.getElementById("btnStart").addEventListener("click", handleActionStart);
  document.getElementById("btnSelect").addEventListener("click", handleToggleBgm);
  hudSoundBtn.addEventListener("click", handleToggleBgm);

  dialogueBox.addEventListener("click", () => {
    if (state.mode === "DIALOGUE") advanceDialogue();
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      Audio.sfxClick();
      closeAllModals();
    });
  });

  letterVoiceBtn.addEventListener("click", () => {
    Audio.sfxClick();
    openModal("voiceModal");
  });

  letterBackBtn.addEventListener("click", () => {
    Audio.sfxClick();
    closeAllModals();
    spawnFirework(98, 32);
    setTimeout(() => spawnFirework(220, 28), 260);
  });

  polaroidFrame.addEventListener("click", () => {
    openLightbox(photoModalImg.src, `${photoModalTitle.textContent} — ${photoModalCaption.textContent}`);
  });

  letterPhotoFrame.addEventListener("click", () => {
    openLightbox(letterPhotoImg.src, letterPhotoCaption.textContent);
  });

  photoLightbox.addEventListener("click", () => {
    photoLightbox.classList.add("hidden");
  });

  // 屏幕内点击地面自动走过去 / 直接点击附近物件触发互动
  canvas.addEventListener("click", (ev) => {
    if (state.mode !== "PLAYING") return;
    Audio.unlock();
    const rect = canvas.getBoundingClientRect();
    const mx = ((ev.clientX - rect.left) / rect.width) * W;
    const my = ((ev.clientY - rect.top) / rect.height) * H;

    // 若点击位置正落在当前可互动的近处物件上 -> 直接互动
    if (state.nearestObj) {
      const distToObj = Math.hypot(mx - state.nearestObj.x, my - (state.nearestObj.y - 12));
      if (distToObj < 28) {
        interactWithObject(state.nearestObj);
        return;
      }
    }

    // 否则让小冯温柔地走到目标雪地位置
    const clampedX = Math.max(MAP_BOUNDS.minX, Math.min(MAP_BOUNDS.maxX, mx));
    const clampedY = Math.max(MAP_BOUNDS.minY, Math.min(MAP_BOUNDS.maxY, my));
    state.player.target = { x: clampedX, y: clampedY };
  });

  // 电脑键盘完整支持
  window.addEventListener("keydown", (ev) => {
    if (state.mode === "PASSCODE") {
      if (/^\d$/.test(ev.key)) {
        handlePassKey(ev.key);
      } else if (ev.key === "Backspace") {
        handlePassKey("back");
      }
      return;
    }

    const k = ev.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "enter"].includes(k)) {
      ev.preventDefault();
    }

    if (state.mode === "DIALOGUE") {
      if (k === "arrowup" || k === "w") handleDialogueNav(-1);
      else if (k === "arrowdown" || k === "s") handleDialogueNav(1);
      else if (k === " " || k === "enter" || k === "z") handleActionA();
      else if (k === "escape" || k === "x") handleActionB();
      return;
    }

    if (k === "arrowup" || k === "w") { state.player.target = null; state.keys.up = true; }
    else if (k === "arrowdown" || k === "s") { state.player.target = null; state.keys.down = true; }
    else if (k === "arrowleft" || k === "a") { state.player.target = null; state.keys.left = true; }
    else if (k === "arrowright" || k === "d") { state.player.target = null; state.keys.right = true; }
    else if (k === " " || k === "enter" || k === "z") handleActionA();
    else if (k === "escape" || k === "x") handleActionB();
    else if (k === "m") handleToggleBgm();
  });

  window.addEventListener("keyup", (ev) => {
    const k = ev.key.toLowerCase();
    if (k === "arrowup" || k === "w") state.keys.up = false;
    else if (k === "arrowdown" || k === "s") state.keys.down = false;
    else if (k === "arrowleft" || k === "a") state.keys.left = false;
    else if (k === "arrowright" || k === "d") state.keys.right = false;
  });

  // ============================================================
  // 主更新循环
  // ============================================================
  function update(dt) {
    state.time += dt;

    // 飘雪持续更新
    for (const f of state.snow) {
      f.y += f.vy * dt;
      f.x += (f.vx + Math.sin(state.time * 1.4 + f.phase) * 7) * dt;
      if (f.y > H) {
        f.y = -2;
        f.x = Math.random() * W;
      }
      if (f.x < 0) f.x = W;
      if (f.x > W) f.x = 0;
    }

    // 脚印淡出
    for (let i = state.footprints.length - 1; i >= 0; i--) {
      state.footprints[i].life -= dt;
      if (state.footprints[i].life <= 0) state.footprints.splice(i, 1);
    }

    // 爱心粒子更新
    for (let i = state.hearts.length - 1; i >= 0; i--) {
      const h = state.hearts[i];
      h.y += h.vy * dt;
      h.life -= dt;
      if (h.life <= 0) state.hearts.splice(i, 1);
    }

    // 烟花更新
    for (let i = state.fireworks.length - 1; i >= 0; i--) {
      const fw = state.fireworks[i];
      let alive = false;
      for (const p of fw.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 26 * dt;
        p.vx *= 0.985;
        p.life -= dt;
        if (p.life > 0) alive = true;
      }
      if (!alive) state.fireworks.splice(i, 1);
    }

    if (state.parrotHappyTimer > 0) {
      state.parrotHappyTimer = Math.max(0, state.parrotHappyTimer - dt);
    }

    // 对话框打字机更新
    if (state.mode === "DIALOGUE") {
      const d = state.dialogue;
      if (d.shownChars < d.fullText.length) {
        d.charTimer += dt;
        if (d.charTimer >= 0.036) {
          d.charTimer = 0;
          d.shownChars++;
          dialogueText.textContent = d.fullText.slice(0, d.shownChars);
          if (d.shownChars % 2 === 1) {
            const pitch = d.speakerKey === "parrot" ? 960 : d.speakerKey === "laozhang" ? 420 : 540;
            Audio.sfxBlip(pitch);
          }
          if (d.shownChars >= d.fullText.length) {
            onDialogueLineComplete();
          }
        }
      }
      return;
    }

    if (state.mode === "CEREMONY") {
      updateCeremony(dt);
      return;
    }

    if (state.mode !== "PLAYING") return;

    // 玩家移动（十字键优先，否则点击目标自动走）
    const p = state.player;
    let dx = 0;
    let dy = 0;
    if (state.keys.left) dx -= 1;
    if (state.keys.right) dx += 1;
    if (state.keys.up) dy -= 1;
    if (state.keys.down) dy += 1;

    if (dx === 0 && dy === 0 && p.target) {
      const tx = p.target.x - p.x;
      const ty = p.target.y - p.y;
      const dist = Math.hypot(tx, ty);
      if (dist > 3) {
        dx = tx / dist;
        dy = ty / dist;
      } else {
        p.target = null;
      }
    }

    const moving = dx !== 0 || dy !== 0;
    if (moving) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;

      if (Math.abs(dx) > Math.abs(dy)) {
        p.dir = dx < 0 ? "left" : "right";
      } else {
        p.dir = dy < 0 ? "up" : "down";
      }

      const nextX = Math.max(MAP_BOUNDS.minX, Math.min(MAP_BOUNDS.maxX, p.x + dx * p.speed * dt));
      const nextY = Math.max(MAP_BOUNDS.minY, Math.min(MAP_BOUNDS.maxY, p.y + dy * p.speed * dt));

      // 简单顺滑的圆形碰撞检测
      const collides = (cx, cy) => {
        for (const obj of interactables) {
          if (Math.hypot(cx - obj.x, cy - obj.y) < obj.solidR + 6) {
            return true;
          }
        }
        return false;
      };

      let moved = false;
      if (!collides(nextX, p.y)) {
        p.x = nextX;
        moved = true;
      }
      if (!collides(p.x, nextY)) {
        p.y = nextY;
        moved = true;
      }
      if (!moved) {
        p.target = null;
      }

      p.walkTimer += dt;
      if (p.walkTimer >= 0.14) {
        p.walkTimer = 0;
        p.walkFrame = (p.walkFrame + 1) % 4;
      }
      p.stepSfxTimer += dt;
      if (p.stepSfxTimer >= 0.28) {
        p.stepSfxTimer = 0;
        Audio.sfxStep();
      }
      p.footprintTimer += dt;
      if (p.footprintTimer >= 0.18) {
        p.footprintTimer = 0;
        state.footprints.push({ x: p.x, y: p.y - 1, life: 3.6 });
      }
    } else {
      p.walkFrame = 0;
      p.walkTimer = 0;
    }

    // 寻找最近的可互动对象
    let best = null;
    let bestDist = Infinity;
    for (const obj of interactables) {
      const d = Math.hypot(p.x - obj.x, p.y - obj.y);
      if (d <= obj.interactR && d < bestDist) {
        best = obj;
        bestDist = d;
      }
    }
    state.nearestObj = best;
  }

  // ============================================================
  // 画面渲染（16-bit 温馨雪夜远山小广场）
  // ============================================================
  function renderBackground() {
    const skyH = Math.round(H * 0.25);

    // 1. 深蓝雪夜渐变天空
    const skyGrad = ctx.createLinearGradient(0, 0, 0, skyH + 6);
    skyGrad.addColorStop(0, "#091226");
    skyGrad.addColorStop(0.65, "#15284c");
    skyGrad.addColorStop(1, "#233c66");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, skyH + 6);

    // 2. 闪烁像素星星与温柔弯月
    for (const s of state.stars) {
      if (s.y > skyH - 18) continue;
      const alpha = 0.4 + 0.6 * Math.abs(Math.sin(state.time * 1.8 + s.phase));
      ctx.fillStyle = `rgba(255, 245, 210, ${alpha.toFixed(2)})`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
    // 右上角像素暖月
    Sprites.px(ctx, W - 40, 22, 10, 10, "#fff2b2");
    Sprites.px(ctx, W - 36, 21, 8, 8, "#0f1e3a");

    // 3. 远景雪山剪影（致敬照片里的川西雪山风景！）
    ctx.fillStyle = "#1c3257";
    ctx.beginPath();
    ctx.moveTo(0, skyH);
    ctx.lineTo(42, skyH - 36);
    ctx.lineTo(88, skyH);
    ctx.lineTo(140, skyH - 44);
    ctx.lineTo(192, skyH);
    ctx.lineTo(238, skyH - 34);
    ctx.lineTo(W, skyH);
    ctx.closePath();
    ctx.fill();

    // 雪山尖白雪高光
    ctx.fillStyle = "#8eb2d9";
    ctx.beginPath();
    ctx.moveTo(42, skyH - 36); ctx.lineTo(32, skyH - 26); ctx.lineTo(42, skyH - 29); ctx.lineTo(52, skyH - 25); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(140, skyH - 44); ctx.lineTo(127, skyH - 30); ctx.lineTo(139, skyH - 33); ctx.lineTo(152, skyH - 29); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(238, skyH - 34); ctx.lineTo(228, skyH - 25); ctx.lineTo(238, skyH - 28); ctx.lineTo(247, skyH - 24); ctx.closePath(); ctx.fill();

    // 4. 远景松林带
    const bgPines = [14, 38, 66, 94, 186, 214, 242, 266];
    bgPines.forEach((pxX, i) => {
      Sprites.drawBgPine(ctx, pxX, skyH + 3 + (i % 2) * 3, 1);
    });

    // 5. 雪地广场主体
    const snowGrad = ctx.createLinearGradient(0, skyH, 0, H);
    snowGrad.addColorStop(0, "#bed4ec");
    snowGrad.addColorStop(0.28, "#d4e6f7");
    snowGrad.addColorStop(1, "#c4daf0");
    ctx.fillStyle = snowGrad;
    ctx.fillRect(0, skyH, W, H - skyH);

    // 精致雪地坡纹
    ctx.fillStyle = "#e6f2ff";
    ctx.fillRect(0, skyH, W, 4);
    ctx.fillStyle = "#b4cce6";
    for (let sx = 14; sx < W - 12; sx += 38) {
      ctx.fillRect(sx, skyH + 30 + (sx % 3) * 16, 14, 2);
      ctx.fillRect(sx + 10, H - 90 + (sx % 2) * 18, 12, 2);
    }

    // 广场中央引导石板小径（从小冯脚下直通圣诞树与老张）
    const treeObj = interactables.find((o) => o.id === "tree");
    for (let sy = H - 36; sy >= treeObj.y + 16; sy -= 18) {
      Sprites.px(ctx, 132, sy, 16, 8, "#9cb2cb");
      Sprites.px(ctx, 133, sy + 1, 14, 5, "#b7c9de");
    }
    const sideStones = [
      [108, treeObj.y + 22, 16, 7],
      [156, treeObj.y + 22, 16, 7],
      [82, H - 56, 14, 7],
      [184, H - 58, 14, 7]
    ];
    for (const [sx, sy, sw, sh] of sideStones) {
      Sprites.px(ctx, sx, sy, sw, sh, "#9cb2cb");
      Sprites.px(ctx, sx + 1, sy + 1, sw - 2, sh - 3, "#b7c9de");
    }

    // 广场北边木头围栏
    for (let fx = 10; fx < W; fx += 24) {
      Sprites.px(ctx, fx, skyH - 2, 4, 12, "#6b442a");
      Sprites.px(ctx, fx, skyH - 3, 4, 2, "#edf7ff");
    }
    Sprites.px(ctx, 8, skyH + 2, W - 16, 2, "#875736");
    Sprites.px(ctx, 8, skyH + 7, W - 16, 2, "#73482b");

    // 树点亮后给整个广场蒙上一层极柔的暖金色冬夜氛围
    if (state.lightProgress > 0) {
      ctx.fillStyle = `rgba(255, 205, 110, ${(0.07 * state.lightProgress).toFixed(3)})`;
      ctx.fillRect(0, skyH, W, H - skyH);
    }

    // 雪地脚印
    for (const fp of state.footprints) {
      const a = Math.min(0.45, (fp.life / 3.6) * 0.45);
      ctx.fillStyle = `rgba(116, 146, 182, ${a.toFixed(2)})`;
      ctx.fillRect(Math.round(fp.x - 2), Math.round(fp.y), 2, 2);
      ctx.fillRect(Math.round(fp.x + 1), Math.round(fp.y + 1), 2, 2);
    }
  }

  function drawInteractPrompt(obj) {
    const bob = Math.round(Math.sin(state.time * 6) * 2);
    const py = obj.type === "tree" ? obj.y - 72 : obj.y - 30;
    const text = `[A] ${obj.label}`;
    ctx.font = "bold 9px Courier New, PingFang SC, Microsoft YaHei, sans-serif";
    const textW = ctx.measureText(text).width;
    const boxW = Math.max(44, Math.ceil(textW) + 10);
    const bx = Math.max(6, Math.min(W - boxW - 6, Math.round(obj.x - boxW / 2)));
    const by = Math.max(6, py + bob);

    ctx.fillStyle = "rgba(18, 28, 52, 0.92)";
    ctx.fillRect(bx, by, boxW, 15);
    ctx.strokeStyle = "#ffe082";
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, by + 0.5, boxW - 1, 14);

    ctx.fillStyle = "#fff8dc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, bx + boxW / 2, by + 8);
  }

  function renderPixelHeart(x, y, alpha) {
    ctx.fillStyle = `rgba(255, 92, 114, ${alpha.toFixed(2)})`;
    const rx = Math.round(x);
    const ry = Math.round(y);
    ctx.fillRect(rx - 3, ry - 2, 2, 2);
    ctx.fillRect(rx + 1, ry - 2, 2, 2);
    ctx.fillRect(rx - 4, ry, 8, 2);
    ctx.fillRect(rx - 3, ry + 2, 6, 1);
    ctx.fillRect(rx - 1, ry + 3, 2, 1);
  }

  function render() {
    renderBackground();

    // 烟花绘制在天空层与角色后方，星夜绽放更梦幻
    for (const fw of state.fireworks) {
      for (const p of fw.particles) {
        if (p.life <= 0) continue;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      }
    }
    ctx.globalAlpha = 1;

    // 按 Y 坐标深度排序渲染（经典 RPG 遮挡关系）
    const drawList = [
      ...interactables.map((o) => ({ kind: o.type, obj: o, y: o.y })),
      { kind: "player", y: state.player.y }
    ];
    drawList.sort((a, b) => a.y - b.y);

    for (const item of drawList) {
      if (item.kind === "player") {
        Sprites.drawXiaofeng(ctx, state.player.x, state.player.y, state.player.dir, state.player.walkFrame);
      } else if (item.kind === "tree") {
        Sprites.drawChristmasTree(ctx, item.obj.x, item.obj.y, state.lightProgress, state.time);
      } else if (item.kind === "npc") {
        const excited = state.mode === "CEREMONY" || state.treeLit;
        Sprites.drawLaozhang(ctx, item.obj.x, item.obj.y, state.time, excited);
      } else if (item.kind === "parrot") {
        const happy = state.parrotHappyTimer > 0 || state.mode === "CEREMONY";
        Sprites.drawParrot(ctx, item.obj.x, item.obj.y, state.time, happy);
      } else if (item.kind === "gift") {
        const giftCfg = CFG.gifts[item.obj.giftIndex];
        const opened = giftCfg ? state.openedGifts.has(giftCfg.id) : false;
        Sprites.drawGiftBox(ctx, item.obj.x, item.obj.y, giftCfg ? giftCfg.color : "red", opened, state.time);
      } else if (item.kind === "snowman") {
        Sprites.drawSnowman(ctx, item.obj.x, item.obj.y, state.time);
      } else if (item.kind === "lamp") {
        Sprites.drawStreetLamp(ctx, item.obj.x, item.obj.y, state.time);
      } else if (item.kind === "tape") {
        Sprites.drawTapePlayer(ctx, item.obj.x, item.obj.y, state.time);
      } else if (item.kind === "signpost") {
        Sprites.drawSignpost(ctx, item.obj.x, item.obj.y);
      }
    }

    // 漂浮爱心
    for (const h of state.hearts) {
      renderPixelHeart(h.x, h.y, Math.max(0, h.life / h.maxLife));
    }

    // 飘落雪花
    for (const f of state.snow) {
      ctx.fillStyle = f.size === 2 ? "rgba(255, 255, 255, 0.9)" : "rgba(232, 244, 255, 0.65)";
      ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
    }

    // 靠近物件的悬浮 [A] 互动气泡
    if (state.mode === "PLAYING" && state.nearestObj) {
      drawInteractPrompt(state.nearestObj);
    }

    // 标题封面迷你像素场景预览
    if (state.mode === "TITLE" && titleMiniCtx) {
      titleMiniCtx.clearRect(0, 0, 128, 44);
      titleMiniCtx.fillStyle = "#10203d";
      titleMiniCtx.fillRect(0, 0, 128, 32);
      titleMiniCtx.fillStyle = "#cde2f7";
      titleMiniCtx.fillRect(0, 32, 128, 12);
      Sprites.drawLaozhang(titleMiniCtx, 28, 37, state.time, false);
      Sprites.drawXiaofeng(titleMiniCtx, 50, 38, "down", 0);
      Sprites.drawParrot(titleMiniCtx, 74, 37, state.time, true);
      Sprites.drawGiftBox(titleMiniCtx, 102, 39, "red", false, state.time);
      // 标题小树冠剪影与星星
      Sprites.px(titleMiniCtx, 114, 10, 2, 6, "#ffe46b");
      Sprites.px(titleMiniCtx, 112, 12, 6, 2, "#ffe46b");
    }
  }

  // ============================================================
  // 启动帧循环
  // ============================================================
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
