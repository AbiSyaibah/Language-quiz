
// ─── STATE ───────────────────────────────────────────────────────────────
let allWords = [];
let currentFilter = 'all';
let pendingWords = [];
let srsMode = false;
let currentSort = 'priority';

// ─── SUPABASE HELPERS ────────────────────────────────────────────────────
function getConfig() {
  let url = localStorage.getItem('sb_url') || '';
  let key = localStorage.getItem('sb_key') || '';
  // Remove any accidental whitespace/spaces
  url = url.replace(/\s+/g, '');
  key = key.replace(/\s+/g, '');
  return { url, key };
}
function saveSettings() {
  localStorage.setItem('sb_url', document.getElementById('sb-url').value.trim());
  localStorage.setItem('sb_key', document.getElementById('sb-key').value.trim());
}
function loadSettings() {
  const c = getConfig();
  if (c.url) document.getElementById('sb-url').value = c.url;
  if (c.key) document.getElementById('sb-key').value = c.key;
}

async function sbFetch(path, options = {}) {
  const { url, key } = getConfig();
  if (!url || !key) throw new Error('Supabase not configured. Go to Settings first.');
  const res = await fetch(url + '/rest/v1' + path, {
    ...options,
    headers: {
      'apikey': key,
      'Authorization': 'Bearer ' + key,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation',
      ...(options.headers || {})
    }
  });
  if (!res.ok) {
    let err = {};
    try {
      const errText = await res.text();
      err = JSON.parse(errText);
    } catch(e) {}
    throw new Error(err.message || err.details || `HTTP ${res.status}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// ─── NAV ─────────────────────────────────────────────────────────────────
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => {
    if (b.textContent.toLowerCase().includes(name.slice(0,3))) b.classList.add('active');
  });
  if (name === 'vocab') loadWords();
}

// ─── LOAD VOCABULARY ─────────────────────────────────────────────────────
async function loadWords() {
  try {
    const data = await sbFetch('/vocabulary?order=created_at.desc&select=*');
    allWords = data || [];
    
    // Auto-detect SRS mode: check if any loaded word has srs_stage defined
    if (allWords.length > 0) {
      srsMode = ('srs_stage' in allWords[0]);
    } else {
      // If table is empty, try a test select to see if column exists
      try {
        await sbFetch('/vocabulary?select=srs_stage&limit=1');
        srsMode = true;
      } catch(testErr) {
        srsMode = false;
      }
    }
    
    // Update UI based on SRS mode
    updateSrsUi();
    updateStats();
    renderWords();
  } catch(e) {
    if (e.message.includes('not configured')) {
      document.getElementById('word-grid').innerHTML = `<div class="empty"><div class="empty-icon">⚙</div><div class="empty-text">Supabase not connected</div><div class="empty-sub">Go to <strong>Settings</strong> to enter your credentials</div></div>`;
    } else {
      toast('Error loading: ' + e.message, 'error');
    }
  }
}

function updateSrsUi() {
  const banner = document.getElementById('srs-upgrade-banner');
  const dueFilterBtn = document.getElementById('filter-btn-due');
  const knownFilterBtn = document.getElementById('filter-btn-known');
  const sortSelect = document.getElementById('sort-select');
  const sortPriorityOpt = document.getElementById('sort-opt-priority');
  
  if (srsMode) {
    if (banner) banner.style.display = 'none';
    if (dueFilterBtn) dueFilterBtn.style.display = 'inline-block';
    if (knownFilterBtn) knownFilterBtn.innerHTML = 'Mastered 🏆';
    if (sortPriorityOpt) sortPriorityOpt.disabled = false;
  } else {
    if (banner) banner.style.display = 'flex';
    if (dueFilterBtn) dueFilterBtn.style.display = 'none';
    if (knownFilterBtn) knownFilterBtn.innerHTML = 'Known ✓';
    if (sortPriorityOpt) sortPriorityOpt.disabled = true;
    if (currentSort === 'priority') {
      currentSort = 'newest';
      if (sortSelect) sortSelect.value = 'newest';
    }
  }
}

function updateStats() {
  if (srsMode) {
    const total = allWords.length;
    const mastered = allWords.filter(w => (w.srs_stage || 0) >= 5).length;
    const learning = total - mastered;
    
    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-known').textContent = mastered;
    document.getElementById('stat-known').previousElementSibling.textContent = 'Mastered 🏆';
    document.getElementById('stat-learning').textContent = learning;
    document.getElementById('stat-learning').previousElementSibling.textContent = 'Learning 🌱';
  } else {
    const total = allWords.length;
    const known = allWords.filter(w => w.is_known).length;
    const learning = total - known;
    
    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-known').textContent = known;
    document.getElementById('stat-known').previousElementSibling.textContent = 'Known';
    document.getElementById('stat-learning').textContent = learning;
    document.getElementById('stat-learning').previousElementSibling.textContent = 'Learning';
  }
}

function getPriorityScore(w) {
  if (!srsMode) return 0;
  
  const stage = w.srs_stage || 0;
  if (stage >= 5) return -100; // Mastered words get lowest priority
  
  const nextReview = w.next_review_at ? new Date(w.next_review_at) : new Date();
  const now = new Date();
  
  if (nextReview <= now) {
    // Overdue! Return positive score proportional to how long it has been overdue
    const msOverdue = now - nextReview;
    return 1000 + msOverdue;
  } else {
    // In learning but not due yet
    const msToReview = nextReview - now;
    return 100 - (msToReview / (1000 * 60 * 60 * 24));
  }
}

function renderWords() {
  let sorted = [...allWords];
  
  if (currentSort === 'priority' && srsMode) {
    sorted.sort((a, b) => getPriorityScore(b) - getPriorityScore(a));
  } else if (currentSort === 'newest') {
    sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  } else if (currentSort === 'alpha') {
    sorted.sort((a, b) => a.word.localeCompare(b.word));
  }

  const q = document.getElementById('search-input').value.toLowerCase();
  let filtered = sorted.filter(w => {
    const matchSearch = !q || w.word.toLowerCase().includes(q) || (w.meaning||'').toLowerCase().includes(q);
    
    let matchFilter = true;
    if (srsMode) {
      const isDue = (w.srs_stage || 0) < 5 && (!w.next_review_at || new Date(w.next_review_at) <= new Date());
      if (currentFilter === 'due') matchFilter = isDue;
      else if (currentFilter === 'learning') matchFilter = (w.srs_stage || 0) < 5;
      else if (currentFilter === 'known') matchFilter = (w.srs_stage || 0) >= 5;
    } else {
      if (currentFilter === 'learning') matchFilter = !w.is_known;
      else if (currentFilter === 'known') matchFilter = w.is_known;
    }
    
    return matchSearch && matchFilter;
  });

  const grid = document.getElementById('word-grid');
  if (!filtered.length) {
    grid.innerHTML = `<div class="empty"><div class="empty-icon">🔍</div><div class="empty-text">No words found</div><div class="empty-sub">Try a different search or filter</div></div>`;
    return;
  }

  grid.innerHTML = filtered.map(w => {
    if (srsMode) {
      const stage = w.srs_stage || 0;
      const isDue = stage < 5 && (!w.next_review_at || new Date(w.next_review_at) <= new Date());
      
      const stages = [
        { name: 'New 🌱', class: 'srs-stage-0' },
        { name: 'Bronze 🥉', class: 'srs-stage-1' },
        { name: 'Silver 🥈', class: 'srs-stage-2' },
        { name: 'Gold 🥇', class: 'srs-stage-3' },
        { name: 'Platinum 💎', class: 'srs-stage-4' },
        { name: 'Mastered 🏆', class: 'srs-stage-5' }
      ];
      const stageInfo = stages[Math.min(5, Math.max(0, stage))];
      
      let dotsHtml = '';
      for (let d = 1; d <= 5; d++) {
        dotsHtml += `<div class="srs-dot ${d <= stage ? 'active' : ''} ${stage >= 5 ? 'mastered' : ''}"></div>`;
      }
      
      return `
        <div class="word-card ${stage >= 5 ? 'mastered' : ''} ${isDue ? 'due' : ''}" id="card-${w.id}" onclick="toggleCardFlip(this)">
          <div class="card-inner">
            <!-- FRONT -->
            <div class="card-front">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; width:100%;">
                <div>
                  <span class="word-title">${escHtml(w.word)}</span>
                  ${w.part_of_speech ? `<span class="word-pos">${escHtml(w.part_of_speech)}</span>` : ''}
                </div>
                <div style="display:flex; flex-direction:column; align-items:flex-end; gap:0.3rem;">
                  <span class="srs-badge ${stageInfo.class}">${stageInfo.name}</span>
                  ${isDue ? '<span class="review-due-indicator">Due</span>' : ''}
                </div>
              </div>
              
              <div style="margin-top:0.8rem; width:100%;">
                <div class="srs-dots" title="Leitner Stage ${stage}/5">${dotsHtml}</div>
              </div>
              
              <div style="margin: auto 0; text-align: center; width: 100%;">
                <span style="font-family:'DM Mono', monospace; font-size:0.6rem; color:var(--muted); text-transform:uppercase; letter-spacing:0.08em; display:block; opacity:0.65;">Click to Reveal ↺</span>
              </div>

              <div class="word-footer" style="width: 100%;">
                <span class="word-date" style="font-family: 'DM Mono', monospace; font-size: 0.65rem; color: var(--muted); font-weight: 500;">
                  ${stage >= 5 ? '🏆 Mastered' : formatReviewTime(w.next_review_at)}
                </span>
                <span class="word-date">${formatDate(w.created_at)}</span>
              </div>
            </div>

            <!-- BACK -->
            <div class="card-back">
              <div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom:1px dashed var(--border); padding-bottom:0.4rem;">
                <div>
                  <span class="word-title" style="font-size:1.1rem;">${escHtml(w.word)}</span>
                  ${w.part_of_speech ? `<span class="word-pos" style="font-size:0.6rem;">${escHtml(w.part_of_speech)}</span>` : ''}
                </div>
                <span class="srs-badge ${stageInfo.class}" style="font-size:0.58rem; padding:0.15rem 0.5rem;">${stageInfo.name}</span>
              </div>

              <div style="flex:1; display:flex; flex-direction:column; justify-content:center; gap:0.4rem; margin-top:0.4rem; overflow:hidden; width:100%;">
                <div class="word-meaning">${escHtml(w.meaning)}</div>
                ${w.example ? `<div class="word-example">"${escHtml(w.example)}"</div>` : ''}
              </div>

              <div class="card-actions-circle" style="width:100%;">
                ${stage < 5 ? `
                  <button class="circle-btn circle-btn-forgot" onclick="event.stopPropagation(); submitSrsReview(${w.id}, false)" title="Forgot (Reset to Stage 0)">✗</button>
                  <button class="circle-btn circle-btn-got-it" onclick="event.stopPropagation(); submitSrsReview(${w.id}, true)" title="Got it! (Level Up)">✓</button>
                ` : `
                  <button class="circle-btn circle-btn-study-again" onclick="event.stopPropagation(); submitSrsReview(${w.id}, false)" title="Reset to active study deck">🔄 Study Again</button>
                `}
              </div>
            </div>
          </div>
        </div>
      `;
    } else {
      return `
        <div class="word-card ${w.is_known ? 'known' : ''}" id="card-${w.id}" onclick="toggleCardFlip(this)">
          <div class="card-inner">
            <!-- FRONT -->
            <div class="card-front">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; width:100%;">
                <div>
                  <span class="word-title">${escHtml(w.word)}</span>
                  ${w.part_of_speech ? `<span class="word-pos">${escHtml(w.part_of_speech)}</span>` : ''}
                </div>
                <span class="word-badge" style="background: ${w.is_known ? 'var(--sage-light)' : 'var(--amber-pale)'}; color: ${w.is_known ? 'var(--sage)' : 'var(--amber)'};">
                  ${w.is_known ? '✓ Known' : 'Learning'}
                </span>
              </div>
              
              <div style="margin: auto 0; text-align: center; width: 100%;">
                <span style="font-family:'DM Mono', monospace; font-size:0.6rem; color:var(--muted); text-transform:uppercase; letter-spacing:0.08em; display:block; opacity:0.65;">Click to Reveal ↺</span>
              </div>

              <div class="word-footer" style="width: 100%;">
                <span class="word-date">${formatDate(w.created_at)}</span>
              </div>
            </div>

            <!-- BACK -->
            <div class="card-back">
              <div style="display:flex; justify-content:space-between; align-items:center; width:100%; border-bottom:1px dashed var(--border); padding-bottom:0.4rem;">
                <div>
                  <span class="word-title" style="font-size:1.1rem;">${escHtml(w.word)}</span>
                  ${w.part_of_speech ? `<span class="word-pos" style="font-size:0.6rem;">${escHtml(w.part_of_speech)}</span>` : ''}
                </div>
                <span class="word-badge" style="font-size:0.58rem; padding:0.15rem 0.5rem; background: ${w.is_known ? 'var(--sage-light)' : 'var(--amber-pale)'}; color: ${w.is_known ? 'var(--sage)' : 'var(--amber)'};">
                  ${w.is_known ? '✓ Known' : 'Learning'}
                </span>
              </div>

              <div style="flex:1; display:flex; flex-direction:column; justify-content:center; gap:0.4rem; margin-top:0.4rem; overflow:hidden; width:100%;">
                <div class="word-meaning">${escHtml(w.meaning)}</div>
                ${w.example ? `<div class="word-example">"${escHtml(w.example)}"</div>` : ''}
              </div>

              <div class="card-actions-circle" style="width:100%;">
                <button class="circle-btn circle-btn-classic ${w.is_known ? 'active' : ''}" onclick="event.stopPropagation(); toggleKnown(${w.id}, ${w.is_known})" title="${w.is_known ? 'Mark as learning' : 'Mark as known'}">
                  ✓
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }
  }).join('');
}

