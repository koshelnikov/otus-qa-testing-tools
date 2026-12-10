(() => {
  const slides = [...document.querySelectorAll<HTMLElement>('.slide')];
  const picker = document.querySelector<HTMLSelectElement>('#slide-picker')!;
  const previous = document.querySelector<HTMLButtonElement>('#previous')!;
  const next = document.querySelector<HTMLButtonElement>('#next')!;
  const overview = document.querySelector<HTMLButtonElement>('#overview')!;
  const fullscreen = document.querySelector<HTMLButtonElement>('#fullscreen')!;
  const status = document.querySelector<HTMLOutputElement>('#status')!;
  const progress = document.querySelector<HTMLElement>('#progress')!;
  let current = 0;
  let reading = window.matchMedia('(max-width: 700px)').matches;

  for (const [index, slide] of slides.entries()) {
    const option = new Option(`${String(index + 1).padStart(2, '0')}  ${slide.dataset.title}`, String(index));
    picker.add(option);
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'слайд');
    slide.setAttribute('aria-label', `${index + 1} из ${slides.length}: ${slide.dataset.title}`);
  }

  const fit = () => {
    const scale = Math.min((window.innerWidth - 32) / 1280, (window.innerHeight - 92) / 720);
    document.documentElement.style.setProperty('--scale', String(Math.max(scale, 0.1)));
  };

  const show = (index: number, updateHash = true, scroll = false) => {
    current = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === current);
      slide.setAttribute('aria-hidden', String(!reading && i !== current));
      slide.inert = !reading && i !== current;
    });
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    picker.value = String(current);
    status.value = `${current + 1} / ${slides.length}`;
    progress.style.width = `${((current + 1) / slides.length) * 100}%`;
    document.title = `${slides[current].dataset.title} — UI Testing Lab`;
    if (updateHash) history.replaceState(null, '', `#${slides[current].id}`);
    if (scroll && reading) slides[current].scrollIntoView({ block: 'start' });
  };

  const fromHash = () => {
    const index = slides.findIndex(slide => `#${slide.id}` === location.hash);
    show(index < 0 ? 0 : index, false, reading);
  };

  const setReading = (value: boolean) => {
    reading = value;
    document.body.classList.toggle('reading', reading);
    overview.setAttribute('aria-pressed', String(reading));
    overview.textContent = reading ? 'По одному' : 'Все слайды';
    show(current, false, reading);
    fit();
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      status.value = 'Полный экран недоступен. Используйте F11 в браузере.';
    }
  };

  previous.addEventListener('click', () => show(current - 1, true, true));
  next.addEventListener('click', () => show(current + 1, true, true));
  picker.addEventListener('change', () => show(Number(picker.value), true, true));
  overview.addEventListener('click', () => setReading(!reading));
  fullscreen.addEventListener('click', toggleFullscreen);
  document.querySelector('#print')!.addEventListener('click', () => window.print());
  document.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement ? 'Выйти из экрана' : 'Полный экран';
    fit();
  });
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('resize', fit);
  document.addEventListener('keydown', event => {
    const target = event.target as HTMLElement;
    if (target.closest('a, button, select, input, textarea, [contenteditable="true"]')
      || event.ctrlKey || event.metaKey || event.altKey) return;
    const forward = ['ArrowRight', 'PageDown', ' '];
    const backward = ['ArrowLeft', 'PageUp'];
    if (forward.includes(event.key)) { event.preventDefault(); show(current + 1, true, true); }
    if (backward.includes(event.key)) { event.preventDefault(); show(current - 1, true, true); }
    if (event.key === 'Home') { event.preventDefault(); show(0, true, true); }
    if (event.key === 'End') { event.preventDefault(); show(slides.length - 1, true, true); }
    if (event.key.toLowerCase() === 'f') { event.preventDefault(); void toggleFullscreen(); }
    if (event.key.toLowerCase() === 'o') { event.preventDefault(); setReading(!reading); }
  });
  window.addEventListener('beforeprint', () => slides.forEach(slide => {
    slide.inert = false;
    slide.setAttribute('aria-hidden', 'false');
  }));
  window.addEventListener('afterprint', () => show(current, false));

  document.body.classList.add('enhanced');
  setReading(reading);
  fromHash();
  fit();
})();
