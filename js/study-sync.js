/* ===== study-sync.js — بيتحمل بعد study.js: مزامنة بين الأجهزة + النقاط + روابط المراحل ===== */
(function(){
  /* ---------- 1) روابط المراحل من إعدادات الحساب (بدل ملفات file:/// على جهازك) ---------- */
  let st = {};
  try{ st = JSON.parse(Store.getItem('almansa_settings') || '{}'); }catch(e){}
  const setLink = (i, label, url) => { if(url) STAGES[i].link = { label, url }; else delete STAGES[i].link; };
  setLink(1, 'لخص موادك', st.summariesUrl);
  setLink(3, 'اكتب اسألتك', st.questionsUrl);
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
