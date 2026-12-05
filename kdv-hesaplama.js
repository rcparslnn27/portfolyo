document.addEventListener('DOMContentLoaded', () => {
  const calculateBtn = document.getElementById('calculateVatBtn');
  if (!calculateBtn) return;

  calculateBtn.addEventListener('click', () => {
    const amountField = document.getElementById('amountInput');
    const rateField = document.getElementById('vatRate');
    const typeField = document.getElementById('calcType');
    const resultBox = document.getElementById('vatResultBox');
    const exclOutput = document.getElementById('resExclVat');
    const vatOutput = document.getElementById('resVatAmount');
    const inclOutput = document.getElementById('resInclVat');

    const amount = Number(amountField?.value);
    const rate = Number(rateField?.value);
    const type = typeField?.value;
    if (!amountField || amountField.value.trim() === '' || !Number.isFinite(amount) || amount <= 0) {
      alert('Lütfen sıfırdan büyük, geçerli bir tutar girin.');
      return;
    }
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      alert('Lütfen %0–100 arasında geçerli bir KDV oranı seçin.');
      return;
    }
    if (type !== 'haric' && type !== 'dahil') {
      alert('Geçerli bir hesaplama türü seçin.');
      return;
    }
    if (!resultBox || !exclOutput || !vatOutput || !inclOutput) {
      console.error('[PratikCep KDV] Sonuç alanları HTML içinde bulunamadı.');
      return;
    }

    let exclVat, vatAmount, inclVat;
    if (type === 'haric') {
      exclVat = amount;
      vatAmount = exclVat * rate / 100;
      inclVat = exclVat + vatAmount;
    } else {
      inclVat = amount;
      exclVat = inclVat / (1 + rate / 100);
      vatAmount = inclVat - exclVat;
    }

    if (![exclVat, vatAmount, inclVat].every(Number.isFinite)) {
      alert('Bu değerlerle sonuç hesaplanamıyor.');
      return;
    }

    const format = value => value.toLocaleString('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + ' ₺';
    exclOutput.textContent = format(exclVat);
    vatOutput.textContent = format(vatAmount);
    inclOutput.textContent = format(inclVat);
    resultBox.style.display = 'block';
  });
});
