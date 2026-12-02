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
    ['cat about.txt', 'Senior AI/ML architect and research scientist.'],
    ['help', 'whoami · pwd · ls · cat about.txt · cat signature.txt · clear']
  ]);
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
    if (command === 'ls') {
      for (const [label, url] of [['work/', '/portfolio/'], ['publications/', '/publications/']]) {
        const link = document.createElement('a');
        link.href = url;
        link.textContent = label;
        result.append(link, '  ');
      }
      result.append('about.txt  signature.txt');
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
