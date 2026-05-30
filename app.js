const assets = {
  preview: "./assets/preview.png",
  shots: ["./assets/shot-1.png", "./assets/shot-2.png", "./assets/shot-3.png", "./assets/shot-4.png"],
};

const workflow = [
  { id: "script", label: "输入创意" },
  { id: "aiScript", label: "AI脚本生成" },
  { id: "shots", label: "AI分镜" },
  { id: "storyboard", label: "分镜图生成" },
  { id: "video", label: "生成视频" },
  { id: "compose", label: "自动合成" },
  { id: "preview", label: "成片预览" },
];

const appState = {
  view: "home",
  step: 0,
  prompt: "一个女孩穿梭在东京的夜晚，霓虹闪烁，科技感，电影质感",
  duration: 15,
  style: "电影感",
  script: null,
  shots: [],
  storyboards: [],
  clips: [],
  composeProgress: 0,
  activeFilter: "全部",
  isPlaying: false,
  toast: "",
};

const mockApi = {
  async generateScript({ prompt, duration, style }) {
    await delay(520);
    return {
      id: "script-001",
      title: "霓虹雨夜追光",
      description: prompt,
      duration,
      assetUrl: assets.preview,
      status: "ready",
      lines: [
        "镜头1（0-3秒）：东京街道远景，城市夜雾，霓虹灯闪烁。",
        "镜头2（3-7秒）：女孩走在街道上，背影掠过发光招牌。",
        "镜头3（7-11秒）：女孩脸部特写，眼神坚定，雨滴划过镜头。",
        "镜头4（11-15秒）：女孩转身回眸，镜头拉远，城市光影包围。",
      ],
      style,
    };
  },
  async generateShots(script) {
    await delay(520);
    return script.lines.map((line, index) => ({
      id: `shot-${index + 1}`,
      title: `镜头${index + 1}`,
      description: line.replace(/^镜头\d（.*?）：/, ""),
      duration: index === 0 ? 3 : 4,
      assetUrl: assets.shots[index],
      status: "ready",
    }));
  },
  async generateStoryboardImages(shots) {
    await delay(420);
    return shots.map((shot, index) => ({
      ...shot,
      id: `storyboard-${index + 1}`,
      title: `图${index + 1}`,
      status: "passed",
    }));
  },
  async generateVideoClips(storyboards) {
    const clips = [];
    for (const [index, board] of storyboards.entries()) {
      clips.push({ ...board, id: `clip-${index + 1}`, progress: 0, status: "generating" });
    }
    appState.clips = clips;
    render();

    for (let tick = 0; tick <= 100; tick += 10) {
      await delay(110);
      appState.clips = appState.clips.map((clip, index) => ({
        ...clip,
        progress: Math.min(100, tick + index * 8),
        status: tick + index * 8 >= 100 ? "ready" : "generating",
      }));
      render();
    }
    return appState.clips.map((clip) => ({ ...clip, progress: 100, status: "ready" }));
  },
  async composeVideo(clips) {
    appState.composeProgress = 0;
    render();
    for (const value of [12, 28, 46, 63, 78, 90, 100]) {
      await delay(220);
      appState.composeProgress = value;
      render();
    }
    return {
      id: "final-video-001",
      title: "霓虹雨夜追光",
      description: appState.prompt,
      duration: clips.reduce((sum, clip) => sum + clip.duration, 0),
      assetUrl: assets.preview,
      status: "ready",
    };
  },
};

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function setView(view, step = appState.step) {
  appState.view = view;
  appState.step = step;
  render();
  requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
}

async function startCreation() {
  setView("script", 0);
}

async function generateScript() {
  const input = document.querySelector("#promptInput");
  if (input) appState.prompt = input.value.trim() || appState.prompt;
  setToast("AI 正在生成脚本");
  appState.script = await mockApi.generateScript(appState);
  setView("script", 1);
}

async function goShots() {
  if (!appState.script) appState.script = await mockApi.generateScript(appState);
  setToast("AI 正在拆分镜头");
  appState.shots = await mockApi.generateShots(appState.script);
  setView("shots", 2);
}

async function goStoryboard() {
  if (!appState.shots.length) appState.shots = await mockApi.generateShots(appState.script);
  setToast("分镜图已生成");
  appState.storyboards = await mockApi.generateStoryboardImages(appState.shots);
  setView("storyboard", 3);
}

