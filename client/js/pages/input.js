(function () {
  const { getApiUrl } = window.RoadPass.config;
  const { requireAuth, authFetch, logout } = window.RoadPass.auth;

  let apiUrl = '';

  window.addEventListener('DOMContentLoaded', async () => {
    const currentUser = await requireAuth({ allowedRoles: ['user', 'admin'] });
    if (!currentUser) return;

    const userBadge = document.getElementById('inputUserBadge');
    if (userBadge) {
      userBadge.textContent = `Signed in as ${currentUser.username} (${currentUser.role})`;
    }
    if (currentUser.role === 'admin') {
      const adminLink = document.getElementById('adminNavLink');
      if (adminLink) adminLink.style.display = 'inline-block';
    }
    document.getElementById('logoutBtn')?.addEventListener('click', () => logout());

    apiUrl = await getApiUrl();

    const form = document.getElementById('form');
    if (!form) return;

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      try {
        const formData = {
          book: document.getElementById('book').value,
          fromDT: document.getElementById('fromDT').value,
          toDT: document.getElementById('toDT').value,
          dest: document.getElementById('dest').value.toUpperCase(),
          route: document.getElementById('route').value.toUpperCase(),
          permit: document.getElementById('permit').value.toUpperCase(),
          permitDate: document.getElementById('permitDate').value,
          qty: document.getElementById('qty').value,
          vehicle: document.getElementById('vehicle').value.toUpperCase(),
          len: document.getElementById('len').value,
          br: document.getElementById('br').value,
          ht: document.getElementById('ht').value,
          cc: document.getElementById('cc').value,
          gw: document.getElementById('gw').value,
          tw: document.getElementById('tw').value,
          mw: document.getElementById('mw').value,
          driverName: document.getElementById('driverName').value.toUpperCase(),
          district: document.getElementById('district').value.toUpperCase(),
          tahasil: document.getElementById('tahasil').value.toUpperCase(),
          carrierType: document.getElementById('carrierType').value.toUpperCase(),
        };

        const response = await authFetch(`${apiUrl}/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });

        const result = await response.json();

        if (result.success) {
          alert('Transit Pass saved to database successfully!');
          const passId = result.data._id;
          window.location.href = `transit-pass.html?id=${encodeURIComponent(passId)}`;
        } else {
          alert('Error saving to database: ' + result.message);
        }
      } catch (error) {
        console.warn('Server not available:', error.message);
        alert(
          'Unable to connect to server. Please ensure the backend is running on localhost:3000'
        );
      }
    });
  });
})();
