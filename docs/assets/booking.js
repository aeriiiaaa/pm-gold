/* Окно записи. Открывается по любой ссылке на #booking на любой странице сайта. */
(function () {
  // ---------- НАСТРОЙКИ ----------
  var CONFIG = {
    // Если нужен приём заявок без WhatsApp (на почту, в таблицу, в Telegram через сервис форм),
    // вставьте сюда адрес сервиса (например, https://formspree.io/f/xxxxxxx). Пусто = заявка уходит в WhatsApp.
    endpoint: '',
    whatsapp: '79263559829',
    phoneText: '+7(926)355-98-29'
  };
  var SERVICES = [
    'Межресничка',
    'Пудровое наполнение бровей/губ',
    'Стрелка',
    'Удаление лазером',
    'Обучение перманенту',
    'Пока не знаю, нужна консультация'
  ];

  var root, panel, form, lastFocus, built = false;

  function el(html) {
    var t = document.createElement('div');
    t.innerHTML = html.trim();
    return t.firstChild;
  }

  function build() {
    if (built) return;
    built = true;
    var options = '<option value="">Выберите направление</option>' + SERVICES.map(function (s) {
      return '<option value="' + s + '">' + s + '</option>';
    }).join('');

    root = el(
      '<div class="bk" id="booking" role="dialog" aria-modal="true" aria-labelledby="bk-title" aria-hidden="true">' +
        '<div class="bk__panel" tabindex="-1">' +
          '<button type="button" class="bk__close" aria-label="Закрыть"></button>' +
          '<form class="bk__form" novalidate>' +
            '<p class="bk__label">Запись в студию</p>' +
            '<h2 class="bk__title" id="bk-title"><span>Запишитесь</span> на&nbsp;процедуру</h2>' +
            '<p class="bk__lead">Оставьте контакты, и мы свяжемся с вами, чтобы подобрать удобное время.</p>' +

            '<label class="bk__field" data-f="name"><span class="bk__lab">Имя</span>' +
              '<input class="bk__in" name="name" type="text" autocomplete="given-name" placeholder="Как к вам обращаться">' +
              '<span class="bk__msg"></span></label>' +

            '<label class="bk__field" data-f="phone"><span class="bk__lab">Телефон</span>' +
              '<input class="bk__in" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__">' +
              '<span class="bk__msg"></span></label>' +

            '<label class="bk__field" data-f="service"><span class="bk__lab">Направление</span>' +
              '<select class="bk__in bk__in--select" name="service">' + options + '</select>' +
              '<span class="bk__msg"></span></label>' +

            '<label class="bk__field" data-f="comment"><span class="bk__lab">Пожелания (необязательно)</span>' +
              '<textarea class="bk__in bk__in--area" name="comment" rows="2" placeholder="Удобные дни и время, вопросы"></textarea>' +
              '<span class="bk__msg"></span></label>' +

            '<div class="bk__hp" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>' +

            '<label class="bk__consent" data-f="consent">' +
              '<input type="checkbox" name="consent">' +
              '<span>Я даю согласие на обработку персональных данных. <a href="#" target="_blank" rel="noopener">Подробнее</a></span>' +
            '</label>' +

            '<button class="bk__submit" type="submit">Отправить заявку</button>' +
            '<p class="bk__err" role="alert" hidden></p>' +
            '<p class="bk__note">Или позвоните: <a href="tel:+79263559829">' + CONFIG.phoneText + '</a></p>' +
          '</form>' +

          '<div class="bk__done" aria-live="polite">' +
            '<p class="bk__label">Заявка принята</p>' +
            '<h2 class="bk__title"><span>Спасибо!</span></h2>' +
            '<p class="bk__done-text"></p>' +
            '<button type="button" class="bk__submit bk__done-close">Закрыть</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
    document.body.appendChild(root);
    panel = root.querySelector('.bk__panel');
    form = root.querySelector('form');

    root.addEventListener('mousedown', function (e) { if (e.target === root) close(); });
    root.querySelector('.bk__close').addEventListener('click', close);
    root.querySelector('.bk__done-close').addEventListener('click', close);
    form.addEventListener('submit', onSubmit);
    form.elements.phone.addEventListener('input', onPhone);
    form.addEventListener('input', function (e) {
      var f = e.target.closest('[data-f]');
      if (f) clearError(f);
    });
    form.addEventListener('change', function (e) {
      var f = e.target.closest('[data-f]');
      if (f) clearError(f);
    });
    root.addEventListener('keydown', trap);
  }

  // ---------- телефон ----------
  function digitsOnly(v) { return (v || '').replace(/\D/g, ''); }
  function onPhone(e) {
    var d = digitsOnly(e.target.value);
    if (!d) { e.target.value = ''; return; }
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    var out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 5) out += ') ' + d.slice(4, 7);
    if (d.length >= 8) out += '-' + d.slice(7, 9);
    if (d.length >= 10) out += '-' + d.slice(9, 11);
    e.target.value = out;
  }

  // ---------- проверка ----------
  function setError(f, text) {
    f.classList.add('is-invalid');
    var m = f.querySelector('.bk__msg');
    if (m) m.textContent = text || '';
  }
  function clearError(f) {
    f.classList.remove('is-invalid');
    var m = f.querySelector('.bk__msg');
    if (m) m.textContent = '';
    var er = root.querySelector('.bk__err');
    er.hidden = true;
  }
  function field(n) { return form.querySelector('[data-f="' + n + '"]'); }

  function validate() {
    var ok = true, first = null;
    function bad(name, text, input) {
      setError(field(name), text); ok = false;
      if (!first) first = input;
    }
    var name = form.elements.name.value.trim();
    var phone = digitsOnly(form.elements.phone.value);
    if (name.length < 2) bad('name', 'Укажите имя', form.elements.name);
    if (phone.length < 11) bad('phone', 'Укажите номер полностью', form.elements.phone);
    if (!form.elements.service.value) bad('service', 'Выберите направление', form.elements.service);
    if (!form.elements.consent.checked) bad('consent', '', form.elements.consent);
    if (first) first.focus();
    return ok;
  }

  // ---------- отправка ----------
  function buildText(d) {
    return 'Здравствуйте! Хочу записаться в RM Gold.\n' +
      'Имя: ' + d.name + '\n' +
      'Телефон: ' + d.phone + '\n' +
      'Направление: ' + d.service +
      (d.comment ? '\nПожелания: ' + d.comment : '');
  }
  function waLink(text) {
    return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text);
  }
  function showDone(html) {
    root.querySelector('.bk__done-text').innerHTML = html;
    root.classList.add('is-sent');
    panel.focus();
  }

  function onSubmit(e) {
    e.preventDefault();
    if (form.elements.website.value) return;           // бот
    if (!validate()) return;

    var d = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      service: form.elements.service.value,
      comment: form.elements.comment.value.trim()
    };
    var text = buildText(d);
    var btn = form.querySelector('.bk__submit');
    var err = root.querySelector('.bk__err');
    err.hidden = true;

    if (CONFIG.endpoint) {
      btn.disabled = true;
      fetch(CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ name: d.name, phone: d.phone, service: d.service, comment: d.comment, message: text })
      }).then(function (r) {
        if (!r.ok) throw new Error('bad status');
        form.reset();
        showDone('Мы получили вашу заявку и свяжемся с вами в ближайшее время, чтобы подобрать удобное время.');
      }).catch(function () {
        err.textContent = 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам: ' + CONFIG.phoneText;
        err.hidden = false;
      }).then(function () { btn.disabled = false; });
      return;
    }

    // Без сервиса форм: открываем WhatsApp с готовым сообщением
    var url = waLink(text);
    window.open(url, '_blank', 'noopener');
    form.reset();
    showDone('Мы открыли WhatsApp с готовым сообщением: нажмите «Отправить», и мы свяжемся с вами. ' +
      'Если чат не открылся, <a href="' + url + '" target="_blank" rel="noopener">откройте его здесь</a> ' +
      'или позвоните: <a href="tel:+79263559829">' + CONFIG.phoneText + '</a>.');
  }

  // ---------- открыть / закрыть ----------
  function focusables() {
    return Array.prototype.filter.call(
      root.querySelectorAll('button, input, select, textarea, a[href]'),
      function (n) { return !n.disabled && n.offsetParent !== null && n.tabIndex !== -1; }
    );
  }
  function trap(e) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    var f = focusables();
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function open(service) {
    build();
    lastFocus = document.activeElement;
    root.classList.remove('is-sent');
    Array.prototype.forEach.call(form.querySelectorAll('[data-f]'), clearError);
    if (service) {
      var sel = form.elements.service;
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === service) sel.value = service;
    }
    var sw = window.innerWidth - document.documentElement.clientWidth;     // ширина полосы прокрутки
    document.documentElement.classList.add('bk-lock');
    if (sw > 0) document.body.style.paddingRight = sw + 'px';
    root.setAttribute('aria-hidden', 'false');
    // reflow, чтобы сработала анимация
    void root.offsetWidth;
    root.classList.add('is-open');
    setTimeout(function () { (form.elements.name || panel).focus({ preventScroll: true }); }, 60);
  }

  function close() {
    if (!root || !root.classList.contains('is-open')) return;
    root.classList.remove('is-open');
    root.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('bk-lock');
    document.body.style.paddingRight = '';
    try {
      if (location.hash === '#booking') history.replaceState(null, '', location.pathname + location.search);
    } catch (e) {}
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  // ---------- вход: любые ссылки на #booking ----------
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href$="#booking"]');
    if (!a) return;
    e.preventDefault();
    open(a.getAttribute('data-service') || '');
  });

  // переход по ссылке вида index.html#booking с другой страницы
  function fromHash() { if (location.hash === '#booking') open(''); }
  window.addEventListener('hashchange', fromHash);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fromHash);
  else fromHash();

  window.RMGoldBooking = { open: open, close: close };
})();