async function goVideo() {
  if (!appState.storyboards.length) appState.storyboards = await mockApi.generateStoryboardImages(appState.shots);
  setView("video", 4);
  appState.clips = await mockApi.generateVideoClips(appState.storyboards);
  setToast("4 段视频生成完成");
}

async function goCompose() {
  setView("compose", 5);
  await mockApi.composeVideo(appState.clips);
  setToast("自动合成完成");
}

function goPreview() {
  setView("preview", 6);
}

function setToast(message) {
  appState.toast = message;
  render();
  setTimeout(() => {
    if (appState.toast === message) {
      appState.toast = "";
      render();
    }
  }, 1400);
}

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function render() {
  document.querySelector("#app").innerHTML = `
    <div class="product-shell ${appState.view === "home" ? "home-mode" : ""}">
      ${renderSidebar()}
      <main class="main-stage">
        ${renderTopbar()}
        ${renderCurrentView()}
      </main>
      ${appState.toast ? `<div class="toast">${appState.toast}</div>` : ""}
    </div>
  `;
  bindEvents();
}

function renderSidebar() {
  const nav = [
    ["home", "首页"],
    ["script", "AI 创作"],
    ["center", "创作中心"],
    ["works", "我的作品"],
    ["market", "模型市场"],
    ["api", "API 管理"],
    ["account", "账户中心"],
  ];
  return `
    <aside class="sidebar">
      <button class="brand" data-nav="home" type="button">
        <span class="brand-mark"></span>
        <span>AI Video</span>
      </button>
      <nav class="side-nav">
        ${nav.map(([id, label]) => `<button class="${cx("nav-item", isNavActive(id) && "active")}" data-nav="${id}" type="button"><span class="nav-icon"></span>${label}</button>`).join("")}
      </nav>
      <div class="credit-card">
        <span>剩余额度</span>
        <strong>98,765</strong>
        <button class="primary small" type="button">充值</button>
      </div>
    </aside>
  `;
}

function isNavActive(id) {
  if (id === "script") return ["script", "shots", "storyboard", "video", "compose", "preview"].includes(appState.view);
  if (id === "center") return appState.view === "center";
  return appState.view === id;
}

function renderTopbar() {
  if (appState.view === "home") {
    return `
      <header class="topbar">
        <div></div>
        <div class="user-actions">
          <button class="circle-button" type="button">?</button>
          <button class="circle-button" type="button">铃</button>
          <span class="avatar"></span>
          <span>创作者</span>
        </div>
      </header>
    `;
  }

  return `
    <header class="topbar">
      <div class="stepper">
        ${workflow.map((item, index) => `
          <button class="${cx("step-item", index <= appState.step && "active", index === appState.step && "current")}" data-step="${index}" type="button">
            <span>${index + 1}</span>${item.label}
          </button>
        `).join("")}
      </div>
      <div class="user-actions">
        <button class="circle-button" type="button">?</button>
        <button class="circle-button" type="button">铃</button>
        <span class="avatar"></span>
      </div>
    </header>
  `;
}

function renderCurrentView() {
  const views = {
    home: renderHome,
    script: renderScript,
    shots: renderShots,
    storyboard: renderStoryboard,
    video: renderVideo,
    compose: renderCompose,
    preview: renderPreview,
    center: renderCenter,
    works: renderCenter,
    market: renderPlaceholder,
    api: renderPlaceholder,
    account: renderPlaceholder,
  };
  return (views[appState.view] || renderHome)();
}

