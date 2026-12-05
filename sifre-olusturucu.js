document.addEventListener('DOMContentLoaded', () => {
  const passwordOutput = document.getElementById('passwordOutput');
  const copyBtn = document.getElementById('copyPasswordBtn');
  const lengthRange = document.getElementById('lengthRange');
  const lengthValue = document.getElementById('lengthValue');
  const generateBtn = document.getElementById('generatePasswordBtn');
  const options = [
    { input: document.getElementById('includeUppercase'), chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
    { input: document.getElementById('includeLowercase'), chars: 'abcdefghijklmnopqrstuvwxyz' },
    { input: document.getElementById('includeNumbers'), chars: '0123456789' },
    { input: document.getElementById('includeSymbols'), chars: '!@#$%^&*()_+-=[]{}|;:,.<>?' }
  ];

  const randomInt = (max) => {
    if (!Number.isInteger(max) || max < 1 || max > 0x100000000) throw new Error('Geçersiz rastgele sayı aralığı.');
    const limit = Math.floor(0x100000000 / max) * max;
    const value = new Uint32Array(1);
    do { crypto.getRandomValues(value); } while (value[0] >= limit);
    return value[0] % max;
  };

  if (lengthRange && lengthValue) {
    lengthRange.addEventListener('input', () => { lengthValue.textContent = lengthRange.value; });
    lengthValue.textContent = lengthRange.value;
  }

  function generatePassword() {
    const selected = options.filter(option => option.input && option.input.checked);
    if (!selected.length) {
      alert('Lütfen en az bir karakter türü seçin!');
      return;
    }
    if (!passwordOutput || !lengthRange) return;

    const length = Number(lengthRange.value);
    if (!Number.isInteger(length) || length < 6 || length > 32 || selected.length > length) {
      alert('Şifre uzunluğu 6–32 karakter olmalı ve seçilen karakter türlerinin sayısından kısa olmamalı.');
      return;
    }

    try {
      const pool = selected.map(option => option.chars).join('');
      const result = selected.map(option => option.chars[randomInt(option.chars.length)]);
      while (result.length < length) result.push(pool[randomInt(pool.length)]);
      for (let i = result.length - 1; i > 0; i--) {
        const j = randomInt(i + 1);
        [result[i], result[j]] = [result[j], result[i]];
      }
      passwordOutput.value = result.join('');
    } catch (error) {
      console.error('[PratikCep Şifre Oluşturucu] Güvenli rastgele sayı üretilemedi:', error);
      alert('Tarayıcınız güvenli şifre üretimini desteklemiyor. Güncel ve güvenli bağlantı kullanan bir tarayıcı deneyin.');
    }
  }

  generateBtn?.addEventListener('click', generatePassword);
  generatePassword();

  copyBtn?.addEventListener('click', async () => {
    if (!passwordOutput?.value) return;
    try {
      await navigator.clipboard.writeText(passwordOutput.value);
    } catch (error) {
      passwordOutput.focus();
      passwordOutput.select();
      if (!document.execCommand('copy')) {
        alert('Şifre otomatik kopyalanamadı. Seçili metni elle kopyalayın.');
        return;
      }
    }
    const originalText = copyBtn.textContent;
    copyBtn.textContent = 'Kopyalandı!';
    setTimeout(() => { copyBtn.textContent = originalText; }, 1500);
  });
});
