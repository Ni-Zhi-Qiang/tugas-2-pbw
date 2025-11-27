// Mengambil data dari variabel global dummyData
const initialDataTracking = dummyData;

var trackingApp = new Vue({
  el: '#app',
  data: {
    tracking: initialDataTracking.tracking,
    paketList: initialDataTracking.paket,
    // Ekspedisi (REG/EXP)
    ekspedisiList: initialDataTracking.pengirimanList,

    // Data untuk Formulir Input DO Baru
    newDO: {
      nim: '',
      nama: '',
      ekspedisi: '',
      kodePaket: '',
      tanggalKirim: new Date().toISOString().substring(0, 10)
    }
  },

  // Computed Property
  computed: {
    // Nomor DO Otomatis: DO + Tahun Berjalan + Sequence Number
    nextDONumber() {
      const currentYear = new Date().getFullYear();
      const keys = Object.keys(this.tracking);

      // Cari sequence tertinggi untuk tahun berjalan
      const lastSequence = keys.reduce((max, key) => {
        if (key.startsWith(`DO${currentYear}`)) {
          const seq = parseInt(key.substring(key.length - 3), 10);
          return seq > max ? seq : max;
        }
        return max;
      }, 0);

      const nextSequence = lastSequence + 1;
      const seqNumber = String(nextSequence).padStart(3, '0');

      return `DO${currentYear}-${seqNumber}`;
    },

    // Detail Paket yang dipilih
    selectedPaketDetail() {
      return this.paketList.find(p => p.kode === this.newDO.kodePaket);
    },

    // Total Harga otomatis dari data paket
    totalHarga() {
      const detail = this.selectedPaketDetail;
      return detail ? detail.harga : 0;
    }
  },

  methods: {
    addDeliveryOrder() {
      if (!this.newDO.nim || !this.newDO.nama || !this.newDO.ekspedisi || !this.newDO.kodePaket) {
        alert('Semua field wajib diisi!');
        return;
      }

      const newDoEntry = {
        nim: this.newDO.nim,
        nama: this.newDO.nama,
        status: "Menunggu Pengiriman",
        ekspedisi: this.newDO.ekspedisi,
        tanggalKirim: this.newDO.tanggalKirim,
        paket: this.newDO.kodePaket,
        total: this.totalHarga,
        perjalanan: [
          { waktu: new Date().toLocaleString(), keterangan: "DO dibuat dan menunggu dikirim" }
        ]
      };

      // Tambahkan ke objek tracking
      this.$set(this.tracking, this.nextDONumber, newDoEntry);

      alert(`Delivery Order ${this.nextDONumber} berhasil ditambahkan!`);

      // Reset formulir
      this.newDO = {
        nim: '',
        nama: '',
        ekspedisi: '',
        kodePaket: '',
        tanggalKirim: new Date().toISOString().substring(0, 10)
      };
    }
  }
});
