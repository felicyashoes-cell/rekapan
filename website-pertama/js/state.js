/* =========================================================
   STATE + LOCALSTORAGE PERSISTENCE
   ========================================================= */
(function () {
  const BKB = window.BKB;
  const { $, esc, uniq, fillDatalist } = BKB;

  const KEY = 'bukuKasBuzzer_v1';

  /* state object — property-nya dimutasi, reference-nya TIDAK pernah diganti */
  const state = BKB.state = {
    jobs: [],
    transactions: [],
    talents: [],
    periodStart: '',
    periodEnd: '',
    rekapSearch: '',
    rekapStatus: 'all'
  };

  BKB.save = function () {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        jobs: state.jobs,
        transactions: state.transactions,
        talents: state.talents,
        periodStart: state.periodStart,
        periodEnd: state.periodEnd,
        rekapSearch: state.rekapSearch,
        rekapStatus: state.rekapStatus
      }));
    } catch (e) { console.warn('Gagal menyimpan:', e); }
  };

  BKB.load = function () {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    if (raw) {
      try {
        const p = JSON.parse(raw);
        state.jobs         = Array.isArray(p.jobs) ? p.jobs : [];
        state.transactions = Array.isArray(p.transactions) ? p.transactions : [];
        state.talents      = Array.isArray(p.talents) ? p.talents : [];
        state.periodStart  = typeof p.periodStart === 'string' ? p.periodStart : '';
        state.periodEnd    = typeof p.periodEnd === 'string' ? p.periodEnd : '';
        state.rekapSearch  = typeof p.rekapSearch === 'string' ? p.rekapSearch : '';
        state.rekapStatus  = p.rekapStatus || 'all';
        return true;
      } catch (e) { console.warn('Data rusak, mulai baru.', e); }
    }
    return false;
  };

  /* --- render datalist (dipanggil dari renderAll) --- */
  BKB.renderDatalists = function () {
    fillDatalist('dl_asal',     uniq(state.jobs.map(j => j.asalJob)));
    fillDatalist('dl_jenis',    uniq(state.jobs.map(j => j.jenisJob)));
    fillDatalist('dl_kategori', uniq(state.transactions.map(t => t.kategori)));
    fillDatalist('dl_talent',   uniq(state.talents.map(t => t.namaTalent)));
  };

  /* --- render metode select (dipanggil sekali saat init) --- */
  BKB.renderMetodeSelects = function () {
    ['#c_metode', '#u_metode'].forEach(sel => {
      const el = $(sel);
      if (!el) return;
      const prev = el.value;
      el.innerHTML = BKB.METODE.map(m => `<option value="${m}">${m}</option>`).join('');
      if (prev && BKB.METODE.includes(prev)) el.value = prev;
    });
  };

})();