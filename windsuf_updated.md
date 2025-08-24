# Windsuf: Primitive Web Game Plan (HTML/CSS/JS)

> **Goal:** Ship a tiny, kid‑safe web prototype of *Toiletverse Adventures* that runs smoothly on iPhone, Android, and laptops using only **HTML, CSS, and JavaScript** (no frameworks). Includes an always‑visible **Puppy** companion, original characters (no copyrighted memes), and smooth animations.

---

## 1) Scope (Primitive MVP)
- **Camera:** Fixed 2D side view; infinite scrolling background.
- **Player:** `Toilet‑bot 3000` runs automatically; tap/click to **jump**.
- **Companion:** **Puppy** always on-screen; smoothly follows the player with cute idle/run animations.
- **Collectibles:** Coins + Treats (treats fill *Bond Meter* → short magnet effect).
- **Obstacles:** Simple ground spikes and small gaps.
- **UI:** Score, Bond Meter, Pause.
- **Audio:** Click/tap SFX, coin ding, puppy bark (optional, muted by default).
- **No accounts, no ads, no tracking** beyond anonymous perf counters (optional, local only).

---

## 2) Target Devices & Performance
- **Devices:** iPhone 11+ Safari, Android Chrome, modern desktop browsers.
- **Frame Rate:** 60 FPS target via `requestAnimationFrame`.
- **Perf constraints:**
  - Use **sprite sheets** or **CSS steps()** animations; avoid layout thrash.
  - One `<canvas>` layer for gameplay, optional DOM HUD.
  - Texture budget: ≤ 2048×2048 per sheet; compress PNG/WebP.
  - Audio: short, <200 KB SFX; lazy-load after user gesture.

---

## 3) Tech Stack
- **HTML:** Minimal structure: `<canvas id="game">`, `<div id="hud">` for UI.
- **CSS:** Utility classes, **CSS variables** for theming (puppy colors), **keyframes** for HUD flair.
- **JavaScript:** ES modules, **game loop** with `requestAnimationFrame`, input via pointer/touch/keyboard, device-scale renderer, simple object pools.

Optional dev niceties: Vite or a plain static server. No build system required for MVP.

---

## 4) File/Folder Structure
```
windsuf/
├─ index.html
├─ styles/
│  └─ main.css
├─ src/
│  ├─ main.js           # boot + loop
│  ├─ game.js           # state & systems
│  ├─ input.js          # input handlers
│  ├─ renderer.js       # canvas draw calls
│  ├─ entities/
│  │  ├─ player.js      # toilet-bot
│  │  ├─ puppy.js       # companion
│  │  ├─ coin.js
│  │  └─ obstacle.js
│  ├─ systems/
│  │  ├─ physics.js     # gravity/jump, AABB collisions
│  │  ├─ spawn.js       # obstacle/coin spawner
│  │  └─ powerups.js    # treat→magnet window
│  └─ util/
│     ├─ rng.js
│     └─ pool.js        # object pooling
├─ assets/
│  ├─ sprites/
│  │  ├─ player_run.png
│  │  ├─ puppy_run.png
│  │  ├─ coin.png
│  │  ├─ tileset.png
│  │  └─ ui.png
│  └─ audio/
│     ├─ coin.wav
│     └─ bark.wav
└─ config/
   └─ puppy.json        # name/colors/lag/magnetRadius
```

---

## 5) Gameplay Rules
- **Auto‑run speed:** starts at 3.0 units/s, ramps slowly to 6.0.
- **Jump:** single jump, coyote time 100 ms, buffered input 100 ms.
- **Companion:** follows player with spring smoothing; during magnet window, pulls nearby coins within **R=120 px**.
- **Bond Meter:** +1 per Treat; at 5 Treats → 6 s magnet window → meter resets.
- **Scoring:** +1 per coin, +10 per 100 m distance.
- **Fail state:** touching spike or falling off ground → reset with gentle screen fade.

Kid safety: no text chat, no timers/pressure language, upbeat SFX only.

---

