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
    ['whoami', 'Ramtin Z. Marandi · AI/ML architect & research scientist · Copenhagen'],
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
    ['help', 'Explore: whoami · pwd · ls · cat about.txt\nEngineering: nvidia-smi · kubectl get pods · git status · pytest · pip list · jupyter lab\nShell: ls -a · uptime · man ramtin · sudo · clear\nGame: dino']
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
    canvas.height = 176;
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

    const ground = 143;
    let best = 0;
    try { best = Number(localStorage.getItem('harbour-best')) || 0; } catch {}
    const pause = document.createElement('button');
    pause.type = 'button';
    pause.textContent = 'Pause';
    pause.hidden = true;
    controls.insertBefore(pause,status);
    let frame;
    function togglePause(){
      if(game.dataset.state==='running'){
        window.cancelAnimationFrame(frame);
        game.dataset.state='paused';
        pause.textContent='Resume';
        button.disabled=true;
        status.textContent='Run paused.';
      } else if(game.dataset.state==='paused'){
        previousFrame=null;
        game.dataset.state='running';
        pause.textContent='Pause';
        button.disabled=false;
        button.focus({preventScroll:true});
        status.textContent='Space or tap to jump.';
        frame=window.requestAnimationFrame(tick);
      }
      paint();
    }
    pause.addEventListener('click',togglePause);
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
    const sky = '#081630';
    const ink = '#9eeaff';
    const palette = { t: ink, s: '#3e9bc7', e: '#fff4df', p: sky, c: '#ff9258', d: '#d9f3e7' };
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

    // Pixel-art harbour layers move at different rates as the runner advances.
    function harbour() {
      const box = (x,y,w,h,colour) => {
        ctx.fillStyle = colour;
        ctx.fillRect(Math.round(x),Math.round(y),w,h);
      };
      const skyFill=ctx.createLinearGradient(0,0,0,115);
      skyFill.addColorStop(0,'#101d49');
      skyFill.addColorStop(.55,'#625792');
      skyFill.addColorStop(1,'#ff977a');
      box(0,0,480,176,skyFill);
      for(let i=0;i<55;i++){
        const x=(i*173+480-(distance*.012)%480)%480;
        box(x,5+(i*29)%65,i%7?1:2,1,'#c7deff');
      }
      for(let y=-15;y<=15;y++){
        const span=Math.round(Math.sqrt(225-y*y));
        box(355-span,47+y,span*2,1,'#ffe5bd');
      }
      for(let i=0;i<7;i++){
        const x=(i*91+590-(distance*.038)%590)%590-55,y=32+(i*23)%40;
        box(x,y,55,2,'#b495b5');box(x+9,y-3,29,3,'#b495b5');
      }
      for(let i=0;i<24;i++){
        const x=(i*24+576-(distance*.08)%576)%576-48;
        const y=80+(i*13)%18;
        box(x,y,25,114-y,'#464879');
        if(i%6===1){
          box(x+5,y-14,12,16,'#333a68');
          for(let j=0;j<6;j++)box(x+5+j,y-14-j*4,12-j*2,4,'#333a68');
          box(x+10,y-45,1,14,'#ffc386');
        }
      }
      const walls=['#905076','#416086','#a96669','#695383','#486e8c','#ad695a'];
      for(let i=0;i<18;i++){
        const x=(i*32+576-(distance*.17)%576)%576-48;
        const y=83+(i*7)%17,wall=walls[i%6];
        box(x,y,31,116-y,wall);
        box(x+23,y-13,4,12,'#273557');
        for(let j=0;j<8;j++){
          box(x+j*2,y-j-1,31-j*4,1,'#23345c');
          box(x+5+j,y-j,20-j*2,1,wall);
        }
        for(let row=0;row<3;row++)for(let col=0;col<4;col++){
          if(y+row*9<109)box(x+3+col*7,y+3+row*9,3,5,(row+col+i)%3?'#293964':'#ffce94');
        }
      }
      box(0,115,480,28,'#224670');
      for(let i=0;i<112;i++)box((i*37+504-(distance*.21)%504)%504-16,116+(i*7)%24,3+i%13,1,i%4?'#38648a':'#d59288');
      for(let i=0;i<3;i++){
        const x=(i*192+576-(distance*.31)%576)%576-54;
        box(x,122,46,3,'#142444');box(x+4,125,38,3,'#142444');
        box(x+17,88,1,36,'#142444');
        for(let j=0;j<12;j++)box(x+19,94+j*2,1+j,2,'#dbbcc1');
      }
      box(0,ground,480,33,'#0e1c38');box(0,ground,480,3,'#ffbe8e');
      for(let i=0;i<17;i++){
        const x=i*32-Math.floor(distance%32);
        box(x,ground+4,30,6,'#374968');box(x-13,ground+12,30,6,'#243553');
        box(x+6,ground+5,9,1,'#607292');
      }
    }

    function paint() {
      const px = Math.min(115, 24 + elapsed * 108);
      const feetY = ground - 6 - jumpHeight;
      const py = feetY - sprite.length * 3;
      const stride = game.dataset.state === 'running' && jumpHeight === 0 && Math.floor(elapsed * 9) % 2;
      harbour();
      ctx.fillStyle = '#091b36';
      ctx.fillRect(Math.round(px+7),ground-1,39,2);
      if (jumpHeight===0 && game.dataset.state==='running'){
        for(let i=0;i<6;i++) {
          const u=(elapsed*2+i/6)%1;
          ctx.fillStyle=i%2?'#ffcd90':'#a2d6f5';
          ctx.fillRect(Math.round(px+14-44*u),ground-3-Math.round(u*(i%3+1)*4),3,2);
        }
      }
      ctx.fillStyle='#ff965c';
      ctx.fillRect(Math.round(px+11),Math.round(py+16),21,4);
      ctx.fillRect(Math.round(px+6),Math.round(py+(stride?14:18)),8,4);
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

      ctx.fillStyle = '#f1f8ff';
      ctx.textAlign='left';
      ctx.font='bold 11px monospace';
      ctx.fillText('HARBOUR RUN',12,17);
      ctx.textAlign='right';
      ctx.fillText('BEST '+String(best).padStart(5,'0'),393,17);
      if(game.dataset.state!=='running'){
        const title={ready:'READY TO RUN',over:'RUN OVER',paused:'PAUSED'}[game.dataset.state];
        ctx.fillStyle='#0a1934eb';
        ctx.fillRect(151,51,178,42);
        ctx.fillStyle='#ffbc8f';
        ctx.fillRect(151,51,178,2);
        ctx.fillStyle='#f1f8ff';
        ctx.font='bold 17px monospace';
        ctx.textAlign='center';
        ctx.fillText(title,240,78);
      }
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(String(Math.floor(distance / 20)).padStart(5, '0'), canvas.width - 12, 18);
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
        pause.hidden = true;
        best=Math.max(best,Math.floor(distance/20));
        try { localStorage.setItem('harbour-best',String(best)); } catch {}
        button.textContent = 'Run again';
        status.textContent = 'Hit ' + hit.name + '. Score ' + Math.floor(distance / 20) + '.';
      }
      paint();
      if (!hit) frame=window.requestAnimationFrame(tick);
    }

    function play() {
      if(game.dataset.state==='paused'){togglePause();return;}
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
      pause.hidden=false;
      button.textContent = 'Jump';
      status.textContent = 'Space or tap to jump.';
      paint();
      frame=window.requestAnimationFrame(tick);
    }

    button.addEventListener('click', () => {button.focus({preventScroll:true});play();});
    button.addEventListener('keydown', event => {
      if(event.code==='Space'||event.code==='ArrowUp'){
        event.preventDefault();
        if(!event.repeat)play();
      }
    });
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
      result.append('about.txt');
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
    } else {
      result.textContent = responses.get(command) ?? 'Command not found. Type help for available commands.';
    }

    const entry = document.createElement('div');
    entry.className = 'terminal-command';
    entry.append(commandLine, result);
    log.append(entry);
    log.scrollTop = log.scrollHeight;
    if(command==='dino'){
      const active=entry.querySelector('.terminal-dino');
      active.scrollIntoView({block:'nearest'});
      active.querySelector('button')?.focus({preventScroll:true});
    }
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
    if(command!=='dino') input.focus();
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
