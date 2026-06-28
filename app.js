// Makers Colombia por Venezuela - Application Logic

// Database Helper
const db = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (e) {
      return null;
    }
  },
  set(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  },
  init() {
    // 1. Initial Users Database
    if (!this.get('users')) {
      const initialUsers = [
        { id: 'usr-1', name: 'Admin Principal', email: 'admin@makers.org', password: 'admin123', role: 'admin', pais: 'Colombia', empresa: 'Makers Colombia HQ' },
        { id: 'usr-2', name: 'Carlos Mendoza', email: 'maker1@makers.org', password: 'maker123', role: 'maker', pais: 'Colombia', empresa: '3D Print Colombia' },
        { id: 'usr-3', name: 'Elena Rivas', email: 'maker2@makers.org', password: 'maker123', role: 'maker', pais: 'Venezuela', empresa: 'Makers Caracas' }
      ];
      this.set('users', initialUsers);
    }

    // 2. Initial Items (Splint Models) Database
    if (!this.get('items')) {
      const initialItems = [
        { id: 'itm-1', name: 'Férula Intrinseco Plus', desc: 'Derecho', createdBy: 'Carlos Mendoza', creatorId: 'usr-2', priority: 'alta', createdAt: '2026-06-01' },
        { id: 'itm-2', name: 'Férula Intrinseco Plus', desc: 'Izquierdo', createdBy: 'Carlos Mendoza', creatorId: 'usr-2', priority: 'alta', createdAt: '2026-06-01' },
        { id: 'itm-3', name: 'FTM GRANDE Metacarpo', desc: 'Derecho', createdBy: 'Elena Rivas', creatorId: 'usr-3', priority: 'alta', createdAt: '2026-06-02' },
        { id: 'itm-4', name: 'FTM GRANDE Metacarpo', desc: 'Izquierdo', createdBy: 'Elena Rivas', creatorId: 'usr-3', priority: 'normal', createdAt: '2026-06-02' },
        { id: 'itm-5', name: 'FTM MEDIANA Metacarpo', desc: 'Universal', createdBy: 'Carlos Mendoza', creatorId: 'usr-2', priority: 'alta', createdAt: '2026-06-03' },
        { id: 'itm-6', name: 'FTM PEQUEÑA Metacarpo', desc: 'Universal', createdBy: 'Elena Rivas', creatorId: 'usr-3', priority: 'normal', createdAt: '2026-06-04' },
        { id: 'itm-7', name: 'Codo Braquiopalmar', desc: 'Mediana', createdBy: 'Carlos Mendoza', creatorId: 'usr-2', priority: 'alta', createdAt: '2026-06-05' },
        { id: 'itm-8', name: 'Antebrazo Braquiopalmar', desc: 'Derecho', createdBy: 'Carlos Mendoza', creatorId: 'usr-2', priority: 'normal', createdAt: '2026-06-06' }
      ];
      this.set('items', initialItems);
    }

    // 3. Initial Production Logs (Populating historical stats)
    if (!this.get('productionLogs')) {
      const initialLogs = [
        { id: 'MCO-20260610-103522-ABCD', itemId: 'itm-1', userId: 'usr-2', userName: 'Carlos Mendoza', userEmpresa: '3D Print Colombia', userPais: 'Colombia', fecha: '2026-06-10', fab: 15, ent: 12, notas: 'Talla Adulto L' },
        { id: 'MCO-20260611-124015-XYZ1', itemId: 'itm-3', userId: 'usr-3', userName: 'Elena Rivas', userEmpresa: 'Makers Caracas', userPais: 'Venezuela', fecha: '2026-06-11', fab: 25, ent: 20, notas: 'Hospital Militar Caracas' },
        { id: 'MCO-20260614-162002-KDFG', itemId: 'itm-2', userId: 'usr-2', userName: 'Carlos Mendoza', userEmpresa: '3D Print Colombia', userPais: 'Colombia', fecha: '2026-06-14', fab: 12, ent: 10, notas: 'Entregado a Fundación Médica' },
        { id: 'MCO-20260618-111054-PLMN', itemId: 'itm-5', userId: 'usr-2', userName: 'Carlos Mendoza', userEmpresa: '3D Print Colombia', userPais: 'Colombia', fecha: '2026-06-18', fab: 30, ent: 25, notas: 'Despachado por correo' },
        { id: 'MCO-20260620-154412-QRTY', itemId: 'itm-7', userId: 'usr-2', userName: 'Carlos Mendoza', userEmpresa: '3D Print Colombia', userPais: 'Colombia', fecha: '2026-06-20', fab: 8, ent: 5, notas: 'Para niño de 8 años' },
        { id: 'MCO-20260622-093345-OPAS', itemId: 'itm-4', userId: 'usr-3', userName: 'Elena Rivas', userEmpresa: 'Makers Caracas', userPais: 'Venezuela', fecha: '2026-06-22', fab: 18, ent: 18, notas: 'Donación completa' },
        { id: 'MCO-20260625-141209-ZXC2', itemId: 'itm-8', userId: 'usr-2', userName: 'Carlos Mendoza', userEmpresa: '3D Print Colombia', userPais: 'Colombia', fecha: '2026-06-25', fab: 22, ent: 15, notas: 'Pedido Clínica Infantil' },
        { id: 'MCO-20260626-170044-TGBH', itemId: 'itm-6', userId: 'usr-3', userName: 'Elena Rivas', userEmpresa: 'Makers Caracas', userPais: 'Venezuela', fecha: '2026-06-26', fab: 14, ent: 8, notas: 'Proceso de esterilización' }
      ];
      this.set('productionLogs', initialLogs);
    }
  },
  reset() {
    localStorage.removeItem('users');
    localStorage.removeItem('items');
    localStorage.removeItem('productionLogs');
    this.init();
  }
};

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
  sessionLogs: [] // Entries added in the current session
};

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
function checkSession() {
  const user = sessionStorage.getItem('currentUser');
  if (user) {
    state.currentUser = JSON.parse(user);
    showAppScreen();
  } else {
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
function switchTab(tabId) {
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
  const items = db.get('items') || [];
  const logs = db.get('productionLogs') || [];

  // Calculate totals per item
  const itemStats = {};
  items.forEach(item => {
    itemStats[item.id] = { fab: 0, ent: 0 };
  });
  logs.forEach(log => {
    if (itemStats[log.itemId]) {
      itemStats[log.itemId].fab += log.fab;
      itemStats[log.itemId].ent += log.ent;
    }
  });

  // Filter Catalog
  const searchVal = document.getElementById('catalog-search').value.toLowerCase().trim();
  const filteredItems = items.filter(item => {
    return item.name.toLowerCase().includes(searchVal) ||
      item.desc.toLowerCase().includes(searchVal) ||
      item.createdBy.toLowerCase().includes(searchVal);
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
    const descText = item.desc ? `<div class="card-sub  fs-7 mb-2">${item.desc}</div>` : '';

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
            <div class="badge-owner">👤 ${item.createdBy}</div>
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
  const items = db.get('items') || [];
  const item = items.find(i => i.id === itemId);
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

function closeRegisterLogModal() {
  const modal = document.getElementById('register-log-modal');
  modal.classList.remove('open');
  selectedItemId = null;
}

// Render Totales / Dashboard statistics
function renderDashboard() {
  const allLogs = db.get('productionLogs') || [];
  const items = db.get('items') || [];
  const users = db.get('users') || [];

  // 1. Fill Filters Dropdowns
  const makerFilter = document.getElementById('dash-filter-maker');
  const uniqueMakers = [...new Set(allLogs.map(l => l.userName))].sort();
  makerFilter.innerHTML = '<option value="">Todos los Makers</option>';
  uniqueMakers.forEach(m => {
    const selected = state.dashboardFilters.maker === m ? 'selected' : '';
    makerFilter.innerHTML += `<option value="${m}" ${selected}>${m}</option>`;
  });

  const paisFilter = document.getElementById('dash-filter-pais');
  const uniquePaises = [...new Set(allLogs.map(l => l.userPais).filter(Boolean))].sort();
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
    if (state.dashboardFilters.pais && log.userPais !== state.dashboardFilters.pais) return false;

    // Maker filter
    if (state.dashboardFilters.maker && log.userName !== state.dashboardFilters.maker) return false;

    // Search filter
    if (state.dashboardFilters.search) {
      const q = state.dashboardFilters.search.toLowerCase();
      // Need to find the item details
      const item = items.find(i => i.id === log.itemId);
      const itemName = item ? item.name.toLowerCase() : '';
      if (!itemName.includes(q) && !log.userName.toLowerCase().includes(q)) return false;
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
    activeMakersSet.add(log.userName);

    if (itemsProduction[log.itemId]) {
      itemsProduction[log.itemId].fab += log.fab;
      itemsProduction[log.itemId].ent += log.ent;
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
              <div style="font-size: 8px; text-transform: uppercase; color: var(--);">Fabricadas</div>
            </div>
            <div>
              <div class="fw-bold fs-5 text-success">${item.ent}</div>
              <div style="font-size: 8px; text-transform: uppercase; color: var(--);">Entregadas</div>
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
  const users = db.get('users') || [];
  const items = db.get('items') || [];

  // 1. Render Users Table
  const userTableBody = document.getElementById('admin-users-tbody');
  userTableBody.innerHTML = '';

  users.forEach(user => {
    const isSelf = user.email === state.currentUser.email;
    const selfTag = isSelf ? '<span class="badge bg-info text-dark ms-1" style="font-size:9px;">Tú</span>' : '';
    const deleteBtnAttr = isSelf ? 'disabled title="No puedes eliminarte a ti mismo"' : `onclick="adminDeleteUser('${user.id}')"`;

    userTableBody.innerHTML += `
      <tr>
        <td>
          <div class="fw-bold">${user.name} ${selfTag}</div>
          <div class="" style="font-size: 11px;">${user.email}</div>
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
          <div class="" style="font-size: 11px;">${item.desc || 'Modelo Base'}</div>
        </td>
        <td style="font-size: 13px;">👤 ${item.createdBy}</td>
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
  const users = db.get('users') || [];
  const user = users.find(u => u.id === userId);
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
function adminSaveEditUser(event) {
  event.preventDefault();
  const userId = document.getElementById('edit-user-id').value;
  const users = db.get('users') || [];
  const userIdx = users.findIndex(u => u.id === userId);
  if (userIdx === -1) return;

  const newPassword = document.getElementById('edit-user-password').value.trim();

  users[userIdx] = {
    ...users[userIdx],
    name: document.getElementById('edit-user-name').value.trim(),
    email: document.getElementById('edit-user-email').value.trim(),
    empresa: document.getElementById('edit-user-empresa').value.trim(),
    pais: document.getElementById('edit-user-pais').value.trim(),
    role: document.getElementById('edit-user-role').value,
    ...(newPassword ? { password: newPassword } : {})
  };

  db.set('users', users);

  // If admin edited themselves, update session too
  if (userId === state.currentUser.id) {
    state.currentUser = users[userIdx];
    sessionStorage.setItem('currentUser', JSON.stringify(users[userIdx]));
    document.getElementById('user-profile-name').textContent = users[userIdx].name;
    document.getElementById('user-profile-company').textContent =
      `${users[userIdx].empresa} · ${users[userIdx].pais}`;
  }

  adminCloseEditModal();
  renderAdminPanel();
  showToast(`✅ "${users[userIdx].name}" actualizado`);
}

// Admin: Delete user permanently
function adminDeleteUser(userId) {
  const users = db.get('users') || [];
  const user = users.find(u => u.id === userId);
  if (!user) return;

  showConfirm(
    `¿Eliminar a "${user.name}"?`,
    `Sus registros de producción se conservarán en el sistema.`,
    () => {
      db.set('users', users.filter(u => u.id !== userId));
      renderAdminPanel();
      showToast(`🗑️ "${user.name}" eliminado`, 'danger');
    }
  );
}

// Admin: Delete piece permanently
function adminDeletePiece(itemId) {
  const items = db.get('items') || [];
  const item = items.find(i => i.id === itemId);
  if (!item) return;

  showConfirm(
    `¿Eliminar pieza "${item.name}"?`,
    `Se borrará la pieza de forma permanente. Sus registros de producción históricos se conservarán.`,
    () => {
      db.set('items', items.filter(i => i.id !== itemId));
      renderAdminPanel();
      renderCatalog();
      showToast(`🗑️ "${item.name}" eliminada`, 'danger');
    }
  );
}

// Lightweight toast notification helper
function showToast(msg, type = 'success') {
  // Remove existing toast if present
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

// Custom in-page confirm dialog (replaces native window.confirm which Chrome can suppress)
function showConfirm(title, subtitle, onConfirm) {
  // Remove any existing confirm overlay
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
          Eliminar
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

// Admin Action: Change role of user
function adminChangeRole(userId, newRole) {
  const users = db.get('users') || [];
  const user = users.find(u => u.id === userId);
  if (!user) return;

  user.role = newRole;
  db.set('users', users);

  const roleLabel = newRole === 'admin' ? '⚙️ Admin' : '🔧 Maker';
  showToast(`✅ ${user.name} ahora es ${roleLabel}`);
}

// Admin Action: Toggle Priority of splint piece
function adminTogglePriority(itemId) {
  const items = db.get('items') || [];
  const item = items.find(i => i.id === itemId);
  if (!item) return;

  item.priority = item.priority === 'alta' ? 'normal' : 'alta';
  db.set('items', items);

  // Update badge in-place (no full re-render = no scroll jump)
  const badge = document.getElementById(`p-badge-${itemId}`);
  if (badge) {
    badge.textContent = item.priority === 'alta' ? 'Alta' : 'Normal';
    badge.className = `badge ${item.priority === 'alta' ? 'bg-warning text-dark' : 'bg-secondary'}`;
  }

  // Update the button text in-place
  const btn = document.getElementById(`p-btn-${itemId}`);
  if (btn) {
    btn.textContent = item.priority === 'alta' ? '⬇️ Bajar' : '⬆️ Subir';
  }

  const newLabel = item.priority === 'alta' ? '⬆️ Alta Prioridad' : '➡️ Normal';
  showToast(`✅ ${item.name}: ${newLabel}`, item.priority === 'alta' ? 'warning' : 'success');

  // Reload catalog in background so the piece moves between sections
  renderCatalog();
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

  const items = db.get('items') || [];
  const item = items.find(i => i.id === selectedItemId);
  if (!item) return;

  const logId = generateLogId();
  const newLog = {
    id: logId,
    itemId: selectedItemId,
    userId: state.currentUser.id,
    userName: state.currentUser.name,
    userEmpresa: state.currentUser.empresa,
    userPais: state.currentUser.pais,
    fecha: date,
    fab: fab,
    ent: ent,
    notas: notes
  };

  // Save to localStorage
  const logs = db.get('productionLogs') || [];
  logs.push(newLog);
  db.set('productionLogs', logs);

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

  const items = db.get('items') || [];
  const itemId = 'itm-' + (items.length + 1) + '-' + Math.random().toString(36).substring(2, 6);

  const saveItem = (photoBase64) => {
    const newItem = {
      id: itemId,
      name: name,
      desc: desc,
      createdBy: state.currentUser.name,
      creatorId: state.currentUser.id,
      priority: 'normal', // Default newly created pieces to normal priority
      photo: photoBase64,
      createdAt: date
    };

    items.push(newItem);
    db.set('items', items);

    // If initial units are supplied, write a production log
    if (fab > 0 || ent > 0) {
      const logId = generateLogId();
      const newLog = {
        id: logId,
        itemId: itemId,
        userId: state.currentUser.id,
        userName: state.currentUser.name,
        userEmpresa: state.currentUser.empresa,
        userPais: state.currentUser.pais,
        fecha: date,
        fab: fab,
        ent: ent,
        notas: notes || 'Registro inicial al crear modelo.'
      };

      const logs = db.get('productionLogs') || [];
      logs.push(newLog);
      db.set('productionLogs', logs);

      state.sessionLogs.push(newLog);
      updateSessionHeader();
    }

    // Trigger Success feedback
    const checkMsg = document.getElementById('success-msg');
    const checkCode = document.getElementById('success-code');

    checkMsg.textContent = `Se ha creado el modelo "${name}" correctamente.`;
    checkCode.textContent = `Código de pieza: ${itemId.toUpperCase()}`;

    document.getElementById('success-screen').classList.add('show');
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
  const allLogs = db.get('productionLogs') || [];
  const items = db.get('items') || [];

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
    if (state.dashboardFilters.pais && log.userPais !== state.dashboardFilters.pais) return false;
    if (state.dashboardFilters.maker && log.userName !== state.dashboardFilters.maker) return false;

    if (state.dashboardFilters.search) {
      const q = state.dashboardFilters.search.toLowerCase();
      const item = items.find(i => i.id === log.itemId);
      const itemName = item ? item.name.toLowerCase() : '';
      if (!itemName.includes(q) && !log.userName.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  if (rows.length === 0) {
    alert('No hay registros de producción que exportar con los filtros actuales.');
    return;
  }

  // Compile CSV contents
  const headers = ['ID Registro', 'Fecha', 'ID Pieza', 'Modelo', 'Variante', 'Maker', 'Empresa', 'Pais', 'Fabricadas', 'Entregadas', 'Notas'];
  const csvLines = [headers.join(',')];

  rows.forEach(log => {
    const item = items.find(i => i.id === log.itemId) || {};
    const itemName = item.name || 'Desconocido';
    const itemDesc = item.desc || '';

    const line = [
      log.id,
      log.fecha,
      log.itemId,
      `"${itemName.replace(/"/g, '""')}"`,
      `"${itemDesc.replace(/"/g, '""')}"`,
      `"${log.userName.replace(/"/g, '""')}"`,
      `"${log.userEmpresa.replace(/"/g, '""')}"`,
      `"${log.userPais.replace(/"/g, '""')}"`,
      log.fab,
      log.ent,
      `"${(log.notas || '').replace(/"/g, '""')}"`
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
