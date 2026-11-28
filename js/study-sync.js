/* ===== study-sync.js — بيتحمل بعد study.js: مزامنة بين الأجهزة + النقاط + روابط المراحل ===== */
(function(){
  /* ---------- 1) تعديلات على study.js من غير ما نلمسه ---------- */
  // المواد على حسب التصنيف الدراسي بتاع المستخدم (الرياضيات قسم واحد، من غير أونلاين/سنتر)
  let curTrack = null;
  function applyTrack(){
    curTrack = App.profile.track;
    SUBJECTS.length = 0;
    (TRACKS[curTrack] || TRACKS.prep).subjects.forEach(id => SUBJECTS.push(Object.assign({ id }, CATALOG[id])));
    renderSideList();
  }
  // لو في خطة قديمة فيها مادة مش في تصنيفك الحالي، نفضل نعرض اسمها صح بدل ما الصفحة تقع
  const origVariantInfo = variantInfo;
  variantInfo = id => origVariantInfo(id) ||
    (CATALOG[id] ? Object.assign({ id }, CATALOG[id]) : { id, name: id, seal: '#A9C98C' });
  applyTrack();
  document.addEventListener('profile-changed', () => { if(App.profile.track !== curTrack) applyTrack(); });

  // عنوان النافذة الصغيرة
  const origSetupMini = setupMiniDoc;
  setupMiniDoc = function(win){ origSetupMini(win); win.document.title = 'ZaKer — الوقت المتبقي'; };

  // زرار "مش قادر أكمل": لوحة تأكيد بتصميم الصفحة بدل confirm بتاعة المتصفح
  // (بنستبدل الزرار بنسخة منه عشان نشيل الـ listener القديم)
  const giveUpNew = giveUpBtn.cloneNode(true);
  giveUpBtn.replaceWith(giveUpNew);
  giveUpNew.addEventListener('click', async () => {
    const ok = await UI.confirm({
      title: 'إنهاء اليوم؟', icon: '🚪', okText: 'أيوه، أنهي اليوم', danger: true,
      message: 'متأكد إنك عايز تنهي اليوم دلوقتي؟\nاللي متبقي هيتحسب متراكم على المواد.',
    });
    if(ok) giveUp();
  });
  // شيل روابط المراحل القديمة (كانت ملفات على الجهاز)
  delete STAGES[1].link;
  delete STAGES[3].link;

  // أزرار منصات المدرسين: بتظهر جوا كل مرحلة من مراحل المادة (لحد منصتين)
  function injectPlatforms(){
    document.querySelectorAll('.plat-links').forEach(el => el.remove());
    if(!flow || flow.phase !== 'main') return;
    const entry = flow.subjects[flow.subjectIndex];
    const btn = document.getElementById('flowNextBtn');
    if(!entry || entry.kind !== 'subject' || !btn) return;
    let all = {};
    try{ all = JSON.parse(Store.getItem('almansa_platforms') || '{}'); }catch(e){}
    const list = (all[entry.variantId] || []).filter(p => p && /^https?:\/\//i.test(p.url)).slice(0, 2);
    if(!list.length) return;
    const wrap = document.createElement('div');
    wrap.className = 'plat-links';
    list.forEach(p => {
      const a = document.createElement('a');
      a.className = 'flow-link-btn';
      a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = p.name || 'المنصة';
      wrap.appendChild(a);
    });
    btn.before(wrap);
  }
  const origRenderStage = renderStage;
  renderStage = function(){ const r = origRenderStage.apply(this, arguments); injectPlatforms(); return r; };
  if(flow && flow.phase === 'main') renderStage();

  /* ---------- 2) استقبال التغييرات من الأجهزة التانية ---------- */
  function stopTimers(f){
    if(!f) return;
    ['timerInterval','brainrotInterval','breakInterval','prayerInterval','halfBreakInterval']
      .forEach(k => { if(f[k]) clearInterval(f[k]); });
  }
  const STRUCTURAL = ['phase','subjectIndex','stageIndex','adhkarIndex','brainrotEndTime',
                      'prayerEndTime','halfBreakEndTime','breakEndTime','rerouteUsesLeft'];

  function applyRemoteFlow(){
    const raw = Store.getItem(FLOW_KEY);
    if(raw == null){ // اليوم خلص على جهاز تاني
      if(!flow) return;
      stopTimers(flow);
      flow = null;
      dayFlow.classList.add('hidden-view');
      flowTopbar.classList.add('hidden-view');
      lostBoxBtn.classList.add('hidden-view');
      lostBoxModal.classList.add('hidden-view');
      closeMiniWindow();
      dayPlan = loadDayPlan();
      renderDayList(); renderSideList();
      return;
    }
    if(!flow){ resumeFlowIfAny(); return; } // اليوم بدأ على جهاز تاني
    let incoming;
    try{ incoming = JSON.parse(raw); }catch(e){ return; }
    const structural = STRUCTURAL.some(k => incoming[k] !== flow[k]) ||
                       JSON.stringify(incoming.subjects) !== JSON.stringify(flow.subjects);
    if(structural){ stopTimers(flow); resumeFlowIfAny(); }
    else { Object.assign(flow, incoming); updateRemainingLabel(); renderLostBox(); }
  }

  Store.onRemote(key => {
    if(key === STORAGE_KEY){
      DATA = loadData();
      renderDayList();
      if(editingVariantId && dayPlan.some(d => d.instanceId === editingVariantId)) openEditPanel(editingVariantId);
      if(flow && flow.phase === 'main') renderStage();
      refreshMiniInfo();
    } else if(key === DAYPLAN_KEY){
      dayPlan = loadDayPlan();
      renderDayList(); renderSideList();
    } else if(key === FLOW_KEY){
      applyRemoteFlow();
    } else if(key === 'almansa_platforms'){
      injectPlatforms();
    }
  });

  /* ---------- 3) النقاط: كل 60 دقيقة مذاكرة فعلية = 10 نقاط ----------
     بتتحسب بس لما: اليوم شغال + المرحلة الأساسية (مش راحة/صلاة/أذكار/علاج تعفن) + مادة أو مراجعة مفتوحة.
     والجهاز "اللي ماسك الدور" بس هو اللي بيبعت، عشان جهازين مفتوحين ما يضاعفوش النقاط. */
  const TICK = 15000;
  let last = Date.now(), pending = 0, sending = false;

  setInterval(async () => {
    const now = Date.now();
    const dt = Math.min(now - last, 90000); // لو الجهاز نام مبنحسبش الفجوة
    last = now;
    if(!flow || flow.phase !== 'main') return;
    const e = flow.subjects[flow.subjectIndex];
    if(!e || (e.kind !== 'subject' && e.kind !== 'review')) return;

    let lease = null;
    try{ lease = JSON.parse(Store.getItem('almansa_lease') || 'null'); }catch(_){}
    if(lease && lease.d !== Store.device && now - lease.t < 120000) return;
    Store.setItem('almansa_lease', JSON.stringify({ d: Store.device, t: now }));

    pending += dt;
    if(pending < 60000 || sending) return;
    const m = Math.min(15, Math.floor(pending / 60000));
    sending = true;
    const { data, error } = await sb.rpc('add_study_minutes', { m });
    sending = false;
    if(error){ console.warn('points sync failed', error.message); return; } // هيتعاد في التيك الجاي
    pending -= m * 60000;
    if(typeof data === 'number'){ App.profile.study_minutes = data; App.refreshNav(); }
  }, TICK);
})();
