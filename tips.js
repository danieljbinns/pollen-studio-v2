/* Pollen Studio v2 (#16): short usage tips. One tip shows under the tabs; "Next" cycles, "×" hides them (pref).
 * The full list is also printed in the Help tab. Edit TIPS to add more. */
(function () {
  'use strict';
  var S = window.PSStore;
  var TIPS = [
    'Classic needs no key: type a prompt on the Image tab and press Generate.',
    'Ctrl/⌘ + Enter generates on Image and Video, and sends on Text.',
    'Paste an image anywhere on the Image tab to add it to your reference gallery.',
    'Tap reference images to choose which ones to send. The limit follows the selected model.',
    'Tick “Free only” to see just the models your free quest pollen can pay for.',
    'Sort models by price, name, newest or health, and filter by provider.',
    'Reuse (History or Gallery) restores the model, settings and add-ons of any past generation.',
    'Advanced → Copy as code gives the exact request as curl, JavaScript, Python or an agent brief.',
    'The Log tab shows the real cost of each call from the x-usage headers.',
    'Storage → Export all saves everything to one file. Restore it on any device.',
    'In Chrome or Edge, Storage → Connect a folder saves new work straight to your computer.',
    'Lock the seed to try small prompt changes on the same image.',
    'Models → ↻ Refresh reloads the live model list.',
    'Turn off “Remember my work” in Storage to keep new work in this tab only.'
  ];
  var i = Math.floor(Math.random() * TIPS.length);
  function hidden() { return S && S.prefs().tipsOff === true; }
  function show() {
    var bar = document.getElementById('tipbar'); if (!bar) return;
    bar.hidden = hidden();
    var t = document.getElementById('tip-text'); if (t) t.textContent = TIPS[i % TIPS.length];
  }
  function init() {
    var bar = document.getElementById('tipbar');
    if (bar) {
      document.getElementById('tip-next').addEventListener('click', function () { i++; show(); });
      document.getElementById('tip-hide').addEventListener('click', function () { if (S) S.setPref('tipsOff', true); show(); });
    }
    var list = document.getElementById('help-tips');
    if (list) list.innerHTML = TIPS.map(function (t) { return '<li>' + t.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) + '</li>'; }).join('');
    var on = document.getElementById('help-tips-on');
    if (on) on.addEventListener('click', function () { if (S) S.setPref('tipsOff', false); show(); });
    show();
  }
  window.PSTips = { list: TIPS, show: show };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
