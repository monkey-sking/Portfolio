(function () {
  var langToggle = document.getElementById('lang-toggle');
  var copyBtn = document.getElementById('copy-email');
  var cmdkOpen = document.getElementById('cmdk-open');
  var cmdkModal = document.getElementById('cmdk-modal');
  var cmdkInput = document.getElementById('cmdk-input');
  var cmdkList = document.getElementById('cmdk-list');

  function getLang() {
    return document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'zh';
  }

  function applyLang(lang) {
    var isEn = lang === 'en';
    document.documentElement.setAttribute('data-lang', isEn ? 'en' : 'zh');
    document.documentElement.lang = isEn ? 'en' : 'zh-CN';
    document.title = isEn
      ? 'RunKing | Independent Developer Portfolio'
      : '上岸的鱼 · RunKing | 独立开发者作品集';
    if (langToggle) {
      langToggle.textContent = isEn ? '中文' : 'EN';
    }
    if (cmdkInput) {
      cmdkInput.placeholder = isEn
        ? 'Search apps, open-source tools, or actions...'
        : '搜索应用、开源项目或页面…';
    }
    try {
      localStorage.setItem('lang', isEn ? 'en' : 'zh');
    } catch (e) {}
  }

  applyLang(getLang());

  if (langToggle) {
    langToggle.addEventListener('click', function () {
      applyLang(getLang() === 'en' ? 'zh' : 'en');
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email') || 'runking@7caifei.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          var hint = copyBtn.querySelector('.copy-hint');
          if (hint) {
            var prev = hint.innerHTML;
            hint.textContent = getLang() === 'en' ? 'Copied' : '已复制';
            setTimeout(function () {
              hint.innerHTML = prev;
            }, 1500);
          }
        }).catch(function () {});
      }
    });
  }

  var COMMANDS = [
    { zh: '夜迹 Noctiloom', en: 'Noctiloom', meta: 'iOS · 睡眠声学', url: 'https://noctiloom.7caifei.com/' },
    { zh: 'Aion 灵汐', en: 'Aion', meta: 'macOS · 自动退出闲置应用', url: 'https://aion.7caifei.com/' },
    { zh: '一记 OneJot', en: 'OneJot', meta: 'iOS · 日常记录', url: 'https://onejot.7caifei.com/' },
    { zh: '知行 FitBridge', en: 'FitBridge', meta: 'iOS · 3D 运动航拍', url: 'https://fitbridge.7caifei.com/' },
    { zh: '跟练 FollowFit', en: 'FollowFit', meta: 'iOS + Watch · 免费开源', url: 'https://followfit.7caifei.com/' },
    { zh: 'Aether', en: 'Aether', meta: 'macOS · 离线语音听写', url: 'https://aether.7caifei.com/' },
    { zh: 'gemini-app-delegate (★51)', en: 'gemini-app-delegate (★51)', meta: 'GitHub', url: 'https://github.com/monkey-sking/gemini-app-delegate' },
    { zh: 'ai-memory-hub (★23)', en: 'ai-memory-hub (★23)', meta: 'GitHub', url: 'https://github.com/monkey-sking/ai-memory-hub' },
    { zh: 'Organon (★4)', en: 'Organon (★4)', meta: 'GitHub', url: 'https://github.com/monkey-sking/organon' },
    { zh: 'peer-collab', en: 'peer-collab', meta: 'GitHub', url: 'https://github.com/monkey-sking/peer-collab' },
    { zh: 'session-relay', en: 'session-relay', meta: 'GitHub', url: 'https://github.com/monkey-sking/session-relay' },
    { zh: 'ujshot', en: 'ujshot', meta: 'GitHub', url: 'https://github.com/monkey-sking/ujshot' },
    { zh: 'iOS App Store 拒审急救', en: 'iOS App Store Rejection Rescue', meta: '72h 服务', url: '/ios-rescue/', sameTab: true },
    { zh: 'ProcessZero 官网', en: 'ProcessZero Studio Portal', meta: 'www.7caifei.com', url: 'https://www.7caifei.com/' },
    { zh: '技术博客', en: 'Engineering Blog', meta: 'blog.7caifei.com', url: 'https://blog.7caifei.com/' },
    { zh: '发邮件给 RunKing', en: 'Email RunKing', meta: 'runking@7caifei.com', url: 'mailto:runking@7caifei.com', sameTab: true },
    { zh: '切换语言（中文 / EN）', en: 'Switch Language (EN / 中文)', meta: 'Action', action: 'toggleLang' }
  ];

  var selectedIdx = 0;
  var currentItems = COMMANDS.slice();

  function renderCmdk(query) {
    if (!cmdkList) return;
    var q = (query || '').trim().toLowerCase();
    var lang = getLang();
    currentItems = COMMANDS.filter(function (item) {
      if (!q) return true;
      return (item.zh + ' ' + item.en + ' ' + item.meta).toLowerCase().indexOf(q) !== -1;
    });
    selectedIdx = 0;
    cmdkList.innerHTML = '';
    currentItems.forEach(function (item, idx) {
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      if (idx === selectedIdx) btn.className = 'is-selected';
      btn.innerHTML =
        '<span>' + (lang === 'en' ? item.en : item.zh) + '</span>' +
        '<span class="cmdk-meta">' + item.meta + '</span>';
      btn.addEventListener('click', function () {
        runCommand(item);
      });
      li.appendChild(btn);
      cmdkList.appendChild(li);
    });
  }

  function runCommand(item) {
    closeCmdk();
    if (!item) return;
    if (item.action === 'toggleLang') {
      applyLang(getLang() === 'en' ? 'zh' : 'en');
      return;
    }
    if (item.sameTab) {
      window.location.href = item.url;
    } else {
      window.open(item.url, '_blank', 'noopener');
    }
  }

  function openCmdk() {
    if (!cmdkModal || !cmdkInput) return;
    cmdkModal.hidden = false;
    cmdkInput.value = '';
    renderCmdk('');
    setTimeout(function () { cmdkInput.focus(); }, 10);
  }

  function closeCmdk() {
    if (!cmdkModal) return;
    cmdkModal.hidden = true;
  }

  if (cmdkOpen) cmdkOpen.addEventListener('click', openCmdk);
  if (cmdkModal) {
    cmdkModal.addEventListener('click', function (e) {
      if (e.target === cmdkModal) closeCmdk();
    });
  }
  if (cmdkInput) {
    cmdkInput.addEventListener('input', function () {
      renderCmdk(cmdkInput.value);
    });
    cmdkInput.addEventListener('keydown', function (e) {
      if (!currentItems.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % currentItems.length;
        updateHighlight();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + currentItems.length) % currentItems.length;
        updateHighlight();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        runCommand(currentItems[selectedIdx]);
      }
    });
  }

  function updateHighlight() {
    if (!cmdkList) return;
    var btns = cmdkList.querySelectorAll('button');
    btns.forEach(function (b, idx) {
      b.classList.toggle('is-selected', idx === selectedIdx);
    });
  }

  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdkModal && cmdkModal.hidden) openCmdk();
      else closeCmdk();
    } else if (e.key === 'Escape' && cmdkModal && !cmdkModal.hidden) {
      closeCmdk();
    }
  });
})();
