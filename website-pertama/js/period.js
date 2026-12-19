/* =========================================================
   PERIOD FILTER GLOBAL
   ========================================================= */
(function () {
  const BKB = window.BKB;
  const { $, $$, isoLocal } = BKB;
  const state = BKB.state;

  function setWeek(offsetWeeks) {
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = (day === 0 ? -6 : 1 - day);
    const monday = new Date(now.getFullYear(), now.getMonth(),
                            now.getDate() + diffToMonday + offsetWeeks * 7);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    state.periodStart = isoLocal(monday);
    state.periodEnd   = isoLocal(sunday);
  }

  function setMonth() {
    const now = new Date();
    state.periodStart = isoLocal(new Date(now.getFullYear(), now.getMonth(), 1));
    state.periodEnd   = isoLocal(new Date(now.getFullYear(), now.getMonth() + 1, 0));
  }

  function inPeriod(dateStr) {
    if (!state.periodStart && !state.periodEnd) return true;
    if (!dateStr) return false;
    if (state.periodStart && dateStr < state.periodStart) return false;
    if (state.periodEnd   && dateStr > state.periodEnd)   return false;
    return true;
  }

  const filteredJobs    = () => state.jobs.filter(j => inPeriod(j.tanggal));
  const filteredTx      = () => state.transactions.filter(t => inPeriod(t.tanggal));
  const filteredTalents = () => state.talents.filter(t => {
    if (!t.tanggal) return true;
    return inPeriod(t.tanggal);
  });

  function syncInputs() {
    $('#periodStart').value = state.periodStart || '';
    $('#periodEnd').value   = state.periodEnd || '';
  }

  function periodLabel() {
    if (!state.periodStart && !state.periodEnd) return 'Semua periode';
    if (state.periodStart && state.periodEnd)
      return `${BKB.fmtDate(state.periodStart)} — ${BKB.fmtDate(state.periodEnd)}`;
    if (state.periodStart) return `Sejak ${BKB.fmtDate(state.periodStart)}`;
    return `Sampai ${BKB.fmtDate(state.periodEnd)}`;
  }

  BKB.period = {
    setWeek, setMonth, inPeriod,
    filteredJobs, filteredTx, filteredTalents,
    syncInputs, periodLabel
  };

  /* --- event listeners --- */
  $('#periodStart').addEventListener('change', e => {
    state.periodStart = e.target.value;
    BKB.save();
    BKB.renderAll();
  });

  $('#periodEnd').addEventListener('change', e => {
    state.periodEnd = e.target.value;
    BKB.save();
    BKB.renderAll();
  });

  $$('[data-range]').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = btn.dataset.range;
      if (r === 'thisWeek')      setWeek(0);
      else if (r === 'lastWeek') setWeek(-1);
      else if (r === 'thisMonth') setMonth();
      else { state.periodStart = ''; state.periodEnd = ''; }
      BKB.save();
      BKB.renderAll();
    });
  });

})();