/* Планшет и телефон: три полоски в шапке и меню на весь экран */
(function () {
  var doc = document.documentElement;
  if (document.getElementById('menu') && document.querySelector('.hero')) doc.classList.add('home');

  var here = location.pathname.split('/').pop() || 'index.html';
  var home = here === 'index.html' ? '' : 'index.html';
  var items = [
    ['О мастере', home + '#master'],
    ['Портфолио', 'portfolio.html'],
    ['Услуги', 'services.html'],
    ['Обучение', 'education.html'],
    ['Уход после процедуры', 'care.html']
  ];

  function burger(hidden) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'burger';
    b.setAttribute('aria-label', 'Открыть меню');
    b.setAttribute('aria-controls', 'nav-full');
    b.setAttribute('aria-expanded', 'false');
    if (hidden) b.tabIndex = -1;
    b.innerHTML = '<span></span><span></span><span></span>';
    b.addEventListener('click', open);
    return b;
  }

  // меню на весь экран
  var nav = document.createElement('div');
  nav.className = 'nav-full';
  nav.id = 'nav-full';
  nav.setAttribute('role', 'dialog');
  nav.setAttribute('aria-modal', 'true');
  nav.setAttribute('aria-label', 'Меню');
  nav.innerHTML =
    '<div class="nav-full__top">' +
      '<a class="header__logo" href="' + (home || '#top') + '" aria-label="RM Gold by Elena Tkachenko — на главную"><img src="assets/img/img-01.svg" alt="RM Gold by Elena Tkachenko" width="167" height="91"></a>' +
      '<button type="button" class="nav-full__close" aria-label="Закрыть меню"></button>' +
    '</div>' +
    '<nav class="nav-full__links" aria-label="Основное меню">' +
      items.map(function (it) {
        var cur = it[1] === here ? ' aria-current="page"' : '';
        return '<a href="' + it[1] + '"' + cur + '>' + it[0] + '</a>';
      }).join('') +
    '</nav>' +
    '<div class="nav-full__foot">' +
      '<div class="nav-full__info">' +
        '<a href="tel:+79263559829">+7(926)355-98-29</a>' +
        '<address>Москва, м. Нагорная, Электролитный проезд,&nbsp;5Б</address>' +
        '<a href="https://t.me/pmtkachenko">Telegram: @pmtkachenko</a>' +
      '</div>' +
      '<a class="btn-wide" href="' + home + '#booking">Записаться</a>' +
    '</div>';
  document.body.appendChild(nav);

  var lastBtn = null;
  function open(e) {
    lastBtn = e && e.currentTarget;
    nav.classList.add('is-open');
    doc.classList.add('nav-locked');
    document.querySelectorAll('.burger').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    nav.querySelector('.nav-full__close').focus();
  }
  function close() {
    nav.classList.remove('is-open');
    doc.classList.remove('nav-locked');
    document.querySelectorAll('.burger').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (lastBtn) lastBtn.focus();
  }
  nav.querySelector('.nav-full__close').addEventListener('click', close);
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) close(); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1099 && nav.classList.contains('is-open')) close(); });

  // полоски — после кнопки «Записаться» в каждой шапке
  document.querySelectorAll('header.menu').forEach(function (m) {
    var btn = m.querySelector('.btn');
    if (!btn) return;
    var end = document.createElement('div');
    end.className = 'menu__end';
    btn.parentNode.insertBefore(end, btn);
    end.appendChild(btn);
    end.appendChild(burger(m.getAttribute('aria-hidden') === 'true'));
  });
  var info = document.querySelector('.hero .header__info');
  if (info) info.appendChild(burger(false));
})();

/* Телефон: в первом экране своё видео — только общий план (без крупного плана бровей),
   вперёд и назад по кругу, вертикально обрезанное. На планшете и компьютере — обычное. */
(function () {
  var v = document.querySelector('.hero__video');
  if (!v || !window.matchMedia('(max-width: 599px)').matches) return;
  var s = v.querySelector('source');
  if (s) s.src = 'assets/video/video-01-m.mp4'; else v.src = 'assets/video/video-01-m.mp4';
  v.load();
  var p = v.play(); if (p && p.catch) p.catch(function () {});
})();