function renderHome() {
  return `
    <section class="home-grid">
      <div class="hero-panel">
        <p class="eyebrow">AI 视频创作平台</p>
        <h1>用 AI 创造<br><span>惊艳世界</span>的视频</h1>
        <p class="hero-copy">从脚本到成片，只需一句话，1 分钟生成 15 秒精彩视频。</p>
        <div class="hero-actions">
          <button class="primary" data-action="start" type="button">开始创作</button>
          <button class="secondary" data-nav="preview" type="button">查看案例</button>
        </div>
        <div class="stats-row">
          <span><strong>10W+</strong>创作者</span>
          <span><strong>100W+</strong>作品数</span>
          <span><strong>99%</strong>好评率</span>
        </div>
      </div>
      <div class="home-preview">
        <img src="${assets.preview}" alt="霓虹雨夜视频预览">
        <div class="floating-status">生成中 75%</div>
      </div>
      <section class="panel wide">
        <div class="section-head"><h2>热门作品</h2><button class="text-button" type="button">更多</button></div>
        <div class="works-strip">
          ${renderWorkCard("霓虹雨夜追光", assets.preview, "00:15")}
          ${renderWorkCard("女装与海", assets.shots[0], "00:16")}
          ${renderWorkCard("未来世界", assets.shots[1], "00:15")}
          ${renderWorkCard("城市回眸", assets.shots[2], "00:15")}
        </div>
      </section>
      <section class="panel">
        <div class="section-head"><h2>支持的主流模型</h2></div>
        <div class="model-row">
          ${["Seedance", "Kling", "Veo", "Runway", "Pika"].map((name) => `<div class="model-pill"><span></span>${name}</div>`).join("")}
        </div>
      </section>
    </section>
  `;
}

function renderScript() {
  return `
    <section class="workspace two-col">
      <div class="panel control-panel">
        <h2>创意与脚本</h2>
        <label class="field-label" for="promptInput">创意描述</label>
        <textarea id="promptInput" maxlength="220">${appState.prompt}</textarea>
        <div class="choice-block">
          <span>视频时长</span>
          <div class="segmented">
            ${[15, 30, 60].map((value) => `<button class="${appState.duration === value ? "active" : ""}" data-duration="${value}" type="button">${value}秒</button>`).join("")}
          </div>
        </div>
        <div class="choice-block">
          <span>视频风格</span>
          <div class="tag-row">
            ${["电影感", "动漫风", "写实风", "赛博朋克", "3D卡通"].map((style) => `<button class="${appState.style === style ? "active" : ""}" data-style="${style}" type="button">${style}</button>`).join("")}
          </div>
        </div>
        <button class="primary full" data-action="generate-script" type="button">生成脚本</button>
      </div>
      <div class="panel result-panel">
        <div class="section-head"><h2>生成结果</h2><span>${appState.duration}秒</span></div>
        ${appState.script ? `
          <div class="script-box">
            ${appState.script.lines.map((line) => `<p>${line}</p>`).join("")}
          </div>
          <button class="primary full" data-action="go-shots" type="button">下一步：生成分镜</button>
        ` : `<div class="empty-box">填写创意后点击生成脚本，AI 会自动拆成 4 个镜头。</div>`}
      </div>
    </section>
    ${renderModelBar()}
  `;
}

function renderShots() {
  const shots = appState.shots.length ? appState.shots : fallbackShots();
  return `
    <section class="workspace">
      <div class="panel">
        <div class="section-head"><h2>AI 分镜</h2><span>共4个镜头</span></div>
        <div class="shot-list">
          ${shots.map((shot) => renderShotRow(shot)).join("")}
        </div>
        <button class="primary full" data-action="go-storyboard" type="button">下一步：生成分镜图</button>
      </div>
    </section>
  `;
}

function renderStoryboard() {
  const boards = appState.storyboards.length ? appState.storyboards : fallbackShots();
  return `
    <section class="workspace">
      <div class="panel">
        <div class="section-head"><h2>生成分镜图</h2><span>根据分镜生成高质量分镜图</span></div>
        <div class="storyboard-grid">
          ${boards.map((board, index) => `
            <article class="board-card">
              <img src="${board.assetUrl}" alt="${board.title}">
              <p>${index + 1}. ${board.description}</p>
              <div class="mini-actions">
                <button type="button" data-action="regenerate">重新生成</button>
                <button type="button" data-action="download">下载</button>
              </div>
            </article>
          `).join("")}
        </div>
        <button class="primary full" data-action="go-video" type="button">全部通过，生成视频</button>
      </div>
    </section>
  `;
}

