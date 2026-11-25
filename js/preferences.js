(function () {
  const key = "saudiCoffeePreferences";

  function baca() {
    try {
      const tersimpan = localStorage.getItem(key);
      return tersimpan ? JSON.parse(tersimpan) : {};
    } catch (error) {
      console.warn("Preferensi lokal tidak dapat dibaca.", error);
      localStorage.removeItem(key);
      return {};
    }
  }

  function simpan(perubahan) {
    try {
      const sekarang = baca();
      const gabungan = { ...sekarang, ...perubahan };
      localStorage.setItem(key, JSON.stringify(gabungan));
      return true;
    } catch (error) {
      console.warn("Preferensi lokal tidak dapat disimpan.", error);
      return false;
    }
  }

  function hapus() {
    localStorage.removeItem(key);
  }

  window.saudiCoffeePreferences = { key, baca, simpan, hapus };
})();
