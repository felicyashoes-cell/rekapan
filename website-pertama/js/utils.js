/* =========================================================
   UTILS — helper functions yang dipakai di semua tab
   ========================================================= */
(function () {
  window.BKB = window.BKB || {};
  const BKB = window.BKB;

  BKB.$  = (s, r = document) => r.querySelector(s);
  BKB.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  BKB.num = function (v) {
    const n = parseFloat(String(v ?? '').replace(',', '.'));
    return isFinite(n) ? n : 0;
  };

  BKB.rp = function (n, dec = 0) {
    const v = Number(n) || 0;
    return 'Rp ' + v.toLocaleString('id-ID', {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec
    });
  };

  BKB.esc = function (s) {
    return String(s ?? '').replace(/[&<>"']/g, c => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  };

  BKB.uid = function () {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  };

  BKB.BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  BKB.METODE = ['BCA','BRI','BNI','Mandiri','Dana','OVO','GoPay','ShopeePay','LinkAja','Tunai'];

  BKB.fmtDate = function (d) {
    if (!d) return '-';
    const p = String(d).split('-');
    if (p.length !== 3) return d;
    const bl = BKB.BULAN[parseInt(p[1], 10) - 1] || p[1];
    return `${parseInt(p[2], 10)} ${bl} ${p[0]}`;
  };

  BKB.isoLocal = function (d) {
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  };

  BKB.todayISO = function () { return BKB.isoLocal(new Date()); };

  /* --- toast --- */
  let toastTimer = null;
  BKB.toast = function (msg) {
    const el = BKB.$('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  };

  /* --- card helper --- */
  BKB.card = function (label, value, sub = '', cls = '') {
    return `<div class="card">
      <div class="card-label">${BKB.esc(label)}</div>
      <div class="card-value ${cls}">${value}</div>
      ${sub ? `<div class="card-sub">${sub}</div>` : ''}
    </div>`;
  };

  /* --- CSV helper --- */
  BKB.csvCell = function (v) {
    const s = String(v ?? '');
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };

  BKB.copyText = async function (text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  };

  BKB.downloadText = function (filename, content, mime) {
    const blob = new Blob(['\ufeff' + content], { type: (mime || 'text/plain') + ';charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  /* --- datalist + uniq --- */
  BKB.uniq = arr => [...new Set(arr.filter(Boolean))];

  BKB.fillDatalist = function (id, values) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = values.map(v => `<option value="${BKB.esc(v)}"></option>`).join('');
  };

})();