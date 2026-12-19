/* =========================================================
   EXPORT — CSV & PDF
   ========================================================= */
(function () {
  const BKB = window.BKB;
  const { $, num, rp, esc, fmtDate, csvCell, copyText, downloadText, toast } = BKB;

  /* ============ CSV REKAP JOB (salin ke clipboard) ============ */
  $('#btnCsv').addEventListener('click', async () => {
    const jobs = BKB.tabs.rekap.getFilteredJobs();

    const header = [
      'Tanggal','Nama Job','Jenis Job','Asal Job','WA Klien','Metode Bayar',
      'Fee Awal/Slot','Fee Pekerja/Slot','Fee Saya/Slot','Jumlah Slot',
      'Total Omset','Total Untung','Status'
    ];

    const rows = jobs.map(j => {
      const fa   = num(j.feeAwal);
      const fp   = num(j.feePekerja);
      const fs   = fa - fp;
      const slot = num(j.jumlahSlot);
      return [
        j.tanggal || '', j.namaJob || '', j.jenisJob || '', j.asalJob || '',
        j.waKlien || '', j.metodeBayar || '',
        fa, fp, fs, slot, fa * slot, fs * slot,
        j.selesai ? 'Selesai' : 'Belum selesai'
      ];
    });

    const totalSlot   = jobs.reduce((a, j) => a + num(j.jumlahSlot), 0);
    const totalOmset  = jobs.reduce((a, j) => a + num(j.feeAwal) * num(j.jumlahSlot), 0);
    const totalUntung = jobs.reduce((a, j) => a + (num(j.feeAwal) - num(j.feePekerja)) * num(j.jumlahSlot), 0);
    rows.push(['TOTAL','','','','','','','','', totalSlot, totalOmset, totalUntung, `${jobs.length} job`]);

    const csv = [header, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n');

    const ok = await copyText(csv);
    toast(ok ? `CSV tersalin (${jobs.length} job)` : 'Gagal menyalin CSV');
  });

  /* ============ CSV TALENT ============ */
  function buildTalentCSV(list) {
    const header = [
      'Tanggal','Nama Job','Nama Talent','Username / Tele',
      'Fee Job/Slot','Total Slot','Total Pay','Nomor Dana','Status'
    ];

    const rows = list.map(t => {
      const fee  = num(t.feeJobSlot);
      const slot = num(t.totalSlot);
      return [
        t.tanggal || '', t.namaJob || '', t.namaTalent || '',
        t.usernameTalent || '', fee, slot, fee * slot,
        t.nomorDana || '', t.selesai ? 'Selesai' : 'Belum selesai'
      ];
    });

    const totalSlot = list.reduce((a, t) => a + num(t.totalSlot), 0);
    const totalPay  = list.reduce((a, t) => a + num(t.feeJobSlot) * num(t.totalSlot), 0);
    rows.push(['TOTAL','','','','', totalSlot, totalPay, '', `${list.length} rekap`]);

    return [header, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n');
  }

  $('#btnTalentCsv').addEventListener('click', () => {
    const list = BKB.tabs.talent.getFilteredTalents();
    if (!list.length) { toast('Belum ada data talent untuk diexport'); return; }

    const csv = buildTalentCSV(list);
    const fname = `rekap-talent-${BKB.todayISO()}.csv`;
    downloadText(fname, csv, 'text/csv');
    toast(`CSV terunduh: ${fname} (${list.length} rekap)`);
  });

  /* ============ PDF TALENT ============ */
  $('#btnTalentPdf').addEventListener('click', () => {
    const list = BKB.tabs.talent.getFilteredTalents();
    if (!list.length) { toast('Belum ada data talent untuk diexport'); return; }

    const totalSlot = list.reduce((a, t) => a + num(t.totalSlot), 0);
    const totalPay  = list.reduce((a, t) => a + num(t.feeJobSlot) * num(t.totalSlot), 0);

    const rowsHtml = list.map(t => {
      const fee  = num(t.feeJobSlot);
      const slot = num(t.totalSlot);
      return `<tr>
        <td>${fmtDate(t.tanggal)}</td>
        <td>${esc(t.namaJob || '-')}</td>
        <td>${esc(t.namaTalent || '-')}</td>
        <td>${esc(t.usernameTalent || '-')}</td>
        <td style="text-align:right">${rp(fee)}</td>
        <td style="text-align:right">${slot}</td>
        <td style="text-align:right"><b>${rp(fee * slot)}</b></td>
        <td>${esc(t.nomorDana || '-')}</td>
        <td>${t.selesai ? 'Selesai' : 'Belum'}</td>
      </tr>`;
    }).join('');

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Rekapan Talent — ${esc(BKB.period.periodLabel())}</title>
<style>
  *{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
       padding:20px;color:#111;font-size:12px}
  h1{font-size:16px;margin:0 0 4px}
  .sub{color:#555;font-size:11px;margin-bottom:14px}
  table{width:100%;border-collapse:collapse;font-size:10.5px}
  th,td{border:1px solid #cbd5e1;padding:5px 6px;text-align:left;vertical-align:top}
  th{background:#f1f5f9;text-transform:uppercase;font-size:9.5px;letter-spacing:.04em;color:#334155}
  tr.total td{font-weight:700;background:#f8fafc}
  .num{text-align:right}
  @page{margin:10mm}
  @media print{ body{padding:0} }
</style>
</head>
<body>
  <h1>Rekapan Talent</h1>
  <div class="sub">Periode: ${esc(BKB.period.periodLabel())} &nbsp;·&nbsp; ${list.length} rekap &nbsp;·&nbsp; Total slot ${totalSlot} &nbsp;·&nbsp; Total pay ${rp(totalPay)}</div>
  <table>
    <thead>
      <tr>
        <th>Tanggal</th><th>Nama Job</th><th>Talent</th><th>Username / Tele</th>
        <th class="num">Fee/Slot</th><th class="num">Slot</th>
        <th class="num">Total Pay</th><th>No. Dana</th><th>Status</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
      <tr class="total">
        <td colspan="5">TOTAL (${list.length} rekap)</td>
        <td class="num">${totalSlot}</td>
        <td class="num">${rp(totalPay)}</td>
        <td colspan="2"></td>
      </tr>
    </tbody>
  </table>
</body>
</html>`;

    const w = window.open('', '_blank', 'width=1000,height=700');
    if (!w) { toast('Popup diblokir. Izinkan popup untuk Export PDF.'); return; }
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();

    const doPrint = () => { try { w.print(); } catch (e) {} };
    if (w.document.readyState === 'complete') setTimeout(doPrint, 200);
    else w.addEventListener('load', () => setTimeout(doPrint, 200));
  });

})();