function toggleCardFlip(cardElement) {
  cardElement.classList.toggle('flipped');
}

function filterWords() { renderWords(); }
function setFilter(f, btn) {
  currentFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderWords();
}

function changeSort(val) {
  currentSort = val;
  renderWords();
}

async function toggleKnown(id, currentState) {
  const newState = !currentState;
  try {
    await sbFetch(`/vocabulary?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_known: newState })
    });
    const w = allWords.find(x => x.id === id);
    if (w) w.is_known = newState;
    updateStats();
    renderWords();
    toast(newState ? 'Marked as known ✓' : 'Back to learning', 'success');
  } catch(e) {
    toast('Could not update: ' + e.message, 'error');
  }
}

function formatReviewTime(iso) {
  if (!iso) return 'Due now';
  const next = new Date(iso);
  const now = new Date();
  const diffMs = next - now;
  
  if (diffMs <= 0) {
    const overdueMs = now - next;
    const hours = Math.floor(overdueMs / (1000 * 60 * 60));
    if (hours < 1) return 'Review Due Now 🔴';
    if (hours < 24) return `Review Overdue (${hours}h ago) 🔴`;
    const days = Math.floor(hours / 24);
    return `Review Overdue (${days}d ago) 🔴`;
  } else {
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    if (hours < 1) {
      const mins = Math.floor(diffMs / (1000 * 60));
      return `Review in ${mins}m`;
    }
    if (hours < 24) return `Review in ${hours}h`;
    const days = Math.floor(hours / 24);
    return `Review in ${days}d`;
  }
}

async function submitSrsReview(id, success) {
  const w = allWords.find(x => x.id === id);
  if (!w) return;
  
  const currentStage = w.srs_stage || 0;
  let newStage = currentStage;
  let nextReview = new Date();
  
  if (success) {
    newStage = Math.min(5, currentStage + 1);
    const intervals = [
      4 * 60 * 60 * 1000,      // Stage 1: 4 hours
      24 * 60 * 60 * 1000,     // Stage 2: 24 hours (1 day)
      3 * 24 * 60 * 60 * 1000,  // Stage 3: 3 days
      7 * 24 * 60 * 60 * 1000,  // Stage 4: 7 days (1 week)
      30 * 24 * 60 * 60 * 1000 // Stage 5: 30 days (1 month)
    ];
    const nowMs = new Date().getTime();
    const intervalMs = intervals[Math.min(4, newStage - 1)];
    nextReview = new Date(nowMs + intervalMs);
  } else {
    newStage = 0;
    nextReview = new Date();
  }
  
  try {
    const payload = {
      srs_stage: newStage,
      next_review_at: nextReview.toISOString(),
      last_reviewed_at: new Date().toISOString()
    };
    
    await sbFetch(`/vocabulary?id=eq.${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    });
    
    w.srs_stage = newStage;
    w.next_review_at = payload.next_review_at;
    w.last_reviewed_at = payload.last_reviewed_at;
    
    updateStats();
    renderWords();
    
    if (!success) {
      toast(`Word reset to study deck 🌱`, 'info');
    } else {
      const stageNames = ['New', 'Bronze 🥉', 'Silver 🥈', 'Gold 🥇', 'Platinum 💎', 'Mastered 🏆'];
      toast(`Leitner box upgraded to ${stageNames[newStage]}!`, 'success');
    }
  } catch(e) {
    toast('Could not submit review: ' + e.message, 'error');
  }
}

