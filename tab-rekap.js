/* =========================================================
   TAB REKAP — daftar & edit job
   ========================================================= */
(function () {
  const BKB = window.BKB;
  const { $, num, rp, esc, fmtDate, toast } = BKB;
  const state = BKB.state;

  function getFilteredJobs() {
    let list = BKB.period.filteredJobs();
    const q = state.rekapSearch.trim().toLowerCase();

    if (q) {
      list = list.filter(j =>
        [j.namaJob, j.asalJob, j.jenisJob, j.waKlien, j.metodeBayar]
          .join(' ').toLowerCase().includes(q)
      );
    }
    if (state.rekapStatus === 'done')   list = list.filter(j => j.selesai);
    if (state.rekapStatus === 'undone') list = list.filter(j => !j.selesai);

    return list.sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));
  }

  function jobRowHtml(j) {
    const fa = num(j.feeAwal);
    const fp = num(j.feePekerja);
    const fs = fa - fp;
    const slot = (j.jumlahSlot === null || j.jumlahSlot === undefined) ? '' : j.jumlahSlot;

    return `<div class="job-row" data-id="${j.id}">
      <input type="checkbox" class="job-done" ${j.selesai ? 'checked' : ''}>
      <div class="info">
        <div class="name">${esc(j.namaJob || '(tanpa nama)')}</div>
        <div class="sub">${esc(j.jenisJob || '-')} · ${esc(j.asalJob || '-')} · ${esc(j.waKlien || '-')} · ${fmtDate(j.tanggal)}</div>
        <div class="sub">per slot: ${rp(fa)} · pekerja ${rp(fp)} · saya ${rp(fs)}</div>
        <div class="sub"><span class="badge">${esc((j.metodeBayar || '-').toUpperCase())}</span></div>
      </div>
      <div class="right">
        <input type="number" class="slot-input" min="0" step="1" placeholder="slot" value="${esc(slot)}">
        <button class="ghost danger del-job">Hapus</button>
      </div>
    </div>`;
  }

  function updateFooter() {
    const list = getFilteredJobs();
    const totalSlot   = list.reduce((a, j) => a + num(j.jumlahSlot), 0);
    const totalOmset  = list.reduce((a, j) => a + num(j.feeAwal) * num(j.jumlahSlot), 0);
    const totalUntung = list.reduce((a, j) => a + (num(j.feeAwal) - num(j.feePekerja)) * num(j.jumlahSlot), 0);

    $('#rekapFooter').innerHTML =
      `Total seluruh slot: ${totalSlot.toLocaleString('id-ID')} &nbsp;·&nbsp; ${list.length} job
       <span style="color:var(--muted);font-weight:400"> &nbsp;|&nbsp; omset ${rp(totalOmset)} · untung ${rp(totalUntung)}</span>`;
  }

  function render() {
    const list = getFilteredJobs();
    const el = $('#rekapList');

    el.innerHTML = list.length
      ? list.map(jobRowHtml).join('')
      : '<div class="empty">Belum ada job pada periode / filter ini.</div>';

    updateFooter();
  }

  /* --- event: edit slot --- */
  $('#rekapList').addEventListener('input', e => {
    if (!e.target.classList.contains('slot-input')) return;
    const row = e.target.closest('.job-row');
    if (!row) return;

    const job = state.jobs.find(j => j.id === row.dataset.id);
    if (!job) return;

    const raw = e.target.value.trim();
    job.jumlahSlot = raw === '' ? null : num(raw);

    BKB.save();
    updateFooter();
    BKB.tabs.ringkasan.render();
    BKB.tabs.uang.render();
  });

  /* --- event: toggle selesai --- */
  $('#rekapList').addEventListener('change', e => {
    if (!e.target.classList.contains('job-done')) return;
    const row = e.target.closest('.job-row');
    if (!row) return;

    const job = state.jobs.find(j => j.id === row.dataset.id);
    if (!job) return;

    job.selesai = e.target.checked;
    BKB.save();
    updateFooter();
    BKB.tabs.ringkasan.render();
    BKB.tabs.uang.render();
  });

  /* --- event: hapus job --- */
  $('#rekapList').addEventListener('click', e => {
    const btn = e.target.closest('.del-job');
    if (!btn) return;
    const row = btn.closest('.job-row');
    if (!row) return;
    if (!confirm('Hapus job ini?')) return;

    state.jobs = state.jobs.filter(j => j.id !== row.dataset.id);
    BKB.save();
    BKB.renderAll();
    toast('Job dihapus');
  });

  /* --- filter pencarian + status --- */
  $('#r_search').addEventListener('input', e => {
    state.rekapSearch = e.target.value;
    BKB.save();
    render();
  });

  $('#r_status').addEventListener('change', e => {
    state.rekapStatus = e.target.value;
    BKB.save();
    render();
  });

  BKB.tabs = BKB.tabs || {};
  BKB.tabs.rekap = { render, getFilteredJobs };

})();