// JS Controller - Admin Dashboard

document.addEventListener('DOMContentLoaded', () => {
  // --- Supabase Config ---
  // Must match credentials in script.js
  const SUPABASE_URL = 'https://ijzbpgixihsptgzftfbe.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_e3aZ4yCrKUaUxH00LUCe2Q_JxRPovZQ';
  let supabaseClient = null;

  // Initialize Supabase Client
  if (typeof supabase !== 'undefined' && SUPABASE_URL !== 'YOUR_SUPABASE_URL' && SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY') {
    supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }

  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // DOM Elements
  const loginScreen = document.getElementById('loginScreen');
  const adminDashboard = document.getElementById('adminDashboard');
  const loginForm = document.getElementById('loginForm');
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  const loginBtn = document.getElementById('loginBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const refreshBtn = document.getElementById('refreshBtn');
  const adminUserEmail = document.getElementById('adminUserEmail');
  const submissionsTableBody = document.getElementById('submissionsTableBody');
  const emptyState = document.getElementById('emptyState');
  
  // Stats Elements
  const statTotal = document.getElementById('statTotal');
  const statLatest = document.getElementById('statLatest');

  // Check credential configuration
  if (!supabaseClient) {
    showConfigWarning();
    return;
  }

  // --- Auth State Listener ---
  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (session) {
      // User is logged in
      loginScreen.style.display = 'none';
      adminDashboard.style.display = 'block';
      adminUserEmail.textContent = session.user.email;
      fetchSubmissions();
    } else {
      // User is logged out
      adminDashboard.style.display = 'none';
      loginScreen.style.display = 'flex';
    }
  });

  // --- Login Handler ---
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const email = loginEmail.value.trim();
      const password = loginPassword.value;

      // Button loading state
      const originalText = loginBtn.innerHTML;
      loginBtn.disabled = true;
      loginBtn.innerHTML = `Signing In... <span class="spinner"></span>`;

      // Inject spinner styles if needed
      injectSpinnerStyle();

      try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
      } catch (err) {
        console.error('Login error:', err);
        alert('Authentication failed: ' + err.message);
      } finally {
        loginBtn.disabled = false;
        loginBtn.innerHTML = originalText;
      }
    });
  }

  // --- Logout Handler ---
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        const { error } = await supabaseClient.auth.signOut();
        if (error) throw error;
      } catch (err) {
        console.error('Logout error:', err);
        alert('Failed to sign out: ' + err.message);
      }
    });
  }

  // --- Refresh Handler ---
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      fetchSubmissions();
    });
  }

  // --- Fetch Submissions ---
  async function fetchSubmissions() {
    showTableLoading();

    try {
      const { data: submissions, error } = await supabaseClient
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      renderSubmissions(submissions);
    } catch (err) {
      console.error('Fetch error:', err);
      submissionsTableBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: #ef4444; padding: 2rem;">
            <i data-lucide="alert-circle" style="vertical-align: middle; margin-right: 5px;"></i>
            Failed to load submissions: ${err.message}
          </td>
        </tr>
      `;
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
  }

  // --- Render Submissions ---
  function renderSubmissions(submissions) {
    submissionsTableBody.innerHTML = '';
    
    // Update stats
    statTotal.textContent = submissions.length;
    if (submissions.length > 0) {
      const latestDate = new Date(submissions[0].created_at);
      statLatest.textContent = latestDate.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric'
      });
      emptyState.style.display = 'none';
    } else {
      statLatest.textContent = 'N/A';
      emptyState.style.display = 'flex';
      return;
    }

    // Populate rows
    submissions.forEach(sub => {
      const dateStr = new Date(sub.created_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      const tr = document.createElement('tr');
      
      tr.innerHTML = `
        <td class="font-mono text-sm">${dateStr}</td>
        <td class="text-main font-semibold">${escapeHTML(sub.name)}</td>
        <td><a href="mailto:${escapeHTML(sub.email)}" class="info-link">${escapeHTML(sub.email)}</a></td>
        <td class="message-cell">${escapeHTML(sub.message)}</td>
        <td style="text-align: center;">
          <button class="btn btn-delete btn-sm" data-id="${sub.id}" title="Delete Message">
            <i data-lucide="trash-2"></i>
          </button>
        </td>
      `;

      submissionsTableBody.appendChild(tr);
    });

    // Initialize lucide icons in the table
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    // Attach Delete Listeners
    document.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = btn.getAttribute('data-id');
        if (confirm('Are you sure you want to delete this message? This action is permanent.')) {
          btn.disabled = true;
          btn.innerHTML = `<span class="spinner spinner-small"></span>`;
          injectSpinnerStyle();
          
          try {
            const { error } = await supabaseClient
              .from('contacts')
              .delete()
              .eq('id', id);

            if (error) throw error;
            fetchSubmissions(); // reload list
          } catch (err) {
            console.error('Delete error:', err);
            alert('Failed to delete message: ' + err.message);
            btn.disabled = false;
            btn.innerHTML = `<i data-lucide="trash-2"></i>`;
            if (typeof lucide !== 'undefined') lucide.createIcons();
          }
        }
      });
    });
  }

  // --- Helper Functions ---
  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }

  function showTableLoading() {
    emptyState.style.display = 'none';
    submissionsTableBody.innerHTML = `
      <tr class="skeleton-row">
        <td><span class="skeleton-text"></span></td>
        <td><span class="skeleton-text"></span></td>
        <td><span class="skeleton-text"></span></td>
        <td><span class="skeleton-text"></span></td>
        <td><span class="skeleton-btn"></span></td>
      </tr>
      <tr class="skeleton-row">
        <td><span class="skeleton-text"></span></td>
        <td><span class="skeleton-text"></span></td>
        <td><span class="skeleton-text"></span></td>
        <td><span class="skeleton-text"></span></td>
        <td><span class="skeleton-btn"></span></td>
      </tr>
    `;
  }

  function showConfigWarning() {
    loginScreen.innerHTML = `
      <div class="card login-card" style="text-align: center;">
        <div class="success-icon-wrapper" style="border-color: #f59e0b; color: #f59e0b; background: rgba(245, 158, 11, 0.1); box-shadow: 0 0 20px rgba(245, 158, 11, 0.2);">
          <i data-lucide="shield-alert"></i>
        </div>
        <h3>Configuration Required</h3>
        <p style="margin-top: 1rem; color: var(--text-muted); font-size: 0.95rem;">
          To enable the Admin Dashboard, configure your Supabase Anon API Key in <strong>admin.js</strong> first.
        </p>
        <div style="margin-top: 2rem; border-top: 1px solid var(--border-color); padding-top: 1.5rem;">
          <a href="index.html" class="btn btn-secondary"><i data-lucide="arrow-left"></i> Back to Homepage</a>
        </div>
      </div>
    `;
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function injectSpinnerStyle() {
    if (!document.getElementById('spinner-style')) {
      const style = document.createElement('style');
      style.id = 'spinner-style';
      style.innerHTML = `
        .spinner {
          display: inline-block;
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255,255,255,0.3);
          border-radius: 50%;
          border-top-color: white;
          animation: spin 0.8s ease-in-out infinite;
          margin-left: 5px;
          vertical-align: middle;
        }
        .spinner-small {
          width: 12px;
          height: 12px;
          border-width: 1.5px;
          margin-left: 0;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `;
      document.head.appendChild(style);
    }
  }
});
