/* stats-page.js — صفحة الإحصائيات (نسخة محدّثة من stats.js، بتتحمل بعد App.boot)
   الجديد: مواد كل المراحل الدراسية، قسم "النهاردة"، "جاري الآن" لليوم الشغال، وتحديث لحظي من الأجهزة التانية */

const HISTORY_KEY = 'almansa_history_v1';

/* أسماء وألوان المواد: كل مواد التصنيفات + المفاتيح القديمة (رياضيات أونلاين/سنتر) */
const SUBJECT_INFO = Object.assign(
  Object.fromEntries(Object.entries(CATALOG).map(([id, c]) => [id, { name: c.name, seal: c.seal }])),
  {
    math_online: { name:'الرياضيات (أونلاين)', seal:'#7A1F33' },
    math_center: { name:'الرياضيات (سنتر)',    seal:'#7A1F33' },
    review:      { name:'مراجعة',              seal:'#7FA666' },
  }
);

const WEEKDAY_NAMES = ['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];

/* "مضغوطة بزيادة" = at least this many times, averaging at least this much
   more than the person's own overall normal session length */
const BUSY_RATIO = 1.3;
const MIN_OCCURRENCES = 3;
const MIN_BASELINE_SAMPLES = 5;

function loadHistory(){
  try{ return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; }
  catch(e){ return []; }
}

function fmtMinutes(mins){
  if(mins < 60) return `${mins} د`;
  const h = Math.floor(mins/60), m = mins%60;
  return m ? `${h}س ${m}د` : `${h}س`;
}

function fmtDate(dateStr){
  const d = new Date(dateStr + 'T00:00:00');
  const day = WEEKDAY_NAMES[d.getDay()];
  return `${day} ${d.getDate()}/${d.getMonth()+1}`;
}

/* ============================================================ */

const history = loadHistory();
const emptyState = document.getElementById('emptyState');
const statsBody = document.getElementById('statsBody');
const hadData = history.length > 0;

if(history.length === 0){
  emptyState.classList.remove('hidden-view');
} else {
  statsBody.classList.remove('hidden-view');
  renderAlerts();
  renderToday();
  renderWeekSubjects();
  renderWeekdayPattern();
  renderRecentDays();
  document.getElementById('allWeeksBtn').addEventListener('click', toggleAllWeeks);
}

/* ---------------- النهاردة (بتتحسب أول ما كل مادة تخلص) ---------------- */
function renderToday(){
  const d = new Date().toISOString().slice(0, 10);
  const rows = computeSubjectAgg(history.filter(r => r.date === d));
  const sec = document.getElementById('todaySection');
  sec.classList.toggle('hidden-view', rows.length === 0);
  if(rows.length) buildSubjectCards(document.getElementById('todayCards'), rows);
}

/* ---------------- تنبيهات: مادة مضغوطة بزيادة عن المعتاد ---------------- */
function renderAlerts(){
  const section = document.getElementById('alertsSection');
  const list = document.getElementById('alertsList');
  list.innerHTML = '';

  const subjectEntries = [];
  history.forEach(rec => rec.entries.forEach(e => { if(e.kind === 'subject') subjectEntries.push(e); }));

  if(subjectEntries.length < MIN_BASELINE_SAMPLES){
    section.classList.add('hidden-view');
    return;
  }

  const baselineAvg = subjectEntries.reduce((s,e) => s + e.minutes, 0) / subjectEntries.length;

  const perSubject = {};
  subjectEntries.forEach(e => {
    if(!perSubject[e.variantId]) perSubject[e.variantId] = { count:0, minutes:0 };
    perSubject[e.variantId].count++;
    perSubject[e.variantId].minutes += e.minutes;
  });

  const flagged = Object.entries(perSubject)
    .map(([variantId, v]) => ({ variantId, count: v.count, avg: v.minutes / v.count }))
    .filter(r => r.count >= MIN_OCCURRENCES && r.avg >= baselineAvg * BUSY_RATIO)
    .sort((a,b) => b.avg - a.avg);

  if(flagged.length === 0){
    section.classList.add('hidden-view');
    return;
  }

  section.classList.remove('hidden-view');
  flagged.forEach(f => {
    const info = SUBJECT_INFO[f.variantId] || { name: f.variantId };
    const pctOver = Math.round((f.avg / baselineAvg - 1) * 100);
    const item = document.createElement('div');
    item.className = 'alert-item';
    item.innerHTML = `⚠️ <b>${info.name}</b> بتاخد وقت أطول من المعتاد عندك — بتخلص في المتوسط <b>${fmtMinutes(Math.round(f.avg))}</b>، مقابل متوسطك العام <b>${fmtMinutes(Math.round(baselineAvg))}</b> (زيادة ${pctOver}%) على مدار ${f.count} مرة.`;
    list.appendChild(item);
  });
}

/* ---------------- تجميع مشترك لأي مجموعة أيام (بيُستخدم في أسبوع آخر 7 أيام وفي أي أسبوع محدد) ---------------- */
function computeSubjectAgg(records){
  const agg = {};
  records.forEach(rec => {
    rec.entries.forEach(e => {
      if(e.kind === 'break') return;
      const key = e.kind === 'review' ? 'review' : e.variantId;
      if(!agg[key]) agg[key] = { count:0, minutes:0, tasksTotal:0, tasksDone:0, stage1Minutes:0, stage1Count:0, stage3Minutes:0, stage3Count:0 };
      agg[key].count++;
      agg[key].minutes += e.minutes;
      agg[key].tasksTotal += e.tasksTotal;
      agg[key].tasksDone += e.tasksDone;
    });
    (rec.stageStats || []).forEach(s => {
      const key = s.variantId;
      if(!agg[key]) return; // ماده اتسجل ليها وقت مرحلة بس مافيهاش entry (نادر) — تجاهلها
      if(s.stageId === 1){ agg[key].stage1Minutes += s.minutes; agg[key].stage1Count++; }
      if(s.stageId === 3){ agg[key].stage3Minutes += s.minutes; agg[key].stage3Count++; }
    });
  });
  return Object.entries(agg)
    .map(([key, v]) => ({ key, ...v, info: SUBJECT_INFO[key] || { name:key, seal:'#A9C98C' } }))
    .sort((a,b) => b.minutes - a.minutes);
}

function buildSubjectCards(container, rows){
  container.innerHTML = '';
  if(rows.length === 0){
    container.innerHTML = '<p class="section-note">مفيش نشاط مسجل في الفترة دي.</p>';
    return;
  }
  const maxMinutes = rows[0].minutes;

  rows.forEach((r, idx) => {
    const isBusiest = idx === 0 && rows.length > 1 && r.minutes > 0;
    const isCalmest = idx === rows.length - 1 && rows.length > 1 && r.minutes < maxMinutes;
    const pct = r.tasksTotal > 0 ? Math.round((r.tasksDone / r.tasksTotal) * 100) : null;
    const avgStage1 = r.stage1Count > 0 ? Math.round(r.stage1Minutes / r.stage1Count) : null;
    const avgStage3 = r.stage3Count > 0 ? Math.round(r.stage3Minutes / r.stage3Count) : null;

    const card = document.createElement('div');
    card.className = 'stat-card';
    card.style.setProperty('--card-seal', r.info.seal);
    card.innerHTML = `
      ${isBusiest ? '<span class="stat-card-badge busy">الأكثر ضغطًا 🔥</span>' : ''}
      ${isCalmest ? '<span class="stat-card-badge calm">الأكثر راحة 🌿</span>' : ''}
      <div class="stat-card-name">${r.info.name}</div>
      <div class="stat-card-rows">
        <div>عدد المرات: <b>${r.count}</b></div>
        <div>إجمالي الوقت: <b>${fmtMinutes(r.minutes)}</b></div>
        <div>متوسط الوقت للمرة: <b>${fmtMinutes(Math.round(r.minutes / r.count))}</b></div>
        ${avgStage1 !== null ? `<div>متوسط وقت الشرح: <b>${fmtMinutes(avgStage1)}</b></div>` : ''}
        ${avgStage3 !== null ? `<div>متوسط وقت المذاكرة: <b>${fmtMinutes(avgStage3)}</b></div>` : ''}
        ${pct !== null ? `<div>التاسكات المخلصة: <b>${r.tasksDone}/${r.tasksTotal}</b> (${pct}%)</div>` : ''}
      </div>
      ${pct !== null ? `<div class="stat-progress"><div class="stat-progress-fill" style="width:${pct}%"></div></div>` : ''}
    `;
    container.appendChild(card);
  });
}

/* ---------------- المواد آخر 7 أيام ---------------- */
function renderWeekSubjects(){
  const today = new Date(); today.setHours(0,0,0,0);
  const cutoff = new Date(today); cutoff.setDate(cutoff.getDate() - 6);

  const weekRecords = history.filter(r => new Date(r.date + 'T00:00:00') >= cutoff);
  const rows = computeSubjectAgg(weekRecords);

  document.getElementById('weekNote').textContent = weekRecords.length
    ? `بناءً على ${weekRecords.length} يوم مسجل في آخر أسبوع`
    : 'مفيش أيام مسجلة في آخر 7 أيام لسه.';

  buildSubjectCards(document.getElementById('subjectCards'), rows);
}

/* ---------------- جميع الأسابيع: تقسيم الأرشيف كله لأسابيع 7 أيام من أول يوم مسجل ---------------- */
function getWeekBuckets(){
  if(history.length === 0) return [];
  const sortedDates = history.map(r => r.date).sort();
  const projectStart = new Date(sortedDates[0] + 'T00:00:00');
  const today = new Date(); today.setHours(0,0,0,0);
  const totalDays = Math.floor((today - projectStart) / 86400000);
  const weekCount = Math.floor(totalDays / 7) + 1;

  const weeks = [];
  for(let i = 0; i < weekCount; i++){
    const start = new Date(projectStart); start.setDate(start.getDate() + i*7);
    const end = new Date(start); end.setDate(end.getDate() + 6);
    weeks.push({ start, end });
  }
  return weeks;
}

function weekLabel(w){
  const fmt = d => `${d.getDate()}/${d.getMonth()+1}`;
  return `${fmt(w.start)} – ${fmt(w.end)}`;
}

function recordsInWeek(w){
  const startStr = w.start.toISOString().slice(0,10);
  const endStr = w.end.toISOString().slice(0,10);
  return history.filter(r => r.date >= startStr && r.date <= endStr);
}

function toggleAllWeeks(){
  const wrap = document.getElementById('weekTabsWrap');
  wrap.classList.toggle('hidden-view');
  if(!wrap.classList.contains('hidden-view') && !wrap.dataset.built){
    buildWeekTabs();
    wrap.dataset.built = '1';
  }
}

function buildWeekTabs(){
  const weeks = getWeekBuckets().reverse(); // الأحدث الأول
  const tabsEl = document.getElementById('weekTabs');
  const resultsEl = document.getElementById('weekTabResults');
  tabsEl.innerHTML = '';

  weeks.forEach((w, i) => {
    const btn = document.createElement('button');
    btn.className = 'week-tab' + (i === 0 ? ' active' : '');
    btn.textContent = weekLabel(w);
    btn.addEventListener('click', () => {
      tabsEl.querySelectorAll('.week-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      buildSubjectCards(resultsEl, computeSubjectAgg(recordsInWeek(w)));
    });
    tabsEl.appendChild(btn);
  });

  if(weeks.length) buildSubjectCards(resultsEl, computeSubjectAgg(recordsInWeek(weeks[0])));
}

/* ---------------- نمط أيام الأسبوع ---------------- */
function renderWeekdayPattern(){
  const agg = Array.from({length:7}, () => ({ count:0, minutes:0 }));

  history.forEach(rec => {
    const total = rec.entries.reduce((s,e) => s + (e.kind === 'break' ? 0 : e.minutes), 0);
    agg[rec.weekday].count++;
    agg[rec.weekday].minutes += total;
  });

  const rows = agg.map((v, idx) => ({
    idx, count: v.count, avg: v.count ? Math.round(v.minutes / v.count) : 0,
  }));

  const withData = rows.filter(r => r.count > 0);
  const maxAvg = Math.max(1, ...withData.map(r => r.avg));
  const busiestIdx = withData.length > 1 ? withData.reduce((a,b) => b.avg > a.avg ? b : a).idx : -1;
  const calmestIdx = withData.length > 1 ? withData.reduce((a,b) => b.avg < a.avg ? b : a).idx : -1;

  const container = document.getElementById('weekdayBars');
  container.innerHTML = '';

  rows.forEach(r => {
    const row = document.createElement('div');
    row.className = 'stat-bar-row' + (r.idx === busiestIdx ? ' top' : '') + (r.idx === calmestIdx ? ' low' : '');
    const widthPct = r.count ? Math.max(4, Math.round((r.avg / maxAvg) * 100)) : 0;
    row.innerHTML = `
      <span class="stat-bar-label">${WEEKDAY_NAMES[r.idx]}</span>
      <span class="stat-bar-track"><span class="stat-bar-fill" style="width:${widthPct}%"></span></span>
      <span class="stat-bar-value">${r.count ? fmtMinutes(r.avg) + ' متوسط' : 'مفيش بيانات'}</span>
    `;
    container.appendChild(row);
  });
}

/* ---------------- آخر الأيام ---------------- */
function renderRecentDays(){
  const totals = history.map(r => r.entries.reduce((s,e) => s + (e.kind === 'break' ? 0 : e.minutes), 0));
  const avgAll = totals.reduce((a,b) => a+b, 0) / totals.length;

  const recent = [...history].sort((a,b) => b.date.localeCompare(a.date)).slice(0, 14);
  const container = document.getElementById('recentList');
  container.innerHTML = '';

  recent.forEach(rec => {
    const totalMinutes = rec.entries.reduce((s,e) => s + (e.kind === 'break' ? 0 : e.minutes), 0);
    const tasksTotal = rec.entries.reduce((s,e) => s + e.tasksTotal, 0);
    const tasksDone = rec.entries.reduce((s,e) => s + e.tasksDone, 0);

    let tag = 'mid', tagLabel = 'متوسط';
    if(totalMinutes >= avgAll * 1.2){ tag = 'busy'; tagLabel = 'يوم مضغوط'; }
    else if(totalMinutes <= avgAll * 0.8){ tag = 'calm'; tagLabel = 'يوم مرتاح'; }

    const status = rec.open ? ' · جاري الآن ⏱' : (rec.finishedAll ? ' · يوم كامل ✅' : ' · وقف بدري ⏳');
    const row = document.createElement('div');
    row.className = 'stat-recent-row';
    row.innerHTML = `
      <span class="stat-recent-date">${fmtDate(rec.date)}</span>
      <span class="stat-recent-meta">
        ${fmtMinutes(totalMinutes)} إجمالي
        ${tasksTotal > 0 ? ` · ${tasksDone}/${tasksTotal} تاسك` : ''}
        ${status}
      </span>
      <span class="stat-recent-tag ${tag}">${tagLabel}</span>
    `;
    container.appendChild(row);
  });
}

/* ---------------- تحديث لحظي لما مادة تخلص (من نفس الجهاز أو من جهاز تاني) ---------------- */
function refreshStats(){
  const fresh = loadHistory();
  history.length = 0;
  fresh.forEach(r => history.push(r));
  if(!history.length) return;
  emptyState.classList.add('hidden-view');
  statsBody.classList.remove('hidden-view');
  renderAlerts(); renderToday(); renderWeekSubjects(); renderWeekdayPattern(); renderRecentDays();
  const wrap = document.getElementById('weekTabsWrap');
  delete wrap.dataset.built;
  if(!wrap.classList.contains('hidden-view')){ buildWeekTabs(); wrap.dataset.built = '1'; }
  if(!hadData && !refreshStats.attached){
    document.getElementById('allWeeksBtn').addEventListener('click', toggleAllWeeks);
    refreshStats.attached = true;
  }
}
Store.onRemote(key => { if(key === HISTORY_KEY) refreshStats(); });
