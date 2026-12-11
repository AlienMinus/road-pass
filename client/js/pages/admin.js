(function () {
  const PAGE_SIZE = 10;
  const { getApiUrl, getApiBaseUrl } = window.RoadPass.config;
  const { requireAuth, authFetch, logout } = window.RoadPass.auth;
  const {
    escapeHtml,
    formatShortDate,
    getPassStatus,
    sortPassesNewestFirst,
  } = window.RoadPass.utils;
  const { paginateItems, renderPagination } = window.RoadPass.pagination;

  let apiUrl = '';
  let apiBaseUrl = '';
  let currentAdmin = null;
  let allPasses = [];
  let filteredPasses = [];
  let currentPage = 1;
  let passToDelete = null;
  let deleteModal = null;
  let usersModal = null;
  let userPassesModal = null;
  let selectedUserPasses = [];
  let selectedUserPassesPage = 1;

  function updateStats(total, valid, expired) {
    document.getElementById('totalPasses').textContent = total;
    document.getElementById('validPasses').textContent = valid;
    document.getElementById('expiredPasses').textContent = expired;
  }

  function applySearchFilter({ resetPage = false } = {}) {
    const query = (document.getElementById('searchInput').value || '')
      .trim()
      .toLowerCase();

    if (!query) {
      filteredPasses = [...allPasses];
    } else {
      filteredPasses = allPasses.filter((pass) => {
        const { status } = getPassStatus(pass.fromDateTime, pass.toDateTime);
        const searchable = [
          pass.passNo,
          pass.licensee,
          pass.mineral,
          pass.destination,
          pass.route,
          pass.quantity,
          pass.vehicle,
          pass.grossWeight,
          status,
          formatShortDate(pass.createdAt),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return searchable.includes(query);
      });
    }

    if (resetPage) {
      currentPage = 1;
    }

    renderTablePage();
  }

  function renderTablePage() {
    const emptyState = document.getElementById('emptyState');
    const table = document.getElementById('passTable');
    const tableBody = document.getElementById('tableBody');
    const paginationContainer = document.getElementById('paginationContainer');

    if (filteredPasses.length === 0) {
      table.style.display = 'none';
      tableBody.innerHTML = '';
      renderPagination({
        container: paginationContainer,
        currentPage: 1,
        totalItems: 0,
        pageSize: PAGE_SIZE,
      });

      const hasSearch = Boolean(
        (document.getElementById('searchInput').value || '').trim()
      );
      emptyState.innerHTML = hasSearch
        ? `<div class="empty-state-icon">🔍</div>
           <h5>No Matching Passes</h5>
           <p>Try clearing or changing your search query</p>`
        : `<div class="empty-state-icon">📋</div>
           <h5>No Passes Found</h5>
           <p>Start by creating a new transit pass</p>`;
      emptyState.style.display = 'block';
      return;
    }

    emptyState.style.display = 'none';

    const { pageItems, safePage } = paginateItems(
      filteredPasses,
      currentPage,
      PAGE_SIZE
    );
    currentPage = safePage;

    tableBody.innerHTML = '';
    const fragment = document.createDocumentFragment();

    pageItems.forEach((pass) => {
      const { status, className } = getPassStatus(
        pass.fromDateTime,
        pass.toDateTime
      );

      const row = document.createElement('tr');
      row.innerHTML = `
        <td class="pass-no">${escapeHtml(pass.passNo || '-')}</td>
        <td>${escapeHtml(pass.licensee || '-')}</td>
        <td>${escapeHtml(pass.mineral || '-')}</td>
        <td>${escapeHtml(pass.destination || '-')}</td>
        <td style="word-break: break-word;">${escapeHtml(pass.route || '-')}</td>
        <td>${escapeHtml(pass.quantity || '-')}</td>
        <td>${escapeHtml(pass.vehicle || '-')}</td>
        <td>${escapeHtml(pass.grossWeight || '-')}</td>
        <td>
          <span class="status-badge ${className}">${escapeHtml(status)}</span>
        </td>
        <td>${escapeHtml(formatShortDate(pass.createdAt))}</td>
        <td>
          <div class="action-buttons">
            <button type="button" class="btn-sm-custom btn-view" data-action="view">
              <i class="bi bi-eye" aria-hidden="true"></i> View
            </button>
            <button type="button" class="btn-sm-custom btn-delete" data-action="delete">
              <i class="bi bi-trash" aria-hidden="true"></i> Delete
            </button>
          </div>
        </td>
      `;

      row.querySelector('[data-action="view"]').addEventListener('click', () => {
        window.location.href = `pass-detail.html?id=${encodeURIComponent(pass._id)}`;
      });

      row.querySelector('[data-action="delete"]').addEventListener('click', () => {
        showDeleteConfirm(pass._id, pass.passNo);
      });

      fragment.appendChild(row);
    });

    tableBody.appendChild(fragment);
    table.style.display = 'table';

    renderPagination({
      container: paginationContainer,
      currentPage,
      totalItems: filteredPasses.length,
      pageSize: PAGE_SIZE,
      itemLabel: 'passes',
      ariaLabel: 'Admin transit passes pagination',
      onPageChange: (nextPage) => {
        currentPage = nextPage;
        renderTablePage();
        document
          .querySelector('.table-container')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
    });
  }

  async function loadPasses({ resetPage = false } = {}) {
    const loading = document.getElementById('loadingMessage');
    const emptyState = document.getElementById('emptyState');
    const table = document.getElementById('passTable');
    const paginationContainer = document.getElementById('paginationContainer');

    loading.style.display = 'block';
    emptyState.style.display = 'none';
    table.style.display = 'none';
    paginationContainer.style.display = 'none';

    try {
      const response = await authFetch(`${apiUrl}/all`);
      const result = await response.json();

      loading.style.display = 'none';

      if (result.success && Array.isArray(result.data)) {
        allPasses = sortPassesNewestFirst(result.data);

        const validCount = allPasses.filter((p) => {
          const st = getPassStatus(p.fromDateTime, p.toDateTime);
          return st.status === 'Valid';
        }).length;
        updateStats(allPasses.length, validCount, allPasses.length - validCount);

        applySearchFilter({ resetPage });
      } else {
        allPasses = [];
        updateStats(0, 0, 0);
        applySearchFilter({ resetPage: true });
      }
    } catch (error) {
      loading.style.display = 'none';
      console.error('Error loading passes:', error);
      emptyState.innerHTML = `
        <div class="empty-state-icon">❌</div>
        <h5>Error Loading Data</h5>
        <p>${escapeHtml(error.message)}</p>
      `;
      emptyState.style.display = 'block';
    }
  }

  function showDeleteConfirm(passId, passNo) {
    passToDelete = passId;
    document.getElementById('deletePassInfo').textContent = `Pass No: ${passNo || '-'}`;
    deleteModal.show();
  }

  function getPassesForUser(user) {
    const userId = String(user.id || '');
    const username = String(user.username || '').toLowerCase();

    return allPasses.filter((pass) => {
      const creatorId = pass.createdBy && String(
        typeof pass.createdBy === 'object'
          ? pass.createdBy._id || ''
          : pass.createdBy
      );
      if (userId && creatorId === userId) return true;

      return (
        Boolean(username) &&
        String(pass.createdByUsername || '').toLowerCase() === username
      );
    });
  }

  function renderUserPassesPage() {
    const tbody = document.getElementById('userPassesTableBody');
    const pagination = document.getElementById('userPassesPagination');
    const { pageItems, safePage } = paginateItems(
      selectedUserPasses,
      selectedUserPassesPage,
      PAGE_SIZE
    );
    selectedUserPassesPage = safePage;
    tbody.innerHTML = '';

    if (pageItems.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="5" class="text-center text-muted py-4">No passes generated by this user.</td></tr>';
    } else {
      pageItems.forEach((pass) => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td class="pass-no">${escapeHtml(pass.passNo || '-')}</td>
          <td>${escapeHtml(pass.licensee || '-')}</td>
          <td>${escapeHtml(pass.destination || '-')}</td>
          <td>${escapeHtml(pass.vehicle || '-')}</td>
          <td>${escapeHtml(formatShortDate(pass.createdAt))}</td>
        `;
        tbody.appendChild(row);
      });
    }

    renderPagination({
      container: pagination,
      currentPage: selectedUserPassesPage,
      totalItems: selectedUserPasses.length,
      pageSize: PAGE_SIZE,
      itemLabel: 'passes',
      ariaLabel: 'User generated passes pagination',
      onPageChange: (nextPage) => {
        selectedUserPassesPage = nextPage;
        renderUserPassesPage();
      },
    });
  }

  function showUserPasses(user) {
    selectedUserPasses = getPassesForUser(user);
    selectedUserPassesPage = 1;
    document.getElementById('userPassesModalTitle').textContent =
      `Passes generated by ${user.fullName || user.username}`;
    renderUserPassesPage();
    userPassesModal.show();
  }

  async function confirmDelete() {
    if (!passToDelete) return;

    try {
      const response = await authFetch(
        `${apiUrl}/${encodeURIComponent(passToDelete)}`,
        {
          method: 'DELETE',
        }
      );
      const result = await response.json();

      if (result.success) {
        deleteModal.hide();
        await loadPasses({ resetPage: false });
      } else {
        alert(result.message || 'Error deleting pass');
      }
    } catch (error) {
      console.error('Error deleting pass:', error);
      alert('Error deleting pass: ' + error.message);
    }

    passToDelete = null;
  }

  async function deleteAllConfirmed() {
    let deleted = 0;
    let failed = 0;

    for (const pass of allPasses) {
      try {
        const response = await authFetch(
          `${apiUrl}/${encodeURIComponent(pass._id)}`,
          {
            method: 'DELETE',
          }
        );
        if (response.ok) {
          deleted += 1;
        } else {
          failed += 1;
        }
      } catch (error) {
        failed += 1;
      }
    }

    alert(`Deleted ${deleted} passes. Failed: ${failed}`);
    await loadPasses({ resetPage: true });
  }

  function deleteAll() {
    if (allPasses.length === 0) {
      alert('No passes to delete');
      return;
    }

    if (
      confirm(
        `Are you sure you want to delete ALL ${allPasses.length} passes? This cannot be undone.`
      )
    ) {
      deleteAllConfirmed();
    }
  }

  async function loadUsers() {
    const usersError = document.getElementById('usersError');
    const tbody = document.getElementById('usersTableBody');
    usersError.style.display = 'none';
    tbody.innerHTML = '<tr><td colspan="6" class="text-muted">Loading users...</td></tr>';

    try {
      const response = await authFetch(`${apiBaseUrl}/users`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to load users');
      }

      tbody.innerHTML = '';
      result.data.forEach((user) => {
        const isSelf = currentAdmin && user.id === currentAdmin.id;
        const generatedPassCount = getPassesForUser(user).length;
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="fw-semibold">${escapeHtml(user.username || '-')}</td>
          <td>${escapeHtml(user.fullName || '-')}</td>
          <td>
            <button
              type="button"
              class="btn btn-link btn-sm p-0 fw-semibold"
              data-action="view-passes"
              aria-label="View ${generatedPassCount} passes generated by ${escapeHtml(user.username || 'this user')}"
            >${generatedPassCount}</button>
          </td>
          <td>
            <span class="badge ${user.role === 'admin' ? 'bg-danger' : 'bg-success'}">
              ${escapeHtml(user.role)}
            </span>
          </td>
          <td>
            <span class="badge ${user.isActive ? 'bg-primary' : 'bg-secondary'}">
              ${user.isActive ? 'Active' : 'Disabled'}
            </span>
          </td>
          <td>
            <div class="d-flex flex-wrap gap-1">
              <button type="button" class="btn btn-outline-secondary btn-sm" data-action="toggle-role">
                Make ${user.role === 'admin' ? 'user' : 'admin'}
              </button>
              <button type="button" class="btn btn-outline-warning btn-sm" data-action="toggle-active">
                ${user.isActive ? 'Disable' : 'Enable'}
              </button>
              <button
                type="button"
                class="btn btn-outline-danger btn-sm"
                data-action="delete-user"
                ${isSelf ? 'disabled title="Cannot delete active signed-in admin"' : ''}
              >
                <i class="bi bi-trash" aria-hidden="true"></i> Delete
              </button>
            </div>
          </td>
        `;

        tr.querySelector('[data-action="view-passes"]').addEventListener('click', () => {
          document
            .getElementById('usersModal')
            .addEventListener('hidden.bs.modal', () => showUserPasses(user), {
              once: true,
            });
          usersModal.hide();
        });
        tr.querySelector('[data-action="toggle-role"]').addEventListener('click', async () => {
          const nextRole = user.role === 'admin' ? 'user' : 'admin';
          await updateUserRecord(user.id, { role: nextRole });
        });

        tr.querySelector('[data-action="toggle-active"]').addEventListener('click', async () => {
          await updateUserRecord(user.id, { isActive: !user.isActive });
        });

        tr.querySelector('[data-action="delete-user"]').addEventListener('click', async () => {
          if (isSelf) return;
          if (confirm(`Delete user "${user.username}"? This cannot be undone.`)) {
            await deleteUserRecord(user.id);
          }
        });

        tbody.appendChild(tr);
      });
    } catch (error) {
      usersError.textContent = error.message;
      usersError.style.display = 'block';
      tbody.innerHTML = '';
    }
  }

  async function updateUserRecord(userId, payload) {
    const usersError = document.getElementById('usersError');
    usersError.style.display = 'none';

    try {
      const response = await authFetch(
        `${apiBaseUrl}/users/${encodeURIComponent(userId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || result.message || 'Unable to update user');
      }
      await loadUsers();
    } catch (error) {
      usersError.textContent = error.message;
      usersError.style.display = 'block';
    }
  }

  async function deleteUserRecord(userId) {
    const usersError = document.getElementById('usersError');
    usersError.style.display = 'none';

    try {
      const response = await authFetch(
        `${apiBaseUrl}/users/${encodeURIComponent(userId)}`,
        {
          method: 'DELETE',
        }
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || result.message || 'Unable to delete user');
      }
      await loadUsers();
    } catch (error) {
      usersError.textContent = error.message;
      usersError.style.display = 'block';
    }
  }

  async function handleCreateUser(event) {
    event.preventDefault();
    const usersError = document.getElementById('usersError');
    usersError.style.display = 'none';

    const payload = {
      username: document.getElementById('newUsername').value.trim(),
      fullName: document.getElementById('newFullName').value.trim(),
      password: document.getElementById('newPassword').value,
      role: document.getElementById('newRole').value,
    };

    try {
      const response = await authFetch(`${apiBaseUrl}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || result.message || 'Unable to create user');
      }
      document.getElementById('createUserForm').reset();
      await loadUsers();
    } catch (error) {
      usersError.textContent = error.message;
      usersError.style.display = 'block';
    }
  }

  window.addEventListener('DOMContentLoaded', async () => {
    const currentUser = await requireAuth({ allowedRoles: ['admin'] });
    if (!currentUser) return;
    currentAdmin = currentUser;

    document.getElementById('adminUserBadge').textContent =
      `Signed in as ${currentUser.username} (${currentUser.role})`;

    deleteModal = new bootstrap.Modal(document.getElementById('deleteModal'));
    usersModal = new bootstrap.Modal(document.getElementById('usersModal'));
    userPassesModal = new bootstrap.Modal(
      document.getElementById('userPassesModal')
    );

    document.getElementById('logoutBtn').addEventListener('click', () => logout());
    document.getElementById('searchInput').addEventListener('input', () => {
      applySearchFilter({ resetPage: true });
    });
    document.getElementById('refreshBtn').addEventListener('click', () => {
      loadPasses({ resetPage: false });
    });
    document.getElementById('deleteAllBtn').addEventListener('click', deleteAll);
    document
      .getElementById('confirmDeleteBtn')
      .addEventListener('click', confirmDelete);
    document.getElementById('manageUsersBtn').addEventListener('click', async () => {
      usersModal.show();
      await loadUsers();
    });
    document
      .getElementById('createUserForm')
      .addEventListener('submit', handleCreateUser);

    apiUrl = await getApiUrl();
    apiBaseUrl = await getApiBaseUrl();
    await loadPasses({ resetPage: true });
  });
})();
