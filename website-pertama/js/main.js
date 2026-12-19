/* =========================================================
   MAIN — orkestrasi renderAll, init, dan navigasi tab
   ========================================================= */
(function () {
  const BKB = window.BKB;
  const { $, $$ } = BKB;
  const state = BKB.state;

  /* --- renderAll: dipanggil setiap kali state berubah --- */
  BKB.renderAll = function () {
    BKB.renderDatalists();
    BKB.tabs.uang.render();
    BKB.tabs.ringkasan.render();
    BKB.tabs.rekap.render();
    BKB.tabs.talent.render();
    BKB.period.syncInputs();
  };

  /* --- tab navigation --- */
  $$('nav.tabs button').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('nav.tabs button').forEach(b => b.classList.toggle('active', b === btn));
      $$('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + btn.dataset.tab));
      BKB.renderAll();
    });
  });

  /* --- init --- */
  function init() {
    const adaData = BKB.load();

    if (!adaData) {
      BKB.period.setWeek(0); // default: minggu berjalan
    }

    BKB.renderMetodeSelects();
    BKB.tabs.catat.resetForm();
    BKB.tabs.talent.resetForm();
    BKB.tabs.uang.updateTotal();

    // sinkronkan input filter dari state
    $('#r_search').value = state.rekapSearch || '';
    $('#r_status').value = state.rekapStatus || 'all';
    $('#u_tanggal').value = BKB.todayISO();

    BKB.renderAll();
  }

  /* Jalankan init setelah semua script siap */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();