// Beauty Esin Rana: ruj sahnesi, kaydırma efektleri ve randevu formu
{
const KARE_SAYISI = 100;
const HAFTA = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const $ = (id) => document.getElementById(id);
const hepsi = (secici) => [...document.querySelectorAll(secici)];
const sinirla = (x) => Math.max(0, Math.min(1, x));
const R = {};
hepsi('[data-r]').forEach((el) => { R[el.dataset.r] = el; });

/* ---------- Ruj sahnesi ---------- */
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
const PENCERE = innerWidth < 700 ? 8 : 12; // bellekte açık tutulan komşu kare sayısı
const kareler = Array.from({ length: KARE_SAYISI }, (_, i) => 'img/k' + String(i).padStart(2, '0') + '.webp');
const veri = [], acik = [], bekleyen = {};
const kalem = R.tuval.getContext('2d');
const BOY = R.tuval.width;
const kalici = (i) => i % 11 === 0; // hızlı kaydırmada boşluk kalmasın diye hep açık kalan kareler
let ilerleme = 0, cizili = -1, zaman = 0, istek = 0, basladi = false;

function iste() {
  if (!istek) istek = requestAnimationFrame((an) => { istek = 0; ciz(an); });
}
function indir(src) {
  return fetch(src).then((c) => { if (!c.ok) throw new Error(String(c.status)); return c.blob(); })
    .catch(() => new Promise((tamam, olmadi) => { const g = new Image(); g.onload = () => tamam(g); g.onerror = olmadi; g.src = src; }));
}
// Önce seyrek kareler iner, sonra araları dolar: sahne ilk saniyeden itibaren çalışır.
function yukle() {
  if (basladi) return;
  basladi = true;
  const sira = [...new Set([0, KARE_SAYISI - 1].concat(...[16, 8, 4, 2, 1].map((adim) =>
    Array.from({ length: Math.ceil(KARE_SAYISI / adim) }, (_, i) => i * adim))))];
  const al = () => {
    if (!sira.length) return;
    const i = sira.shift();
    indir(kareler[i]).then((b) => { veri[i] = b; if (kalici(i)) coz(i); else iste(); }).catch(() => {}).then(al);
  };
  for (let k = 0; k < 6; k++) al();
}
function coz(i) {
  if (acik[i] || bekleyen[i] || !veri[i]) return;
  bekleyen[i] = true;
  createImageBitmap(veri[i]).then((b) => { acik[i] = b; iste(); }).catch(() => {}).then(() => { delete bekleyen[i]; });
}
function enYakin(i) {
  for (let d = 0; d < KARE_SAYISI; d++) { if (acik[i - d]) return i - d; if (acik[i + d]) return i + d; }
  return -1;
}
function kareCiz(f) {
  const orta = Math.round(f);
  for (let d = 0; d <= PENCERE; d++) { coz(orta + d); coz(orta - d); }
  for (let i = 0; i < KARE_SAYISI; i++) {
    if (acik[i] && !kalici(i) && Math.abs(i - orta) > PENCERE + 8) { acik[i].close(); acik[i] = null; }
  }
  const a = Math.floor(f), t = f - a;
  const ikili = t > 0.02 && t < 0.98 && acik[a] && acik[a + 1];
  const tek = ikili ? -1 : enYakin(orta);
  const iz = ikili ? f : tek;
  if (iz < 0 || iz === cizili) return;
  cizili = iz;
  kalem.globalCompositeOperation = 'source-over';
  kalem.globalAlpha = 1;
  kalem.clearRect(0, 0, BOY, BOY);
  if (!ikili) { kalem.drawImage(acik[tek], 0, 0, BOY, BOY); return; }
  kalem.globalAlpha = 1 - t;
  kalem.drawImage(acik[a], 0, 0, BOY, BOY);
  kalem.globalCompositeOperation = 'lighter';
  kalem.globalAlpha = t;
  kalem.drawImage(acik[a + 1], 0, 0, BOY, BOY);
}

/* ---------- Kaydırmaya bağlı her şey: önce ölç, sonra yaz ---------- */
const kelimeler = [...R.soz.children];
function ciz(an) {
  if (azHareket.matches) {
    [R.ilk, R.ipek, ...kelimeler].forEach((el) => { el.style.opacity = 1; el.style.transform = 'none'; });
    return;
  }
  const vh = innerHeight, son = KARE_SAYISI - 1;
  const rH = R.hero.getBoundingClientRect(), sahneBoy = R.sahne.offsetHeight;
  const rS = R.soz.getBoundingClientRect(), rI = R.ipek.parentElement.getBoundingClientRect();
  const sozGorunur = rS.top < vh && rS.bottom > -vh;
  const ust = sozGorunur ? kelimeler.map((k) => k.getBoundingClientRect().top) : [];

  const hedef = Math.round(sinirla(-rH.top / Math.max(1, rH.height - sahneBoy) / 0.92) * son) / son;
  const dt = zaman ? Math.min(48, an - zaman) : 16;
  ilerleme += (hedef - ilerleme) * (1 - Math.exp(-dt / 120));
  if (Math.abs(hedef - ilerleme) < 0.0006) { ilerleme = hedef; zaman = 0; } else { zaman = an; iste(); }
  if (rH.bottom > 0 || cizili < 0) kareCiz(ilerleme * son);
  const git = sinirla((ilerleme - 0.16) / 0.24), gel = sinirla((ilerleme - 0.52) / 0.26);
  R.ilk.style.opacity = 1 - git;
  R.ilk.style.transform = 'translate3d(0,' + (-36 * git) + 'px,0)';
  R.son.style.opacity = gel;
  R.son.style.transform = 'translate3d(0,' + (36 * (1 - gel)) + 'px,0)';

  ust.forEach((y, i) => { kelimeler[i].style.opacity = 0.16 + 0.84 * sinirla((vh * 0.82 - y) / (vh * 0.3)); });
  if (rI.top < vh && rI.bottom > 0) {
    R.ipek.style.transform = 'translate3d(0,' + ((sinirla((vh - rI.top) / (vh + rI.height)) - 0.5) * 18) + '%,0)';
  }
}
const hareketAyari = () => { if (!azHareket.matches) yukle(); iste(); };
addEventListener('scroll', iste, { passive: true });
addEventListener('resize', iste);
azHareket.addEventListener('change', hareketAyari);
hareketAyari();

/* ---------- Randevu ---------- */
let durum = { hizmet: 'cilt', gun: 0, saat: null, ad: '', tel: '', hata: '', tamam: false };
const gunler = [];
for (const d = new Date(); gunler.length < 12;) {
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  if (d.getDay() !== 0) gunler.push(new Date(d));
}
const uzun = (d) => d.getDate() + ' ' + AY[d.getMonth()] + ' ' + HAFTA[d.getDay()];
const dolu = (gun, i) => (gun * 5 + i * 3 + 2) % 7 === 0; // örnek doluluk
const hizmetDugme = hepsi('.hizmet'), gunDugme = hepsi('.gun'), saatDugme = hepsi('.saat');

gunDugme.forEach((dugme, i) => {
  const d = gunler[i], [hafta, sayi, ay] = dugme.children;
  hafta.textContent = KISA[d.getDay()];
  sayi.textContent = d.getDate();
  ay.textContent = AY[d.getMonth()].slice(0, 3);
  dugme.setAttribute('aria-label', uzun(d));
});

function goster() {
  const s = durum;
  hizmetDugme.forEach((b) => b.setAttribute('aria-pressed', b.dataset.hizmet === s.hizmet));
  hepsi('[data-gorsel]').forEach((g) => g.classList.toggle('acik', g.dataset.gorsel === s.hizmet));
  gunDugme.forEach((b, i) => b.setAttribute('aria-pressed', i === s.gun));
  saatDugme.forEach((b, i) => {
    b.disabled = dolu(s.gun, i);
    b.setAttribute('aria-pressed', b.dataset.saat === s.saat);
    b.setAttribute('aria-label', b.dataset.saat + (b.disabled ? ', dolu' : ''));
  });
  const ad = hizmetDugme.find((b) => b.dataset.hizmet === s.hizmet).textContent;
  const ozet = uzun(gunler[s.gun]) + (s.saat ? ', ' + s.saat : '');
  $('secili-ad').textContent = ad;
  $('ozet').textContent = ozet;
  $('onay-ozet').textContent = ad + ', ' + ozet;
  $('ilk-ad').textContent = s.ad.trim().split(/\s+/)[0];
  $('hata').textContent = s.hata;
  if ($('ad').value !== s.ad) $('ad').value = s.ad;
  if ($('tel').value !== s.tel) $('tel').value = s.tel;
  $('form').hidden = s.tamam;
  $('onay').hidden = !s.tamam;
}
function degistir(yeni) { durum = { ...durum, hata: '', ...yeni }; goster(); }

hepsi('[data-hizmet]').forEach((el) => el.addEventListener('click', () => degistir({ hizmet: el.dataset.hizmet, tamam: false })));
gunDugme.forEach((el, i) => el.addEventListener('click', () => degistir({ gun: i, saat: null })));
saatDugme.forEach((el) => el.addEventListener('click', () => degistir({ saat: el.dataset.saat })));
$('ad').addEventListener('input', (e) => degistir({ ad: e.target.value }));
$('tel').addEventListener('input', (e) => degistir({ tel: e.target.value }));
$('yeni').addEventListener('click', () => degistir({ tamam: false, saat: null }));
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!durum.saat) return degistir({ hata: 'Bir saat seç.' });
  if (!durum.ad.trim()) { degistir({ hata: 'Adını ve soyadını yaz.' }); return $('ad').focus(); }
  if (durum.tel.replace(/\D/g, '').length < 10) { degistir({ hata: 'Telefon numaranı 05 ile başlayarak eksiksiz yaz.' }); return $('tel').focus(); }
  degistir({ tamam: true });
  $('onay').scrollIntoView({ block: 'center', behavior: azHareket.matches ? 'auto' : 'smooth' });
});

// Sayfa güncellenirse doldurulan form kaybolmasın
const hot = window.claude && window.claude.hot;
const basla = (eski) => { if (eski && eski.hizmet) durum = { ...durum, ...eski }; goster(); };
if (hot && hot.snapshot) hot.snapshot(() => durum);
if (hot && hot.ready) hot.ready(basla); else basla(hot && hot.data);
}
