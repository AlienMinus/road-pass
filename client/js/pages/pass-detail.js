(function () {
  const { getApiUrl } = window.RoadPass.config;
  const {
    escapeHtml,
    formatDateTimeUTC,
    getPassStatus,
    getQueryParam,
  } = window.RoadPass.utils;

  async function loadPassDetails(apiUrl) {
    const passId = getQueryParam('id');
    const loadingMsg = document.getElementById('loadingMessage');
    const errorMsg = document.getElementById('errorMessage');
    const passDetail = document.getElementById('passDetail');

    if (!passId) {
      errorMsg.style.display = 'block';
      errorMsg.innerHTML = '<div class="error">No pass ID provided in URL</div>';
      loadingMsg.style.display = 'none';
      return;
    }

    loadingMsg.style.display = 'block';

    try {
      const response = await fetch(`${apiUrl}/${encodeURIComponent(passId)}`);
      const result = await response.json();

      loadingMsg.style.display = 'none';

      if (!result.success || !result.data) {
        errorMsg.style.display = 'block';
        errorMsg.innerHTML = '<div class="error">Pass not found</div>';
        return;
      }

      const pass = result.data;
      const { status, className } = getPassStatus(
        pass.fromDateTime,
        pass.toDateTime
      );

      document.getElementById('passNumber').textContent = pass.passNo;
      const statusBadge = document.getElementById('statusBadge');
      statusBadge.textContent = status;
      statusBadge.className = `status-badge ${className}`;

      document.getElementById('licensee').textContent = pass.licensee || '-';
      document.getElementById('passNo').textContent = pass.passNo;
      document.getElementById('mineral').textContent = pass.mineral || '-';
      document.getElementById('validity').textContent =
        formatDateTimeUTC(pass.fromDateTime) +
        ' - ' +
        formatDateTimeUTC(pass.toDateTime);
      document.getElementById('destination').textContent =
        pass.destination || '-';
      document.getElementById('route').textContent = pass.route || '-';
      document.getElementById('cubicContent').textContent =
        pass.cubicContent || '-';
      document.getElementById('vehicle').textContent = pass.vehicle || '-';
      document.getElementById('mineralWeight').textContent =
        pass.mineralWeight || '-';
      document.getElementById('driverName').textContent =
        pass.driverName || '-';
      document.getElementById('quarry').textContent = pass.quarry || '-';
      document.getElementById('circle').textContent = pass.circle || '-';
      document.getElementById('district').textContent = pass.district || '-';
      document.getElementById('tahasil').textContent = pass.tahasil || '-';
      document.getElementById('grossWeight').textContent =
        pass.grossWeight || '-';
      document.getElementById('tareWeight').textContent =
        pass.tareWeight || '-';
      document.getElementById('carrierType').textContent =
        pass.carrierType || '-';

      const qrCode = document.getElementById('qrCode');
      qrCode.innerHTML = '';
      const detailUrl = `${window.location.origin}/pass-detail.html?id=${encodeURIComponent(
        pass._id
      )}`;
      if (typeof QRCode !== 'undefined') {
        new QRCode(qrCode, { text: detailUrl, width: 150, height: 150 });
      }

      errorMsg.style.display = 'none';
      passDetail.style.display = 'block';
    } catch (error) {
      loadingMsg.style.display = 'none';
      errorMsg.style.display = 'block';
      errorMsg.innerHTML = `
        <div class="error">
          <strong>Error:</strong> Unable to load pass details<br/>
          <small>${escapeHtml(error.message)}</small>
        </div>
      `;
      console.error('Error loading pass:', error);
    }
  }

  function viewPass() {
    const passId = getQueryParam('id');
    if (passId) {
      window.location.href = `transit-pass.html?id=${encodeURIComponent(passId)}`;
    } else {
      alert('Pass ID not found');
    }
  }

  window.addEventListener('DOMContentLoaded', async () => {
    document
      .querySelectorAll('[data-action="back"]')
      .forEach((btn) => btn.addEventListener('click', () => history.back()));
    document
      .getElementById('printBtn')
      ?.addEventListener('click', () => window.print());
    document
      .getElementById('viewPassBtn')
      ?.addEventListener('click', viewPass);

    const apiUrl = await getApiUrl();
    await loadPassDetails(apiUrl);
  });
})();
