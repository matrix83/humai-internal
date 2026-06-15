/* Humai Studio Internal · commenti sidebar
   - Detect pagina via window.location.pathname
   - Detect sezione attiva via section.page.active (pattern usato in tutti gli HTML)
   - Persiste utente in localStorage
   - Sidebar destra (desktop) / bottom-sheet (mobile)
*/

(function () {
  const STORAGE_KEY_USER = 'humai_internal_user';
  const STORAGE_KEY_OPEN = 'humai_internal_sidebar_open';
  const USERS = ['Giorgio', 'Andrea', 'Diego', 'Alessandro', 'Altro'];
  const VOTE_LABELS = {
    approve: 'Approvo',
    discuss: 'Discuti',
    no: 'No'
  };

  let currentUser = localStorage.getItem(STORAGE_KEY_USER) || 'Giorgio';
  let currentAnchor = null;
  let currentAnchorLabel = null;
  let pollTimer = null;
  let lastVotes = [];

  const pagePath = window.location.pathname;
  const pageTitle = computePageTitle();

  function computePageTitle() {
    const parts = pagePath.split('/').filter(Boolean);
    const file = parts[parts.length - 1] || 'index';
    return decodeURIComponent(file.replace(/\.html?$/i, '').replace(/HUMAI_STUDIO_/i, '').replace(/_/g, ' '));
  }

  function getActiveSection() {
    // Pattern 1 · section.page.active
    let section = document.querySelector('section.page.active');
    if (!section) {
      // Pattern 2 · qualsiasi section visibile
      section = document.querySelector('section.page:not([style*="display: none"])');
    }
    if (!section) section = document.querySelector('section, main, body');
    if (!section) return { anchor: 'root', label: pageTitle };
    const anchor = section.id || 'root';
    let label = '';
    const h1 = section.querySelector('h1');
    const h2 = section.querySelector('h2');
    if (h1) label = h1.textContent.trim();
    else if (h2) label = h2.textContent.trim();
    else label = anchor;
    // Normalize whitespace
    label = label.replace(/\s+/g, ' ').slice(0, 200);
    return { anchor, label };
  }

  function buildSidebar() {
    const sidebar = document.createElement('div');
    sidebar.id = 'humai-comments-sidebar';
    sidebar.innerHTML = `
      <div class="hc-header">
        <div class="hc-header-top">
          <span class="hc-title">Commenti interni</span>
          <button class="hc-close" type="button" aria-label="Chiudi">&times;</button>
        </div>
        <div class="hc-user">
          <span>Sei:</span>
          <select id="hc-user-select">
            ${USERS.map(u => `<option value="${u}"${u === currentUser ? ' selected' : ''}>${u}</option>`).join('')}
          </select>
        </div>
        <a href="/all-comments.html" target="_blank" class="hc-link-all">Vedi tutti i commenti &rarr;</a>
      </div>
      <div class="hc-section-info">
        <div class="hc-page-label">Pagina &middot; ${escapeHtml(pageTitle)}</div>
        <div class="hc-anchor-label" id="hc-anchor-label">Sezione &middot; ...</div>
      </div>
      <div class="hc-vote">
        <button class="hc-vote-btn" data-vote="approve" type="button">&#9744; Approvo</button>
        <button class="hc-vote-btn" data-vote="discuss" type="button">&#8987; Discuti</button>
        <button class="hc-vote-btn" data-vote="no" type="button">&#10006; No</button>
      </div>
      <div class="hc-comments-list" id="hc-comments-list">
        <div class="hc-empty">Caricamento...</div>
      </div>
      <form class="hc-new-comment" id="hc-new-comment-form">
        <textarea placeholder="Scrivi un commento..." maxlength="4000" required></textarea>
        <button type="submit">Aggiungi commento</button>
      </form>
    `;

    const toggle = document.createElement('button');
    toggle.id = 'humai-comments-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Apri commenti');
    toggle.innerHTML = '&#128172;';

    document.body.appendChild(sidebar);
    document.body.appendChild(toggle);

    // Open state
    if (localStorage.getItem(STORAGE_KEY_OPEN) === '1') {
      sidebar.classList.add('hc-open');
    }

    // Wire-up
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('hc-open');
      localStorage.setItem(STORAGE_KEY_OPEN, sidebar.classList.contains('hc-open') ? '1' : '0');
      if (sidebar.classList.contains('hc-open')) refresh();
    });
    sidebar.querySelector('.hc-close').addEventListener('click', () => {
      sidebar.classList.remove('hc-open');
      localStorage.setItem(STORAGE_KEY_OPEN, '0');
    });

    sidebar.querySelector('#hc-user-select').addEventListener('change', (e) => {
      currentUser = e.target.value;
      localStorage.setItem(STORAGE_KEY_USER, currentUser);
      refreshVoteUI();
    });

    sidebar.querySelector('#hc-new-comment-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const ta = e.target.querySelector('textarea');
      const text = ta.value.trim();
      if (!text) return;
      const btn = e.target.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        await fetch('/api/comments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user: currentUser,
            page: pagePath,
            anchor: currentAnchor,
            anchor_label: currentAnchorLabel,
            text
          })
        });
        ta.value = '';
        await loadComments();
      } catch (err) {
        alert('Errore invio commento · ' + err.message);
      } finally {
        btn.disabled = false;
      }
    });

    sidebar.querySelectorAll('.hc-vote-btn').forEach(b => {
      b.addEventListener('click', async () => {
        const vote = b.dataset.vote;
        try {
          await fetch('/api/votes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              user: currentUser,
              page: pagePath,
              anchor: currentAnchor,
              anchor_label: currentAnchorLabel,
              vote
            })
          });
          await loadVotes();
        } catch (err) {
          alert('Errore voto · ' + err.message);
        }
      });
    });
  }

  function escapeHtml(s) {
    if (s == null) return '';
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatTime(iso) {
    if (!iso) return '';
    const d = new Date(iso.replace(' ', 'T') + 'Z');
    if (isNaN(d)) return iso;
    return d.toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  }

  async function loadComments() {
    const list = document.getElementById('hc-comments-list');
    if (!list) return;
    try {
      const res = await fetch(`/api/comments?page=${encodeURIComponent(pagePath)}`);
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        list.innerHTML = '<div class="hc-empty">Nessun commento ancora &middot; scrivi il primo.</div>';
        updateBadge(0);
        return;
      }
      // Sort: current anchor on top
      data.sort((a, b) => {
        if (a.anchor === currentAnchor && b.anchor !== currentAnchor) return -1;
        if (a.anchor !== currentAnchor && b.anchor === currentAnchor) return 1;
        return new Date(a.created_at) - new Date(b.created_at);
      });
      list.innerHTML = data.map(c => `
        <div class="hc-comment">
          <div class="hc-comment-meta">
            <span class="hc-comment-user">${escapeHtml(c.user)}</span>
            <span>${escapeHtml(formatTime(c.created_at))}</span>
          </div>
          <div class="hc-comment-text">${escapeHtml(c.text)}</div>
          ${c.anchor_label ? `<div class="hc-comment-anchor">&rarr; ${escapeHtml(c.anchor_label)}</div>` : ''}
        </div>
      `).join('');
      updateBadge(data.length);
    } catch (err) {
      list.innerHTML = `<div class="hc-empty">Errore caricamento &middot; ${escapeHtml(err.message)}</div>`;
    }
  }

  async function loadVotes() {
    try {
      const res = await fetch('/api/votes');
      lastVotes = await res.json();
      refreshVoteUI();
    } catch (err) {
      // ignore
    }
  }

  function refreshVoteUI() {
    const myVote = lastVotes.find(v => v.user === currentUser && v.page === pagePath && v.anchor === currentAnchor);
    document.querySelectorAll('.hc-vote-btn').forEach(b => {
      b.classList.toggle('hc-selected', myVote && myVote.vote === b.dataset.vote);
    });
  }

  function updateBadge(count) {
    const toggle = document.getElementById('humai-comments-toggle');
    if (!toggle) return;
    let badge = toggle.querySelector('.hc-count');
    if (count > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'hc-count';
        toggle.appendChild(badge);
      }
      badge.textContent = count;
    } else if (badge) {
      badge.remove();
    }
  }

  function updateAnchor() {
    const { anchor, label } = getActiveSection();
    if (anchor === currentAnchor && label === currentAnchorLabel) return false;
    currentAnchor = anchor;
    currentAnchorLabel = label;
    const labelEl = document.getElementById('hc-anchor-label');
    if (labelEl) labelEl.textContent = 'Sezione · ' + label;
    return true;
  }

  async function refresh() {
    const changed = updateAnchor();
    await Promise.all([loadComments(), loadVotes()]);
  }

  function init() {
    buildSidebar();
    updateAnchor();
    refresh();
    // Observe DOM mutations on section.page elements (class toggles)
    const observer = new MutationObserver(() => {
      if (updateAnchor()) {
        refresh();
      }
    });
    document.querySelectorAll('section.page, section').forEach(s => {
      observer.observe(s, { attributes: true, attributeFilter: ['class', 'style'] });
    });
    // Also hook into nav clicks
    document.querySelectorAll('.nav-item').forEach(nav => {
      nav.addEventListener('click', () => {
        setTimeout(() => {
          if (updateAnchor()) refresh();
        }, 100);
      });
    });
    // Polling every 30s
    pollTimer = setInterval(() => {
      if (document.getElementById('humai-comments-sidebar').classList.contains('hc-open')) {
        refresh();
      }
    }, 30000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
