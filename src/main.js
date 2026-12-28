import '@fontsource/cormorant-upright/500.css';
import '@fontsource/cormorant-upright/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './base.css';
import './page.css';
import './intro.css';
import './wishes.css';
import { initIntro } from './intro.js';
import { initWishes } from './wishes.js';
import { wedding, rsvpEndpoint } from './config.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const e = escapeHtml;
const assetUrl = (path) => path.startsWith('/') && !path.startsWith('//') ? `${import.meta.env.BASE_URL}${path.slice(1)}` : path;
const icons = {
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  music: '<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="18" cy="16" rx="3" ry="3"/>',
  mute: '<path d="M9 18V5l12-2v10M9 9l12-2M17 17l5 5M22 17l-5 5"/><ellipse cx="6" cy="18" rx="3" ry="3"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13"/><path d="M12 8H8a3 3 0 1 1 3-3l1 3ZM12 8h4a3 3 0 1 0-3-3l-1 3Z"/>',
  map: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  home: '<path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3Z"/>',
};
const icon = (name, extra = '') => `<svg class="icon ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
// Tranh trang trí một màu: dùng file trong /art làm mask, màu lấy từ CSS (color).
const art = (name, className = '') => `<span class="art art-${name} ${className}" aria-hidden="true" style="--art:url('${assetUrl(`/art/${name}.${name === 'monogram-am' ? 'png' : 'svg'}`)}')"></span>`;
// Tên khách mời lấy từ ?name=…
const guestName = (new URLSearchParams(location.search).get('name') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
const toDate = (iso) => new Date(`${iso}T12:00:00+07:00`);
const dateParts = (iso) => {
  const [year, month, day] = iso.split('-');
  return { year, month: Number(month), day, weekday: new Intl.DateTimeFormat('vi-VN', { weekday: 'long', timeZone: 'Asia/Ho_Chi_Minh' }).format(toDate(iso)) };
};
const date = dateParts(wedding.date);
document.title = `Thiệp cưới ${wedding.groom} & ${wedding.bride}`;
const dots = (iso) => iso.split('-').reverse().join('.');
// Địa chỉ chỉ xuống dòng sau dấu phẩy, không cắt đôi tên riêng.
const place = (text) => e(text).split(', ').map(part => part.replaceAll(' ', '\u00a0')).join(', ');
const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const longName = guestName.length > 16 ? ' is-long' : '';
const party = wedding.events.find(event => event.date === wedding.date) || wedding.events[0];
// Ảnh phủ kín một khung; position giữ khuôn mặt trong khung khi cắt.
const fill = (src, position, alt = `Ảnh cưới ${wedding.groom} và ${wedding.bride}`, eager = false) => `<div class="photo-fill"><img class="fill-image" src="${e(assetUrl(src))}" alt="${e(alt)}" style="object-position:${position}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`;
const img = wedding.images;
const courses = { banquet: 'cloche', rings: 'rings', toast: 'toast' };

const eventCard = (event) => {
  const day = dateParts(event.date);
  return `<article class="event-card setting reveal">
    ${art('fork')}
    <div class="plate"><div class="plate-text">
      <h3>${e(event.title)}</h3>
      <p class="plate-day">${day.day}.${String(day.month).padStart(2, '0')}</p>
      <p class="mono">${e(cap(day.weekday))}, ${e(event.time)}</p>
      ${event.venue ? `<p class="mono">${e(event.venue)}</p>` : ''}<p class="mono">${place(event.address)}</p>
      ${event.mapUrl ? `<a class="map-link" href="${e(event.mapUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Chỉ đường tới ${e(event.title)}">${icon('map')} Chỉ đường</a>` : ''}
    </div></div>
    ${art('knife')}
  </article>`;
};

