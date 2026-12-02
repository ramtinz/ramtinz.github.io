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
    ['help', 'Explore: whoami · pwd · ls · cat about.txt · cat signature.txt\nEngineering: nvidia-smi · kubectl get pods · git status · pytest · pip list · jupyter lab\nShell: ls -a · uptime · man ramtin · sudo · clear']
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

  function run(command) {
    if (command === 'clear') {
      log.replaceChildren();
      return;
    }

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
