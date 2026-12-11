(function () {
  const { getApiUrl } = window.RoadPass.config;
  const { requireAuth, authFetch } = window.RoadPass.auth;
  const {
    formatDateOnlyUTC,
    formatDateTimeUTC,
    getQueryParam,
  } = window.RoadPass.utils;

  async function loadAndDisplayPass(apiUrl) {
    const passId = getQueryParam('id');
    if (!passId) {
      console.error('No pass ID in URL');
      return;
    }

    try {
      const response = await authFetch(`${apiUrl}/${encodeURIComponent(passId)}`);
      const result = await response.json();

      if (result.success && result.data) {
        const pass = result.data;
        const data = {
          pass: pass.passNo,
          book: pass.book || '',
          dt:
            formatDateTimeUTC(pass.fromDateTime) +
            ' - ' +
            formatDateTimeUTC(pass.toDateTime),
          circle: pass.circle || 'BHADRAK',
          quarry: pass.quarry || 'MANKIDIA - KA',
          license: pass.licensee || 'SUSANTA KUMAR SAHOO',
          dest: pass.destination || '',
          route: pass.route || '',
          mineral: pass.mineral || 'SAND',
          permit: pass.permitNo || '',
          pdate: pass.permitDate ? formatDateOnlyUTC(pass.permitDate) : '',
          qty: pass.quantity || '',
          veh: pass.vehicle || '',
          len: pass.length || '',
          br: pass.breadth || '',
          ht: pass.height || '',
          cc: pass.cubicContent || '',
          gw: pass.grossWeight || '',
          tw: pass.tareWeight || '',
          mw: pass.mineralWeight || '',
        };

        const map = {
          p1: 'pass',
          p2: 'pass',
          b1: 'book',
          b2: 'book',
          dt1: 'dt',
          dt2: 'dt',
          c1: 'circle',
          c2: 'circle',
          q1: 'quarry',
          q2: 'quarry',
          l1: 'license',
          l2: 'license',
          d1: 'dest',
          d2: 'dest',
          r1: 'route',
          r2: 'route',
          m1: 'mineral',
          m2: 'mineral',
          pm1: 'permit',
          pm2: 'permit',
          pd1: 'pdate',
          pd2: 'pdate',
          qnt1: 'qty',
          qnt2: 'qty',
          v1: 'veh',
          v2: 'veh',
          ln1: 'len',
          ln2: 'len',
          br1: 'br',
          br2: 'br',
          ht1: 'ht',
          ht2: 'ht',
          cc1: 'cc',
          cc2: 'cc',
          gw1: 'gw',
          gw2: 'gw',
          tw1: 'tw',
          tw2: 'tw',
          mw1: 'mw',
          mw2: 'mw',
        };

        Object.keys(map).forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.textContent = data[map[id]];
        });

        const qr1 = document.getElementById('qr1');
        const qr2 = document.getElementById('qr2');
        if (qr1 && qr2 && typeof QRCode !== 'undefined') {
          qr1.innerHTML = '';
          qr2.innerHTML = '';
          const detailUrl = `${window.location.origin}/pass-detail.html?id=${encodeURIComponent(
            passId
          )}`;
          new QRCode(qr1, { text: detailUrl, width: 80, height: 80 });
          new QRCode(qr2, { text: detailUrl, width: 80, height: 80 });
        }
      }
    } catch (error) {
      console.error('Error loading pass:', error);
    }
  }

  window.addEventListener('DOMContentLoaded', async () => {
    const currentUser = await requireAuth({ allowedRoles: ['user', 'admin'] });
    if (!currentUser) return;

    document
      .getElementById('printBtn')
      ?.addEventListener('click', () => window.print());

    const apiUrl = await getApiUrl();
    await loadAndDisplayPass(apiUrl);
  });
})();
