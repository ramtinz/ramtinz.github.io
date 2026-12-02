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
    const obstacleTypes = [
      { kind: 'review', label: 'REV 2', width: 40, height: 23, color: '#f4c884', joke: 'Reviewer 2 wants the jump repeated with a larger dinosaur.' },
      { kind: 'file', label: 'FINAL_v7', width: 50, height: 24, color: '#b9daa0', joke: 'The file was called FINAL_v7. That was its first lie.' },
      { kind: 'meeting', label: '5 MIN', width: 40, height: 24, color: '#efa4b3', joke: 'The five-minute meeting had breakout rooms.' },
      { kind: 'progress', label: '99%', width: 46, height: 20, color: '#b6c8fb', joke: 'The last 1% has its own roadmap.' }
    ];
    let elapsed = 0;
    let distance = 0;
    let jumpHeight = 0;
    let velocity = 0;
    let nextSpawn = .9;
    let obstacleIndex = 0;
    let previousFrame = null;
    let obstacles = [];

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

      for (const [row, line] of sprite.entries()) {
        for (const [col, pixel] of [...line].entries()) {
          if (!palette[pixel]) continue;
          ctx.fillStyle = palette[pixel];
          ctx.fillRect(Math.round(px + col * 3), Math.round(py + row * 3), 3, 3);
        }
      }
      ctx.fillStyle = ink;
      const rearFoot = stride ? 18 : 21;
      const frontFoot = stride ? 30 : 27;
      ctx.fillRect(Math.round(px + rearFoot), Math.round(feetY - 2), 3, stride ? 6 : 8);
      ctx.fillRect(Math.round(px + rearFoot), Math.round(feetY + (stride ? 2 : 4)), 6, 2);
      ctx.fillRect(Math.round(px + frontFoot), Math.round(feetY - 2), 3, stride ? 8 : 6);
      ctx.fillRect(Math.round(px + frontFoot), Math.round(feetY + (stride ? 4 : 2)), 6, 2);

      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      for (const obstacle of obstacles) {
        const x = Math.round(obstacle.x);
        const top = ground - obstacle.height;
        const width = obstacle.width;
        ctx.fillStyle = obstacle.color;
        ctx.fillRect(x + 2, top + 2, width - 4, obstacle.height - 2);
        ctx.fillRect(x, top + 5, width, obstacle.height - 5);
        ctx.fillStyle = sky;
        if (obstacle.kind === 'meeting') {
          ctx.fillRect(x + 8, top + 1, 3, 5);
          ctx.fillRect(x + width - 11, top + 1, 3, 5);
          ctx.fillRect(x + 3, top + 8, width - 6, 1);
        } else if (obstacle.kind === 'file') {
          ctx.fillRect(x + width - 9, top + 2, 8, 3);
          ctx.fillRect(x + width - 5, top + 5, 5, 2);
          ctx.fillText('.csv', x + width / 2, ground - 3);
        } else if (obstacle.kind === 'review') {
          ctx.fillRect(x + width / 2 - 6, top + 2, 12, 4);
        } else {
          ctx.fillRect(x + 5, ground - 6, width - 10, 3);
          ctx.fillStyle = obstacle.color;
          ctx.fillRect(x + width - 8, ground - 6, 3, 3);
          ctx.fillStyle = sky;
        }
        const labelY = obstacle.kind === 'file' || obstacle.kind === 'progress' ? 10 : 4;
        ctx.fillText(obstacle.label, x + width / 2, ground - labelY);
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
      const advance = (178 + Math.min(elapsed * 5, 125)) * dt;
      distance += advance;
      if (jumpHeight > 0 || velocity > 0) {
        jumpHeight = Math.max(0, jumpHeight + velocity * dt);
        velocity = jumpHeight > 0 ? velocity - 1120 * dt : 0;
      }

      if (elapsed >= nextSpawn) {
        obstacles.push({ ...obstacleTypes[obstacleIndex], x: canvas.width });
        obstacleIndex = (obstacleIndex + 1) % obstacleTypes.length;
        nextSpawn = elapsed + 1.15 + Math.random() * .55;
      }
      for (const obstacle of obstacles) obstacle.x -= advance;
      obstacles = obstacles.filter(obstacle => obstacle.x + obstacle.width > 0);

      const px = Math.min(115, 24 + elapsed * 108);
      const hit = obstacles.find(obstacle => px + 42 > obstacle.x + 2 && px + 13 < obstacle.x + obstacle.width - 2 && jumpHeight + 4 < obstacle.height);
      if (hit) {
        game.dataset.state = 'over';
        button.textContent = 'Run again';
        status.textContent = hit.joke + ' Score ' + Math.floor(distance / 20) + '.';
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
      nextSpawn = .9;
      obstacleIndex = 0;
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
