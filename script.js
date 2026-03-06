/**
 * SkillAgent — Terminal Agentic Skill Installer
 * Production-ready interactive terminal UI
 */

(function () {
  'use strict';

  // ── SKILL REGISTRY ──
  const SKILLS = [
    {
      category: 'Languages',
      items: [
        { id: 'python', name: 'Python 3.12', version: 'v3.12.4', icon: '🐍', iconClass: 'icon-yellow', desc: 'Python runtime with pip package manager', size: '48.2 MB', deps: ['libssl-dev', 'zlib1g-dev', 'libbz2-dev'] },
        { id: 'node', name: 'Node.js', version: 'v22.5.0', icon: '⬢', iconClass: 'icon-green', desc: 'JavaScript runtime with npm', size: '32.7 MB', deps: ['libc6', 'libstdc++6'] },
        { id: 'rust', name: 'Rust', version: 'v1.80.0', icon: '🦀', iconClass: 'icon-orange', desc: 'Rust toolchain with cargo', size: '215.4 MB', deps: ['gcc', 'libc6-dev', 'pkg-config'] },
        { id: 'go', name: 'Go', version: 'v1.23.0', icon: '🔵', iconClass: 'icon-blue', desc: 'Go compiler and standard library', size: '67.3 MB', deps: ['libc6'] },
      ]
    },
    {
      category: 'Frameworks',
      items: [
        { id: 'react', name: 'React + Vite', version: 'v18.3.1', icon: '⚛', iconClass: 'icon-cyan', desc: 'React with Vite dev server and HMR', size: '12.1 MB', deps: ['node', 'npm'] },
        { id: 'nextjs', name: 'Next.js', version: 'v14.2.5', icon: '▲', iconClass: 'icon-purple', desc: 'Full-stack React framework with SSR', size: '28.4 MB', deps: ['node', 'npm', 'react'] },
        { id: 'django', name: 'Django', version: 'v5.1', icon: '🌿', iconClass: 'icon-green', desc: 'Python web framework with ORM', size: '8.7 MB', deps: ['python3', 'pip'] },
        { id: 'fastapi', name: 'FastAPI', version: 'v0.112.0', icon: '⚡', iconClass: 'icon-green', desc: 'High-performance async Python API', size: '4.2 MB', deps: ['python3', 'pip', 'uvicorn'] },
      ]
    },
    {
      category: 'Dev Tools',
      items: [
        { id: 'docker', name: 'Docker Engine', version: 'v27.1.1', icon: '🐳', iconClass: 'icon-blue', desc: 'Container runtime and build tools', size: '92.6 MB', deps: ['iptables', 'libseccomp2'] },
        { id: 'git', name: 'Git + GitHub CLI', version: 'v2.46.0', icon: '⎇', iconClass: 'icon-red', desc: 'Version control with gh CLI', size: '18.3 MB', deps: ['libcurl4', 'libexpat1'] },
        { id: 'postgres', name: 'PostgreSQL', version: 'v16.4', icon: '🐘', iconClass: 'icon-blue', desc: 'Advanced relational database', size: '54.8 MB', deps: ['libreadline8', 'libssl3', 'zlib1g'] },
        { id: 'redis', name: 'Redis', version: 'v7.4.0', icon: '◆', iconClass: 'icon-red', desc: 'In-memory data store and cache', size: '6.1 MB', deps: ['libc6', 'libssl3'] },
      ]
    },
    {
      category: 'AI / ML',
      items: [
        { id: 'pytorch', name: 'PyTorch', version: 'v2.4.0', icon: '🔥', iconClass: 'icon-orange', desc: 'Deep learning framework with CUDA', size: '784.2 MB', deps: ['python3', 'numpy', 'libcublas'] },
        { id: 'tensorflow', name: 'TensorFlow', version: 'v2.17.0', icon: '🧠', iconClass: 'icon-yellow', desc: 'ML framework with Keras API', size: '612.5 MB', deps: ['python3', 'numpy', 'protobuf'] },
        { id: 'ollama', name: 'Ollama', version: 'v0.3.4', icon: '🦙', iconClass: 'icon-purple', desc: 'Local LLM inference server', size: '156.3 MB', deps: ['libc6', 'libstdc++6'] },
      ]
    }
  ];

  // ── STATE ──
  let selectedSkill = null;
  let installedSkills = new Set();
  let isInstalling = false;
  let lineDelay = 0;

  // ── DOM REFS ──
  const skillListEl = document.getElementById('skillList');
  const installBtn = document.getElementById('installBtn');
  const terminalOutput = document.getElementById('terminalOutput');
  const inputField = document.getElementById('inputField');
  const installedCountEl = document.getElementById('installedCount');

  // ── RENDER SKILL LIST ──
  function renderSkillList() {
    skillListEl.innerHTML = '';
    SKILLS.forEach(function (cat) {
      var label = document.createElement('div');
      label.className = 'category-label';
      label.textContent = cat.category;
      skillListEl.appendChild(label);

      cat.items.forEach(function (skill) {
        var item = document.createElement('div');
        item.className = 'skill-item';
        if (selectedSkill && selectedSkill.id === skill.id) item.classList.add('selected');

        var statusClass = installedSkills.has(skill.id) ? 'installed' : 'available';
        var statusText = installedSkills.has(skill.id) ? '✓ ready' : 'available';
        if (isInstalling && selectedSkill && selectedSkill.id === skill.id) {
          statusClass = 'installing';
          statusText = 'installing';
        }

        item.innerHTML =
          '<div class="skill-radio"></div>' +
          '<div class="skill-icon ' + skill.iconClass + '">' + skill.icon + '</div>' +
          '<div class="skill-info">' +
            '<div class="skill-name">' + skill.name + '</div>' +
            '<div class="skill-version">' + skill.version + '</div>' +
          '</div>' +
          '<span class="skill-status ' + statusClass + '">' + statusText + '</span>';

        item.addEventListener('click', function () {
          if (isInstalling) return;
          selectSkill(skill);
        });

        skillListEl.appendChild(item);
      });
    });

    installedCountEl.textContent = installedSkills.size + ' installed';
  }

  function selectSkill(skill) {
    if (selectedSkill && selectedSkill.id === skill.id) {
      selectedSkill = null;
      installBtn.disabled = true;
      installBtn.textContent = 'Select a skill to install';
    } else {
      selectedSkill = skill;
      if (installedSkills.has(skill.id)) {
        installBtn.disabled = true;
        installBtn.textContent = '✓ ' + skill.name + ' already installed';
      } else {
        installBtn.disabled = false;
        installBtn.textContent = 'Install ' + skill.name;
      }
    }
    renderSkillList();
  }

  // ── TERMINAL OUTPUT HELPERS ──
  function addLine(text, className, delay) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        var div = document.createElement('div');
        div.className = 'line ' + (className || '');
        div.innerHTML = text;
        terminalOutput.appendChild(div);
        requestAnimationFrame(function () {
          div.classList.add('visible');
        });
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
        resolve();
      }, delay || 0);
    });
  }

  function addLineSequence(lines) {
    var promise = Promise.resolve();
    lines.forEach(function (item) {
      promise = promise.then(function () {
        return addLine(item.text, item.cls, item.delay);
      });
    });
    return promise;
  }

  function clearTerminal() {
    terminalOutput.innerHTML = '';
  }

  function promptLine(text) {
    return { text: '<span class="prompt-symbol">❯</span> ' + text, cls: 'line-prompt', delay: 60 };
  }

  function agentLine(text) {
    return { text: '<span class="agent-prefix">◈ agent:</span> ' + text, cls: 'line-agent', delay: 80 };
  }

  function infoLine(text, delay) {
    return { text: '  ' + text, cls: 'line-info', delay: delay || 50 };
  }

  function successLine(text) {
    return { text: '  ✓ ' + text, cls: 'line-success', delay: 70 };
  }

  function warningLine(text) {
    return { text: '  ⚠ ' + text, cls: 'line-warning', delay: 60 };
  }

  function dimLine(text, delay) {
    return { text: '  ' + text, cls: 'line-dim', delay: delay || 40 };
  }

  function emptyLine(delay) {
    return { text: '&nbsp;', cls: '', delay: delay || 30 };
  }

  // ── PROGRESS BAR ──
  function showProgress(label, duration) {
    return new Promise(function (resolve) {
      var container = document.createElement('div');
      container.className = 'line visible';
      container.innerHTML =
        '  <span class="progress-bar-line">' + label +
        ' <span class="progress-track"><span class="progress-fill" style="width:0%"></span></span>' +
        ' <span class="progress-pct">0%</span></span>';
      terminalOutput.appendChild(container);
      terminalOutput.scrollTop = terminalOutput.scrollHeight;

      var fill = container.querySelector('.progress-fill');
      var pct = container.querySelector('.progress-pct');
      var progress = 0;
      var steps = 20;
      var stepTime = duration / steps;

      var iv = setInterval(function () {
        progress += Math.random() * 12 + 2;
        if (progress > 100) progress = 100;
        fill.style.width = Math.round(progress) + '%';
        pct.textContent = Math.round(progress) + '%';
        terminalOutput.scrollTop = terminalOutput.scrollHeight;

        if (progress >= 100) {
          clearInterval(iv);
          fill.style.background = 'var(--green)';
          resolve();
        }
      }, stepTime);
    });
  }

  // ── TYPING INDICATOR ──
  function showTyping(duration) {
    return new Promise(function (resolve) {
      var div = document.createElement('div');
      div.className = 'line visible';
      div.innerHTML =
        '  <span class="agent-prefix">◈ agent:</span> ' +
        '<span class="typing-indicator"><span></span><span></span><span></span></span>';
      terminalOutput.appendChild(div);
      terminalOutput.scrollTop = terminalOutput.scrollHeight;

      setTimeout(function () {
        div.remove();
        resolve();
      }, duration);
    });
  }

  // ── INSTALLATION FLOW ──
  function runInstall(skill, skipPrompt) {
    if (isInstalling || installedSkills.has(skill.id)) return;
    isInstalling = true;
    installBtn.classList.add('installing');
    installBtn.textContent = '⟳ Installing ' + skill.name + '...';
    installBtn.disabled = true;
    renderSkillList();

    var seq = [];

    // Phase 1: Agent acknowledgment
    seq.push(emptyLine(100));
    if (!skipPrompt) {
      seq.push(promptLine('skillagent install <span style="color:var(--accent)">' + skill.id + '</span>'));
    }
    seq.push(emptyLine(200));

    addLineSequence(seq)
      .then(function () { return showTyping(800); })
      .then(function () {
        return addLineSequence([
          agentLine('Understood. I\'ll install <strong style="color:#fff">' + skill.name + ' ' + skill.version + '</strong> for you.'),
          emptyLine(150),
          agentLine('Let me analyze the requirements first...'),
          emptyLine(200),
        ]);
      })
      // Phase 2: Dependency resolution
      .then(function () { return showTyping(600); })
      .then(function () {
        var depLines = [
          { text: '  ┌─ <span style="color:var(--purple)">Dependency Resolution</span>', cls: 'line-purple', delay: 80 },
          { text: '  │', cls: 'line-dim', delay: 30 },
        ];
        skill.deps.forEach(function (dep) {
          depLines.push({ text: '  ├── <span style="color:var(--cyan)">' + dep + '</span> ............ <span style="color:var(--green)">found</span>', cls: '', delay: 120 });
        });
        depLines.push({ text: '  │', cls: 'line-dim', delay: 30 });
        depLines.push(
          { text: '  └─ <span style="color:var(--green)">' + skill.deps.length + ' dependencies resolved</span>', cls: '', delay: 80 }
        );
        depLines.push(emptyLine(100));
        return addLineSequence(depLines);
      })
      // Phase 3: Download
      .then(function () {
        return addLineSequence([
          agentLine('Fetching package from registry...'),
          dimLine('<span class="path-text">GET</span> https://registry.skillagent.dev/' + skill.id + '/' + skill.version.slice(1) + '/bundle.tar.gz', 60),
          emptyLine(50),
        ]);
      })
      .then(function () { return showProgress('Downloading ' + skill.size, 1800); })
      .then(function () {
        return addLineSequence([
          successLine('Download complete — ' + skill.size + ' verified (sha256 ✓)'),
          emptyLine(100),
        ]);
      })
      // Phase 4: Extraction & compilation
      .then(function () { return showTyping(500); })
      .then(function () {
        return addLineSequence([
          agentLine('Extracting and configuring...'),
          emptyLine(50),
        ]);
      })
      .then(function () { return showProgress('Extracting archive', 1200); })
      .then(function () {
        var configLines = [
          dimLine('Running configure scripts...', 80),
          dimLine('  checking build system type... x86_64-linux-gnu', 60),
          dimLine('  checking host system type... x86_64-linux-gnu', 50),
          dimLine('  checking for ' + skill.id + ' prerequisites... ok', 70),
        ];
        return addLineSequence(configLines);
      })
      .then(function () { return showProgress('Compiling', 2200); })
      .then(function () {
        return addLineSequence([
          successLine('Build completed successfully'),
          emptyLine(80),
        ]);
      })
      // Phase 5: Installation & linking
      .then(function () { return showTyping(400); })
      .then(function () {
        return addLineSequence([
          agentLine('Installing to system path...'),
          dimLine('linking: /usr/local/bin/' + skill.id + ' → /opt/skills/' + skill.id + '/' + skill.version.slice(1) + '/bin/' + skill.id, 70),
          dimLine('updating: PATH, LD_LIBRARY_PATH', 50),
          dimLine('writing: /etc/skills.d/' + skill.id + '.conf', 50),
        ]);
      })
      .then(function () { return showProgress('Finalizing installation', 1000); })
      // Phase 6: Verification
      .then(function () {
        return addLineSequence([
          emptyLine(100),
          agentLine('Running post-install verification...'),
          emptyLine(80),
        ]);
      })
      .then(function () { return showTyping(700); })
      .then(function () {
        return addLineSequence([
          { text: '  ┌──────────────────────────────────────────────────┐', cls: 'line-success', delay: 50 },
          { text: '  │                                                  │', cls: 'line-success', delay: 30 },
          { text: '  │   ✓ <strong>' + skill.name + ' ' + skill.version + '</strong> installed successfully   │', cls: 'line-success', delay: 80 },
          { text: '  │                                                  │', cls: 'line-success', delay: 30 },
          { text: '  └──────────────────────────────────────────────────┘', cls: 'line-success', delay: 50 },
          emptyLine(80),
        ]);
      })
      // Phase 7: Agent summary
      .then(function () { return showTyping(600); })
      .then(function () {
        return addLineSequence([
          agentLine('All done! Here\'s a quick summary:'),
          emptyLine(50),
          infoLine('Package:     ' + skill.name + ' ' + skill.version, 40),
          infoLine('Size:        ' + skill.size, 40),
          infoLine('Location:    /opt/skills/' + skill.id + '/', 40),
          infoLine('Binary:      /usr/local/bin/' + skill.id, 40),
          infoLine('Status:      <span style="color:var(--green);font-weight:600">● Active</span>', 40),
          emptyLine(80),
          agentLine('You can now use <strong style="color:#fff">' + skill.id + '</strong> from the command line. Need anything else?'),
          emptyLine(60),
          { text: '<span class="prompt-symbol">❯</span> <span class="cursor-blink"></span>', cls: '', delay: 100 },
        ]);
      })
      .then(function () {
        // Mark as installed
        installedSkills.add(skill.id);
        isInstalling = false;
        installBtn.classList.remove('installing');
        installBtn.textContent = '✓ ' + skill.name + ' installed';
        installBtn.disabled = true;
        renderSkillList();
        inputField.focus();
      });
  }

  // ── BOOT SEQUENCE ──
  function runBootSequence() {
    addLineSequence([
      dimLine('SkillAgent v2.4.0 — Agentic Skill Manager', 100),
      dimLine('Session: ' + generateSessionId(), 50),
      dimLine('Platform: linux-x64 | Runtime: isolated sandbox', 50),
      emptyLine(200),
      agentLine('Hello! I\'m your skill installation agent.'),
    ])
      .then(function () { return showTyping(1000); })
      .then(function () {
        return addLineSequence([
          agentLine('I can install languages, frameworks, dev tools, and AI/ML libraries'),
          agentLine('into your workspace automatically.'),
          emptyLine(100),
          agentLine('Select a skill from the sidebar panel, then hit <strong style="color:#fff">Install</strong>.'),
          agentLine('I\'ll handle dependency resolution, downloading, building, and linking.'),
          emptyLine(80),
          infoLine('Tip: you can also type <span style="color:var(--accent)">install &lt;skill-id&gt;</span> or <span style="color:var(--accent)">list</span> in the prompt below.', 60),
          emptyLine(60),
          { text: '<span class="prompt-symbol">❯</span> <span class="cursor-blink"></span>', cls: '', delay: 200 },
        ]);
      })
      .then(function () {
        inputField.focus();
      });
  }

  function generateSessionId() {
    var chars = 'abcdef0123456789';
    var id = '';
    for (var i = 0; i < 8; i++) id += chars[Math.floor(Math.random() * chars.length)];
    return id.slice(0, 4) + '-' + id.slice(4);
  }

  // ── COMMAND INPUT HANDLER ──
  function handleCommand(cmd) {
    if (isInstalling) return;

    var trimmed = cmd.trim().toLowerCase();
    if (!trimmed) return;

    // Remove trailing cursor line
    removeCursorLine();

    if (trimmed === 'clear' || trimmed === 'cls') {
      clearTerminal();
      addLineSequence([
        { text: '<span class="prompt-symbol">❯</span> <span class="cursor-blink"></span>', cls: '', delay: 100 },
      ]);
      return;
    }

    if (trimmed === 'help') {
      addLineSequence([
        promptLine(cmd),
        emptyLine(100),
        agentLine('Available commands:'),
        emptyLine(30),
        infoLine('<span style="color:var(--accent)">install &lt;id&gt;</span>  — Install a skill by its ID', 40),
        infoLine('<span style="color:var(--accent)">list</span>          — Show all available skills', 40),
        infoLine('<span style="color:var(--accent)">installed</span>     — Show installed skills', 40),
        infoLine('<span style="color:var(--accent)">info &lt;id&gt;</span>     — Show skill details', 40),
        infoLine('<span style="color:var(--accent)">clear</span>         — Clear terminal output', 40),
        infoLine('<span style="color:var(--accent)">help</span>          — Show this message', 40),
        emptyLine(60),
        { text: '<span class="prompt-symbol">❯</span> <span class="cursor-blink"></span>', cls: '', delay: 100 },
      ]);
      return;
    }

    if (trimmed === 'list') {
      var lines = [
        promptLine(cmd),
        emptyLine(100),
        agentLine('Available skills in the registry:'),
        emptyLine(40),
      ];
      SKILLS.forEach(function (cat) {
        lines.push({ text: '  <span style="color:var(--purple);font-weight:600">' + cat.category + '</span>', cls: '', delay: 60 });
        cat.items.forEach(function (s) {
          var st = installedSkills.has(s.id) ? '<span style="color:var(--green)">● installed</span>' : '<span style="color:var(--text-muted)">○ available</span>';
          lines.push(dimLine('  ' + s.icon + ' ' + padRight(s.id, 14) + padRight(s.version, 12) + st, 35));
        });
        lines.push(emptyLine(20));
      });
      lines.push({ text: '<span class="prompt-symbol">❯</span> <span class="cursor-blink"></span>', cls: '', delay: 100 });
      addLineSequence(lines);
      return;
    }

    if (trimmed === 'installed') {
      var iLines = [
        promptLine(cmd),
        emptyLine(100),
      ];
      if (installedSkills.size === 0) {
        iLines.push(agentLine('No skills installed yet. Select one from the sidebar or type <span style="color:var(--accent)">install &lt;id&gt;</span>.'));
      } else {
        iLines.push(agentLine(installedSkills.size + ' skill(s) installed:'));
        iLines.push(emptyLine(30));
        installedSkills.forEach(function (id) {
          var sk = findSkillById(id);
          if (sk) {
            iLines.push(successLine(sk.icon + ' ' + sk.name + ' ' + sk.version + ' — /opt/skills/' + sk.id + '/', 40));
          }
        });
      }
      iLines.push(emptyLine(60));
      iLines.push({ text: '<span class="prompt-symbol">❯</span> <span class="cursor-blink"></span>', cls: '', delay: 100 });
      addLineSequence(iLines);
      return;
    }

    if (trimmed.startsWith('install ')) {
      var skillId = trimmed.split(' ')[1];
      var skill = findSkillById(skillId);
      if (!skill) {
        addLineSequence([
          promptLine(cmd),
          emptyLine(80),
          { text: '  <span style="color:var(--red)">✗ Unknown skill "' + escapeHtml(skillId) + '"</span>', cls: 'line-error', delay: 60 },
          agentLine('Type <span style="color:var(--accent)">list</span> to see available skills.'),
          emptyLine(60),
          { text: '<span class="prompt-symbol">❯</span> <span class="cursor-blink"></span>', cls: '', delay: 100 },
        ]);
        return;
      }
      if (installedSkills.has(skill.id)) {
        addLineSequence([
          promptLine(cmd),
          emptyLine(80),
          agentLine(skill.name + ' ' + skill.version + ' is already installed and ready to use.'),
          emptyLine(60),
          { text: '<span class="prompt-symbol">❯</span> <span class="cursor-blink"></span>', cls: '', delay: 100 },
        ]);
        return;
      }
      selectedSkill = skill;
      renderSkillList();
      addLineSequence([promptLine(cmd)]).then(function () {
        runInstall(skill, true);
      });
      return;
    }

    if (trimmed.startsWith('info ')) {
      var infoId = trimmed.split(' ')[1];
      var infoSkill = findSkillById(infoId);
      if (!infoSkill) {
        addLineSequence([
          promptLine(cmd),
          emptyLine(80),
          { text: '  <span style="color:var(--red)">✗ Unknown skill "' + escapeHtml(infoId) + '"</span>', cls: 'line-error', delay: 60 },
          emptyLine(60),
          { text: '<span class="prompt-symbol">❯</span> <span class="cursor-blink"></span>', cls: '', delay: 100 },
        ]);
        return;
      }
      var status = installedSkills.has(infoSkill.id) ? '<span style="color:var(--green)">● Installed</span>' : '<span style="color:var(--text-muted)">○ Not installed</span>';
      addLineSequence([
        promptLine(cmd),
        emptyLine(100),
        agentLine('Details for <strong style="color:#fff">' + infoSkill.name + '</strong>:'),
        emptyLine(40),
        infoLine('Name:         ' + infoSkill.name, 40),
        infoLine('Version:      ' + infoSkill.version, 40),
        infoLine('Description:  ' + infoSkill.desc, 40),
        infoLine('Size:         ' + infoSkill.size, 40),
        infoLine('Dependencies: ' + infoSkill.deps.join(', '), 40),
        infoLine('Status:       ' + status, 40),
        emptyLine(60),
        { text: '<span class="prompt-symbol">❯</span> <span class="cursor-blink"></span>', cls: '', delay: 100 },
      ]);
      return;
    }

    // Unknown command
    addLineSequence([
      promptLine(cmd),
      emptyLine(80),
    ])
      .then(function () { return showTyping(500); })
      .then(function () {
        return addLineSequence([
          agentLine('I didn\'t recognize <span style="color:var(--yellow)">"' + escapeHtml(trimmed) + '"</span>. Type <span style="color:var(--accent)">help</span> to see available commands.'),
          emptyLine(60),
          { text: '<span class="prompt-symbol">❯</span> <span class="cursor-blink"></span>', cls: '', delay: 100 },
        ]);
      });
  }

  // ── HELPERS ──
  function findSkillById(id) {
    for (var c = 0; c < SKILLS.length; c++) {
      for (var i = 0; i < SKILLS[c].items.length; i++) {
        if (SKILLS[c].items[i].id === id) return SKILLS[c].items[i];
      }
    }
    return null;
  }

  function padRight(str, len) {
    while (str.length < len) str += ' ';
    return str;
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function removeCursorLine() {
    var lines = terminalOutput.querySelectorAll('.line');
    for (var i = lines.length - 1; i >= 0; i--) {
      if (lines[i].querySelector('.cursor-blink')) {
        lines[i].remove();
        break;
      }
    }
  }

  // ── EVENT LISTENERS ──
  installBtn.addEventListener('click', function () {
    if (!selectedSkill || isInstalling || installedSkills.has(selectedSkill.id)) return;
    removeCursorLine();
    runInstall(selectedSkill);
  });

  inputField.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var val = inputField.value;
      inputField.value = '';
      handleCommand(val);
    }
  });

  // Tab switching
  document.querySelectorAll('.terminal-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.terminal-tab').forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');

      if (tab.dataset.tab === 'logs') {
        // Show minimal system log view
        terminalOutput.style.opacity = '0.6';
      } else {
        terminalOutput.style.opacity = '1';
      }
    });
  });

  // Focus input on terminal click
  document.querySelector('.terminal-panel').addEventListener('click', function (e) {
    if (e.target.closest('.terminal-tab')) return;
    inputField.focus();
  });

  // ── INIT ──
  renderSkillList();
  runBootSequence();

})();