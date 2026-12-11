(function () {
  const PAGE_SIZE = 10;
  const { getApiUrl } = window.RoadPass.config;
  const { requireAuth, authFetch, logout } = window.RoadPass.auth;
  const {
    escapeHtml,
    formatDateTimeUTC,
    getPassStatus,
    sortPassesNewestFirst,
  } = window.RoadPass.utils;
  const { paginateItems, renderPagination } = window.RoadPass.pagination;

  let apiUrl = '';
  let allPasses = [];
  let filteredPasses = [];
  let currentPage = 1;

  function applyStatusFilter({ resetPage = false } = {}) {
    const filterStatus = document.getElementById('filterStatus').value;

    filteredPasses = allPasses.filter((pass) => {
      if (!filterStatus) return true;
      const { status } = getPassStatus(pass.fromDateTime, pass.toDateTime);
      return status === filterStatus;
    });

    if (resetPage) {
      currentPage = 1;
    }

    renderStatusPage();
  }

  function buildPassCard(pass) {
    const { status, className } = getPassStatus(
      pass.fromDateTime,
      pass.toDateTime
    );

    const card = document.createElement('article');
    card.className = 'pass-card';
    card.innerHTML = `
      <div class="pass-header">
        <div class="pass-number">${escapeHtml(pass.passNo || 'N/A')}</div>
        <div class="status-badge ${className}">${escapeHtml(status)}</div>
      </div>

      <div class="pass-details">
        <div>
          <div class="detail-row">
            <span class="detail-label">Name of Lessee</span>
            <span class="detail-value">${escapeHtml(pass.licensee || 'N/A')}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Pass No.</span>
            <span class="detail-value">${escapeHtml(pass.passNo || 'N/A')}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Minor Mineral</span>
            <span class="detail-value">${escapeHtml(pass.mineral || 'N/A')}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Pass Validity</span>
            <span class="detail-value">${escapeHtml(
              formatDateTimeUTC(pass.fromDateTime)
            )} – ${escapeHtml(formatDateTimeUTC(pass.toDateTime))}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Destination</span>
            <span class="detail-value">${escapeHtml(pass.destination || 'N/A')}</span>
          </div>
        </div>

        <div>
          <div class="detail-row">
            <span class="detail-label">Route</span>
            <span class="detail-value">${escapeHtml(pass.route || 'N/A')}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Cubic Content</span>
            <span class="detail-value">${escapeHtml(pass.cubicContent || 'N/A')}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Vehicle</span>
            <span class="detail-value">${escapeHtml(pass.vehicle || 'N/A')}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Dimensions (L×B×H)</span>
            <span class="detail-value">${escapeHtml(pass.length || 'N/A')} × ${escapeHtml(
      pass.breadth || 'N/A'
    )} × ${escapeHtml(pass.height || 'N/A')}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Mineral Weight</span>
            <span class="detail-value">${escapeHtml(pass.mineralWeight || 'N/A')}</span>
          </div>
        </div>

        <div>
          <div class="detail-row">
            <span class="detail-label">Source Name</span>
            <span class="detail-value">${escapeHtml(pass.quarry || 'N/A')}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Circle Name</span>
            <span class="detail-value">${escapeHtml(pass.circle || 'N/A')}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Permit No.</span>
            <span class="detail-value">${escapeHtml(pass.permitNo || 'N/A')}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Gross Weight</span>
            <span class="detail-value">${escapeHtml(pass.grossWeight || 'N/A')}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Tare Weight</span>
            <span class="detail-value">${escapeHtml(pass.tareWeight || 'N/A')}</span>
          </div>
        </div>
      </div>

      <div class="pass-card-footer">
        <div class="qr-container" id="qr-${escapeHtml(pass._id)}"></div>
        <div class="pass-card-actions">
          <button type="button" class="card-action card-action-print" data-action="print">
            🖨️ Print
          </button>
          <a href="transit-pass.html?id=${encodeURIComponent(
            pass._id
          )}" class="card-action card-action-view">📄 View Pass</a>
          <button type="button" class="card-action card-action-back" data-action="back">
            ← Back
          </button>
        </div>
      </div>
    `;

    card.querySelector('[data-action="print"]').addEventListener('click', () => {
      card.classList.add('is-printing');
      window.print();
    });
    card.querySelector('[data-action="back"]').addEventListener('click', () => {
      history.back();
    });

    return card;
  }

  function renderStatusPage() {
    const container = document.getElementById('passesContainer');
    const paginationContainer = document.getElementById('paginationContainer');
    const filterStatus = document.getElementById('filterStatus').value;

    container.innerHTML = '';

    if (allPasses.length === 0) {
      container.innerHTML = '<div class="no-data">No transit passes found</div>';
      renderPagination({
        container: paginationContainer,
        currentPage: 1,
        totalItems: 0,
        pageSize: PAGE_SIZE,
      });
      return;
    }

    if (filteredPasses.length === 0) {
      container.innerHTML = `<div class="no-data">No ${escapeHtml(
        filterStatus.toLowerCase()
      )} passes found</div>`;
      renderPagination({
        container: paginationContainer,
        currentPage: 1,
        totalItems: 0,
        pageSize: PAGE_SIZE,
      });
      return;
    }

    const { pageItems, safePage } = paginateItems(
      filteredPasses,
      currentPage,
      PAGE_SIZE
    );
    currentPage = safePage;

    const fragment = document.createDocumentFragment();
    pageItems.forEach((pass) => {
      fragment.appendChild(buildPassCard(pass));
    });
    container.appendChild(fragment);

    // Generate QR codes only for the 10 visible cards on the current page
    pageItems.forEach((pass) => {
      const qrContainer = document.getElementById(`qr-${pass._id}`);
      if (qrContainer && typeof QRCode !== 'undefined') {
        const detailUrl = `${window.location.origin}/pass-detail.html?id=${encodeURIComponent(
          pass._id
        )}`;
        new QRCode(qrContainer, {
          text: detailUrl,
          width: 60,
          height: 60,
        });
        const small = document.createElement('small');
        small.textContent = 'Scan to view';
        qrContainer.appendChild(small);
      }
    });

    renderPagination({
      container: paginationContainer,
      currentPage,
      totalItems: filteredPasses.length,
      pageSize: PAGE_SIZE,
      itemLabel: 'passes',
      ariaLabel: 'Transit pass status pagination',
      cardStyle: true,
      onPageChange: (nextPage) => {
        currentPage = nextPage;
        renderStatusPage();
        const prefersReduced = window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        ).matches;
        document.querySelector('.filter-section')?.scrollIntoView({
          behavior: prefersReduced ? 'auto' : 'smooth',
          block: 'start',
        });
      },
    });
  }

  async function loadPasses({ resetPage = false } = {}) {
    const container = document.getElementById('passesContainer');
    const paginationContainer = document.getElementById('paginationContainer');
    const loadingMsg = document.getElementById('loadingMessage');
    const errorMsg = document.getElementById('errorMessage');

    container.innerHTML = '';
    paginationContainer.style.display = 'none';
    loadingMsg.style.display = 'block';
    errorMsg.style.display = 'none';

    try {
      const response = await authFetch(`${apiUrl}/all`);
      const result = await response.json();

      loadingMsg.style.display = 'none';

      if (result.success && Array.isArray(result.data)) {
        allPasses = sortPassesNewestFirst(result.data);
      } else {
        allPasses = [];
      }

      applyStatusFilter({ resetPage });
    } catch (error) {
      loadingMsg.style.display = 'none';
      errorMsg.style.display = 'block';
      errorMsg.innerHTML = `
        <div class="error-message">
          <strong>Error:</strong> Unable to load passes. Make sure the server is running on localhost:3000<br/>
          <small>${escapeHtml(error.message)}</small>
        </div>
      `;
      console.error('Error loading passes:', error);
    }
  }

  window.addEventListener('DOMContentLoaded', async () => {
    window.addEventListener('afterprint', () => {
      document
        .querySelectorAll('.pass-card.is-printing')
        .forEach((card) => card.classList.remove('is-printing'));
    });

    const currentUser = await requireAuth({ allowedRoles: ['user', 'admin'] });
    if (!currentUser) return;

    document.getElementById('statusUserBadge').textContent =
      `Signed in as ${currentUser.username} (${currentUser.role})`;
    if (currentUser.role === 'admin') {
      document.getElementById('adminNavLink').style.display = 'inline-block';
    }
    document.getElementById('logoutBtn').addEventListener('click', () => logout());

    document.getElementById('filterStatus').addEventListener('change', () => {
      applyStatusFilter({ resetPage: true });
    });
    document.getElementById('refreshBtn').addEventListener('click', () => {
      loadPasses({ resetPage: false });
    });

    apiUrl = await getApiUrl();
    await loadPasses({ resetPage: true });
  });
})();