function renderVideo() {
  const clips = appState.clips.length ? appState.clips : fallbackShots().map((shot) => ({ ...shot, progress: 0 }));
  return `
    <section class="workspace">
      <div class="panel">
        <div class="section-head"><h2>生成视频</h2><span>预计总时长：15秒</span></div>
        <div class="clip-list">
          ${clips.map((clip) => `
            <article class="clip-row">
              <img src="${clip.assetUrl}" alt="${clip.title}">
              <div>
                <strong>${clip.title}：${clip.description}</strong>
                <div class="progress-track"><span style="width:${clip.progress || 0}%"></span></div>
              </div>
              <b>${clip.duration}秒</b>
            </article>
          `).join("")}
        </div>
        <div class="footer-actions">
          <span>正在生成视频片段...</span>
          <button class="secondary" type="button">取消生成</button>
          <button class="primary" data-action="go-compose" type="button">继续自动合成</button>
        </div>
      </div>
    </section>
  `;
}

function renderCompose() {
  const checks = ["视频片段生成完成", "正在自动拼接", "添加转场效果", "添加背景音乐", "生成字幕（可选）"];
  return `
    <section class="workspace compose-wrap">
      <div class="panel compose-panel">
        <div class="circle-progress" style="--value:${appState.composeProgress}">
          <span>${appState.composeProgress}%</span>
        </div>
        <h2>正在自动拼接视频片段...</h2>
        <div class="check-list">
          ${checks.map((item, index) => `<p class="${appState.composeProgress >= (index + 1) * 18 ? "done" : ""}"><span></span>${item}</p>`).join("")}
        </div>
        <div class="footer-actions center">
          <span>预计剩余时间：${Math.max(0, 10 - Math.round(appState.composeProgress / 10))}秒</span>
          <button class="primary" data-action="go-preview" type="button">查看成片</button>
        </div>
      </div>
    </section>
  `;
}

function renderPreview() {
  return `
    <section class="workspace preview-grid">
      <div class="panel player-panel">
        <div class="video-frame">
          <img src="${assets.preview}" alt="成片预览">
          <div class="player-bar">
            <button data-action="play" type="button">${appState.isPlaying ? "暂停" : "播放"}</button>
            <span>00:00 / 00:15</span>
            <button type="button">全屏</button>
          </div>
        </div>
        <div class="preview-actions">
          <button class="primary" data-action="download" type="button">下载</button>
          <button class="secondary" data-action="remix" type="button">一键同款</button>
          <button class="secondary" data-nav="script" type="button">重新编辑</button>
          <button class="secondary" data-action="share" type="button">分享</button>
        </div>
      </div>
      <div class="panel info-panel">
        <h2>视频信息</h2>
        <dl>
          <dt>标题</dt><dd>霓虹雨夜追光</dd>
          <dt>时长</dt><dd>15秒</dd>
          <dt>风格</dt><dd>${appState.style}</dd>
          <dt>分辨率</dt><dd>1080P</dd>
          <dt>生成时间</dt><dd>2026-05-30 16:30</dd>
        </dl>
        <button class="primary full" data-nav="center" type="button">进入创作中心</button>
      </div>
    </section>
  `;
}

function renderCenter() {
  const filters = ["全部", "已完成", "生成中", "草稿"];
  const works = [
    ["霓虹雨夜追光", assets.preview, "已完成", "2026-05-30"],
    ["城市远景", assets.shots[0], "已完成", "2026-05-30"],
    ["街道背影", assets.shots[1], "生成中", "2026-05-30"],
    ["雨夜特写", assets.shots[2], "草稿", "2026-05-30"],
    ["回眸镜头", assets.shots[3], "已完成", "2026-05-30"],
  ];
  const visible = appState.activeFilter === "全部" ? works : works.filter((item) => item[2] === appState.activeFilter);
  return `
    <section class="center-layout">
      <div class="panel">
        <div class="section-head">
          <h2>我的创作中心</h2>
          <div class="filter-tabs">
            ${filters.map((filter) => `<button class="${appState.activeFilter === filter ? "active" : ""}" data-filter="${filter}" type="button">${filter}</button>`).join("")}
          </div>
        </div>
        <div class="works-grid">
          ${visible.map(([title, image, status, date]) => `
            <article class="work-card">
              <img src="${image}" alt="${title}">
              <span>${status}</span>
              <h3>${title}</h3>
              <p>${date}</p>
            </article>
          `).join("")}
          <button class="new-card" data-action="start" type="button"><b>+</b>新建项目</button>
        </div>
      </div>
    </section>
  `;
}

