const STORAGE_KEY = 'link-pocket-github-links-v1';
const THEME_KEY = 'link-pocket-theme-v1';

const defaultLinks = [
  { id: crypto.randomUUID(), url: 'https://www.youtube.com', title: 'YouTube', description: '收藏影片、教學、音樂及靈感內容。', category: '影音娛樂', tags: ['video', 'learning'], platform: 'youtube' },
  { id: crypto.randomUUID(), url: 'https://www.canva.com', title: 'Canva', description: '快速製作海報、簡報、社交媒體圖片。', category: '設計工具', tags: ['design', 'poster'], platform: 'canva' },
  { id: crypto.randomUUID(), url: 'https://github.com', title: 'GitHub', description: '管理程式碼、部署網站及收藏開源專案。', category: '程式開發', tags: ['code', 'deploy'], platform: 'github' },
  { id: crypto.randomUUID(), url: 'https://drive.google.com', title: 'Google Drive', description: '雲端文件、相片及資料備份。', category: '文件資料', tags: ['cloud', 'doc'], platform: 'drive' }
];

let links = loadLinks();
let activeCategory = '全部';
let editingId = null;
let draggedId = null;

const $ = (id) => document.getElementById(id);

function loadLinks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : defaultLinks;
}
function saveLinks() { localStorage.setItem(STORAGE_KEY, JSON.stringify(links)); }
function getPlatform(url) {
  const u = url.toLowerCase();
  if (u.includes('youtube.com') || u.includes('youtu.be')) return 'youtube';
  if (u.includes('instagram.com')) return 'instagram';
  if (u.includes('facebook.com') || u.includes('fb.com')) return 'facebook';
  if (u.includes('drive.google.com') || u.includes('docs.google.com')) return 'drive';
  if (u.includes('notion.')) return 'notion';
  if (u.includes('canva.com')) return 'canva';
  if (u.includes('github.com')) return 'github';
  return 'website';
}
function platformLabel(platform) {
  return { youtube:'YT', instagram:'IG', facebook:'FB', drive:'GD', notion:'NO', canva:'CA', github:'GH', website:'WEB' }[platform] || 'WEB';
}
function safeUrl(url) {
  if (!/^https?:\/\//i.test(url)) return `https://${url}`;
  return url;
}
function domain(url) {
  try { return new URL(safeUrl(url)).hostname.replace('www.', ''); } catch { return url; }
}
function filteredLinks() {
  const q = $('searchInput').value.trim().toLowerCase();
  const tag = $('tagInput').value.trim().toLowerCase();
  return links.filter(item => {
    const allText = [item.title, item.description, item.url, item.category, ...(item.tags || [])].join(' ').toLowerCase();
    const matchSearch = !q || allText.includes(q);
    const matchTag = !tag || (item.tags || []).some(t => t.toLowerCase().includes(tag));
    const matchCat = activeCategory === '全部' || item.category === activeCategory;
    return matchSearch && matchTag && matchCat;
  });
}
function categories() {
  const map = new Map([['全部', links.length]]);
  links.forEach(l => map.set(l.category || '未分類', (map.get(l.category || '未分類') || 0) + 1));
  return [...map.entries()];
}
function render() {
  renderCategories();
  renderStats();
  const data = filteredLinks();
  const grid = $('linkGrid');
  const empty = $('emptyState');
  grid.innerHTML = '';
  empty.classList.toggle('hidden', data.length !== 0);

  data.forEach(item => {
    const card = document.createElement('article');
    card.className = 'card';
    card.draggable = true;
    card.dataset.id = item.id;
    card.innerHTML = `
      <div class="card-top">
        <div class="platform">
          <div class="icon ${item.platform}">${platformLabel(item.platform)}</div>
          <div>
            <h3 title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</h3>
            <div class="url">${escapeHtml(domain(item.url))}</div>
          </div>
        </div>
        <button class="drag-handle" title="拖動排序">☰</button>
      </div>
      <p class="desc">${escapeHtml(item.description || '未有簡介')}</p>
      <div class="tags">
        <span class="tag category-tag">${escapeHtml(item.category || '未分類')}</span>
        ${(item.tags || []).map(t => `<span class="tag">#${escapeHtml(t)}</span>`).join('')}
      </div>
      <div class="card-actions">
        <a href="${safeUrl(item.url)}" target="_blank" rel="noopener">開啟</a>
        <button data-action="edit">編輯</button>
        <button data-action="delete">刪除</button>
      </div>
    `;
    card.addEventListener('dragstart', () => { draggedId = item.id; card.classList.add('dragging'); });
    card.addEventListener('dragend', () => { draggedId = null; card.classList.remove('dragging'); });
    card.addEventListener('dragover', (e) => e.preventDefault());
    card.addEventListener('drop', () => moveItem(draggedId, item.id));
    card.querySelector('[data-action="edit"]').addEventListener('click', () => openEdit(item.id));
    card.querySelector('[data-action="delete"]').addEventListener('click', () => deleteLink(item.id));
    grid.appendChild(card);
  });
}
function renderCategories() {
  const list = $('categoryList');
  list.innerHTML = '';
  categories().forEach(([cat, count]) => {
    const btn = document.createElement('button');
    btn.className = `category-btn ${activeCategory === cat ? 'active' : ''}`;
    btn.innerHTML = `<span>${escapeHtml(cat)}</span><span>${count}</span>`;
    btn.addEventListener('click', () => { activeCategory = cat; render(); });
    list.appendChild(btn);
  });
}
function renderStats() {
  const tags = new Set(links.flatMap(l => l.tags || []));
  $('statsBar').innerHTML = `
    <span class="stat-pill">共 ${links.length} 條連結</span>
    <span class="stat-pill">${categories().length - 1} 個分類</span>
    <span class="stat-pill">${tags.size} 個標籤</span>
    <span class="stat-pill">拖動卡片即可排序</span>
  `;
}
function moveItem(fromId, toId) {
  if (!fromId || fromId === toId) return;
  const from = links.findIndex(l => l.id === fromId);
  const to = links.findIndex(l => l.id === toId);
  const [item] = links.splice(from, 1);
  links.splice(to, 0, item);
  saveLinks(); render();
}
function openAdd() {
  editingId = null;
  $('dialogTitle').textContent = '新增連結';
  $('linkForm').reset();
  $('linkDialog').showModal();
}
function openEdit(id) {
  const item = links.find(l => l.id === id);
  if (!item) return;
  editingId = id;
  $('dialogTitle').textContent = '編輯連結';
  $('linkId').value = item.id;
  $('urlField').value = item.url;
  $('titleField').value = item.title;
  $('descField').value = item.description || '';
  $('categoryField').value = item.category || '';
  $('tagsField').value = (item.tags || []).join(', ');
  $('linkDialog').showModal();
}
function deleteLink(id) {
  if (!confirm('確定刪除此連結？')) return;
  links = links.filter(l => l.id !== id);
  saveLinks(); render();
}
function handleSubmit(e) {
  e.preventDefault();
  const url = safeUrl($('urlField').value.trim());
  const item = {
    id: editingId || crypto.randomUUID(),
    url,
    title: $('titleField').value.trim(),
    description: $('descField').value.trim(),
    category: $('categoryField').value.trim() || '未分類',
    tags: $('tagsField').value.split(',').map(t => t.trim()).filter(Boolean),
    platform: getPlatform(url)
  };
  if (editingId) links = links.map(l => l.id === editingId ? item : l);
  else links.unshift(item);
  saveLinks();
  $('linkDialog').close();
  render();
}
function exportJson() {
  const blob = new Blob([JSON.stringify(links, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `link-pocket-backup-${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}
function importJson(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!Array.isArray(imported)) throw new Error('JSON 格式不正確');
      links = imported.map(l => ({ ...l, id: l.id || crypto.randomUUID(), platform: getPlatform(l.url || '') }));
      saveLinks(); render(); alert('匯入成功');
    } catch (err) { alert('匯入失敗：請確認是 Link Pocket JSON 檔案'); }
  };
  reader.readAsText(file);
}
function clearAll() {
  if (!confirm('確定清除所有連結？此動作不能還原。')) return;
  links = [];
  saveLinks(); render();
}
function escapeHtml(str = '') {
  return String(str).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
}
function initTheme() {
  const theme = localStorage.getItem(THEME_KEY) || 'light';
  document.body.classList.toggle('dark', theme === 'dark');
  $('themeToggle').textContent = theme === 'dark' ? '☀️ 淺色' : '🌙 深色';
}
function toggleTheme() {
  const dark = !document.body.classList.contains('dark');
  document.body.classList.toggle('dark', dark);
  localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
  $('themeToggle').textContent = dark ? '☀️ 淺色' : '🌙 深色';
}

$('addLinkBtn').addEventListener('click', openAdd);
$('closeDialogBtn').addEventListener('click', () => $('linkDialog').close());
$('cancelBtn').addEventListener('click', () => $('linkDialog').close());
$('linkForm').addEventListener('submit', handleSubmit);
$('searchInput').addEventListener('input', render);
$('tagInput').addEventListener('input', render);
$('exportBtn').addEventListener('click', exportJson);
$('importInput').addEventListener('change', e => e.target.files[0] && importJson(e.target.files[0]));
$('clearBtn').addEventListener('click', clearAll);
$('themeToggle').addEventListener('click', toggleTheme);

initTheme();
render();
