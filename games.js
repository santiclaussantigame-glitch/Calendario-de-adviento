/* ==========================================================================
   MINI-JUEGOS NAVIDEÑOS DEL CALENDARIO DE ADVIENTO (8 TIPOS INTERACTIVOS)
   - puzzle: Rompecabezas deslizable 3x3
   - treasure: Caza del tesoro visual en escena navideña
   - memory: Memoria de parejas
   - trivia: Trivia navideña y romántica
   - snow-draw: Dibujo con pincel de nieve y destellos
   - maze: Laberinto de luces hacia la estrella
   - tree-shake: Agita el árbol de Navidad para revelar mensaje
   - quote-fill: Completa la frase navideña / El Grinch
   ========================================================================== */
(function () {
  'use strict';

  function esc(str) {
    const div = document.createElement('div');
    div.textContent = String(str ?? '');
    return div.innerHTML;
  }

  function shuffleCopy(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function createHeader(title, subtitle) {
    return `
      <div class="game-header">
        <h3 class="game-title">${esc(title)}</h3>
        <p class="game-subtitle">${esc(subtitle)}</p>
      </div>
    `;
  }

  /* 1. ROMPECABEZAS DESLIZABLE 3x3 */
  function mountPuzzle(container, cfg) {
    const emojis = cfg.emojis || ['🎄', '⭐', '🎁', '❄️', '🔔', '☃️', '🧸', '❤️'];
    const solved = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    let board = solved.slice();
    let moves = 0;

    function getNeighbors(idx) {
      const r = Math.floor(idx / 3);
      const c = idx % 3;
      const list = [];
      if (r > 0) list.push(idx - 3);
      if (r < 2) list.push(idx + 3);
      if (c > 0) list.push(idx - 1);
      if (c < 2) list.push(idx + 1);
      return list;
    }

    function shuffleSolvable() {
      board = solved.slice();
      let emptyIdx = 8;
      let prevIdx = -1;
      for (let step = 0; step < 36; step += 1) {
        const neighbors = getNeighbors(emptyIdx).filter((n) => n !== prevIdx);
        const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
        [board[emptyIdx], board[pick]] = [board[pick], board[emptyIdx]];
        prevIdx = emptyIdx;
        emptyIdx = pick;
      }
      if (board.every((v, i) => v === i)) {
        [board[7], board[8]] = [board[8], board[7]];
      }
      moves = 0;
    }

    shuffleSolvable();

    container.innerHTML = `
      ${createHeader(cfg.title || 'Rompecabezas navideño', cfg.subtitle || 'Ordena las fichas deslizando hacia el espacio vacío (1 al 8):')}
      <div class="game-hud">
        <span id="puzzleMoves">Movimientos: 0</span>
        <button type="button" class="game-mini-btn" id="puzzleResetBtn">↻ Mezclar</button>
      </div>
      <div class="puzzle-grid" id="puzzleGrid"></div>
      <div id="puzzleMsg"></div>
    `;

    const gridEl = container.querySelector('#puzzleGrid');
    const movesEl = container.querySelector('#puzzleMoves');
    const msgEl = container.querySelector('#puzzleMsg');

    function isSolved() {
      return board.every((val, idx) => val === idx);
    }

    function render() {
      movesEl.textContent = `Movimientos: ${moves}`;
      gridEl.innerHTML = '';
      const emptyIdx = board.indexOf(8);
      const validMoves = new Set(getNeighbors(emptyIdx));

      board.forEach((tileVal, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'puzzle-tile';
        if (tileVal === 8) {
          btn.classList.add('is-empty');
          btn.disabled = true;
          btn.setAttribute('aria-label', 'Espacio vacío');
        } else {
          btn.innerHTML = `<span>${esc(emojis[tileVal])}</span><small>${tileVal + 1}</small>`;
          btn.setAttribute('aria-label', `Ficha ${tileVal + 1}`);
          btn.addEventListener('click', () => {
            if (!validMoves.has(idx) || isSolved()) return;
            [board[emptyIdx], board[idx]] = [board[idx], board[emptyIdx]];
            moves += 1;
            render();
            if (isSolved()) {
              msgEl.innerHTML = `<div class="feedback-note">🎉 ${esc(cfg.winMessage || '¡Rompecabezas completado, mi amor! ♡')}</div>`;
            }
          });
        }
        gridEl.appendChild(btn);
      });
    }

    container.querySelector('#puzzleResetBtn').addEventListener('click', () => {
      shuffleSolvable();
      msgEl.innerHTML = '';
      render();
    });

    render();
  }

  /* 2. CAZA DEL TESORO VISUAL */
  function mountTreasure(container, cfg) {
    const items = cfg.items || [
      { id: 't1', icon: '⭐', label: 'Estrella dorada', x: 160, y: 26 },
      { id: 't2', icon: '🔔', label: 'Campanita', x: 112, y: 92 },
      { id: 't3', icon: '🎁', label: 'Regalito oculto', x: 248, y: 158 },
      { id: 't4', icon: '❤️', label: 'Corazón secreto', x: 184, y: 118 },
      { id: 't5', icon: '🍬', label: 'Bastón dulce', x: 64, y: 154 }
    ];
    const found = new Set();

    container.innerHTML = `
      ${createHeader(cfg.title || 'Caza del tesoro navideña', cfg.subtitle || 'Encuentra y toca los objetos escondidos en la escena:')}
      <div class="game-hud">
        <span id="treasureCount">Encontrados: 0 / ${items.length}</span>
        <span id="treasureHint">Toca cada tesoro ✨</span>
      </div>
      <div class="treasure-stage">
        <svg viewBox="0 0 320 190" style="width:100%;height:auto;display:block;">
          <defs>
            <linearGradient id="trSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0b1f29"/>
              <stop offset="100%" stop-color="#0b2818"/>
            </linearGradient>
          </defs>
          <rect width="320" height="190" fill="url(#trSky)"/>
          <circle cx="275" cy="34" r="16" fill="#f7e6b2" opacity="0.85"/>
          <path d="M0,152 Q160,136 320,154 L320,190 L0,190 Z" fill="#dbe9f4" opacity="0.9"/>
          <!-- Árbol de Navidad central -->
          <polygon points="160,26 112,86 208,86" fill="#17522c"/>
          <polygon points="160,54 96,120 224,120" fill="#134525"/>
          <polygon points="160,86 80,156 240,156" fill="#0e351c"/>
          <rect x="148" y="152" width="24" height="22" rx="3" fill="#59351e"/>
          <!-- Pino pequeño y muñeco decorativo -->
          <polygon points="56,92 26,154 86,154" fill="#123d22"/>
          <circle cx="262" cy="140" r="14" fill="#eef5fc"/>
          <circle cx="262" cy="119" r="10" fill="#eef5fc"/>
          <g id="treasureItemsLayer"></g>
        </svg>
      </div>
      <div id="treasureChecklist" style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-top:8px;"></div>
      <div id="treasureMsg"></div>
    `;

    const layer = container.querySelector('#treasureItemsLayer');
    const countEl = container.querySelector('#treasureCount');
    const hintEl = container.querySelector('#treasureHint');
    const checklistEl = container.querySelector('#treasureChecklist');
    const msgEl = container.querySelector('#treasureMsg');

    function renderChecklist() {
      checklistEl.innerHTML = items.map((it) => {
        const ok = found.has(it.id);
        return `<span class="game-mini-btn ${ok ? 'is-active' : ''}" style="cursor:default;">${ok ? '✓ ' : ''}${esc(it.icon)} ${esc(it.label)}</span>`;
      }).join('');
    }

    items.forEach((it) => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'treasure-item-btn');
      g.setAttribute('transform', `translate(${it.x}, ${it.y})`);
      g.setAttribute('role', 'button');
      g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', it.label);

      const hit = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      hit.setAttribute('r', '18');
      hit.setAttribute('fill', 'transparent');

      const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      txt.setAttribute('text-anchor', 'middle');
      txt.setAttribute('dominant-baseline', 'central');
      txt.setAttribute('font-size', '18');
      txt.textContent = it.icon;

      g.appendChild(hit);
      g.appendChild(txt);

      const collect = () => {
        if (found.has(it.id)) return;
        found.add(it.id);
        g.classList.add('is-found');
        countEl.textContent = `Encontrados: ${found.size} / ${items.length}`;
        hintEl.textContent = `¡Encontraste: ${it.label}!`;
        renderChecklist();
        if (found.size === items.length) {
          msgEl.innerHTML = `<div class="feedback-note">🌟 ${esc(cfg.winMessage || '¡Encontraste todos los tesoros junto al árbol! ♡')}</div>`;
        }
      };

      g.addEventListener('click', collect);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          collect();
        }
      });
      layer.appendChild(g);
    });

    renderChecklist();
  }

  /* 3. MEMORIA DE PAREJAS */
  function mountMemory(container, cfg, onCleanup) {
    const icons = cfg.pairs || ['🎄', '⭐', '🎁', '☃️', '🧸', '❤️'];
    let deck = [];
    let first = null;
    let lock = false;
    let matched = 0;
    let attempts = 0;
    let timerId = null;

    onCleanup(() => {
      if (timerId) clearTimeout(timerId);
    });

    container.innerHTML = `
      ${createHeader(cfg.title || 'Memoria de parejas', cfg.subtitle || 'Encuentra las 6 parejas navideñas:')}
      <div class="game-hud">
        <span id="memStats">Parejas: 0 / ${icons.length} · Intentos: 0</span>
        <button type="button" class="game-mini-btn" id="memResetBtn">↻ Reiniciar</button>
      </div>
      <div class="memory-grid" id="memGameGrid"></div>
      <div id="memGameMsg"></div>
    `;

    const gridEl = container.querySelector('#memGameGrid');
    const statsEl = container.querySelector('#memStats');
    const msgEl = container.querySelector('#memGameMsg');

    function start() {
      if (timerId) clearTimeout(timerId);
      deck = shuffleCopy([...icons, ...icons]);
      first = null;
      lock = false;
      matched = 0;
      attempts = 0;
      msgEl.innerHTML = '';
      statsEl.textContent = `Parejas: 0 / ${icons.length} · Intentos: 0`;
      gridEl.innerHTML = '';

      deck.forEach((symbol, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'memory-card';
        card.textContent = '❄';
        card.setAttribute('aria-label', `Carta ${idx + 1}`);
        card.addEventListener('click', () => {
          if (lock || card.classList.contains('is-flipped') || card.classList.contains('is-matched')) return;
          card.classList.add('is-flipped');
          card.textContent = symbol;

          if (!first) {
            first = { card, symbol };
            return;
          }

          attempts += 1;
          if (first.symbol === symbol) {
            first.card.classList.add('is-matched');
            card.classList.add('is-matched');
            first = null;
            matched += 1;
            statsEl.textContent = `Parejas: ${matched} / ${icons.length} · Intentos: ${attempts}`;
            if (matched === icons.length) {
              msgEl.innerHTML = `<div class="feedback-note">💖 ${esc(cfg.winMessage || '¡Memoria perfecta! Cada pareja brilla igual que nosotros ♡')}</div>`;
            }
          } else {
            lock = true;
            const prev = first.card;
            first = null;
            statsEl.textContent = `Parejas: ${matched} / ${icons.length} · Intentos: ${attempts}`;
            timerId = setTimeout(() => {
              prev.classList.remove('is-flipped');
              card.classList.remove('is-flipped');
              prev.textContent = '❄';
              card.textContent = '❄';
              lock = false;
            }, 620);
          }
        });
        gridEl.appendChild(card);
      });
    }

    container.querySelector('#memResetBtn').addEventListener('click', start);
    start();
  }

  /* 4. TRIVIA NAVIDEÑA */
  function mountTrivia(container, cfg) {
    const questions = cfg.questions || [
      { q: '¿Qué colocamos en la punta del árbol para iluminar diciembre?', options: ['Una estrella', 'Un calcetín', 'Una taza'], answerIndex: 0 },
      { q: '¿Qué bebida tibia acompaña mejor una noche fría de Navidad?', options: ['Chocolate caliente', 'Agua con hielo', 'Jugo de limón'], answerIndex: 0 }
    ];
    let idx = 0;
    let score = 0;

    container.innerHTML = `
      ${createHeader(cfg.title || 'Trivia navideña', cfg.subtitle || 'Responde las preguntas y suma puntos ♡')}
      <div class="game-hud">
        <span id="triviaProgress">Pregunta 1 / ${questions.length}</span>
        <span id="triviaScore">Puntos: 0</span>
      </div>
      <div id="triviaStage"></div>
    `;

    const progEl = container.querySelector('#triviaProgress');
    const scoreEl = container.querySelector('#triviaScore');
    const stageEl = container.querySelector('#triviaStage');

    function renderQuestion() {
      if (idx >= questions.length) {
        progEl.textContent = 'Completado';
        stageEl.innerHTML = `
          <div class="feedback-note">
            🎄 Obtuviste <strong>${score} de ${questions.length}</strong> aciertos.<br>
            ${esc(cfg.winMessage || '¡Eres lo mejor de esta Navidad, Arii! ♡')}
          </div>
          <button type="button" class="game-mini-btn" id="triviaReplayBtn" style="margin-top:10px;">↻ Jugar otra vez</button>
        `;
        stageEl.querySelector('#triviaReplayBtn').addEventListener('click', () => {
          idx = 0;
          score = 0;
          scoreEl.textContent = 'Puntos: 0';
          renderQuestion();
        });
        return;
      }

      const current = questions[idx];
      progEl.textContent = `Pregunta ${idx + 1} / ${questions.length}`;
      stageEl.innerHTML = `
        <p style="font-weight:700;font-size:1.02rem;color:#ffeab8;margin:8px 0;">${esc(current.q)}</p>
        <div class="trivia-options">
          ${current.options.map((opt, i) => `<button type="button" class="trivia-opt-btn" data-i="${i}">${esc(opt)}</button>`).join('')}
        </div>
        <div id="triviaFeedback"></div>
      `;

      let answered = false;
      const btns = stageEl.querySelectorAll('.trivia-opt-btn');
      const fbEl = stageEl.querySelector('#triviaFeedback');
      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const chosen = Number(btn.dataset.i);
          if (chosen === current.answerIndex) {
            btn.classList.add('is-correct');
            score += 1;
            scoreEl.textContent = `Puntos: ${score}`;
            fbEl.innerHTML = `<div class="feedback-note">✓ ¡Exacto! ✨</div>`;
          } else {
            btn.classList.add('is-wrong');
            if (btns[current.answerIndex]) btns[current.answerIndex].classList.add('is-correct');
            fbEl.innerHTML = `<div class="feedback-note">Casi ♡ La respuesta era: ${esc(current.options[current.answerIndex])}</div>`;
          }
          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'game-mini-btn';
          nextBtn.style.marginTop = '10px';
          nextBtn.textContent = idx + 1 < questions.length ? 'Siguiente →' : 'Ver resultado ✨';
          nextBtn.addEventListener('click', () => {
            idx += 1;
            renderQuestion();
          });
          fbEl.appendChild(nextBtn);
        });
      });
    }

    renderQuestion();
  }

  /* 5. DIBUJO CON PINCEL DE NIEVE */
  function mountSnowDraw(container, cfg) {
    let brushMode = 'snow';
    let drawing = false;

    container.innerHTML = `
      ${createHeader(cfg.title || 'Pincel de nieve mágica', cfg.subtitle || cfg.prompt || 'Dibuja un corazón, un árbol o tu deseo con nieve y destellos:')}
      <canvas class="snow-draw-canvas" id="snowDrawCanvas" width="420" height="210"></canvas>
      <div class="snow-brush-bar">
        <button type="button" class="game-mini-btn is-active" data-brush="snow">❄️ Nieve</button>
        <button type="button" class="game-mini-btn" data-brush="gold">✨ Dorado</button>
        <button type="button" class="game-mini-btn" data-brush="heart">❤️ Amor</button>
        <button type="button" class="game-mini-btn" id="snowClearBtn">🧹 Limpiar</button>
        <button type="button" class="game-mini-btn" id="snowDoneBtn">✓ Listo ♡</button>
      </div>
      <div id="snowDrawMsg"></div>
    `;

    const canvas = container.querySelector('#snowDrawCanvas');
    const ctx = canvas.getContext('2d');
    const msgEl = container.querySelector('#snowDrawMsg');

    function drawBackdrop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, '#0a1c26');
      grad.addColorStop(1, '#081b12');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(255, 232, 160, 0.35)';
      ctx.font = '600 13px Quicksand, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨ Desliza aquí para dibujar con nieve ✨', canvas.width / 2, 24);
    }

    drawBackdrop();

    function paintAt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * canvas.width;
      const y = ((clientY - rect.top) / rect.height) * canvas.height;

      for (let i = 0; i < 4; i += 1) {
        const ox = x + (Math.random() - 0.5) * 14;
        const oy = y + (Math.random() - 0.5) * 14;
        const r = 1.6 + Math.random() * 3.6;
        ctx.beginPath();
        ctx.arc(ox, oy, r, 0, Math.PI * 2);
        if (brushMode === 'gold') {
          ctx.fillStyle = `rgba(255, 224, 120, ${0.55 + Math.random() * 0.45})`;
        } else if (brushMode === 'heart') {
          ctx.fillStyle = `rgba(255, 105, 130, ${0.55 + Math.random() * 0.45})`;
        } else {
          ctx.fillStyle = `rgba(244, 249, 255, ${0.55 + Math.random() * 0.45})`;
        }
        ctx.fill();
      }
      if (brushMode === 'heart' && Math.random() > 0.65) {
        ctx.font = '14px sans-serif';
        ctx.fillStyle = '#ff7eb6';
        ctx.fillText('♡', x, y);
      } else if (brushMode === 'gold' && Math.random() > 0.65) {
        ctx.font = '13px sans-serif';
        ctx.fillStyle = '#ffe99c';
        ctx.fillText('✦', x, y);
      }
    }

    canvas.addEventListener('pointerdown', (e) => {
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      paintAt(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (drawing) paintAt(e.clientX, e.clientY);
    });
    canvas.addEventListener('pointerup', () => { drawing = false; });
    canvas.addEventListener('pointercancel', () => { drawing = false; });

    container.querySelectorAll('[data-brush]').forEach((btn) => {
      btn.addEventListener('click', () => {
        brushMode = btn.dataset.brush;
        container.querySelectorAll('[data-brush]').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
      });
    });

    container.querySelector('#snowClearBtn').addEventListener('click', () => {
      drawBackdrop();
      msgEl.innerHTML = '';
    });

    container.querySelector('#snowDoneBtn').addEventListener('click', () => {
      msgEl.innerHTML = `<div class="feedback-note">🎨 ${esc(cfg.winMessage || '¡Qué hermoso dibujo navideño, Arii! ♡')}</div>`;
    });
  }

  /* 6. LABERINTO DE LUCES */
  function mountMaze(container, cfg, onCleanup) {
    const map = cfg.map || [
      [0, 1, 0, 0, 0, 1, 0],
      [0, 1, 0, 1, 0, 1, 0],
      [0, 0, 0, 1, 0, 0, 0],
      [1, 1, 0, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 1, 0]
    ];
    const rows = map.length;
    const cols = map[0].length;
    let pos = { r: 0, c: 0 };
    const goal = { r: rows - 1, c: cols - 1 };
    let steps = 0;
    let won = false;

    container.innerHTML = `
      ${createHeader(cfg.title || 'Laberinto hacia la estrella', cfg.subtitle || 'Guía el corazón ❤️ hasta la estrella ⭐ (usa flechas, WASD o los botones):')}
      <div class="game-hud">
        <span id="mazeSteps">Pasos: 0</span>
        <button type="button" class="game-mini-btn" id="mazeResetBtn">↻ Reiniciar</button>
      </div>
      <div class="maze-grid" id="mazeGrid"></div>
      <div class="maze-dpad">
        <span></span>
        <button type="button" class="maze-dpad-btn" data-dir="-1,0" aria-label="Arriba">⬆️</button>
        <span></span>
        <button type="button" class="maze-dpad-btn" data-dir="0,-1" aria-label="Izquierda">⬅️</button>
        <button type="button" class="maze-dpad-btn" data-dir="1,0" aria-label="Abajo">⬇️</button>
        <button type="button" class="maze-dpad-btn" data-dir="0,1" aria-label="Derecha">➡️</button>
      </div>
      <div id="mazeMsg"></div>
    `;

    const gridEl = container.querySelector('#mazeGrid');
    const stepsEl = container.querySelector('#mazeSteps');
    const msgEl = container.querySelector('#mazeMsg');

    function render() {
      stepsEl.textContent = `Pasos: ${steps}`;
      gridEl.innerHTML = '';
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const cell = document.createElement('div');
          cell.className = 'maze-cell';
          if (map[r][c] === 1) {
            cell.classList.add('is-wall');
            cell.textContent = '🌲';
          } else if (r === pos.r && c === pos.c) {
            cell.classList.add('is-player');
            cell.textContent = won ? '🌟' : '❤️';
          } else if (r === goal.r && c === goal.c) {
            cell.classList.add('is-goal');
            cell.textContent = '⭐';
          } else {
            cell.textContent = '·';
          }
          gridEl.appendChild(cell);
        }
      }
    }

    function move(dr, dc) {
      if (won) return;
      const nr = pos.r + dr;
      const nc = pos.c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || map[nr][nc] === 1) return;
      pos = { r: nr, c: nc };
      steps += 1;
      if (nr === goal.r && nc === goal.c) {
        won = true;
        msgEl.innerHTML = `<div class="feedback-note">⭐ ${esc(cfg.winMessage || '¡Llegaste a la estrella de Navidad! ♡')}</div>`;
      }
      render();
    }

    container.querySelectorAll('.maze-dpad-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [dr, dc] = btn.dataset.dir.split(',').map(Number);
        move(dr, dc);
      });
    });

    container.querySelector('#mazeResetBtn').addEventListener('click', () => {
      pos = { r: 0, c: 0 };
      steps = 0;
      won = false;
      msgEl.innerHTML = '';
      render();
    });

    const keyHandler = (e) => {
      if (container.hidden) return;
      const key = e.key.toLowerCase();
      if (key === 'arrowup' || key === 'w') { e.preventDefault(); move(-1, 0); }
      else if (key === 'arrowdown' || key === 's') { e.preventDefault(); move(1, 0); }
      else if (key === 'arrowleft' || key === 'a') { e.preventDefault(); move(0, -1); }
      else if (key === 'arrowright' || key === 'd') { e.preventDefault(); move(0, 1); }
    };
    window.addEventListener('keydown', keyHandler);
    onCleanup(() => window.removeEventListener('keydown', keyHandler));

    render();
  }

  /* 7. AGITA EL ÁRBOL DE NAVIDAD */
  function mountTreeShake(container, cfg, onCleanup) {
    const target = cfg.targetShakes || 6;
    let shakes = 0;
    let shakeTimer = null;

    onCleanup(() => {
      if (shakeTimer) clearTimeout(shakeTimer);
    });

    container.innerHTML = `
      ${createHeader(cfg.title || 'Agita el árbol de Navidad', cfg.subtitle || `Toca el árbol ${target} veces para hacer caer sus destellos y revelar el mensaje:`)}
      <div class="game-hud">
        <span id="shakeCount">Sacudidas: 0 / ${target}</span>
        <span>¡Toca el árbol! 🎄</span>
      </div>
      <div class="shake-tree-box" id="shakeTreeBox" role="button" tabindex="0" aria-label="Agitar árbol de Navidad">
        <svg class="shake-tree-svg" id="shakeTreeSvg" viewBox="0 0 180 210">
          <polygon points="90,22 36,92 144,92" fill="#17522c"/>
          <polygon points="90,56 22,136 158,136" fill="#134525"/>
          <polygon points="90,94 10,176 170,176" fill="#0d331b"/>
          <rect x="76" y="174" width="28" height="24" rx="4" fill="#59351e"/>
          <polygon id="miniTreeStar" points="90,4 94,14 105,14 96,20 99,31 90,25 81,31 84,20 75,14 86,14" fill="#ffd970"/>
          <circle cx="75" cy="76" r="5" fill="#e63946"/>
          <circle cx="110" cy="112" r="5.5" fill="#ffd166"/>
          <circle cx="60" cy="148" r="5.5" fill="#5ce1e6"/>
          <circle cx="122" cy="152" r="5" fill="#ff7eb6"/>
        </svg>
        <div id="shakeSparks" style="min-height:24px;font-size:1.1rem;margin-top:4px;"></div>
      </div>
      <div id="shakeMsg"></div>
    `;

    const box = container.querySelector('#shakeTreeBox');
    const svg = container.querySelector('#shakeTreeSvg');
    const countEl = container.querySelector('#shakeCount');
    const sparksEl = container.querySelector('#shakeSparks');
    const msgEl = container.querySelector('#shakeMsg');

    function doShake() {
      svg.classList.add('is-shaking');
      if (shakeTimer) clearTimeout(shakeTimer);
      shakeTimer = setTimeout(() => svg.classList.remove('is-shaking'), 160);

      if (shakes >= target) return;
      shakes += 1;
      countEl.textContent = `Sacudidas: ${shakes} / ${target}`;
      const sparks = ['✨', '❄️', '🌟', '❤️', '🔔', '🎁'];
      sparksEl.textContent += sparks[(shakes - 1) % sparks.length] + ' ';

      if (shakes >= target) {
        msgEl.innerHTML = `<div class="feedback-note">🎄 ${esc(cfg.winMessage || '¡El árbol iluminó un deseo secreto: te quiero muchísimo, Arii! ♡')}</div>`;
      }
    }

    box.addEventListener('click', doShake);
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        doShake();
      }
    });
  }

  /* 8. COMPLETA LA FRASE (EL GRINCH / NAVIDAD) */
  function mountQuoteFill(container, cfg) {
    const parts = cfg.parts || ['"Quizás la Navidad," pensó ', null, ', "no viene de una ', null, ', sino del ', null, '."'];
    const answers = cfg.answers || ['el Grinch', 'tienda', 'corazón'];
    const extras = cfg.distractors || ['carbón', 'calendario'];
    const bankWords = shuffleCopy([...answers, ...extras]);
    const filled = new Array(answers.length).fill(null);

    container.innerHTML = `
      ${createHeader(cfg.title || 'Completa la frase navideña', cfg.subtitle || 'Toca las palabras en orden para llenar los espacios (toca un espacio para quitarlo):')}
      <div class="quote-sentence" id="quoteSentence"></div>
      <div class="quote-word-bank" id="quoteBank"></div>
      <div id="quoteMsg"></div>
    `;

    const sentenceEl = container.querySelector('#quoteSentence');
    const bankEl = container.querySelector('#quoteBank');
    const msgEl = container.querySelector('#quoteMsg');

    function render() {
      let blankIdx = 0;
      sentenceEl.innerHTML = '';
      parts.forEach((part) => {
        if (part !== null) {
          sentenceEl.appendChild(document.createTextNode(part));
        } else {
          const i = blankIdx;
          blankIdx += 1;
          const slot = document.createElement('button');
          slot.type = 'button';
          slot.className = 'quote-blank';
          slot.textContent = filled[i] ? filled[i] : '_____';
          slot.addEventListener('click', () => {
            if (!filled[i]) return;
            filled[i] = null;
            msgEl.innerHTML = '';
            render();
          });
          sentenceEl.appendChild(slot);
        }
      });

      const usedCounts = {};
      filled.forEach((w) => {
        if (w) usedCounts[w] = (usedCounts[w] || 0) + 1;
      });
      const seenCounts = {};

      bankEl.innerHTML = '';
      bankWords.forEach((word) => {
        seenCounts[word] = (seenCounts[word] || 0) + 1;
        const isUsed = (usedCounts[word] || 0) >= seenCounts[word];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'game-mini-btn';
        btn.textContent = word;
        btn.disabled = isUsed;
        if (isUsed) btn.style.opacity = '0.35';
        btn.addEventListener('click', () => {
          const nextEmpty = filled.indexOf(null);
          if (nextEmpty === -1) return;
          filled[nextEmpty] = word;
          render();
        });
        bankEl.appendChild(btn);
      });

      if (filled.every((w) => w !== null)) {
        const correct = filled.every((w, idx) => w === answers[idx]);
        if (correct) {
          msgEl.innerHTML = `<div class="feedback-note">💚 ${esc(cfg.winMessage || '¡Frase completada a la perfección! ♡')}</div>`;
        } else {
          msgEl.innerHTML = `<div class="feedback-note">Mmm casi ♡ Toca una palabra en la frase para cambiarla de lugar.</div>`;
        }
      }
    }

    render();
  }

  const RUNNERS = {
    puzzle: mountPuzzle,
    treasure: mountTreasure,
    memory: mountMemory,
    trivia: mountTrivia,
    'snow-draw': mountSnowDraw,
    maze: mountMaze,
    'tree-shake': mountTreeShake,
    'quote-fill': mountQuoteFill
  };

  window.ADVENT_GAMES = {
    mount(container, day, gameCfg, onCleanup) {
      if (!container || !gameCfg || !RUNNERS[gameCfg.type]) return;
      const cleanupList = [];
      const registerCleanup = (fn) => {
        if (typeof fn === 'function') cleanupList.push(fn);
      };
      RUNNERS[gameCfg.type](container, gameCfg, registerCleanup, day);
      if (typeof onCleanup === 'function') {
        onCleanup(() => {
          cleanupList.forEach((fn) => fn());
        });
      }
    }
  };
})();