$('#app').innerHTML = `
  <main id="invitation">
    <header class="spread oyster hero" id="home">
      <div class="hero-card"><div class="frame"><div class="frame-text">
        <p class="mono">Mời bạn dự tiệc cưới</p>
        <h1><span>${e(wedding.groom)}</span><i>&amp;</i><span>${e(wedding.bride)}</span></h1>
        <p class="mono hero-when">${dots(wedding.date)} | ${e(party.time)}</p>
        ${art('table')}
        <p class="mono hero-place">${place(party.address)}</p>
      </div></div></div>
      <div class="hero-photos">${fill(img.heroPortrait, '60% 40%', undefined, true)}${fill('/photos/album-12.webp', '52% 70%', undefined, true)}</div>
    </header>

    <section class="spread oyster invite" id="invite">
      ${fill(img.invitation, '62% 50%')}
      <div class="half">
        ${art('corner', 'corner corner-tr')}${art('corner', 'corner corner-bl')}
        <p class="mono">Trân trọng kính mời</p>
        <strong class="guest-name${longName}">${e(guestName || 'Bạn iu')}</strong>
        <p class="invite-lead">đến chung vui cùng gia đình chúng tớ. Hạnh phúc của chúng mình sẽ trọn vẹn hơn khi có bạn cùng sẻ chia.</p>
        ${art('divider')}
        <div class="families">
          <div><h3>Nhà trai</h3>${wedding.groomFamily.map(name => `<p>${e(name)}</p>`).join('')}</div>
          <div><h3>Nhà gái</h3>${wedding.brideFamily.map(name => `<p>${e(name)}</p>`).join('')}</div>
        </div>
      </div>
    </section>

    <section class="spread wine lace-hem parties" id="events">
      <h2 class="title reveal">Mời bạn vào bàn</h2>
      <div class="tables">${wedding.events.map(eventCard).join('')}</div>
    </section>

    <section class="spread oyster day" id="day">
      <div class="day-head"><h2 class="title">Lịch<br>ngày vui</h2></div>
      ${wedding.timeline.map((item, i) => `<article class="course">${art(i === 0 ? 'toast' : courses[item.icon] || 'toast')}<div><p class="course-time">${e(item.time)}</p><h3>${item.title.split('\n').map(e).join('<br>')}</h3><p class="mono">${e(cap(dateParts(item.date).weekday))}, ${dots(item.date)}</p></div></article>`).join('')}
      <div class="dress"><h3>Trang phục</h3><p class="mono">Lịch sự, phù hợp</p><ul aria-label="Gợi ý màu: đỏ rượu, hồng đất, trắng ngà, đen">${['#56222d', '#b98a8a', '#e3dbd0', '#161213'].map(color => `<li style="background:${color}"></li>`).join('')}</ul></div>
    </section>

    <section class="spread" aria-label="Khoảnh khắc của chúng mình">${fill('/photos/album-15.webp', '46% 60%').replace('photo-fill', 'photo-fill panorama')}</section>

    <section class="spread wine lace-hem story" id="couple">
      <div class="story-text reveal"><h2 class="title">Chuyện<br>hai đứa</h2>${art('divider')}<p>7 năm là một hành trình dài từ bạn bè, trở thành người yêu và bây giờ gấp lại chương mới của một người, mở ra hành trình của hai ta. Từ hôm nay, ngày mai, sau này… cùng cầm tay nhau, đi hết nắng mưa.</p></div>
      <div class="arches">
        <figure class="arch">${fill(img.groom, '50% 22%', `Chú rể ${wedding.groom}`)}<figcaption><span class="mono">Chú rể</span>${e(wedding.groom)}</figcaption></figure>
        <figure class="arch">${fill(img.bride, '62% 60%', `Cô dâu ${wedding.bride}`)}<figcaption><span class="mono">Cô dâu</span>${e(wedding.bride)}</figcaption></figure>
      </div>
    </section>

    <section class="spread oyster date-page" id="date">
      ${fill(img.celebration, '50% 35%')}
      <div class="half">
        <p class="mono" id="countdown-subtitle"></p>
        <p class="countdown-lead" id="countdown-lead" hidden></p>
        <div class="countdown" id="countdown" role="timer">${[['days', 'Ngày'], ['hours', 'Giờ'], ['minutes', 'Phút'], ['seconds', 'Giây']].map(([key, label]) => `<div><strong data-count="${key}">00</strong><span class="mono">${label}</span></div>`).join('')}</div>
        <p class="countdown-message" id="countdown-message"></p>
        <div class="calendar-paper"><h2 id="calendar-month"></h2><div class="calendar-grid" id="calendar-grid"></div></div>
      </div>
    </section>

    <section class="spread wine album" id="album">
      <h2 class="title reveal">Những ngày có nhau</h2>
      <div class="album-row">
        <button class="album-peek" data-album-direction="-1" tabindex="-1" aria-hidden="true"><img id="peek-prev" alt=""></button>
        <div class="album-viewer" role="group" aria-label="Album ảnh cưới">
          <button class="album-image-button" id="open-lightbox" aria-label="Phóng to ảnh cưới"><img id="album-image" src="${e(assetUrl(wedding.album[0].src))}" style="object-position:${e(wedding.album[0].position)}" alt="Ảnh cưới 1" loading="lazy"></button>
          <button class="round-button album-prev" data-album-direction="-1" aria-label="Ảnh trước">${icon('left')}</button>
          <button class="round-button album-next" data-album-direction="1" aria-label="Ảnh sau">${icon('right')}</button>
          <span class="album-count" id="album-count" aria-live="polite">1 / ${wedding.album.length}</span>
        </div>
        <button class="album-peek" data-album-direction="1" tabindex="-1" aria-hidden="true"><img id="peek-next" alt=""></button>
      </div>
      <div class="album-thumbnails" aria-label="Chọn ảnh">${wedding.album.map((image, i) => `<button class="thumbnail ${i === 0 ? 'active' : ''}" data-photo="${i}" aria-label="Xem ảnh ${i + 1}" aria-pressed="${i === 0}"><img src="${e(assetUrl(image.thumb))}" alt="" loading="lazy" style="object-position:${image.position}"></button>`).join('')}</div>
    </section>

    <div class="spread reply">
      <section class="half oyster" id="rsvp">
        ${art('corner', 'corner corner-tl')}
        <h2 class="title">Bạn đến nhé?</h2>
        <p class="reply-lead">Bạn xác nhận giúp để chúng mình chuẩn bị đón tiếp chu đáo nhất. Trân trọng cảm ơn!</p>
        <div class="rsvp-options">
          <button class="rsvp-option" data-attending="yes">Có, tôi sẽ tham dự</button>
          <button class="rsvp-option rsvp-decline" data-attending="no">Rất tiếc, tôi bận mất rồi</button>
        </div>
        <p id="rsvp-status" class="rsvp-status mono" aria-live="polite"></p>
      </section>
      <section class="half wine gift-half" id="gift">
        ${art('corner', 'corner corner-tr')}
        ${art('bouquet')}
        <h2 class="title">Hộp mừng cưới</h2>
        <button type="button" class="primary-button" id="open-gift" aria-haspopup="dialog">${icon('gift')} Gửi quà mừng cưới</button>
      </section>
    </div>

    <footer class="spread oyster closing" id="thanks">
      ${fill(img.footer, '62% 45%')}
      <div class="frame"><div class="frame-text">
        ${art('monogram-am')}
        <h2>Thank you</h2>
        <p>${e(wedding.thankYou)}</p>
        <p class="mono">${e(wedding.groom)} &amp; ${e(wedding.bride)}</p>
      </div></div>
    </footer>
  </main>

  <nav class="floating-actions" id="floating-actions" aria-label="Điều hướng thiệp">
    <button class="round-button music-button" id="toggle-music" aria-label="Bật nhạc" aria-pressed="false">${icon('mute')}</button>
    <a class="round-button" href="#rsvp" aria-label="Xác nhận tham dự">${icon('check')}</a>
    <a class="round-button" href="#gift" aria-label="Hộp mừng cưới">${icon('gift')}</a>
    <a class="round-button to-top" href="#home" aria-label="Về đầu thiệp">${icon('down')}</a>
  </nav>
  <audio id="background-music" src="${e(assetUrl(wedding.music))}" loop preload="none"></audio>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <dialog class="lightbox" id="lightbox" aria-label="Ảnh cưới phóng to">
    <button class="round-button dialog-close" data-close-dialog aria-label="Đóng ảnh">${icon('close')}</button>
    <button class="round-button lightbox-prev" data-album-direction="-1" aria-label="Ảnh trước">${icon('left')}</button>
    <div class="lightbox-stage"><img id="lightbox-image" alt="Ảnh cưới phóng to"></div><button class="round-button lightbox-next" data-album-direction="1" aria-label="Ảnh sau">${icon('right')}</button>
    <p class="lightbox-count" id="lightbox-count"></p>
  </dialog>

  <dialog class="form-dialog gift-dialog" id="gift-dialog" aria-labelledby="gift-dialog-title">
    <button class="round-button dialog-close" data-close-dialog aria-label="Đóng">${icon('close')}</button>
    <h2 id="gift-dialog-title">Gửi quà mừng cưới</h2>
    <div class="gift-accounts">${wedding.gifts.map((gift, index) => `<article class="gift-account" aria-label="Mừng cưới ${e(gift.role)} ${e(gift.name)}">
      <p class="gift-role">${e(gift.role)}</p><h3 class="gift-person">${e(gift.name)}</h3>
      ${gift.qrImage ? `<img class="gift-qr" src="${e(assetUrl(gift.qrImage))}" alt="Mã QR mừng cưới ${e(gift.name)}" loading="lazy"><a class="download-qr" href="${e(assetUrl(gift.qrImage))}" download="qr-mung-cuoi-${index + 1}.png" aria-label="Tải mã QR ${e(gift.name)}">${icon('download')} Tải mã QR</a>` : `<div class="qr-placeholder">${icon('gift')}<span>Trân trọng cảm ơn</span><small>Mã QR sẽ được cập nhật</small></div>`}
      ${gift.bank ? `<p class="gift-bank">${e(gift.bank)}</p>` : ''}
      ${gift.holder ? `<p class="gift-holder">${e(gift.holder)}</p>` : ''}
      ${gift.account ? `<button class="copy-account" data-copy-gift="${index}" aria-label="Sao chép số tài khoản ${e(gift.name)}"><span>${e(gift.account)}</span><small>Sao chép tài khoản</small></button>` : ''}
    </article>`).join('')}</div>
  </dialog>

  <dialog class="form-dialog" id="rsvp-dialog" aria-labelledby="rsvp-dialog-title">
    <button class="round-button dialog-close" data-close-dialog aria-label="Đóng">${icon('close')}</button>
    <h2 id="rsvp-dialog-title">Hẹn gặp bạn</h2><p class="dialog-description" id="rsvp-dialog-description"></p>
    <form id="rsvp-form"><label for="rsvp-name">Tên của bạn</label><input id="rsvp-name" name="name" autocomplete="name" required maxlength="80" placeholder="Nhập tên của bạn">
      <div id="rsvp-guests-field"><label for="rsvp-guests">Số người tham dự</label><select id="rsvp-guests" name="guests">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">${i + 1} người</option>`).join('')}</select></div>
      <label for="rsvp-note">Lời nhắn nhủ dành cho đôi bạn trẻ</label><textarea id="rsvp-note" name="note" rows="3" maxlength="500" placeholder="Gửi một lời nhắn tới cô dâu chú rể..."></textarea>
      <button class="primary-button" type="submit">${icon('check')} Gửi xác nhận</button>
    </form>
  </dialog>

