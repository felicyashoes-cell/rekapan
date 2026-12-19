/* =========================================================
   TAB CATAT — form input job baru
   ========================================================= */
(function () {
  const BKB = window.BKB;
  const { $, num, rp, uid, toast } = BKB;
  const state = BKB.state;

  function updateFeeSaya() {
    const fs = num($('#c_feeAwal').value) - num($('#c_feePekerja').value);
    $('#c_feeSaya').value = rp(fs);
  }

  function updateSlotHint() {
    const empty = $('#c_slot').value.trim() === '';
    $('#c_info').style.display = empty ? 'block' : 'none';
  }

  function resetForm() {
    $('#c_nama').value = '';
    $('#c_asal').value = '';
    $('#c_wa').value = '';
    $('#c_jenis').value = '';
    $('#c_feeAwal').value = '';
    $('#c_feePekerja').value = '';
    $('#c_slot').value = '';
    $('#c_selesai').checked = false;
    $('#c_tanggal').value = BKB.todayISO();
    updateFeeSaya();
    updateSlotHint();
  }

  /* --- listeners --- */
  $('#c_feeAwal').addEventListener('input', updateFeeSaya);
  $('#c_feePekerja').addEventListener('input', updateFeeSaya);
  $('#c_slot').addEventListener('input', updateSlotHint);

  $('#c_simpan').addEventListener('click', () => {
    const nama = $('#c_nama').value.trim();
    if (!nama) { toast('Nama job wajib diisi'); $('#c_nama').focus(); return; }

    const slotRaw = $('#c_slot').value.trim();

    state.jobs.push({
      id: uid(),
      namaJob: nama,
      asalJob: $('#c_asal').value.trim(),
      waKlien: $('#c_wa').value.trim(),
      jenisJob: $('#c_jenis').value.trim(),
      metodeBayar: $('#c_metode').value || 'BCA',
      tanggal: $('#c_tanggal').value || BKB.todayISO(),
      feeAwal: num($('#c_feeAwal').value),
      feePekerja: num($('#c_feePekerja').value),
      jumlahSlot: slotRaw === '' ? null : num(slotRaw),
      selesai: $('#c_selesai').checked
    });

    BKB.save();
    resetForm();
    BKB.renderAll();
    toast('Job berhasil disimpan');
  });

  BKB.tabs = BKB.tabs || {};
  BKB.tabs.catat = { resetForm };

})();