{%- import "partials/cl-header.html" as cl with context -%}
{%- set site = config.site_url -%}
/*
 * Shared by the cpp-linter docs sites, like shared.css. Each site loads it from
 * https://cpp-linter.github.io/javascripts/shared.js. MkDocs renders this file
 * as a template (theme.static_templates in mkdocs.yml), so the header below is
 * the one of partials/cl-header.html, with the links of nav in mkdocs.yml.
 *
 * 1. Header: a docs site built with Material gets the header of
 *    cpp-linter.github.io in place of its own. Its search box, light/dark toggle
 *    and drawer button are moved over, not rebuilt, so they keep working, and
 *    the drawer gets the links of the navigation. A page without Material marks
 *    its header with class="top".
 * 2. Tables: the cells of install tables get their column's name, which
 *    shared.css shows when it stacks the rows on phones.
 */
(function () {
  "use strict";

  var parts = {
    brand: {{ cl.brand(site) | tojson }},
    links: {{ cl.links(site, "Docs") | tojson }},
    buttons: {{ cl.buttons(site) | tojson }},
    menu: {{ cl.menu(site) | tojson }}
  };

  function build(github) {
    var inner = document.createElement("nav");
    inner.className = "cl-header__inner";
    inner.setAttribute("aria-label", "Header");
    inner.innerHTML = parts.brand +
      '<div class="cl-nav">' + parts.links + "</div>" +
      '<div class="cl-header__actions">' + parts.buttons + "</div>";
    if (github) inner.querySelector(".cl-btn--line").href = github;
    return inner;
  }

  function upgradeMaterial(header) {
    var old = header.querySelector(".md-header__inner");
    var source = header.querySelector(".md-header__source a");
    if (!old) return;
    var inner = build(source && source.href);
    var actions = inner.querySelector(".cl-header__actions");
    var wide = actions.firstElementChild;
    ['[data-md-component="palette"]', 'label[for="__search"]', ".md-search"].forEach(function (selector) {
      var element = old.querySelector(selector);
      if (element) actions.insertBefore(element, wide);
    });
    var drawer = old.querySelector('label[for="__drawer"]');
    if (drawer) actions.appendChild(drawer);
    inner.classList.add("md-header__inner");
    old.replaceWith(inner);
    header.classList.add("cl-header");
    extendDrawer(inner);
  }

  // On small screens the navigation is hidden, and the drawer has only the pages
  // of its own site. List the website's links after the drawer's link to it.
  function extendDrawer(inner) {
    var home = document.querySelector('.md-nav--primary .md-nav__link[href="{{ site }}"]');
    var item = home && home.closest(".md-nav__item");
    if (!item) return;
    var links = inner.querySelectorAll(".cl-nav a, .cl-btn--ink");
    Array.prototype.slice.call(links).reverse().forEach(function (link) {
      var entry = document.createElement("li");
      var copy = document.createElement("a");
      entry.className = "md-nav__item cl-drawer-link";
      copy.className = "md-nav__link";
      copy.href = link.href;
      copy.textContent = link.textContent.trim();
      entry.appendChild(copy);
      item.after(entry);
    });
  }

  function upgradePlain(header) {
    var github = header.querySelector('a[href^="https://github.com/"]');
    var inner = build(github && github.href);
    inner.querySelector(".cl-header__actions").insertAdjacentHTML("beforeend", parts.menu);
    header.className = "cl-header cl-header--plain";
    header.replaceChildren(inner);
    // Such a page follows the system's color scheme, without a toggle.
    var dark = matchMedia("(prefers-color-scheme: dark)");
    var follow = function () {
      document.documentElement.setAttribute("data-md-color-scheme", dark.matches ? "slate" : "default");
    };
    follow();
    dark.addEventListener("change", follow);
  }

  function labelTable(table) {
    var names = Array.prototype.map.call(table.querySelectorAll("thead th"), function (th) {
      return th.textContent.trim();
    });
    table.querySelectorAll("tbody tr").forEach(function (row) {
      Array.prototype.forEach.call(row.cells, function (cell, i) {
        if (i && names[i]) cell.setAttribute("data-label", names[i]);
      });
    });
    table.setAttribute("data-cl-stack", "");
  }

  function run() {
    var material = document.querySelector(".md-header:not(.cl-header)");
    var plain = document.querySelector("header.top");
    if (material) upgradeMaterial(material);
    else if (plain) upgradePlain(plain);
    document.querySelectorAll(".cl-stack table, table.install").forEach(labelTable);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
