/* Pollen Studio v2 (#14, partial): link-based access for people, scripts and agents.
 * Open  index.html?prompt=a+red+fox&model=flux#image  to prefill the prompt and pick the model.
 * Params: prompt (text), model (model name), tab (image|video|text|voice; the #hash works too).
 * It never generates by itself and never reads or accepts a key from the URL, so a shared link cannot spend pollen.
 * TODO(#14): a real Pollen Studio RPC/API or agent endpoint needs a server; still to discuss with Daniel (see V2-CHANGES.md). */
(function () {
  'use strict';
  var q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
  var prompt = (q.get('prompt') || '').slice(0, 2000), model = q.get('model') || '', tab = q.get('tab') || '';
  if (!prompt && !model && !tab) return;
  function init() {
    var P = window.PS; if (!P) return;
    if (tab && /^(image|video|text|voice)$/.test(tab) && !location.hash && window.__app) window.__app.showTab(tab);
    var el = document.getElementById('prompt');
    if (prompt && el) { el.value = prompt; el.dispatchEvent(new Event('input', { bubbles: true })); }
    if (model) {
      var tried = false;
      var pick = function () { if (tried || !P.byId(model)) return; tried = true; P.selectModel(model); };
      pick(); P.on('models', function () { setTimeout(pick, 0); }); // after the generator's own default pick
    }
    // Drop the params so a reload doesn't overwrite later edits.
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
