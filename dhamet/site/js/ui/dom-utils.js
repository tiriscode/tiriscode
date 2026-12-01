(function (global) {
  "use strict";

  function rootOrDocument(root) {
    return root || (typeof document !== "undefined" ? document : null);
  }

  function qs(selector, root) {
    var r = rootOrDocument(root);
    return r && typeof r.querySelector === "function" ? r.querySelector(selector) : null;
  }

  function setText(target, value) {
    var el = typeof target === "string" ? qs(target) : target;
    if (!el) return false;
    el.textContent = value == null ? "" : String(value);
    return true;
  }

  function nowHHMMSS() {
    try {
      return new Date().toLocaleTimeString("en-GB", { hour12: false });
    } catch (_) {
      return "00:00:00";
    }
  }

  function fmtHHMMSS(ts) {
    try {
      return new Date(ts).toLocaleTimeString("en-GB", { hour12: false });
    } catch (_) {
      return nowHHMMSS();
    }
  }

  var api = Object.freeze({
    qs: qs,
    setText: setText,
    nowHHMMSS: nowHHMMSS,
    fmtHHMMSS: fmtHHMMSS,
  });

  global.DhametDOM = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
