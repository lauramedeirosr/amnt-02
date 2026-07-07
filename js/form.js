/* =====================================================================
   AMENITY — form.js
   Validações para o formulário (quote-form):
   - Data do evento (não permitir inválida/inexistente e não permitir data no passado)
   - Email (opcional/novo campo) com validação básica
   - Feedback visual simples via custom validity
   ===================================================================== */

(function () {
  'use strict';

  const form = document.getElementById('quoteForm');
  if (!form) return;

  const dateInput = form.querySelector('input[name="data"]');
  const emailInput = form.querySelector('input[name="email"]');

  function setFieldValidity(input, message) {
    if (!input) return;
    // CSS nativo do browser + mensagem pelo constraint validation API
    input.setCustomValidity(message || '');
    input.classList.toggle('invalid', !!message);
  }

  function getTodayLocalISO() {
    const now = new Date();
    // ajusta para meia-noite local
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function validateDate() {
    if (!dateInput) return true;

    const v = (dateInput.value || '').trim();
    if (!v) {
      // Se o campo existir mas não for preenchido, deixa o required (se houver) lidar.
      setFieldValidity(dateInput, '');
      return false;
    }

    // Validação simples: não permitir passado
    const today = getTodayLocalISO();
    if (v < today) {
      setFieldValidity(dateInput, 'A data do evento não pode ser no passado.');
      return false;
    }

    setFieldValidity(dateInput, '');
    return true;
  }

  function validateEmail() {
    if (!emailInput) return true;

    const v = (emailInput.value || '').trim();
    if (!v) {
      // email opcional: limpa validação
      setFieldValidity(emailInput, '');
      return true;
    }

    // Validação básica (não é RFC completa, mas cobre a maioria dos casos)
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    if (!ok) {
      setFieldValidity(emailInput, 'Digite um e-mail válido.');
      return false;
    }

    setFieldValidity(emailInput, '');
    return true;
  }

  // mensagens em tempo real
  if (dateInput) {
    dateInput.addEventListener('change', validateDate);
    dateInput.addEventListener('input', validateDate);
  }
  if (emailInput) {
    emailInput.addEventListener('change', validateEmail);
    emailInput.addEventListener('input', validateEmail);
  }

  // validações no submit
  function formatBRDate(value) {
    // value esperado: YYYY-MM-DD (input type=date)
    // retorna: DD/MM/YYYY
    if (!value) return '';
    const [y, m, d] = value.split('-');
    if (!y || !m || !d) return value;
    return `${d}/${m}/${y}`;
  }

  // Se o formulário for convertido em mensagem (WhatsApp), precisamos garantir
  // que a data vá em formato brasileiro.
  // Como não existe backend aqui, a página provavelmente usa JS para montar a URL.
  // Então: antes de submit, salvamos a versão BR no dataset para outro script consumir.
  form.addEventListener('submit', function (e) {
    const dateOk = validateDate();
    const emailOk = validateEmail();

    // constraint validation do browser
    if (!form.checkValidity() || !dateOk || !emailOk) {
      e.preventDefault();
      e.stopPropagation();

      // força foco no primeiro campo inválido
      const firstInvalid = form.querySelector(':invalid, .invalid');
      if (firstInvalid && typeof firstInvalid.focus === 'function') firstInvalid.focus();
      return false;
    }

    if (dateInput) {
      form.dataset.brDate = formatBRDate(dateInput.value);
      // também atualiza um possível input hidden (se existir no futuro)
      const hidden = form.querySelector('input[name="data_br"]');
      if (hidden) hidden.value = form.dataset.brDate;
    }

    return true;
  });
})();

