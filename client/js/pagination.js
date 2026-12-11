(function (global) {
  /**
   * Slice items for a 1-based page index and clamp page within valid bounds.
   */
  function paginateItems(items, currentPage, pageSize = 10) {
    const safeList = Array.isArray(items) ? items : [];
    const totalItems = safeList.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(Math.max(1, currentPage || 1), totalPages);
    const startIndex = (safePage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalItems);

    return {
      pageItems: safeList.slice(startIndex, endIndex),
      safePage,
      totalPages,
      totalItems,
      startIndex,
      endIndex,
    };
  }

  /**
   * Build compact page number sequence with ellipsis for larger page counts.
   */
  function buildPageNumbers(currentPage, totalPages) {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, idx) => idx + 1);
    }

    const pages = [1];
    const windowStart = Math.max(2, currentPage - 1);
    const windowEnd = Math.min(totalPages - 1, currentPage + 1);

    if (windowStart > 2) {
      pages.push('...');
    }

    for (let page = windowStart; page <= windowEnd; page += 1) {
      pages.push(page);
    }

    if (windowEnd < totalPages - 1) {
      pages.push('...');
    }

    pages.push(totalPages);
    return pages;
  }

  /**
   * Render accessible in-page pagination controls inside `container`.
   */
  function renderPagination({
    container,
    currentPage,
    totalItems,
    pageSize = 10,
    itemLabel = 'passes',
    ariaLabel = 'Pagination',
    cardStyle = false,
    onPageChange,
  }) {
    if (!container) return;

    if (!totalItems || totalItems <= 0) {
      container.innerHTML = '';
      container.style.display = 'none';
      return;
    }

    const { safePage, totalPages, startIndex, endIndex } = paginateItems(
      new Array(totalItems),
      currentPage,
      pageSize
    );

    container.style.display = 'flex';
    container.className = cardStyle
      ? 'pagination-bar pagination-bar--card'
      : 'pagination-bar';
    container.innerHTML = '';

    const summary = document.createElement('div');
    summary.className = 'pagination-summary';
    summary.setAttribute('aria-live', 'polite');
    summary.textContent = `Showing ${startIndex + 1}–${endIndex} of ${totalItems} ${itemLabel} (Page ${safePage} of ${totalPages})`;

    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', ariaLabel);

    const list = document.createElement('ul');
    list.className = 'pagination-list';

    const createPageButton = (label, targetPage, { disabled = false, active = false, ariaText } = {}) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `page-btn${active ? ' active' : ''}`;
      btn.textContent = label;
      btn.disabled = disabled;
      if (ariaText) {
        btn.setAttribute('aria-label', ariaText);
      }
      if (active) {
        btn.setAttribute('aria-current', 'page');
      }
      if (!disabled && !active) {
        btn.addEventListener('click', () => onPageChange(targetPage));
      }
      li.appendChild(btn);
      return li;
    };

    list.appendChild(
      createPageButton('Previous', safePage - 1, {
        disabled: safePage <= 1,
        ariaText: 'Go to previous page',
      })
    );

    const pages = buildPageNumbers(safePage, totalPages);
    pages.forEach((entry) => {
      if (entry === '...') {
        const li = document.createElement('li');
        const span = document.createElement('span');
        span.className = 'page-ellipsis';
        span.setAttribute('aria-hidden', 'true');
        span.textContent = '…';
        li.appendChild(span);
        list.appendChild(li);
      } else {
        list.appendChild(
          createPageButton(String(entry), entry, {
            active: entry === safePage,
            ariaText: `Page ${entry}`,
          })
        );
      }
    });

    list.appendChild(
      createPageButton('Next', safePage + 1, {
        disabled: safePage >= totalPages,
        ariaText: 'Go to next page',
      })
    );

    nav.appendChild(list);
    container.appendChild(summary);
    container.appendChild(nav);
  }

  global.RoadPass = global.RoadPass || {};
  global.RoadPass.pagination = {
    paginateItems,
    renderPagination,
  };
})(window);