// ─── UPLOAD ───────────────────────────────────────────────────────────────
const dropZone = document.getElementById('drop-zone');
dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('dragover'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('dragover'); handleFile(e.dataTransfer.files[0]); });

function handleFile(file) {
  if (!file) return;
  if (!file.name.endsWith('.json')) { toast('Please upload a .json file', 'error'); return; }
  const reader = new FileReader();
  reader.onload = e => {
    try {
      let raw = e.target.result;
      let data;
      try {
        data = JSON.parse(raw);
      } catch(e1) {
        // If failed, try to sanitize comments/smart quotes/whitespaces first
        raw = sanitizeJsonStrings(raw);
        data = JSON.parse(raw);
      }
      if (!Array.isArray(data)) throw new Error('JSON must be an array');
      pendingWords = data.filter(d => d && typeof d === 'object' && d.word && d.meaning);
      if (!pendingWords.length) throw new Error('No valid entries found (need "word" and "meaning" fields)');

      document.getElementById('json-preview').style.display = 'block';
      document.getElementById('json-preview').textContent = JSON.stringify(data.slice(0, 3), null, 2) + (data.length > 3 ? '\n  ... ' + (data.length - 3) + ' more entries' : '');
      document.getElementById('upload-status').textContent = `✓ Found ${pendingWords.length} valid word(s)`;
      document.getElementById('upload-btn').disabled = false;

      // Preview table
      const wrap = document.getElementById('preview-table-wrap');
      const preview = pendingWords.slice(0, 5);
      wrap.innerHTML = `<table class="preview-table">
        <thead><tr><th>Word</th><th>Meaning</th><th>Example</th></tr></thead>
        <tbody>${preview.map(w => `<tr>
          <td>${escHtml(w.word)}</td>
          <td>${escHtml(w.meaning).slice(0,60)}${w.meaning.length>60?'…':''}</td>
          <td style="color:var(--muted);font-style:italic">${w.example ? escHtml(w.example).slice(0,50)+'…' : '—'}</td>
        </tr>`).join('')}</tbody>
      </table>${pendingWords.length > 5 ? `<p style="font-size:0.75rem;color:var(--muted);margin-top:0.5rem">and ${pendingWords.length-5} more…</p>` : ''}`;
    } catch(err) {
      toast('Invalid JSON: ' + err.message, 'error');
    }
  };
  reader.readAsText(file);
}

