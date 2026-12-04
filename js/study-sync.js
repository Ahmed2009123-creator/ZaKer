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
  // النافذة الصغيرة بتاخد تصميم المنصة الحالي (أساسي / حديث / فيكتوري) وبتتغير معاه
  const MINI_VARS = ['bg','bg-2','bg-3','bronze','gold','gold-bright','ivory','panel','panel-strong','panel-raised',
    'border-gold','border-gold-strong','muted','dim','ink','wine','wine-bright','soft-dark','danger-text','important-bg',
    'page-bg','font-body','font-display','font-mono'];
  const MINI_OVERRIDES = `
body{ background-image:var(--page-bg); font-family:var(--font-body); }
.m-clock{ font-family:var(--font-display); background:var(--panel); }
.m-label{ font-family:var(--font-mono); }
.m-ctx-title,.m-task-text,.m-go{ font-family:var(--font-body); }
.m-root.low .m-clock{ color:var(--danger-text); border-color:var(--danger-text); background:var(--important-bg); }
.m-task.important{ background:var(--important-bg); }
.m-flag{ color:var(--danger-text); border-color:var(--danger-text); }
.m-bar{ background:var(--soft-dark); }
::-webkit-scrollbar-thumb{ background:var(--border-gold-strong); }`;
  function applyMiniTheme(win){
    if(!win || win.closed) return;
    const cs = getComputedStyle(document.documentElement);
    const vars = MINI_VARS.map(n => `--${n}:${cs.getPropertyValue('--' + n).trim()};`).join('');
    let st = win.document.getElementById('themeVars');
    if(!st){ st = win.document.createElement('style'); st.id = 'themeVars'; win.document.head.appendChild(st); }
    st.textContent = `@import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');\n` +
      `:root{${vars}color-scheme:${cs.getPropertyValue('color-scheme').trim() || 'dark'};}` + MINI_OVERRIDES;
  }
  const origSetupMini = setupMiniDoc;
  setupMiniDoc = function(win){
    origSetupMini(win);
    win.document.title = 'ZaKer — الوقت المتبقي';
    applyMiniTheme(win);
  };
  document.addEventListener('profile-changed', () => { applyMiniTheme(miniPipWindow); applyMiniTheme(miniPopup); });

  // اسم المرحلة الرابعة
  STAGES[3].name = 'الحل';

  /* ---------- الأذكار: الفاتحة وآية الكرسي في قسمين منفصلين (تحديث 16) ---------- */
  ADHKAR_ITEMS.splice(0, 1,
    `<span class="adhkar-heading">سُورَةُ الفَاتِحَةِ</span>
   <span class="adhkar-line">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</span>
   <span class="adhkar-line">(١) ٱلۡحَمۡدُ لِلَّهِ رَبِّ ٱلۡعَٰلَمِينَ (٢) ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ (٣) مَٰلِكِ يَوۡمِ ٱلدِّينِ (٤) إِيَّاكَ نَعۡبُدُ وَإِيَّاكَ نَسۡتَعِينُ (٥) ٱهۡدِنَا ٱلصِّرَٰطَ ٱلۡمُسۡتَقِيمَ (٦) صِرَٰطَ ٱلَّذِينَ أَنۡعَمۡتَ عَلَيۡهِمۡ غَيۡرِ ٱلۡمَغۡضُوبِ عَلَيۡهِمۡ وَلَا ٱلضَّآلِّينَ (٧)</span>`,
    `<span class="adhkar-heading">آيَةُ الكُرْسِيِّ</span>
   <span class="adhkar-line">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</span>
   <span class="adhkar-line">اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ</span>`
  );
  if(flow && flow.phase === 'adhkar'){
    if(flow.adhkarIndex > ADHKAR_ITEMS.length - 1) flow.adhkarIndex = ADHKAR_ITEMS.length - 1;
    renderAdhkarPage();
  }

  // إحصائيات المادة بتتسجل فورًا أول ما تخلص (مش لازم تستنى آخر اليوم)
  const origMarkCompleted = markInstanceCompleted;
  markInstanceCompleted = function(instanceId){
    origMarkCompleted(instanceId);
    if(!flow) return;
    const i = flow.subjects.findIndex(s => s.instanceId === instanceId);
    if(i >= 0){ closeEntryLog(i, Date.now()); Store.flush(); }
  };

  // النافذة الصغيرة (🪟) بتشتغل على الكمبيوتر بس
  const miniNew = miniWindowBtn.cloneNode(true);
  miniWindowBtn.replaceWith(miniNew);
  if(App.isDesktop()){
    miniNew.addEventListener('click', openMiniTimerWindow);
  } else {
    miniNew.classList.add('is-blocked');
    miniNew.title = 'مش شغالة على التليفون أو التابلت';
    miniNew.addEventListener('click', () => UI.toast({
      icon: '🚫', duration: 4500,
      message: 'النافذة الصغيرة مش بتشتغل على التليفون ولا التابلت — استخدمها من الكمبيوتر بس.',
    }));
  }

  // أول اليوم (علاج تعفن الدماغ + الأذكار): كل الأزرار متعطلة ماعدا "مش قادر أكمل"، وبتفتح أول ما تدخل على أول مادة
  const REST_PHASES = ['prayer', 'halfbreak', 'break'];
  function applyBrainrotLock(){
    if(!flow) return;
    const locked = flow.phase === 'brainrot' || flow.phase === 'adhkar';
    sequenceBtn.disabled = locked;
    lostBoxBtn.disabled = locked;
    miniNew.disabled = locked;
    // أي راحة شغالة (صلاة / نص ساعة / بريك في المسار): كل أزرار البار تتقفل ماعدا التسلسل و"مش قادر أكمل"
    const resting = REST_PHASES.indexOf(flow.phase) >= 0;
    miniNew.disabled = locked || resting;
    if(locked || resting){ salahBtn.disabled = true; halfBreakBtn.disabled = true; rerouteBtn.disabled = true; }
    // لما القفل يخلص (أول ما الأذكار تخلص)، الدالة الأصلية بترجّع الصلاة والنص ساعة وتغيير المسار لحالتهم الطبيعية في التيك الجاي
  }
  const origUtilityVisibility = updateUtilityButtonsVisibility;
  updateUtilityButtonsVisibility = function(){ origUtilityVisibility(); applyBrainrotLock(); };
  applyBrainrotLock();
  setInterval(() => { if(flow) updateUtilityButtonsVisibility(); }, 1000);

  /* ---------- وقت المذاكرة الصافي: بنخصم وقت الصلاة ونص الساعة من وقت المادة والمرحلة ---------- */
  function addRest(s, e){
    if(!flow) return;
    if(!Array.isArray(flow.rests)) flow.rests = [];
    if(flow.rests.some(r => r.e === e)) return;
    flow.rests.push({ s, e });
    if(flow.rests.length > 40) flow.rests.shift();
    persistFlow();
  }
  function netMs(startTs, endTs){
    let ms = Math.max(0, endTs - startTs);
    ((flow && flow.rests) || []).forEach(r => {
      const o = Math.min(endTs, r.e) - Math.max(startTs, r.s);
      if(o > 0) ms -= o;
    });
    return Math.max(0, ms);
  }
  const origPrayerCard = renderPrayerCard;
  renderPrayerCard = function(){
    if(flow && flow.prayerEndTime) addRest(flow.prayerEndTime - PRAYER_SECONDS * 1000, flow.prayerEndTime);
    const r = origPrayerCard.apply(this, arguments); updateUtilityButtonsVisibility(); return r;
  };
  const origHalfCard = renderHalfBreakCard;
  renderHalfBreakCard = function(){
    if(flow && flow.halfBreakEndTime) addRest(flow.halfBreakEndTime - HALFBREAK_SECONDS * 1000, flow.halfBreakEndTime);
    const r = origHalfCard.apply(this, arguments); updateUtilityButtonsVisibility(); return r;
  };
  const origBreakCard = renderBreakCard;
  renderBreakCard = function(){ const r = origBreakCard.apply(this, arguments); updateUtilityButtonsVisibility(); return r; };

  /* ---------- تسجيل الإحصائيات (تحديث 15) ----------
     - اليوم بيتسجل باليوم اللي الطالب بدأ فيه (flow.sessionDate)، حتى لو عدّى منتصف الليل.
     - كل مادة بتتسجل أول ما تخلص مرحلة منها، وكل مراحلها وأجزائها في نفس اليوم بتتجمّع في سجل واحد.
     - كل مرة الطالب يبدأ فيها يوم = "فترة" (بدأت/خلصت امتى وقد إيه) جوه سجل اليوم. */
  const pad2 = n => String(n).padStart(2, '0');
  const localKey = ts => { const d = new Date(ts); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; };
  const round1 = n => Math.round(n * 10) / 10;

  function ensureSession(){
    if(!flow.sessionId){
      const now = Date.now();
      flow.sessionId = 's' + now.toString(36) + Math.random().toString(36).slice(2, 6);
      flow.sessionStart = now;
      flow.sessionDate = localKey(now);
      persistFlow();
    }
  }
  function histRecord(history){
    ensureSession();
    let rec = history.find(r => r.date === flow.sessionDate);
    if(!rec){
      rec = { date: flow.sessionDate, weekday: new Date(flow.sessionStart).getDay(), finishedAll: false, open: true, entries: [], stageStats: [], sessions: [] };
      history.push(rec);
    }
    if(!rec.sessions) rec.sessions = [];
    if(!rec.stageStats) rec.stageStats = [];
    rec.open = true;
    return rec;
  }
  function histSession(rec){
    let ss = rec.sessions.find(x => x.id === flow.sessionId);
    if(!ss){
      ss = { id: flow.sessionId, start: flow.sessionStart, end: flow.sessionStart, minutes: 0, closed: false };
      rec.sessions.push(ss);
    }
    return ss;
  }
  function saveHist(history){
    history.sort((a, b) => (a.date < b.date ? -1 : 1));
    while(history.length > 300) history.shift();
    saveHistory(history);
  }
  function subjAgg(rec, entry){
    const isRev = entry.kind === 'review';
    let a = rec.entries.find(e => e.agg && e.kind === entry.kind && (isRev || e.variantId === entry.variantId));
    if(!a){
      const base = (!isRev && typeof CATALOG !== 'undefined' && CATALOG[entry.variantId]) ? CATALOG[entry.variantId].name : entry.displayName;
      a = { kind: entry.kind, variantId: isRev ? null : entry.variantId, displayName: base, minutes: 0, stages: {}, parts: [], partTasks: {},
            tasksTotal: 0, tasksDone: 0, agg: true };
      rec.entries.push(a);
    }
    return a;
  }
  function setPartTasks(a, partIndex, c){
    a.partTasks[partIndex] = c;
    a.tasksTotal = 0; a.tasksDone = 0;
    Object.values(a.partTasks).forEach(v => { a.tasksTotal += v.total; a.tasksDone += v.done; });
  }
  function countTasks(entry){
    let total = 0, done = 0;
    if(entry.kind === 'subject'){
      const d = ensureVariant(subjectDataKey(entry.variantId, entry.partIndex));
      (entry.activeStages || []).forEach(st => {
        const list = d.tasks[st.id] || [];
        total += list.length; done += list.filter(t => t.done).length;
      });
    } else if(entry.kind === 'review'){
      const d = ensureReviewData(reviewDataKey(entry.partIndex));
      total = d.tasks.length; done = d.tasks.filter(t => t.done).length;
    }
    return { total, done };
  }

  // بداية اليوم = بداية فترة جديدة
  const origStartDayFlow = startDayFlow;
  startDayFlow = function(){
    const r = origStartDayFlow.apply(this, arguments);
    try{
      flow.sessionId = null; ensureSession();
      const history = loadHistory(), rec = histRecord(history); histSession(rec); saveHist(history);
      persistFlow();
    }catch(e){ console.warn('session start', e); }
    return r;
  };
  getOrCreateOpenTodayRecord = histRecord;
  recordEntryToHistory = function(){};
  recordStageStatToHistory = function(){};

  closeStageLog = function(endTs){
    if(!flow.currentStageKey) return;
    const meta = flow.currentStageMeta;
    const minutes = round1(netMs(flow.currentStageStart, endTs) / 60000);
    const stat = { variantId: meta.variantId, partIndex: meta.partIndex, stageId: meta.stageId, minutes };
    const entry = flow.subjects.find(s => s.kind === 'subject' && s.variantId === meta.variantId && s.partIndex === meta.partIndex);
    try{
      const history = loadHistory(), rec = histRecord(history), ss = histSession(rec);
      rec.stageStats.push(Object.assign({}, stat, { sid: flow.sessionId }));
      const a = subjAgg(rec, entry || { kind: 'subject', variantId: meta.variantId, displayName: meta.variantId });
      a.minutes = round1(a.minutes + minutes);
      a.stages[meta.stageId] = round1((a.stages[meta.stageId] || 0) + minutes);
      if(a.parts.indexOf(meta.partIndex) < 0) a.parts.push(meta.partIndex);
      if(entry) setPartTasks(a, meta.partIndex, countTasks(entry));
      ss.minutes = round1(ss.minutes + minutes); ss.end = Date.now();
      saveHist(history);
    }catch(e){ console.warn('stage log', e); }
    flow.currentStageKey = null; flow.currentStageStart = null; flow.currentStageMeta = null;
  };

  closeEntryLog = function(index, endTs){
    if(index == null || index < 0) return;
    if(flow.entryStats[index]) return; // اتقفلت قبل كده
    const entry = flow.subjects[index];
    const startTs = flow.entryStarts[index];
    if(!entry || startTs == null) return;
    const wall = endTs - startTs;
    const mins = entry.kind === 'break' ? wall : netMs(startTs, endTs);
    const c = countTasks(entry);
    flow.entryStats[index] = { kind: entry.kind, variantId: entry.variantId || null, partIndex: entry.partIndex,
      displayName: entry.displayName, minutes: Math.max(0, Math.round(mins / 60000)), tasksTotal: c.total, tasksDone: c.done };
    if(entry.kind !== 'subject' && entry.kind !== 'review') return;
    try{
      const history = loadHistory(), rec = histRecord(history), ss = histSession(rec);
      const a = subjAgg(rec, entry);
      if(a.parts.indexOf(entry.partIndex) < 0) a.parts.push(entry.partIndex);
      setPartTasks(a, entry.partIndex, c);
      if(entry.kind === 'review'){ // المراجعة مفيهاش مراحل، فوقتها بيتسجل مع قفل الخانة
        const m = round1(mins / 60000);
        a.minutes = round1(a.minutes + m); ss.minutes = round1(ss.minutes + m);
      }
      ss.end = Date.now();
      saveHist(history);
    }catch(e){ console.warn('entry log', e); }
  };

  finalizeDaySession = function(finishedAll){
    closeStageLog(Date.now());
    closeEntryLog(flow.loggedIndex, Date.now());
    try{
      ensureSession();
      const history = loadHistory();
      const rec = history.find(r => r.date === flow.sessionDate);
      if(rec){
        const ss = (rec.sessions || []).find(x => x.id === flow.sessionId);
        if(ss){ ss.end = Date.now(); ss.closed = true; ss.finishedAll = !!finishedAll; }
        rec.open = (rec.sessions || []).some(x => !x.closed);
        rec.finishedAll = !!finishedAll;
        saveHist(history);
      }
    }catch(e){ console.warn('finalize', e); }
  };

  /* ---------- تغيير المسار (مصلّح) ---------- */
  const rerouteConfirmNew = rerouteConfirmBtn.cloneNode(true);
  rerouteConfirmBtn.replaceWith(rerouteConfirmNew);
  rerouteConfirmNew.addEventListener('click', () => {
    if(!flow) return;
    if(flow.phase !== 'main'){
      rerouteModal.classList.add('hidden-view');
      UI.toast({ icon: '⏳', duration: 4500, message: 'مينفعش تغيّر المسار وانت في راحة أو صلاة. استنى لما ترجع للمذاكرة.' });
      return;
    }
    if(flow.rerouteUsesLeft != null && flow.rerouteUsesLeft <= 0) return;
    // نشيل أي مادة اتخلصت من الخطة المؤقتة بعد ما النافذة اتفتحت (نسخة النافذة ممكن تكون قديمة)
    const doneIds = new Set(dayPlan.filter(d => d.completed).map(d => d.instanceId));
    const plan = rerouteTempPlan.filter(d => !doneIds.has(d.instanceId));
    if(plan.length === 0){
      UI.toast({ icon: '⚠️', duration: 4000, message: 'الخطة الجديدة فاضية. ضيف مادة واحدة على الأقل.' });
      return;
    }

    // نقفل المادة/المرحلة الشغالة وتتسجل (بوقتها الصافي)
    closeStageLog(Date.now());
    closeEntryLog(flow.loggedIndex, Date.now());

    dayPlan = dayPlan.filter(d => d.completed).concat(plan);
    persistDayPlan();

    const named = withDisplayNames(plan);
    flow.subjects = named.map(({ item, displayName }) => ({
      kind: item.kind,
      instanceId: item.instanceId,
      variantId: item.kind === 'subject' ? item.variantId : null,
      partIndex: item.partIndex,
      displayName,
      activeStages: item.kind === 'subject' ? STAGES.filter(s => !item.hiddenStages.includes(s.id)) : null,
      durationMin: item.kind === 'break' ? (item.durationMin || 5) : null,
    }));
    flow.subjectIndex = 0;
    flow.stageIndex = 0;
    flow.loggedIndex = -1;
    // دول بيتسجلوا بترتيب المكان في اليوم، فلازم يتصفّروا مع القايمة الجديدة (ده كان سبب اللخبطة)
    flow.entryStarts = [];
    flow.entryStats = [];
    flow.currentStageKey = null;
    flow.currentStageStart = null;
    flow.currentStageMeta = null;
    flow.breakEndTime = null;
    ['breakInterval', 'prayerInterval', 'halfBreakInterval'].forEach(k => { if(flow[k]) clearInterval(flow[k]); });
    if(flow.rerouteUsesLeft == null) flow.rerouteUsesLeft = 3;
    flow.rerouteUsesLeft--;
    flow.planRev = (flow.planRev || 0) + 1; // الأجهزة التانية القديمة ما تقدرش ترجّع الخطة القديمة

    persistFlow();
    Store.flush();
    updateRerouteButtonState();
    rerouteModal.classList.add('hidden-view');
    renderStage();
    updateUtilityButtonsVisibility();
  });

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
  renderStage = function(){ const r = origRenderStage.apply(this, arguments); injectPlatforms(); updateUtilityButtonsVisibility(); return r; };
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
    const inRev = incoming.planRev || 0, myRev = flow.planRev || 0;
    if(inRev < myRev){ // جهاز قديم كتب فوق خطة أحدث: نثبّت نسختنا ونرجّعها
      persistFlow(); Store.flush(); return;
    }
    const structural = inRev !== myRev || STRUCTURAL.some(k => incoming[k] !== flow[k]) ||
                       JSON.stringify(incoming.subjects) !== JSON.stringify(flow.subjects);
    if(structural){
      if(inRev !== myRev) rerouteModal.classList.add('hidden-view'); // المسار اتغيّر من جهاز تاني
      stopTimers(flow); resumeFlowIfAny();
    }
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
  /* ---------- 4) عدّاد النقاط جوا يوم المذاكرة ---------- */
  const pts = document.createElement('div');
  pts.className = 'flow-points';
  pts.id = 'flowPoints';
  pts.innerHTML = '<div class="fp-top"><span class="fp-star">⭐</span><b class="fp-num">0</b><span class="fp-label">نقطة</span><span class="fp-state"></span></div>' +
                  '<div class="fp-bar"><i></i></div><div class="fp-note"></div>';
  flowTopbar.querySelector('.flow-topbar-main').after(pts);
  let lastPts = App.points();

  /* التليفون بس: زرار عائم تحت على الجنب التاني (جنب زرار الصندوق) بيفتح قايمة النقاط والإحصائيات في نص الشاشة */
  const isPhone = App.isPhone();
  let fab = null, pmBox = null, pmBody = null;
  const fmtMin = m => m < 60 ? `${m} د` : (m % 60 ? `${Math.floor(m / 60)}س ${m % 60}د` : `${Math.floor(m / 60)}س`);
  if(isPhone){
    fab = document.createElement('button');
    fab.className = 'lostbox-btn points-fab hidden-view';
    fab.id = 'pointsFab';
    fab.title = 'نقاطك';
    fab.innerHTML = '<span>⭐</span>';
    pmBox = document.createElement('div');
    pmBox.className = 'modal-overlay hidden-view';
    pmBox.id = 'pointsModal';
    pmBox.innerHTML = '<div class="modal-card points-modal"><button class="modal-close" type="button">×</button>' +
                      '<div class="modal-title">نقاطك</div><div id="pointsModalBody"></div></div>';
    document.body.append(fab, pmBox);
    pmBody = pmBox.querySelector('#pointsModalBody');
    fab.addEventListener('click', () => { pmBox.classList.remove('hidden-view'); paintPoints(); });
    pmBox.querySelector('.modal-close').addEventListener('click', () => pmBox.classList.add('hidden-view'));
    pmBox.addEventListener('click', e => { if(e.target === pmBox) pmBox.classList.add('hidden-view'); });
  }
  function pointsBodyHtml(total, mins, counting){
    let hist = [];
    try{ hist = JSON.parse(Store.getItem(HISTORY_KEY) || '[]'); }catch(e){}
    const today = new Date().toISOString().slice(0, 10);
    const entries = hist.filter(r => r.date === today).flatMap(r => r.entries || [])
      .filter(e => e.kind === 'subject' || e.kind === 'review');
    const todayMin = entries.reduce((s, e) => s + e.minutes, 0);
    const rows = entries.map(e =>
      `<div class="pm-row"><span>${App.esc(e.displayName)}</span><span>${fmtMin(e.minutes)}${e.tasksTotal ? ` · ${e.tasksDone}/${e.tasksTotal}` : ''}</span></div>`).join('');
    return `<div class="pm-num">${total}</div>
      <div class="pm-sub">نقطة · ${counting ? '⏱ بيتحسب دلوقتي' : '⏸ واقف'}</div>
      <div class="fp-bar" style="margin:12px 0 4px"><i style="width:${Math.min(100, mins / 60 * 100)}%"></i></div>
      <div class="fp-note">${Math.floor(mins)} / 60 دقيقة للـ 10 نقاط الجايين</div>
      <div class="pm-stats">
        <div class="pm-row"><span>إجمالي وقت المذاكرة المحسوب</span><b>${fmtMin(App.profile.study_minutes || 0)}</b></div>
        <div class="pm-row"><span>ذاكرت النهاردة (مواد خلصت)</span><b>${fmtMin(todayMin)}</b></div>
      </div>
      ${rows ? `<div class="pm-title">مواد النهاردة</div>${rows}` : '<div class="fp-note" style="margin-top:12px">لسه مخلصتش مادة النهاردة</div>'}`;
  }
  function paintFab(mins, total, counting){
    if(!isPhone) return;
    fab.classList.toggle('hidden-view', !flow);
    fab.style.setProperty('--pct', Math.min(100, mins / 60 * 100) + '%');
    if(!flow) pmBox.classList.add('hidden-view');
    if(!pmBox.classList.contains('hidden-view')) pmBody.innerHTML = pointsBodyHtml(total, mins, counting);
  }


  function isCounting(){
    if(!flow || flow.phase !== 'main') return false;
    const e = flow.subjects[flow.subjectIndex];
    return !!e && (e.kind === 'subject' || e.kind === 'review');
  }
  function celebrate(diff, total){
    pts.classList.remove('pop'); void pts.offsetWidth; pts.classList.add('pop');
    UI.toast({ icon: '🎉', duration: 5000, message: `زوّدت ${diff} نقاط! مجموعك دلوقتي ${total} نقطة.` });
    const r = pts.getBoundingClientRect();
    burstConfetti(document, r.left + r.width / 2, r.top + r.height / 2);
  }
  function paintPoints(){
    const total = App.points(), counting = isCounting();
    const mins = ((App.profile.study_minutes || 0) % 60) + (counting ? Math.min(pending, 59999) / 60000 : 0);
    pts.querySelector('.fp-num').textContent = total;
    pts.querySelector('.fp-bar i').style.width = Math.min(100, mins / 60 * 100) + '%';
    pts.querySelector('.fp-note').textContent = `${Math.floor(mins)} / 60 دقيقة للـ 10 نقاط الجايين`;
    pts.querySelector('.fp-state').textContent = counting ? '⏱ بيتحسب' : '⏸ واقف';
    pts.classList.toggle('idle', !counting);
    if(total > lastPts) celebrate(total - lastPts, total);
    lastPts = total;
    paintFab(mins, total, counting);
  }
  setInterval(paintPoints, 1000);
  document.addEventListener('profile-changed', paintPoints);
  paintPoints();
})();
