/* parents.js — قسم متابعة ولي الأمر (بيتحمل بعد App.boot)
   الطالب: يشوف طلبات أولياء الأمور، يوافق/يرفض، يدخل الكود، ويطلب إلغاء المراقبة.
   ولي الأمر: يضيف طالب بكود، ويتابع حالة الطالب وإحصائياته لحظيًا. */
(function(){
  const root = document.getElementById('pvRoot');
  const esc = App.esc;
  const isG = App.isGuardian();

  /* أسماء المواد (نفس ألوان صفحة الإحصائيات) */
  const SUBJECT_INFO = Object.assign(
    Object.fromEntries(Object.entries(CATALOG).map(([id, c]) => [id, { name: c.name, seal: c.seal }])),
    { math_online: { name: 'الرياضيات (أونلاين)', seal: '#7A1F33' }, math_center: { name: 'الرياضيات (سنتر)', seal: '#7A1F33' },
      review: { name: 'مراجعة', seal: '#7FA666' } });
  const subj = id => SUBJECT_INFO[id] || { name: id, seal: '#A9C98C' };

  const PRESSURE_TASKS = 10;       // مادة "مضغوطة" = باقي فيها 10 تاسكات أو أكتر
  const BUSY_RATIO = 1.3, MIN_OCCURRENCES = 3, MIN_BASELINE_SAMPLES = 5; // نفس منطق "بتاخد وقت" في الإحصائيات
  const WEEKDAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  const fmtMin = m => { m = Math.round(m); if(m < 60) return `${m} د`; const h = Math.floor(m / 60), r = m % 60; return r ? `${h}س ${r}د` : `${h}س`; };
  const fmtClock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const fmtDateKey = k => { const d = new Date(k + 'T00:00:00Z'); return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth() + 1}`; };
  const ago = iso => {
    if(!iso) return 'من زمان';
    const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
    if(s < 90) return 'من لحظات';
    const m = Math.round(s / 60); if(m < 60) return `من ${m} دقيقة`;
    const h = Math.round(m / 60); if(h < 24) return `من ${h} ساعة`;
    return `من ${Math.round(h / 24)} يوم`;
  };
  const left = iso => fmtClock(new Date(iso).getTime() - Date.now());
  const rpc = async (name, args) => {
    const { data, error } = await sb.rpc(name, args || {});
    if(error) throw new Error(App.errText(error));
    return data;
  };
  const person = p => `<span class="pv-who"><b>${esc(p.display_name || 'بدون اسم')}</b><small dir="ltr">@${esc(p.username || '')}</small></span>`;

  let timer = null, tick = null, viewId = 0;
  const stop = () => { clearTimeout(timer); clearInterval(tick); viewId++; };
  const mount = () => { const b = document.createElement('div'); root.innerHTML = ''; root.appendChild(b); return b; };

  /* ======================================================================
     الطالب
     ====================================================================== */
  function studentView(){
    document.getElementById('pvTitle').textContent = 'متابعة أولياء الأمور';
    document.getElementById('pvSub').textContent = 'اللي بيتابعوا حسابك، والطلبات الجديدة';
    const vid = ++viewId, box = mount();
    let ov = null, sig = '', drafts = {};

    const html = () => {
      const reqs = ov.requests || [], gds = ov.guardians || [];
      return `
      <section class="card pv-info">
        <b>إيه اللي بيشوفه ولي الأمر؟</b>
        <p>اسمك الظاهر واسم حسابك وصورتك، وهل انت فاتح المنصة ولا بتذاكر دلوقتي (واسم المادة)، ومواد المذاكرة وعدد التاسكات (من غير نص التاسكات)، وإحصائياتك.
        <br>مش بيشوف الإيميل ولا الباسورد، ومش بيقدر يغيّر أي حاجة في حسابك. مفيش حاجة بتتشارك من غير موافقتك ومن غير كود.</p>
      </section>
      <section class="pv-section">
        <h2 class="section-title">طلبات المتابعة${reqs.length ? ` <span class="pv-count">${reqs.length}</span>` : ''}</h2>
        ${reqs.length ? reqs.map(reqCard).join('') : '<div class="pv-empty">مفيش طلبات متابعة دلوقتي.</div>'}
      </section>
      <section class="pv-section">
        <h2 class="section-title">أولياء أمورك</h2>
        ${gds.length ? gds.map(gCard).join('') : '<div class="pv-empty">مفيش حد بيتابع حسابك.</div>'}
      </section>`;
    };

    const reqCard = r => `
      <div class="card pv-card" data-req="${esc(r.id)}">
        <div class="pv-row">${App.avatar(r, '')}${person(r)}
          <span class="pv-timer" title="المدة المتبقية على انتهاء الكود">⏳ <span data-exp="${esc(r.expires_at)}">${left(r.expires_at)}</span></span></div>
        ${r.status === 'pending' ? `
          <p class="pv-text">ولي الأمر ده عايز يتابع حسابك ويشوف مذاكرتك وإحصائياتك.</p>
          <div class="pv-actions">
            <button class="primary-btn" data-accept="${esc(r.id)}" type="button">موافقة</button>
            <button class="danger-btn" data-reject="${esc(r.id)}" type="button">رفض</button>
          </div>` : `
          <p class="pv-text">وافقت. دلوقتي اكتب الكود اللي ظاهر عند ولي الأمر (6 أرقام).${r.attempts ? ` <b>محاولات غلط: ${r.attempts} من 5</b>` : ''}</p>
          <div class="pv-code-row">
            <input class="pv-code-input" data-code-for="${esc(r.id)}" inputmode="numeric" autocomplete="one-time-code" maxlength="6" dir="ltr" placeholder="000000" value="${esc(drafts[r.id] || '')}">
            <button class="primary-btn" data-submit-code="${esc(r.id)}" type="button">تأكيد</button>
          </div>
          <div class="msg" data-msg-for="${esc(r.id)}"></div>`}
      </div>`;

    const gCard = g => {
      const pending = !!g.cancel_requested_at;
      const autoAt = pending ? new Date(new Date(g.cancel_requested_at).getTime() + 7 * 86400000) : null;
      return `
      <div class="card pv-card">
        <div class="pv-row">${App.avatar(g, '')}${person(g)}
          ${pending ? '' : `<button class="ghost-btn pv-end" data-cancel-link="${esc(g.id)}" type="button">إلغاء المراقبة</button>`}</div>
        <div class="pv-meta">بيتابع حسابك ${ago(g.since).replace('من ', 'من ')}</div>
        ${pending ? `<div class="pv-pending">⏳ طلب إلغاء المراقبة مبعوت. لازم ولي الأمر يوافق، ولو ما ردش هيتنفذ تلقائيًا يوم ${autoAt.toLocaleDateString('ar-EG')}.</div>` : ''}
      </div>`;
    };

    function paint(force){
      const s = JSON.stringify(ov);
      if(!force && s === sig) return;
      sig = s;
      box.querySelectorAll('[data-code-for]').forEach(i => { drafts[i.dataset.codeFor] = i.value; });
      box.innerHTML = html();
      box.querySelectorAll('.pv-code-input').forEach(i => i.addEventListener('input', () => { i.value = i.value.replace(/\D/g, ''); }));
    }
    async function refresh(force){
      try{
        const d = await rpc('student_overview');
        if(d.code !== 'OK') throw new Error(d.code);
        ov = d; paint(force);
      }catch(e){ if(!ov) box.innerHTML = `<div class="card"><div class="msg err">${esc(App.errText(e))}</div></div>`; }
    }
    const loop = () => { if(vid !== viewId) return; timer = setTimeout(async () => { if(document.visibilityState === 'visible') await refresh(); loop(); }, 6000); };
    tick = setInterval(() => {
      let expired = false;
      box.querySelectorAll('[data-exp]').forEach(el => {
        const ms = new Date(el.dataset.exp).getTime() - Date.now();
        el.textContent = fmtClock(ms);
        if(ms <= 0) expired = true;
      });
      if(expired) refresh();
    }, 1000);

    box.addEventListener('click', async e => {
      const b = e.target.closest('button'); if(!b) return;
      try{
        if(b.dataset.accept){
          const r = await UI.busy('جاري الحفظ…', () => rpc('student_respond', { p_id: b.dataset.accept, p_accept: true }));
          if(r !== 'OK') UI.toast({ icon: '⚠️', message: 'الطلب ده خلص أو انتهى.' });
          else UI.toast({ icon: '✅', message: 'تمام. اكتب الكود اللي عند ولي الأمر.' });
          await refresh(true);
        } else if(b.dataset.reject){
          const ok = await UI.confirm({ title: 'رفض الطلب', icon: '🚫', okText: 'ارفض', danger: true,
            message: 'الطلب هيتلغي والكود هيتقفل عند ولي الأمر.' });
          if(!ok) return;
          await UI.busy('جاري الحفظ…', () => rpc('student_respond', { p_id: b.dataset.reject, p_accept: false }));
          UI.toast({ icon: '✅', message: 'اترفض الطلب.' });
          await refresh(true);
        } else if(b.dataset.submitCode){
          const id = b.dataset.submitCode;
          const inp = box.querySelector(`[data-code-for="${id}"]`), msg = box.querySelector(`[data-msg-for="${id}"]`);
          const code = (inp.value || '').trim();
          msg.className = 'msg';
          if(!/^\d{6}$/.test(code)){ msg.textContent = 'الكود 6 أرقام.'; msg.className = 'msg err'; return; }
          const r = await UI.busy('بنتأكد من الكود…', () => rpc('student_enter_code', { p_id: id, p_code: code }));
          if(r === 'OK'){ delete drafts[id]; UI.toast({ icon: '👪', message: 'اتربط حساب ولي الأمر بحسابك.' }); await refresh(true); }
          else if(/^WRONG:(\d+)/.test(r)){ msg.textContent = `الكود غلط. باقي ${r.split(':')[1]} محاولات.`; msg.className = 'msg err'; await refresh(true); }
          else if(r === 'TOO_MANY'){ await UI.alert({ title: 'الكود اتلغى', icon: '🔒', message: 'غلطت 5 مرات فالطلب والكود اتلغوا. ولي الأمر يقدر يبعت طلب جديد.' }); await refresh(true); }
          else { await UI.alert({ title: 'الطلب انتهى', icon: '⌛', message: 'الطلب أو الكود انتهت صلاحيته (10 دقايق).' }); await refresh(true); }
        } else if(b.dataset.cancelLink){
          const ok = await UI.confirm({ title: 'إلغاء المراقبة', icon: '🛑', okText: 'ابعت الطلب', danger: true,
            message: 'هنبعت لولي الأمر طلب إلغاء. المراقبة بتتلغي لما يوافق، ولو ما ردش خلال 7 أيام بتتلغي تلقائيًا.' });
          if(!ok) return;
          const r = await UI.busy('جاري الإرسال…', () => rpc('student_request_cancel', { p_id: b.dataset.cancelLink }));
          if(r === 'OK') UI.toast({ icon: '📨', message: 'اتبعت طلب الإلغاء لولي الأمر.' });
          else if(/^COOLDOWN:(\d+)/.test(r)) UI.toast({ icon: '⏳', message: `ولي الأمر رفض طلبك قريب. جرب تاني بعد ${Math.ceil(+r.split(':')[1] / 3600)} ساعة.` });
          else UI.toast({ icon: 'ℹ️', message: 'الطلب ده متبعت قبل كده.' });
          await refresh(true);
        }
      }catch(err){ UI.toast({ icon: '⚠️', message: (err && err.message) || String(err) }); }
    });
    box.addEventListener('keydown', e => {
      if(e.key === 'Enter' && e.target.matches('.pv-code-input')){ const b = box.querySelector(`[data-submit-code="${e.target.dataset.codeFor}"]`); if(b) b.click(); }
    });
    document.addEventListener('inbox-notes', () => { if(vid === viewId) refresh(); });
    document.addEventListener('visibilitychange', () => { if(vid === viewId && document.visibilityState === 'visible') refresh(); });
    refresh(true).then(loop);
  }

  /* ======================================================================
     ولي الأمر — الشاشة الرئيسية (قايمة الطلاب + الطلبات المعلقة)
     ====================================================================== */
  const STATE_TXT = { studying: 'بيذاكر دلوقتي', break: 'فاتح المنصة (في استراحة)', online: 'فاتح المنصة', offline: 'مقفل المنصة' };
  const statusLine = pr => {
    const st = (pr && pr.state) || 'offline';
    if(st === 'studying') return `بيذاكر دلوقتي${pr.subject ? ': ' + esc(pr.subject) : ''}`;
    if(st === 'offline') return `مقفل المنصة${pr.last_seen ? ' · آخر ظهور ' + ago(pr.last_seen) : ''}`;
    return STATE_TXT[st];
  };
  const dotClass = pr => ({ studying: 'busy', break: 'on', online: 'on', offline: 'off' }[(pr && pr.state) || 'offline']);
  const avaDot = (p, pr, cls) => `<span class="pv-ava">${App.avatar(p, cls || '')}<i class="pv-dot ${dotClass(pr)}"></i></span>`;

  function guardianList(){
    document.getElementById('pvTitle').textContent = 'تابع طلابك';
    document.getElementById('pvSub').textContent = 'الطلاب اللي وافقوا على متابعتك';
    const vid = ++viewId, box = mount();
    let ov = null, sig = '', prevReq = {};

    const html = () => {
      const reqs = ov.requests || [], sts = ov.students || [];
      return `
      <div class="pv-top"><button class="primary-btn" id="addStudentBtn" type="button">➕ أضف طالبًا</button></div>
      ${reqs.map(reqCard).join('')}
      <section class="pv-section">
        <h2 class="section-title">طلابك${sts.length ? ` <span class="pv-count">${sts.length}</span>` : ''}</h2>
        ${sts.length ? sts.map(stCard).join('') : '<div class="pv-empty">لسه مفيش طلاب. دوس "أضف طالبًا" واكتب اسم حساب الطالب.</div>'}
      </section>`;
    };
    const reqCard = r => `
      <div class="card pv-card pv-codecard" data-req="${esc(r.id)}">
        <div class="pv-codehead">كود الربط</div>
        <div class="pv-bigcode" dir="ltr">${esc(r.request_code || '------')}</div>
        <p class="pv-text">يرجى إدخال الكود عند الطالب<br><b>${esc(r.display_name)}</b> <small dir="ltr">@${esc(r.username)}</small></p>
        <div class="pv-meta">${r.status === 'pending' ? 'في انتظار موافقة الطالب' : 'الطالب وافق وبيدخل الكود'} · الكود بينتهي بعد <span data-exp="${esc(r.expires_at)}">${left(r.expires_at)}</span></div>
        <div class="pv-actions"><button class="ghost-btn" data-cancel-req="${esc(r.id)}" type="button">إلغاء الطلب</button></div>
      </div>`;
    const stCard = s => `
      <div class="card pv-card">
        <div class="pv-row">${avaDot(s, s.presence, '')}${person(s)}
          <a class="primary-btn pv-follow" href="#s/${esc(s.student_id)}">متابعة الطالب</a></div>
        <div class="pv-meta pv-status ${dotClass(s.presence)}">${statusLine(s.presence)}</div>
        ${s.cancel_requested_at ? `
          <div class="pv-pending">🔔 الطالب طلب إلغاء المراقبة.
            <div class="pv-actions">
              <button class="primary-btn" data-cancel-ok="${esc(s.link_id)}" type="button">موافقة</button>
              <button class="ghost-btn" data-cancel-no="${esc(s.link_id)}" type="button">رفض</button>
            </div></div>` : ''}
        <div class="pv-foot"><button class="pv-link" data-remove="${esc(s.link_id)}" type="button">إيقاف المتابعة</button></div>
      </div>`;

    function paint(){
      const s = JSON.stringify(ov);
      if(s === sig) return;
      sig = s;
      box.innerHTML = html();
    }
    async function refresh(){
      try{
        const d = await rpc('guardian_overview');
        if(d.code !== 'OK') throw new Error(d.code);
        // طلب اختفى بعد ما كودو خلص من غير ما يتقبل: نبلّغ
        const nowIds = {}; (d.requests || []).forEach(r => { nowIds[r.id] = r; });
        Object.values(prevReq).forEach(r => {
          if(!nowIds[r.id] && Date.now() >= new Date(r.expires_at).getTime() - 4000)
            UI.toast({ icon: '⌛', message: `انتهت صلاحية كود الطالب ${r.username}.` });
        });
        prevReq = nowIds;
        ov = d; paint();
      }catch(e){ if(!ov) box.innerHTML = `<div class="card"><div class="msg err">${esc(App.errText(e))}</div></div>`; }
    }
    const loop = () => { if(vid !== viewId) return; timer = setTimeout(async () => { if(document.visibilityState === 'visible') await refresh(); loop(); }, (ov && (ov.requests || []).length) ? 3500 : 7000); };
    tick = setInterval(() => {
      let expired = false;
      box.querySelectorAll('[data-exp]').forEach(el => {
        const ms = new Date(el.dataset.exp).getTime() - Date.now();
        el.textContent = fmtClock(ms); if(ms <= 0) expired = true;
      });
      if(expired) refresh();
    }, 1000);

    const reqErr = r => {
      switch(r.code){
        case 'NOT_FOUND': return 'مفيش طالب بالاسم ده. اتأكد من اسم حساب الطالب (Name) بالظبط.';
        case 'ALREADY_LINKED': return 'انت بالفعل بتتابع الطالب ده.';
        case 'COOLDOWN': return `الطالب رفض طلبك قريب. جرب تاني بعد ${Math.ceil((r.seconds || 0) / 3600)} ساعة.`;
        case 'STUDENT_BUSY': return 'الطالب ده عنده 5 طلبات معلقة. لازم يتصرف فيهم الأول وبعدين ابعت طلبك.';
        case 'TOO_MANY': return 'عندك 10 طلبات معلقة. الغي بعضها أو استنى لحد ما تخلص.';
        default: return 'حصل خطأ (' + r.code + ').';
      }
    };
    async function addStudent(){
      let result = null;
      const name = await UI.form({
        title: 'أضف طالبًا', icon: '👨‍👩‍👧', okText: 'ابعت الطلب', maxLength: 16,
        message: 'اكتب اسم حساب الطالب (Name) بالظبط، مش الاسم الظاهر.',
        rules: ['هيظهرلك كود، والطالب يدخله عنده بعد ما يوافق', 'الكود بينتهي بعد 10 دقايق'],
        placeholder: 'اسم حساب الطالب',
        validate: v => App.checkUsername(v),
        submit: async v => {
          const r = await rpc('guardian_request_link', { p_username: v });
          if(r.code !== 'OK') throw new Error(reqErr(r));
          result = r;
        },
      });
      if(name && result){
        UI.toast({ icon: '✅', message: result.existing ? 'عندك طلب معلق لنفس الطالب، ده الكود بتاعه.' : 'اتبعت الطلب للطالب. الكود ظاهر قدامك.' });
        await refresh();
        const c = box.querySelector('.pv-codecard'); if(c) c.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    box.addEventListener('click', async e => {
      const b = e.target.closest('button'); if(!b) return;
      try{
        if(b.id === 'addStudentBtn') return addStudent();
        if(b.dataset.cancelReq){
          const ok = await UI.confirm({ title: 'إلغاء الطلب', icon: '🚫', okText: 'الغي الطلب', danger: true, message: 'الكود هيتقفل والطالب مش هيقدر يستخدمه.' });
          if(!ok) return;
          await UI.busy('جاري الإلغاء…', () => rpc('guardian_cancel_request', { p_id: b.dataset.cancelReq }));
          await refresh();
        } else if(b.dataset.cancelOk){
          const ok = await UI.confirm({ title: 'موافقة على إلغاء المراقبة', icon: '🛑', okText: 'وافق', danger: true, message: 'مش هتقدر تتابع الطالب ده تاني إلا بطلب جديد وكود جديد.' });
          if(!ok) return;
          await UI.busy('جاري الحفظ…', () => rpc('guardian_respond_cancel', { p_id: b.dataset.cancelOk, p_accept: true }));
          await refresh();
        } else if(b.dataset.cancelNo){
          await UI.busy('جاري الحفظ…', () => rpc('guardian_respond_cancel', { p_id: b.dataset.cancelNo, p_accept: false }));
          UI.toast({ icon: '✅', message: 'اترفض طلب الإلغاء، والمتابعة مستمرة.' });
          await refresh();
        } else if(b.dataset.remove){
          const ok = await UI.confirm({ title: 'إيقاف المتابعة', icon: '🛑', okText: 'أوقف', danger: true, message: 'هتبطل تشوف بيانات الطالب ده، والطالب هيتبلّغ.' });
          if(!ok) return;
          await UI.busy('جاري الحفظ…', () => rpc('guardian_remove_student', { p_id: b.dataset.remove }));
          await refresh();
        }
      }catch(err){ UI.toast({ icon: '⚠️', message: (err && err.message) || String(err) }); }
    });
    document.addEventListener('inbox-notes', () => { if(vid === viewId) refresh(); });
    document.addEventListener('visibilitychange', () => { if(vid === viewId && document.visibilityState === 'visible') refresh(); });
    refresh().then(loop);
  }

  /* ======================================================================
     ولي الأمر — صفحة متابعة طالب واحد
     ====================================================================== */
  function guardianDetail(studentId){
    document.getElementById('pvTitle').textContent = 'متابعة الطالب';
    document.getElementById('pvSub').textContent = '';
    const vid = ++viewId, box = mount();
    let sigPresence = '', sigStats = null, first = true, snap = null;

    function aggregate(records){
      const agg = {};
      records.forEach(rec => (rec.entries || []).forEach(e => {
        if(e.kind === 'break') return;
        const key = e.kind === 'review' ? 'review' : e.variantId;
        const a = agg[key] || (agg[key] = { minutes: 0, count: 0 });
        a.minutes += e.minutes || 0; a.count++;
      }));
      return Object.entries(agg).map(([key, v]) => ({ key, ...v })).sort((a, b) => b.minutes - a.minutes);
    }
    const dayTotal = rec => (rec.entries || []).reduce((s, e) => s + (e.kind === 'break' ? 0 : (e.minutes || 0)), 0);
    const dayKey = (off = 0) => new Date(Date.now() - off * 86400000).toISOString().slice(0, 10);
    const weekStart = k => {
      const d = new Date(k + 'T00:00:00Z'), back = (d.getUTCDay() + 1) % 7; // الأسبوع بيبدأ السبت
      d.setUTCDate(d.getUTCDate() - back); return d.toISOString().slice(0, 10);
    };

    function bars(rows, fmt){
      const max = Math.max(1, ...rows.map(r => r.value));
      return `<div class="stat-bars">${rows.map(r => `
        <div class="stat-bar-row"><span>${esc(r.label)}</span>
          <span class="stat-bar-track"><i class="stat-bar-fill" style="width:${Math.round(r.value / max * 100)}%${r.color ? ';background:' + r.color : ''}"></i></span>
          <span class="stat-bar-value">${fmt(r.value)}${r.note ? ' · ' + esc(r.note) : ''}</span></div>`).join('')}</div>`;
    }

    function longTime(history){
      const entries = [];
      history.forEach(rec => (rec.entries || []).forEach(e => { if(e.kind === 'subject') entries.push(e); }));
      if(entries.length < MIN_BASELINE_SAMPLES) return {};
      const base = entries.reduce((s, e) => s + (e.minutes || 0), 0) / entries.length;
      const per = {};
      entries.forEach(e => { const p = per[e.variantId] || (per[e.variantId] = { n: 0, m: 0 }); p.n++; p.m += e.minutes || 0; });
      const out = {};
      Object.entries(per).forEach(([k, v]) => { if(v.n >= MIN_OCCURRENCES && v.m / v.n >= base * BUSY_RATIO) out[k] = { avg: v.m / v.n, base, n: v.n }; });
      return out;
    }

    function headerHtml(s){
      const pr = s.presence || {};
      return `
      <a class="ghost-btn pv-back" href="#">← رجوع</a>
      <div class="card pv-hero">
        ${avaDot(s.profile, pr, 'xl')}
        <div class="pv-hero-text">
          <h2>${esc(s.profile.display_name)}</h2>
          <div class="pv-hero-user" dir="ltr">@${esc(s.profile.username)}</div>
          <div class="pv-status ${dotClass(pr)}" id="pvStatus">${statusLine(pr)}</div>
          <div class="pv-legend"><i class="pv-dot on"></i> فاتح المنصة <i class="pv-dot busy"></i> بيذاكر <i class="pv-dot off"></i> مقفل</div>
        </div>
      </div>`;
    }

    function statsHtml(s){
      const hist = (s.history || []).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
      const today = dayKey(0);
      const todayRecs = hist.filter(r => r.date === today);
      const last7 = hist.filter(r => r.date >= dayKey(6));
      const todayMin = todayRecs.reduce((a, r) => a + dayTotal(r), 0);
      const weekMin = last7.reduce((a, r) => a + dayTotal(r), 0);
      const points = Math.floor((s.profile.study_minutes || 0) / 60) * 10;
      const lt = longTime(hist);
      const tasks = (s.tasks || []).slice().sort((a, b) => (b.total - b.done) - (a.total - a.done));

      // المواد: التاسكات + الشارات
      const subjCards = tasks.length ? tasks.map(t => {
        const rem = Math.max(0, t.total - t.done), info = subj(t.variant);
        const pct = t.total ? Math.round(t.done / t.total * 100) : 0;
        const badges = [];
        if(t.total > 0 && rem === 0) badges.push('<span class="pv-b ok">✅ مكتملة</span>');
        if(rem > 0) badges.push(`<span class="pv-b acc">📚 متراكمة (${rem})</span>`);
        if(rem >= PRESSURE_TASKS) badges.push('<span class="pv-b hot">🔥 مضغوطة</span>');
        if(lt[t.variant]) badges.push('<span class="pv-b slow">⏱️ بتاخد وقت</span>');
        return `<div class="stat-card" style="--card-seal:${esc(info.seal)}">
          <div class="stat-card-name">${esc(info.name)}</div>
          <div class="pv-badges">${badges.join('') || '<span class="pv-b">لسه من غير تاسكات</span>'}</div>
          <div class="stat-card-rows"><span>التاسكات: <b>${t.done}</b> من <b>${t.total}</b></span><span>الباقي: <b>${rem}</b></span></div>
          <span class="stat-bar-track pv-prog"><i class="stat-bar-fill" style="width:${pct}%"></i></span></div>`;
      }).join('') : '<div class="pv-empty">لسه الطالب مضافش تاسكات.</div>';

      const alerts = Object.entries(lt).sort((a, b) => b[1].avg - a[1].avg).map(([k, v]) =>
        `<div class="alert-item">⚠️ <b>${esc(subj(k).name)}</b> بتاخد وقت أطول من المعتاد: متوسطها <b>${fmtMin(v.avg)}</b> مقابل المتوسط العام <b>${fmtMin(v.base)}</b> على مدار ${v.n} مرة.</div>`).join('');

      // النهاردة
      const todayAgg = aggregate(todayRecs);
      // آخر 7 أيام
      const weekAgg = aggregate(last7);
      // الأسابيع
      const weeks = {};
      hist.forEach(r => { const k = weekStart(r.date); weeks[k] = (weeks[k] || 0) + dayTotal(r); });
      const weekRows = Object.entries(weeks).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 8)
        .map(([k, m]) => { const d = new Date(k + 'T00:00:00Z'); return { label: `أسبوع ${d.getUTCDate()}/${d.getUTCMonth() + 1}`, value: m }; });
      // نمط أيام الأسبوع
      const wd = Array.from({ length: 7 }, () => ({ m: 0, n: 0 }));
      hist.forEach(r => { const i = new Date(r.date + 'T00:00:00Z').getUTCDay(); wd[i].m += dayTotal(r); wd[i].n++; });
      const wdRows = wd.map((x, i) => ({ label: WEEKDAYS[i], value: x.n ? x.m / x.n : 0 }));

      // اليوم الشغال
      const day = s.day, curIdx = day ? (day.index || 0) : 0;
      const dayHtml = day && (day.items || []).length ? `
        <section class="pv-section"><h2 class="section-title">يوم الطالب دلوقتي</h2>
          <p class="section-note">المرحلة: ${esc({ brainrot: 'علاج التعفن', adhkar: 'الأذكار', main: 'مذاكرة', break: 'استراحة', prayer: 'صلاة', halfbreak: 'نص ساعة راحة' }[day.phase] || day.phase || '')}</p>
          <div class="pv-chips">${day.items.map((it, i) => `<span class="pv-chip${i < curIdx ? ' done' : i === curIdx ? ' now' : ''}">${esc(it.name || (it.kind === 'break' ? 'راحة' : '—'))}</span>`).join('')}</div>
        </section>` : '';

      return `
      <h2 class="section-title pv-statstitle">إحصائيات الطالب</h2>
      <div class="pv-tiles" id="pvTiles">
        <div class="pv-tile"><small>النهاردة</small><b>${fmtMin(todayMin)}</b></div>
        <div class="pv-tile"><small>آخر 7 أيام</small><b>${fmtMin(weekMin)}</b></div>
        <div class="pv-tile"><small>أيام مسجلة</small><b>${hist.length}</b></div>
        <div class="pv-tile"><small>النقاط</small><b>⭐ ${points}</b></div>
      </div>
      ${dayHtml}
      ${alerts ? `<section class="pv-section"><h2 class="section-title">تنبيهات</h2><div class="alerts-list">${alerts}</div></section>` : ''}
      <section class="pv-section"><h2 class="section-title">المواد والتاسكات</h2>
        <p class="section-note">📚 متراكمة: فيها تاسكات لسه ما اتعملتش · 🔥 مضغوطة: باقي فيها ${PRESSURE_TASKS} تاسكات أو أكتر · ⏱️ بتاخد وقت: الطالب بيقعد فيها أطول من المعتاد · ✅ مكتملة</p>
        <div class="stat-cards">${subjCards}</div></section>
      ${todayAgg.length ? `<section class="pv-section"><h2 class="section-title">النهاردة</h2>
        ${bars(todayAgg.map(a => ({ label: subj(a.key).name, value: a.minutes, color: subj(a.key).seal })), fmtMin)}</section>` : ''}
      <section class="pv-section"><h2 class="section-title">المواد — آخر 7 أيام</h2>
        ${weekAgg.length ? bars(weekAgg.map(a => ({ label: subj(a.key).name, value: a.minutes, color: subj(a.key).seal, note: a.count + ' مرة' })), fmtMin) : '<div class="pv-empty">مفيش مذاكرة مسجلة في آخر 7 أيام.</div>'}</section>
      <section class="pv-section"><h2 class="section-title">الأسابيع</h2>
        ${weekRows.length ? bars(weekRows, fmtMin) : '<div class="pv-empty">لسه مفيش بيانات.</div>'}</section>
      <section class="pv-section"><h2 class="section-title">آخر الأيام</h2>
        <div class="stat-recent-list">${hist.slice(0, 14).map(r => {
          const names = [...new Set((r.entries || []).filter(e => e.kind !== 'break').map(e => e.kind === 'review' ? 'مراجعة' : subj(e.variantId).name))];
          return `<div class="stat-recent-row"><span class="stat-recent-date">${fmtDateKey(r.date)}</span>
            <span class="stat-recent-meta">${esc(names.join(' · ') || '—')}</span><b>${fmtMin(dayTotal(r))}</b></div>`;
        }).join('') || '<div class="pv-empty">لسه مفيش أيام مسجلة.</div>'}</div></section>
      <section class="pv-section"><h2 class="section-title">نمط أيام الأسبوع</h2>
        <p class="section-note">متوسط وقت المذاكرة حسب يوم الأسبوع</p>${bars(wdRows, fmtMin)}</section>`;
    }

    function paint(){
      const s = snap, pr = JSON.stringify([s.presence, s.day]);
      const stats = JSON.stringify([s.history, s.tasks, s.profile.study_minutes]);
      if(first){
        box.innerHTML = `<div id="pvHead"></div><div id="pvStats"></div>`;
      }
      if(first || pr !== sigPresence){
        sigPresence = pr;
        document.getElementById('pvHead').innerHTML = headerHtml(s);
      }
      if(first || stats !== sigStats || pr !== sigPresence){
        const changed = !first && stats !== sigStats;
        sigStats = stats;
        document.getElementById('pvStats').innerHTML = statsHtml(s);
        if(changed){
          UI.toast({ icon: '📊', message: 'في إحصائيات جديدة عن الطالب', duration: 5000 });
          const t = document.getElementById('pvTiles'); if(t) t.classList.add('flash');
        }
      }
      first = false;
    }
    async function refresh(){
      try{
        const d = await rpc('guardian_student_snapshot', { p_student: studentId });
        if(d.code === 'FORBIDDEN'){
          stop();
          await UI.alert({ title: 'المتابعة اتلغت', icon: '🛑', message: 'مبقاش عندك صلاحية متابعة الطالب ده (اتلغت المتابعة).' });
          location.hash = ''; return;
        }
        if(d.code !== 'OK') throw new Error(d.code);
        snap = d; paint();
      }catch(e){ if(first) box.innerHTML = `<a class="ghost-btn pv-back" href="#">← رجوع</a><div class="card"><div class="msg err">${esc(App.errText(e))}</div></div>`; }
    }
    const loop = () => { if(vid !== viewId) return; timer = setTimeout(async () => { if(document.visibilityState === 'visible') await refresh(); loop(); }, 10000); };
    document.addEventListener('visibilitychange', () => { if(vid === viewId && document.visibilityState === 'visible') refresh(); });
    refresh().then(loop);
  }

  /* ======================================================================
     التوجيه
     ====================================================================== */
  function route(){
    stop();
    if(!isG) return studentView();
    const m = (location.hash || '').match(/^#s\/([0-9a-f-]{36})$/i);
    return m ? guardianDetail(m[1]) : guardianList();
  }
  route();
  if(isG) addEventListener('hashchange', route);
})();
