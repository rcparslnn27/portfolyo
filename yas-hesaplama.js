document.addEventListener('DOMContentLoaded', () => {
  const calculateBtn = document.getElementById('calculateAgeBtn');
  if (!calculateBtn) return;

  // YYYY-MM-DD değerlerini UTC takvim gününe çevir; saat dilimi farkını devre dışı bırak.
  const parseDate = (value) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
    if (!match) return null;
    const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
  };

  calculateBtn.addEventListener('click', () => {
    const birthInput = document.getElementById('birthdate').value;
    const birthDate = parseDate(birthInput);
    const localToday = new Date();
    const today = new Date(Date.UTC(localToday.getFullYear(), localToday.getMonth(), localToday.getDate()));
    if (!birthDate) { alert('Lütfen geçerli bir doğum tarihi seçin.'); return; }
    if (birthDate.getTime() > today.getTime()) { alert('Doğum tarihi bugünden ileride bir tarih olamaz.'); return; }

    let years = today.getUTCFullYear() - birthDate.getUTCFullYear();
    let months = today.getUTCMonth() - birthDate.getUTCMonth();
    let days = today.getUTCDate() - birthDate.getUTCDate();
    if (days < 0) {
      months--;
      days += new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 0)).getUTCDate();
    }
    if (months < 0) { years--; months += 12; }

    const totalDays = Math.round((today.getTime() - birthDate.getTime()) / 86400000);
    let nextBirthday = new Date(Date.UTC(today.getUTCFullYear(), birthDate.getUTCMonth(), birthDate.getUTCDate()));
    if (nextBirthday.getTime() < today.getTime()) nextBirthday = new Date(Date.UTC(today.getUTCFullYear() + 1, birthDate.getUTCMonth(), birthDate.getUTCDate()));
    const diffNext = Math.round((nextBirthday.getTime() - today.getTime()) / 86400000);

    document.getElementById('resAge').textContent = years + ' Yıl, ' + months + ' Ay, ' + days + ' Gün';
    document.getElementById('resTotalDays').textContent = totalDays.toLocaleString('tr-TR') + ' Gün';
    document.getElementById('resNextBirthday').textContent = diffNext + ' Gün kaldı';
    document.getElementById('ageResultBox').style.display = 'block';
  });
});