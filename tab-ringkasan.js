/* =========================================================
   TAB RINGKASAN — dashboard kalkulasi
   ========================================================= */
(function () {
  const BKB = window.BKB;
  const { $, num, rp, esc, fmtDate, card } = BKB;

  function render() {
    const jobs = BKB.period.filteredJobs();
    const s = BKB.computeSummary(jobs);
    const pctSelesai = s.totalJob ? (s.jobSelesai / s.totalJob) * 100 : 0;

    $('#ringkasanCards').innerHTML =
      card('Omset kotor',     rp(s.omsetKotor),                  `${s.totalJob} job`) +
      card('Untung bersih',   rp(s.untungBersih),                `margin ${s.margin.toFixed(1)}%`, 'green') +
      card('Total slot',      s.totalSlot.toLocaleString('id-ID'), `dari ${s.jobDenganSlot} job`) +
      card('Bayar pekerja',   rp(s.bayarPekerja),                'fee pekerja × slot') +
      card('Untung / slot',   rp(s.untungPerSlot),               'rata-rata') +
      card('Margin untung',   s.margin.toFixed(1) + '%',         'untung ÷ omset') +
      card('Total job',       String(s.totalJob),                `${pctSelesai.toFixed(0)}% selesai`) +
      card('Job selesai',     String(s.jobSelesai),              `Rp cair ${rp(s.cairUntung)}`) +
      card('Belum selesai',   String(s.jobBelum),                `Rp belum cair ${rp(s.belumUntung)}`, 'red');

    /* --- Omset per hari --- */
    const byDay = new Map();
    jobs.forEach(j => {
      const key  = j.tanggal || '';
      const slot = num(j.jumlahSlot);
      const fa   = num(j.feeAwal);
      const fs   = fa - num(j.feePekerja);

      let c = byDay.get(key);
      if (!c) { c = { job: 0, slot: 0, omset: 0, untung: 0 }; byDay.set(key, c); }
      c.job++; c.slot += slot; c.omset += fa * slot; c.untung += fs * slot;
    });

    const days = [...byDay.entries()].sort((a, b) => a[0].localeCompare(b[0]));

    $('#ringkasanHarian').innerHTML = days.length
      ? `<table>
          <thead><tr><th>Tanggal</th><th>Job</th><th>Slot</th><th>Omset kotor</th><th>Untung bersih</th></tr></thead>
          <tbody>
            ${days.map(([d, v]) => `<tr>
              <td>${fmtDate(d)}</td>
              <td>${v.job}</td>
              <td>${v.slot}</td>
              <td>${rp(v.omset)}</td>
              <td class="green">${rp(v.untung)}</td>
            </tr>`).join('')}
            <tr style="font-weight:700">
              <td>Total</td>
              <td>${s.totalJob}</td>
              <td>${s.totalSlot}</td>
              <td>${rp(s.omsetKotor)}</td>
              <td class="green">${rp(s.untungBersih)}</td>
            </tr>
          </tbody>
        </table>`
      : '<div class="empty">Belum ada data pada periode ini.</div>';

    /* --- Omset per jenis job --- */
    const byJenis = new Map();
    jobs.forEach(j => {
      const key  = j.jenisJob || '(tanpa jenis)';
      const slot = num(j.jumlahSlot);
      const fa   = num(j.feeAwal);
      const fs   = fa - num(j.feePekerja);

      let c = byJenis.get(key);
      if (!c) { c = { job: 0, slot: 0, omset: 0, untung: 0 }; byJenis.set(key, c); }
      c.job++; c.slot += slot; c.omset += fa * slot; c.untung += fs * slot;
    });

    const jenisRows = [...byJenis.entries()].sort((a, b) => b[1].omset - a[1].omset);

    $('#ringkasanJenis').innerHTML = jenisRows.length
      ? `<table>
          <thead><tr><th>Jenis job</th><th>Job</th><th>Slot</th><th>Omset kotor</th><th>Untung bersih</th></tr></thead>
          <tbody>
            ${jenisRows.map(([k, v]) => `<tr>
              <td>${esc(k)}</td>
              <td>${v.job}</td>
              <td>${v.slot}</td>
              <td>${rp(v.omset)}</td>
              <td class="green">${rp(v.untung)}</td>
            </tr>`).join('')}
            <tr style="font-weight:700">
              <td>Total</td>
              <td>${s.totalJob}</td>
              <td>${s.totalSlot}</td>
              <td>${rp(s.omsetKotor)}</td>
              <td class="green">${rp(s.untungBersih)}</td>
            </tr>
          </tbody>
        </table>`
      : '<div class="empty">Belum ada data pada periode ini.</div>';
  }

  BKB.tabs = BKB.tabs || {};
  BKB.tabs.ringkasan = { render };

})();