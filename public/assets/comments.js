/* Humai Studio Internal · commenti sidebar · CRUD completo
   - Detect pagina via window.location.pathname
   - Detect sezione attiva: section.page.active (SPA legacy) o div.section visibile (sito v3.x)
   - Persiste utente in localStorage
   - Sidebar destra (desktop) / bottom-sheet (mobile)
   - CRUD: ogni autore può modificare/eliminare i propri commenti
*/

(function () {
  const STORAGE_KEY_USER = 'humai_internal_user';
  const STORAGE_KEY_OPEN = 'humai_internal_sidebar_open';
  const USERS = ['Giorgio', 'Andrea', 'Diego', 'Alessandro', 'Altro'];
  const VOTE_LABELS = { approve: 'Approvo', discuss: 'Discuti', no: 'No' };

  let currentUser = localStorage.getItem(STORAGE_KEY_USER) || 'Giorgio';
  let currentAnchor = null;
  let currentAnchorLabel = null;
  let pollTimer = null;
  let lastVotes = [];
  let editingId = null;

  const pagePath = window.location.pathname;
  const pageTitle = computePageTitle();

  function computePageTitle() {
    const parts = pagePath.split('/').filter(Boolean);
    const file = parts[parts.length - 1] || 'index';
    return decodeURIComponent(file.replace(/\.html?$/i, '').replace(/HUMAI_STUDIO_/i, '').replace(/_/g, ' '));
  }

  function getActiveSection() {
    // Pattern 1 · section.page.active (vecchio sito interno con nav SPA)
    let section = document.querySelector('section.page.active');
    if (!section) {
      section = document.querySelector('section.page:not([style*="display: none"])');
    }
    // Pattern 3 · sito v3.x · sezioni stacked (div.section)
    if (!section) {
      const sections = Array.from(document.querySelectorAll('div.section'));
      if (sections.length) {
        let best = sections[0];
        let bestScore = -Infinity;
        for (const s of sections) {
          const rect = s.getBoundingClientRect();
          // Sezione più vicina al top viewport (tra 0 e altezza viewport)
          if (rect.top < window.innerHeight && rect.bottom > 100) {
            const score = -Math.abs(rect.top - 120);
            if (score > bestScore) { bestScore = score; best = s; }
          }
        }
        section = best;
      }
    }
    if (!section) section = document.querySelector('main, body');
    if (!section) return { anchor: 'root', label: pageTitle };
    let anchor = section.id;
    if (!anchor) {
      // Cerca un id sul parent
      let parent = section.parentElement;
      while (parent && !parent.id && parent !== document.body) parent = parent.parentElement;
      anchor = (parent && parent.id) ? parent.id : 'root';
    }
    let label = '';
    const labelEl = section.querySelector('.section-title, h1, h2, h3');
    if (labelEl) label = labelEl.textContent.trim();
    else label = anchor;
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
        <textarea placeholder="Scrivi un commento sulla sezione corrente..." maxlength="4000" required></textarea>
        <div class="hc-form-foot">
          <button type="button" class="hc-cancel-edit" id="hc-cancel-edit" style="display:none;">Annulla</button>
          <button type="submit" id="hc-submit-btn">Aggiungi commento</button>
        </div>
      </form>
    `;

    const toggle = document.createElement('button');
    toggle.id = 'humai-comments-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Apri commenti');
    toggle.innerHTML = '&#128172;';

    document.body.appendChild(sidebar);
    document.body.appendChild(toggle);

    if (localStorage.getItem(STORAGE_KEY_OPEN) === '1') sidebar.classList.add('hc-open');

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
      cancelEdit();
      refreshVoteUI();
      loadComments();
    });

    sidebar.querySelector('#hc-new-comment-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const ta = e.target.querySelector('textarea');
      const text = ta.value.trim();
      if (!text) return;
      const btn = sidebar.querySelector('#hc-submit-btn');
      btn.disabled = true;
      try {
        if (editingId) {
          const res = await fetch(`/api/comments/${editingId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user: currentUser, text })
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || 'errore');
          }
          cancelEdit();
        } else {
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
        }
        ta.value = '';
        await loadComments();
      } catch (err) {
        alert('Errore · ' + err.message);
      } finally {
        btn.disabled = false;
      }
    });

    sidebar.querySelector('#hc-cancel-edit').addEventListener('click', cancelEdit);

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

  function startEdit(id, text) {
    editingId = id;
    const ta = document.querySelector('#hc-new-comment-form textarea');
    const btn = document.getElementById('hc-submit-btn');
    const cancel = document.getElementById('hc-cancel-edit');
    if (ta) { ta.value = text; ta.focus(); ta.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    if (btn) btn.textContent = 'Salva modifica';
    if (cancel) cancel.style.display = 'inline-block';
  }

  function cancelEdit() {
    editingId = null;
    const ta = document.querySelector('#hc-new-comment-form textarea');
    const btn = document.getElementById('hc-submit-btn');
    const cancel = document.getElementById('hc-cancel-edit');
    if (ta) ta.value = '';
    if (btn) btn.textContent = 'Aggiungi commento';
    if (cancel) cancel.style.display = 'none';
  }

  async function deleteCommentById(id) {
    if (!confirm('Eliminare questo commento? L\'operazione non è reversibile.')) return;
    try {
      const res = await fetch(`/api/comments/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: currentUser })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'errore');
      }
      if (editingId === id) cancelEdit();
      await loadComments();
    } catch (err) {
      alert('Errore eliminazione · ' + err.message);
    }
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
      data.sort((a, b) => {
        if (a.anchor === currentAnchor && b.anchor !== currentAnchor) return -1;
        if (a.anchor !== currentAnchor && b.anchor === currentAnchor) return 1;
        return new Date(a.created_at) - new Date(b.created_at);
      });
      list.innerHTML = data.map(c => {
        const isOwn = c.user === currentUser;
        return `
          <div class="hc-comment${isOwn ? ' hc-own' : ''}" data-id="${c.id}">
            <div class="hc-comment-meta">
              <span class="hc-comment-user">${escapeHtml(c.user)}</span>
              <span>${escapeHtml(formatTime(c.created_at))}${c.updated_at ? ' · modif. ' + escapeHtml(formatTime(c.updated_at)) : ''}</span>
            </div>
            <div class="hc-comment-text">${escapeHtml(c.text)}</div>
            ${c.anchor_label ? `<div class="hc-comment-anchor">&rarr; ${escapeHtml(c.anchor_label)}</div>` : ''}
            ${isOwn ? `<div class="hc-comment-actions">
              <button type="button" class="hc-edit-btn" data-id="${c.id}" data-text="${escapeHtml(c.text)}">Modifica</button>
              <button type="button" class="hc-delete-btn" data-id="${c.id}">Elimina</button>
            </div>` : ''}
          </div>
        `;
      }).join('');
      list.querySelectorAll('.hc-edit-btn').forEach(b => {
        b.addEventListener('click', () => {
          const id = parseInt(b.dataset.id, 10);
          const tmp = document.createElement('div');
          tmp.innerHTML = b.dataset.text;
          startEdit(id, tmp.textContent);
        });
      });
      list.querySelectorAll('.hc-delete-btn').forEach(b => {
        b.addEventListener('click', () => deleteCommentById(parseInt(b.dataset.id, 10)));
      });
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
    } catch (err) { /* ignore */ }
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
    updateAnchor();
    await Promise.all([loadComments(), loadVotes()]);
  }

  function init() {
    buildSidebar();
    updateAnchor();
    refresh();
    const observer = new MutationObserver(() => {
      if (updateAnchor()) refresh();
    });
    document.querySelectorAll('section.page, section, div.section').forEach(s => {
      observer.observe(s, { attributes: true, attributeFilter: ['class', 'style'] });
    });
    document.querySelectorAll('.nav-item').forEach(nav => {
      nav.addEventListener('click', () => setTimeout(() => { if (updateAnchor()) refresh(); }, 100));
    });
    // Scroll detection for stacked sections (sito v3.x)
    let scrollTimer = null;
    window.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        if (updateAnchor()) {
          const sidebar = document.getElementById('humai-comments-sidebar');
          if (sidebar && sidebar.classList.contains('hc-open')) refresh();
          else { refreshVoteUI(); }
        }
      }, 200);
    }, { passive: true });
    pollTimer = setInterval(() => {
      const sidebar = document.getElementById('humai-comments-sidebar');
      if (sidebar && sidebar.classList.contains('hc-open')) refresh();
    }, 30000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
