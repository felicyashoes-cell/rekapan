/* =========================================================
   TAB UANG — kas masuk / keluar
   ========================================================= */
(function () {
  const BKB = window.BKB;
  const { $, num, rp, esc, fmtDate, uid, toast, card, txTotal } = BKB;
  const state = BKB.state;

  /* --- render kartu ringkasan + rekap per metode + list --- */
  function render() {
    const tx = BKB.period.filteredTx();

    let masuk = 0, keluar = 0, nMasuk = 0, nKeluar = 0;
    const perMetode = new Map();

    tx.forEach(t => {
      const total = txTotal(t);
      const m = t.metode || 'Lainnya';
      let cur = perMetode.get(m);
      if (!cur) { cur = { masuk: 0, keluar: 0 }; perMetode.set(m, cur); }

      if (t.jenis === 'Pemasukan') { masuk += total; nMasuk++;  cur.masuk  += total; }
      else                         { keluar += total; nKeluar++; cur.keluar += total; }
    });

    $('#uangCards').innerHTML =
      card('Penghasilan', rp(masuk),  `${nMasuk} catatan`,  'green') +
      card('Pengeluaran', rp(keluar), `${nKeluar} catatan`, 'red') +
      card('Sisa kas',    rp(masuk - keluar), 'Penghasilan − Pengeluaran');

    const metodeRows = [...perMetode.entries()]
      .sort((a, b) => (b[1].masuk + b[1].keluar) - (a[1].masuk + a[1].keluar));

    $('#uangPerMetode').innerHTML = metodeRows.length
      ? `<table>
          <thead><tr><th>Metode</th><th>Pemasukan</th><th>Pengeluaran</th><th>Selisih</th></tr></thead>
          <tbody>
            ${metodeRows.map(([m, v]) => `<tr>
              <td><span class="badge">${esc(m.toUpperCase())}</span></td>
              <td class="green">${rp(v.masuk)}</td>
              <td class="red">${rp(v.keluar)}</td>
              <td>${rp(v.masuk - v.keluar)}</td>
            </tr>`).join('')}
          </tbody>
        </table>`
      : '<div class="empty">Belum ada transaksi pada periode ini.</div>';

    const sorted = [...tx].sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || ''));

    $('#uangList').innerHTML = sorted.length
      ? sorted.map(t => {
          const total = txTotal(t);
          const isIn = t.jenis === 'Pemasukan';
          return `<div class="job-row" data-id="${t.id}" style="grid-template-columns:1fr auto">
            <div class="info">
              <div class="name">
                <span class="${isIn ? 'green' : 'red'}">${isIn ? '▲' : '▼'}</span>
                ${rp(total)}
                <span class="badge">${esc((t.metode || '-').toUpperCase())}</span>
              </div>
              <div class="sub">${fmtDate(t.tanggal)} · ${esc(t.kategori || '-')} · ${rp(num(t.nominalSatuan))} × ${num(t.jumlah)}</div>
              ${t.catatan ? `<div class="sub">📝 ${esc(t.catatan)}</div>` : ''}
            </div>
            <div class="right">
              <button class="ghost danger del-tx">Hapus</button>
            </div>
          </div>`;
        }).join('')
      : '<div class="empty">Belum ada catatan uang pada periode ini.</div>';
  }

  /* --- form total otomatis --- */
  function updateTotal() {
    const total = num($('#u_nominal').value) * (num($('#u_jumlah').value) || 0);
    $('#u_total').value = rp(total);
  }

  /* --- listeners --- */
  $('#u_nominal').addEventListener('input', updateTotal);
  $('#u_jumlah').addEventListener('input', updateTotal);

  $('#u_simpan').addEventListener('click', () => {
    const nominal = num($('#u_nominal').value);
    if (nominal <= 0) { toast('Nominal harus lebih dari 0'); $('#u_nominal').focus(); return; }

    const jumlah = num($('#u_jumlah').value) || 1;

    state.transactions.push({
      id: uid(),
      jenis: $('#u_jenis').value,
      tanggal: $('#u_tanggal').value || BKB.todayISO(),
      kategori: $('#u_kategori').value.trim(),
      metode: $('#u_metode').value || 'BCA',
      nominalSatuan: nominal,
      jumlah: jumlah,
      catatan: $('#u_catatan').value.trim()
    });

    BKB.save();

    $('#u_nominal').value = '';
    $('#u_jumlah').value = 1;
    $('#u_catatan').value = '';
    $('#u_kategori').value = '';
    $('#u_tanggal').value = BKB.todayISO();
    updateTotal();

    BKB.renderAll();
    toast('Catatan uang tersimpan');
  });

  $('#uangList').addEventListener('click', e => {
    const btn = e.target.closest('.del-tx');
    if (!btn) return;
    const row = btn.closest('.job-row');
    if (!row) return;
    if (!confirm('Hapus catatan uang ini?')) return;

    state.transactions = state.transactions.filter(t => t.id !== row.dataset.id);
    BKB.save();
    BKB.renderAll();
    toast('Catatan uang dihapus');
  });

  BKB.tabs = BKB.tabs || {};
  BKB.tabs.uang = { render, updateTotal };

})();