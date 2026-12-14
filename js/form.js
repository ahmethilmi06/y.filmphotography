'use strict';

const FORM_EMAIL = 'ahmethilmi560@gmail.com';

const SHOOT_LABELS = {
  dugun: 'Düğün Fotoğrafçılığı',
  nisan: 'Nişan Çekimi',
  'dis-cekim': 'Dış Çekim',
  diger: 'Diğer'
};

function submitAppointment(data) {
  const shoot = SHOOT_LABELS[data.shootType] || data.shootType;
  const body = [
    `Ad Soyad: ${data.name}`,
    `E-posta: ${data.email}`,
    `Telefon: ${data.phone}`,
    `Çekim türü: ${shoot}`,
    `Tarih: ${data.eventDate}`,
    `Mekân: ${data.venue || '—'}`,
    '',
    data.message || '—'
  ].join('\n');
  const href = `mailto:${FORM_EMAIL}?subject=${encodeURIComponent(`Randevu talebi — ${data.name}`)}&body=${encodeURIComponent(body)}`;
  window.location.href = href;
  return Promise.resolve({ delivered: true });
}

function digitsOnly(value) {
  return value.replace(/\D/g, '');
}

function isValidPhone(value) {
  const digits = digitsOnly(value);
  return /^05\d{9}$/.test(digits) || /^5\d{9}$/.test(digits) || /^905\d{9}$/.test(digits);
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

function todayIso() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('appointment-form');
  if (!form) return;

  const ready = document.getElementById('form-ready');
  const banner = document.getElementById('form-banner');
  const submitBtn = document.getElementById('form-submit');
  const editBtn = document.getElementById('form-edit');
  const readyTitle = document.getElementById('form-ready-title');
  const readyText = document.getElementById('form-ready-text');
  const readyKicker = document.getElementById('form-ready-kicker');
  const message = document.getElementById('message');
  const messageCount = document.getElementById('message-count');
  const dateInput = document.getElementById('event-date');
  let attempted = false;

  if (dateInput) dateInput.min = todayIso();

  function setError(input, text) {
    const field = input.closest('.field');
    const error = field ? field.querySelector('.field-error') : null;
    if (!field || !error) return;
    if (text) {
      field.classList.add('is-invalid');
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
      error.textContent = text;
    } else {
      field.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      error.textContent = '';
    }
  }

  function validate() {
    const data = {
      name: form.name.value.trim().replace(/\s+/g, ' '),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      shootType: form.shootType.value,
      eventDate: form.eventDate.value,
      venue: form.venue.value.trim().replace(/\s+/g, ' '),
      message: form.message.value.trim()
    };
    let first = null;

    function fail(input, text) {
      setError(input, text);
      if (!first) first = input;
    }

    if (data.name.length < 2 || !/\p{L}/u.test(data.name)) {
      fail(form.name, 'Lütfen adınızı ve soyadınızı yazın.');
    } else {
      setError(form.name, '');
    }

    if (!isValidEmail(data.email)) {
      fail(form.email, 'Geçerli bir e-posta adresi yazın.');
    } else {
      setError(form.email, '');
    }

    if (!isValidPhone(data.phone)) {
      fail(form.phone, 'Geçerli bir telefon numarası yazın. Örnek: 0536 329 63 25');
    } else {
      setError(form.phone, '');
    }

    if (!data.shootType) {
      fail(form.shootType, 'Çekim türünü seçin.');
    } else {
      setError(form.shootType, '');
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.eventDate)) {
      fail(form.eventDate, 'Tarih seçin.');
    } else if (data.eventDate < todayIso()) {
      fail(form.eventDate, 'Geçmiş bir tarih seçilemez.');
    } else {
      setError(form.eventDate, '');
    }

    if (data.venue && data.venue.length < 2) {
      fail(form.venue, 'Mekân adını biraz daha açık yazın.');
    } else {
      setError(form.venue, '');
    }

    if (data.message.length > 1000) {
      fail(form.message, 'Mesaj 1000 karakteri aşmasın.');
    } else {
      setError(form.message, '');
    }

    return { ok: !first, data, first };
  }

  function updateCount() {
    if (!message || !messageCount) return;
    messageCount.textContent = `${message.value.length} / 1000`;
  }

  function showReady(result, data) {
    form.hidden = true;
    ready.hidden = false;
    if (result.delivered) {
      readyKicker.textContent = 'Hazır';
      readyTitle.textContent = 'E-posta taslağı açıldı.';
      readyText.textContent = `${data.name}, e-posta taslağı ${FORM_EMAIL} adresine hazırlandı. Uygulamadaki Gönder düğmesine basınca talep iletilir.`;
    } else {
      readyKicker.textContent = 'İletilemedi';
      readyTitle.textContent = 'Talep şu an gönderilemedi.';
      readyText.textContent = 'Bağlantı kurulamadı. Bilgileriniz iletilmedi. Telefonla ulaşabilirsiniz.';
    }
    ready.scrollIntoView({ block: 'nearest' });
  }

  message.addEventListener('input', updateCount);
  updateCount();

  form.addEventListener('input', (event) => {
    if (!attempted) return;
    const target = event.target;
    if (target.matches('input, select, textarea')) validate();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    attempted = true;
    const result = validate();
    if (!result.ok) {
      banner.hidden = false;
      banner.textContent = 'Lütfen işaretli alanları kontrol edin.';
      result.first.focus();
      return;
    }

    banner.hidden = true;
    if (form.company.value.trim()) {
      showReady({ delivered: true }, result.data);
      return;
    }

    submitBtn.disabled = true;
    submitAppointment(result.data).then((response) => {
      showReady(response, result.data);
    }).finally(() => {
      submitBtn.disabled = false;
    });
  });

  editBtn.addEventListener('click', () => {
    ready.hidden = true;
    form.hidden = false;
    form.name.focus();
  });
});
