document.addEventListener("DOMContentLoaded", () => {
  const amount = document.getElementById("miktar");
  const from = document.getElementById("kaynak");
  const to = document.getElementById("hedef");
  const swap = document.getElementById("degistir");
  const result = document.getElementById("sonucDeger");
  const rateOutput = document.getElementById("alisKuru");
  const status = document.getElementById("durum");
  if (!amount || !from || !to || !swap || !result || !rateOutput || !status) return;

  let rates = {};
  let activeBase = "";
  let requestId = 0;

  const format = (value, digits = 4) => value.toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: digits
  });

  async function loadRates(base) {
    const thisRequest = ++requestId;
    status.textContent = "Güncel referans kurlar alınıyor…";
    try {
      const response = await fetch("https://open.er-api.com/v6/latest/" + encodeURIComponent(base));
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      if (data.result !== "success" || !data.rates || typeof data.rates !== "object") {
        throw new Error(data["error-type"] || "Geçersiz kur yanıtı");
      }
      if (thisRequest !== requestId) return;
      rates = data.rates;
      activeBase = base;
      status.textContent = "Referans kurlar güncellendi" +
        (data.time_last_update_utc ? " · " + data.time_last_update_utc : "");
      calculate();
    } catch (error) {
      if (thisRequest !== requestId) return;
      console.error("[PratikCep Döviz] Kur API hatası:", error);
      status.textContent = "Kurlar alınamadı. İnternet bağlantını kontrol edip tekrar dene.";
      result.textContent = "—";
      rateOutput.textContent = "—";
    }
  }

  function calculate() {
    const quantity = Number(amount.value);
    const base = from.value;
    const target = to.value;

    if (!Number.isFinite(quantity) || quantity < 0 || amount.value.trim() === "") {
      result.textContent = "Geçerli bir miktar girin.";
      rateOutput.textContent = "—";
      return;
    }
    if (base !== activeBase) {
      loadRates(base);
      return;
    }

    const exchangeRate = base === target ? 1 : rates[target];
    if (!Number.isFinite(exchangeRate)) {
      result.textContent = "Kur bulunamadı";
      rateOutput.textContent = "—";
      return;
    }

    result.textContent = format(quantity * exchangeRate, 4) + " " + target;
    rateOutput.textContent = format(exchangeRate, 6) + " " + target + " / " + base;
  }

  amount.addEventListener("input", calculate);
  from.addEventListener("change", () => loadRates(from.value));
  to.addEventListener("change", calculate);
  swap.addEventListener("click", () => {
    const previous = from.value;
    from.value = to.value;
    to.value = previous;
    loadRates(from.value);
  });
  loadRates(from.value);
});