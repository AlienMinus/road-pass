(function () {
  const { getApiBaseUrl } = window.RoadPass.config;
  const { getToken, setSession, verifySession, readJsonResponse, logout } =
    window.RoadPass.auth;

  function showNavMenu(user) {
    document.getElementById('loggedUsername').textContent = user.username || 'user';

    const roleBadge = document.getElementById('loggedRole');
    const isAdmin = user.role === 'admin';
    roleBadge.textContent = isAdmin ? 'ADMIN' : 'USER';
    roleBadge.className = `role-badge ${isAdmin ? 'role-admin' : 'role-user'}`;

    const adminCard = document.getElementById('adminMenuCard');
    if (adminCard) {
      adminCard.style.display = isAdmin ? 'block' : 'none';
    }

    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('navSection').style.display = 'block';
  }

  async function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errorMsg = document.getElementById('errorMessage');
    const loginBtn = document.getElementById('loginBtn');

    loginBtn.disabled = true;
    errorMsg.style.display = 'none';

    try {
      const apiBase = await getApiBaseUrl();
      const response = await fetch(`${apiBase}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const result = await readJsonResponse(response);

      if (response.ok && result.success && result.token && result.user) {
        setSession(result.token, result.user);
        showNavMenu(result.user);
      } else {
        throw new Error(result.message || 'Invalid username or password');
      }
    } catch (error) {
      errorMsg.style.display = 'block';
      errorMsg.textContent = `❌ ${error.message}`;
      document.getElementById('password').value = '';
      document.getElementById('password').focus();

      loginBtn.style.animation = 'none';
      setTimeout(() => {
        loginBtn.style.animation = 'shake 0.5s';
      }, 10);
    } finally {
      loginBtn.disabled = false;
    }
  }

  window.addEventListener('DOMContentLoaded', async () => {
    if (getToken()) {
      const user = await verifySession();
      if (user) {
        showNavMenu(user);
      }
    }

    document.getElementById('loginForm')?.addEventListener('submit', handleLogin);
    document
      .getElementById('logoutBtn')
      ?.addEventListener('click', () => logout());
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted && !getToken()) {
      location.href = 'index.html';
    }
  });
})();