async function uploadWords() {
  if (!pendingWords.length) return;
  const btn = document.getElementById('upload-btn');
  const label = document.getElementById('upload-btn-label');
  btn.disabled = true;
  label.innerHTML = '<span class="loading-spinner"></span> Uploading…';

  const progressWrap = document.getElementById('progress-wrap');
  const progressFill = document.getElementById('progress-fill');
  progressWrap.style.display = 'block';

  let uploaded = 0;
  const batchSize = 20;
  const rows = pendingWords.map(w => ({
    word: w.word.trim(),
    meaning: w.meaning.trim(),
    example: w.example ? w.example.trim() : null,
    part_of_speech: w.part_of_speech ? w.part_of_speech.trim() : null,
    is_known: false
  }));

  try {
    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      await sbFetch('/vocabulary?on_conflict=word', {
        method: 'POST',
        headers: { 'Prefer': 'return=minimal,resolution=ignore-duplicates' },
        body: JSON.stringify(batch)
      });
      uploaded += batch.length;
      progressFill.style.width = Math.round((i + batch.length) / rows.length * 100) + '%';
    }
    toast(`✓ Uploaded ${rows.length} words!`, 'success');
    document.getElementById('upload-status').textContent = `✓ Done! ${rows.length} words processed. Duplicates were automatically skipped.`;
    
    // Clear pending words so they can't be uploaded again
    pendingWords = [];
    btn.disabled = true;
    document.getElementById('file-input').value = '';
    const paste = document.getElementById('json-paste-input');
    if (paste) paste.value = '';
    document.getElementById('json-preview').style.display = 'none';
    document.getElementById('preview-table-wrap').innerHTML = '<p style="font-size:0.83rem;color:var(--muted)">Upload complete. Load a new file to preview entries here.</p>';
    
    label.textContent = 'Upload Words';
  } catch(e) {
    toast('Upload failed: ' + e.message, 'error');
    label.textContent = 'Upload Words';
    btn.disabled = false;
  }
}

