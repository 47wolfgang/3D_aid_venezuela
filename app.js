// Makers Colombia por Venezuela - Application Logic (Supabase Cloud Version)

// Initialize Supabase Client (lazy getter to avoid CDN race conditions)
var _supabaseInstance = null;
function getSupabaseClient() {
  if (_supabaseInstance) return _supabaseInstance;
  if (typeof SUPABASE_URL !== 'undefined' && typeof SUPABASE_ANON_KEY !== 'undefined' && window.supabase) {
    _supabaseInstance = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return _supabaseInstance;
}

// Global App State
const state = {
  currentUser: null,
  activeTab: 'catalog', // catalog, create, dashboard, admin
  dashboardFilters: {
    date: 'all', // all, today, week, month
    pais: '',
    maker: '',
    search: ''
  },
  sessionLogs: [], // Entries added in the current session
  items: [],       // Cached pieces from Supabase
  productionLogs: [], // Cached logs from Supabase
  users: []        // Cached profiles from Supabase (admin only)
};

// Refresh cached data from Supabase
async function refreshData() {
  if (!getSupabaseClient()) return;

  // Fetch items and logs in parallel
  const [itemsRes, logsRes] = await Promise.all([
    getSupabaseClient().from('items').select('*').order('created_at', { ascending: false }),
    getSupabaseClient().from('production_logs').select('*').order('created_at', { ascending: false })
  ]);

  if (!itemsRes.error) {
    state.items = itemsRes.data || [];
  }
  if (!logsRes.error) {
    state.productionLogs = logsRes.data || [];
  }

  // If admin, fetch user profiles
  if (state.currentUser && state.currentUser.role === 'admin') {
    const { data: profiles, error: profilesErr } = await getSupabaseClient()
      .from('profiles')
      .select('*')
      .order('name', { ascending: true });
    if (!profilesErr) {
      state.users = profiles || [];
    }
  }
}

// Vector SVGs generator helper
function getSplintSvg(idNumber) {
  const colors = ["#F5A823", "#6DB87A", "#33d9b2", "#ff5252", "#34ace0", "#ff793f", "#706fd3", "#474787"];
  const color = colors[idNumber % colors.length];
  return `
    <svg class="splint-svg" viewBox="0 0 100 100" style="stroke: ${color};">
      <path d="M25 80 Q 40 35, 75 25 Q 85 30, 75 42 Q 52 58, 42 85 Z" />
      <line x1="33" y1="48" x2="43" y2="38" />
      <line x1="45" y1="60" x2="55" y2="50" />
      <line x1="57" y1="72" x2="67" y2="62" />
      <circle cx="48" cy="42" r="2.5" fill="${color}" opacity="0.3" />
      <circle cx="56" cy="36" r="2.5" fill="${color}" opacity="0.3" />
      <circle cx="64" cy="30" r="2.5" fill="${color}" opacity="0.3" />
    </svg>
  `;
}

// Generate unique log IDs
function generateLogId() {
  const d = new Date();
  const ymd = d.getFullYear().toString()
    + String(d.getMonth() + 1).padStart(2, '0')
    + String(d.getDate()).padStart(2, '0');
  const hms = String(d.getHours()).padStart(2, '0')
    + String(d.getMinutes()).padStart(2, '0')
    + String(d.getSeconds()).padStart(2, '0');
  const rnd = Math.random().toString(36).substring(2, 6).toUpperCase();
  return 'MCO-' + ymd + '-' + hms + '-' + rnd;
}

// Check logged in status on page load
async function checkSession() {
  const localUser = sessionStorage.getItem('currentUser');
  if (localUser) {
    state.currentUser = JSON.parse(localUser);
    showAppScreen();
  } else {
    // Check if Supabase session is active
    if (getSupabaseClient()) {
      const { data: { session } } = await getSupabaseClient().auth.getSession();
      if (session && session.user) {
        // Fetch profile
        const { data: profile } = await getSupabaseClient()
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        if (profile) {
          state.currentUser = profile;
          sessionStorage.setItem('currentUser', JSON.stringify(profile));
          showAppScreen();
          return;
        }
      }
    }
    showLoginScreen();
  }
}

// UI Transition: Show Login Screen
function showLoginScreen() {
  const loginScreen = document.getElementById('login-screen');
  const appScreen = document.getElementById('app-screen');

  loginScreen.classList.remove('d-none');
  loginScreen.classList.add('d-flex');
  appScreen.classList.add('d-none');

  document.getElementById('success-screen').classList.remove('show');
}

// UI Transition: Show App Screen
function showAppScreen() {
  const loginScreen = document.getElementById('login-screen');
  const appScreen = document.getElementById('app-screen');

  loginScreen.classList.add('d-none');
  loginScreen.classList.remove('d-flex');
  appScreen.classList.remove('d-none');

  // Set Profile header
  document.getElementById('user-profile-name').textContent = state.currentUser.name;
  document.getElementById('user-profile-company').textContent = `${state.currentUser.empresa} · ${state.currentUser.pais}`;

  // Set Role label
  const roleBadge = document.getElementById('user-profile-role');
  roleBadge.textContent = state.currentUser.role;
  roleBadge.className = 'role-badge ' + state.currentUser.role;

  // Toggle admin tab option visibility
  const adminTabBtn = document.getElementById('tab-btn-admin');
  if (state.currentUser.role === 'admin') {
    adminTabBtn.style.display = 'inline-block';
  } else {
    adminTabBtn.style.display = 'none';
    if (state.activeTab === 'admin') {
      state.activeTab = 'catalog';
    }
  }

  // Toggle create tab visibility for guests
  const createTabBtn = document.getElementById('tab-btn-create');
  if (state.currentUser.role === 'guest') {
    createTabBtn.style.display = 'none';
    if (state.activeTab === 'create') {
      state.activeTab = 'catalog';
    }
  } else {
    createTabBtn.style.display = 'inline-block';
  }

  // Update session counters
  updateSessionHeader();

  // Render active tab content
  switchTab(state.activeTab);
}

// Update Topbar session fabricated total counter
function updateSessionHeader() {
  const total = state.sessionLogs.reduce((sum, log) => sum + log.fab, 0);
  document.getElementById('session-total-fab').textContent = total;
}

// Switch tabs inside App view
async function switchTab(tabId) {
  state.activeTab = tabId;

  // Update nav buttons active style
  document.querySelectorAll('.nav-tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  const activeBtn = document.getElementById(`tab-btn-${tabId}`);
  if (activeBtn) activeBtn.classList.add('active');

  // Hide all panes
  document.querySelectorAll('.tab-pane').forEach(pane => {
    pane.style.display = 'none';
  });

  // Render & Show active pane
  const activePane = document.getElementById(`pane-${tabId}`);
  if (activePane) activePane.style.display = 'block';

  // Fetch updated data from Supabase first
  await refreshData();

  if (tabId === 'catalog') {
    renderCatalog();
  } else if (tabId === 'create') {
    // Reset file preview
    const preview = document.getElementById('create-photo-preview');
    if (preview) {
      preview.src = '';
      preview.style.display = 'none';
      document.querySelector('.photo-upload-area .upload-icon').style.display = 'block';
      document.querySelector('.photo-upload-area .upload-label').style.display = 'block';
    }
    document.getElementById('create-item-form').reset();
    document.getElementById('create-date').value = new Date().toISOString().split('T')[0];
  } else if (tabId === 'dashboard') {
    renderDashboard();
  } else if (tabId === 'admin') {
    renderAdminPanel();
  }
}

// Render catalog item cards
function renderCatalog() {
  const items = state.items;
  const logs = state.productionLogs;

  // Calculate totals per item
  const itemStats = {};
  items.forEach(item => {
    itemStats[item.id] = { fab: 0, ent: 0 };
  });
  logs.forEach(log => {
    if (itemStats[log.item_id]) {
      itemStats[log.item_id].fab += log.fab;
      itemStats[log.item_id].ent += log.ent;
    }
  });

  // Filter Catalog
  const searchVal = document.getElementById('catalog-search').value.toLowerCase().trim();
  const filteredItems = items.filter(item => {
    return item.name.toLowerCase().includes(searchVal) ||
      (item.desc && item.desc.toLowerCase().includes(searchVal)) ||
      item.created_by.toLowerCase().includes(searchVal);
  });

  const priorityGrid = document.getElementById('catalog-priority-grid');
  const normalGrid = document.getElementById('catalog-normal-grid');

  priorityGrid.innerHTML = '';
  normalGrid.innerHTML = '';

  let priorityCount = 0;
  let normalCount = 0;

  filteredItems.forEach((item, idx) => {
    const stats = itemStats[item.id] || { fab: 0, ent: 0 };
    const priorityBadge = item.priority === 'alta' ? '<div class="priority-badge">⚠️ Alta Prioridad</div>' : '';
    const descText = item.desc ? `<div class="card-sub fs-7 mb-2">${item.desc}</div>` : '';

    // Photo preview
    let photoHtml = '';
    if (item.photo) {
      photoHtml = `<img src="${item.photo}" alt="${item.name}">`;
    } else {
      photoHtml = getSplintSvg(idx);
    }

    const cardHtml = `
      <div class="col-6 col-md-4 col-lg-3 mb-3">
        <div class="item-card ${item.priority === 'alta' ? 'priority' : ''}" onclick="openRegisterLogModal('${item.id}')">
          <div class="item-img-container">
            ${photoHtml}
            ${priorityBadge}
            <div class="badge-owner">👤 ${item.created_by}</div>
          </div>
          <div class="p-3">
            <h5 class="card-title text-truncate fs-6 mb-1" title="${item.name}">${item.name}</h5>
            ${descText}
            <div class="row g-2 mt-1">
              <div class="col-6">
                <div class="stat-box">
                  <div class="stat-val amber">${stats.fab}</div>
                  <div class="stat-lbl">Fab.</div>
                </div>
              </div>
              <div class="col-6">
                <div class="stat-box">
                  <div class="stat-val green">${stats.ent}</div>
                  <div class="stat-lbl">Ent.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    if (item.priority === 'alta') {
      priorityGrid.innerHTML += cardHtml;
      priorityCount++;
    } else {
      normalGrid.innerHTML += cardHtml;
      normalCount++;
    }
  });

  // Display placeholders if grids are empty
  if (priorityCount === 0) {
    priorityGrid.innerHTML = `<div class="col-12 text-center py-4">No hay piezas de alta prioridad cargadas en este momento.</div>`;
  }
  if (normalCount === 0) {
    normalGrid.innerHTML = `<div class="col-12 text-center py-4">No hay piezas normales cargadas en este momento.</div>`;
  }
}

// Opens the bottom sheet modal to register production units
let selectedItemId = null;
function openRegisterLogModal(itemId) {
  if (state.currentUser && state.currentUser.role === 'guest') {
    showToast('⚠️ Los invitados no pueden registrar producción', 'warning');
    return;
  }
  selectedItemId = itemId;
  const item = state.items.find(i => i.id === itemId);
  if (!item) return;

  document.getElementById('reg-title').textContent = item.name;
  document.getElementById('reg-variant').textContent = item.desc || 'Modelo Base';
  document.getElementById('reg-date').value = new Date().toISOString().split('T')[0];
  document.getElementById('reg-fab').value = 0;
  document.getElementById('reg-ent').value = 0;
  document.getElementById('reg-notes').value = '';

  const modal = document.getElementById('register-log-modal');
  modal.classList.add('open');
}

// Closes the bottom sheet modal to register production units
function closeRegisterLogModal() {
  const modal = document.getElementById('register-log-modal');
  modal.classList.remove('open');
  selectedItemId = null;
}

// Render Totales / Dashboard statistics
function renderDashboard() {
  const allLogs = state.productionLogs;
  const items = state.items;

  // 1. Fill Filters Dropdowns
  const makerFilter = document.getElementById('dash-filter-maker');
  const uniqueMakers = [...new Set(allLogs.map(l => l.user_name))].sort();
  makerFilter.innerHTML = '<option value="">Todos los Makers</option>';
  uniqueMakers.forEach(m => {
    const selected = state.dashboardFilters.maker === m ? 'selected' : '';
    makerFilter.innerHTML += `<option value="${m}" ${selected}>${m}</option>`;
  });

  const paisFilter = document.getElementById('dash-filter-pais');
  const uniquePaises = [...new Set(allLogs.map(l => l.user_pais).filter(Boolean))].sort();
  paisFilter.innerHTML = '<option value="">Todos los países</option>';
  uniquePaises.forEach(p => {
    const selected = state.dashboardFilters.pais === p ? 'selected' : '';
    paisFilter.innerHTML += `<option value="${p}" ${selected}>${p}</option>`;
  });

  // 2. Filter Logs
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const toYmd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

  const todayStr = toYmd(now);
  const weekAgoStr = toYmd(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000));
  const monthStartStr = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-01';

  const filteredLogs = allLogs.filter(log => {
    // Date filter
    const logDate = log.fecha;
    if (state.dashboardFilters.date === 'today' && logDate < todayStr) return false;
    if (state.dashboardFilters.date === 'week' && logDate < weekAgoStr) return false;
    if (state.dashboardFilters.date === 'month' && logDate < monthStartStr) return false;

    // Country filter
    if (state.dashboardFilters.pais && log.user_pais !== state.dashboardFilters.pais) return false;

    // Maker filter
    if (state.dashboardFilters.maker && log.user_name !== state.dashboardFilters.maker) return false;

    // Search filter
    if (state.dashboardFilters.search) {
      const q = state.dashboardFilters.search.toLowerCase();
      const item = items.find(i => i.id === log.item_id);
      const itemName = item ? item.name.toLowerCase() : '';
      if (!itemName.includes(q) && !log.user_name.toLowerCase().includes(q)) return false;
    }

    return true;
  });

  // Calculate Metrics
  let totalFab = 0;
  let totalEnt = 0;
  const activeMakersSet = new Set();
  const itemsProduction = {};

  items.forEach(item => {
    itemsProduction[item.id] = { name: item.name, desc: item.desc, priority: item.priority, fab: 0, ent: 0 };
  });

  filteredLogs.forEach(log => {
    totalFab += log.fab;
    totalEnt += log.ent;
    activeMakersSet.add(log.user_name);

    if (itemsProduction[log.item_id]) {
      itemsProduction[log.item_id].fab += log.fab;
      itemsProduction[log.item_id].ent += log.ent;
    }
  });

  // Render Metric KPI widgets
  document.getElementById('kpi-total-fab').textContent = totalFab;
  document.getElementById('kpi-total-ent').textContent = totalEnt;
  document.getElementById('kpi-total-pieces').textContent = items.length;
  document.getElementById('kpi-total-makers').textContent = activeMakersSet.size;

  // Render items rows chart lists
  const sortedItems = Object.entries(itemsProduction)
    .map(([id, val]) => ({ id, ...val }))
    .sort((a, b) => b.fab - a.fab)
    .filter(item => item.fab > 0 || item.ent > 0); // only show configured items

  const chartContainer = document.getElementById('dash-chart-list');
  chartContainer.innerHTML = '';

  if (sortedItems.length === 0) {
    chartContainer.innerHTML = '<div class="text-center py-5 ">No se encontró producción con los filtros seleccionados.</div>';
    return;
  }

  const maxProductionVal = Math.max(...sortedItems.map(i => i.fab), 1);

  sortedItems.forEach(item => {
    const fabPct = Math.round((item.fab / maxProductionVal) * 100);
    const entPct = Math.round((item.ent / maxProductionVal) * 100);

    const labelPriorityBadge = item.priority === 'alta' ? '<span class="badge bg-warning text-dark ms-2" style="font-size: 8px;">PRIORITARIA</span>' : '';
    const descText = item.desc ? `<span class="" style="font-size: 11px;"> · ${item.desc}</span>` : '';

    chartContainer.innerHTML += `
      <div class="glass-panel p-3 mb-3">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <div>
            <div class="fw-bold fs-6">${item.name} ${descText} ${labelPriorityBadge}</div>
          </div>
          <div class="d-flex gap-3 text-end">
            <div>
              <div class="fw-bold fs-5 text-warning">${item.fab}</div>
              <div style="font-size: 8px; text-transform: uppercase; color: rgba(255,255,255,0.45);">Fabricadas</div>
            </div>
            <div>
              <div class="fw-bold fs-5 text-success">${item.ent}</div>
              <div style="font-size: 8px; text-transform: uppercase; color: rgba(255,255,255,0.45);">Entregadas</div>
            </div>
          </div>
        </div>
        <div class="progress bg-dark" style="height: 10px; border-radius: 5px; overflow: hidden; display: flex; gap: 2px;">
          <div class="progress-bar bg-warning" role="progressbar" style="width: ${fabPct}%" aria-valuenow="${item.fab}" aria-valuemin="0" aria-valuemax="${maxProductionVal}"></div>
          <div class="progress-bar bg-success" role="progressbar" style="width: ${entPct}%" aria-valuenow="${item.ent}" aria-valuemin="0" aria-valuemax="${maxProductionVal}"></div>
        </div>
      </div>
    `;
  });
}

// Render Admin Panel
function renderAdminPanel() {
  const users = state.users;
  const items = state.items;

  // 1. Render Users Table
  const userTableBody = document.getElementById('admin-users-tbody');
  userTableBody.innerHTML = '';

  users.forEach(user => {
    const isSelf = user.id === state.currentUser.id;
    const selfTag = isSelf ? '<span class="badge bg-info text-dark ms-1" style="font-size:9px;">Tú</span>' : '';
    const deleteBtnAttr = isSelf ? 'disabled title="No puedes eliminarte a ti mismo"' : `onclick="adminDeleteUser('${user.id}')"`;

    userTableBody.innerHTML += `
      <tr>
        <td>
          <div class="fw-bold">${user.name} ${selfTag}</div>
          <div class="" style="font-size: 11px; color: rgba(255,255,255,0.55);">${user.email || 'Sin correo'}</div>
        </td>
        <td style="font-size: 13px;">${user.empresa || '—'}<br><span class="">${user.pais || '—'}</span></td>
        <td>
          <span class="role-badge ${user.role}" style="font-size:11px; padding: 3px 10px;">${user.role}</span>
        </td>
        <td>
          <div class="d-flex gap-2">
            <button class="btn btn-sm" style="background: rgba(245,168,35,0.15); border: 1px solid rgba(245,168,35,0.3); color: var(--amber); padding: 4px 10px; border-radius: 8px; font-size: 12px;"
                    onclick="adminOpenEditModal('${user.id}')" title="Editar usuario">✏️</button>
            <button class="btn btn-sm" style="background: rgba(255,82,82,0.12); border: 1px solid rgba(255,82,82,0.25); color: #ff5252; padding: 4px 10px; border-radius: 8px; font-size: 12px;"
                    ${deleteBtnAttr} title="Eliminar usuario">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  });

  // 2. Render Pieces Table
  const piecesTableBody = document.getElementById('admin-pieces-tbody');
  piecesTableBody.innerHTML = '';

  items.forEach(item => {
    const badgeColor = item.priority === 'alta' ? 'bg-warning text-dark' : 'bg-secondary';
    const badgeLabel = item.priority === 'alta' ? 'Alta' : 'Normal';
    const btnLabel = item.priority === 'alta' ? '⬇️ Bajar' : '⬆️ Subir';

    piecesTableBody.innerHTML += `
      <tr>
        <td>
          <div class="fw-bold">${item.name}</div>
          <div class="" style="font-size: 11px; color: rgba(255,255,255,0.55);">${item.desc || 'Modelo Base'}</div>
        </td>
        <td style="font-size: 13px;">👤 ${item.created_by}</td>
        <td>
          <span class="badge ${badgeColor}" id="p-badge-${item.id}">${badgeLabel}</span>
        </td>
        <td>
          <div class="d-flex gap-2">
            <button id="p-btn-${item.id}" class="btn btn-sm btn-secondary-custom"
                    style="padding: 4px 10px; font-size: 11px;"
                    onclick="adminTogglePriority('${item.id}')">
              ${btnLabel}
            </button>
            <button class="btn btn-sm" 
                    style="background: rgba(255,82,82,0.12); border: 1px solid rgba(255,82,82,0.25); color: #ff5252; padding: 4px 10px; border-radius: 8px; font-size: 11px;"
                    onclick="adminDeletePiece('${item.id}')" title="Eliminar pieza">🗑️</button>
          </div>
        </td>
      </tr>
    `;
  });
}

// Admin: Open Edit User bottom sheet modal
function adminOpenEditModal(userId) {
  const user = state.users.find(u => u.id === userId);
  if (!user) return;

  document.getElementById('edit-user-id').value = user.id;
  document.getElementById('edit-user-name').value = user.name || '';
  document.getElementById('edit-user-email').value = user.email || '';
  document.getElementById('edit-user-empresa').value = user.empresa || '';
  document.getElementById('edit-user-pais').value = user.pais || '';
  document.getElementById('edit-user-role').value = user.role || 'maker';
  document.getElementById('edit-user-password').value = '';

  document.getElementById('edit-user-modal').classList.add('open');
}

// Admin: Close Edit User modal
function adminCloseEditModal() {
  document.getElementById('edit-user-modal').classList.remove('open');
}

// Admin: Save edited user data
async function adminSaveEditUser(event) {
  event.preventDefault();
  const userId = document.getElementById('edit-user-id').value;
  const user = state.users.find(u => u.id === userId);
  if (!user) return;

  const newName = document.getElementById('edit-user-name').value.trim();
  const newEmail = document.getElementById('edit-user-email').value.trim();
  const newEmpresa = document.getElementById('edit-user-empresa').value.trim();
  const newPais = document.getElementById('edit-user-pais').value.trim();
  const newRole = document.getElementById('edit-user-role').value;
  const newPassword = document.getElementById('edit-user-password').value.trim();

  const btn = event.target.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = 'Guardando...';

  try {
    if (getSupabaseClient()) {
      // Update public.profiles
      const { error: profileErr } = await getSupabaseClient()
        .from('profiles')
        .update({
          name: newName,
          empresa: newEmpresa,
          pais: newPais,
          role: newRole
        })
        .eq('id', userId);
      if (profileErr) throw profileErr;

      // Handle self email/password updates
      if (newPassword || newEmail !== user.email) {
        if (userId === state.currentUser.id) {
          const updateData = {};
          if (newPassword) updateData.password = newPassword;
          if (newEmail !== user.email) updateData.email = newEmail;
          
          const { error: authErr } = await getSupabaseClient().auth.updateUser(updateData);
          if (authErr) throw authErr;
        } else {
          showToast('⚠️ Correo/Contraseña de otros usuarios solo se cambian desde el panel de Supabase Auth.', 'warning');
        }
      }
    }

    // Update cache
    user.name = newName;
    user.empresa = newEmpresa;
    user.pais = newPais;
    user.role = newRole;

    // If admin edited themselves, update session too
    if (userId === state.currentUser.id) {
      state.currentUser = { ...state.currentUser, name: newName, empresa: newEmpresa, pais: newPais, role: newRole };
      sessionStorage.setItem('currentUser', JSON.stringify(state.currentUser));
      document.getElementById('user-profile-name').textContent = newName;
      document.getElementById('user-profile-company').textContent = `${newEmpresa} · ${newPais}`;
    }

    adminCloseEditModal();
    renderAdminPanel();
    showToast(`✅ "${newName}" actualizado`);
  } catch (err) {
    showToast('❌ Error al actualizar usuario: ' + err.message, 'danger');
  } finally {
    btn.disabled = false;
    btn.textContent = '💾 Guardar Cambios';
  }
}

// Admin: Delete user permanently
function adminDeleteUser(userId) {
  const user = state.users.find(u => u.id === userId);
  if (!user) return;

  showConfirm(
    `¿Eliminar a "${user.name}"?`,
    `Su perfil se borrará del sistema. Sus registros de producción se conservarán.`,
    async () => {
      try {
        if (getSupabaseClient()) {
          const { error } = await getSupabaseClient().from('profiles').delete().eq('id', userId);
          if (error) throw error;
        }

        state.users = state.users.filter(u => u.id !== userId);
        renderAdminPanel();
        showToast(`🗑️ "${user.name}" eliminado`, 'danger');
      } catch (err) {
        showToast('❌ Error al eliminar usuario: ' + err.message, 'danger');
      }
    }
  );
}

// Admin: Delete piece permanently
function adminDeletePiece(itemId) {
  const item = state.items.find(i => i.id === itemId);
  if (!item) return;

  showConfirm(
    `¿Eliminar pieza "${item.name}"?`,
    `Se borrará la pieza de forma permanente. Sus registros de producción históricos se conservarán.`,
    async () => {
      try {
        if (getSupabaseClient()) {
          const { error } = await getSupabaseClient().from('items').delete().eq('id', itemId);
          if (error) throw error;
        }

        state.items = state.items.filter(i => i.id !== itemId);
        renderAdminPanel();
        renderCatalog();
        showToast(`🗑️ "${item.name}" eliminada`, 'danger');
      } catch (err) {
        showToast('❌ Error al eliminar pieza: ' + err.message, 'danger');
      }
    }
  );
}

// Lightweight toast notification helper
function showToast(msg, type = 'success') {
  const existing = document.getElementById('admin-toast');
  if (existing) existing.remove();

  const colors = { success: '#6DB87A', warning: '#F5A823', danger: '#ff5252' };
  const toast = document.createElement('div');
  toast.id = 'admin-toast';
  toast.style.cssText = `
    position: fixed; bottom: 90px; left: 50%; transform: translateX(-50%);
    background: #1E2145; border: 1px solid ${colors[type] || colors.success};
    color: #fff; padding: 10px 20px; border-radius: 30px; font-size: 13px;
    font-weight: 700; z-index: 9999; box-shadow: 0 8px 24px rgba(0,0,0,0.4);
    animation: slideUp 0.3s ease; white-space: nowrap;
  `;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

// Custom in-page confirm dialog (replaces native window.confirm)
function showConfirm(title, subtitle, onConfirm) {
  const existing = document.getElementById('custom-confirm-overlay');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'custom-confirm-overlay';
  overlay.style.cssText = `
    position: fixed; inset: 0; z-index: 2000;
    background: rgba(10,12,30,0.8); backdrop-filter: blur(6px);
    display: flex; align-items: center; justify-content: center; padding: 24px;
  `;
  overlay.innerHTML = `
    <div style="background: #1E2145; border: 1px solid rgba(255,255,255,0.1);
                border-radius: 20px; padding: 28px 24px; max-width: 360px; width: 100%;
                box-shadow: 0 20px 60px rgba(0,0,0,0.5); text-align: center;">
      <div style="font-size: 40px; margin-bottom: 12px;">⚠️</div>
      <div style="font-size: 17px; font-weight: 800; color: #fff; margin-bottom: 8px;">${title}</div>
      <div style="font-size: 13px; color: rgba(255,255,255,0.6); margin-bottom: 24px;">${subtitle}</div>
      <div style="display: flex; gap: 10px;">
        <button id="confirm-cancel-btn"
          style="flex:1; padding: 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.15);
                 background: rgba(255,255,255,0.07); color: #fff; font-weight: 700; cursor: pointer; font-size: 14px;">
          Cancelar
        </button>
        <button id="confirm-ok-btn"
          style="flex:1; padding: 12px; border-radius: 12px; border: none;
                 background: #ff5252; color: #fff; font-weight: 800; cursor: pointer; font-size: 14px;">
          Confirmar
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  document.getElementById('confirm-cancel-btn').onclick = () => overlay.remove();
  document.getElementById('confirm-ok-btn').onclick = () => {
    overlay.remove();
    onConfirm();
  };
}

// Admin Action: Toggle Priority of splint piece
async function adminTogglePriority(itemId) {
  const item = state.items.find(i => i.id === itemId);
  if (!item) return;

  const newPriority = item.priority === 'alta' ? 'normal' : 'alta';

  try {
    if (getSupabaseClient()) {
      const { error } = await getSupabaseClient()
        .from('items')
        .update({ priority: newPriority })
        .eq('id', itemId);
      if (error) throw error;
    }

    item.priority = newPriority;

    // Update badge in-place (no full re-render = no scroll jump)
    const badge = document.getElementById(`p-badge-${itemId}`);
    if (badge) {
      badge.textContent = newPriority === 'alta' ? 'Alta' : 'Normal';
      badge.className = `badge ${newPriority === 'alta' ? 'bg-warning text-dark' : 'bg-secondary'}`;
    }

    // Update the button text in-place
    const btn = document.getElementById(`p-btn-${itemId}`);
    if (btn) {
      btn.textContent = newPriority === 'alta' ? '⬇️ Bajar' : '⬆️ Subir';
    }

    const newLabel = newPriority === 'alta' ? '⬆️ Alta Prioridad' : '➡️ Normal';
    showToast(`✅ ${item.name}: ${newLabel}`, newPriority === 'alta' ? 'warning' : 'success');

    // Reload catalog in background so the piece moves between sections
    renderCatalog();
  } catch (err) {
    showToast('❌ Error al actualizar prioridad: ' + err.message, 'danger');
  }
}

// Submit production logs (Maker/Admin)
async function submitRegisterLog(event) {
  event.preventDefault();
  const fab = parseInt(document.getElementById('reg-fab').value) || 0;
  const ent = parseInt(document.getElementById('reg-ent').value) || 0;
  const date = document.getElementById('reg-date').value;
  const notes = document.getElementById('reg-notes').value.trim();

  if (fab === 0 && ent === 0) {
    alert('Por favor ingresa al menos 1 unidad fabricada o entregada.');
    return;
  }

  const item = state.items.find(i => i.id === selectedItemId);
  if (!item) return;

  const logId = generateLogId();
  const newLog = {
    id: logId,
    item_id: selectedItemId,
    user_id: state.currentUser.id === 'guest' ? null : state.currentUser.id,
    user_name: state.currentUser.name,
    user_pais: state.currentUser.pais,
    fecha: date,
    fab: fab,
    ent: ent,
    notas: notes
  };

  const btn = document.getElementById('btn-reg');
  btn.disabled = true;
  btn.textContent = 'Registrando...';

  try {
    if (getSupabaseClient()) {
      const { error } = await getSupabaseClient().from('production_logs').insert([newLog]);
      if (error) throw error;
    }

    // Add to session logs for counter logic
    state.sessionLogs.push(newLog);
    updateSessionHeader();

    // Hide modal
    closeRegisterLogModal();

    // Show Success Screen
    const checkMsg = document.getElementById('success-msg');
    const checkCode = document.getElementById('success-code');

    const labelParts = [];
    if (fab > 0) labelParts.push(`${fab} fabricadas`);
    if (ent > 0) labelParts.push(`${ent} entregadas`);

    checkMsg.textContent = `${item.name}: ${labelParts.join(' y ')}. ¡Gracias ${state.currentUser.name}!`;
    checkCode.textContent = `Código de registro: ${logId}`;

    const successScreen = document.getElementById('success-screen');
    successScreen.classList.add('show');
  } catch (err) {
    alert('Error al registrar producción: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = '✅ Registrar';
  }
}

// Exit Success Screen
function closeSuccessScreen() {
  document.getElementById('success-screen').classList.remove('show');
  switchTab('catalog');
}

// Submit creation of new item (Maker/Admin)
function submitCreateItem(event) {
  event.preventDefault();
  const name = document.getElementById('create-name').value.trim();
  const desc = document.getElementById('create-variant').value.trim();
  const fab = parseInt(document.getElementById('create-fab').value) || 0;
  const ent = parseInt(document.getElementById('create-ent').value) || 0;
  const date = document.getElementById('create-date').value;
  const notes = document.getElementById('create-notes').value.trim();
  const photoInput = document.getElementById('create-photo-input');

  if (!name) {
    alert('El nombre del modelo es obligatorio.');
    return;
  }

  const itemId = 'itm-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);

  const saveItem = async (photoBase64) => {
    const newItem = {
      id: itemId,
      name: name,
      desc: desc,
      created_by: state.currentUser.name,
      created_by_id: state.currentUser.id === 'guest' ? null : state.currentUser.id,
      priority: 'normal', // Default newly created pieces to normal priority
      photo: photoBase64,
      created_at: new Date(date).toISOString()
    };

    const btn = event.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Creando modelo...';

    try {
      if (getSupabaseClient()) {
        const { error } = await getSupabaseClient().from('items').insert([newItem]);
        if (error) throw error;

        // If initial units are supplied, write a production log
        if (fab > 0 || ent > 0) {
          const logId = generateLogId();
          const newLog = {
            id: logId,
            item_id: itemId,
            user_id: state.currentUser.id === 'guest' ? null : state.currentUser.id,
            user_name: state.currentUser.name,
            user_pais: state.currentUser.pais,
            fecha: date,
            fab: fab,
            ent: ent,
            notas: notes || 'Registro inicial al crear modelo.'
          };

          const { error: logErr } = await getSupabaseClient().from('production_logs').insert([newLog]);
          if (logErr) throw logErr;

          state.sessionLogs.push(newLog);
          updateSessionHeader();
        }
      }

      // Trigger Success feedback
      const checkMsg = document.getElementById('success-msg');
      const checkCode = document.getElementById('success-code');

      checkMsg.textContent = `Se ha creado el modelo "${name}" correctamente.`;
      checkCode.textContent = `Código de pieza: ${itemId.toUpperCase()}`;

      document.getElementById('success-screen').classList.add('show');
    } catch (err) {
      alert('Error al crear pieza: ' + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = '💾 Crear Modelo';
    }
  };

  // Check if file is uploaded and parse as base64
  if (photoInput.files && photoInput.files[0]) {
    const reader = new FileReader();
    reader.onload = function (e) {
      saveItem(e.target.result);
    };
    reader.readAsDataURL(photoInput.files[0]);
  } else {
    // Save without custom photo (will fallback to SVG placeholder)
    saveItem(null);
  }
}

// Preview uploaded photo during item creation
function handleCreatePhotoUpload(input) {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const preview = document.getElementById('create-photo-preview');
      preview.src = e.target.result;
      preview.style.display = 'block';

      // Hide upload icon & label text
      document.querySelector('.photo-upload-area .upload-icon').style.display = 'none';
      document.querySelector('.photo-upload-area .upload-label').style.display = 'none';
    };
    reader.readAsDataURL(input.files[0]);
  }
}

// Download CSV report of filtered production logs
function downloadReportCsv() {
  const allLogs = state.productionLogs;
  const items = state.items;

  // Filter logs exactly like dashboard render
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const toYmd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

  const todayStr = toYmd(now);
  const weekAgoStr = toYmd(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000));
  const monthStartStr = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-01';

  const rows = allLogs.filter(log => {
    const logDate = log.fecha;
    if (state.dashboardFilters.date === 'today' && logDate < todayStr) return false;
    if (state.dashboardFilters.date === 'week' && logDate < weekAgoStr) return false;
    if (state.dashboardFilters.date === 'month' && logDate < monthStartStr) return false;
    if (state.dashboardFilters.pais && log.user_pais !== state.dashboardFilters.pais) return false;
    if (state.dashboardFilters.maker && log.user_name !== state.dashboardFilters.maker) return false;

    if (state.dashboardFilters.search) {
      const q = state.dashboardFilters.search.toLowerCase();
      const item = items.find(i => i.id === log.item_id);
      const itemName = item ? item.name.toLowerCase() : '';
      if (!itemName.includes(q) && !log.user_name.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  if (rows.length === 0) {
    alert('No hay registros de producción que exportar con los filtros actuales.');
    return;
  }

  // Compile CSV contents
  const headers = ['ID Registro', 'Fecha', 'ID Pieza', 'Modelo', 'Variante', 'Maker', 'Pais', 'Fabricadas', 'Entregadas', 'Notas'];
  const csvLines = [headers.join(',')];

  rows.forEach(log => {
    const item = items.find(i => i.id === log.item_id) || {};
    const itemName = item.name || 'Desconocido';
    const itemDesc = item.desc || '';

    const line = [
      log.id,
      log.fecha,
      log.item_id,
      `"${itemName.replace(/"/g, '""')}"`,
      `"${itemDesc.replace(/"/g, '""')}"`,
      `"${log.user_name.replace(/"/g, '""')}"`,
      `"${log.user_pais.replace(/"/g, '""')}"`,
      log.fab,
      log.ent,
      `"${(log.notes || log.notas || '').replace(/"/g, '""')}"`
    ];
    csvLines.push(line.join(','));
  });

  // Trigger download
  const csvString = '\uFEFF' + csvLines.join('\n'); // Add BOM for Excel UTF-8 compatibility
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `reporte_produccion_makers_${todayStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
