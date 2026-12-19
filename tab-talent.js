/* =========================================================
   TAB REKAPAN TALENT
   ========================================================= */
(function () {
  const BKB = window.BKB;
  const { $, num, rp, esc, fmtDate, uid, toast } = BKB;
  const state = BKB.state;

  function getFilteredTalents() {
    return [...BKB.period.filteredTalents()].sort((a, b) => {
      const da = a.tanggal || '';
      const db = b.tanggal || '';
      if (da !== db) return db.localeCompare(da);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }

  function render() {
    const list = getFilteredTalents();
    const totalPay  = list.reduce((a, t) => a + num(t.feeJobSlot) * num(t.totalSlot), 0);
    const totalSlot = list.reduce((a, t) => a + num(t.totalSlot), 0);

    $('#talentList').innerHTML = list.length
      ? `<div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tanggal</th><th>Nama Job</th><th>Talent</th><th>Username</th>
                <th>Fee/slot</th><th>Slot</th><th>Total Pay</th>
                <th>No. Dana</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              ${list.map(t => `<tr>
                <td>${fmtDate(t.tanggal)}</td>
                <td>${esc(t.namaJob || '-')}</td>
                <td>${esc(t.namaTalent || '-')}</td>
                <td>${esc(t.usernameTalent || '-')}</td>
                <td>${rp(num(t.feeJobSlot))}</td>
                <td>${num(t.totalSlot)}</td>
                <td><b>${rp(num(t.feeJobSlot) * num(t.totalSlot))}</b></td>
                <td>${esc(t.nomorDana || '-')}</td>
                <td>${t.selesai ? '✅ Selesai' : '⏳ Belum'}</td>
                <td><button class="ghost danger del-talent" data-id="${t.id}">Hapus</button></td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div style="margin-top:8px;font-weight:700">
          Total pay: ${rp(totalPay)} · ${list.length} rekap · ${totalSlot} slot
        </div>`
      : '<div class="empty">Belum ada rekap talent pada periode ini.</div>';
  }

  /* --- form --- */
  function updateTotal() {
    const total = num($('#t_fee').value) * num($('#t_slot').value);
    $('#t_total').value = rp(total);
  }

  function updateHint() {
    const empty = $('#t_slot').value.trim() === '';
    $('#t_info').style.display = empty ? 'block' : 'none';
  }

  function resetForm() {
    $('#t_nama').value = '';
    $('#t_tanggal').value = BKB.todayISO();
    $('#t_talent').value = '';
    $('#t_username').value = '';
    $('#t_fee').value = '';
    $('#t_slot').value = '';
    $('#t_dana').value = '';
    $('#t_selesai').checked = false;
    updateTotal();
    updateHint();
  }

  $('#t_fee').addEventListener('input', updateTotal);
  $('#t_slot').addEventListener('input', () => { updateTotal(); updateHint(); });

  $('#t_simpan').addEventListener('click', () => {
    const nama   = $('#t_nama').value.trim();
    const talent = $('#t_talent').value.trim();
    if (!nama)   { toast('Nama job wajib diisi'); $('#t_nama').focus(); return; }
    if (!talent) { toast('Nama talent wajib diisi'); $('#t_talent').focus(); return; }

    const slotRaw = $('#t_slot').value.trim();

    state.talents.push({
      id: uid(),
      namaJob: nama,
      tanggal: $('#t_tanggal').value || BKB.todayISO(),
      namaTalent: talent,
      usernameTalent: $('#t_username').value.trim(),
      feeJobSlot: num($('#t_fee').value),
      totalSlot: slotRaw === '' ? null : num(slotRaw),
      nomorDana: $('#t_dana').value.trim(),
      selesai: $('#t_selesai').checked,
      createdAt: Date.now()
    });

    BKB.save();
    resetForm();
    BKB.renderAll();
    toast('Rekap talent tersimpan');
  });

  $('#talentList').addEventListener('click', e => {
    const btn = e.target.closest('.del-talent');
    if (!btn) return;
    if (!confirm('Hapus rekap talent ini?')) return;

    state.talents = state.talents.filter(t => t.id !== btn.dataset.id);
    BKB.save();
    BKB.renderAll();
    toast('Rekap talent dihapus');
  });

  BKB.tabs = BKB.tabs || {};
  BKB.tabs.talent = { render, resetForm, getFilteredTalents };

})();