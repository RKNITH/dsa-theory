/* app.js — Main application controller */

(function(){
  'use strict';

  /* ── State ── */
  let syllabus    = [];
  let flatTopics  = [];  // [{chapterIdx, topicIdx, title, chapterId, color}]
  let currentTopic = null;
  let progress    = {};  // topicKey: true/false
  const STORAGE_KEY = 'dsa_master_progress';

  /* ── DOM refs ── */
  const heroScreen     = document.getElementById('heroScreen');
  const loadingScreen  = document.getElementById('loadingScreen');
  const appShell       = document.getElementById('appShell');
  const sidebarNav     = document.getElementById('sidebarNav');
  const chaptersGrid   = document.getElementById('chaptersOverview');
  const topicView      = document.getElementById('topicView');
  const chaptersOver   = document.getElementById('chaptersOverview');
  const breadcrumb     = document.getElementById('breadcrumb');
  const sidebarSearch  = document.getElementById('sidebarSearch');
  const ringFill       = document.getElementById('ringFill');
  const ringPct        = document.getElementById('ringPct');
  const loaderFill     = document.getElementById('loaderFill');
  const loaderText     = document.getElementById('loaderText');
  const themeToggle    = document.getElementById('themeToggle');
  const menuToggle     = document.getElementById('menuToggle');
  const sidebar        = document.getElementById('sidebar');
  const btnUseBuiltin  = document.getElementById('btnUseBuiltin');
  const pdfUpload      = document.getElementById('pdfUpload');
  const btnUploadNav   = document.getElementById('btnUploadNav');

  /* ── Init ── */
  function init(){
    loadProgress();
    Visualizer.initHeroCanvas();

    // Theme
    const saved = localStorage.getItem('dsa_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);

    themeToggle.addEventListener('click', toggleTheme);
    menuToggle.addEventListener('click', toggleSidebar);
    btnUseBuiltin.addEventListener('click', ()=> loadSyllabus(window.BUILTIN_SYLLABUS));
    btnUploadNav.addEventListener('click', ()=> pdfUpload.click());
    pdfUpload.addEventListener('change', handlePDFUpload);
    sidebarSearch.addEventListener('input', filterNav);
    document.getElementById('bcHome').addEventListener('click', showOverview);

    // Mobile sidebar overlay
    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    overlay.id = 'sidebarOverlay';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', toggleSidebar);
  }

  /* ── Theme ── */
  function toggleTheme(){
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('dsa_theme', next);
  }

  /* ── Sidebar toggle (mobile) ── */
  function toggleSidebar(){
    sidebar.classList.toggle('open');
    document.getElementById('sidebarOverlay').classList.toggle('show');
  }

  /* ── Progress ── */
  function loadProgress(){
    try { progress = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch(e){ progress={}; }
  }
  function saveProgress(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }
  function topicKey(t){ return `${t.chapterId}_${t.title}`; }
  function isDone(t){ return !!progress[topicKey(t)]; }
  function markDone(t, val){
    progress[topicKey(t)] = val;
    saveProgress();
    updateProgressUI();
    updateSidebarDots();
    updateChapterCards();
  }

  function updateProgressUI(){
    const total = flatTopics.length;
    const done  = flatTopics.filter(t=>isDone(t)).length;
    const pct   = total ? Math.round(done/total*100) : 0;
    const circumference = 2*Math.PI*26;
    ringFill.style.strokeDashoffset = circumference*(1 - pct/100);
    ringPct.textContent = pct + '%';
  }

  function updateSidebarDots(){
    flatTopics.forEach(t=>{
      const btn = document.querySelector(`[data-topic-key="${topicKey(t)}"]`);
      if(btn){
        const chk = btn.querySelector('.topic-check');
        if(chk) chk.style.opacity = isDone(t) ? '1' : '0';
        btn.classList.toggle('done', isDone(t));
      }
    });
  }

  function updateChapterCards(){
    syllabus.forEach((ch, ci)=>{
      const topics = flatTopics.filter(t=>t.chapterId===ch.id);
      const done = topics.filter(t=>isDone(t)).length;
      const bar = document.querySelector(`.chapter-card[data-chapter="${ch.id}"] .chapter-card-progress-fill`);
      if(bar) bar.style.width = (topics.length ? (done/topics.length*100) : 0) + '%';
    });
  }

  /* ── Load syllabus ── */
  function loadSyllabus(data){
    syllabus = data;
    flatTopics = [];
    data.forEach((ch, ci)=>{
      (ch.topics||[]).forEach((topic, ti)=>{
        flatTopics.push({ chapterIdx: ci, topicIdx: ti, title: topic, chapterId: ch.id, color: ch.color });
      });
    });

    showLoading();
    simulateLoad(()=>{
      hideHero();
      buildNav();
      buildChaptersOverview();
      updateProgressUI();
      showApp();
    });
  }

  /* ── Loading ── */
  function showLoading(){
    loadingScreen.style.display = 'flex';
    let pct = 0;
    const steps = ['Parsing syllabus…','Building navigation…','Loading content engine…','Preparing visualizations…','Almost ready…'];
    let si=0;
    const interval = setInterval(()=>{
      pct += 4 + Math.random()*8;
      if(pct>95) pct=95;
      loaderFill.style.width = pct + '%';
      if(si < steps.length-1 && pct > (si+1)*20){
        si++;
        loaderText.textContent = steps[si];
      }
    }, 80);
    loadingScreen._interval = interval;
  }

  function simulateLoad(cb){
    setTimeout(()=>{
      clearInterval(loadingScreen._interval);
      loaderFill.style.width = '100%';
      setTimeout(()=>{
        loadingScreen.style.display='none';
        cb();
      }, 300);
    }, 1800);
  }

  function hideHero(){ heroScreen.style.display='none'; }
  function showApp(){
    appShell.style.display='flex';
    appShell.classList.add('fade-in');
  }

  /* ── Build sidebar nav ── */
  function buildNav(){
    sidebarNav.innerHTML = '';
    syllabus.forEach((ch, ci)=>{
      const div = document.createElement('div');
      div.className = 'nav-chapter';
      div.innerHTML = `
        <button class="nav-chapter-btn" onclick="this.parentElement.classList.toggle('open')">
          <span>${ch.num}. ${ch.title}</span>
          <span class="nav-chapter-arrow">▶</span>
        </button>
        <div class="nav-topics">
          ${(ch.topics||[]).map((topic, ti)=>{
            const ft = flatTopics.find(t=>t.chapterId===ch.id && t.title===topic);
            const key = ft ? topicKey(ft) : '';
            return `<button class="nav-topic-btn ${isDone(ft)?'done':''}" data-topic-key="${key}"
              data-chapter-idx="${ci}" data-topic-idx="${ti}"
              onclick="App.selectTopic(${ci},${ti})">
              <span>${topic}</span>
              <span class="topic-check">✓</span>
            </button>`;
          }).join('')}
        </div>`;
      sidebarNav.appendChild(div);
    });
  }

  /* ── Chapters overview ── */
  function buildChaptersOverview(){
    const colors = syllabus.map(ch=>ch.color||'#00e5ff');
    chaptersGrid.innerHTML = `
      <div class="overview-header">
        <h1 class="overview-title">DSA Master Syllabus</h1>
        <p class="overview-sub">${flatTopics.length} topics across ${syllabus.length} chapters. Click any chapter to explore.</p>
      </div>
      <div class="chapters-grid">
        ${syllabus.map((ch,ci)=>`
          <div class="chapter-card" data-chapter="${ch.id}" style="--card-accent:${ch.color||'#00e5ff'}"
            onclick="App.openChapter(${ci})">
            <div class="chapter-card-num">Chapter ${ch.num}</div>
            <div class="chapter-card-title">${ch.title}</div>
            <div class="chapter-card-meta">
              <span class="chapter-card-count">${(ch.topics||[]).length} topics</span>
            </div>
            <div class="chapter-card-progress-bar">
              <div class="chapter-card-progress-fill" style="width:0%;background:${ch.color||'#00e5ff'}"></div>
            </div>
          </div>`).join('')}
      </div>`;
    chaptersOver.style.display='block';
    topicView.style.display='none';
    setTimeout(updateChapterCards, 100);
  }

  /* ── Show overview ── */
  function showOverview(){
    currentTopic = null;
    chaptersOver.style.display='block';
    topicView.style.display='none';
    setBreadcrumb([]);
    document.querySelectorAll('.nav-topic-btn').forEach(b=>b.classList.remove('active'));
  }

  /* ── Open chapter ── */
  function openChapter(ci){
    const ch = syllabus[ci];
    if(!ch) return;
    // Expand sidebar chapter
    const navChapters = sidebarNav.querySelectorAll('.nav-chapter');
    if(navChapters[ci]) navChapters[ci].classList.add('open');
    // Select first topic
    if(ch.topics && ch.topics.length>0) selectTopic(ci, 0);
  }

  /* ── Select & render topic ── */
  function selectTopic(ci, ti){
    const ch = syllabus[ci];
    if(!ch) return;
    const topicTitle = (ch.topics||[])[ti];
    if(!topicTitle) return;

    const ft = flatTopics.find(t=>t.chapterId===ch.id && t.title===topicTitle);
    currentTopic = ft;

    // Sidebar highlight
    document.querySelectorAll('.nav-topic-btn').forEach(b=>b.classList.remove('active'));
    const key = ft ? topicKey(ft) : '';
    const btn = document.querySelector(`[data-topic-key="${key}"]`);
    if(btn){ btn.classList.add('active'); btn.scrollIntoView({block:'nearest',behavior:'smooth'}); }

    // Expand chapter in sidebar
    const navChapters = sidebarNav.querySelectorAll('.nav-chapter');
    if(navChapters[ci]) navChapters[ci].classList.add('open');

    // Breadcrumb
    setBreadcrumb([
      { label: ch.title, action: ()=>openChapter(ci) },
      { label: topicTitle }
    ]);

    // Find prev/next
    const allTopics = flatTopics;
    const idx = allTopics.findIndex(t=>t.chapterId===ch.id && t.title===topicTitle);
    const prev = idx > 0 ? allTopics[idx-1] : null;
    const next = idx < allTopics.length-1 ? allTopics[idx+1] : null;

    // Build content
    const contentHTML = ContentEngine.buildTopicHTML(topicTitle, ch.color);
    const done = isDone(ft);

    topicView.innerHTML = `
      <div class="topic-header">
        <div class="topic-chapter-label">${ch.num}. ${ch.title}</div>
        <h1 class="topic-title">${topicTitle}</h1>
        <div class="topic-meta">
          <div class="complexity-badge">Time <strong>O(log n)</strong></div>
          <div class="complexity-badge">Space <strong>O(n)</strong></div>
          <button class="mark-done-btn ${done?'done':''}" id="markDoneBtn"
            onclick="App.toggleDone()">
            ${done ? '✓ Completed' : '○ Mark Complete'}
          </button>
        </div>
      </div>
      ${contentHTML}
      <div class="topic-nav-btns">
        ${prev ? `<button class="topic-nav-btn prev" onclick="App.selectTopic(${prev.chapterIdx},${prev.topicIdx})">${prev.title}</button>` : '<span></span>'}
        ${next ? `<button class="topic-nav-btn next" onclick="App.selectTopic(${next.chapterIdx},${next.topicIdx})">${next.title}</button>` : ''}
      </div>`;

    chaptersOver.style.display='none';
    topicView.style.display='block';
    topicView.classList.add('fade-in');
    window.scrollTo({top:0, behavior:'smooth'});

    // Wire tabs
    topicView.querySelectorAll('.tab-btn').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        topicView.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
        topicView.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('active'));
        btn.classList.add('active');
        const panel = topicView.querySelector(`[data-panel="${btn.dataset.tab}"]`);
        if(panel) panel.classList.add('active');
        // Attach viz when viz tab opened
        if(btn.dataset.tab==='viz'){
          const containerId = `vizContainer_${topicTitle.replace(/\s+/g,'_')}`;
          Visualizer.attachViz(topicTitle, containerId);
        }
      });
    });

    // Mobile: close sidebar
    if(window.innerWidth<=768){ sidebar.classList.remove('open'); document.getElementById('sidebarOverlay').classList.remove('show'); }
  }

  function toggleDone(){
    if(!currentTopic) return;
    const val = !isDone(currentTopic);
    markDone(currentTopic, val);
    const btn = document.getElementById('markDoneBtn');
    if(btn){ btn.textContent = val ? '✓ Completed' : '○ Mark Complete'; btn.classList.toggle('done',val); }
  }

  /* ── Breadcrumb ── */
  function setBreadcrumb(items){
    breadcrumb.innerHTML = `<span class="bc-item bc-home" id="bcHome" onclick="App.showOverview()">Home</span>`;
    items.forEach((item, i)=>{
      breadcrumb.innerHTML += `<span class="bc-sep">›</span>`;
      if(i < items.length-1 && item.action){
        const sp = document.createElement('span');
        sp.className='bc-item'; sp.textContent=item.label;
        sp.addEventListener('click', item.action);
        breadcrumb.appendChild(sp);
      } else {
        breadcrumb.innerHTML += `<span class="bc-item" style="color:var(--text)">${item.label}</span>`;
      }
    });
  }

  /* ── Search/filter ── */
  function filterNav(){
    const q = sidebarSearch.value.toLowerCase().trim();
    sidebarNav.querySelectorAll('.nav-chapter').forEach(ch=>{
      let anyVisible = false;
      ch.querySelectorAll('.nav-topic-btn').forEach(btn=>{
        const match = !q || btn.querySelector('span').textContent.toLowerCase().includes(q);
        btn.style.display = match ? '' : 'none';
        if(match) anyVisible=true;
      });
      ch.style.display = (!q || anyVisible) ? '' : 'none';
      if(q && anyVisible) ch.classList.add('open');
      if(!q) ch.classList.remove('open');
    });
  }

  /* ── PDF Upload ── */
  function handlePDFUpload(e){
    const file = e.target.files[0];
    if(!file) return;
    // PDF.js not loaded — parse filename and use built-in
    // In a real deployment, you'd load pdf.js from CDN
    const reader = new FileReader();
    reader.onload = function(){
      // Try to extract text using basic parsing
      // Since we can't use external CDN in this standalone build,
      // we use the built-in syllabus but acknowledge the upload
      alert(`PDF "${file.name}" received!\n\nNote: For full PDF parsing, host this site with internet access to load PDF.js.\n\nLoading built-in complete DSA syllabus instead.`);
      loadSyllabus(window.BUILTIN_SYLLABUS);
    };
    reader.readAsArrayBuffer(file);
    e.target.value='';
  }

  /* ── Expose public API ── */
  window.App = { selectTopic, openChapter, showOverview, toggleDone };

  /* ── Start ── */
  document.addEventListener('DOMContentLoaded', init);

})();
