/*************************************************
 * VanBerto e a Missão Internet Segura
 * Professora: Vanda Várzea
 * Teclado + toque + sons em código + perguntas + níveis
 *************************************************/

window.addEventListener("DOMContentLoaded", () => {

  // ===== DOM =====
  const startOverlay = document.getElementById("startOverlay");
  const howOverlay   = document.getElementById("howOverlay");
  const quizOverlay  = document.getElementById("quizOverlay");

  const btnStart     = document.getElementById("btnStart");
  const btnHow       = document.getElementById("btnHow");
  const btnCloseHow  = document.getElementById("btnCloseHow");
  const btnMute      = document.getElementById("btnMute");

  const quizQuestion = document.getElementById("quizQuestion");
  const quizAnswers  = document.getElementById("quizAnswers");
  const quizFeedback = document.getElementById("quizFeedback");
  const btnCloseQuiz = document.getElementById("btnCloseQuiz");

  // ===== Audio (chiptune / Mario vibe) =====
  let audioCtx = null;
  let muted = false;

  function ensureAudio() {
    if (muted) return;
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  }

  function beep({ freq = 440, dur = 0.08, type = "square", vol = 0.07, slideTo = null }) {
    if (muted) return;
    if (!audioCtx) return;

    const t0 = audioCtx.currentTime;

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t0 + dur);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  const SFX = {
    jump()  { beep({ freq: 520, dur: 0.08, type: "square",   vol: 0.07, slideTo: 650 }); },
    coin()  { beep({ freq: 900, dur: 0.06, type: "square",   vol: 0.06, slideTo: 1400 }); },
    hit()   { beep({ freq: 200, dur: 0.12, type: "sawtooth", vol: 0.05, slideTo: 90 }); },
    door()  { beep({ freq: 660, dur: 0.10, type: "triangle", vol: 0.06, slideTo: 990 }); },
    power() { beep({ freq: 330, dur: 0.10, type: "square",   vol: 0.06, slideTo: 880 }); },
    win()   {
      beep({ freq: 523, dur: 0.07, type: "square", vol: 0.06, slideTo: 659 });
      setTimeout(() => beep({ freq: 659, dur: 0.07, type: "square", vol: 0.06, slideTo: 784 }), 90);
      setTimeout(() => beep({ freq: 784, dur: 0.10, type: "square", vol: 0.06, slideTo: 1046 }), 180);
    }
    ,
    finalWin() {
      // melodia maior (vitória final)
      const notes = [523, 659, 784, 1046, 988, 784, 1046, 1318];
      notes.forEach((n, i) => setTimeout(() => beep({ freq: n, dur: i < 3 ? 0.08 : 0.10, type: "square", vol: 0.06, slideTo: n * 1.12 }), i * 95));
      setTimeout(() => beep({ freq: 1568, dur: 0.14, type: "triangle", vol: 0.06, slideTo: 1760 }), notes.length * 95 + 80);
    }
  };

  btnMute.onclick = () => {
    muted = !muted;
    btnMute.textContent = muted ? "🔇 Som: OFF" : "🔊 Som: ON";
    if (!muted) ensureAudio();
    if (!muted) SFX.coin();
  };

  btnHow.onclick = () => howOverlay.classList.remove("hidden");
  btnCloseHow.onclick = () => howOverlay.classList.add("hidden");

  btnStart.onclick = () => {
    ensureAudio();
    startOverlay.classList.add("hidden");
    SFX.coin();
  };

  // ===== Temas (cores diferentes por nível) =====
  const THEMES = [
    { skyTop: 0x93c5fd, skyBot: 0xe0f2fe, ground: 0x0b1220, accent: 0x38bdf8, door: 0x16a34a, malware: 0xef4444 },
    { skyTop: 0xfde68a, skyBot: 0xffedd5, ground: 0x111827, accent: 0xf97316, door: 0x2563eb, malware: 0xdc2626 },
    { skyTop: 0xa7f3d0, skyBot: 0xecfeff, ground: 0x0b1220, accent: 0x14b8a6, door: 0x0ea5e9, malware: 0xbe123c },
    { skyTop: 0xe9d5ff, skyBot: 0xf5f3ff, ground: 0x111827, accent: 0xa855f7, door: 0x16a34a, malware: 0xf97316 },
    { skyTop: 0xfecaca, skyBot: 0xfff7ed, ground: 0x0b1220, accent: 0xfb7185, door: 0x22c55e, malware: 0x7c3aed },
    { skyTop: 0xbfdbfe, skyBot: 0xeff6ff, ground: 0x111827, accent: 0x60a5fa, door: 0x84cc16, malware: 0xef4444 },
    { skyTop: 0x99f6e4, skyBot: 0xf0fdfa, ground: 0x0b1220, accent: 0x06b6d4, door: 0xf59e0b, malware: 0xb91c1c },
    { skyTop: 0xfbcfe8, skyBot: 0xfff1f2, ground: 0x111827, accent: 0xec4899, door: 0x0ea5e9, malware: 0x991b1b },
    { skyTop: 0xd9f99d, skyBot: 0xf7fee7, ground: 0x0b1220, accent: 0x22c55e, door: 0x7c3aed, malware: 0xdc2626 },
    { skyTop: 0xc7d2fe, skyBot: 0xeff6ff, ground: 0x111827, accent: 0x6366f1, door: 0xf97316, malware: 0xef4444 }
  ];

  // ===== Levels (10 níveis com percursos diferentes) =====
  // Nota: spawn.y em ~460 para começar no chão (sem cair).
  const LEVELS = [
    {
      name: "Nível 1 — Palavras-passe Seguras",
      theme: 0,
      worldW: 2600,
      spawn: { x: 120, y: 460 },
      doorX: 2100,
      platforms: [
        { x: 450,  y: 520, w: 900, h: 40 },
        { x: 1040, y: 450, w: 300, h: 26 },
        { x: 1380, y: 380, w: 270, h: 26 },
        { x: 1700, y: 310, w: 240, h: 26 },
        { x: 2050, y: 520, w: 900, h: 40 }
      ],
      items: [
        { x: 1040, y: 400, kind: "shield" },
        { x: 1380, y: 330, kind: "lock" },
        { x: 1700, y: 260, kind: "eye" }
      ],
      malwares: [
        { x: 1240, y: 480, vx: 130 },
        { x: 1960, y: 480, vx: -150 }
      ],
      quiz: {
        q: "Deves partilhar a tua palavra-passe com amigos?",
        a: [
          { t: "Não, é privada.", ok: true },
          { t: "Sim, é na boa.", ok: false },
          { t: "Só se pedirem.", ok: false }
        ]
      }
    },
    {
      name: "Nível 2 — Links e Cliques Suspeitos",
      theme: 1,
      worldW: 2800,
      spawn: { x: 120, y: 460 },
      doorX: 2350,
      platforms: [
        { x: 520,  y: 520, w: 980, h: 40 },
        { x: 900,  y: 450, w: 240, h: 26 },
        { x: 1180, y: 380, w: 240, h: 26 },
        { x: 1460, y: 310, w: 240, h: 26 },
        { x: 1740, y: 380, w: 240, h: 26 },
        { x: 2020, y: 450, w: 240, h: 26 },
        { x: 2380, y: 520, w: 980, h: 40 }
      ],
      items: [
        { x: 900,  y: 400, kind: "brain" },
        { x: 1460, y: 260, kind: "shield" },
        { x: 2020, y: 400, kind: "lock" }
      ],
      malwares: [
        { x: 1320, y: 480, vx: 170 },
        { x: 2140, y: 480, vx: -190 }
      ],
      quiz: {
        q: "Antes de clicar num link desconhecido, o que deves fazer?",
        a: [
          { t: "Clicar já para ver.", ok: false },
          { t: "Verificar se é seguro.", ok: true },
          { t: "Partilhar com toda a gente.", ok: false }
        ]
      }
    },
    {
      name: "Nível 3 — Privacidade Online",
      theme: 2,
      worldW: 2900,
      spawn: { x: 120, y: 460 },
      doorX: 2500,
      platforms: [
        { x: 520,  y: 520, w: 1040, h: 40 },
        { x: 840,  y: 460, w: 240, h: 26 },
        { x: 1180, y: 390, w: 240, h: 26 },
        { x: 1520, y: 320, w: 240, h: 26 },
        { x: 1860, y: 390, w: 240, h: 26 },
        { x: 2200, y: 460, w: 240, h: 26 },
        { x: 2480, y: 520, w: 1040, h: 40 }
      ],
      items: [
        { x: 840,  y: 410, kind: "eye" },
        { x: 1520, y: 270, kind: "lock" },
        { x: 1860, y: 340, kind: "shield" },
        { x: 2200, y: 410, kind: "brain" }
      ],
      malwares: [
        { x: 1040, y: 480, vx: 220 },
        { x: 1980, y: 480, vx: -220 }
      ],
      quiz: {
        q: "Uma conta deve estar privada para proteger os teus dados?",
        a: [
          { t: "Sim, ajuda a proteger.", ok: true },
          { t: "Não, deve ser sempre pública.", ok: false }
        ]
      }
    },
    {
      name: "Nível 4 — Proteção de Dados Pessoais",
      theme: 3,
      worldW: 3000,
      spawn: { x: 120, y: 460 },
      doorX: 2660,
      platforms: [
        { x: 260,  y: 520, w: 520, h: 40 },
        { x: 720,  y: 480, w: 220, h: 26 },
        { x: 1020, y: 420, w: 240, h: 26 },
        { x: 1340, y: 360, w: 240, h: 26 },
        { x: 1660, y: 420, w: 240, h: 26 },
        { x: 1980, y: 480, w: 220, h: 26 },
        { x: 2440, y: 520, w: 920, h: 40 }
      ],
      items: [
        { x: 720,  y: 430, kind: "lock" },
        { x: 1340, y: 310, kind: "shield" },
        { x: 1980, y: 430, kind: "eye" }
      ],
      malwares: [
        { x: 520,  y: 480, vx: 150 },
        { x: 1580, y: 480, vx: -170 },
        { x: 2540, y: 480, vx: -140 }
      ],
      quiz: {
        q: "Se alguém te pedir dados pessoais online, o que deves fazer?",
        a: [
          { t: "Não partilhar e pedir ajuda a um adulto.", ok: true },
          { t: "Enviar tudo para ser simpático.", ok: false },
          { t: "Publicar na internet para toda a gente ver.", ok: false }
        ]
      }
    },
    {
      name: "Nível 5 — Mensagens e Assédio Online",
      theme: 4,
      worldW: 2800,
      spawn: { x: 120, y: 460 },
      doorX: 2400,
      platforms: [
        { x: 520,  y: 520, w: 1040, h: 40 },
        { x: 980,  y: 430, w: 220, h: 26 },
        { x: 1240, y: 350, w: 220, h: 26 },
        { x: 1500, y: 430, w: 220, h: 26 },
        { x: 1760, y: 350, w: 220, h: 26 },
        { x: 2020, y: 430, w: 220, h: 26 },
        { x: 2340, y: 520, w: 1040, h: 40 }
      ],
      items: [
        { x: 980,  y: 380, kind: "brain" },
        { x: 1240, y: 300, kind: "lock" },
        { x: 1760, y: 300, kind: "shield" },
        { x: 2020, y: 380, kind: "eye" }
      ],
      malwares: [
        { x: 1120, y: 480, vx: 210 },
        { x: 1880, y: 480, vx: -210 }
      ],
      quiz: {
        q: "Se vires uma mensagem agressiva online, o que é melhor fazer?",
        a: [
          { t: "Ignorar, bloquear e falar com um adulto.", ok: true },
          { t: "Responder com mais insultos.", ok: false }
        ]
      }
    },
    {
      name: "Nível 6 — Downloads e Software Malicioso",
      theme: 5,
      worldW: 3200,
      spawn: { x: 120, y: 460 },
      doorX: 2860,
      platforms: [
        { x: 520,  y: 520, w: 1040, h: 40 },
        { x: 940,  y: 420, w: 220, h: 26 },
        { x: 1220, y: 320, w: 220, h: 26 },
        { x: 1560, y: 420, w: 220, h: 26 },
        { x: 1880, y: 320, w: 220, h: 26 },
        { x: 2220, y: 420, w: 220, h: 26 },
        { x: 2580, y: 520, w: 1200, h: 40 }
      ],
      items: [
        { x: 940,  y: 370, kind: "lock" },
        { x: 1220, y: 270, kind: "eye" },
        { x: 1880, y: 270, kind: "brain" },
        { x: 2220, y: 370, kind: "shield" }
      ],
      malwares: [
        { x: 700,  y: 480, vx: 160 },
        { x: 1720, y: 480, vx: -180 },
        { x: 2700, y: 480, vx: -150 }
      ],
      quiz: {
        q: "É boa ideia fazer downloads de sites que não conheces?",
        a: [
          { t: "Não, só de sites confiáveis.", ok: true },
          { t: "Sim, quanto mais melhor.", ok: false }
        ]
      }
    },
    {
      name: "Nível 7 — Autenticação e Contas Fortes",
      theme: 6,
      worldW: 3000,
      spawn: { x: 120, y: 460 },
      doorX: 2620,
      platforms: [
        { x: 320,  y: 520, w: 640, h: 40 },
        { x: 980,  y: 460, w: 260, h: 26 },
        { x: 1380, y: 380, w: 260, h: 26 },
        { x: 1780, y: 460, w: 260, h: 26 },
        { x: 2200, y: 380, w: 260, h: 26 },
        { x: 2520, y: 520, w: 960, h: 40 }
      ],
      items: [
        { x: 980,  y: 410, kind: "shield" },
        { x: 1380, y: 330, kind: "eye" },
        { x: 2200, y: 330, kind: "lock" }
      ],
      malwares: [
        { x: 500,  y: 480, vx: 160 },
        { x: 1600, y: 480, vx: -200 },
        { x: 2480, y: 480, vx: -190 }
      ],
      quiz: {
        q: "Um perfil forte deve ter palavra-passe fácil ou difícil?",
        a: [
          { t: "Difícil, com letras e números.", ok: true },
          { t: "Fácil, como 1234.", ok: false }
        ]
      }
    },
    {
      name: "Nível 8 — Sites Seguros e HTTPS",
      theme: 7,
      worldW: 3200,
      spawn: { x: 120, y: 460 },
      doorX: 2900,
      platforms: [
        { x: 560,  y: 520, w: 1120, h: 40 },
        { x: 1000, y: 450, w: 260, h: 26 },
        { x: 1320, y: 450, w: 260, h: 26 },
        { x: 1640, y: 380, w: 260, h: 26 },
        { x: 1960, y: 380, w: 260, h: 26 },
        { x: 2300, y: 450, w: 260, h: 26 },
        { x: 2620, y: 450, w: 260, h: 26 },
        { x: 2780, y: 520, w: 920, h: 40 }
      ],
      items: [
        { x: 1000, y: 400, kind: "brain" },
        { x: 1640, y: 330, kind: "lock" },
        { x: 2300, y: 400, kind: "eye" },
        { x: 2620, y: 400, kind: "shield" }
      ],
      malwares: [
        { x: 820,  y: 480, vx: 200 },
        { x: 1820, y: 480, vx: -200 },
        { x: 2520, y: 480, vx: 210 }
      ],
      quiz: {
        q: "O que significa um cadeado 🔒 num site?",
        a: [
          { t: "A ligação é mais segura (https).", ok: true },
          { t: "Que posso partilhar tudo sem cuidado.", ok: false }
        ]
      }
    },
    {
      name: "Nível 9 — Desinformação e Conteúdos Falsos",
      theme: 8,
      worldW: 3000,
      spawn: { x: 120, y: 460 },
      doorX: 2700,
      platforms: [
        { x: 420,  y: 520, w: 840, h: 40 },
        { x: 980,  y: 420, w: 240, h: 26 },
        { x: 1280, y: 330, w: 240, h: 26 },
        { x: 1580, y: 260, w: 240, h: 26 },
        { x: 1880, y: 330, w: 240, h: 26 },
        { x: 2180, y: 420, w: 240, h: 26 },
        { x: 2540, y: 520, w: 920, h: 40 }
      ],
      items: [
        { x: 980,  y: 370, kind: "eye" },
        { x: 1580, y: 210, kind: "shield" },
        { x: 2180, y: 370, kind: "lock" }
      ],
      malwares: [
        { x: 620,  y: 480, vx: 150 },
        { x: 1460, y: 480, vx: -180 },
        { x: 2380, y: 480, vx: 170 }
      ],
      quiz: {
        q: "Se receberes uma foto estranha, o que deves fazer?",
        a: [
          { t: "Não abrir e pedir ajuda.", ok: true },
          { t: "Abrir logo e enviar a amigos.", ok: false }
        ]
      }
    },
    {
      name: "Nível 10 — Missão: Internet Segura",
      theme: 9,
      worldW: 3200,
      spawn: { x: 120, y: 460 },
      doorX: 2920,
      platforms: [
        { x: 420,  y: 520, w: 840, h: 40 },
        { x: 900,  y: 450, w: 240, h: 26 },
        { x: 1240, y: 360, w: 240, h: 26 },
        { x: 1580, y: 270, w: 240, h: 26 },
        { x: 1920, y: 360, w: 240, h: 26 },
        { x: 2260, y: 450, w: 240, h: 26 },
        { x: 2600, y: 520, w: 1120, h: 40 }
      ],
      items: [
        { x: 900,  y: 400, kind: "brain" },
        { x: 1240, y: 310, kind: "eye" },
        { x: 1580, y: 220, kind: "lock" },
        { x: 1920, y: 310, kind: "shield" },
        { x: 2260, y: 400, kind: "brain" }
      ],
      malwares: [
        { x: 560,  y: 480, vx: 200 },
        { x: 1360, y: 480, vx: -220 },
        { x: 2040, y: 480, vx: 220 },
        { x: 2800, y: 480, vx: -210 }
      ],
      quiz: {
        q: "Na internet, a regra mais importante é...",
        a: [
          { t: "Pensar antes de clicar e pedir ajuda quando necessário.", ok: true },
          { t: "Clicar em tudo o que aparece.", ok: false }
        ]
      }
    }
  ];

  // ===== Phaser game =====
  let sceneRef = null;
  let currentLevel = 0;

  // fundo desenhado por nível (para caber no worldW)
  let bgGraphics = null;
  let clouds = [];
  let groundStrip = null;

  let player, platforms, itemsGroup, malwareGroup, door;

  // estado de piscar e textura (pés só visíveis ao saltar)
  let blinkOn = false;

  function refreshPlayerTexture() {
    if (!player) return;
    const grounded = player.body && player.body.blocked && player.body.blocked.down;
    const base = grounded ? "vanberto_ground" : "vanberto_jump";
    const tex = blinkOn ? `${base}_blink` : `${base}_open`;
    if (player.texture && player.texture.key !== tex) player.setTexture(tex);
  }

  let cursors, keySpace;

  let hudText, scoreText, lifeText, tipText;
  let score = 0;
  let lives = 3;

  let touch = { left:false, right:false, jump:false };
  let awaitingQuiz = false;

  // power-up
  let powered = false;
  let poweredTimer = null;

  // invencibilidade curta após hit
  let invuln = false;

  const config = {
    type: Phaser.AUTO,
    width: 960,
    height: 540,
    parent: "game",
    backgroundColor: "#87ceeb",
    physics: {
      default: "arcade",
      arcade: { gravity: { y: 1100 }, debug: false }
    },
    scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: { create, update }
  };

  new Phaser.Game(config);

  function create() {
    sceneRef = this;

    cursors = this.input.keyboard.createCursorKeys();
    keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Mundo
    this.physics.world.setBounds(0, 0, 2600, 540);
    this.cameras.main.setBounds(0, 0, 2600, 540);

    // Texturas + fundo
    makeTextures(this);
    initBackground(this);

    // HUD
    hudText = this.add.text(14, 12, "", { fontSize: "18px", fontStyle: "900", color: "#0f172a" }).setScrollFactor(0);
    scoreText = this.add.text(14, 36, "", { fontSize: "16px", fontStyle: "900", color: "#0f172a" }).setScrollFactor(0);
    lifeText = this.add.text(14, 58, "", { fontSize: "16px", fontStyle: "900", color: "#0f172a" }).setScrollFactor(0);
    tipText  = this.add.text(14, 80, "", { fontSize: "14px", fontStyle: "800", color: "#0f172a" }).setScrollFactor(0);

    // Grupos
    platforms   = this.physics.add.staticGroup();
    itemsGroup  = this.physics.add.group({ allowGravity: false });
    malwareGroup= this.physics.add.group();

    // Player (VanBerto)
    player = this.physics.add.sprite(120, 460, "vanberto_ground_open");
    player.setCollideWorldBounds(true);
    player.setScale(1.0);

    // hitbox mais “fofa” (pés mais certos)
    player.body.setSize(46, 58, true);
    player.body.setOffset(25, 18);

    // Colisões
    this.physics.add.collider(player, platforms);
    this.physics.add.overlap(player, itemsGroup, onCollectItem, null, this);
    this.physics.add.collider(malwareGroup, platforms);
    this.physics.add.overlap(player, malwareGroup, onHitMalware, null, this);

    // Câmara
    this.cameras.main.startFollow(player, true, 0.08, 0.08);
    this.cameras.main.setDeadzone(140, 90);

    // Responsivo: ajustar zoom e tamanhos em função do equipamento
    this.scale.on("resize", onResize, this);
    onResize.call(this, { width: this.scale.width, height: this.scale.height });


    // Touch
    createTouchInput(this);

    // carregar nível
    loadLevel(this, 0);

    // Piscar (troca de textura)
    scheduleBlink(this);
  }

  function update() {
    if (awaitingQuiz) {
      player.setVelocityX(0);
      return;
    }
    if (!startOverlay.classList.contains("hidden")) {
      player.setVelocityX(0);
      return;
    }

    const speed = powered ? 320 : 280;

    const leftDown  = cursors.left.isDown  || touch.left;
    const rightDown = cursors.right.isDown || touch.right;
    const jumpDown  = cursors.up.isDown || keySpace.isDown || touch.jump;

    // andar
    if (leftDown && !rightDown) {
      player.setVelocityX(-speed);
      player.setFlipX(true);
      player.setAngle(-2);
      player.setScale(powered ? 1.18 : 1.0, powered ? 1.12 : 0.96);
    } else if (rightDown && !leftDown) {
      player.setVelocityX(speed);
      player.setFlipX(false);
      player.setAngle(2);
      player.setScale(powered ? 1.18 : 1.0, powered ? 1.12 : 0.96);
    } else {
      player.setVelocityX(0);
      player.setAngle(0);
      player.setScale(powered ? 1.18 : 1.0, powered ? 1.18 : 1.0);
    }

    // salto
    if (jumpDown && player.body.blocked.down) {
      player.setVelocityY(powered ? -680 : -650);
      ensureAudio();
      SFX.jump();

      touch.jump = false; // tap é 'um salto'

      sceneRef.tweens.add({
        targets: player,
        scaleY: (powered ? 1.25 : 1.10),
        scaleX: (powered ? 1.10 : 0.95),
        duration: 120,
        yoyo: true
      });
    }

    refreshPlayerTexture();

    // malware a bater nos limites
    malwareGroup.getChildren().forEach(m => {
      if (m.body.blocked.left)  m.setVelocityX(Math.abs(m.body.velocity.x));
      if (m.body.blocked.right) m.setVelocityX(-Math.abs(m.body.velocity.x));
      m.rotation += 0.02; // pequeno “mexer”
    });
  }

  // ===== Level load =====
  function loadLevel(scene, idx) {
    currentLevel = idx;
    const L = LEVELS[currentLevel];

    // ajustar mundo/câmara ao tamanho do nível (corrige portas fora do mapa)
    scene.physics.world.setBounds(0, 0, L.worldW, 540);
    scene.cameras.main.setBounds(0, 0, L.worldW, 540);

    platforms.clear(true, true);
    itemsGroup.clear(true, true);
    malwareGroup.clear(true, true);
    if (door) door.destroy();

    // reset estados
    awaitingQuiz = false;
    invuln = false;
    clearPower(scene);

    updateHUD(L);

    // aplicar tema (fundo + cores)
    applyBackground(scene, L.theme, L.worldW);

    // plataformas
    const theme = THEMES[L.theme] || THEMES[0];
    L.platforms.forEach(p => {
      const plat = platforms.create(p.x, p.y, "platform");
      plat.displayWidth  = p.w;
      plat.displayHeight = p.h;
      plat.refreshBody();
      plat.setTint(theme.accent);
    });

    // porta
    door = scene.physics.add.staticSprite(L.doorX, 430, "door");
    door.setTint(theme.door);
    scene.physics.add.overlap(player, door, () => tryOpenDoor(scene), null, scene);

    scene.tweens.add({
      targets: door,
      alpha: { from: 1, to: 0.75 },
      duration: 700,
      yoyo: true,
      repeat: -1
    });

    // itens
    L.items.forEach(it => {
      const key = ({
        shield:"icon_shield",
        lock:"icon_lock",
        eye:"icon_eye",
        brain:"icon_brain"
      })[it.kind] || "icon_shield";

      const obj = itemsGroup.create(it.x, it.y, key);
      obj.setDepth(2);

      scene.tweens.add({
        targets: obj,
        y: obj.y - 7,
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });

      // guardamos tipo
      obj.setData("kind", it.kind);
    });

    // malware
    L.malwares.forEach(m => {
      const bad = malwareGroup.create(m.x, (m.y ?? 480), "malware");
      bad.setCollideWorldBounds(true);
      bad.setBounce(1);
      bad.setVelocityX(m.vx);
      bad.body.setSize(52, 52, true);
      bad.setDepth(2);
      bad.setTint(theme.malware);
      scene.tweens.add({ targets: bad, scaleX: { from: 1, to: 1.08 }, scaleY: { from: 1, to: 0.96 }, duration: 420, yoyo: true, repeat: -1 });
    });

    // extra: alguns malwares em plataformas (mais variedade)
    if (L.platforms.length >= 5) {
      const mid = L.platforms[Math.floor(L.platforms.length / 2)];
      const extraX = mid.x;
      const extraY = mid.y - 60;
      const extra = malwareGroup.create(extraX, extraY, "malware");
      extra.setCollideWorldBounds(true);
      extra.setBounce(1);
      extra.setVelocityX((currentLevel % 2 === 0) ? 170 : -170);
      extra.body.setSize(52, 52, true);
      extra.setDepth(2);
      extra.setTint(theme.malware);
      scene.tweens.add({ targets: extra, scaleX: { from: 1, to: 1.08 }, scaleY: { from: 1, to: 0.96 }, duration: 420, yoyo: true, repeat: -1 });
    }

    // extra: alguns malwares em plataformas (mais variedade e não só em baixo)
    if (L.platforms.length >= 5) {
      const mid = L.platforms[Math.floor(L.platforms.length / 2)];
      const extraX = mid.x;
      const extraY = mid.y - 60;

      const extra = malwareGroup.create(extraX, extraY, "malware");
      extra.setCollideWorldBounds(true);
      extra.setBounce(1);
      extra.setVelocityX((currentLevel % 2 === 0) ? 170 : -170);
      extra.body.setSize(52, 52, true);
      extra.setDepth(2);
      extra.setTint(theme.malware);
      scene.tweens.add({ targets: extra, scaleX: { from: 1, to: 1.06 }, scaleY: { from: 1, to: 0.96 }, duration: 420, yoyo: true, repeat: -1 });
    }

    // spawn (no chão)
    player.setPosition(L.spawn.x, L.spawn.y);
    player.setVelocity(0, 0);

    refreshPlayerTexture();

    // dica do nível
    tipText.setText("🎯 Objetivo: apanha ícones e chega à 🚪 porta");

    // feedback
    scene.cameras.main.flash(220, 255, 255, 255);
    ensureAudio();
    SFX.door();
  }

  function updateHUD(L) {
    hudText.setText(`🤖 ${L.name}`);
    scoreText.setText(`⭐ Pontos: ${score}`);
    lifeText.setText(`❤️ Vidas: ${lives}`);
  }

  function onResize(gameSize) {
    const w = gameSize.width || sceneRef.scale.width;
    const h = gameSize.height || sceneRef.scale.height;

    sceneRef.cameras.resize(w, h);

    let zoom = 1.0;
    if (w < 480) zoom = 1.38;
    else if (w < 700) zoom = 1.26;

    sceneRef.cameras.main.setZoom(zoom);

    const isSmall = w < 700;
    hudText.setFontSize(isSmall ? "20px" : "18px");
    scoreText.setFontSize(isSmall ? "18px" : "16px");
    lifeText.setFontSize(isSmall ? "18px" : "16px");
    tipText.setFontSize(isSmall ? "16px" : "14px");
  }


  // ===== Door + quiz =====
  function tryOpenDoor(scene) {
    if (awaitingQuiz) return;

    awaitingQuiz = true;
    scene.physics.pause();

    ensureAudio();
    SFX.door();

    const L = LEVELS[currentLevel];
    showQuiz(L.quiz, (ok) => {
      if (ok) {
        ensureAudio();
        if (currentLevel === LEVELS.length - 1) SFX.finalWin();
        else SFX.win();
        nextLevel(scene);
      } else {
        scene.physics.resume();
        awaitingQuiz = false;
      }
    });
  }

  function nextLevel(scene) {
    const next = currentLevel + 1;

    quizOverlay.classList.add("hidden");
    btnCloseQuiz.classList.add("hidden");

    scene.physics.resume();
    awaitingQuiz = false;

    if (next >= LEVELS.length) {
      // fim do jogo
      quizOverlay.classList.remove("hidden");
      quizQuestion.textContent = "🎉 Parabéns! Concluíste a missão!";
      quizAnswers.innerHTML = "";
      quizFeedback.textContent = `Pontuação final: ${score} ⭐`;
      quizFeedback.style.color = "#0f172a";

      btnCloseQuiz.classList.remove("hidden");
      btnCloseQuiz.textContent = "Jogar de novo";

      btnCloseQuiz.onclick = () => {
        quizOverlay.classList.add("hidden");
        btnCloseQuiz.classList.add("hidden");
        score = 0;
        lives = 3;
        loadLevel(scene, 0);
      };

      return;
    }

    loadLevel(scene, next);
  }

  function showQuiz(quiz, done) {
    quizOverlay.classList.remove("hidden");
    quizQuestion.textContent = quiz.q;
    quizAnswers.innerHTML = "";
    quizFeedback.textContent = "";
    quizFeedback.style.color = "#0f172a";
    btnCloseQuiz.classList.add("hidden");

    quiz.a.forEach(ans => {
      const b = document.createElement("button");
      b.className = "btn";
      b.textContent = ans.t;

      b.onclick = () => {
        ensureAudio();

        if (ans.ok) {
          quizFeedback.textContent = "✅ Muito bem! Porta aberta!";
          quizFeedback.style.color = "#166534";
          SFX.coin();
          setTimeout(() => {
            quizOverlay.classList.add("hidden");
            done(true);
          }, 420);
        } else {
          quizFeedback.textContent = "❌ Quase! Volta ao jogo e tenta outra vez.";
          quizFeedback.style.color = "#991b1b";
          SFX.hit();
          setTimeout(() => {
            quizOverlay.classList.add("hidden");
            done(false);
          }, 650);
        }
      };

      quizAnswers.appendChild(b);
    });
  }

  // ===== Collect / hit =====
  function onCollectItem(playerObj, itemObj) {
    const kind = itemObj.getData("kind");
    itemObj.destroy();

    score += 10;
    scoreText.setText(`⭐ Pontos: ${score}`);

    ensureAudio();
    SFX.coin();

    // partículas
    const p = sceneRef.add.particles(0, 0, "spark", {
      x: playerObj.x,
      y: playerObj.y,
      speed: { min: 50, max: 160 },
      lifespan: 360,
      quantity: 12,
      scale: { start: 0.8, end: 0 },
      gravityY: 380
    });
    sceneRef.time.delayedCall(260, () => p.destroy());

    // power-up se for escudo
    if (kind === "shield") {
      givePower(sceneRef);
      tipText.setText("🛡️ SUPER MODO: estás maior e protegido!");
    }
  }

  function onHitMalware() {
    if (invuln) return;

    ensureAudio();
    SFX.hit();

    if (powered) {
      // com power-up, apenas perde o power
      clearPower(sceneRef);
      setInvuln(sceneRef, 800);
      tipText.setText("🛡️ Proteção usada! Continua com cuidado.");
      return;
    }

    lives -= 1;
    lifeText.setText(`❤️ Vidas: ${lives}`);

    sceneRef.cameras.main.shake(120, 0.006);
    setInvuln(sceneRef, 1200);

    const L = LEVELS[currentLevel];
    player.setVelocity(0, 0);
    player.setPosition(L.spawn.x, L.spawn.y);

    if (lives <= 0) {
      // perdeu todas as vidas -> volta sempre ao Nível 1
      lives = 3;
      currentLevel = 0;
      score = Math.max(0, score - 20);
      scoreText.setText(`⭐ Pontos: ${score}`);
      tipText.setText("🔁 Recomeçaste no Nível 1. Vais conseguir! 💪");
      loadLevel(sceneRef, 0);
    }
  }

  function setInvuln(scene, ms) {
    invuln = true;
    // piscar
    const tw = scene.tweens.add({
      targets: player,
      alpha: { from: 1, to: 0.35 },
      duration: 80,
      yoyo: true,
      repeat: Math.floor(ms / 160)
    });
    scene.time.delayedCall(ms, () => {
      invuln = false;
      player.setAlpha(1);
      tw.stop();
    });
  }

  function givePower(scene) {
    powered = true;
    ensureAudio();
    SFX.power();

    // brilho
    player.setTint(0xffffff);
    scene.tweens.add({ targets: player, scaleX: 1.18, scaleY: 1.18, duration: 120, yoyo: true });

    if (poweredTimer) poweredTimer.remove(false);
    poweredTimer = scene.time.delayedCall(7000, () => {
      clearPower(scene);
      tipText.setText("🧠 Lembra-te: pensa antes de clicar!");
    });
  }

  function clearPower(scene) {
    powered = false;
    if (poweredTimer) poweredTimer.remove(false);
    poweredTimer = null;
    player.clearTint();
  }

  // ===== Touch Controls =====
  
  // ===== Touch (sem setas no ecrã) =====
  // Regras:
  // - Mantém o dedo no lado esquerdo/direito para andar
  // - Toque rápido (tap) em qualquer lado para saltar
  function createTouchInput(scene) {
    let downX = 0;
    let downAt = 0;
    const TAP_MS = 190;

    scene.input.on("pointerdown", (p) => {
      ensureAudio();
      downX = p.x;
      downAt = scene.time.now;

      // movimento por "segurar"
      touch.left = downX < scene.scale.width / 2;
      touch.right = !touch.left;
    });

    scene.input.on("pointerup", () => {
      const held = scene.time.now - downAt;

      // parar movimento
      touch.left = false;
      touch.right = false;

      // tap curto -> salto (1 vez)
      if (held <= TAP_MS) {
        touch.jump = true;
      }
    });

    scene.input.on("pointerout", () => {
      touch.left = false;
      touch.right = false;
      touch.jump = false;
    });
  }


  // ===== VanBerto blink schedule =====
  function scheduleBlink(scene) {
    const blinkOnce = () => {
      if (!player) return;
      blinkOn = true;
      refreshPlayerTexture();

      scene.time.delayedCall(120, () => {
        blinkOn = false;
        refreshPlayerTexture();
      });

      const next = 2200 + Math.floor(Math.random() * 2600);
      scene.time.delayedCall(next, blinkOnce);
    };
    scene.time.delayedCall(1800, blinkOnce);
  }

  // ===== Textures & Background =====
  function makeTextures(scene) {
    // Platform
    if (!scene.textures.exists("platform")) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x0f172a, 1);
      g.fillRoundedRect(0, 0, 240, 26, 10);
      g.lineStyle(3, 0x38bdf8, 0.9);
      g.strokeRoundedRect(2, 2, 236, 22, 10);
      g.generateTexture("platform", 240, 26);
      g.destroy();
    }

    // Door
    if (!scene.textures.exists("door")) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0x16a34a, 1);
      g.fillRoundedRect(0, 0, 64, 118, 12);
      g.lineStyle(4, 0x0f172a, 1);
      g.strokeRoundedRect(2, 2, 60, 114, 12);

      g.fillStyle(0x9a3412, 1);
      g.fillRoundedRect(18, 34, 28, 54, 7);

      g.fillStyle(0xfbbf24, 1);
      g.fillCircle(48, 62, 4);

      g.generateTexture("door", 64, 118);
      g.destroy();
    }

    // Malware
    if (!scene.textures.exists("malware")) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xef4444, 1);
      g.fillCircle(30, 30, 24);
      g.lineStyle(4, 0x0f172a, 1);
      g.strokeCircle(30, 30, 24);

      g.fillStyle(0x0f172a, 1);
      g.fillCircle(22, 26, 3);
      g.fillCircle(38, 26, 3);
      g.fillRect(20, 38, 20, 4);

      // “picos”
      g.fillStyle(0x0f172a, 0.9);
      g.fillTriangle(30, 6, 24, 14, 36, 14);

      g.generateTexture("malware", 60, 60);
      g.destroy();
    }

    // Spark
    if (!scene.textures.exists("spark")) {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(6, 6, 6);
      g.generateTexture("spark", 12, 12);
      g.destroy();
    }

    // Icons with emoji baked into texture (stable)
    makeIconTexture(scene, "icon_shield", 0x60a5fa, "🛡️");
    makeIconTexture(scene, "icon_lock",   0xfbbf24, "🔒");
    makeIconTexture(scene, "icon_eye",    0xa7f3d0, "👁️");
    makeIconTexture(scene, "icon_brain",  0xe9d5ff, "💡");

    // VanBerto (open eyes + blink) — canvas textures with gradients
    makeVanBertoTexture(scene, "vanberto_ground_open",  false, false);
    makeVanBertoTexture(scene, "vanberto_ground_blink", true,  false);
    makeVanBertoTexture(scene, "vanberto_jump_open",    false, true);
    makeVanBertoTexture(scene, "vanberto_jump_blink",   true,  true);
  }

  function makeIconTexture(scene, key, colorHex, emoji) {
    if (scene.textures.exists(key)) return;

    const w = 52, h = 52;
    const tex = scene.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();

    ctx.clearRect(0, 0, w, h);

    // background circle
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(w/2, h/2, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#" + colorHex.toString(16).padStart(6, "0");
    ctx.fill();

    // outline
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#0f172a";
    ctx.stroke();

    // emoji
    ctx.font = "28px Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(emoji, w/2, h/2 + 1);

    tex.refresh();
  }

  function makeVanBertoTexture(scene, key, blink, showFeet) {
    if (scene.textures.exists(key)) return;

    const w = 96, h = 96;
    const tex = scene.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();

    ctx.clearRect(0, 0, w, h);

    // aura
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(48, 52, 40, 0, Math.PI * 2);
    ctx.fillStyle = "#93c5fd";
    ctx.fill();
    ctx.globalAlpha = 1;

    // body gradient
    const bodyGrad = ctx.createLinearGradient(0, 38, 0, 88);
    bodyGrad.addColorStop(0, "#e5f2ff");
    bodyGrad.addColorStop(1, "#bfdbfe");

    // head gradient
    const headGrad = ctx.createLinearGradient(0, 10, 0, 44);
    headGrad.addColorStop(0, "#e5f2ff");
    headGrad.addColorStop(1, "#bfdbfe");

    // head (rounded rect)
    roundRect(ctx, 26, 10, 44, 34, 18);
    ctx.fillStyle = headGrad;
    ctx.fill();

    // visor gradient
    const visorGrad = ctx.createLinearGradient(30, 16, 66, 34);
    visorGrad.addColorStop(0, "#22d3ee");
    visorGrad.addColorStop(1, "#38bdf8");

    roundRect(ctx, 32, 18, 32, 18, 10);
    ctx.fillStyle = visorGrad;
    ctx.fill();

    // eyelid for blink
    if (blink) {
      ctx.globalAlpha = 0.85;
      roundRect(ctx, 32, 18, 32, 18, 10);
      ctx.fillStyle = "#e5f2ff";
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // eyes
    ctx.fillStyle = "#0f172a";
    if (!blink) {
      circle(ctx, 41, 27, 3);
      circle(ctx, 55, 27, 3);
    } else {
      // little lines
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#0f172a";
      line(ctx, 38, 27, 44, 27);
      line(ctx, 52, 27, 58, 27);
    }

    // antenna
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(48, 10);
    ctx.lineTo(48, 3);
    ctx.stroke();
    circleFilled(ctx, 48, 3, 5, "#38bdf8");

    // body
    roundRect(ctx, 22, 40, 52, 40, 20);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // button
    circleFilled(ctx, 48, 62, 8, "#9ca3af");

    // arms
    roundRect(ctx, 14, 48, 8, 24, 6);
    ctx.fillStyle = "#e5e7eb";
    ctx.fill();
    roundRect(ctx, 74, 48, 8, 24, 6);
    ctx.fill();

    // feet (só quando salta)
    if (showFeet) {
      roundRect(ctx, 30, 80, 14, 10, 4);
      ctx.fillStyle = "#1f2937";
      ctx.fill();
      roundRect(ctx, 52, 80, 14, 10, 4);
      ctx.fill();
    }

    // outline
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#0f172a";
    roundRect(ctx, 26, 10, 44, 34, 18);
    ctx.stroke();
    roundRect(ctx, 22, 40, 52, 40, 20);
    ctx.stroke();

    tex.refresh();
  }

  
  function initBackground(scene) {
    bgGraphics = scene.add.graphics().setDepth(-50);
    groundStrip = scene.add.graphics().setDepth(-10);

    // criar algumas nuvens (graphics) reutilizáveis
    clouds = [];
    for (let i = 0; i < 18; i++) {
      const g = scene.add.graphics().setDepth(-40);
      clouds.push(g);
    }

    applyBackground(scene, 0, 2600);
  }

  function applyBackground(scene, themeIndex, worldW) {
    const T = THEMES[themeIndex] || THEMES[0];

    // céu com gradiente
    bgGraphics.clear();
    bgGraphics.fillGradientStyle(T.skyTop, T.skyTop, T.skyBot, T.skyBot, 1);
    bgGraphics.fillRect(0, 0, worldW, 540);

    // nuvens espalhadas ao longo do nível
    const cloudSpacing = Math.max(140, Math.floor(worldW / (clouds.length + 1)));
    clouds.forEach((g, i) => {
      g.clear();
      const x = 120 + i * cloudSpacing;
      const y = 70 + (i % 4) * 30;

      g.fillStyle(0xffffff, 0.62);
      g.fillCircle(x, y, 22);
      g.fillCircle(x + 24, y + 6, 18);
      g.fillCircle(x - 24, y + 8, 18);
    });

    // faixa do chão
    groundStrip.clear();
    groundStrip.fillStyle(T.ground, 0.14);
    groundStrip.fillRect(0, 500, worldW, 40);
  }


  // ===== Canvas helpers =====
  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w/2, h/2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function circle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function circleFilled(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function line(ctx, x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

});
