// Màn mở đầu: hai cánh rèm viền ren khép lại, bấm "Mở thiệp" thì rèm kéo sang hai bên.
// Thêm ?intro=0 vào link để bỏ qua.
export function initIntro({ wedding, guest, art, esc, onOpen }) {
  if (new URLSearchParams(location.search).get('intro') === '0') return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.querySelector('#app');
  const intro = document.createElement('section');
  intro.className = 'doors';
  intro.setAttribute('aria-label', 'Thiệp mời');
  intro.innerHTML = `
    <i class="door" aria-hidden="true">${art('corner', 'corner corner-tl')}${art('corner', 'corner corner-bl')}</i>
    <i class="door" aria-hidden="true">${art('corner', 'corner corner-tl')}${art('corner', 'corner corner-bl')}</i>
    <div class="invite-plate"><div>
      <p class="mono">${guest ? `Thân gửi ${esc(guest)}` : 'Thư mời tiệc cưới'}</p>
      <h2><span>${esc(wedding.groom)}</span><span>&amp; ${esc(wedding.bride)}</span></h2>
      <p class="mono">${wedding.date.split('-').reverse().join('.')}</p>
      <button class="primary-button" type="button">Mở thiệp</button>
    </div></div>`;
  document.body.prepend(intro);
  document.documentElement.classList.add('intro-open');
  page.inert = true;
  scrollTo(0, 0);
  const button = intro.querySelector('button');
  button.addEventListener('click', () => {
    button.disabled = true;
    onOpen?.();
    page.inert = false;
    intro.classList.add('is-leaving');
    setTimeout(() => {
      intro.remove();
      document.documentElement.classList.remove('intro-open');
    }, reduced ? 0 : 1500);
  }, { once: true });
}
