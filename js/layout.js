const catalog = document.querySelector("#produk-dinamis");
const status = document.querySelector("#layoutStatus");
const layoutButtons = document.querySelectorAll("[data-layout]");
const preferensiLayout = window.saudiCoffeePreferences;

if (catalog && status && layoutButtons.length) {
  let modeAwal = "grid";
  if (preferensiLayout) {
    const dataPreferensi = preferensiLayout.baca();
    if (dataPreferensi.layout === "flex" || dataPreferensi.layout === "grid") {
      modeAwal = dataPreferensi.layout;
    }
  }

  function aturLayout(mode, tombolDipilih) {
    catalog.classList.remove("layout-grid", "layout-flex");
    catalog.classList.add(`layout-${mode}`);
    layoutButtons.forEach((item) => {
      item.setAttribute("aria-pressed", String(item === tombolDipilih));
    });
    status.textContent = mode === "grid"
      ? "Mode aktif: Grid dua dimensi"
      : "Mode aktif: Flexbox satu dimensi dengan wrapping";
  }

  const tombolAwal = [...layoutButtons].find((item) => item.dataset.layout === modeAwal);
  aturLayout(modeAwal, tombolAwal);

  layoutButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.layout;
      if (mode !== "grid" && mode !== "flex") return;
      aturLayout(mode, button);
      if (preferensiLayout) preferensiLayout.simpan({ layout: mode });
    });
  });
}