function clearUpload() {
  pendingWords = [];
  document.getElementById('json-preview').style.display = 'none';
  document.getElementById('json-preview').textContent = '';
  document.getElementById('upload-status').textContent = '';
  document.getElementById('progress-wrap').style.display = 'none';
  document.getElementById('progress-fill').style.width = '0%';
  document.getElementById('upload-btn').disabled = true;
  document.getElementById('preview-table-wrap').innerHTML = '<p style="font-size:0.83rem;color:var(--muted)">Load a file to preview entries here.</p>';
  document.getElementById('file-input').value = '';
  const paste = document.getElementById('json-paste-input'); if(paste) paste.value = '';
}

// ─── SETTINGS ─────────────────────────────────────────────────────────────
async function testConnection() {
  const status = document.getElementById('conn-status');
  status.textContent = 'Testing…';
  try {
    const data = await sbFetch('/vocabulary?limit=1&select=id');
    status.textContent = '✓ Connected! Table found.';
    status.style.color = 'var(--sage)';
    toast('Connected to Supabase ✓', 'success');
  } catch(e) {
    status.textContent = '✗ ' + e.message;
    status.style.color = 'var(--rust)';
    toast('Connection failed: ' + e.message, 'error');
  }
}

function copySql() {
  const sql = document.getElementById('sql-block').textContent;
  navigator.clipboard.writeText(sql).then(() => toast('SQL copied to clipboard!', 'success'));
}