## 6) Smooth Animation Strategy
- **Canvas gameplay:** All actor animation via sprite sheets (8–12 frames), time-based frame advance tied to delta time.
- **HUD/FX:** CSS `transform` + `opacity` + `will-change` to remain on GPU. Avoid animating layout properties.
- **Follow smoothing:** critically damped spring (or smooth‑damp) for the Puppy.
- **Parallax:** 2–3 background layers moving at 0.2×, 0.5×, 1× of world speed.

**Sprite frame timing formula:**
```
frameIndex = Math.floor((time * fps) % totalFrames)
```
Use `dt` from `requestAnimationFrame` for consistent timing.

---

## 7) HTML & CSS Skeleton
**index.html**
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Windsuf Prototype</title>
  <link rel="stylesheet" href="styles/main.css">
</head>
<body>
  <canvas id="game" width="960" height="540"></canvas>
  <div id="hud" aria-label="Game Heads-Up Display">
    <div class="score">0</div>
    <div class="bond"><span class="fill"></span></div>
    <button id="pause" aria-pressed="false">⏸</button>
  </div>
  <script type="module" src="src/main.js"></script>
</body>
</html>
```

**styles/main.css**
```css
:root {
  --accent: #ffd166; /* puppy primary */
  --accent2: #073b4c; /* puppy accent */
  --hud-bg: rgba(0,0,0,0.35);
}
html, body { margin:0; height:100%; background:#16181d; color:white; }
#game { display:block; width:100vw; height:100vh; image-rendering: pixelated; }
#hud { position:fixed; top:0; left:0; right:0; display:flex; gap:12px; padding:12px; align-items:center; }
.score { background:var(--hud-bg); padding:6px 10px; border-radius:8px; }
.bond { width:140px; height:12px; background:#222; border-radius:8px; overflow:hidden; box-shadow:0 0 0 2px #333 inset; }
.bond .fill { display:block; height:100%; width:0%; background:linear-gradient(90deg,var(--accent),var(--accent2)); transition: width 200ms linear; }
#pause { margin-left:auto; background:var(--hud-bg); color:#fff; border:0; padding:8px 10px; border-radius:10px; }
```

---

## 8) JavaScript: Boot + Loop (outline)
**src/main.js**
```js
import { Game } from './game.js';

const canvas = document.getElementById('game');
const g = new Game(canvas);
g.start();
```

**src/game.js**
```js
import { setupInput } from './input.js';
import { Player } from './entities/player.js';
import { Puppy } from './entities/puppy.js';

export class Game {
  constructor(canvas){
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.state = { running:true, t:0, last:0, score:0 };
    this.player = new Player();
    this.puppy = new Puppy(this.player);
    this.actors = [this.player, this.puppy];
    setupInput(this);
    this.scaleToDevice();
    addEventListener('resize', () => this.scaleToDevice());
  }

  scaleToDevice(){
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width  = Math.floor(this.canvas.clientWidth  * dpr);
    this.canvas.height = Math.floor(this.canvas.clientHeight * dpr);
    this.ctx.setTransform(dpr,0,0,dpr,0,0);
  }

  start(){ requestAnimationFrame(this.loop.bind(this)); }

  loop(now){
    const dt = Math.min(32, now - this.state.last || 16) / 1000;
    this.state.last = now;
    if (this.state.running){
      this.update(dt);
      this.draw();
    }
    requestAnimationFrame(this.loop.bind(this));
  }

  update(dt){
    for (const a of this.actors) a.update(dt, this);
    // TODO: spawn, physics, collisions, scoring
  }

  draw(){
    const c = this.canvas; const ctx = this.ctx;
    ctx.clearRect(0,0,c.width,c.height);
    for (const a of this.actors) a.draw(ctx);
    // TODO: parallax BG, HUD numbers (or update DOM)
  }
}
```

**src/entities/puppy.js** (follow smoothing)
```js
export class Puppy {
  constructor(player){
    this.player = player;
    this.pos = {x: 200, y: 300};
    this.vel = {x: 0, y: 0};
    this.followLag = 0.14; // can be overridden by config
    this.side = 40;        // offset to the side for visibility
    // sprite frame data stub
    this.frame = 0; this.time = 0; this.fps = 10;
  }

  update(dt, game){
    const target = { x: this.player.pos.x - 80 + this.side, y: this.player.pos.y - 10 };
    // SmoothDamp-ish: exponential approach
    const s = Math.max(0.01, this.followLag);
    this.pos.x += (target.x - this.pos.x) * (dt / s);
    this.pos.y += (target.y - this.pos.y) * (dt / s);

    // animate
    this.time += dt;
    this.frame = Math.floor((this.time * this.fps) % 8);
  }

  draw(ctx){
    // placeholder: draw a friendly circle; swap for sprite later
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(this.pos.x, this.pos.y, 18, 0, Math.PI*2); ctx.fill();
    // little ear
    ctx.fillStyle = '#073b4c'; ctx.fillRect(this.pos.x-14, this.pos.y-20, 10, 12);
  }
}
```

---

## 9) Input & Accessibility
- **Input:** Space/Up = jump; touch/click anywhere = jump.
- **Accessibility options:**
  - Big buttons setting (on-screen Jump).
  - Color‑blind friendly collectibles (shapes + color).
  - Reduced motion toggle (less parallax, slower effects).
  - Haptics via Vibration API on mobile (if available).
- **Pause**: `Esc` or on-screen button; dim background via CSS opacity (no heavy blur).

**src/input.js**
```js
export function setupInput(game){
  const jump = () => game.player.queueJump();
  addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') jump(); });
  addEventListener('pointerdown', jump);
  document.getElementById('pause')?.addEventListener('click', () => {
    game.state.running = !game.state.running;
  });
}
```

---

## 10) Configuration (Puppy)
**config/puppy.json**
```json
{
  "name": "Byte",
  "primaryColor": "#FFD166",
  "accentColor": "#073B4C",
  "followLag": 0.14,
  "magnetRadius": 120
}
```
Load once on boot and apply to Puppy instance and CSS variables for HUD theming.

---

## 11) Roadmap & Tasks
**Milestone A (Day 1–2)**
- [ ] HTML/CSS skeleton, canvas loop, resize-to-device
- [ ] Player placeholder run + jump (gravity + coyote/buffer)
- [ ] Puppy follow smoothing + placeholder draw
- [ ] Parallax background stripes

**Milestone B (Day 3–4)**
- [ ] Coins + Treats; collision AABB; score & bond HUD
- [ ] Magnet window behavior (treats=5 → 6 s)
- [ ] Basic obstacles + spawning cadence
- [ ] Screen fade in/out + reset

**Milestone C (Day 5–7)**
- [ ] Sprite sheets for player/puppy (8–12 frames), time-based stepping
- [ ] Sound hooks (user gesture → unlock audio)
- [ ] Settings: reduced motion, big buttons, mute toggle
- [ ] Mobile polish: hit areas, safe areas, DPR scaling

**Polish (Week 2)**
- [ ] Level pacing curves; difficulty ramps
- [ ] End screen & share image (canvas snapshot), no personal data
- [ ] Lightweight telemetry (local perf counter only or none)

---

## 12) Success Criteria
- Loads in < 2 s on LTE after cache warm.
- Holds **~60 FPS** on iPhone 11/Pixel 4 and modern laptops.
- Kid‑safe visuals and sounds; no text beyond HUD numbers.
- Works offline after first load (optional Service Worker if desired).

---

## 13) Legal & Safety
- **Original characters** (Toilet‑bot 3000, Puppy). No copyrighted names or memes.
- No chat, no user content, no ads. Parental gate if you later add purchases.
- Clear privacy note (no data collection).

---

## 14) Nice‑to‑Have (Post‑MVP)
- Simple daily challenge, puppy cosmetics, theme switcher (CSS variables via `puppy.json`).
- Progressive Web App (PWA) manifest + icon.
- Save high score to `localStorage` only.

---

## 15) Acceptance Test (Script)
1. Load page on phone → tap to jump → observe smooth parallax & 60 FPS.
2. Puppy visibly trails with a cute delay; collects nearby coins during magnet window.
3. Bond meter fills on treats; triggers magnet; resets.
4. Collide with spike → fade → restart in ≤ 1 s.
5. Toggle **Reduced Motion** → less parallax and gentler effects.
6. Rotate device → canvas scales properly; controls still responsive.

---

**You’re ready to build.** Start with `index.html`, `main.css`, `main.js`, and the `Puppy` follow class above. Replace placeholder drawings with sprite sheets once the loop feels good.
