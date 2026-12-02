(() => {
  const terminal = document.getElementById('portfolio-terminal');
  if (!terminal) return;

  const prompt = 'ramtin@portfolio:~$';
  const log = terminal.querySelector('.terminal-log');
  const form = terminal.querySelector('.terminal-form');
  const input = form.querySelector('input');
  const demo = terminal.querySelector('.terminal-demo');
  const typing = terminal.querySelector('.terminal-typing');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const responses = new Map([
    ['whoami', 'ramtin'],
    ['pwd', '/home/ramtin'],
    ['cat about.txt', 'I’m an AI/ML architect and research scientist with over 10 years of experience in Denmark across academic research and industry.\n\nI design, integrate, and operate AI models within larger software and cloud systems.\n\nI’m open to board, scientific committee, and technical advisory roles.'],
    ['cat .assumptions', '“It works” is the start of the investigation.'],
    ['kubectl get pods', 'baseline           1/1  Running\ncuriosity          1/1  Running\nabsolute-certainty 0/1  Pending'],
    ['git status', 'On branch main\nYour branch is ahead of origin/main by 3 questions.\nWorking tree clean.'],
    ['pytest', '11 passed, 1 xfailed\nXFAIL test_meaning_of_life: acceptance criteria still under discussion.'],
    ['pip list', 'numpy          installed\npandas         installed\nscikit-learn   installed\ncertainty      no compatible version found'],
    ['jupyter lab', 'Notebook opened. Cell [1] runs. Cell [37] knows why.'],
    ['uptime', '10+ years in Denmark. Curiosity still running.'],
    ['man ramtin', 'SYNOPSIS\nAsk a question. Check the baseline. Ask a better question.'],
    ['find . -name meaning', './work_in_progress/meaning'],
    ['sudo', 'Permission denied. Confidence is not a credential.'],
    ['help', 'Explore: whoami · pwd · ls · cat about.txt · cat signature.txt\nEngineering: nvidia-smi · kubectl get pods · git status · pytest · pip list · jupyter lab\nShell: ls -a · uptime · man ramtin · sudo · clear\nGame: dino']
  ]);
  const gpuReport = [
    "+-------------------------------------------------------------------------+",
    "| NVIDIA-SMI 535.104.05   Driver Version: 535.104.05   CUDA Version: 12.2 |",
    "+-------------------------+-----------------------+-----------------------+",
    "| GPU Name       Persist-M| Bus-Id          Disp.A| Volatile Uncorr. ECC  |",
    "| Temp Perf Pwr:Usage/Cap | Memory-Usage          | GPU-Util  Compute M.  |",
    "+=========================+=======================+=======================+",
    "| 0  NVIDIA H100 80GB  On | 00000000:01:00.0 Off  | 0                     |",
    "| 31C  P8     62W / 700W  | 42MiB / 81920MiB      | 1%        Default     |",
    "+-------------------------+-----------------------+-----------------------+",
    "",
    "+-------------------------------------------------------------------------+",
    "| Processes:                                                              |",
    "| GPU | PID    | Type  | Process name                      | GPU Memory   |",
    "+=========================================================================+",
    "| 0   | 42     | C     | blinking-cursor                   | 42MiB        |",
    "+-------------------------------------------------------------------------+"
  ].join('\n');
  let demoTimer;
  let demoFinished = false;

  function createDinoGame() {
    const game = document.createElement('div');
    game.className = 'terminal-dino';
    game.dataset.state = 'ready';

    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 144;
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      game.textContent = 'This browser could not draw the dinosaur game.';
      return game;
    }

    const controls = document.createElement('div');
    controls.className = 'terminal-dino-controls';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Start run';
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    status.textContent = 'Space or tap to jump.';
    controls.append(button, status);
    game.append(canvas, controls);

    const ground = 113;
    const sprite = [
      '..........tttt...',
      '.........ttttttt.',
      '........tseettttt',
      '........ttepttttt',
      '........ttctd....',
      '........ttt......',
      't.......ttttttt..',
      'tt.....ttttt.....',
      '.tt...tstttttt...',
      '..tt.ttsttt..t...',
      '...tttsttttt.....',
      '.....ttttttt.....',
      '......ttttt......'
    ];
    const sky = '#111d21';
    const groundInk = '#3e5e60';
    const ink = '#8edbc3';
    const palette = { t: ink, s: '#559d8e', e: '#fff4df', p: sky, c: '#f1a4ad', d: '#d9f3e7' };
    const obstaclePalette = {'y': '#ffd97b', 'o': '#ef925c', 'e': '#fff4df', 'k': '#182026', 'b': '#ab744c', 'r': '#ed9cad', 'p': '#a99be7', 'w': '#c4d2da', 'm': '#8ee4c8', 'q': '#9aa5a6', 'g': '#64767d', 'n': '#805c54', 'v': '#a95778'};
    const obstacleTypes = [
      {
        name: 'a rubber duck',
        pixels: [
          '....yyy....',
          '...ykyyy...',
          '.ooyyyyy...',
          '...yyyy...y',
          '....yyyy.yy',
          '...yyyyyyyy',
          '...yyoyyyy.',
          '....yyyyy..'
        ]
      },
      {
        name: 'a banana peel',
        pixels: [
          '.....b.....',
          '.....y.....',
          '....yyy.y..',
          '..byyeyyy..',
          '.yyeyee.yb.',
          'byy..yy..yy'
        ]
      },
      {
        name: 'a coffee mug on wheels',
        pixels: [
          '..bbbbbb...',
          '..rrrrrrpp.',
          '..reeerr.pr',
          '..rrrrrrpp.',
          '..rrrrrr...',
          '...rrrr....',
          '..pppppp...',
          '...w..w....'
        ]
      },
      {
        name: 'a tiny UFO',
        pixels: [
          '.....mm.....',
          '....mekm....',
          '...mmmmmm...',
          '..pppppppp..',
          '.prpypyrprp.',
          'pppppppppppp',
          '..pppppppp..',
          '....w..w....'
        ]
      },
      {
        name: 'a mole',
        motion: 'peek',
        pixels: [
          '.....gggg....',
          '....ggggggg..',
          '...ggggggggg.',
          '.qggkggggggg.',
          'rrqggggggggg.',
          '..qqggggggg..',
          '.e.eeggg.e.e.',
          '.bnnbbbbnnb..',
          'bbbbbbbbbbbbb'
        ]
      },
      {
        name: 'a wiggly worm',
        pixels: [
          '.......rrr..',
          '......rrkrr.',
          '.rr..rrvrrrr',
          'rrvrrrvrrrrr',
          '.rrrrrrrrrr.'
        ],
        alternate: [
          '.......rrr..',
          '..rr..rrkrr.',
          '.rrvr.rvr.rr',
          'rrvrrrvrrrrr',
          '.rrrrrrrrrr.'
        ]
      }
    ].map(obstacle => ({ ...obstacle, width: obstacle.pixels[0].length * 3, height: obstacle.pixels.length * 3 }));
    let elapsed = 0;
    let distance = 0;
    let jumpHeight = 0;
    let velocity = 0;
    let distanceUntilSpawn = 160;
    let order = [];
    let lastObstacle = null;
    let previousFrame = null;
    let obstacles = [];

    function takeObstacleType() {
      if (!order.length) {
        order = [...obstacleTypes];
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
        if (order.at(-1) === lastObstacle) {
          [order[0], order[order.length - 1]] = [order.at(-1), order[0]];
        }
      }
      lastObstacle = order.pop();
      return lastObstacle;
    }

    function paintSprite(pixels, colors, x, y, baseline = canvas.height) {
      for (const [row, line] of pixels.entries()) {
        for (const [col, pixel] of [...line].entries()) {
          const top = Math.round(y + row * 3);
          if (!colors[pixel] || top >= baseline) continue;
          ctx.fillStyle = colors[pixel];
          ctx.fillRect(Math.round(x + col * 3), top, 3, Math.min(3, baseline - top));
        }
      }
    }

    function paint() {
      const px = Math.min(115, 24 + elapsed * 108);
      const feetY = ground - 6 - jumpHeight;
      const py = feetY - sprite.length * 3;
      const stride = game.dataset.state === 'running' && jumpHeight === 0 && Math.floor(elapsed * 9) % 2;
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = groundInk;
      ctx.fillRect(0, ground, canvas.width, 1);
      const groundOffset = Math.floor(distance) % 53;
      for (let x = -groundOffset; x < canvas.width; x += 53) {
        ctx.fillRect(x + 7, ground + 5, 3, 1);
        ctx.fillRect(x + 19, ground + 9, 1, 1);
      }

      paintSprite(sprite, palette, px, py);
      ctx.fillStyle = ink;
      const rearFoot = stride ? 18 : 21;
      const frontFoot = stride ? 30 : 27;
      ctx.fillRect(Math.round(px + rearFoot), Math.round(feetY - 2), 3, stride ? 6 : 8);
      ctx.fillRect(Math.round(px + rearFoot), Math.round(feetY + (stride ? 2 : 4)), 6, 2);
      ctx.fillRect(Math.round(px + frontFoot), Math.round(feetY - 2), 3, stride ? 8 : 6);
      ctx.fillRect(Math.round(px + frontFoot), Math.round(feetY + (stride ? 4 : 2)), 6, 2);

      for (const obstacle of obstacles) {
        const curled = Math.floor((elapsed + obstacle.phase) * 5) % 2;
        const pixels = obstacle.alternate && curled ? obstacle.alternate : obstacle.pixels;
        paintSprite(pixels, obstaclePalette, obstacle.x, ground - obstacle.height + obstacle.dip, ground);
      }

      ctx.fillStyle = '#e5f4ed';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(String(Math.floor(distance / 20)).padStart(5, '0'), canvas.width - 14, 21);
    }

    function tick(now) {
      if (!game.isConnected || game.dataset.state !== 'running') return;
      const dt = previousFrame === null ? 0 : Math.min((now - previousFrame) / 1000, .035);
      previousFrame = now;
      elapsed += dt;
      const speed = 178 + Math.min(elapsed * 5, 125);
      const advance = speed * dt;
      distance += advance;
      if (jumpHeight > 0 || velocity > 0) {
        jumpHeight = Math.max(0, jumpHeight + velocity * dt);
        velocity = jumpHeight > 0 ? velocity - 1120 * dt : 0;
      }

      distanceUntilSpawn -= advance;
      if (distanceUntilSpawn <= 0) {
        obstacles.push({ ...takeObstacleType(), x: canvas.width, phase: Math.random() * 2, dip: 0 });
        distanceUntilSpawn += Math.max(184, speed * .84) + Math.random() * 145;
      }
      for (const obstacle of obstacles) {
        obstacle.x -= advance;
        if (obstacle.motion === 'peek') {
          obstacle.dip = Math.round(3 + 3 * Math.sin(elapsed * 7 + obstacle.phase));
        }
      }
      obstacles = obstacles.filter(obstacle => obstacle.x + obstacle.width > 0);

      const px = Math.min(115, 24 + elapsed * 108);
      const hit = obstacles.find(obstacle => px + 42 > obstacle.x + 2 && px + 13 < obstacle.x + obstacle.width - 2 && jumpHeight + 4 < obstacle.height - obstacle.dip);
      if (hit) {
        game.dataset.state = 'over';
        button.textContent = 'Run again';
        status.textContent = 'Hit ' + hit.name + '. Score ' + Math.floor(distance / 20) + '.';
      }
      paint();
      if (!hit) window.requestAnimationFrame(tick);
    }

    function play() {
      if (game.dataset.state === 'running') {
        if (jumpHeight === 0 && velocity === 0) velocity = 355;
        return;
      }

      elapsed = 0;
      distance = 0;
      jumpHeight = 0;
      velocity = 0;
      distanceUntilSpawn = 160;
      order = [];
      lastObstacle = null;
      previousFrame = null;
      obstacles = [];
      game.dataset.state = 'running';
      button.textContent = 'Jump';
      status.textContent = 'Space or tap to jump.';
      paint();
      window.requestAnimationFrame(tick);
    }

    button.addEventListener('click', play);
    canvas.addEventListener('click', () => {
      button.focus({ preventScroll: true });
      play();
    });
    paint();
    return game;
  }


  function run(command) {
    if (command === 'clear') {
      log.replaceChildren();
      return;
    }

    if (command === 'dino') log.querySelector('.terminal-dino')?.closest('.terminal-command')?.remove();

    const commandLine = document.createElement('div');
    const promptLabel = document.createElement('span');
    promptLabel.className = 'terminal-prompt';
    promptLabel.setAttribute('aria-hidden', 'true');
    promptLabel.textContent = prompt + ' ';
    commandLine.append(promptLabel, command);

    const result = document.createElement('div');
    result.className = 'terminal-result';
    if (['ls', 'ls -a', 'ls -la', 'ls -al'].includes(command)) {
      for (const [label, url] of [['work/', '/portfolio/'], ['publications/', '/publications/']]) {
        const link = document.createElement('a');
        link.href = url;
        link.textContent = label;
        result.append(link, '  ');
      }
      result.append('about.txt  signature.txt');
      if (command !== 'ls') result.append('  .assumptions');
    } else if (command === 'dino') {
      result.append(createDinoGame());
    } else if (command === 'nvidia-smi') {
      const report = document.createElement('pre');
      report.className = 'terminal-gpu-report';
      report.tabIndex = 0;
      report.setAttribute('aria-label', 'Simulated GPU status and processes');
      report.textContent = gpuReport;
      const note = document.createElement('div');
      note.className = 'terminal-gpu-note';
      note.textContent = 'Simulated telemetry. The cursor insisted on dedicated hardware.';
      result.append(report, note);
    } else if (command === 'cat signature.txt') {
      const persian = document.createElement('bdi');
      persian.lang = 'fa';
      persian.dir = 'rtl';
      persian.textContent = 'رامتین';
      result.append('Ramtin · ', persian, '\nThe six letters of my first name are hidden in the portfolio illustrations.');
    } else {
      result.textContent = responses.get(command) ?? 'Command not found. Type help for available commands.';
    }

    const entry = document.createElement('div');
    entry.className = 'terminal-command';
    entry.append(commandLine, result);
    log.append(entry);
    log.scrollTop = log.scrollHeight;
  }

  function stopDemo() {
    demoFinished = true;
    window.clearTimeout(demoTimer);
    demo.hidden = true;
  }

  function showIntro() {
    if (demoFinished) return;
    if (reducedMotion.matches) {
      stopDemo();
      run('whoami');
      return;
    }

    const command = 'whoami';
    let index = 0;
    demo.hidden = false;
    function typeNext() {
      if (index === command.length || reducedMotion.matches) {
        stopDemo();
        run(command);
        return;
      }

      index += 1;
      typing.textContent = command.slice(0, index);
      demoTimer = window.setTimeout(typeNext, index === command.length ? 180 : 90);
    }
    demoTimer = window.setTimeout(typeNext, 240);
  }

  input.addEventListener('focus', stopDemo, { once: true });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const command = input.value.trim().replace(/\s+/g, ' ');
    if (!command) return;
    stopDemo();
    run(command);
    input.value = '';
    input.focus();
  });

  terminal.querySelector('.terminal-shortcuts').addEventListener('click', event => {
    const button = event.target.closest('button[data-command]');
    if (!button) return;
    stopDemo();
    run(button.dataset.command);
  });

  terminal.hidden = false;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      showIntro();
    });
    observer.observe(terminal);
  } else {
    showIntro();
  }
})();