function renderPlaceholder() {
  return `
    <section class="workspace">
      <div class="panel placeholder">
        <h2>模块预留</h2>
        <p>这里是后续接入真实业务功能的入口，当前 Demo 重点展示 AI 视频创作主流程。</p>
        <button class="primary" data-action="start" type="button">回到创作流程</button>
      </div>
    </section>
  `;
}

function renderModelBar() {
  return `
    <section class="model-bar panel">
      <h2>模型选择</h2>
      <div class="model-cards">
        ${[
          ["Seedance", "高质量，适合电影级画面"],
          ["Kling 1.6", "动态优秀，镜头运动自然"],
          ["HappyHorse", "色彩丰富，风格多样"],
          ["Veo 2", "Google 最新视频模型"],
          ["Runway Gen-3", "擅长真实感和细节"],
        ].map((item, index) => `<button class="${index === 0 ? "active" : ""}" type="button"><span></span><strong>${item[0]}</strong><small>${item[1]}</small></button>`).join("")}
      </div>
    </section>
  `;
}

function renderShotRow(shot) {
  return `
    <article class="shot-row">
      <img src="${shot.assetUrl}" alt="${shot.title}">
      <div>
        <h3>${shot.title}</h3>
        <p>${shot.description}</p>
        <span>时长：${shot.duration}秒</span>
      </div>
      <div class="icon-actions">
        <button data-action="edit" type="button">编辑</button>
        <button data-action="rewrite" type="button">重写</button>
      </div>
    </article>
  `;
}

function renderWorkCard(title, image, time) {
  return `
    <article class="mini-work">
      <img src="${image}" alt="${title}">
      <span>${time}</span>
      <p>${title}</p>
    </article>
  `;
}

function fallbackShots() {
  return [
    { id: "fallback-1", title: "镜头1", description: "东京街道远景，城市夜雾，霓虹灯闪烁", duration: 3, assetUrl: assets.shots[0], status: "ready" },
    { id: "fallback-2", title: "镜头2", description: "女孩走在街道上，背景是霓虹灯牌", duration: 4, assetUrl: assets.shots[1], status: "ready" },
    { id: "fallback-3", title: "镜头3", description: "女孩脸部特写，眼神坚定", duration: 4, assetUrl: assets.shots[2], status: "ready" },
    { id: "fallback-4", title: "镜头4", description: "女孩转身回眸，镜头拉远", duration: 4, assetUrl: assets.shots[3], status: "ready" },
  ];
}

function bindEvents() {
  document.querySelectorAll("[data-nav]").forEach((button) => {
    button.addEventListener("click", () => {
      const view = button.dataset.nav;
      if (view === "script") setView("script", 0);
      else if (view === "preview") setView("preview", 6);
      else setView(view);
    });
  });
  document.querySelectorAll("[data-duration]").forEach((button) => {
    button.addEventListener("click", () => {
      appState.duration = Number(button.dataset.duration);
      render();
    });
  });
  document.querySelectorAll("[data-style]").forEach((button) => {
    button.addEventListener("click", () => {
      appState.style = button.dataset.style;
      render();
    });
  });
  document.querySelectorAll("[data-step]").forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.step);
      const view = workflow[index].id === "aiScript" ? "script" : workflow[index].id;
      setView(view, index);
    });
  });
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      appState.activeFilter = button.dataset.filter;
      render();
    });
  });
  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", handleAction);
  });
}

async function handleAction(event) {
  const action = event.currentTarget.dataset.action;
  const actions = {
    start: startCreation,
    "generate-script": generateScript,
    "go-shots": goShots,
    "go-storyboard": goStoryboard,
    "go-video": goVideo,
    "go-compose": goCompose,
    "go-preview": goPreview,
    regenerate: () => setToast("已重新生成当前分镜图"),
    download: () => setToast("下载任务已创建"),
    share: async () => {
      try {
        await navigator.clipboard.writeText(`AI Video 作品：${appState.prompt}`);
        setToast("分享文案已复制");
      } catch {
        setToast("分享文案已准备");
      }
    },
    remix: () => {
      setView("script", 0);
      setToast("已带入原提示词");
    },
    play: () => {
      appState.isPlaying = !appState.isPlaying;
      render();
    },
    edit: () => setToast("镜头编辑面板预留"),
    rewrite: () => setToast("AI 已重写镜头描述"),
  };
  if (actions[action]) await actions[action]();
}

render();
