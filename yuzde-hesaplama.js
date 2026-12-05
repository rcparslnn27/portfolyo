document.addEventListener('DOMContentLoaded', () => {
  const sayiInput=document.getElementById('sayi'), yuzdeInput=document.getElementById('yuzde');
  const button=document.getElementById('hesaplaBtn'), resultBox=document.getElementById('resultBox');
  const result=document.getElementById('sonuc'), title=document.querySelector('.result-title');
  const parseTR=(raw)=>{
    let s=String(raw||'').trim().replace(/\s/g,'');
    if(!s) return NaN;
    if(s.includes(',') && s.includes('.')) s=s.replace(/\./g,'').replace(',','.');
    else if(s.includes(',')) s=s.replace(',','.');
    const n=Number(s); return Number.isFinite(n)?n:NaN;
  };
  button.addEventListener('click',()=>{
    const amount=parseTR(sayiInput.value), rate=parseTR(yuzdeInput.value);
    if(!Number.isFinite(amount)||!Number.isFinite(rate)||amount<0||rate<0||rate>100000){alert('Lütfen sıfır veya daha büyük, geçerli sayılar girin.');return;}
    const discount=document.getElementById('islem').value==='discount';
    const value=discount?amount-(amount*rate/100):amount*rate/100;
    if(!Number.isFinite(value)){alert('Bu değerlerle sonuç hesaplanamıyor.');return;}
    title.textContent=discount?'İndirimli fiyat':'Hesaplanan yüzde';
    result.textContent=value.toLocaleString('tr-TR',{maximumFractionDigits:8});
    resultBox.style.display='block';
  });
});