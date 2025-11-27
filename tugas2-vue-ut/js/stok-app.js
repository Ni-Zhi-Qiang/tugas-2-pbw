// Mengambil data dari variabel global dummyData
const initialDataStok = dummyData;

var stokApp = new Vue({
  el: '#app',
  data: {
    stok: initialDataStok.stok,
    upbjjList: initialDataStok.upbjjList,
    kategoriList: initialDataStok.kategoriList,

    // Data untuk Filter (v-model)
    filterUpbjj: '',
    filterKategori: '',
    filterReorder: false,

    // Data untuk Sort
    sortBy: 'judul',
    sortDirection: 'asc',

    // Data untuk Tambah Bahan Ajar Baru (Formulir)
    newBahanAjar: {
      kode: '',
      judul: '',
      kategori: '',
      upbjj: '',
      lokasiRak: '',
      harga: 0,
      qty: 0,
      safety: 0,
      catatanHTML: ''
    },
    formErrors: {},
    editingItem: null,
    tempQty: 0
  },

  // Computed Property untuk Filter dan Sort
  computed: {
    filteredSortedStok() {
      let tempStok = [...this.stok];

      // 1. Filter Reorder
      if (this.filterReorder) {
        tempStok = tempStok.filter(item => item.qty < item.safety || item.qty === 0);
      }

      // 2. Filter UPBJJ
      if (this.filterUpbjj) {
        tempStok = tempStok.filter(item => item.upbjj === this.filterUpbjj);
      }

      // 3. Filter Kategori
      if (this.filterKategori) {
        tempStok = tempStok.filter(item => item.kategori === this.filterKategori);
      }

      // 4. Sort
      tempStok.sort((a, b) => {
        let modifier = this.sortDirection === 'asc' ? 1 : -1;

        if (this.sortBy === 'judul') {
          if (a.judul < b.judul) return -1 * modifier;
          if (a.judul > b.judul) return 1 * modifier;
          return 0;
        } else if (this.sortBy === 'qty') {
          return (a.qty - b.qty) * modifier;
        } else if (this.sortBy === 'harga') {
          return (a.harga - b.harga) * modifier;
        }
        return 0;
      });

      return tempStok;
    }
  },

  methods: {
    // Mendapatkan status stok
    getStatus(item) {
      if (item.qty === 0) {
        return { text: 'Kosong', color: 'red', symbol: '❌' };
      } else if (item.qty < item.safety) {
        return { text: 'Menipis', color: 'orange', symbol: '⚠️' };
      } else {
        return { text: 'Aman', color: 'green', symbol: '✅' };
      }
    },

    // Cek apakah filter kategori harus ditampilkan (Dependent Options)
    showKategoriFilter() {
      return !!this.filterUpbjj;
    },

    // Validasi dan Tambah Bahan Ajar Baru
    addBahanAjar() {
      this.formErrors = {};

      // Validasi Sederhana
      if (!this.newBahanAjar.kode) this.formErrors.kode = 'Kode wajib diisi.';
      if (!this.newBahanAjar.judul) this.formErrors.judul = 'Judul wajib diisi.';
      if (this.newBahanAjar.qty < 0 || isNaN(this.newBahanAjar.qty)) this.formErrors.qty = 'Stok harus angka >= 0.';
      if (this.newBahanAjar.safety < 0 || isNaN(this.newBahanAjar.safety)) this.formErrors.safety = 'Safety stok harus angka >= 0.';
      if (this.newBahanAjar.harga < 0 || isNaN(this.newBahanAjar.harga)) this.formErrors.harga = 'Harga harus angka >= 0.';

      if (Object.keys(this.formErrors).length === 0) {
        this.stok.push({ ...this.newBahanAjar });

        // Reset formulir
        this.newBahanAjar = {
          kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '',
          harga: 0, qty: 0, safety: 0, catatanHTML: ''
        };
        alert('Bahan ajar berhasil ditambahkan!');
      }
    },

    // Mengaktifkan mode edit
    startEdit(item) {
      this.editingItem = item;
      this.tempQty = item.qty;
    },

    // Menyimpan perubahan stok
    saveEdit() {
      const newQtyInt = parseInt(this.tempQty);
      if (!isNaN(newQtyInt) && newQtyInt >= 0) {
        this.editingItem.qty = newQtyInt;
        this.editingItem = null;
        this.tempQty = 0;
      } else {
        alert('Input jumlah stok tidak valid. Harus angka >= 0.');
      }
    },

    // Membatalkan mode edit
    cancelEdit() {
      this.editingItem = null;
      this.tempQty = 0;
    },

    // Fitur Reset Filter
    resetFilters() {
      this.filterUpbjj = '';
      this.filterKategori = '';
      this.filterReorder = false;
    }
  },

  // Watchers
  watch: {
    // 1. Watcher untuk Dependent Options: Reset filter kategori jika UPBJJ direset
    filterUpbjj(newVal) {
      if (!newVal) {
        this.filterKategori = '';
      }
    },
    // 2. Watcher untuk log perubahan penting (total stok)
    stok: {
      handler(newStok) {
        const totalQty = newStok.reduce((sum, item) => sum + item.qty, 0);
        console.log(`[WATCHER] Perubahan total stok terdeteksi: ${totalQty}`);
      },
      deep: true
    },
    // Tambahan: Watcher untuk memastikan sort direction kembali ke 'asc' ketika sortBy diubah
    sortBy(newVal) {
      this.sortDirection = 'asc';
    }
  }
});
