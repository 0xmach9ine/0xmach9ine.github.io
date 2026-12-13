(function () {
  var STORAGE_KEY = 'tocCollapsed';

  function setCollapsed(toc, collapsed) {
    var btn = toc.querySelector('[data-toc-toggle]');
    if (collapsed) {
      toc.classList.add('is-collapsed');
      if (btn) {
        btn.setAttribute('aria-expanded', 'false');
        btn.setAttribute('aria-label', 'Expand table of contents');
        btn.title = 'Expand table of contents';
      }
    } else {
      toc.classList.remove('is-collapsed');
      if (btn) {
        btn.setAttribute('aria-expanded', 'true');
        btn.setAttribute('aria-label', 'Collapse table of contents');
        btn.title = 'Collapse table of contents';
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var toc = document.querySelector('[data-toc]');
    if (toc) {
      var stored = localStorage.getItem(STORAGE_KEY);
      if (stored === '1') setCollapsed(toc, true);
      var btn = toc.querySelector('[data-toc-toggle]');
      if (btn) {
        btn.addEventListener('click', function () {
          var collapsed = !toc.classList.contains('is-collapsed');
          setCollapsed(toc, collapsed);
          localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');
        });
      }
    }

    var tocNavs = document.querySelectorAll('[data-toc] nav#TableOfContents, .toc-inline nav#TableOfContents');
    if (!tocNavs.length) return;
    var links = [];
    tocNavs.forEach(function (nav) {
      nav.querySelectorAll('a[href^="#"]').forEach(function (a) { links.push(a); });
    });
    if (!links.length) return;

    var byId = new Map();
    function fragmentId(hash) {
      try {
        return decodeURIComponent(hash.slice(1));
      } catch (error) {
        return hash.slice(1);
      }
    }

    links.forEach(function (link) {
      var id = fragmentId(link.hash);
      if (!byId.has(id)) byId.set(id, []);
      byId.get(id).push(link);
    });

    var headings = Array.from(document.querySelectorAll('.prose :is(h2,h3,h4)[id]'))
      .filter(function (heading) { return byId.has(heading.id); });
    if (!headings.length) return;

    var activeId = null;
    function setActive(id) {
      if (id === activeId) return;
      (byId.get(activeId) || []).forEach(function (link) {
        link.parentElement.classList.remove('active');
        link.removeAttribute('aria-current');
      });
      activeId = id;
      byId.get(id).forEach(function (link) {
        link.parentElement.classList.add('active');
        link.setAttribute('aria-current', 'location');
      });
    }

    var navigating = false;
    var navigationTimer;
    function endNavigationSoon() {
      window.clearTimeout(navigationTimer);
      navigationTimer = window.setTimeout(function () { navigating = false; }, 160);
    }

    function activateFragment(hash) {
      var id = fragmentId(hash);
      if (!byId.has(id)) return false;
      setActive(id);
      navigating = true;
      endNavigationSoon();
      return true;
    }

    function jumpToMobileHeading(heading, hash) {
      var row = heading.closest(".article-row");
      function align() {
        window.requestAnimationFrame(function () {
          if (window.location.hash !== hash) return;
          activateFragment(hash);
          row.style.removeProperty("--toc-jump-space");
          var offset = parseFloat(window.getComputedStyle(heading).scrollMarginTop) || 0;
          var target = heading.getBoundingClientRect().top + window.scrollY - offset;
          var maxScroll = document.scrollingElement.scrollHeight - window.innerHeight;
          if (target > maxScroll) row.style.setProperty("--toc-jump-space", Math.ceil(target - maxScroll) + "px");
          window.scrollTo({ top: target, behavior: "instant" });
        });
      }
      align();
      if (document.readyState !== "complete") {
        window.addEventListener("load", align, { once: true });
      }
      if (document.fonts && document.fonts.status === "loading") {
        document.fonts.ready.then(align);
      }
    }

    links.forEach(function (link) {
      link.addEventListener('click', function (event) {
        if (!event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          var heading = document.getElementById(fragmentId(link.hash));
          if (!heading || !activateFragment(link.hash)) return;
          event.preventDefault();
          if (window.location.hash !== link.hash) window.history.pushState(null, "", link.hash);
          if (link.closest(".toc-inline")) {
            jumpToMobileHeading(heading, link.hash);
            return;
          }
          heading.scrollIntoView({ block: "start", behavior: "instant" });
        }
      });
    });

    function update() {
      var root = document.scrollingElement || document.documentElement;
      var remaining = root.scrollHeight - window.innerHeight - window.scrollY;
      // Short final sections cannot reach the sticky header before the page ends.
      var threshold = window.scrollY > 0
        ? Math.max(120, window.innerHeight - Math.max(0, remaining) * 2 - 24)
        : 120;
      var current = headings[0];
      for (var i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top > threshold) break;
        current = headings[i];
      }
      setActive(current.id);
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (navigating) {
        endNavigationSoon();
        return;
      }
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        if (!navigating) update();
      });
    }, { passive: true });
    window.addEventListener('hashchange', function () {
      var initialHash = window.location.hash;
    if (activateFragment(initialHash)) {
      var initialHeading = document.getElementById(fragmentId(initialHash));
      if (initialHeading && window.matchMedia("(max-width: 79.99em)").matches) {
        jumpToMobileHeading(initialHeading, initialHash);
      }
    } else {
      update();
    }
    });
    window.addEventListener('resize', function () { if (!navigating) update(); });
    var initialHash = window.location.hash;
    if (activateFragment(initialHash)) {
      var initialHeading = document.getElementById(fragmentId(initialHash));
      if (initialHeading && window.matchMedia("(max-width: 79.99em)").matches) {
        jumpToMobileHeading(initialHeading, initialHash);
      }
    } else {
      update();
    }
  });
})();
