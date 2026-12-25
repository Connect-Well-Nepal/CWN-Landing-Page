/* Firebase Auth (Google Sign-In) + Admin Inquiries Dashboard for login.html */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';

const API_BASE = (document.querySelector('meta[name="cwn-api-base"]')?.content || '').trim().replace(/\/+$/, '');
const signedOutView = document.getElementById('login-signed-out');
const signedInView = document.getElementById('login-signed-in');
const googleBtn = document.getElementById('google-signin-btn');
const signoutBtn = document.getElementById('signout-btn');
const authError = document.getElementById('auth-error');
const userAvatar = document.getElementById('user-avatar');
const userName = document.getElementById('user-name');
const userEmail = document.getElementById('user-email');
const userRoleBadge = document.getElementById('user-role-badge');
const adminSection = document.getElementById('admin-inquiries-section');
const memberSection = document.getElementById('member-hub-section');
const inquiriesList = document.getElementById('inquiries-list');
const refreshBtn = document.getElementById('refresh-inquiries-btn');
const statusFilter = document.getElementById('inquiry-status-filter');
const countTotal = document.getElementById('inq-count-total');
const countNew = document.getElementById('inq-count-new');

let currentUser = null;
let allInquiries = [];

const getLang = () => (document.documentElement.lang === 'ne' ? 'ne' : 'en');
const showErr = (msg) => {
  if (!authError) return;
  authError.hidden = !msg;
  authError.textContent = msg;
};

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(getLang() === 'ne' ? 'ne-NP' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const renderInquiries = () => {
  if (!inquiriesList) return;
  const ne = getLang() === 'ne';
  const filter = statusFilter?.value || 'all';
  const filtered = allInquiries.filter((item) => filter === 'all' || (item.status || 'new') === filter);

  if (countTotal) countTotal.textContent = String(allInquiries.length);
  if (countNew) countNew.textContent = String(allInquiries.filter((i) => (i.status || 'new') === 'new').length);

  if (!filtered.length) {
    inquiriesList.innerHTML = `<div class="empty-state">${ne ? 'कुनै सन्देश भेटिएन।' : 'No inquiries match this filter yet.'}</div>`;
    return;
  }

  inquiriesList.innerHTML = filtered
    .map((item) => {
      const st = item.status || 'new';
      const label = {
        new: ne ? 'नयाँ' : 'New',
        reviewed: ne ? 'हेरेको' : 'Reviewed',
        archived: ne ? 'संग्रहित' : 'Archived',
      }[st] || st;
      return `
        <article class="inquiry-card" data-inq-id="${esc(item.id)}">
          <div class="inquiry-card-head">
            <div>
              <strong>${esc(item.first)} ${esc(item.last)}</strong>
              <span class="inquiry-role">${esc(item.role || '')}</span>
            </div>
            <span class="status-pill status-${esc(st)}">${esc(label)}</span>
          </div>
          <div class="inquiry-meta">
            <a href="mailto:${esc(item.email)}">${esc(item.email)}</a>
            ${item.organization ? `<span>· ${esc(item.organization)}</span>` : ''}
            <span>· ${esc(formatDate(item.createdAt))}</span>
          </div>
          ${item.message ? `<p class="inquiry-message">${esc(item.message)}</p>` : ''}
          <div class="inquiry-actions">
            ${st !== 'reviewed' ? `<button type="button" class="button outline sm" data-set-status="reviewed" data-id="${esc(item.id)}">${ne ? 'हेरेको चिन्ह लगाउनुहोस्' : 'Mark reviewed'}</button>` : ''}
            ${st !== 'new' ? `<button type="button" class="button outline sm" data-set-status="new" data-id="${esc(item.id)}">${ne ? 'नयाँमा फर्काउनुहोस्' : 'Reopen'}</button>` : ''}
            ${st !== 'archived' ? `<button type="button" class="button outline sm" data-set-status="archived" data-id="${esc(item.id)}">${ne ? 'संग्रह गर्नुहोस्' : 'Archive'}</button>` : ''}
          </div>
        </article>`;
    })
    .join('');

  inquiriesList.querySelectorAll('[data-set-status]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.id;
      const nextStatus = btn.dataset.setStatus;
      if (!currentUser || !id) return;
      btn.disabled = true;
      try {
        const token = await currentUser.getIdToken();
        const res = await fetch(`${API_BASE}/api/admin/inquiries/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status: nextStatus }),
        });
        if (!res.ok) throw new Error('Update failed');
        const target = allInquiries.find((x) => x.id === id);
        if (target) target.status = nextStatus;
        renderInquiries();
      } catch {
        showErr(getLang() === 'ne' ? 'स्थिति अद्यावधिक गर्न सकिएन।' : 'Could not update inquiry status. Please try again.');
        btn.disabled = false;
      }
    });
  });
};

const loadAdminInquiries = async (user) => {
  if (!inquiriesList) return;
  inquiriesList.innerHTML = `<p class="tool-desc">${getLang() === 'ne' ? 'सन्देशहरू लोड हुँदैछन्…' : 'Loading inquiries…'}</p>`;
  try {
    const token = await user.getIdToken();
    const res = await fetch(`${API_BASE}/api/admin/inquiries`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    allInquiries = Array.isArray(data.inquiries) ? data.inquiries : [];
    renderInquiries();
  } catch {
    inquiriesList.innerHTML = `<div class="empty-state">${getLang() === 'ne' ? 'सन्देशहरू लोड गर्न सकिएन। पुन: प्रयास गर्नुहोस्।' : 'Could not load inquiries right now. Click Refresh to try again.'}</div>`;
  }
};

const loadMemberStats = () => {
  const bmCount = document.getElementById('member-bm-count');
  const moodCount = document.getElementById('member-mood-count');
  try {
    const bm = JSON.parse(localStorage.getItem('cwn-guide-bookmarks.v1') || '[]');
    const moods = JSON.parse(localStorage.getItem('cwn-mood-log.v1') || '[]');
    if (bmCount) bmCount.textContent = String(Array.isArray(bm) ? bm.length : 0);
    if (moodCount) moodCount.textContent = String(Array.isArray(moods) ? moods.length : 0);
  } catch {}
};

async function initAuth() {
  try {
    const cfgResp = await fetch('firebase-web-config.json');
    if (!cfgResp.ok) throw new Error('Missing firebase-web-config.json');
    const firebaseConfig = await cfgResp.json();
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    getRedirectResult(auth).catch(() => {});

    googleBtn?.addEventListener('click', async () => {
      showErr('');
      googleBtn.disabled = true;
      try {
        await signInWithPopup(auth, provider);
      } catch (err) {
        if (err?.code === 'auth/popup-blocked' || err?.code === 'auth/operation-not-supported-in-this-environment') {
          await signInWithRedirect(auth, provider);
          return;
        }
        if (err?.code === 'auth/unauthorized-domain') {
          showErr('This domain is still propagating in Firebase Auth. Wait ~60 seconds and reload.');
        } else if (err?.code !== 'auth/popup-closed-by-user' && err?.code !== 'auth/cancelled-popup-request') {
          showErr(err?.message || 'Sign-in failed. Please try again.');
        }
      } finally {
        googleBtn.disabled = false;
      }
    });

    signoutBtn?.addEventListener('click', async () => {
      showErr('');
      await signOut(auth);
    });

    refreshBtn?.addEventListener('click', () => {
      if (currentUser) loadAdminInquiries(currentUser);
    });
    statusFilter?.addEventListener('change', renderInquiries);

    onAuthStateChanged(auth, async (user) => {
      currentUser = user;
      showErr('');
      if (!user) {
        if (signedOutView) signedOutView.hidden = false;
        if (signedInView) signedInView.hidden = true;
        if (adminSection) adminSection.hidden = true;
        if (memberSection) memberSection.hidden = true;
        return;
      }

      if (signedOutView) signedOutView.hidden = true;
      if (signedInView) signedInView.hidden = false;
      if (userName) userName.textContent = user.displayName || user.email || 'Account';
      if (userEmail) userEmail.textContent = user.email || '';
      if (userAvatar) {
        if (user.photoURL) {
          userAvatar.src = user.photoURL;
          userAvatar.hidden = false;
        } else {
          userAvatar.hidden = true;
        }
      }

      loadMemberStats();
      if (memberSection) memberSection.hidden = false;

      let isAdmin = false;
      try {
        const token = await user.getIdToken();
        const meRes = await fetch(`${API_BASE}/api/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (meRes.ok) {
          const me = await meRes.json();
          isAdmin = me.isAdmin === true;
        }
      } catch {}

      if (userRoleBadge) {
        userRoleBadge.textContent = isAdmin
          ? (getLang() === 'ne' ? 'प्रशासक खाता' : 'Admin')
          : (getLang() === 'ne' ? 'सदस्य खाता' : 'Member');
      }

      if (adminSection) adminSection.hidden = !isAdmin;
      if (isAdmin) await loadAdminInquiries(user);
    });
  } catch (err) {
    showErr('Could not initialize sign-in. Please refresh the page.');
    console.error(err);
  }
}

initAuth();
