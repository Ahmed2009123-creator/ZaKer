/* stats-core.js — منطق وعرض الإحصائيات المشترك بين صفحة الإحصائيات (الطالب) وصفحة متابعة ولي الأمر.
   شكل سجل اليوم (history record):
   { date: 'YYYY-MM-DD' (تاريخ بداية اليوم بتوقيت الجهاز), open, finishedAll,
     entries: [{ kind:'subject'|'review', variantId, minutes, stages:{1:د,2:د,..}, parts:[..], tasksTotal, tasksDone, agg:true }],
     stageStats: [...], sessions: [{ id, start, end, minutes, closed, finishedAll }] }
   السجلات القديمة (قبل تحديث 15) فيها entries بدل aggregate وبدون sessions، والكود هنا بيتعامل مع الشكلين. */
const StatsCore = (() => {
  const SUBJECT_INFO = Object.assign(
    Object.fromEntries(Object.entries(CATALOG).map(([id, c]) => [id, { name: c.name, seal: c.seal }])),
    { math_online: { name: 'الرياضيات (أونلاين)', seal: '#7A1F33' }, math_center: { name: 'الرياضيات (سنتر)', seal: '#7A1F33' },
      review: { name: 'مراجعة', seal: '#7FA666' } });
  const info = k => SUBJECT_INFO[k] || { name: k, seal: '#A9C98C' };
  const WEEKDAY_NAMES = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const BUSY_RATIO = 1.3, MIN_OCCURRENCES = 3, MIN_BASELINE_SAMPLES = 5;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const pad = n => String(n).padStart(2, '0');
  const localKey = (d = new Date()) => { d = d instanceof Date ? d : new Date(d); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const parseKey = k => new Date(k + 'T00:00:00');
  const fmtMinutes = m => { m = Math.round(m || 0); if(m < 60) return `${m} د`; const h = Math.floor(m / 60), r = m % 60; return r ? `${h}س ${r}د` : `${h}س`; };
  const fmtDate = k => { const d = parseKey(k); return `${WEEKDAY_NAMES[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`; };
  const fmtTime = ts => new Date(ts).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit' });
  const weekdayOf = rec => parseKey(rec.date).getDay();

  const entriesOf = rec => (rec.entries || []).filter(e => e.kind !== 'break');
  const recTotal = rec => entriesOf(rec).reduce((s, e) => s + (e.minutes || 0), 0);
  const partsOf = e => (Array.isArray(e.parts) && e.parts.length) ? e.parts.length : 1;

  /* ---------- تجميع المواد لأي مجموعة أيام ---------- */
  function computeSubjectAgg(records){
    const agg = {};
    records.forEach(rec => {
      const hasNew = (rec.entries || []).some(e => e.stages);
      entriesOf(rec).forEach(e => {
        const key = e.kind === 'review' ? 'review' : e.variantId;
        const a = agg[key] || (agg[key] = { count: 0, minutes: 0, tasksTotal: 0, tasksDone: 0, stage1Minutes: 0, stage1Count: 0, stage3Minutes: 0, stage3Count: 0 });
        a.count += partsOf(e); a.minutes += e.minutes || 0;
        a.tasksTotal += e.tasksTotal || 0; a.tasksDone += e.tasksDone || 0;
        if(e.stages){
          if(e.stages[1] > 0){ a.stage1Minutes += e.stages[1]; a.stage1Count += partsOf(e); }
          if(e.stages[3] > 0){ a.stage3Minutes += e.stages[3]; a.stage3Count += partsOf(e); }
        }
      });
      if(!hasNew) (rec.stageStats || []).forEach(s => {
        const a = agg[s.variantId]; if(!a) return;
        if(s.stageId === 1){ a.stage1Minutes += s.minutes; a.stage1Count++; }
        if(s.stageId === 3){ a.stage3Minutes += s.minutes; a.stage3Count++; }
      });
    });
    return Object.entries(agg).map(([key, v]) => ({ key, ...v, info: info(key) })).sort((a, b) => b.minutes - a.minutes);
  }

  function subjectCardsHtml(rows){
    if(!rows.length) return '<p class="section-note">مفيش نشاط مسجل في الفترة دي.</p>';
    const max = rows[0].minutes;
    return rows.map((r, idx) => {
      const busiest = idx === 0 && rows.length > 1 && r.minutes > 0;
      const calmest = idx === rows.length - 1 && rows.length > 1 && r.minutes < max;
      const pct = r.tasksTotal > 0 ? Math.round(r.tasksDone / r.tasksTotal * 100) : null;
      const a1 = r.stage1Count > 0 ? Math.round(r.stage1Minutes / r.stage1Count) : null;
      const a3 = r.stage3Count > 0 ? Math.round(r.stage3Minutes / r.stage3Count) : null;
      return `<div class="stat-card" style="--card-seal:${esc(r.info.seal)}">
        ${busiest ? '<span class="stat-card-badge busy">الأكثر ضغطًا 🔥</span>' : ''}${calmest ? '<span class="stat-card-badge calm">الأكثر راحة 🌿</span>' : ''}
        <div class="stat-card-name">${esc(r.info.name)}</div>
        <div class="stat-card-rows">
          <div>عدد المرات: <b>${r.count}</b></div>
          <div>إجمالي الوقت: <b>${fmtMinutes(r.minutes)}</b></div>
          <div>متوسط الوقت للمرة: <b>${fmtMinutes(r.minutes / Math.max(1, r.count))}</b></div>
          ${a1 !== null ? `<div>متوسط وقت الشرح: <b>${fmtMinutes(a1)}</b></div>` : ''}
          ${a3 !== null ? `<div>متوسط وقت المذاكرة: <b>${fmtMinutes(a3)}</b></div>` : ''}
          ${pct !== null ? `<div>التاسكات المخلصة: <b>${r.tasksDone}/${r.tasksTotal}</b> (${pct}%)</div>` : ''}
        </div>
        ${pct !== null ? `<div class="stat-progress"><div class="stat-progress-fill" style="width:${pct}%"></div></div>` : ''}
      </div>`;
    }).join('');
  }

  /* ---------- النهاردة: كل مادة بتظهر أول ما تخلص مرحلة منها (حتى لو مش كل المراحل) ---------- */
  const STAGE_NAMES = { 1: 'الشرح', 2: 'التلخيص', 3: 'مذاكرة بالورق والقلم', 4: 'الحل' };
  function todayRows(history, key = localKey()){ return computeSubjectAgg(history.filter(r => r.date === key)); }
  function todayCardsHtml(history, key = localKey()){
    const recs = history.filter(r => r.date === key);
    const rows = computeSubjectAgg(recs);
    if(!rows.length) return '';
    const stageMin = {};
    recs.forEach(rec => entriesOf(rec).forEach(e => {
      if(!e.stages) return;
      const k = e.kind === 'review' ? 'review' : e.variantId;
      const m = stageMin[k] || (stageMin[k] = {});
      Object.entries(e.stages).forEach(([sid, mm]) => { m[sid] = (m[sid] || 0) + mm; });
    }));
    return subjectCardsHtml(rows)
      + `<div class="sc-stagelist">${rows.filter(r => stageMin[r.key]).map(r => `
        <div class="sc-stagerow"><b>${esc(r.info.name)}</b>${Object.keys(stageMin[r.key]).sort().map(sid =>
          `<span class="sc-stage">${esc(STAGE_NAMES[sid] || 'مرحلة ' + sid)}: ${fmtMinutes(stageMin[r.key][sid])}</span>`).join('')}</div>`).join('')}</div>`;
  }

  /* ---------- تنبيهات: مادة بتاخد وقت أطول من المعتاد (المقارنة بالجزء الواحد) ---------- */
  function alertsList(history){
    const ents = [];
    history.forEach(rec => entriesOf(rec).forEach(e => { if(e.kind === 'subject') ents.push(e); }));
    const totalN = ents.reduce((s, e) => s + partsOf(e), 0);
    if(totalN < MIN_BASELINE_SAMPLES) return [];
    const base = ents.reduce((s, e) => s + (e.minutes || 0), 0) / totalN;
    const per = {};
    ents.forEach(e => { const p = per[e.variantId] || (per[e.variantId] = { n: 0, m: 0 }); p.n += partsOf(e); p.m += e.minutes || 0; });
    return Object.entries(per).map(([variantId, v]) => ({ variantId, count: v.n, avg: v.m / v.n, base }))
      .filter(r => r.count >= MIN_OCCURRENCES && r.avg >= base * BUSY_RATIO).sort((a, b) => b.avg - a.avg);
  }
  const alertsHtml = history => alertsList(history).map(f =>
    `<div class="alert-item">⚠️ <b>${esc(info(f.variantId).name)}</b> بتاخد وقت أطول من المعتاد — بتخلص في المتوسط <b>${fmtMinutes(f.avg)}</b>، مقابل المتوسط العام <b>${fmtMinutes(f.base)}</b> (زيادة ${Math.round((f.avg / f.base - 1) * 100)}%) على مدار ${f.count} مرة.</div>`).join('');

  /* ---------- أكتر/أريح مادة وأكتر/أريح يوم ---------- */
  function highlights(history){
    const subj = computeSubjectAgg(history).filter(r => r.minutes > 0);
    const days = history.map(r => ({ rec: r, total: recTotal(r) })).filter(d => d.total > 0);
    const out = [];
    if(subj.length > 1){
      const s = subj, b = s[0], c = s[s.length - 1];
      out.push({ cls: 'busy', icon: '🔥', title: 'أكتر مادة مضغوطة', main: b.info.name, sub: `إجمالي ${fmtMinutes(b.minutes)} · متوسط ${fmtMinutes(b.minutes / Math.max(1, b.count))} للمرة` });
      out.push({ cls: 'calm', icon: '🌿', title: 'أريح مادة', main: c.info.name, sub: `إجمالي ${fmtMinutes(c.minutes)} · متوسط ${fmtMinutes(c.minutes / Math.max(1, c.count))} للمرة` });
    }
    if(days.length > 1){
      const b = days.reduce((a, d) => d.total > a.total ? d : a), c = days.reduce((a, d) => d.total < a.total ? d : a);
      out.push({ cls: 'busy', icon: '🔥', title: 'أكتر يوم مضغوط', main: fmtDate(b.rec.date), sub: `${fmtMinutes(b.total)} مذاكرة` });
      out.push({ cls: 'calm', icon: '🌿', title: 'أريح يوم', main: fmtDate(c.rec.date), sub: `${fmtMinutes(c.total)} مذاكرة` });
    }
    return out;
  }
  const highlightsHtml = history => {
    const h = highlights(history);
    return h.length ? `<div class="sc-highlights">${h.map(x => `<div class="sc-hl ${x.cls}"><span>${x.icon} ${esc(x.title)}</span><b>${esc(x.main)}</b><small>${esc(x.sub)}</small></div>`).join('')}</div>` : '';
  };

  /* ---------- الأسابيع ---------- */
  function weekBuckets(history){
    if(!history.length) return [];
    const first = parseKey(history.map(r => r.date).sort()[0]);
    const today = parseKey(localKey());
    const count = Math.floor(Math.round((today - first) / 86400000) / 7) + 1;
    const weeks = [];
    for(let i = 0; i < count; i++){
      const start = new Date(first); start.setDate(start.getDate() + i * 7);
      const end = new Date(start); end.setDate(end.getDate() + 6);
      weeks.push({ start, end });
    }
    return weeks;
  }
  const weekLabel = w => { const f = d => `${d.getDate()}/${d.getMonth() + 1}`; return `${f(w.start)} – ${f(w.end)}`; };
  const recordsInWeek = (history, w) => { const a = localKey(w.start), b = localKey(w.end); return history.filter(r => r.date >= a && r.date <= b); };
  function lastDaysRecords(history, n){ const c = new Date(); c.setHours(0, 0, 0, 0); c.setDate(c.getDate() - (n - 1)); const k = localKey(c); return history.filter(r => r.date >= k); }

  /* ---------- نمط أيام الأسبوع ---------- */
  function weekdayHtml(history){
    const agg = Array.from({ length: 7 }, () => ({ count: 0, minutes: 0 }));
    history.forEach(rec => { const i = weekdayOf(rec); agg[i].count++; agg[i].minutes += recTotal(rec); });
    const rows = agg.map((v, idx) => ({ idx, count: v.count, avg: v.count ? Math.round(v.minutes / v.count) : 0 }));
    const withData = rows.filter(r => r.count > 0);
    const maxAvg = Math.max(1, ...withData.map(r => r.avg));
    const busy = withData.length > 1 ? withData.reduce((a, b) => b.avg > a.avg ? b : a).idx : -1;
    const calm = withData.length > 1 ? withData.reduce((a, b) => b.avg < a.avg ? b : a).idx : -1;
    return rows.map(r => `<div class="stat-bar-row${r.idx === busy ? ' top' : ''}${r.idx === calm ? ' low' : ''}">
      <span class="stat-bar-label">${WEEKDAY_NAMES[r.idx]}</span>
      <span class="stat-bar-track"><span class="stat-bar-fill" style="width:${r.count ? Math.max(4, Math.round(r.avg / maxAvg * 100)) : 0}%"></span></span>
      <span class="stat-bar-value">${r.count ? fmtMinutes(r.avg) + ' متوسط' : 'مفيش بيانات'}</span></div>`).join('');
  }

  /* ---------- آخر الأيام: إجمالي الساعات جنب اسم اليوم + الفترات (بدأ/خلص/قعد قد إيه) ---------- */
  function sessionsHtml(rec){
    const ss = (rec.sessions || []).slice().sort((a, b) => a.start - b.start);
    if(!ss.length) return '';
    return `<div class="sc-sessions">${ss.map((s, i) => {
      const live = !s.closed && rec.open;
      const endTxt = s.closed ? `خلصت ${fmtTime(s.end)}` : (live ? 'شغالة دلوقتي ⏱' : `آخر نشاط ${fmtTime(s.end)}`);
      return `<div class="sc-session"><b>الفترة ${i + 1}</b><span>بدأت ${fmtTime(s.start)}</span><span>${endTxt}</span><span>ذاكر ${fmtMinutes(s.minutes)}</span></div>`;
    }).join('')}</div>`;
  }
  function recentDaysHtml(history, limit = 14){
    if(!history.length) return '';
    const totals = history.map(recTotal), avgAll = totals.reduce((a, b) => a + b, 0) / totals.length;
    return [...history].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit).map(rec => {
      const total = recTotal(rec);
      const tt = entriesOf(rec).reduce((s, e) => s + (e.tasksTotal || 0), 0), td = entriesOf(rec).reduce((s, e) => s + (e.tasksDone || 0), 0);
      let tag = 'mid', label = 'متوسط';
      if(total >= avgAll * 1.2){ tag = 'busy'; label = 'يوم مضغوط'; } else if(total <= avgAll * 0.8){ tag = 'calm'; label = 'يوم مرتاح'; }
      const n = (rec.sessions || []).length;
      const status = rec.open ? ' · جاري الآن ⏱' : (rec.finishedAll ? ' · يوم كامل ✅' : ' · وقف بدري ⏳');
      return `<div class="stat-recent-row sc-day">
        <span class="stat-recent-date">${fmtDate(rec.date)} <b class="sc-daytotal">${fmtMinutes(total)}</b>${n > 1 ? ` <i class="sc-plus">+${n} فترات</i>` : ''}</span>
        <span class="stat-recent-meta">${fmtMinutes(total)} إجمالي${tt > 0 ? ` · ${td}/${tt} تاسك` : ''}${status}</span>
        <span class="stat-recent-tag ${tag}">${label}</span>
        ${sessionsHtml(rec)}
      </div>`;
    }).join('');
  }

  return { SUBJECT_INFO, info, WEEKDAY_NAMES, esc, localKey, parseKey, fmtMinutes, fmtDate, fmtTime, recTotal, entriesOf,
    computeSubjectAgg, subjectCardsHtml, todayCardsHtml, alertsList, alertsHtml, highlights, highlightsHtml,
    weekBuckets, weekLabel, recordsInWeek, lastDaysRecords, weekdayHtml, recentDaysHtml, sessionsHtml };
})();