`;

// Calendar: the Monday-first grid and highlighted dates follow the configuration.
const firstDay = (toDate(`${date.year}-${String(date.month).padStart(2, '0')}-01`).getUTCDay() + 6) % 7;
const daysInMonth = new Date(Date.UTC(Number(date.year), date.month, 0)).getUTCDate();
const eventDays = wedding.events.filter(event => event.date.slice(0, 7) === wedding.date.slice(0, 7)).map(event => Number(event.date.slice(-2)));
$('#calendar-month').textContent = `Tháng ${date.month}, ${date.year}`;
$('#calendar-grid').innerHTML = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(day => `<b>${day}</b>`).join('') + '<span></span>'.repeat(firstDay) + Array.from({ length: daysInMonth }, (_, i) => `<span class="${eventDays.includes(i + 1) ? 'wedding-day' : ''}"><em>${i + 1}</em></span>`).join('');

// Reveals are progressive enhancement: the content stays visible if unsupported.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !reducedMotion) {
  document.documentElement.classList.add('has-reveals');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.08 });
  $$('.reveal').forEach(element => observer.observe(element));
}

let toastTimer;
function toast(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 4500);
}

const audio = $('#background-music');
const musicButton = $('#toggle-music');
function syncMusic() {
  const playing = !audio.paused;
  musicButton.innerHTML = icon(playing ? 'music' : 'mute');
  musicButton.setAttribute('aria-label', playing ? 'Tắt nhạc' : 'Bật nhạc');
  musicButton.setAttribute('aria-pressed', String(playing));
  musicButton.classList.toggle('playing', playing);
}
audio.volume = 0.35;
audio.addEventListener('play', syncMusic);
audio.addEventListener('pause', syncMusic);
if (!wedding.music) { musicButton.hidden = true; audio.removeAttribute('src'); }
musicButton.addEventListener('click', async () => {
  if (!audio.paused) { audio.pause(); return; }
  try { await audio.play(); } catch { toast('Chưa phát được nhạc. Bạn thử bật lại nhé.'); }
});
function startMusic() {
  if (wedding.music) audio.play().catch(() => syncMusic());
}
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('#toggle-music')) startMusic();
}, {once:true});

const ceremony = wedding.events.find(event => event.date === wedding.date) || wedding.events[0];
const countdownTarget = new Date(`${wedding.date}T${ceremony?.time || '00:00'}:00+07:00`).getTime();
function updateCountdown() {
  // Qua giờ cưới thì đồng hồ đếm xuôi: hai đứa đã về chung một nhà được bao lâu.
  const married = Date.now() >= countdownTarget;
  const remaining = Math.floor(Math.abs(countdownTarget - Date.now()) / 1000);
  const units = {days:Math.floor(remaining / 86400), hours:Math.floor(remaining / 3600) % 24, minutes:Math.floor(remaining / 60) % 60, seconds:remaining % 60};
  for (const [key,value] of Object.entries(units)) $(`[data-count="${key}"]`).textContent = String(value).padStart(2,'0');
  $('#countdown-subtitle').textContent = married ? 'Từng ngày mình bên nhau' : 'Cùng đếm ngược đến ngày chung đôi';
  $('#countdown-lead').hidden = !married;
  $('#countdown-lead').textContent = married ? 'Chúng mình đã về chung một nhà được' : '';
  $('#countdown').setAttribute('aria-label', married ? 'Thời gian đã về chung một nhà' : 'Thời gian còn lại đến ngày cưới');
  $('#countdown-message').textContent = married ? 'Ngày chung đôi · Mãi mãi bên nhau' : 'Mong chờ ngày được gặp bạn!';
}
updateCountdown();
setInterval(updateCountdown, 1000);

let activePhoto = 0;
let photoRequest = 0;
const photoTransitions = new WeakMap();

function transitionPhoto(element, image, index, direction) {
  const previous = photoTransitions.get(element);
  if (previous) {
    previous.animations.forEach(animation => animation.cancel());
    previous.outgoing.remove();
    photoTransitions.delete(element);
  }
  const animate = direction && !reducedMotion && element.src && element.getClientRects().length && typeof element.animate === 'function';
  const outgoing = animate ? element.cloneNode() : null;
  if (outgoing) {
    outgoing.removeAttribute('id');
    outgoing.alt = '';
    outgoing.setAttribute('aria-hidden', 'true');
    outgoing.classList.add('slide-outgoing');
    element.after(outgoing);
  }
  element.src = assetUrl(image.src);
  element.style.objectPosition = image.position;
  element.alt = `Ảnh cưới ${index + 1}`;
  if (!outgoing) return;

  // The next image enters from the right; the previous image enters from the left.
  const options = { duration: 700, easing: 'cubic-bezier(.22,.61,.36,1)' };
  const incomingAnimation = element.animate([
    { transform: `translateX(${direction * 100}%)` },
    { transform: 'translateX(0)' },
  ], options);
  const outgoingAnimation = outgoing.animate([
    { transform: 'translateX(0)' },
    { transform: `translateX(${-direction * 100}%)` },
  ], options);
  const transition = { animations: [incomingAnimation, outgoingAnimation], outgoing };
  photoTransitions.set(element, transition);
  Promise.allSettled(transition.animations.map(animation => animation.finished)).then(() => {
    outgoing.remove();
    if (photoTransitions.get(element) === transition) photoTransitions.delete(element);
  });
}

// Ảnh trước và sau hiện mờ hai bên trên màn hình rộng.
function updatePeeks() {
  for (const [id, step] of [['#peek-prev', -1], ['#peek-next', 1]]) {
    $(id).src = assetUrl(wedding.album[(activePhoto + step + wedding.album.length) % wedding.album.length].src);
  }
}
updatePeeks();

async function showPhoto(index, direction = Math.sign(index - activePhoto)) {
  const previousIndex = activePhoto;
  activePhoto = (index + wedding.album.length) % wedding.album.length;
  const targetIndex = activePhoto;
  const request = ++photoRequest;
  const image = wedding.album[targetIndex];
  const preload = new Image();
  preload.src = assetUrl(image.src);
  try { await preload.decode(); }
  catch {
    if (request === photoRequest) {
      activePhoto = previousIndex;
      toast('Chưa tải được ảnh. Bạn thử chuyển lại nhé.');
    }
    return;
  }
  if (request !== photoRequest) return;
  transitionPhoto($('#album-image'), image, targetIndex, previousIndex === targetIndex ? 0 : direction);
  transitionPhoto($('#lightbox-image'), image, targetIndex, $('#lightbox').open && previousIndex !== targetIndex ? direction : 0);
  for (const selector of ['#album-count', '#lightbox-count']) $(selector).textContent = `${activePhoto + 1} / ${wedding.album.length}`;
  $$('.thumbnail').forEach((button, index) => {
    button.classList.toggle('active', index === activePhoto);
    button.setAttribute('aria-pressed', String(index === activePhoto));
  });
  updatePeeks();
  const selected = $(`.thumbnail[data-photo="${activePhoto}"]`);
  const strip = $('.album-thumbnails');
  strip.scrollTo({ left: selected.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + selected.clientWidth / 2, behavior: reducedMotion ? 'instant' : 'smooth' });
}
$$('[data-album-direction]').forEach(button => button.addEventListener('click', () => showPhoto(activePhoto + Number(button.dataset.albumDirection))));
$$('[data-photo]').forEach(button => button.addEventListener('click', () => showPhoto(Number(button.dataset.photo))));
$('#open-lightbox').addEventListener('click', () => { showPhoto(activePhoto); $('#lightbox').showModal(); });
let swipeStart;
$('.album-viewer').addEventListener('touchstart', event => { swipeStart = event.changedTouches[0].clientX; }, { passive: true });
$('.album-viewer').addEventListener('touchend', event => {
  const delta = event.changedTouches[0].clientX - swipeStart;
  if (Math.abs(delta) > 50) showPhoto(activePhoto + (delta > 0 ? -1 : 1));
}, { passive: true });
document.addEventListener('keydown', event => {
  if (!$('#lightbox').open) return;
  if (event.key === 'ArrowLeft') showPhoto(activePhoto - 1);
  if (event.key === 'ArrowRight') showPhoto(activePhoto + 1);
});
$$('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
$$('dialog').forEach(dialog => dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
}));

// Lưu RSVP và lời chúc trên máy khách; RSVP còn được gửi về Google Sheet nếu có rsvpEndpoint.
const storage = {
  read(key, fallback) { try { return JSON.parse(localStorage.getItem(`longan-hongmay-ruby:${key}`)) ?? fallback; } catch { return fallback; } },
  write(key, value) {
    try { localStorage.setItem(`longan-hongmay-ruby:${key}`, JSON.stringify(value)); return true; }
    catch { toast('Trình duyệt chưa cho phép lưu dữ liệu. Bạn kiểm tra chế độ riêng tư hoặc dung lượng nhé.'); return false; }
  },
};
let attending = 'yes';
const storedRsvp = storage.read('rsvp', null);
if (storedRsvp && typeof storedRsvp.name === 'string') {
  $('#rsvp-status').textContent = `${storedRsvp.name}: ${storedRsvp.attending === 'yes' ? 'Đã xác nhận tham dự' : 'Đã gửi lời hẹn dịp khác'}.`;
}
$$('[data-attending]').forEach(button => button.addEventListener('click', () => {
  attending = button.dataset.attending;
  $('#rsvp-dialog-title').textContent = attending === 'yes' ? 'Hẹn gặp bạn' : 'Cảm ơn bạn';
  $('#rsvp-dialog-description').textContent = attending === 'yes' ? 'Chúng mình rất vui khi có bạn cùng chung vui!' : 'Cảm ơn bạn đã gửi lời nhắn tới chúng mình.';
  $('#rsvp-guests-field').hidden = attending !== 'yes';
  $('#rsvp-name').value = storage.read('rsvp', null)?.name || guestName;
  $('#rsvp-dialog').showModal();
}));
$('#rsvp-form').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('#rsvp-name').value.trim();
  if (!name) { $('#rsvp-name').setCustomValidity('Bạn nhập tên trước nhé.'); $('#rsvp-name').reportValidity(); return; }
  const response = { name, attending, guests: attending === 'yes' ? Number($('#rsvp-guests').value) : 0, note: $('#rsvp-note').value.trim(), createdAt: new Date().toISOString() };
  if (!storage.write('rsvp', response)) return;
  $('#rsvp-status').textContent = `${name}: ${attending === 'yes' ? 'Đã xác nhận tham dự' : 'Đã gửi lời hẹn dịp khác'}.`;
  $('#rsvp-dialog').close();
  if (response.note) wishes.add(name, response.note);
  if (!rsvpEndpoint) { toast('Bản dùng thử: xác nhận mới chỉ lưu trên thiết bị này, chưa gửi tới cô dâu chú rể.'); return; }
  // Gửi về Google Sheet qua Apps Script. text/plain để trình duyệt không chặn CORS.
  fetch(rsvpEndpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(response) })
    .then(() => toast('Đã gửi xác nhận tới cô dâu chú rể. Cảm ơn bạn!'))
    .catch(() => toast('Chưa gửi được, bạn kiểm tra mạng rồi gửi lại giúp mình nhé.'));
});
$('#rsvp-name').addEventListener('input', event => event.target.setCustomValidity(''));

$('#open-gift').addEventListener('click', () => $('#gift-dialog').showModal());
$$('[data-copy-gift]').forEach(button => button.addEventListener('click', async () => {
  const gift = wedding.gifts[Number(button.dataset.copyGift)];
  try { await navigator.clipboard.writeText(gift.account); toast(`Đã sao chép số tài khoản của ${gift.name}.`); }
  catch { toast(`Số tài khoản của ${gift.name}: ${gift.account}`); }
}));

// Lời chúc nổi ở góc dưới trái: đọc cột "Lời nhắn" của Sheet qua Apps Script; lời nhắn trong form tham dự cũng nổi lên ngay.
const wishes = initWishes({ endpoint: rsvpEndpoint });

// Màn mở đầu; nút "Mở thiệp" kéo rèm và bật nhạc.
initIntro({ wedding, guest: guestName, art, esc: e, onOpen: startMusic });
