/* MarkeTeam – apró interakciók (keretrendszer nélkül). */
(function () {
  'use strict';

  var doc = document;

  /* Fejléc: árnyék görgetéskor */
  var header = doc.querySelector('[data-header]');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Mobilmenü */
  var toggle = doc.querySelector('[data-nav-toggle]');
  var nav = doc.querySelector('[data-nav]');
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
      doc.body.classList.toggle('nav-open', open);
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { setOpen(false); }
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080) { setOpen(false); }
    });
  }

  /* Tevékenységek szűrése kategória szerint */
  var bar = doc.querySelector('[data-filter-bar]');
  var grid = doc.querySelector('[data-filter-grid]');
  if (bar && grid) {
    bar.hidden = false;
    var chips = bar.querySelectorAll('[data-filter]');
    var cards = grid.querySelectorAll('[data-cat]');
    var apply = function (cat) {
      chips.forEach(function (c) {
        var on = c.getAttribute('data-filter') === cat;
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
        // telefonon a sor oldalra görgethető: a kiválasztott gomb kerüljön középre
        if (on && bar.scrollWidth > bar.clientWidth) {
          bar.scrollLeft = c.offsetLeft - (bar.clientWidth - c.offsetWidth) / 2;
        }
      });
      cards.forEach(function (card) {
        card.hidden = !(cat === 'all' || card.getAttribute('data-cat') === cat);
      });
    };
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn) { return; }
      var cat = btn.getAttribute('data-filter');
      apply(cat);
      // ha lejjebb görgetve szűrt (a szűrősor a fejléc alá tapadt), ugorjon a lista elejére
      var offset = (header ? header.offsetHeight : 0) + bar.offsetHeight + 8;
      var gridTop = grid.getBoundingClientRect().top;
      if (gridTop < offset) {
        var root = doc.documentElement;
        var prev = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto'; // azonnal ugorjon, ne animáljon
        window.scrollTo(0, window.scrollY + gridTop - offset);
        root.style.scrollBehavior = prev;
      }
      try { history.replaceState(null, '', cat === 'all' ? location.pathname + location.search : '#' + cat); } catch (err) { /* nem gond */ }
    });
    var fromHash = function () {
      var h = '';
      try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (err) { h = ''; }
      h = h.replace(/["\\]/g, '');
      if (h && bar.querySelector('[data-filter="' + h + '"]')) { apply(h); }
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
  }

  /* Alumni névkereső */
  var search = doc.querySelector('[data-alumni-search]');
  var list = doc.querySelector('[data-alumni-list]');
  if (search && list) {
    doc.querySelector('[data-alumni-search-wrap]').hidden = false;
    var items = list.querySelectorAll('li');
    var count = doc.querySelector('[data-alumni-count]');
    var empty = doc.querySelector('[data-alumni-empty]');
    var norm = function (s) {
      return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    };
    search.addEventListener('input', function () {
      var q = norm(search.value.trim());
      var shown = 0;
      items.forEach(function (li) {
        var match = q === '' || norm(li.getAttribute('data-name') || li.textContent).indexOf(q) !== -1;
        li.hidden = !match;
        if (match) { shown++; }
      });
      if (count) { count.textContent = String(shown); }
      if (empty) { empty.hidden = shown !== 0; }
    });
  }

  /* Képnézegető */
  var dialog = doc.querySelector('[data-lightbox-dialog]');
  if (dialog && typeof dialog.showModal === 'function') {
    var img = dialog.querySelector('[data-lightbox-img]');
    var cap = dialog.querySelector('[data-lightbox-caption]');
    doc.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-lightbox]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) { return; }
      e.preventDefault();
      img.src = a.getAttribute('href');
      img.alt = a.getAttribute('data-caption') || '';
      cap.textContent = a.getAttribute('data-caption') || '';
      dialog.showModal();
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) { dialog.close(); }
    });
    dialog.addEventListener('close', function () { img.removeAttribute('src'); });
  }
})();
