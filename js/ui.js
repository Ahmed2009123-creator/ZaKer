/* ===== ui.js — لوحات التأكيد والتحذير + شاشة التحميل (بديل alert / confirm بتاعة المتصفح) ===== */
const UI = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function open(html){
    const ov = document.createElement('div');
    ov.className = 'ui-overlay';
    ov.innerHTML = `<div class="ui-dialog" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(ov);
    return ov;
  }

  function dialog({ icon, title, message, buttons, dismissValue }){
    return new Promise(res => {
      const ov = open(
        (icon ? `<div class="ui-icon">${icon}</div>` : '') +
        `<h3 class="ui-title">${esc(title)}</h3><p class="ui-msg">${esc(message)}</p><div class="ui-actions"></div>`);
      const box = ov.querySelector('.ui-actions');
      const onKey = e => { if(e.key === 'Escape' && dismissValue !== undefined){ e.stopPropagation(); close(dismissValue); } };
      function close(v){ document.removeEventListener('keydown', onKey, true); ov.remove(); res(v); }
      buttons.forEach(b => {
        const el = document.createElement('button');
        el.type = 'button'; el.className = b.cls; el.textContent = b.text;
        el.addEventListener('click', () => close(b.value));
        box.appendChild(el);
      });
      document.addEventListener('keydown', onKey, true);
      if(dismissValue !== undefined) ov.addEventListener('mousedown', e => { if(e.target === ov) close(dismissValue); });
      (box.querySelector('.primary-btn, .danger-btn') || box.firstChild).focus();
    });
  }

  /* زرار العين: بيظهر الباسورد ويخفيه */
  const EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const EYE_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a19.8 19.8 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.9 10.9 0 0 1 12 5c7 0 11 7 11 7a19.7 19.7 0 0 1-3.17 4.19"/><path d="M1 1l22 22"/><path d="M14.12 14.12A3 3 0 1 1 9.88 9.88"/></svg>';
  function addEye(input){
    if(!input || input.dataset.eye) return;
    input.dataset.eye = '1';
    const wrap = document.createElement('span');
    wrap.className = 'pw-wrap';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pw-eye'; b.innerHTML = EYE;
    b.setAttribute('aria-label', 'إظهار الباسورد'); b.title = 'إظهار الباسورد';
    b.addEventListener('click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      b.innerHTML = show ? EYE_OFF : EYE;
      const label = show ? 'إخفاء الباسورد' : 'إظهار الباسورد';
      b.setAttribute('aria-label', label); b.title = label;
      input.focus();
    });
    wrap.appendChild(b);
  }
  const eyeAll = () => document.querySelectorAll('input[type="password"]').forEach(addEye);
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', eyeAll); else eyeAll();

  let busyEl = null, busyN = 0;

  // لو التحميل اتأخر، نطمّن المستخدم
  setTimeout(() => {
    const n = document.querySelector('#splash .splash-note');
    if(n) n.textContent = 'التحميل بياخد وقت أطول من المعتاد… اتأكد من النت أو اعمل Refresh';
  }, 12000);

  return {
    eye: addEye,
    confirm({ title = 'تأكيد', message = '', okText = 'تمام', cancelText = 'إلغاء', danger = false, icon = '❓' } = {}){
      return dialog({ icon, title, message, dismissValue: false, buttons: [
        { text: cancelText, cls: 'ghost-btn', value: false },
        { text: okText, cls: danger ? 'danger-btn' : 'primary-btn', value: true },
      ]});
    },
    alert({ title = 'تنبيه', message = '', okText = 'تمام', icon = '⚠️' } = {}){
      return dialog({ icon, title, message, dismissValue: true, buttons: [{ text: okText, cls: 'primary-btn', value: true }] });
    },
    /* لوحة فيها عدّاد تنازلي، وزرار "إرسال مرة أخرى" بيتفتح لما العدّاد يخلص */
    resend({ title, icon = '', message = '', seconds = 60, resendText = 'إرسال مرة أخرى', closeText = 'تمام', onResend }){
      return new Promise(res => {
        const ov = open(
          (icon ? `<div class="ui-icon">${icon}</div>` : '') +
          `<h3 class="ui-title">${esc(title)}</h3><p class="ui-msg">${esc(message)}</p>` +
          `<div class="ui-timer"><div class="ui-timer-num"></div><div class="ui-timer-note"></div></div><div class="ui-err"></div>` +
          `<div class="ui-actions"><button type="button" class="ghost-btn" data-resend disabled>${esc(resendText)}</button>` +
          `<button type="button" class="primary-btn" data-close>${esc(closeText)}</button></div>`);
        const num = ov.querySelector('.ui-timer-num'), note = ov.querySelector('.ui-timer-note'), err = ov.querySelector('.ui-err');
        const rb = ov.querySelector('[data-resend]'), cb = ov.querySelector('[data-close]');
        let left = seconds, t = null;
        const paint = () => {
          num.textContent = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
          rb.disabled = left > 0;
          note.textContent = left > 0 ? 'تقدر تبعت الرسالة تاني بعد ما الوقت يخلص' : 'لو الرسالة مجتش (بص في Spam)، ابعتها تاني';
        };
        const start = () => {
          clearInterval(t); left = seconds; paint();
          t = setInterval(() => { left--; paint(); if(left <= 0) clearInterval(t); }, 1000);
        };
        rb.addEventListener('click', async () => {
          rb.disabled = true; err.textContent = '';
          try{ await onResend(); UI.toast({ icon: '📧', message: 'اتبعتت الرسالة تاني' }); start(); }
          catch(e){ err.textContent = (e && e.message) || String(e); left = 0; paint(); }
        });
        cb.addEventListener('click', () => { clearInterval(t); ov.remove(); res(); });
        start();
      });
    },
    /* لوحة بحقول متعددة (باسورد قديم/جديد مثلاً) مع إلغاء وتحقق */
    fields({ title, icon = '', message = '', fields = [], okText = 'تأكيد', cancelText = 'إلغاء', danger = false, validate, submit }){
      return new Promise(res => {
        const ov = open(
          (icon ? `<div class="ui-icon">${icon}</div>` : '') +
          `<h3 class="ui-title">${esc(title)}</h3><p class="ui-msg">${esc(message)}</p>` +
          `<div class="ui-fields">${fields.map(f =>
            `<label class="ui-field">${esc(f.label)}<input data-f="${esc(f.id)}" type="${esc(f.type || 'text')}" autocomplete="${esc(f.autocomplete || 'off')}"${f.maxLength ? ` maxlength="${f.maxLength}"` : ''}></label>`).join('')}</div>` +
          `<div class="ui-err"></div><div class="ui-actions"><button type="button" class="ghost-btn" data-cancel>${esc(cancelText)}</button>` +
          `<button type="button" class="${danger ? 'danger-btn' : 'primary-btn'}" data-ok>${esc(okText)}</button></div>`);
        const inputs = [...ov.querySelectorAll('input[data-f]')];
        inputs.forEach(i => { if(i.type === 'password') addEye(i); });
        const err = ov.querySelector('.ui-err'), ok = ov.querySelector('[data-ok]'), cancel = ov.querySelector('[data-cancel]');
        const onKey = e => { if(e.key === 'Escape' && !ok.disabled){ e.stopPropagation(); close(null); } };
        function close(v){ document.removeEventListener('keydown', onKey, true); ov.remove(); res(v); }
        const run = async () => {
          const vals = {};
          inputs.forEach(i => { vals[i.dataset.f] = i.value; });
          const e = validate ? validate(vals) : '';
          if(e){ err.textContent = e; return; }
          ok.disabled = cancel.disabled = true; err.textContent = '';
          try{ if(submit) await submit(vals); close(vals); }
          catch(x){ ok.disabled = cancel.disabled = false; err.textContent = (x && x.message) || String(x); }
        };
        ok.addEventListener('click', run);
        cancel.addEventListener('click', () => close(null));
        inputs.forEach((i, idx) => i.addEventListener('keydown', e => {
          if(e.key === 'Enter'){ e.preventDefault(); if(idx === inputs.length - 1) run(); else inputs[idx + 1].focus(); }
        }));
        inputs.forEach(i => i.addEventListener('input', () => { err.textContent = ''; }));
        document.addEventListener('keydown', onKey, true);
        setTimeout(() => inputs[0] && inputs[0].focus(), 50);
      });
    },
    /* لوحة إدخال إجبارية (من غير إلغاء) مع قواعد وتحقق قبل القبول */
    form({ title, icon = '', message = '', rules = [], initial = '', placeholder = '', okText = 'حفظ', validate, submit, maxLength = 12 }){
      return new Promise(res => {
        const ov = open(
          (icon ? `<div class="ui-icon">${icon}</div>` : '') +
          `<h3 class="ui-title">${esc(title)}</h3><p class="ui-msg">${esc(message)}</p>` +
          (rules.length ? `<ul class="ui-rules">${rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : '') +
          `<input class="ui-input" type="text" autocomplete="off" maxlength="${maxLength}" placeholder="${esc(placeholder)}" value="${esc(initial)}">` +
          `<div class="ui-err"></div><div class="ui-actions"><button type="button" class="primary-btn">${esc(okText)}</button></div>`);
        const input = ov.querySelector('.ui-input'), err = ov.querySelector('.ui-err'), btn = ov.querySelector('.primary-btn');
        const run = async () => {
          const v = input.value.trim();
          const e = validate ? validate(v) : '';
          if(e){ err.textContent = e; return; }
          btn.disabled = true; err.textContent = '';
          try{ if(submit) await submit(v); ov.remove(); res(v); }
          catch(x){ btn.disabled = false; err.textContent = (x && x.message) || String(x); }
        };
        btn.addEventListener('click', run);
        input.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); run(); } });
        input.addEventListener('input', () => { err.textContent = ''; });
        setTimeout(() => input.focus(), 50);
      });
    },
    /* اختيار إجباري من قايمة (من غير إلغاء) */
    choose({ title, message = '', options }){
      return new Promise(res => {
        const ov = open(`<h3 class="ui-title">${esc(title)}</h3><p class="ui-msg">${esc(message)}</p><div class="ui-options"></div>`);
        const box = ov.querySelector('.ui-options');
        options.forEach(o => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'ui-option'; b.textContent = o.label;
          b.addEventListener('click', () => { ov.remove(); res(o.id); });
          box.appendChild(b);
        });
      });
    },
    /* شاشة تحميل فوق الصفحة طول ما العملية شغالة، عشان مفيش حاجة تتلخبط */
    async busy(message, fn){
      busyN++;
      if(!busyEl){
        busyEl = document.createElement('div');
        busyEl.className = 'ui-busy';
        busyEl.innerHTML = '<div class="spinner"></div><div class="ui-busy-msg"></div>';
        document.body.appendChild(busyEl);
      }
      busyEl.querySelector('.ui-busy-msg').textContent = message || 'استنى لحظة…';
      try{ return await fn(); }
      finally{ if(--busyN === 0){ busyEl.remove(); busyEl = null; } }
    },
    /* إشعار صغير بيطلع من تحت الشاشة */
    toast({ message = '', icon = 'ℹ️', duration = 4000 } = {}){
      let st = document.getElementById('uiToasts');
      if(!st){ st = document.createElement('div'); st.id = 'uiToasts'; st.className = 'ui-toasts'; document.body.appendChild(st); }
      const el = document.createElement('div');
      el.className = 'ui-toast';
      el.innerHTML = `<span>${icon}</span><div>${esc(message)}</div>`;
      st.appendChild(el);
      requestAnimationFrame(() => el.classList.add('show'));
      setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 350); }, duration);
    },
    hideSplash(){
      const s = document.getElementById('splash');
      if(!s) return;
      s.classList.add('hide');
      setTimeout(() => s.remove(), 400);
    },
  };
})();