function copyUpgradeSql() {
  const sql = document.getElementById('sql-upgrade-block').textContent;
  navigator.clipboard.writeText(sql).then(() => toast('Upgrade SQL copied to clipboard!', 'success'));
}

// ─── UTILS ────────────────────────────────────────────────────────────────
function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

let toastTimer;
function toast(msg, type = 'info') {
  const el = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  el.className = type;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

// ─── PASTE & TAB ─────────────────────────────────────────────────────────
function switchTab(tab, btn) {
  document.querySelectorAll('.input-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('tab-file').style.display = tab === 'file' ? 'block' : 'none';
  document.getElementById('tab-paste').style.display = tab === 'paste' ? 'block' : 'none';
  clearUpload();
}

function sanitizeJsonStrings(raw) {
  // Step 1: Strip single-line and multi-line comments safely
  raw = raw.replace(/(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g, (match, g1) => {
    return g1 ? '' : match;
  });

  // Step 2: Replace curly/smart quotes with straight quotes
  raw = raw
    .replace(/[\u201C\u201D\u201E\u201F\u2033\u2036]/g, '"') // curly double quotes
    .replace(/[\u2018\u2019\u201A\u201B\u2032\u2035]/g, "'"); // curly single quotes

  // Step 2: Fix unescaped control characters inside string values
  let result = '';
  let inString = false;
  let escaped = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (escaped) { result += ch; escaped = false; continue; }
    if (ch === '\\') { escaped = true; result += ch; continue; }
    if (ch === '"') { inString = !inString; result += ch; continue; }
    if (inString) {
      if (ch === '\n') { result += '\\n'; continue; }
      if (ch === '\r') { result += '\\r'; continue; }
      if (ch === '\t') { result += '\\t'; continue; }
      if (ch.charCodeAt(0) < 32) continue; // strip other control chars
    }
    result += ch;
  }
  return result;
}

function sanitizeJson(raw) {
  // Fix unescaped control characters inside string values
  // Replace literal newlines/tabs inside strings with escaped versions
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ch => {
      const map = { '\n': '\\n', '\r': '\\r', '\t': '\\t' };
      return map[ch] || '';
    });
}

function parsePaste() {
  const raw = document.getElementById('json-paste-input').value.trim();
  if (!raw) { toast('Nothing to parse — paste your JSON first', 'error'); return; }
  let sanitized = raw;
  try {
    let data;
    // First try parsing as-is
    try {
      data = JSON.parse(raw);
    } catch(e1) {
      // If failed, sanitize control characters inside string values
      sanitized = sanitizeJsonStrings(raw);
      data = JSON.parse(sanitized);
    }
    if (!Array.isArray(data)) throw new Error('JSON must be an array [ ... ]');
    pendingWords = data.filter(d => d && typeof d === 'object' && d.word && d.meaning);
    if (!pendingWords.length) throw new Error('No valid entries found (need "word" and "meaning" fields)');

    document.getElementById('json-preview').style.display = 'block';
    document.getElementById('json-preview').textContent =
      JSON.stringify(data.slice(0, 3), null, 2) +
      (data.length > 3 ? '\n  ... ' + (data.length - 3) + ' more entries' : '');
    document.getElementById('upload-status').textContent = `✓ Parsed ${pendingWords.length} valid word(s)`;
    document.getElementById('upload-btn').disabled = false;

    // Preview table
    const wrap = document.getElementById('preview-table-wrap');
    const preview = pendingWords.slice(0, 5);
    wrap.innerHTML = `<table class="preview-table">
      <thead><tr><th>Word</th><th>Meaning</th><th>Example</th></tr></thead>
      <tbody>${preview.map(w => `<tr>
        <td>${escHtml(w.word)}</td>
        <td>${escHtml(w.meaning).slice(0,60)}${w.meaning.length>60?'…':''}</td>
        <td style="color:var(--muted);font-style:italic">${w.example ? escHtml(w.example).slice(0,50)+'…' : '—'}</td>
      </tr>`).join('')}</tbody>
    </table>${pendingWords.length > 5 ? `<p style="font-size:0.75rem;color:var(--muted);margin-top:0.5rem">and ${pendingWords.length-5} more…</p>` : ''}`;

    toast(`✓ ${pendingWords.length} words ready to upload`, 'success');
  } catch(err) {
    // Try to give a helpful hint
    let hint = err.message;
    const posMatch = hint.match(/position (\d+)/);
    if (posMatch) {
      const pos = parseInt(posMatch[1]);
      const snippet = sanitized.slice(Math.max(0, pos-20), pos+20).replace(/\n/g,' ');
      hint += `\nNear: …${snippet}…`;
    }
    toast('Invalid JSON: ' + err.message, 'error');
    document.getElementById('upload-status').textContent = '✗ ' + hint;
  }
}

// ─── INIT ─────────────────────────────────────────────────────────────────
// Pre-fill credentials if not already saved, and correct the bad URL if previously saved
if (!localStorage.getItem('sb_url') || localStorage.getItem('sb_url') === 'https://ogqzwinnbizsgpbximp n.supabase.co') {
  localStorage.setItem('sb_url', 'https://ogqzwinnbizsgpbximpn.supabase.co');
}
if (!localStorage.getItem('sb_key')) {
  localStorage.setItem('sb_key', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9ncXp3aW5uYml6c2dwYnhpbXBuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkzNDIzNzcsImV4cCI6MjA5NDkxODM3N30.Y88D7SJDbCUg5ZFvetWVeNM0R9TDwaeZy4LViwTcTWk');
}
loadSettings();
loadWords();

