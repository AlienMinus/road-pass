(function (global) {
  /**
   * Escape untrusted strings before interpolating into HTML templates.
   */
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Format ISO date string as DD-MMM-YYYY (e.g. 11-Dec-2026).
   */
  function formatShortDate(isoString) {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'N/A';
    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  }

  /**
   * Format ISO date-time in UTC wall-time representation ("DD MMM YYYY hh:mm:ss AM/PM").
   */
  function formatDateTimeUTC(isoString) {
    if (!isoString) return 'N/A';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return 'N/A';
    return (
      d.toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }) +
      ' ' +
      d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
        timeZone: 'UTC',
      })
    );
  }

  /**
   * Format ISO date-only in UTC ("DD MMM YYYY").
   */
  function formatDateOnlyUTC(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }

  /**
   * Determine whether a transit pass is Valid or Expired against local wall time.
   */
  function getPassStatus(fromDateTime, toDateTime) {
    const d = new Date();
    const now = new Date(
      Date.UTC(
        d.getFullYear(),
        d.getMonth(),
        d.getDate(),
        d.getHours(),
        d.getMinutes(),
        d.getSeconds()
      )
    );
    const to = new Date(toDateTime);

    if (now <= to) {
      return { status: 'Valid', className: 'status-valid' };
    }
    return { status: 'Expired', className: 'status-expired' };
  }

  /**
   * Derive a numeric timestamp for sorting passes newest to oldest.
   */
  function getRecordTimestamp(pass) {
    if (!pass) return 0;
    if (pass.createdAt) {
      const ts = new Date(pass.createdAt).getTime();
      if (!Number.isNaN(ts)) return ts;
    }
    if (pass._id && typeof pass._id === 'string' && pass._id.length >= 8) {
      const hexSeconds = parseInt(pass._id.substring(0, 8), 16);
      if (!Number.isNaN(hexSeconds)) return hexSeconds * 1000;
    }
    if (pass.fromDateTime) {
      const ts = new Date(pass.fromDateTime).getTime();
      if (!Number.isNaN(ts)) return ts;
    }
    return 0;
  }

  /**
   * Return a shallow copy of passes sorted newest to oldest.
   */
  function sortPassesNewestFirst(passes) {
    if (!Array.isArray(passes)) return [];
    return [...passes].sort((a, b) => {
      const diff = getRecordTimestamp(b) - getRecordTimestamp(a);
      if (diff !== 0) return diff;
      const serialDiff = (Number(b.serial) || 0) - (Number(a.serial) || 0);
      if (serialDiff !== 0) return serialDiff;
      return String(b._id || '').localeCompare(String(a._id || ''));
    });
  }

  function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  global.RoadPass = global.RoadPass || {};
  global.RoadPass.utils = {
    escapeHtml,
    formatShortDate,
    formatDateTimeUTC,
    formatDateOnlyUTC,
    getPassStatus,
    getRecordTimestamp,
    sortPassesNewestFirst,
    getQueryParam,
  };
})(window);
