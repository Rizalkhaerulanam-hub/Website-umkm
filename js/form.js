const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview");

if (form && preview) {
  const fields = ["nama", "email", "telepon", "paket", "pesan", "setuju"];
  const pesanError = {
    nama: "Nama wajib diisi dan minimal 3 karakter.",
    email: "Email wajib diisi dengan format yang benar.",
    telepon:
      "Nomor telepon harus menggunakan format Indonesia, contoh 081234567890.",
    paket: "Pilih paket yang diminati.",
    topik: "Pilih salah satu topik pertanyaan.",
    pesan: "Pesan wajib diisi dan minimal 20 karakter.",
    setuju: "Persetujuan wajib dicentang.",
  };

  function tampilkanError(id, pesan) {
    const elemenPesan = document.querySelector(`#${id}-error`);
    if (elemenPesan) elemenPesan.textContent = pesan;
    const field = document.querySelector(`#${id}`);
    if (field) field.setAttribute("aria-invalid", pesan ? "true" : "false");
  }

  function validasiField() {
    fields.forEach((id) => {
      const field = document.querySelector(`#${id}`);
      field.setCustomValidity("");
      let pesan = "";

      if (id === "nama" && field.value.trim().length < 3)
        pesan = pesanError.nama;
      if (id === "email" && field.validity.typeMismatch)
        pesan = pesanError.email;
      if (id === "telepon" && field.value && !field.validity.patternMismatch)
        pesan = "";
      if (id === "telepon" && field.validity.patternMismatch)
        pesan = pesanError.telepon;
      if (id === "paket" && !field.value) pesan = pesanError.paket;
      if (id === "pesan" && field.value.trim().length < 20)
        pesan = pesanError.pesan;
      if (id === "setuju" && !field.checked) pesan = pesanError.setuju;

      if (field.validity.valueMissing && !pesan) pesan = pesanError[id];
      if (id === "nama" && field.value.trim().length >= 3) pesan = "";
      if (id === "pesan" && field.value.trim().length >= 20) pesan = "";
      field.setCustomValidity(pesan);
      tampilkanError(id, pesan);
    });

    const topikDipilih = form.querySelector('input[name="topik"]:checked');
    const topikError = !topikDipilih ? pesanError.topik : "";
    form.querySelectorAll('input[name="topik"]').forEach((radio) => {
      radio.setCustomValidity(topikError);
    });
    const pesanTopik = document.querySelector("#topik-error");
    pesanTopik.textContent = topikError;
    return form.checkValidity();
  }

  fields.forEach((id) => {
    const field = document.querySelector(`#${id}`);
    ["input", "change", "blur"].forEach((eventName) => {
      field.addEventListener(eventName, () => {
        field.setCustomValidity("");
        tampilkanError(id, "");
        if (
          id === "nama" &&
          field.value.trim().length > 0 &&
          field.value.trim().length < 3
        )
          tampilkanError(id, pesanError.nama);
        if (
          id === "pesan" &&
          field.value.trim().length > 0 &&
          field.value.trim().length < 20
        )
          tampilkanError(id, pesanError.pesan);
        if (id === "email" && field.value && field.validity.typeMismatch)
          tampilkanError(id, pesanError.email);
        if (id === "telepon" && field.value && field.validity.patternMismatch)
          tampilkanError(id, pesanError.telepon);
        if (id === "paket" && !field.value)
          tampilkanError(id, pesanError.paket);
        if (id === "setuju" && !field.checked)
          tampilkanError(id, pesanError.setuju);
      });
    });
  });

  form.querySelectorAll('input[name="topik"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      form
        .querySelectorAll('input[name="topik"]')
        .forEach((item) => item.setCustomValidity(""));
      document.querySelector("#topik-error").textContent = "";
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const valid = validasiField();

    if (!valid) {
      form.reportValidity();
      const fieldInvalid = form.querySelector(":invalid");
      if (fieldInvalid) fieldInvalid.focus();
      return;
    }

    const data = new FormData(form);
    preview.textContent = [
      "Nama: " + data.get("nama"),
      "Email: " + data.get("email"),
      "Telepon: " + data.get("telepon"),
      "Paket: " + data.get("paket"),
      "Topik: " + data.get("topik"),
      "Pesan: " + data.get("pesan"),
      "Persetujuan: " + (data.get("setuju") ? "Disetujui" : "Tidak"),
    ].join("\n");
  });
}
