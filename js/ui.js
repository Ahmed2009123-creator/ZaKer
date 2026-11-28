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

  let busyEl = null, busyN = 0;

  // لو التحميل اتأخر، نطمّن المستخدم
  setTimeout(() => {
    const n = document.querySelector('#splash .splash-note');
    if(n) n.textContent = 'التحميل بياخد وقت أطول من المعتاد… اتأكد من النت أو اعمل Refresh';
  }, 12000);

  return {
    confirm({ title = 'تأكيد', message = '', okText = 'تمام', cancelText = 'إلغاء', danger = false, icon = '❓' } = {}){
      return dialog({ icon, title, message, dismissValue: false, buttons: [
        { text: cancelText, cls: 'ghost-btn', value: false },
        { text: okText, cls: danger ? 'danger-btn' : 'primary-btn', value: true },
      ]});
    },
    alert({ title = 'تنبيه', message = '', okText = 'تمام', icon = '⚠️' } = {}){
      return dialog({ icon, title, message, dismissValue: true, buttons: [{ text: okText, cls: 'primary-btn', value: true }] });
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
