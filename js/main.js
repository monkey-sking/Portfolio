/**
 * i.7caifei.com — Direction D: The Waterline Chronograph (水线剖面仪) + ⌘K Command Palette
 * Pure Vanilla JS (Zero Dependencies)
 */
(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /* Canonical App <-> Agent Infrastructure Topology */
  var APP_META = {
    noctiloom: {
      time: "07:00",
      zh: "夜迹 Noctiloom",
      en: "Noctiloom",
      nodes: ["organon", "ai-memory-hub", "ujshot"],
      url: "https://noctiloom.7caifei.com/"
    },
    aion: {
      time: "10:00",
      zh: "Aion 灵汐",
      en: "Aion",
      nodes: ["peer-collab", "gemini-app-delegate", "organon"],
      url: "https://aion.7caifei.com/"
    },
    aether: {
      time: "10:30",
      zh: "Aether",
      en: "Aether",
      nodes: ["gemini-app-delegate", "ai-memory-hub", "peer-collab"],
      url: "https://aether.7caifei.com/"
    },
    onejot: {
      time: "15:00",
      zh: "一记 OneJot",
      en: "OneJot",
      nodes: ["organon", "session-relay", "ujshot"],
      url: "https://onejot.7caifei.com/"
    },
    fitbridge: {
      time: "18:00",
      zh: "知行 FitBridge",
      en: "FitBridge",
      nodes: ["gemini-app-delegate", "peer-collab", "ujshot"],
      url: "https://fitbridge.7caifei.com/"
    },
    followfit: {
      time: "21:00",
      zh: "跟练 FollowFit",
      en: "FollowFit",
      nodes: ["session-relay", "ujshot", "gemini-app-delegate"],
      url: "https://followfit.7caifei.com/"
    }
  };

  var NODE_META = {
    "gemini-app-delegate": {
      label: "gemini-app-delegate",
      stars: "★51",
      url: "https://github.com/monkey-sking/gemini-app-delegate"
    },
    "ai-memory-hub": {
      label: "ai-memory-hub",
      stars: "★23",
      url: "https://github.com/monkey-sking/ai-memory-hub"
    },
    organon: {
      label: "Organon",
      stars: "★4",
      url: "https://github.com/monkey-sking/organon"
    },
    "peer-collab": {
      label: "peer-collab",
      stars: "SQLite Bus",
      url: "https://github.com/monkey-sking/peer-collab"
    },
    "session-relay": {
      label: "session-relay",
      stars: "Relay Spec",
      url: "https://github.com/monkey-sking/session-relay"
    },
    ujshot: {
      label: "ujshot",
      stars: "Vision QA",
      url: "https://github.com/monkey-sking/ujshot"
    }
  };

  /* State */
  var currentLang = "zh";
  var isCutawayOpen = false;
  var activeCircuitFocus = null; // { type: 'app'|'node', id: string }
  var cmdkOpen = false;
  var cmdkSelectedIndex = 0;
  var cmdkFilteredItems = [];
  var lastFocusedBeforeModal = null;
  var toastTimer = null;

  document.addEventListener("DOMContentLoaded", function () {
    initLanguage();
    initLiveHorologyNeedle();
    initWaterlineCutaway();
    initCircuitBoard();
    initEvolutionFilter();
    initEmailCopy();
    initCommandPalette();
  });

  /* ========================================================================
     1. BILINGUAL LANGUAGE CONTROLLER (ZH / EN + localStorage + ?lang=en)
     ======================================================================== */
  function getInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = params.get("lang");
      if (q === "en" || q === "zh") {
        return q;
      }
      var saved = localStorage.getItem("lang");
      if (saved === "en" || saved === "zh") {
        return saved;
      }
    } catch (e) {}
    return document.documentElement.getAttribute("data-lang") === "en" ? "en" : "zh";
  }

  function setLanguage(lang, persist) {
    currentLang = lang === "en" ? "en" : "zh";
    document.documentElement.setAttribute("data-lang", currentLang);
    document.documentElement.lang = currentLang === "en" ? "en" : "zh-CN";

    if (persist) {
      try {
        localStorage.setItem("lang", currentLang);
      } catch (e) {}
    }

    updateCutawayButtonCopy();
    updateCommandInputPlaceholder();
    if (activeCircuitFocus) {
      updateCircuitReadout(activeCircuitFocus.type, activeCircuitFocus.id);
    } else {
      resetCircuitReadout();
    }
    if (cmdkOpen) {
      renderCommandResults();
    }
  }

  function toggleLanguage() {
    setLanguage(currentLang === "en" ? "zh" : "en", true);
  }

  function initLanguage() {
    setLanguage(getInitialLang(), false);
    var toggleBtn = document.getElementById("lang-toggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        toggleLanguage();
      });
    }
  }

  /* ========================================================================
     2. 24-HOUR HOROLOGY NEEDLE & LIVE CLOCK
     ======================================================================== */
  function initLiveHorologyNeedle() {
    var needle = document.getElementById("scale-now-needle");
    var chronoEl = document.getElementById("live-chronometer");

    function tick() {
      var now = new Date();
      var hh = String(now.getHours()).padStart(2, "0");
      var mm = String(now.getMinutes()).padStart(2, "0");
      var pct = ((now.getHours() * 60 + now.getMinutes()) / 1440) * 100;
      if (needle) {
        needle.style.left = pct.toFixed(2) + "%";
      }
      if (chronoEl) {
        chronoEl.textContent = "LOCAL TIME " + hh + ":" + mm + " · 00:00—24:00";
      }
    }

    tick();
    setInterval(tick, 30000);
  }

  /* ========================================================================
     3. TACTILE VERNIER WATERLINE CUTAWAY (BUTTON + DRAG HANDLE + SPACE KEY)
     ======================================================================== */
  function updateCutawayButtonCopy() {
    var textWrap = document.getElementById("cutaway-btn-text");
    var toggleBtn = document.getElementById("waterline-toggle");
    var handle = document.getElementById("waterline-handle");
    if (toggleBtn) {
      toggleBtn.setAttribute("aria-expanded", isCutawayOpen ? "true" : "false");
    }
    if (handle) {
      handle.setAttribute("aria-valuenow", isCutawayOpen ? "100" : "0");
    }
    if (textWrap) {
      if (isCutawayOpen) {
        textWrap.innerHTML =
          '<span class="lang-zh">收起水下剖面</span><span class="lang-en">Close Cutaway</span>';
      } else {
        textWrap.innerHTML =
          '<span class="lang-zh">展开水下引擎</span><span class="lang-en">Inspect Engine</span>';
      }
    }
  }

  function setCutawayOpen(open, shouldScroll) {
    isCutawayOpen = Boolean(open);
    document.body.classList.toggle("is-cutaway-open", isCutawayOpen);
    updateCutawayButtonCopy();

    /* Recompute SVG traces as bus height transitions */
    requestAnimationFrame(function () {
      buildCircuitSVG();
      setTimeout(buildCircuitSVG, 300);
    });

    if (shouldScroll && isCutawayOpen) {
      var divider = document.getElementById("waterline-divider");
      if (divider) {
        divider.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }

  function initWaterlineCutaway() {
    var toggleBtn = document.getElementById("waterline-toggle");
    var handle = document.getElementById("waterline-handle");

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        setCutawayOpen(!isCutawayOpen, false);
      });
    }

    /* Tactile Vertical Drag on Vernier Handle */
    if (handle) {
      var dragging = false;
      var startY = 0;
      var moved = false;

      handle.addEventListener("pointerdown", function (e) {
        dragging = true;
        moved = false;
        startY = e.clientY;
        handle.classList.add("is-dragging");
        if (handle.setPointerCapture) {
          try {
            handle.setPointerCapture(e.pointerId);
          } catch (err) {}
        }
      });

      handle.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        var dy = e.clientY - startY;
        if (Math.abs(dy) > 6) {
          moved = true;
        }
        /* Dragging upward (dy < -24) elevates/opens the underwater caseback; dragging downward closes */
        if (dy < -24 && !isCutawayOpen) {
          setCutawayOpen(true, false);
          startY = e.clientY;
        } else if (dy > 24 && isCutawayOpen) {
          setCutawayOpen(false, false);
          startY = e.clientY;
        }
      });

      var endDrag = function (e) {
        if (!dragging) return;
        dragging = false;
        handle.classList.remove("is-dragging");
        if (handle.releasePointerCapture && e && e.pointerId !== undefined) {
          try {
            handle.releasePointerCapture(e.pointerId);
          } catch (err) {}
        }
        if (!moved) {
          setCutawayOpen(!isCutawayOpen, false);
        }
      };

      handle.addEventListener("pointerup", endDrag);
      handle.addEventListener("pointercancel", endDrag);

      handle.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setCutawayOpen(!isCutawayOpen, false);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setCutawayOpen(true, false);
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          setCutawayOpen(false, false);
        }
      });
    }

    /* Global Spacebar Shortcut to Toggle Waterline Cutaway */
    window.addEventListener("keydown", function (e) {
      if (cmdkOpen) return;
      if (e.code !== "Space" && e.key !== " ") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        tag === "BUTTON" ||
        tag === "A" ||
        (e.target && e.target.isContentEditable)
      ) {
        return;
      }

      e.preventDefault();
      setCutawayOpen(!isCutawayOpen, !isCutawayOpen);
    });
  }

  /* ========================================================================
     4. ORTHOGONAL SVG COPPER CIRCUIT TRACES (APP <-> AGENT INTERACTION)
     ======================================================================== */
  function buildCircuitSVG() {
    var svg = document.getElementById("circuit-svg");
    var stage = document.getElementById("circuit-bus-stage");
    if (!svg || !stage) return;

    var stageRect = stage.getBoundingClientRect();
    if (stageRect.width < 100 || stageRect.height < 16) return;

    var w = Math.round(stageRect.width);
    var h = Math.round(stageRect.height);
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);

    while (svg.firstChild) {
      svg.removeChild(svg.firstChild);
    }

    var appCards = document.querySelectorAll(".instrument-card[data-app]");
    var nodeCards = document.querySelectorAll(".schematic-node[data-node]");

    var appCenters = {};
    var nodeCenters = {};

    appCards.forEach(function (card) {
      var id = card.getAttribute("data-app");
      var r = card.getBoundingClientRect();
      appCenters[id] = Math.round(r.left - stageRect.left + r.width / 2);
    });

    nodeCards.forEach(function (node) {
      var id = node.getAttribute("data-node");
      var r = node.getBoundingClientRect();
      nodeCenters[id] = Math.round(r.left - stageRect.left + r.width / 2);
    });

    var dormantGroup = document.createElementNS(SVG_NS, "g");
    var copperGroup = document.createElementNS(SVG_NS, "g");
    var flowGroup = document.createElementNS(SVG_NS, "g");
    var terminalGroup = document.createElementNS(SVG_NS, "g");

    var appKeys = Object.keys(APP_META);
    var laneIdx = 0;
    var totalLanes = 9;
    var topPad = 14;
    var botPad = 14;
    var usableH = Math.max(24, h - topPad - botPad);

    appKeys.forEach(function (appId) {
      var x1 = appCenters[appId];
      if (x1 === undefined) return;
      var targets = APP_META[appId].nodes;

      targets.forEach(function (nodeId) {
        var x2 = nodeCenters[nodeId];
        if (x2 === undefined) return;

        var laneY = Math.round(topPad + ((laneIdx % totalLanes) / (totalLanes - 1)) * usableH);
        laneIdx += 1;

        var d = "M " + x1 + " 2 V " + laneY + " H " + x2 + " V " + (h - 2);

        var basePath = document.createElementNS(SVG_NS, "path");
        basePath.setAttribute("d", d);
        basePath.setAttribute("class", "circuit-trace-dormant");
        dormantGroup.appendChild(basePath);

        var copperPath = document.createElementNS(SVG_NS, "path");
        copperPath.setAttribute("d", d);
        copperPath.setAttribute("class", "circuit-trace-copper");
        copperPath.setAttribute("data-app", appId);
        copperPath.setAttribute("data-node", nodeId);
        copperGroup.appendChild(copperPath);

        var flowPath = document.createElementNS(SVG_NS, "path");
        flowPath.setAttribute("d", d);
        flowPath.setAttribute("class", "circuit-trace-flow");
        flowPath.setAttribute("data-app", appId);
        flowPath.setAttribute("data-node", nodeId);
        flowGroup.appendChild(flowPath);
      });

      var topDot = document.createElementNS(SVG_NS, "circle");
      topDot.setAttribute("cx", String(x1));
      topDot.setAttribute("cy", "3");
      topDot.setAttribute("r", "3");
      topDot.setAttribute("class", "circuit-terminal-dot");
      topDot.setAttribute("data-terminal-app", appId);
      terminalGroup.appendChild(topDot);
    });

    Object.keys(nodeCenters).forEach(function (nodeId) {
      var x2 = nodeCenters[nodeId];
      var botDot = document.createElementNS(SVG_NS, "circle");
      botDot.setAttribute("cx", String(x2));
      botDot.setAttribute("cy", String(h - 3));
      botDot.setAttribute("r", "3");
      botDot.setAttribute("class", "circuit-terminal-dot");
      botDot.setAttribute("data-terminal-node", nodeId);
      terminalGroup.appendChild(botDot);
    });

    svg.appendChild(dormantGroup);
    svg.appendChild(copperGroup);
    svg.appendChild(flowGroup);
    svg.appendChild(terminalGroup);

    if (activeCircuitFocus) {
      applyCircuitHighlight(activeCircuitFocus.type, activeCircuitFocus.id);
    }
  }

  function updateCircuitReadout(type, id) {
    var box = document.getElementById("circuit-readout");
    var textEl = document.getElementById("circuit-readout-text");
    if (!box || !textEl) return;

    box.classList.add("is-tracing");

    if (type === "app" && APP_META[id]) {
      var app = APP_META[id];
      var appName = currentLang === "en" ? app.en : app.zh;
      var nodeNames = app.nodes
        .map(function (n) {
          return NODE_META[n] ? NODE_META[n].label : n;
        })
        .join(" + ");
      textEl.textContent = app.time + " " + appName + " ━━▶ " + nodeNames;
    } else if (type === "node" && NODE_META[id]) {
      var poweredApps = Object.keys(APP_META)
        .filter(function (aKey) {
          return APP_META[aKey].nodes.indexOf(id) !== -1;
        })
        .map(function (aKey) {
          var a = APP_META[aKey];
          return a.time + " " + (currentLang === "en" ? a.en : a.zh);
        })
        .join(" · ");
      textEl.textContent = NODE_META[id].label + " ━━▶ " + poweredApps;
    }
  }

  function resetCircuitReadout() {
    var box = document.getElementById("circuit-readout");
    var textEl = document.getElementById("circuit-readout-text");
    if (!box || !textEl) return;
    box.classList.remove("is-tracing");
    textEl.innerHTML =
      '<span class="lang-zh">就绪 · 悬停水上器物或水下节点以检视正交铜蚀回路</span>' +
      '<span class="lang-en">STANDBY · HOVER ANY INSTRUMENT OR SCHEMATIC NODE TO TRACE PIPELINE</span>';
  }

  function applyCircuitHighlight(type, id) {
    activeCircuitFocus = { type: type, id: id };

    var svg = document.getElementById("circuit-svg");
    var appCards = document.querySelectorAll(".instrument-card[data-app]");
    var nodeCards = document.querySelectorAll(".schematic-node[data-node]");

    var litApps = {};
    var litNodes = {};

    if (type === "app" && APP_META[id]) {
      litApps[id] = true;
      APP_META[id].nodes.forEach(function (n) {
        litNodes[n] = true;
      });
    } else if (type === "node") {
      litNodes[id] = true;
      Object.keys(APP_META).forEach(function (aKey) {
        if (APP_META[aKey].nodes.indexOf(id) !== -1) {
          litApps[aKey] = true;
        }
      });
    }

    appCards.forEach(function (card) {
      var aId = card.getAttribute("data-app");
      var isLit = Boolean(litApps[aId]);
      card.classList.toggle("is-circuit-active", isLit);
      card.classList.toggle("is-circuit-dimmed", !isLit);
    });

    nodeCards.forEach(function (node) {
      var nId = node.getAttribute("data-node");
      var isLit = Boolean(litNodes[nId]);
      node.classList.toggle("is-circuit-active", isLit);
      node.classList.toggle("is-circuit-dimmed", !isLit);
    });

    if (svg) {
      svg.classList.add("has-active");
      svg
        .querySelectorAll(".circuit-trace-copper, .circuit-trace-flow")
        .forEach(function (p) {
          var pApp = p.getAttribute("data-app");
          var pNode = p.getAttribute("data-node");
          var match =
            type === "app"
              ? pApp === id && litNodes[pNode]
              : pNode === id && litApps[pApp];
          p.classList.toggle("is-lit", Boolean(match));
        });

      svg.querySelectorAll("[data-terminal-app]").forEach(function (dot) {
        var aId = dot.getAttribute("data-terminal-app");
        dot.classList.toggle("is-lit", Boolean(litApps[aId]));
      });

      svg.querySelectorAll("[data-terminal-node]").forEach(function (dot) {
        var nId = dot.getAttribute("data-terminal-node");
        dot.classList.toggle("is-lit", Boolean(litNodes[nId]));
      });
    }

    updateCircuitReadout(type, id);
  }

  function clearCircuitHighlight() {
    activeCircuitFocus = null;
    var svg = document.getElementById("circuit-svg");

    document
      .querySelectorAll(".instrument-card[data-app], .schematic-node[data-node]")
      .forEach(function (el) {
        el.classList.remove("is-circuit-active", "is-circuit-dimmed");
      });

    if (svg) {
      svg.classList.remove("has-active");
      svg.querySelectorAll(".is-lit").forEach(function (el) {
        el.classList.remove("is-lit");
      });
    }

    resetCircuitReadout();
  }

  function initCircuitBoard() {
    buildCircuitSVG();
    window.addEventListener("resize", function () {
      requestAnimationFrame(buildCircuitSVG);
    });

    var appCards = document.querySelectorAll(".instrument-card[data-app]");
    var nodeCards = document.querySelectorAll(".schematic-node[data-node]");

    appCards.forEach(function (card) {
      var appId = card.getAttribute("data-app");
      card.addEventListener("mouseenter", function () {
        applyCircuitHighlight("app", appId);
      });
      card.addEventListener("mouseleave", clearCircuitHighlight);
      card.addEventListener("focusin", function () {
        applyCircuitHighlight("app", appId);
      });
      card.addEventListener("focusout", clearCircuitHighlight);
    });

    /* Tapping a circuit port button on mobile opens drawer & traces pipeline */
    document.querySelectorAll("[data-trace-trigger]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var appId = btn.getAttribute("data-trace-trigger");
        if (window.innerWidth <= 680 && !isCutawayOpen) {
          setCutawayOpen(true, true);
        }
        applyCircuitHighlight("app", appId);
      });
    });

    nodeCards.forEach(function (node) {
      var nodeId = node.getAttribute("data-node");
      node.addEventListener("mouseenter", function () {
        applyCircuitHighlight("node", nodeId);
      });
      node.addEventListener("mouseleave", clearCircuitHighlight);
      node.addEventListener("focusin", function () {
        applyCircuitHighlight("node", nodeId);
      });
      node.addEventListener("focusout", clearCircuitHighlight);
    });
  }

  /* ========================================================================
     5. SECTION II EVOLUTION NAMEPLATE FILTER
     ======================================================================== */
  function setEvolutionFilter(filterKey) {
    var tabs = document.querySelectorAll(".filter-tab[data-filter]");
    var items = document.querySelectorAll(".nameplate-item[data-categories]");

    tabs.forEach(function (tab) {
      var active = tab.getAttribute("data-filter") === filterKey;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });

    items.forEach(function (item) {
      var cats = (item.getAttribute("data-categories") || "").split(/\s+/);
      var visible = filterKey === "all" || cats.indexOf(filterKey) !== -1;
      item.classList.toggle("is-hidden", !visible);
    });
  }

  function initEvolutionFilter() {
    var tabs = document.querySelectorAll(".filter-tab[data-filter]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        setEvolutionFilter(tab.getAttribute("data-filter"));
      });
    });
  }

  /* ========================================================================
     6. EMAIL COPY TOAST
     ======================================================================== */
  function showToast(msg) {
    var toast = document.getElementById("instrument-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function copyEmailToClipboard() {
    var email = "runking@7caifei.com";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).catch(function () {});
    }
    showToast(
      currentLang === "en"
        ? "Copied: runking@7caifei.com"
        : "已复制邮箱：runking@7caifei.com"
    );
  }

  function initEmailCopy() {
    var copyBtn = document.getElementById("copy-email-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", copyEmailToClipboard);
    }
  }

  /* ========================================================================
     7. GLOBAL ⌘K / Ctrl+K COMMAND PALETTE
     ======================================================================== */
  function getCommandRegistry() {
    var en = currentLang === "en";
    return [
      /* Actions */
      {
        group: en ? "Quick Commands" : "快捷指令",
        title: en ? "Switch Language (中文 / EN)" : "切换语言 · Switch Language (中文 / EN)",
        sub: en ? "Toggle bilingual interface immediately" : "在中英文双语界面间即时切换",
        badge: en ? "ZH ↔ EN" : "中 ↔ EN",
        keywords: "lang language switch english chinese 中文 英文 语言 切换",
        run: function () {
          closeCommandPalette();
          toggleLanguage();
        }
      },
      {
        group: en ? "Quick Commands" : "快捷指令",
        title: en
          ? "Toggle Waterline Cutaway (Space)"
          : "展开 / 收起水下引擎剖面 · Toggle Waterline Cutaway",
        sub: en
          ? "Elevate or close the underwater autonomous AI agent engine"
          : "掀开或合上水下玄武岩自治 AI Agent 母机底盖",
        badge: "SPACE",
        keywords: "waterline cutaway engine inspect space 水线 剖面 水下 母机 展开",
        run: function () {
          closeCommandPalette();
          setCutawayOpen(!isCutawayOpen, true);
        }
      },
      {
        group: en ? "Quick Commands" : "快捷指令",
        title: en ? "iOS App Store Rejection Rescue" : "iOS App Store 拒审急救 & StoreKit 2 修复",
        sub: en
          ? "72-hour fixed-price surgical PR ($299 / $599) · Free 10-min diagnosis"
          : "72 小时固定价交付 PR ($299 / $599) · 免费 10 分钟拒信诊断",
        badge: "/ios-rescue/",
        keywords: "ios rescue storekit rejection guideline 2.1 3.1.2 5.1.1 4.2 拒审 急救 内购 299 599",
        url: "/ios-rescue/",
        sameTab: true
      },

      /* 6 ProcessZero Apps */
      {
        group: en ? "ProcessZero Native Apps (6)" : "水上 · ProcessZero 原生六器 (6)",
        title: en ? "Noctiloom (夜迹)" : "夜迹 Noctiloom",
        sub: en
          ? "07:00 · iOS 18+ overnight bedroom acoustics (303 labels) & morning briefing"
          : "07:00 · iOS 18+ 整夜卧室声学（303 类离线标签）与五轨健康晨间简报",
        badge: "07:00 · iOS",
        keywords: "07:00 noctiloom 夜迹 sleep acoustics healthkit nap 睡眠 声学 晨间简报",
        url: "https://noctiloom.7caifei.com/"
      },
      {
        group: en ? "ProcessZero Native Apps (6)" : "水上 · ProcessZero 原生六器 (6)",
        title: en ? "Aion (灵汐)" : "Aion 灵汐",
        sub: en
          ? "10:00 · macOS context-aware auto-quit manager (Direct & Setapp)"
          : "10:00 · macOS 上下文感知自动退后台管家（官网直购 & Setapp）",
        badge: "10:00 · macOS",
        keywords: "10:00 aion 灵汐 macos setapp auto-quit memory idle 自动退出 内存",
        url: "https://aion.7caifei.com/"
      },
      {
        group: en ? "ProcessZero Native Apps (6)" : "水上 · ProcessZero 原生六器 (6)",
        title: "Aether",
        sub: en
          ? "10:30 · macOS local voice dictation, spoken shortcuts & AirPods head cursor"
          : "10:30 · macOS 本机离线语音听写、口令快捷指令与 AirPods 头控指针",
        badge: "10:30 · macOS",
        keywords: "10:30 aether macos voice dictation airpods cursor 语音 听写 头控",
        url: "https://aether.7caifei.com/"
      },
      {
        group: en ? "ProcessZero Native Apps (6)" : "水上 · ProcessZero 原生六器 (6)",
        title: en ? "OneJot (一记)" : "一记 OneJot",
        sub: en
          ? "15:00 · iOS local-first porcelain daily journal (expenses, meals, inventory)"
          : "15:00 · iOS 本机优先宋瓷日常手记（记账、饮食、待办、收纳）",
        badge: "15:00 · iOS",
        keywords: "15:00 onejot 一记 porcelain journal expenses meals inventory 记账 饮食 收纳 宋瓷",
        url: "https://onejot.7caifei.com/"
      },
      {
        group: en ? "ProcessZero Native Apps (6)" : "水上 · ProcessZero 原生六器 (6)",
        title: en ? "FitBridge (知行)" : "知行 FitBridge",
        sub: en
          ? "18:00 · iOS Apple Watch 3D satellite flyovers & 1080×1080 workout stickers"
          : "18:00 · iOS Apple Watch 3D 卫星航拍与 1080×1080 真透明运动贴纸",
        badge: "18:00 · iOS",
        keywords: "18:00 fitbridge 知行 watch 3d flyover workout sticker gcj02 航拍 运动 贴纸",
        url: "https://fitbridge.7caifei.com/"
      },
      {
        group: en ? "ProcessZero Native Apps (6)" : "水上 · ProcessZero 原生六器 (6)",
        title: en ? "FollowFit (跟练)" : "跟练 FollowFit",
        sub: en
          ? "21:00 · iOS + Watch 2m darkroom workout stage & 1:1 LAN desktop video sync"
          : "21:00 · iOS + Watch 2 米暗房跟练舞台与局域网 1:1 桌面视频同步（免费开源）",
        badge: "21:00 · OSS",
        keywords: "21:00 followfit 跟练 opengym watch workout lan sync 跟练 心率 开源",
        url: "https://followfit.7caifei.com/"
      },

      /* 6 Autonomous AI Agent Infra Repos */
      {
        group: en ? "Autonomous AI Agent Infra (6)" : "水下 · 自治 Agent 基座 (6)",
        title: "gemini-app-delegate",
        sub: en
          ? "Zero-focus-stealing macOS Gemini.app background worker CLI & MCP bridge"
          : "零抢焦点的 macOS 原生 Gemini.app 后台并发委派 CLI 与 MCP 桥接器",
        badge: "★51 · GitHub",
        keywords: "gemini-app-delegate mcp cli worker macos accessibility 51 委派",
        url: "https://github.com/monkey-sking/gemini-app-delegate"
      },
      {
        group: en ? "Autonomous AI Agent Infra (6)" : "水下 · 自治 Agent 基座 (6)",
        title: "ai-memory-hub",
        sub: en
          ? "Local SQLite shared persistent memory hub across AI coding agents"
          : "跨 AI 编码工具的本地 SQLite 共享持久记忆与决策中枢",
        badge: "★23 · GitHub",
        keywords: "ai-memory-hub amh sqlite memory multi-agent 23 记忆",
        url: "https://github.com/monkey-sking/ai-memory-hub"
      },
      {
        group: en ? "Autonomous AI Agent Infra (6)" : "水下 · 自治 Agent 基座 (6)",
        title: "Organon",
        sub: en
          ? "Unified Context OS with L0/L1/L2 cortex tree & 0-startup-token mounting"
          : "面向 AI Agent 的统一 Context OS（L0/L1/L2 皮层树与 0 启动 Token 挂载）",
        badge: "★4 · GitHub",
        keywords: "organon context os cortex l0 l1 l2 hebbian 皮层 上下文",
        url: "https://github.com/monkey-sking/organon"
      },
      {
        group: en ? "Autonomous AI Agent Infra (6)" : "水下 · 自治 Agent 基座 (6)",
        title: "peer-collab",
        sub: en
          ? "Multi-agent SQLite concurrency bus for sibling rosters & file boundary locks"
          : "同仓多 Agent 并发协作总线（在线花名册与文件边界防覆盖锁）",
        badge: "GitHub",
        keywords: "peer-collab bus sqlite concurrency lock roster 并发 协作",
        url: "https://github.com/monkey-sking/peer-collab"
      },
      {
        group: en ? "Autonomous AI Agent Infra (6)" : "水下 · 自治 Agent 基座 (6)",
        title: "session-relay",
        sub: en
          ? "Lossless long-horizon session handoff protocol across coding agents"
          : "长周期研发会话无损换班与跨模型接力协议",
        badge: "GitHub",
        keywords: "session-relay handoff checkpoint relay 换班 接力",
        url: "https://github.com/monkey-sking/session-relay"
      },
      {
        group: en ? "Autonomous AI Agent Infra (6)" : "水下 · 自治 Agent 基座 (6)",
        title: "ujshot",
        sub: en
          ? "Automated iOS Simulator walkthrough engine with Apple Vision OCR QA"
          : "iOS Simulator 自动化走查、亮暗双色截图与 Apple Vision OCR 验收引擎",
        badge: "GitHub",
        keywords: "ujshot simulator ios ocr vision qa walkthrough 模拟器 走查",
        url: "https://github.com/monkey-sking/ujshot"
      },

      /* 8 Evolution Tools */
      {
        group: en ? "Evolution Nameplates (8)" : "演进铭牌带 (8)",
        title: "QuickEventFunctionCreator",
        sub: en
          ? "UE5 Blueprint C++ plugin creating functions, events & macros from one line"
          : "UE5 蓝图效率插件：单行签名快速生成函数、事件、变量与宏",
        badge: "★1 · UE5",
        keywords: "quickeventfunctioncreator qefc ue5 unreal blueprint plugin 虚幻 蓝图",
        url: "https://github.com/monkey-sking/QuickEventFunctionCreator"
      },
      {
        group: en ? "Evolution Nameplates (8)" : "演进铭牌带 (8)",
        title: "FabHelperScript",
        sub: en
          ? "Tampermonkey automation & UI enhancements for Epic Fab marketplace"
          : "Epic Fab 资产库免费入库自动化与多标签协同脚本",
        badge: "★5 · Userscript",
        keywords: "fabhelperscript fab tampermonkey ue5 epic userscript",
        url: "https://github.com/monkey-sking/FabHelperScript"
      },
      {
        group: en ? "Evolution Nameplates (8)" : "演进铭牌带 (8)",
        title: "MacMessageBackup",
        sub: en
          ? "Native macOS archiver backing up iMessage, SMS & calls to Gmail & Calendar"
          : "macOS 原生 iMessage、短信与通话记录 Gmail / 日历归档工具",
        badge: "★12 · macOS",
        keywords: "macmessagebackup imessage sms backup macos gmail 备份",
        url: "https://github.com/monkey-sking/MacMessageBackup"
      },
      {
        group: en ? "Evolution Nameplates (8)" : "演进铭牌带 (8)",
        title: "proximity-lock",
        sub: en
          ? "Zero-dependency Windows BLE proximity workstation auto-lock"
          : "零依赖 Windows 蓝牙近距离开自动锁屏工具",
        badge: "★4 · Windows",
        keywords: "proximity-lock windows ble bluetooth lock 蓝牙 锁屏",
        url: "https://github.com/monkey-sking/proximity-lock"
      },
      {
        group: en ? "Evolution Nameplates (8)" : "演进铭牌带 (8)",
        title: "TextGenie",
        sub: en
          ? "Multi-action macOS PopClip extension for translation, FX & CLI paths"
          : "macOS PopClip 多合一划词扩展（翻译、汇率、命令清洗与路径识别）",
        badge: "PopClip",
        keywords: "textgenie popclip macos translation 划词 翻译",
        url: "https://github.com/monkey-sking/TextGenie"
      },
      {
        group: en ? "Evolution Nameplates (8)" : "演进铭牌带 (8)",
        title: "EarFlow",
        sub: en
          ? "Zero-occlusion Chrome MV3 progressive listening & shadowing extension"
          : "零遮挡 Chrome MV3 渐进式精听、三遍追踪与跟读扩展（持续开发）",
        badge: en ? "Active Dev" : "持续开发",
        keywords: "earflow chrome mv3 listening shadowing 精听 跟读 听力",
        run: function () {
          closeCommandPalette();
          setEvolutionFilter("all");
          var el = document.getElementById("np-earflow");
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.classList.add("is-spotlight");
            setTimeout(function () {
              el.classList.remove("is-spotlight");
            }, 2000);
          }
        }
      },
      {
        group: en ? "Evolution Nameplates (8)" : "演进铭牌带 (8)",
        title: "ego-gemini-sidepanel",
        sub: en
          ? "Chrome / Chromium MV3 side-panel companion for Gemini Web"
          : "Chrome / Chromium MV3 轻量级 Gemini 侧边栏工作台扩展",
        badge: "Chrome MV3",
        keywords: "ego-gemini-sidepanel chrome mv3 gemini sidepanel 侧边栏",
        url: "https://github.com/monkey-sking/ego-gemini-sidepanel"
      },
      {
        group: en ? "Evolution Nameplates (8)" : "演进铭牌带 (8)",
        title: "chrome-quick-panel",
        sub: en
          ? "Keyboard-first Chrome MV3 quick-action & utility command panel"
          : "键盘优先的 Chrome MV3 快捷指令与高频效率面板扩展",
        badge: "Chrome MV3",
        keywords: "chrome-quick-panel chrome mv3 quick panel 快捷面板",
        url: "https://github.com/monkey-sking/chrome-quick-panel"
      },

      /* Ecosystem & Contact */
      {
        group: en ? "Studio & Contact" : "工坊生态与联络",
        title: en ? "ProcessZero Portal" : "ProcessZero 独立软件工坊官网",
        sub: "https://www.7caifei.com/",
        badge: "Portal ↗",
        keywords: "processzero portal studio 7caifei 官网 工坊",
        url: "https://www.7caifei.com/"
      },
      {
        group: en ? "Studio & Contact" : "工坊生态与联络",
        title: en ? "Engineering Blog" : "技术与随笔博客 · Engineering Blog",
        sub: "https://blog.7caifei.com/",
        badge: "Blog ↗",
        keywords: "blog essays engineering 博客 文章",
        url: "https://blog.7caifei.com/"
      },
      {
        group: en ? "Studio & Contact" : "工坊生态与联络",
        title: "GitHub (@monkey-sking)",
        sub: "https://github.com/monkey-sking",
        badge: "GitHub ↗",
        keywords: "github monkey-sking open source 开源",
        url: "https://github.com/monkey-sking"
      },
      {
        group: en ? "Studio & Contact" : "工坊生态与联络",
        title: "Email runking@7caifei.com",
        sub: en
          ? "Compose email to runking@7caifei.com (and copy address)"
          : "发送邮件至 runking@7caifei.com（同时复制地址）",
        badge: "MAILTO",
        keywords: "email mail contact runking@7caifei.com 邮箱 联系 邮件",
        run: function () {
          closeCommandPalette();
          copyEmailToClipboard();
          window.location.href = "mailto:runking@7caifei.com";
        }
      }
    ];
  }

  function fuzzyScore(query, haystack) {
    if (!query) return 1;
    var q = query.toLowerCase().trim();
    if (!q) return 1;
    var h = haystack.toLowerCase();

    /* Multi-token AND match + subsequence fallback */
    var tokens = q.split(/\s+/);
    var total = 0;
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var idx = h.indexOf(tok);
      if (idx !== -1) {
        total += idx === 0 ? 30 : 18;
      } else {
        /* Subsequence fuzzy check */
        var qi = 0;
        for (var hi = 0; hi < h.length && qi < tok.length; hi++) {
          if (h[hi] === tok[qi]) qi++;
        }
        if (qi === tok.length) {
          total += 6;
        } else {
          return 0;
        }
      }
    }
    return total;
  }

  function updateCommandInputPlaceholder() {
    var input = document.getElementById("cmdk-input");
    if (!input) return;
    input.placeholder =
      currentLang === "en"
        ? "Search 6 native apps, 6 agent repos, 8 tools, /ios-rescue/, or commands…"
        : "搜索 6 款原生器物、6 个 Agent 仓库、8 款演进工具或快捷指令…";
  }

  function executeCommandItem(item) {
    if (!item) return;
    if (typeof item.run === "function") {
      item.run();
      return;
    }
    if (item.url) {
      closeCommandPalette();
      if (item.sameTab) {
        window.location.href = item.url;
      } else {
        window.open(item.url, "_blank", "noopener,noreferrer");
      }
    }
  }

  function renderCommandResults() {
    var container = document.getElementById("cmdk-results");
    var input = document.getElementById("cmdk-input");
    if (!container || !input) return;

    var query = input.value || "";
    var registry = getCommandRegistry();
    var scored = [];

    registry.forEach(function (item) {
      var hay = [item.title, item.sub, item.badge, item.keywords, item.group].join(" ");
      var s = fuzzyScore(query, hay);
      if (s > 0) {
        scored.push({ item: item, score: s });
      }
    });

    if (query.trim()) {
      scored.sort(function (a, b) {
        return b.score - a.score;
      });
    }

    cmdkFilteredItems = scored.map(function (entry) {
      return entry.item;
    });

    if (cmdkSelectedIndex >= cmdkFilteredItems.length) {
      cmdkSelectedIndex = 0;
    }

    container.innerHTML = "";

    if (cmdkFilteredItems.length === 0) {
      var empty = document.createElement("div");
      empty.className = "cmdk-empty";
      empty.textContent =
        currentLang === "en"
          ? "No matching instruments, repositories, or commands."
          : "未找到匹配的器物、开源仓库或指令。";
      container.appendChild(empty);
      return;
    }

    var lastGroup = null;
    cmdkFilteredItems.forEach(function (item, idx) {
      if (!query.trim() && item.group !== lastGroup) {
        lastGroup = item.group;
        var grp = document.createElement("div");
        grp.className = "cmdk-group-label";
        grp.textContent = item.group;
        container.appendChild(grp);
      }

      var row = document.createElement("div");
      row.className = "cmdk-option" + (idx === cmdkSelectedIndex ? " is-selected" : "");
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", idx === cmdkSelectedIndex ? "true" : "false");

      var main = document.createElement("div");
      main.className = "cmdk-opt-main";

      var title = document.createElement("div");
      title.className = "cmdk-opt-title";
      title.textContent = item.title;

      var sub = document.createElement("div");
      sub.className = "cmdk-opt-sub";
      sub.textContent = item.sub;

      main.appendChild(title);
      main.appendChild(sub);

      var badge = document.createElement("span");
      badge.className = "cmdk-opt-badge";
      badge.textContent = item.badge;

      row.appendChild(main);
      row.appendChild(badge);

      row.addEventListener("mouseenter", function () {
        if (cmdkSelectedIndex !== idx) {
          cmdkSelectedIndex = idx;
          syncSelectedOptionDOM(false);
        }
      });

      row.addEventListener("click", function () {
        executeCommandItem(item);
      });

      container.appendChild(row);
    });

    syncSelectedOptionDOM(true);
  }

  function syncSelectedOptionDOM(scrollIntoView) {
    var container = document.getElementById("cmdk-results");
    if (!container) return;
    var rows = container.querySelectorAll(".cmdk-option");
    rows.forEach(function (r, i) {
      var active = i === cmdkSelectedIndex;
      r.classList.toggle("is-selected", active);
      r.setAttribute("aria-selected", active ? "true" : "false");
      if (active && scrollIntoView) {
        r.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function openCommandPalette() {
    var modal = document.getElementById("cmdk-modal");
    var input = document.getElementById("cmdk-input");
    if (!modal || !input) return;

    lastFocusedBeforeModal = document.activeElement;
    cmdkOpen = true;
    cmdkSelectedIndex = 0;
    modal.hidden = false;
    input.value = "";
    updateCommandInputPlaceholder();
    renderCommandResults();

    requestAnimationFrame(function () {
      input.focus();
    });
  }

  function closeCommandPalette() {
    var modal = document.getElementById("cmdk-modal");
    if (!modal) return;
    cmdkOpen = false;
    modal.hidden = true;
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
      lastFocusedBeforeModal.focus();
    }
  }

  function initCommandPalette() {
    var trigger = document.getElementById("cmdk-trigger");
    var modal = document.getElementById("cmdk-modal");
    var closeBtn = document.getElementById("cmdk-close");
    var input = document.getElementById("cmdk-input");

    if (trigger) {
      trigger.addEventListener("click", openCommandPalette);
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", closeCommandPalette);
    }
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) {
          closeCommandPalette();
        }
      });
    }
    if (input) {
      input.addEventListener("input", function () {
        cmdkSelectedIndex = 0;
        renderCommandResults();
      });
    }

    window.addEventListener("keydown", function (e) {
      /* ⌘K or Ctrl+K */
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        if (cmdkOpen) {
          closeCommandPalette();
        } else {
          openCommandPalette();
        }
        return;
      }

      if (!cmdkOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        closeCommandPalette();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (cmdkFilteredItems.length > 0) {
          cmdkSelectedIndex = (cmdkSelectedIndex + 1) % cmdkFilteredItems.length;
          syncSelectedOptionDOM(true);
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (cmdkFilteredItems.length > 0) {
          cmdkSelectedIndex =
            (cmdkSelectedIndex - 1 + cmdkFilteredItems.length) % cmdkFilteredItems.length;
          syncSelectedOptionDOM(true);
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (cmdkFilteredItems[cmdkSelectedIndex]) {
          executeCommandItem(cmdkFilteredItems[cmdkSelectedIndex]);
        }
      }
    });
  }
})();
