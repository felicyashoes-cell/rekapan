/* =========================================================
   KALKULASI BISNIS
   ========================================================= */
(function () {
  const BKB = window.BKB;
  const { num } = BKB;

  BKB.computeSummary = function (jobs) {
    const s = {
      omsetKotor: 0, untungBersih: 0, bayarPekerja: 0, totalSlot: 0,
      totalJob: jobs.length, jobSelesai: 0, jobBelum: 0,
      cairUntung: 0, belumUntung: 0, jobDenganSlot: 0
    };

    jobs.forEach(j => {
      const slot = num(j.jumlahSlot);
      const fa   = num(j.feeAwal);
      const fp   = num(j.feePekerja);
      const fs   = fa - fp;

      s.omsetKotor   += fa * slot;
      s.untungBersih += fs * slot;
      s.bayarPekerja += fp * slot;
      s.totalSlot    += slot;
      if (slot > 0) s.jobDenganSlot++;

      if (j.selesai) { s.jobSelesai++; s.cairUntung  += fs * slot; }
      else           { s.jobBelum++;   s.belumUntung += fs * slot; }
    });

    s.untungPerSlot = s.totalSlot  ? s.untungBersih / s.totalSlot : 0;
    s.margin        = s.omsetKotor ? (s.untungBersih / s.omsetKotor) * 100 : 0;
    return s;
  };

  BKB.txTotal = function (t) {
    return num(t.nominalSatuan) * num(t.jumlah);
  };

})();