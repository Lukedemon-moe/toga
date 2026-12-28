document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initScrollReveal();
  initSmoothScroll();
  initImageFallbacks();
  initCatalogSearch();
  initCurrentYear();
});

/**
 * Toggle menu navigasi mobile dan tutup otomatis saat tautan diklik.
 */
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuIcon = document.getElementById('menu-icon-path');

  if (!menuBtn || !mobileMenu) return;

  const setMenuState = (isOpen) => {
    mobileMenu.classList.toggle('hidden', !isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));

    if (menuIcon) {
      menuIcon.setAttribute(
        'd',
        isOpen
          ? 'M6 18L18 6M6 6l12 12'
          : 'M4 6h16M4 12h16M4 18h16'
      );
    }
  };

  menuBtn.addEventListener('click', () => {
    const isExpanded = menuBtn.getAttribute('aria-expanded') === 'true';
    setMenuState(!isExpanded);
  });

  const mobileLinks = mobileMenu.querySelectorAll('a');
  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuState(false));
  });
}

/**
 * Fitur pencarian & filter katalog tanaman secara real-time (tanpa innerHTML).
 */
function initCatalogSearch() {
  const searchInput = document.getElementById('catalog-search');
  const clearBtn = document.getElementById('clear-search-btn');
  const resetEmptyBtn = document.getElementById('reset-empty-btn');
  const cards = document.querySelectorAll('#catalog-grid .toga-card');
  const emptyState = document.getElementById('empty-search-state');
  const countLabel = document.getElementById('catalog-count');

  if (!searchInput || cards.length === 0) return;

  const filterCards = () => {
    const rawQuery = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;

    if (clearBtn) {
      clearBtn.classList.toggle('hidden', rawQuery.length === 0);
    }

    cards.forEach((card) => {
      const name = (card.dataset.name || '').toLowerCase();
      const scientific = (card.dataset.scientific || '').toLowerCase();
      const tags = (card.dataset.tags || '').toLowerCase();
      const isMatch =
        rawQuery === '' ||
        name.includes(rawQuery) ||
        scientific.includes(rawQuery) ||
        tags.includes(rawQuery);

      card.classList.toggle('hidden', !isMatch);
      if (isMatch) {
        visibleCount += 1;
      }
    });

    if (countLabel) {
      countLabel.textContent = rawQuery
        ? `Menampilkan ${visibleCount} dari ${cards.length} tanaman`
        : `Menampilkan ${cards.length} tanaman`;
    }

    if (emptyState) {
      emptyState.classList.toggle('hidden', visibleCount > 0);
    }
  };

  const resetSearch = () => {
    searchInput.value = '';
    filterCards();
    searchInput.focus();
  };

  searchInput.addEventListener('input', filterCards);

  if (clearBtn) {
    clearBtn.addEventListener('click', resetSearch);
  }
  if (resetEmptyBtn) {
    resetEmptyBtn.addEventListener('click', resetSearch);
  }
}

/**
 * Animasi fade-in up menggunakan IntersectionObserver.
 * Fallback langsung menampilkan elemen jika browser tidak mendukung observer.
 */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (elements.length === 0) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

/**
 * Smooth scroll untuk anchor internal halaman.
 */
function initSmoothScroll() {
  const anchors = document.querySelectorAll('a[href^="#"]');
  if (anchors.length === 0) return;

  anchors.forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (!targetElement) return;

      event.preventDefault();
      targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/**
 * Fallback gambar aman tanpa innerHTML jika URL gambar gagal dimuat.
 */
function initImageFallbacks() {
  const images = document.querySelectorAll('img[data-fallback-label]');
  if (images.length === 0) return;

  images.forEach((img) => {
    img.addEventListener('error', () => {
      if (img.dataset.fallbackApplied === 'true') return;
      img.dataset.fallbackApplied = 'true';

      const label = (img.dataset.fallbackLabel || 'Tanaman TOGA').replace(/[<>]/g, '');
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
          <rect width="800" height="520" fill="#D8F3DC"/>
          <circle cx="400" cy="220" r="68" fill="#40916C" fill-opacity="0.18"/>
          <path d="M400 175c-28 24-38 56-16 82 22-26 36-50 16-82z" fill="#1B4332"/>
          <text x="400" y="335" text-anchor="middle" font-family="Georgia, serif" font-size="30" fill="#1B4332">${label}</text>
          <text x="400" y="368" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#40916C">TOGA Nusantara</text>
        </svg>`;
      img.src = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
    });
  });
}

/**
 * Memperbarui tahun copyright secara dinamis dengan textContent.
 */
function initCurrentYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
