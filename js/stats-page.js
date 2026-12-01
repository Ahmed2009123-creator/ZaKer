/* stats-page.js — صفحة الإحصائيات (بتتحمل بعد stats-core.js)
   كل الحساب والعرض في StatsCore (مشترك مع صفحة متابعة ولي الأمر). هنا بس ربط الصفحة والتحديث اللحظي. */
const HISTORY_KEY = 'almansa_history_v1';

function loadHistory(){
  try{ return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; }
  catch(e){ return []; }
}

const history = loadHistory();
const emptyState = document.getElementById('emptyState');
const statsBody = document.getElementById('statsBody');
const $ = id => document.getElementById(id);
let weeksBound = false;

function toggle(id, show){ $(id).classList.toggle('hidden-view', !show); }

function renderAll(){
  const today = StatsCore.todayCardsHtml(history);
  toggle('todaySection', !!today);
  $('todayCards').innerHTML = today;

  const hl = StatsCore.highlightsHtml(history);
  toggle('highlightsSection', !!hl);
  $('highlightsBox').innerHTML = hl;

  const al = StatsCore.alertsHtml(history);
  toggle('alertsSection', !!al);
  $('alertsList').innerHTML = al;

  const weekRecs = StatsCore.lastDaysRecords(history, 7);
  $('weekNote').textContent = weekRecs.length ? `بناءً على ${weekRecs.length} يوم مسجل في آخر أسبوع` : 'مفيش أيام مسجلة في آخر 7 أيام لسه.';
  $('subjectCards').innerHTML = StatsCore.subjectCardsHtml(StatsCore.computeSubjectAgg(weekRecs));

  $('weekdayBars').innerHTML = StatsCore.weekdayHtml(history);
  $('recentList').innerHTML = StatsCore.recentDaysHtml(history, 14);

  const wrap = $('weekTabsWrap');
  delete wrap.dataset.built;
  if(!wrap.classList.contains('hidden-view')){ buildWeekTabs(); wrap.dataset.built = '1'; }
}

function toggleAllWeeks(){
  const wrap = $('weekTabsWrap');
  wrap.classList.toggle('hidden-view');
  if(!wrap.classList.contains('hidden-view') && !wrap.dataset.built){ buildWeekTabs(); wrap.dataset.built = '1'; }
}

function buildWeekTabs(){
  const weeks = StatsCore.weekBuckets(history).reverse(); // الأحدث الأول
  const tabsEl = $('weekTabs'), resultsEl = $('weekTabResults');
  tabsEl.innerHTML = '';
  const show = w => { resultsEl.innerHTML = StatsCore.subjectCardsHtml(StatsCore.computeSubjectAgg(StatsCore.recordsInWeek(history, w))); };
  weeks.forEach((w, i) => {
    const btn = document.createElement('button');
    btn.className = 'week-tab' + (i === 0 ? ' active' : '');
    btn.textContent = StatsCore.weekLabel(w);
    btn.addEventListener('click', () => {
      tabsEl.querySelectorAll('.week-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active'); show(w);
    });
    tabsEl.appendChild(btn);
  });
  if(weeks.length) show(weeks[0]);
}

function bindOnce(){
  if(weeksBound) return;
  $('allWeeksBtn').addEventListener('click', toggleAllWeeks);
  weeksBound = true;
}

if(history.length === 0){
  emptyState.classList.remove('hidden-view');
} else {
  statsBody.classList.remove('hidden-view');
  renderAll(); bindOnce();
}

/* تحديث لحظي لما مرحلة تخلص أو يوم يبدأ/يخلص (من نفس الجهاز أو من جهاز تاني) */
function refreshStats(){
  const fresh = loadHistory();
  history.length = 0;
  fresh.forEach(r => history.push(r));
  if(!history.length) return;
  emptyState.classList.add('hidden-view');
  statsBody.classList.remove('hidden-view');
  renderAll(); bindOnce();
}
Store.onRemote(key => { if(key === HISTORY_KEY) refreshStats(); });
