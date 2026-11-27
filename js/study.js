/* ============================================================
   المنصه — data model
   ============================================================ */

const SUBJECTS = [
  { id:'arabic',    name:'اللغة العربية',     glyph:'ع', seal:'#A9C98C', tag:'نحو · بلاغة · نصوص' },
  { id:'math',      name:'الرياضيات',        glyph:'ر', seal:'#7A1F33', tag:'جبر · هندسة · تفاضل', hasVariants:true },
  { id:'english',   name:'اللغة الإنجليزية', glyph:'E', seal:'#C9A94A', tag:'Grammar · Vocab' },
  { id:'chemistry', name:'الكيمياء',         glyph:'ك', seal:'#6E9BC4', tag:'تفاعلات · معادلات' },
  { id:'physics',   name:'الفيزياء',         glyph:'ف', seal:'#B97A4A', tag:'قوانين · مسائل' },
];

const MATH_VARIANTS = [
  { id:'math_online', name:'الرياضيات (أونلاين)', seal:'#7A1F33' },
  { id:'math_center',  name:'الرياضيات (سنتر)',    seal:'#7A1F33' },
];

/* extra day-plan entries: no stages, no persistent tasks, no badge */
const EXTRAS = [
  { id:'break',  name:'فترة راحة', glyph:'☕', seal:'#C9A94A', kind:'break' },
  { id:'review', name:'مراجعة',    glyph:'↺', seal:'#7FA666', kind:'review' },
];

const ORDINALS = ['أول','تاني','تالت','رابع','خامس','سادس','سابع','تامن','تاسع','عاشر'];
function ordinalWord(n){ return ORDINALS[n-1] || `رقم ${n}`; }
function newInstanceId(){ return 'i'+Date.now()+Math.random().toString(16).slice(2); }

const STAGES = [
  { id:1, name:'الشرح' },
  { id:2, name:'التلخيص', link:{ label:'لخص موادك', url:'file:///C:/Users/DIDO6/OneDrive/Desktop/%D9%85%D9%84%D9%81%20%D8%A7%D8%AD%D9%85%D8%AF/Summaries/index.html' } },
  { id:3, name:'مذاكرة بالورق والقلم' },
  { id:4, name:'كتابة الأسئلة الصعبة', link:{ label:'اكتب اسألتك', url:'file:///C:/Users/DIDO6/OneDrive/Desktop/%D9%85%D9%84%D9%81%20%D8%A7%D8%AD%D9%85%D8%AF/Subjects/home.html' } },
];

const BRAINROT_MIN_MINUTES = 15;
const BRAINROT_MAX_MINUTES = 60;
const STORAGE_KEY = 'almansa_data_v1';
const DAYPLAN_KEY = 'almansa_dayplan_v1';

const ADHKAR_ITEMS = [
  `<span class="adhkar-heading">سُورَةُ الفَاتِحَةُ</span>
   <span class="adhkar-line">أَعُوذُ بِاللهِ مِنْ الشَّيْطَانِ الرَّجِيمِ</span>
   <span class="adhkar-line">بِسْمِ اللَّـهِ الرَّحْمَـٰنِ الرَّحِيمِ</span>
   <span class="adhkar-line">اللّهُ لاَ إِلَـهَ إِلاَّ هُوَ الْحَيُّ الْقَيُّومُ لاَ تَأْخُذُهُ سِنَةٌ وَلاَ نَوْمٌ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الأَرْضِ مَن ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلاَّ بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلاَ يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلاَّ بِمَا شَاء وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالأَرْضَ وَلاَ يَؤُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ</span>`,

  `<span class="adhkar-line">سُورَةُ الإخْلاص (ثلاث مرات)</span>`,

  `<span class="adhkar-line">سورة الفلق (ثلاث مرات)</span>`,

  `<span class="adhkar-line">سورة الناس (ثلاث مرات)</span>`,

  `<span class="adhkar-line">اللهم انت خلقتني انت تهديني وانت تطعمني وانت تسقيني وانت تميني وانت تحيني انك علي كل شئ قدير</span>
   <span class="adhkar-line">بِسـمِ اللهِ الذي لا يَضُـرُّ مَعَ اسمِـهِ شَيءٌ في الأرْضِ وَلا في السّمـاءِ وَهـوَ السّمـيعُ العَلـيم.(ثلاث مرات)</span>`,

  `<span class="adhkar-line">اللّهُـمَّ عافِـني في بَدَنـي ، اللّهُـمَّ عافِـني في سَمْـعي ، اللّهُـمَّ عافِـني في بَصَـري ، لا إلهَ إلاّ أَنْـتَ، اللّهُـمَّ إِنّـي أَعـوذُ بِكَ مِنَ الْكُـفر ، وَالفَـقْر ، وَأَعـوذُ بِكَ مِنْ عَذابِ القَـبْر ، لا إلهَ إلاّ أَنْـتَ.(ثلاث مرات)</span>`,

  `<span class="adhkar-line">اللهم إني أسألك العفو والعافية في الدنيا والآخرة اللهم إني أسألك العفو والعافية في ديني ودنياي وأهلي ومالي اللهم استر عورتي وأمن روعتي اللهم إحفظني من بين يدي ومن خلفي وعن يميني وعن شمالي ومن فوقي وأعوذ بعظمتك أن أغتال من تحتي</span>`,

  `<span class="adhkar-line">اللّهـمَّ أَنْتَ رَبِّـي لا إلهَ إلاّ أَنْتَ ، خَلَقْتَنـي وَأَنا عَبْـدُك ، وَأَنا عَلـى عَهْـدِكَ وَوَعْـدِكَ ما اسْتَـطَعت، أَعـوذُبِكَ مِنْ شَـرِّ ما صَنَـعْت ، أَبـوءُ لَـكَ بِنِعْـمَتِـكَ عَلَـيَّ وَأَبـوءُ بِذَنْـبي فَاغْفـِرْ لي فَإِنَّـهُ لا يَغْـفِرُ الذُّنـوبَ إِلاّ أَنْتَ.</span>`,

  `<span class="adhkar-line">يَا حَيُّ يَا قيُّومُ بِرَحْمَتِكَ أسْتَغِيثُ أصْلِحْ لِي شَأنِي كُلَّهُ وَلاَ تَكِلْنِي إلَى نَفْسِي طَـرْفَةَ عَيْنٍ.</span>`,

  `<span class="adhkar-line">رَضيـتُ بِاللهِ رَبَّـاً وَبِالإسْلامِ ديـناً وَبِمُحَـمَّدٍ صلى الله عليه وسلم نَبِيّـاً.(ثلاث مرات)</span>`,

  `<span class="adhkar-line">حَسْبِـيَ اللّهُ لا إلهَ إلاّ هُوَ عَلَـيهِ تَوَكَّـلتُ وَهُوَ رَبُّ العَرْشِ العَظـيم.(سبع مرات)</span>`,

  `<span class="adhkar-line">اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ على نَبِيِّنَا مُحمَّد.(عشر مرات)</span>`,
];

function stageName(id){ return STAGES.find(s=>s.id===id).name; }

/* variant -> display info (name/seal) lookup, including math variants */
function variantInfo(id){
  if(id === 'math_online' || id === 'math_center'){
    return MATH_VARIANTS.find(v=>v.id===id);
  }
  return SUBJECTS.find(s=>s.id===id);
}

/* ============================================================
   Persistent storage: tasks + missed-stage counters per variant
   ============================================================ */

function loadData(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  }catch(e){ return {}; }
}
function saveData(data){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
let DATA = loadData();

function ensureVariant(dataKey){
  if(!DATA[dataKey]){
    DATA[dataKey] = { tasks:{1:[],2:[],3:[],4:[]} };
    saveData(DATA);
  }
  return DATA[dataKey];
}

function ensureReviewData(dataKey){
  if(!DATA[dataKey]){
    DATA[dataKey] = { tasks: [] };
    saveData(DATA);
  }
  return DATA[dataKey];
}

/* every day-plan instance gets its own storage key based on variant + part number,
   so "arabic جزء اول" and "arabic جزء تاني" are tracked completely separately */
function subjectDataKey(variantId, partIndex){ return `${variantId}::${partIndex}`; }
function reviewDataKey(partIndex){ return `review::${partIndex}`; }

function undoneCountForKey(dataKey){
  const d = DATA[dataKey];
  if(!d) return 0;
  let n = 0;
  STAGES.forEach(s => { n += d.tasks[s.id].filter(t=>!t.done).length; });
  return n;
}

function undoneCountForVariant(variantId){
  const prefix = variantId + '::';
  let n = 0;
  Object.keys(DATA).forEach(k => { if(k.startsWith(prefix)) n += undoneCountForKey(k); });
  return n;
}

function reviewUndoneCount(dataKey){
  const d = DATA[dataKey];
  if(!d) return 0;
  return d.tasks.filter(t => !t.done).length;
}

/* ============================================================
   Day plan — persisted so leftover (unfinished) items and their order
   survive closing/reopening the app or the day timing out.
   each item: { instanceId, kind, variantId?, partIndex, hiddenStages?, completed? }
   ============================================================ */
function loadDayPlan(){
  try{
    const raw = localStorage.getItem(DAYPLAN_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return parsed.filter(it => !it.completed);
  }catch(e){ return []; }
}
function persistDayPlan(){
  localStorage.setItem(DAYPLAN_KEY, JSON.stringify(dayPlan));
}
let dayPlan = loadDayPlan();

function nextPartIndexForIn(list, matchFn){
  const existing = list.filter(matchFn).map(it => it.partIndex || 0);
  return existing.length ? Math.max(...existing) + 1 : 1;
}
function nextPartIndexFor(matchFn){ return nextPartIndexForIn(dayPlan, matchFn); }
let editingVariantId = null;

/* ============================================================
   DOM refs
   ============================================================ */
const sideList      = document.getElementById('sideList');
const dayList        = document.getElementById('dayList');
const dayEmptyMsg    = document.getElementById('dayEmptyMsg');
const startDayBtn    = document.getElementById('startDayBtn');
const shell          = document.querySelector('.shell');

const editPanel   = document.getElementById('editPanel');
const editTitle   = document.getElementById('editTitle');
const editStages  = document.getElementById('editStages');
const closeEditBtn= document.getElementById('closeEditBtn');

const mathModal        = document.getElementById('mathModal');
const mathModalOptions = document.getElementById('mathModalOptions');
const mathModalClose   = document.getElementById('mathModalClose');

const timeModal      = document.getElementById('timeModal');
const targetTimeInput = document.getElementById('targetTimeInput');
const confirmTimeBtn = document.getElementById('confirmTimeBtn');
const timeModalClose = document.getElementById('timeModalClose');

const dayFlow        = document.getElementById('dayFlow');
const flowTopbar     = document.getElementById('flowTopbar');
const flowRemaining  = document.getElementById('flowRemaining');
const miniWindowBtn  = document.getElementById('miniWindowBtn');
const salahBtn       = document.getElementById('salahBtn');
const halfBreakBtn   = document.getElementById('halfBreakBtn');
const sequenceBtn    = document.getElementById('sequenceBtn');
const giveUpBtn      = document.getElementById('giveUpBtn');
const rerouteBtn     = document.getElementById('rerouteBtn');
const flowStageWrap  = document.getElementById('flowStageWrap');

const endScreen  = document.getElementById('endScreen');
const endTitle   = document.getElementById('endTitle');
const endBody    = document.getElementById('endBody');
const endCloseBtn= document.getElementById('endCloseBtn');

const sequenceModal    = document.getElementById('sequenceModal');
const sequenceList     = document.getElementById('sequenceList');
const sequenceCloseBtn = document.getElementById('sequenceCloseBtn');

const rerouteModal      = document.getElementById('rerouteModal');
const rerouteCloseBtn   = document.getElementById('rerouteCloseBtn');
const rerouteAddRow     = document.getElementById('rerouteAddRow');
const rerouteList       = document.getElementById('rerouteList');
const rerouteConfirmBtn = document.getElementById('rerouteConfirmBtn');

const lostBoxBtn      = document.getElementById('lostBoxBtn');
const lostBoxModal    = document.getElementById('lostBoxModal');
const lostBoxCloseBtn = document.getElementById('lostBoxCloseBtn');
const lostBoxClock    = document.getElementById('lostBoxClock');
const lostBoxBar      = document.getElementById('lostBoxBar');
const lostBoxStatus   = document.getElementById('lostBoxStatus');
const toastStack      = document.getElementById('toastStack');

/* ============================================================
   Render: left sidebar
   ============================================================ */
function renderSideList(){
  sideList.innerHTML = '';
  SUBJECTS.forEach(subj => {
    const el = document.createElement('div');
    el.className = 'side-item';
    el.style.setProperty('--seal', subj.seal);
    el.innerHTML = `
      <span class="side-item-glyph">${subj.glyph}</span>
      <span class="side-item-name">${subj.name}</span>
    `;
    el.addEventListener('click', () => onSubjectPick(subj));
    sideList.appendChild(el);
  });

  const divider = document.createElement('div');
  divider.className = 'side-hint';
  divider.style.margin = '2px 4px';
  divider.textContent = 'أقسام إضافية';
  sideList.appendChild(divider);

  EXTRAS.forEach(extra => {
    const el = document.createElement('div');
    el.className = 'side-item';
    el.style.setProperty('--seal', extra.seal);
    el.innerHTML = `
      <span class="side-item-glyph">${extra.glyph}</span>
      <span class="side-item-name">${extra.name}</span>
    `;
    el.addEventListener('click', () => addExtraInstance(extra.kind));
    sideList.appendChild(el);
  });
}

function onSubjectPick(subj){
  if(subj.hasVariants){
    openMathModal();
  } else {
    addSubjectInstance(subj.id);
  }
}

function openMathModal(){
  mathModalOptions.innerHTML = '';
  MATH_VARIANTS.forEach(v => {
    const btn = document.createElement('button');
    btn.className = 'modal-option-btn';
    btn.textContent = v.name;
    btn.addEventListener('click', () => {
      addSubjectInstance(v.id);
      mathModal.classList.add('hidden-view');
    });
    mathModalOptions.appendChild(btn);
  });
  mathModal.classList.remove('hidden-view');
}
mathModalClose.addEventListener('click', () => mathModal.classList.add('hidden-view'));

/* ============================================================
   Day builder (center): add / reorder / remove
   ============================================================ */
function addSubjectInstance(variantId){
  const partIndex = nextPartIndexFor(it => it.kind === 'subject' && it.variantId === variantId);
  dayPlan.push({ instanceId: newInstanceId(), kind:'subject', variantId, partIndex, hiddenStages: [] });
  renderDayList();
  renderSideList();
}
function addExtraInstance(kind){
  const partIndex = nextPartIndexFor(it => it.kind === kind);
  const item = { instanceId: newInstanceId(), kind, partIndex };
  if(kind === 'break') item.durationMin = 5;
  dayPlan.push(item);
  renderDayList();
}

function removeFromDayPlan(instanceId){
  dayPlan = dayPlan.filter(d => d.instanceId !== instanceId);
  renderDayList();
  renderSideList();
}

/* group dayPlan items to compute (جزء اول / فترة راحة 2 / ...) suffixes.
   partIndex is fixed at creation time — it doesn't shift if items are reordered or a sibling is deleted. */
function groupKey(item){ return item.kind === 'subject' ? item.variantId : item.kind; }

function computeDisplayName(item, groupCount){
  if(item.kind === 'subject'){
    const info = variantInfo(item.variantId);
    return groupCount <= 1 ? info.name : `${info.name} (جزء ${ordinalWord(item.partIndex)})`;
  }
  if(item.kind === 'break'){
    return groupCount <= 1 ? 'فترة راحة' : `فترة راحة ${item.partIndex}`;
  }
  if(item.kind === 'review'){
    return groupCount <= 1 ? 'مراجعة' : `مراجعة (جزء ${ordinalWord(item.partIndex)})`;
  }
}

function withDisplayNames(list){
  const groupCounts = {};
  list.forEach(item => {
    const k = groupKey(item);
    groupCounts[k] = (groupCounts[k] || 0) + 1;
  });
  return list.map(item => ({ item, displayName: computeDisplayName(item, groupCounts[groupKey(item)]) }));
}

function itemSeal(item){
  if(item.kind === 'subject') return variantInfo(item.variantId).seal;
  return EXTRAS.find(e => e.kind === item.kind).seal;
}

function renderDayList(){
  persistDayPlan();
  // لو الماده اللي بتتعدل اتشالت من اليوم، منطقة التعديل ترجع فاضية
  if(editingVariantId && !dayPlan.some(d => d.instanceId === editingVariantId)) clearEditPanel();
  dayList.innerHTML = '';
  if(dayPlan.length === 0){
    dayEmptyMsg.style.display = '';
    dayList.appendChild(dayEmptyMsg);
    startDayBtn.disabled = true;
    return;
  }
  startDayBtn.disabled = false;

  const named = withDisplayNames(dayPlan);

  named.forEach(({item, displayName}, idx) => {
    const seal = itemSeal(item);
    const li = document.createElement('li');
    li.className = 'day-build-item' + (item.instanceId === editingVariantId ? ' editing' : '');
    li.draggable = true;
    li.dataset.instanceId = item.instanceId;

    const stagesTag = item.kind === 'subject' && item.hiddenStages.length
      ? `${4-item.hiddenStages.length}/4 مراحل`
      : (item.kind === 'break' ? `${item.durationMin || 5} دقيقة` : '');

    let accumulated = 0;
    if(item.kind === 'subject') accumulated = undoneCountForKey(subjectDataKey(item.variantId, item.partIndex));
    else if(item.kind === 'review') accumulated = reviewUndoneCount(reviewDataKey(item.partIndex));

    li.innerHTML = `
      <span class="order-no" style="--day-color:${seal}">${idx+1}</span>
      <span class="item-name">${displayName}</span>
      <span class="item-tag">${stagesTag}</span>
      ${accumulated > 0 ? `<span class="item-accum-badge" title="تاسكات متراكمة">${accumulated}</span>` : ''}
      <span class="item-actions">
        <button class="item-action-btn edit-btn" title="تعديل">✎</button>
        <button class="item-action-btn delete-btn" title="حذف من اليوم">✕</button>
      </span>
    `;

    li.addEventListener('dragstart', e => {
      li.classList.add('dragging');
      e.dataTransfer.setData('text/plain', item.instanceId);
    });
    li.addEventListener('dragend', () => li.classList.remove('dragging'));
    li.addEventListener('dragover', e => { e.preventDefault(); li.classList.add('drag-over'); });
    li.addEventListener('dragleave', () => li.classList.remove('drag-over'));
    li.addEventListener('drop', e => {
      e.preventDefault();
      li.classList.remove('drag-over');
      const draggedId = e.dataTransfer.getData('text/plain');
      reorderDayPlan(draggedId, item.instanceId);
    });

    const editBtn = li.querySelector('.edit-btn');
    if(editBtn) editBtn.addEventListener('click', () => openEditPanel(item.instanceId));
    li.querySelector('.delete-btn').addEventListener('click', () => removeFromDayPlan(item.instanceId));

    dayList.appendChild(li);
  });
}

function reorderDayPlan(draggedInstanceId, targetInstanceId){
  if(draggedInstanceId === targetInstanceId) return;
  const fromIdx = dayPlan.findIndex(d => d.instanceId === draggedInstanceId);
  const toIdx   = dayPlan.findIndex(d => d.instanceId === targetInstanceId);
  if(fromIdx === -1 || toIdx === -1) return;
  const [moved] = dayPlan.splice(fromIdx, 1);
  dayPlan.splice(toIdx, 0, moved);
  renderDayList();
}

/* ============================================================
   Edit panel: toggle stages for today + manage persistent tasks
   ============================================================ */
function openEditPanel(instanceId){
  const planItem = dayPlan.find(d => d.instanceId === instanceId);
  if(!planItem) return;
  editingVariantId = instanceId;
  editPanel.classList.remove('is-empty');
  shell.classList.add('with-edit');
  renderDayList(); // عشان يتعلّم العنصر اللي بيتعدل

  if(planItem.kind === 'break'){
    openBreakEditPanel(planItem);
    return;
  }
  if(planItem.kind === 'review'){
    openReviewEditPanel(planItem.partIndex);
    return;
  }

  const variantId = planItem.variantId;
  const dataKey = subjectDataKey(variantId, planItem.partIndex);
  const info = variantInfo(variantId);
  const groupCount = dayPlan.filter(d => d.kind === 'subject' && d.variantId === variantId).length;
  editTitle.textContent = groupCount > 1 ? `${info.name} (جزء ${ordinalWord(planItem.partIndex)})` : info.name;
  editStages.innerHTML = '';

  STAGES.forEach(stage => {
    const included = !planItem.hiddenStages.includes(stage.id);
    const block = document.createElement('div');
    block.className = 'edit-stage-block' + (included ? '' : ' stage-off');
    block.style.setProperty('--stage-color', info.seal);

    block.innerHTML = `
      <div class="edit-stage-head" style="--stage-color:${info.seal}">
        <span class="edit-stage-title">${stage.name}</span>
        <label class="stage-toggle">
          <input type="checkbox" ${included ? 'checked' : ''} data-stage="${stage.id}">
          <span class="track"></span>
        </label>
      </div>
      <div class="tasks-block">
        <div class="tasks-label">تاسكات فرعية</div>
        <div class="task-add-row">
          <input type="text" placeholder="اكتب تاسك جديد..." data-add-input="${stage.id}">
          <label class="important-toggle">
            <input type="checkbox" data-add-important="${stage.id}">
            <span class="box"></span>
          </label>
          <button class="task-add-btn" style="--stage-color:${info.seal}" data-add-btn="${stage.id}">إضافة</button>
        </div>
        <div class="custom-task-list" data-list="${stage.id}"></div>
      </div>
    `;
    editStages.appendChild(block);
  });

  // toggle handlers
  editStages.querySelectorAll('.stage-toggle input').forEach(chk => {
    chk.addEventListener('change', () => {
      const stageId = parseInt(chk.dataset.stage, 10);
      if(chk.checked){
        planItem.hiddenStages = planItem.hiddenStages.filter(id => id !== stageId);
      } else {
        planItem.hiddenStages.push(stageId);
      }
      chk.closest('.edit-stage-block').classList.toggle('stage-off', !chk.checked);
      renderDayList();
    });
  });

  // add-task handlers
  editStages.querySelectorAll('[data-add-btn]').forEach(btn => {
    btn.addEventListener('click', () => {
      const stageId = btn.dataset.addBtn;
      const input = editStages.querySelector(`[data-add-input="${stageId}"]`);
      const importantChk = editStages.querySelector(`[data-add-important="${stageId}"]`);
      const text = input.value.trim();
      if(!text) return;
      const d = ensureVariant(dataKey);
      d.tasks[stageId].push({ id: 't'+Date.now()+Math.random().toString(16).slice(2), text, important: importantChk.checked, done:false });
      saveData(DATA);
      input.value = '';
      importantChk.checked = false;
      renderTaskList(dataKey, stageId);
      renderDayList();
    });
  });

  STAGES.forEach(stage => renderTaskList(dataKey, stage.id));

  shell.classList.add('with-edit');
  editPanel.classList.remove('hidden-view');
}

function openBreakEditPanel(planItem){
  editTitle.textContent = 'مدة فترة الراحة';
  const current = planItem.durationMin || 5;
  editStages.innerHTML = `
    <div class="edit-stage-block">
      <div class="edit-stage-head" style="--stage-color:#C9A94A">
        <span class="edit-stage-title">اختار المدة (من 5 لـ 15 دقيقة)</span>
      </div>
      <div class="tasks-block">
        <div class="break-duration-row">
          <input type="range" id="breakDurationRange" min="5" max="15" step="1" value="${current}">
          <span id="breakDurationLabel">${current} دقيقة</span>
        </div>
      </div>
    </div>
  `;
  const range = document.getElementById('breakDurationRange');
  const label = document.getElementById('breakDurationLabel');
  range.addEventListener('input', () => {
    const val = parseInt(range.value, 10);
    planItem.durationMin = val;
    label.textContent = `${val} دقيقة`;
    renderDayList();
  });

  shell.classList.add('with-edit');
  editPanel.classList.remove('hidden-view');
}

function openReviewEditPanel(partIndex){
  editTitle.textContent = 'مراجعة';
  editStages.innerHTML = `
    <div class="edit-stage-block">
      <div class="edit-stage-head" style="--stage-color:#7FA666">
        <span class="edit-stage-title">تاسكات المراجعة</span>
      </div>
      <div class="tasks-block">
        <div class="tasks-label">تاسكات</div>
        <div class="task-add-row">
          <input type="text" placeholder="اكتب تاسك جديد..." data-review-add-input>
          <label class="important-toggle">
            <input type="checkbox" data-review-add-important>
            <span class="box"></span>
          </label>
          <button class="task-add-btn" style="--stage-color:#7FA666" id="reviewAddBtn">إضافة</button>
        </div>
        <div class="custom-task-list" id="reviewTaskList"></div>
      </div>
    </div>
  `;

  document.getElementById('reviewAddBtn').addEventListener('click', () => {
    const input = editStages.querySelector('[data-review-add-input]');
    const importantChk = editStages.querySelector('[data-review-add-important]');
    const text = input.value.trim();
    if(!text) return;
    const d = ensureReviewData(reviewDataKey(partIndex));
    d.tasks.push({ id: 't'+Date.now()+Math.random().toString(16).slice(2), text, important: importantChk.checked, done:false });
    saveData(DATA);
    input.value = '';
    importantChk.checked = false;
    renderReviewTaskList(partIndex);
    renderDayList();
  });

  renderReviewTaskList(partIndex);
  shell.classList.add('with-edit');
  editPanel.classList.remove('hidden-view');
}

function renderReviewTaskList(partIndex){
  const container = document.getElementById('reviewTaskList');
  if(!container) return;
  const d = ensureReviewData(reviewDataKey(partIndex));
  container.innerHTML = '';
  if(d.tasks.length === 0){
    container.innerHTML = '<div class="no-tasks-msg">مفيش تاسكات لسه</div>';
    return;
  }
  d.tasks.forEach(t => {
    const row = document.createElement('div');
    row.className = 'custom-task' + (t.important ? ' important' : '') + (t.done ? ' done' : '');
    row.innerHTML = `
      <span class="step-check ${t.done ? 'checked' : ''}"></span>
      <span class="custom-task-text">${t.text}</span>
      ${t.important ? '<span class="custom-task-flag">مهم</span>' : ''}
      <button class="custom-task-del">حذف</button>
    `;
    row.querySelector('.step-check').addEventListener('click', () => {
      t.done = !t.done;
      saveData(DATA);
      renderReviewTaskList(partIndex);
      renderDayList();
    });
    row.querySelector('.custom-task-del').addEventListener('click', () => {
      d.tasks = d.tasks.filter(x => x.id !== t.id);
      saveData(DATA);
      renderReviewTaskList(partIndex);
      renderDayList();
    });
    container.appendChild(row);
  });
}

function renderTaskList(dataKey, stageId){
  const container = editStages.querySelector(`[data-list="${stageId}"]`);
  if(!container) return;
  const d = ensureVariant(dataKey);
  const tasks = d.tasks[stageId];
  container.innerHTML = '';
  if(tasks.length === 0){
    container.innerHTML = '<div class="no-tasks-msg">مفيش تاسكات لسه</div>';
    return;
  }
  tasks.forEach(t => {
    const row = document.createElement('div');
    row.className = 'custom-task' + (t.important ? ' important' : '') + (t.done ? ' done' : '');
    row.innerHTML = `
      <span class="step-check ${t.done ? 'checked' : ''}"></span>
      <span class="custom-task-text">${t.text}</span>
      ${t.important ? '<span class="custom-task-flag">مهم</span>' : ''}
      <button class="custom-task-del">حذف</button>
    `;
    row.querySelector('.step-check').addEventListener('click', () => {
      t.done = !t.done;
      saveData(DATA);
      renderTaskList(dataKey, stageId);
      renderDayList();
    });
    row.querySelector('.custom-task-del').addEventListener('click', () => {
      d.tasks[stageId] = d.tasks[stageId].filter(x => x.id !== t.id);
      saveData(DATA);
      renderTaskList(dataKey, stageId);
      renderDayList();
    });
    container.appendChild(row);
  });
}

/* بترجّع منطقة التعديل لحالة "اختر مادة لتعدلها" */
function clearEditPanel(){
  editingVariantId = null;
  editStages.innerHTML = '';
  editTitle.textContent = '';
  editPanel.classList.add('is-empty');
  shell.classList.remove('with-edit');
}

closeEditBtn.addEventListener('click', () => {
  clearEditPanel();
  renderDayList();
});

/* سحب ماده من قايمة اليوم وإفلاتها على منطقة التعديل = نفس دوسة زرار ✎ */
editPanel.addEventListener('dragover', e => {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  editPanel.classList.add('drop-target');
});
editPanel.addEventListener('dragleave', e => {
  if(!editPanel.contains(e.relatedTarget)) editPanel.classList.remove('drop-target');
});
editPanel.addEventListener('drop', e => {
  e.preventDefault();
  editPanel.classList.remove('drop-target');
  const draggedId = e.dataTransfer.getData('text/plain');
  if(draggedId) openEditPanel(draggedId);
});

/* ============================================================
   Start the day: ask target finish time
   ============================================================ */
startDayBtn.addEventListener('click', () => {
  if(dayPlan.length === 0) return;
  targetTimeInput.value = '';
  timeModal.classList.remove('hidden-view');
});
timeModalClose.addEventListener('click', () => timeModal.classList.add('hidden-view'));

const PREP_BUFFER_MINUTES = 20; // 15 دقيقة علاج تعفن + وقت الأذكار

confirmTimeBtn.addEventListener('click', () => {
  if(!targetTimeInput.value) return;
  const [h, m] = targetTimeInput.value.split(':').map(Number);
  const target = new Date();
  target.setHours(h, m, 0, 0);
  if(target.getTime() <= Date.now()){
    target.setDate(target.getDate() + 1); // اختار وقت فات النهاردة يبقا بكرة
  }
  target.setMinutes(target.getMinutes() + PREP_BUFFER_MINUTES); // وقت إضافي لعلاج التعفن والأذكار
  timeModal.classList.add('hidden-view');
  startDayFlow(target.getTime());
});

/* ============================================================
   The full day-run flow
   ============================================================ */
const FLOW_KEY = 'almansa_flow_v1';
let flow = null; // { subjects, subjectIndex, stageIndex, endTime, phase, brainrotEndTime, breakEndTime, adhkarIndex, ... }

function persistFlow(){
  try{
    if(!flow){ localStorage.removeItem(FLOW_KEY); return; }
    localStorage.setItem(FLOW_KEY, JSON.stringify(flow));
  }catch(e){ /* best effort */ }
}
function loadPersistedFlow(){
  try{
    const raw = localStorage.getItem(FLOW_KEY);
    return raw ? JSON.parse(raw) : null;
  }catch(e){ return null; }
}
function fmtClock(totalSec){
  const m = Math.floor(totalSec/60), s = totalSec%60;
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

const PRAYER_SECONDS = 10 * 60;
const PRAYER_COOLDOWN_MS = 2 * 60 * 60 * 1000;
const HALFBREAK_SECONDS = 30 * 60;
const HALFBREAK_COOLDOWN_MS = 3 * 60 * 60 * 1000;
const LOSTBOX_TOTAL_MS = 60 * 60 * 1000; // صندوق الوقت الضائع: ساعة واحدة

function startDayFlow(endTime){
  const named = withDisplayNames(dayPlan);
  flow = {
    subjects: named.map(({item, displayName}) => ({
      kind: item.kind,
      instanceId: item.instanceId,
      variantId: item.kind === 'subject' ? item.variantId : null,
      partIndex: item.partIndex,
      displayName,
      activeStages: item.kind === 'subject' ? STAGES.filter(s => !item.hiddenStages.includes(s.id)) : null,
      durationMin: item.kind === 'break' ? (item.durationMin || 5) : null,
    })),
    subjectIndex: 0,
    stageIndex: 0,
    endTime,
    phase: 'brainrot', // 'brainrot' | 'adhkar' | 'main' | 'break' | 'prayer' | 'halfbreak'
    brainrotEndTime: null,
    brainrotMin: BRAINROT_MIN_MINUTES,
    breakEndTime: null,
    adhkarIndex: 0,
    entryStarts: [],
    entryStats: [],
    loggedIndex: -1,
    stageStats: [],
    currentStageKey: null,
    currentStageStart: null,
    currentStageMeta: null,
    prayerEndTime: null,
    prayerAvailableAt: 0, // متاحة من أول اليوم
    rerouteUsesLeft: 3,
    previousPhaseBeforePrayer: null,
    halfBreakEndTime: null,
    previousPhaseBeforeHalfBreak: null,
    halfBreakAvailableAt: 0, // متاحة من أول اليوم
    lostBoxMs: LOSTBOX_TOTAL_MS,
    lostBoxLastTs: null,
    lostBoxNotified: false,
  };
  persistFlow();
  dayFlow.classList.remove('hidden-view');
  lostBoxBtn.classList.remove('hidden-view');
  renderLostBox();
  // التايمر بيمشي عادي طول الوقت، من ساعة ما اليوم يبدأ (شامل علاج التعفن والأذكار)
  flowTopbar.classList.remove('hidden-view');
  startMainTimer();
  updateUtilityButtonsVisibility();
  renderBrainrot();
}

/* لو الصفحة اتقفلت أو عمل ريفريش وهو لسه جوا يوم شغال، نرجعه لنفس المكان بالظبط */
function resumeFlowIfAny(){
  const saved = loadPersistedFlow();
  if(!saved) return;
  flow = saved;
  // أرقام الـ intervals المحفوظة قديمة ومالهاش لازمة بعد الريفريش
  flow.timerInterval = flow.brainrotInterval = flow.breakInterval = flow.prayerInterval = flow.halfBreakInterval = null;
  if(flow.lostBoxMs == null){ flow.lostBoxMs = LOSTBOX_TOTAL_MS; flow.lostBoxLastTs = null; flow.lostBoxNotified = false; }

  dayFlow.classList.remove('hidden-view');
  flowTopbar.classList.remove('hidden-view');
  lostBoxBtn.classList.remove('hidden-view');

  // لو الصفحة اتقفلت وهو في نص راحة، نحسب اللي الصندوق غطاه قبل ما نفحص الوقت
  const breakEnd = currentBreakEndTs();
  if(breakEnd != null) drainLostBox(breakEnd);

  if(Date.now() >= flow.endTime){
    timeIsUp();
    return;
  }

  renderLostBox();
  updateRemainingLabel();
  updateUtilityButtonsVisibility();
  startMainTimer(); // التايمر الأساسي بقى شغال دايمًا، حتى في الراحة

  if(flow.phase === 'prayer') renderPrayerCard();
  else if(flow.phase === 'halfbreak') renderHalfBreakCard();
  else if(flow.phase === 'adhkar') renderAdhkarPage();
  else if(flow.phase === 'brainrot') renderBrainrot();
  else renderStage(); // 'main' أو 'break' (renderStage بتوجه لـ renderBreakCard لوحدها)
}

function markInstanceCompleted(instanceId){
  const it = dayPlan.find(d => d.instanceId === instanceId);
  if(it) it.completed = true;
}

/* ============================================================
   History log — recorded incrementally as each subject/review
   entry finishes (not batched at day's end), so stats.html shows
   fresh data even mid-day or if the day never gets a clean close.
   Each day gets one "open" record that entries get pushed into,
   until finalizeDaySession marks it closed.
   ============================================================ */
const HISTORY_KEY = 'almansa_history_v1';
function loadHistory(){
  try{ return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; }catch(e){ return []; }
}
function saveHistory(list){ localStorage.setItem(HISTORY_KEY, JSON.stringify(list)); }

function getOrCreateOpenTodayRecord(history){
  const todayStr = new Date().toISOString().slice(0, 10);
  let rec = history.find(r => r.date === todayStr && r.open);
  if(!rec){
    rec = { date: todayStr, weekday: new Date().getDay(), finishedAll: false, open: true, entries: [], stageStats: [] };
    history.push(rec);
  }
  return rec;
}

function recordEntryToHistory(entryStat){
  const history = loadHistory();
  getOrCreateOpenTodayRecord(history).entries.push(entryStat);
  while(history.length > 300) history.shift(); // حماية من التضخم بعد فترة طويلة
  saveHistory(history);
}

function recordStageStatToHistory(stat){
  const history = loadHistory();
  getOrCreateOpenTodayRecord(history).stageStats.push(stat);
  while(history.length > 300) history.shift();
  saveHistory(history);
}

function closeEntryLog(index, endTs){
  if(index == null || index < 0) return;
  if(flow.entryStats[index]) return; // already closed, don't double count
  const entry = flow.subjects[index];
  const startTs = flow.entryStarts[index];
  if(!entry || startTs == null) return;
  const minutes = Math.max(0, Math.round((endTs - startTs) / 60000));

  let tasksTotal = 0, tasksDone = 0;
  if(entry.kind === 'subject'){
    const d = ensureVariant(subjectDataKey(entry.variantId, entry.partIndex));
    (entry.activeStages || []).forEach(st => {
      const list = d.tasks[st.id] || [];
      tasksTotal += list.length;
      tasksDone += list.filter(t => t.done).length;
    });
  } else if(entry.kind === 'review'){
    const d = ensureReviewData(reviewDataKey(entry.partIndex));
    tasksTotal = d.tasks.length;
    tasksDone = d.tasks.filter(t => t.done).length;
  }

  const entryStat = {
    kind: entry.kind,
    variantId: entry.variantId || null,
    partIndex: entry.partIndex,
    displayName: entry.displayName,
    minutes, tasksTotal, tasksDone,
  };
  flow.entryStats[index] = entryStat;
  recordEntryToHistory(entryStat); // يتسجل فورًا، مش لازم اليوم يخلص الأول
}

/* closes out however long the user just spent on the current stage — used to
   track الشرح/مذاكرة durations separately, per subject */
function closeStageLog(endTs){
  if(!flow.currentStageKey) return;
  const meta = flow.currentStageMeta;
  const minutes = Math.max(0, Math.round((endTs - flow.currentStageStart) / 60000));
  const stat = { variantId: meta.variantId, partIndex: meta.partIndex, stageId: meta.stageId, minutes };
  flow.stageStats.push(stat);
  recordStageStatToHistory(stat);
  flow.currentStageKey = null;
  flow.currentStageStart = null;
  flow.currentStageMeta = null;
}

function finalizeDaySession(finishedAll){
  closeStageLog(Date.now());
  closeEntryLog(flow.loggedIndex, Date.now());
  const history = loadHistory();
  const todayStr = new Date().toISOString().slice(0, 10);
  const rec = history.find(r => r.date === todayStr && r.open);
  if(rec){
    rec.open = false;
    rec.finishedAll = !!finishedAll;
    saveHistory(history);
  }
}

function tickMainTimer(){
  // لو في راحة شغالة، نسحبها من الصندوق الأول عشان endTime يتمد قبل المقارنة
  const breakEnd = currentBreakEndTs();
  if(breakEnd != null) drainLostBox(breakEnd);

  const left = flow.endTime - Date.now();
  if(left <= 0){
    clearInterval(flow.timerInterval);
    timeIsUp();
    return;
  }
  updateRemainingLabel();
  updateUtilityButtonsVisibility();
}
function startMainTimer(){
  if(flow.timerInterval) clearInterval(flow.timerInterval);
  flow.timerInterval = setInterval(tickMainTimer, 1000);
}
function pauseMainTimer(){ if(flow.timerInterval) clearInterval(flow.timerInterval); }

function updateRemainingLabel(){
  const left = Math.max(0, flow.endTime - Date.now());
  const totalSec = Math.floor(left/1000);
  const h = Math.floor(totalSec/3600);
  const m = Math.floor((totalSec%3600)/60);
  const s = totalSec%60;
  const timeStr = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  const text = `الباقي: ${timeStr}`;
  const low = totalSec < 600;
  flowRemaining.textContent = text;
  flowRemaining.classList.toggle('low-time', low);
  // وقت الراحة النافذة الصغيرة بتعرض عداد الراحة نفسه، فمنكتبش فوقه
  if(currentBreakEndTs() == null) updateMiniWindow(timeStr, low, 'الباقي');
}

/* ============================================================
   زرار الصلاة — عشر دقايق، بيرجعك بالظبط لنفس الشاشة اللي كنت فيها
   (مش بيقفز للمادة اللي بعدها زي فترة الراحة). بيختفي لمدة ساعتين
   بعد أي استخدام. الوقت بيتسحب من صندوق الوقت الضائع الأول، ولما
   الصندوق يفضى بيتسحب من التايمر الأساسي.
   ============================================================ */
function updateUtilityButtonsVisibility(){
  if(!flow) return;
  if(salahBtn){
    const cooldownOver = Date.now() >= (flow.prayerAvailableAt || 0);
    salahBtn.disabled = !cooldownOver || flow.phase === 'prayer';
  }
  if(halfBreakBtn){
    const cooldownOver = Date.now() >= (flow.halfBreakAvailableAt || 0);
    halfBreakBtn.disabled = !cooldownOver || flow.phase === 'halfbreak';
  }
  updateRerouteButtonState();
}

function updateRerouteButtonState(){
  if(!flow || !rerouteBtn) return;
  if(flow.rerouteUsesLeft == null) flow.rerouteUsesLeft = 3; // توافق مع أيام محفوظة قبل الميزة دي
  rerouteBtn.disabled = flow.rerouteUsesLeft <= 0;
  rerouteBtn.textContent = `🔀 تغيير المسار (${flow.rerouteUsesLeft})`;
}

function startPrayer(){
  if(!flow || flow.phase === 'prayer') return;
  if(Date.now() < (flow.prayerAvailableAt || 0)) return;
  flow.previousPhaseBeforePrayer = flow.phase;
  flow.prayerEndTime = Date.now() + PRAYER_SECONDS * 1000;
  flow.phase = 'prayer';
  flow.lostBoxLastTs = Date.now(); // من اللحظة دي الصندوق يبدأ يتسحب
  persistFlow();
  updateUtilityButtonsVisibility();
  renderPrayerCard();
}

function renderPrayerCard(){
  flowStageWrap.innerHTML = `
    <div class="flow-card simple-flow-card">
      <div class="simple-flow-icon">🕌</div>
      <div class="flow-stage-title">وقت الصلاة</div>
      <div class="simple-flow-msg">عشر دقايق للصلاة.</div>
      <div class="box-note" id="boxNote"></div>
      <div class="brainrot-timer" id="prayerClock">10:00</div>
    </div>
  `;
  const clock = document.getElementById('prayerClock');
  renderLostBox();

  function tick(){
    drainLostBox(flow.prayerEndTime);
    const remaining = Math.max(0, Math.round((flow.prayerEndTime - Date.now()) / 1000));
    const text = fmtClock(remaining);
    clock.textContent = text;
    updateMiniWindow(text, false, 'الصلاة تنتهي في');
    if(remaining <= 0){
      clearInterval(flow.prayerInterval);
      flow.prayerEndTime = null;
      flow.prayerAvailableAt = Date.now() + PRAYER_COOLDOWN_MS;
      flow.phase = flow.previousPhaseBeforePrayer || 'main';
      flow.previousPhaseBeforePrayer = null;
      flow.lostBoxLastTs = currentBreakEndTs() != null ? Date.now() : null;
      persistFlow();
      updateRemainingLabel();
      updateUtilityButtonsVisibility();
      renderLostBox();
      resumeToCurrentScreen();
    }
  }
  tick();
  flow.prayerInterval = setInterval(tick, 1000);
}

/* ============================================================
   زرار نص ساعة استراحة — نفس فكرة الصلاة بالظبط بس 30 دقيقة،
   ومتاحة تاني بعد 3 ساعات
   ============================================================ */
function startHalfBreak(){
  if(!flow || flow.phase === 'halfbreak') return;
  if(Date.now() < (flow.halfBreakAvailableAt || 0)) return;
  flow.previousPhaseBeforeHalfBreak = flow.phase;
  flow.halfBreakEndTime = Date.now() + HALFBREAK_SECONDS * 1000;
  flow.phase = 'halfbreak';
  flow.lostBoxLastTs = Date.now();
  persistFlow();
  updateUtilityButtonsVisibility();
  renderHalfBreakCard();
}

function renderHalfBreakCard(){
  flowStageWrap.innerHTML = `
    <div class="flow-card simple-flow-card">
      <div class="simple-flow-icon">🛋️</div>
      <div class="flow-stage-title">استراحة نص ساعة</div>
      <div class="simple-flow-msg">30 دقيقة استراحة.</div>
      <div class="box-note" id="boxNote"></div>
      <div class="brainrot-timer" id="halfBreakClock">30:00</div>
    </div>
  `;
  const clock = document.getElementById('halfBreakClock');
  renderLostBox();

  function tick(){
    drainLostBox(flow.halfBreakEndTime);
    const remaining = Math.max(0, Math.round((flow.halfBreakEndTime - Date.now()) / 1000));
    const text = fmtClock(remaining);
    clock.textContent = text;
    updateMiniWindow(text, false, 'الاستراحة تنتهي في');
    if(remaining <= 0){
      clearInterval(flow.halfBreakInterval);
      flow.halfBreakEndTime = null;
      flow.halfBreakAvailableAt = Date.now() + HALFBREAK_COOLDOWN_MS;
      flow.phase = flow.previousPhaseBeforeHalfBreak || 'main';
      flow.previousPhaseBeforeHalfBreak = null;
      flow.lostBoxLastTs = currentBreakEndTs() != null ? Date.now() : null;
      persistFlow();
      updateRemainingLabel();
      updateUtilityButtonsVisibility();
      renderLostBox();
      resumeToCurrentScreen();
    }
  }
  tick();
  flow.halfBreakInterval = setInterval(tick, 1000);
}

function resumeToCurrentScreen(){
  if(flow.phase === 'adhkar') renderAdhkarPage();
  else if(flow.phase === 'brainrot') renderBrainrot();
  else renderStage(); // 'main' أو 'break'
}

salahBtn.addEventListener('click', startPrayer);
halfBreakBtn.addEventListener('click', startHalfBreak);

/* ============================================================
   قائمة تسلسل اليوم — كل مادة/فترة راحة بترتيبها، وحالتها
   (✓ خلصت، أو ⏳ لسه) بناءً على flow.entryStats
   ============================================================ */
function entrySeal(entry){
  if(entry.kind === 'subject') return variantInfo(entry.variantId).seal;
  const extra = EXTRAS.find(e => e.kind === entry.kind);
  return extra ? extra.seal : '#A9C98C';
}

function entryRemainingCount(entry){
  if(entry.kind === 'subject') return undoneCountForKey(subjectDataKey(entry.variantId, entry.partIndex));
  if(entry.kind === 'review') return reviewUndoneCount(reviewDataKey(entry.partIndex));
  return 0; // فترة راحة مالهاش تاسكات
}

function renderSequenceModal(){
  sequenceList.innerHTML = '';
  flow.subjects.forEach((entry, idx) => {
    const done = !!flow.entryStats[idx];
    const isCurrent = idx === flow.subjectIndex && !done;
    const seal = entrySeal(entry);
    const remaining = entryRemainingCount(entry);

    const row = document.createElement('div');
    row.className = 'sequence-item' + (isCurrent ? ' current' : '');
    row.style.setProperty('--seal', seal);
    row.innerHTML = `
      <span class="sequence-order">${idx+1}</span>
      <span class="sequence-name">${entry.displayName}</span>
      ${remaining > 0 ? `<span class="sequence-remaining">${remaining} تاسك متبقي</span>` : ''}
      <span class="sequence-status ${done ? 'done' : 'pending'}">${done ? '✓' : '⏳'}</span>
    `;
    sequenceList.appendChild(row);
  });
}

sequenceBtn.addEventListener('click', () => {
  if(!flow) return;
  renderSequenceModal();
  sequenceModal.classList.remove('hidden-view');
});
sequenceCloseBtn.addEventListener('click', () => sequenceModal.classList.add('hidden-view'));

/* ============================================================
   زرار "تغيير المسار" — يفتح نسخة من لوحة بناء اليوم لباقي المهام
   (اللي لسه متعملتش)، تقدر ترتب/تضيف/تشيل، وتبدأ بالتسلسل الجديد
   من غير ما تعتبر اليوم خلص. متاح 3 مرات بس في اليوم
   ============================================================ */
let rerouteTempPlan = [];

function rerouteAddableOptions(){
  const opts = [];
  SUBJECTS.forEach(subj => {
    if(subj.hasVariants){
      MATH_VARIANTS.forEach(v => opts.push({ kind:'subject', variantId:v.id, name:v.name, seal:v.seal }));
    } else {
      opts.push({ kind:'subject', variantId:subj.id, name:subj.name, seal:subj.seal });
    }
  });
  EXTRAS.forEach(extra => opts.push({ kind:extra.kind, name:extra.name, seal:extra.seal }));
  return opts;
}

function addToRerouteTemp(opt){
  if(opt.kind === 'subject'){
    const partIndex = nextPartIndexForIn(rerouteTempPlan, it => it.kind === 'subject' && it.variantId === opt.variantId);
    rerouteTempPlan.push({ instanceId: newInstanceId(), kind:'subject', variantId: opt.variantId, partIndex, hiddenStages: [] });
  } else if(opt.kind === 'break'){
    const partIndex = nextPartIndexForIn(rerouteTempPlan, it => it.kind === 'break');
    rerouteTempPlan.push({ instanceId: newInstanceId(), kind:'break', partIndex, durationMin: 5 });
  } else if(opt.kind === 'review'){
    const partIndex = nextPartIndexForIn(rerouteTempPlan, it => it.kind === 'review');
    rerouteTempPlan.push({ instanceId: newInstanceId(), kind:'review', partIndex });
  }
  renderRerouteList();
}

function renderRerouteAddRow(){
  rerouteAddRow.innerHTML = '';
  rerouteAddableOptions().forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'reroute-add-btn';
    btn.style.setProperty('--seal', opt.seal);
    btn.textContent = opt.name;
    btn.addEventListener('click', () => addToRerouteTemp(opt));
    rerouteAddRow.appendChild(btn);
  });
}

function renderRerouteList(){
  rerouteList.innerHTML = '';
  if(rerouteTempPlan.length === 0){
    rerouteList.innerHTML = '<li class="day-build-empty">لسه مفيش حاجة — دوس على ماده تحطها</li>';
    return;
  }
  const named = withDisplayNames(rerouteTempPlan);
  named.forEach(({item, displayName}, idx) => {
    const seal = itemSeal(item);
    const li = document.createElement('li');
    li.className = 'day-build-item';
    li.draggable = true;
    li.dataset.instanceId = item.instanceId;
    li.innerHTML = `
      <span class="order-no" style="--day-color:${seal}">${idx+1}</span>
      <span class="item-name">${displayName}</span>
      <span class="item-actions">
        <button class="item-action-btn delete-btn" title="حذف">✕</button>
      </span>
    `;
    li.addEventListener('dragstart', e => { li.classList.add('dragging'); e.dataTransfer.setData('text/plain', item.instanceId); });
    li.addEventListener('dragend', () => li.classList.remove('dragging'));
    li.addEventListener('dragover', e => { e.preventDefault(); li.classList.add('drag-over'); });
    li.addEventListener('dragleave', () => li.classList.remove('drag-over'));
    li.addEventListener('drop', e => {
      e.preventDefault();
      li.classList.remove('drag-over');
      const draggedId = e.dataTransfer.getData('text/plain');
      const fromIdx = rerouteTempPlan.findIndex(d => d.instanceId === draggedId);
      const toIdx = rerouteTempPlan.findIndex(d => d.instanceId === item.instanceId);
      if(fromIdx === -1 || toIdx === -1) return;
      const [moved] = rerouteTempPlan.splice(fromIdx, 1);
      rerouteTempPlan.splice(toIdx, 0, moved);
      renderRerouteList();
    });
    li.querySelector('.delete-btn').addEventListener('click', () => {
      rerouteTempPlan = rerouteTempPlan.filter(d => d.instanceId !== item.instanceId);
      renderRerouteList();
    });
    rerouteList.appendChild(li);
  });
}

function openRerouteModal(){
  if(!flow || flow.rerouteUsesLeft <= 0) return;
  rerouteTempPlan = dayPlan.filter(d => !d.completed).map(d => ({...d}));
  renderRerouteAddRow();
  renderRerouteList();
  rerouteModal.classList.remove('hidden-view');
}

rerouteBtn.addEventListener('click', openRerouteModal);
rerouteCloseBtn.addEventListener('click', () => rerouteModal.classList.add('hidden-view'));

rerouteConfirmBtn.addEventListener('click', () => {
  if(!flow || rerouteTempPlan.length === 0) return;

  // نقفل أي مادة/مرحلة شغالة دلوقتي وتتسجل، من غير ما نعتبر اليوم خلص
  closeStageLog(Date.now());
  closeEntryLog(flow.loggedIndex, Date.now());

  dayPlan = dayPlan.filter(d => d.completed).concat(rerouteTempPlan);
  persistDayPlan();

  const named = withDisplayNames(rerouteTempPlan);
  flow.subjects = named.map(({item, displayName}) => ({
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
  flow.currentStageKey = null;
  flow.currentStageStart = null;
  flow.currentStageMeta = null;
  flow.rerouteUsesLeft--;

  persistFlow();
  updateRerouteButtonState();
  rerouteModal.classList.add('hidden-view');
  renderStage();
});

/* ============================================================
   زرار "مش قادر أكمل" — بينهي اليوم دلوقتي، والمهام الباقية
   (الي مبدأتش أو الي نصها) بتتحسب متراكمة زي بالظبط لما الوقت يخلص
   ============================================================ */
function computeUnfinishedNames(){
  const unfinishedNames = [];
  for(let si = flow.subjectIndex; si < flow.subjects.length; si++){
    const entry = flow.subjects[si];
    if(entry.kind !== 'subject'){
      if(si > flow.subjectIndex || flow.stageIndex === 0) unfinishedNames.push(entry.displayName);
      continue;
    }
    const startStageIdx = (si === flow.subjectIndex) ? flow.stageIndex : 0;
    const remainingStages = entry.activeStages.slice(startStageIdx);
    if(remainingStages.length === 0) continue;
    unfinishedNames.push(entry.displayName);
  }
  return unfinishedNames;
}

function giveUp(){
  if(!flow) return;
  const unfinishedNames = computeUnfinishedNames();
  finalizeDaySession(false);
  endTitle.textContent = 'محاولة جيدة';
  endBody.textContent = unfinishedNames.length
    ? `وقفت اليوم بنفسك قبل ما تخلص: ${unfinishedNames.join('، ')}. اللي فاتك اتضاف على المادة عشان تكمله بكرة.`
    : 'وقفت اليوم، بس كنت خلصت غالبية حاجتك — تمام.';
  endScreen.classList.remove('hidden-view');
  endFlow();
}

giveUpBtn.addEventListener('click', () => {
  if(confirm('متأكد إنك عايز تنهي اليوم دلوقتي؟ اللي متبقي هيتحسب متراكم على المواد.')) giveUp();
});

/* ============================================================
   Floating mini timer window (opt-in, needs a click to open —
   browsers block windows/PiP from opening without a user gesture,
   so it can't auto-appear just from switching tabs)
   ============================================================ */
let miniPipWindow = null;
let miniPopup = null;

/* ستايل النافذة الصغيرة — نفس هوية الويب (كحلي/ذهبي)، ومتجاوب لحد أصغر حجم:
   - كبيرة: الوقت + الماده والمرحلة + قايمة التاسكات + شريط تقدم اليوم + اللي بعده
   - متوسطة: الوقت + الماده + التاسكات
   - صغيرة: الوقت + الماده والمرحلة وعدد التاسكات
   - أصغر حاجة: صف واحد (الوقت جنب الماده) */
const MINI_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&family=Aref+Ruqaa&family=IBM+Plex+Mono:wght@400;500&display=swap');
:root{
  --bg:#101423; --bg-2:#171c33; --bronze:#876F43; --gold:#E8C265; --gold-bright:#f3d484; --ivory:#F3EFE4;
  --panel:rgba(255,255,255,0.05); --panel-strong:rgba(255,255,255,0.09);
  --border-gold:rgba(232,194,101,0.24); --border-gold-strong:rgba(232,194,101,0.55);
  --muted:#b4a888; --dim:#7d7461; --ink:#1a1f33; --wine-bright:#a8465a;
}
*{ box-sizing:border-box; margin:0; padding:0; }
html,body{ height:100%; }
body{
  font-family:'Tajawal',sans-serif; color:var(--ivory); overflow:hidden; direction:rtl;
  background-color:var(--bg);
  background-image:
    radial-gradient(circle at 50% 0%, rgba(232,194,101,0.12), transparent 60%),
    radial-gradient(circle at 100% 100%, rgba(135,111,67,0.14), transparent 55%),
    linear-gradient(180deg, var(--bg-2) 0%, var(--bg) 100%);
}
::-webkit-scrollbar{ width:6px; }
::-webkit-scrollbar-thumb{ background:rgba(232,194,101,0.25); border-radius:10px; }
.m-root{ height:100%; display:flex; flex-direction:column; gap:8px; padding:10px 12px; min-height:0; }
.m-top{ display:flex; flex-direction:column; align-items:center; gap:2px; flex-shrink:0; }
.m-label{ font-family:'IBM Plex Mono',monospace; font-size:10px; letter-spacing:.06em; color:var(--muted); }
.m-clock{
  font-family:'Aref Ruqaa',serif; font-size:clamp(22px,9vw,36px); line-height:1.25; color:var(--gold-bright);
  letter-spacing:.04em; border:1px solid var(--border-gold-strong); padding:0 18px; border-radius:999px;
  background:rgba(232,194,101,0.06); font-variant-numeric:tabular-nums; white-space:nowrap; direction:ltr;
}
.m-root.low .m-clock{ color:#e6a3b1; border-color:rgba(168,70,90,.6); background:rgba(122,46,58,.25); }
#mInfo{ display:flex; flex-direction:column; gap:8px; flex:1; min-height:0; min-width:0; }
.m-ctx{
  display:flex; align-items:center; gap:8px; padding:6px 10px; border-radius:10px; min-width:0; flex-shrink:0;
  border:1px solid var(--border-gold); border-inline-start:3px solid var(--seal,var(--bronze)); background:var(--panel);
}
.m-ctx-text{ flex:1; min-width:0; display:flex; flex-direction:column; line-height:1.35; }
.m-ctx-title{ font-weight:800; font-size:13px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.m-ctx-sub{ font-size:11px; color:var(--muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.m-count{ font-family:'IBM Plex Mono',monospace; font-size:11px; color:var(--gold); flex-shrink:0; direction:ltr; }
.m-bar{ height:4px; border-radius:99px; background:rgba(255,255,255,0.08); overflow:hidden; flex-shrink:0; }
.m-bar i{ display:block; height:100%; background:linear-gradient(90deg,var(--bronze),var(--gold)); transition:width .4s ease; }
.m-tasks{ flex:1; min-height:0; overflow-y:auto; display:flex; flex-direction:column; gap:4px; }
.m-task{
  display:flex; align-items:center; gap:8px; padding:5px 8px; border-radius:8px; cursor:pointer;
  font-size:12px; border:1px solid transparent; transition:background .15s;
}
.m-task:hover{ background:var(--panel-strong); }
.m-task.important{ background:rgba(122,46,58,.2); }
.m-check{ width:16px; height:16px; border-radius:5px; border:2px solid var(--border-gold-strong); flex:0 0 auto; position:relative; }
.m-task.done .m-check{ background:var(--gold); border-color:var(--gold); }
.m-task.done .m-check::after{
  content:"✓"; position:absolute; inset:0; display:flex; align-items:center; justify-content:center;
  color:var(--ink); font-size:10px; font-weight:900;
}
.m-task-text{ flex:1; min-width:0; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.m-task.done .m-task-text{ color:var(--dim); text-decoration:line-through; opacity:.7; }
.m-flag{
  font-family:'IBM Plex Mono',monospace; font-size:9px; color:#e6a3b1; border:1px solid rgba(168,70,90,.6);
  padding:0 6px; border-radius:999px; flex:0 0 auto;
}
.m-empty{ color:var(--dim); font-size:12px; text-align:center; padding:8px 4px; line-height:1.6; }
.m-next{ font-size:11px; color:var(--muted); flex-shrink:0; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.m-go{
  flex-shrink:0; width:100%; padding:7px 12px; border-radius:999px; cursor:pointer;
  border:1px solid var(--border-gold-strong); background:linear-gradient(180deg,var(--gold-bright),var(--gold));
  color:var(--ink); font-family:'Tajawal',sans-serif; font-weight:800; font-size:13px; transition:.15s ease;
}
.m-go:hover:not(:disabled){ filter:brightness(1.08); transform:translateY(-1px); }
.m-go:disabled{ opacity:.35; cursor:not-allowed; background:rgba(255,255,255,.06); color:var(--dim); border-color:var(--border-gold); }

@media (max-height:235px){ .m-next{ display:none; } }
@media (max-height:175px){ .m-tasks, .m-bar{ display:none; } }
@media (max-height:115px){
  .m-root{ flex-direction:row; align-items:center; padding:6px 8px; gap:8px; }
  .m-label{ display:none; }
  .m-clock{ font-size:20px; padding:0 10px; }
  #mInfo{ justify-content:center; flex:1; gap:4px; }
  .m-ctx{ padding:4px 8px; }
  .m-go{ padding:3px 10px; font-size:12px; }
}
@media (max-width:240px){
  .m-root{ padding:6px 8px; }
  .m-count{ display:none; }
  .m-clock{ padding:0 10px; }
}
`;

function miniWindowBodyHTML(){
  return `<div class="m-root" id="mRoot">
    <div class="m-top">
      <span class="m-label" id="mLabel">الباقي</span>
      <span class="m-clock" id="mClock">--:--:--</span>
    </div>
    <div id="mInfo"></div>
  </div>`;
}

function escHtml(str){
  return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

/* بيحدد الماده/المرحلة الحالية والتاسكات بتاعتها حسب مكانك في اليوم */
function miniContext(){
  if(!flow) return null;
  const GOLD = '#E8C265';
  const ph = flow.phase;
  const first = flow.subjects[0] ? flow.subjects[0].displayName : '';
  if(ph === 'brainrot') return { title:'علاج تعفن الدماغ', sub:'صفا ذهني قبل أول ماده', seal:GOLD, next:first };
  if(ph === 'adhkar')   return { title:'الأذكار', sub:`${flow.adhkarIndex+1}/${ADHKAR_ITEMS.length}`, seal:GOLD, next:first };
  if(ph === 'prayer')   return { title:'وقت الصلاة', sub:'الصندوق/التايمر شغال', seal:GOLD, next:'' };
  if(ph === 'halfbreak')return { title:'استراحة نص ساعة', sub:'الصندوق/التايمر شغال', seal:GOLD, next:'' };

  const entry = flow.subjects[flow.subjectIndex];
  if(!entry) return null;
  const seal = entrySeal(entry);
  const nextEntry = flow.subjects[flow.subjectIndex+1];
  const nextName = nextEntry ? nextEntry.displayName : '';

  if(ph === 'break' || entry.kind === 'break')
    return { title:entry.displayName, sub:'استراحة', seal, next:nextName };

  if(entry.kind === 'review'){
    const tasks = ensureReviewData(reviewDataKey(entry.partIndex)).tasks;
    return { title:entry.displayName, sub:'مراجعة', seal, tasks, next:nextName };
  }

  const stage = entry.activeStages[flow.stageIndex];
  if(!stage) return { title:entry.displayName, sub:'', seal, next:nextName };
  const tasks = ensureVariant(subjectDataKey(entry.variantId, entry.partIndex)).tasks[stage.id];
  const nextStage = entry.activeStages[flow.stageIndex+1];
  return { title:entry.displayName, sub:stage.name, seal, tasks, next: nextStage ? nextStage.name : nextName };
}

/* زرار "التالي" الظاهر حاليًا في الصفحة الأساسية (لو فيه) — النافذة الصغيرة بتستخدمه */
const NEXT_BTN_IDS = ['flowNextBtn','brainrotNextBtn','adhkarNextBtn','adhkarDoneBtn'];
function mainNextButton(){
  if(!flow) return null;
  for(const id of NEXT_BTN_IDS){
    const el = document.getElementById(id);
    if(el && !el.classList.contains('hidden-view')) return el;
  }
  return null;
}

function miniInfoHTML(){
  const ctx = miniContext();
  if(!ctx) return '';
  const tasks = ctx.tasks || null;
  const total = tasks ? tasks.length : 0;
  const doneN = tasks ? tasks.filter(t => t.done).length : 0;
  const pct = flow.subjects.length
    ? Math.min(100, Math.round((flow.subjectIndex / flow.subjects.length) * 100)) : 0;

  let tasksHtml = '';
  if(tasks){
    if(total === 0){
      tasksHtml = `<div class="m-tasks"><div class="m-empty">مفيش تاسكات هنا — كمّل وادوس التالي</div></div>`;
    } else {
      const ordered = tasks.filter(t => !t.done).concat(tasks.filter(t => t.done));
      const rows = ordered.map(t => `
        <div class="m-task ${t.important ? 'important' : ''} ${t.done ? 'done' : ''}" data-mini-task="${t.id}" title="${escHtml(t.text)}">
          <span class="m-check"></span>
          <span class="m-task-text">${escHtml(t.text)}</span>
          ${t.important ? '<span class="m-flag">مهم</span>' : ''}
        </div>`).join('');
      const allDone = doneN === total ? `<div class="m-empty">خلصت كل التاسكات ✓ — دوس التالي</div>` : '';
      tasksHtml = `<div class="m-tasks">${rows}${allDone}</div>`;
    }
  }

  const nb = mainNextButton();
  const goHtml = nb
    ? `<button class="m-go" data-mini-next ${nb.disabled ? 'disabled title="خلّص التاسكات الأول"' : ''}>التالي</button>`
    : '';

  return `
    <div class="m-ctx" style="--seal:${ctx.seal}">
      <div class="m-ctx-text">
        <span class="m-ctx-title">${escHtml(ctx.title)}</span>
        ${ctx.sub ? `<span class="m-ctx-sub">${escHtml(ctx.sub)}</span>` : ''}
      </div>
      ${total > 0 ? `<span class="m-count">${doneN}/${total}</span>` : ''}
    </div>
    <div class="m-bar" title="تقدم اليوم"><i style="width:${pct}%"></i></div>
    ${tasksHtml}
    ${goHtml}
    ${ctx.next ? `<div class="m-next">التالي: ${escHtml(ctx.next)}</div>` : ''}
  `;
}

/* دوسة على تاسك في النافذة الصغيرة = تعليمه (أو إلغاء تعليمه) في الصفحة الأساسية */
function onMiniClick(e){
  const target = e.target;
  if(!target || !target.closest) return;

  // زرار التالي: بيضغط زرار التالي الحقيقي في الصفحة الأساسية
  const goBtn = target.closest('[data-mini-next]');
  if(goBtn){
    if(goBtn.disabled) return;
    const mainBtn = mainNextButton();
    if(!mainBtn || mainBtn.disabled) return;
    const r = goBtn.getBoundingClientRect();
    const x = e.clientX || (r.left + r.width/2);
    const y = e.clientY || (r.top + r.height/2);
    burstConfetti(goBtn.ownerDocument, x, y);
    mainBtn.click();
    refreshMiniInfo();
    return;
  }

  // دوسة على تاسك = تعليمه/إلغاء تعليمه
  const row = target.closest('[data-mini-task]');
  if(!row || !flow || flow.phase !== 'main') return;
  const ctx = miniContext();
  if(!ctx || !ctx.tasks) return;
  const t = ctx.tasks.find(x => x.id === row.dataset.miniTask);
  if(!t) return;
  t.done = !t.done;
  saveData(DATA);
  renderStage();
  refreshMiniInfo();
}

function setupMiniDoc(win){
  const doc = win.document;
  doc.documentElement.dir = 'rtl';
  doc.documentElement.lang = 'ar';
  doc.head.innerHTML = `<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${MINI_CSS}</style>`;
  doc.title = 'المنصه — الوقت المتبقي';
  doc.body.innerHTML = miniWindowBodyHTML();
  doc.body.addEventListener('click', onMiniClick);
}

async function openMiniTimerWindow(){
  if('documentPictureInPicture' in window){
    try{
      miniPipWindow = await documentPictureInPicture.requestWindow({ width:320, height:210 });
      setupMiniDoc(miniPipWindow);
      miniPipWindow.addEventListener('pagehide', () => { miniPipWindow = null; });
      if(flow) updateRemainingLabel();
      return;
    }catch(e){ /* fall through to popup */ }
  }
  miniPopup = window.open('', 'almansaMiniTimer',
    `width=330,height=240,left=${screen.width-350},top=${screen.height-300}`);
  if(miniPopup){
    setupMiniDoc(miniPopup);
    if(flow) updateRemainingLabel();
  }
}

function updateMiniWindow(time, low, label){
  [miniPipWindow, miniPopup].forEach(win => {
    if(!win || win.closed) return;
    const doc = win.document;
    const clock = doc.getElementById('mClock');
    if(!clock) return;
    clock.textContent = time;
    doc.getElementById('mLabel').textContent = label || 'الباقي';
    doc.getElementById('mRoot').classList.toggle('low', !!low);
    renderMiniInfo(win);
  });
}

function renderMiniInfo(win){
  const info = win.document.getElementById('mInfo');
  if(!info) return;
  const html = miniInfoHTML();
  if(info.dataset.sig !== html){ info.innerHTML = html; info.dataset.sig = html; }
}
function refreshMiniInfo(){
  [miniPipWindow, miniPopup].forEach(win => { if(win && !win.closed) renderMiniInfo(win); });
}

/* ============================================================
   فرقعة الفتافيت — نقط صغيرة ملونة بتطلع من مكان الزرار وبتوقع وتختفي.
   بتشتغل على أي document (الصفحة الأساسية أو النافذة الصغيرة)
   ============================================================ */
const CONFETTI_COLORS = ['#E8C265','#f3d484','#a8465a','#A9C98C','#6E9BC4','#B97A4A','#F3EFE4','#C9A94A'];
function burstConfetti(doc, x, y){
  if(!doc || !doc.body) return;
  const COUNT = 26;
  for(let i = 0; i < COUNT; i++){
    const el = doc.createElement('span');
    const size = 4 + Math.random() * 4;
    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    el.style.cssText =
      `position:fixed;left:${x}px;top:${y}px;width:${size}px;height:${size}px;` +
      `margin:${-size/2}px 0 0 ${-size/2}px;border-radius:50%;background:${color};` +
      `pointer-events:none;z-index:99999;`;
    doc.body.appendChild(el);
    const angle = Math.random() * Math.PI * 2;
    const dist = 40 + Math.random() * 80;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist;
    const anim = el.animate([
      { transform:'translate(0,0) scale(1)', opacity:1 },
      { transform:`translate(${dx}px,${dy}px) scale(1)`, opacity:1, offset:0.55 },
      { transform:`translate(${dx*1.15}px,${dy+60}px) scale(.4)`, opacity:0 }
    ], { duration: 700 + Math.random() * 400, easing:'cubic-bezier(.2,.7,.3,1)', fill:'forwards' });
    anim.onfinish = () => el.remove();
  }
}

/* في الصفحة الأساسية: أي زرار "التالي" شغال بيعمل فرقعة (capture عشان يشتغل قبل ما الشاشة تتبدل) */
document.addEventListener('click', e => {
  const btn = e.target && e.target.closest ? e.target.closest('button') : null;
  if(!btn || btn.disabled || !NEXT_BTN_IDS.includes(btn.id)) return;
  const r = btn.getBoundingClientRect();
  const x = e.clientX || (r.left + r.width/2);
  const y = e.clientY || (r.top + r.height/2);
  burstConfetti(document, x, y);
}, true);

function closeMiniWindow(){
  if(miniPipWindow && !miniPipWindow.closed) miniPipWindow.close();
  if(miniPopup && !miniPopup.closed) miniPopup.close();
  miniPipWindow = null;
  miniPopup = null;
}

miniWindowBtn.addEventListener('click', openMiniTimerWindow);

function renderBrainrot(){
  if(flow.brainrotMin == null) flow.brainrotMin = BRAINROT_MIN_MINUTES; // توافق مع أيام محفوظة قبل التعديل
  const started = flow.brainrotEndTime != null;
  const remainingSec = started
    ? Math.max(0, Math.round((flow.brainrotEndTime - Date.now())/1000))
    : flow.brainrotMin * 60;
  const done = started && remainingSec <= 0;

  flowStageWrap.innerHTML = `
    <div class="flow-card">
      <span class="flow-eyebrow">قبل ما نبدأ</span>
      <div class="flow-stage-title">علاج تعفن الدماغ</div>
      <div class="brainrot-sub"><span id="brainrotMinLabel">${flow.brainrotMin}</span> دقيقة صفا ذهني قبل أول ماده — من غيرها مش هتقدر تكمل</div>
      <div class="brainrot-slider-row ${started ? 'hidden-view' : ''}" id="brainrotSliderRow">
        <span class="brainrot-slider-limit">${BRAINROT_MIN_MINUTES}</span>
        <input type="range" id="brainrotRange" min="${BRAINROT_MIN_MINUTES}" max="${BRAINROT_MAX_MINUTES}" step="1" value="${flow.brainrotMin}">
        <span class="brainrot-slider-limit">${BRAINROT_MAX_MINUTES}</span>
      </div>
      <div class="brainrot-timer" id="brainrotClock">${fmtClock(remainingSec)}</div>
      <button class="next-btn ${started ? 'hidden-view' : ''}" id="brainrotStartBtn">ابدأ التايمر</button>
      <button class="next-btn ${done ? '' : 'hidden-view'}" id="brainrotNextBtn" ${done ? '' : 'disabled'}>التالي</button>
    </div>
  `;
  const clock = document.getElementById('brainrotClock');
  const startBtn = document.getElementById('brainrotStartBtn');
  const nextBtn = document.getElementById('brainrotNextBtn');
  const range = document.getElementById('brainrotRange');
  const minLabel = document.getElementById('brainrotMinLabel');

  function tick(){
    const left = Math.max(0, Math.round((flow.brainrotEndTime - Date.now())/1000));
    clock.textContent = fmtClock(left);
    if(left <= 0){
      clearInterval(flow.brainrotInterval);
      nextBtn.classList.remove('hidden-view');
      nextBtn.disabled = false;
      startBtn.classList.add('hidden-view');
    }
  }

  if(started && !done){
    flow.brainrotInterval = setInterval(tick, 1000);
  }

  range.addEventListener('input', () => {
    const val = parseInt(range.value, 10);
    flow.brainrotMin = val;
    minLabel.textContent = val;
    clock.textContent = fmtClock(val * 60);
    persistFlow();
  });

  startBtn.addEventListener('click', () => {
    const chosen = flow.brainrotMin;
    flow.brainrotEndTime = Date.now() + chosen * 60 * 1000;
    // الـ PREP_BUFFER_MINUTES فيه 15 دقيقة للعلاج أصلاً، فنزود الفرق بس لو اخترت أكتر
    flow.endTime += (chosen - BRAINROT_MIN_MINUTES) * 60 * 1000;
    persistFlow();
    updateRemainingLabel();
    renderBrainrot();
  });

  nextBtn.addEventListener('click', () => {
    flow.adhkarIndex = 0;
    flow.phase = 'adhkar';
    persistFlow();
    renderAdhkarPage();
  });
}

function renderAdhkarPage(){
  const idx = flow.adhkarIndex;
  const isLast = idx === ADHKAR_ITEMS.length - 1;

  flowStageWrap.innerHTML = `
    <div class="flow-card">
      <span class="flow-eyebrow">أذكار (${idx+1}/${ADHKAR_ITEMS.length})</span>
      <div class="adhkar-text">${ADHKAR_ITEMS[idx]}</div>
      <div class="adhkar-nav">
        <button class="next-btn secondary-btn" id="adhkarPrevBtn" ${idx===0 ? 'disabled' : ''}>سابق</button>
        ${isLast ? '' : '<button class="next-btn" id="adhkarNextBtn">التالي</button>'}
      </div>
      ${isLast ? '<button class="next-btn" id="adhkarDoneBtn">التالي</button>' : ''}
    </div>
  `;

  document.getElementById('adhkarPrevBtn').addEventListener('click', () => {
    if(flow.adhkarIndex > 0){ flow.adhkarIndex--; persistFlow(); renderAdhkarPage(); }
  });
  const nextBtn = document.getElementById('adhkarNextBtn');
  if(nextBtn) nextBtn.addEventListener('click', () => { flow.adhkarIndex++; persistFlow(); renderAdhkarPage(); });
  const doneBtn = document.getElementById('adhkarDoneBtn');
  if(doneBtn) doneBtn.addEventListener('click', () => {
    flow.phase = 'main';
    persistFlow();
    renderStage();
  });
}

function renderStage(){
  const entry = flow.subjects[flow.subjectIndex];
  if(!entry){ finishAll(); return; }

  if(flow.loggedIndex !== flow.subjectIndex){
    if(flow.loggedIndex !== -1) closeEntryLog(flow.loggedIndex, Date.now());
    flow.entryStarts[flow.subjectIndex] = Date.now();
    flow.loggedIndex = flow.subjectIndex;
  }

  if(entry.kind === 'break'){ closeStageLog(Date.now()); renderBreakCard(entry); return; }
  if(entry.kind === 'review'){ closeStageLog(Date.now()); renderReviewFlowCard(entry); return; }

  const stages = entry.activeStages;
  if(flow.stageIndex >= stages.length){
    closeStageLog(Date.now());
    markInstanceCompleted(entry.instanceId);
    flow.subjectIndex++;
    flow.stageIndex = 0;
    renderStage();
    return;
  }

  const stage = stages[flow.stageIndex];
  const stageKey = `${flow.subjectIndex}:${stage.id}`;
  if(flow.currentStageKey !== stageKey){
    closeStageLog(Date.now());
    flow.currentStageKey = stageKey;
    flow.currentStageStart = Date.now();
    flow.currentStageMeta = { variantId: entry.variantId, partIndex: entry.partIndex, stageId: stage.id };
  }

  const info = variantInfo(entry.variantId);
  const d = ensureVariant(subjectDataKey(entry.variantId, entry.partIndex));
  const tasks = d.tasks[stage.id];

  const tasksHtml = tasks.length === 0 ? '' : `
    <div class="flow-tasks">
      ${tasks.map(t => `
        <div class="custom-task ${t.important?'important':''} ${t.done?'done':''}" data-flow-task="${t.id}">
          <span class="step-check ${t.done?'checked':''}"></span>
          <span class="custom-task-text">${t.text}</span>
          ${t.important ? '<span class="custom-task-flag">مهم</span>' : ''}
        </div>
      `).join('')}
    </div>
  `;

  const linkHtml = stage.link ? `<a class="flow-link-btn" href="${stage.link.url}" target="_blank">${stage.link.label}</a><br>` : '';

  flowStageWrap.innerHTML = `
    <div class="flow-card">
      <span class="flow-eyebrow">${entry.displayName}</span>
      <div class="flow-stage-title" style="--seal-live:${info.seal}">${stage.name}</div>
      ${tasksHtml}
      ${linkHtml}
      <button class="next-btn" id="flowNextBtn">التالي</button>
    </div>
  `;

  document.querySelectorAll('[data-flow-task]').forEach(row => {
    const taskId = row.dataset.flowTask;
    row.querySelector('.step-check').addEventListener('click', () => {
      const t = tasks.find(x => x.id === taskId);
      t.done = !t.done;
      saveData(DATA);
      renderStage();
    });
  });

  const nextBtn = document.getElementById('flowNextBtn');
  const allDone = tasks.every(t => t.done);
  nextBtn.disabled = !allDone;
  nextBtn.addEventListener('click', () => {
    flow.stageIndex++;
    renderStage();
  });
  persistFlow();
}

function renderReviewFlowCard(entry){
  const d = ensureReviewData(reviewDataKey(entry.partIndex));
  const tasks = d.tasks;

  const tasksHtml = tasks.length === 0 ? '' : `
    <div class="flow-tasks">
      ${tasks.map(t => `
        <div class="custom-task ${t.important?'important':''} ${t.done?'done':''}" data-flow-task="${t.id}">
          <span class="step-check ${t.done?'checked':''}"></span>
          <span class="custom-task-text">${t.text}</span>
          ${t.important ? '<span class="custom-task-flag">مهم</span>' : ''}
        </div>
      `).join('')}
    </div>
  `;

  flowStageWrap.innerHTML = `
    <div class="flow-card">
      <span class="flow-eyebrow">مراجعة</span>
      <div class="flow-stage-title" style="--seal-live:#7FA666">${entry.displayName}</div>
      ${tasksHtml || '<div class="simple-flow-msg">راجع اللي فات، ودوس التالي لما تخلص.</div>'}
      <button class="next-btn" id="flowNextBtn">التالي</button>
    </div>
  `;

  document.querySelectorAll('[data-flow-task]').forEach(row => {
    const taskId = row.dataset.flowTask;
    row.querySelector('.step-check').addEventListener('click', () => {
      const t = tasks.find(x => x.id === taskId);
      t.done = !t.done;
      saveData(DATA);
      renderStage();
    });
  });

  const nextBtn = document.getElementById('flowNextBtn');
  nextBtn.disabled = tasks.length > 0 && !tasks.every(t => t.done);
  nextBtn.addEventListener('click', () => {
    markInstanceCompleted(entry.instanceId);
    flow.subjectIndex++;
    flow.stageIndex = 0;
    renderStage();
  });
  persistFlow();
}

/* فترة الراحة اللي في اليوم — بتتسحب من صندوق الوقت الضائع الأول */
function renderBreakCard(entry){
  const breakSeconds = (entry.durationMin || 5) * 60;
  if(flow.breakEndTime == null){
    flow.breakEndTime = Date.now() + breakSeconds * 1000;
    flow.lostBoxLastTs = Date.now();
  }
  flow.phase = 'break';
  persistFlow();

  flowStageWrap.innerHTML = `
    <div class="flow-card simple-flow-card">
      <div class="simple-flow-icon">☕</div>
      <div class="flow-stage-title">${entry.displayName}</div>
      <div class="simple-flow-msg">خد بريك ${entry.durationMin || 5} دقايق.</div>
      <div class="box-note" id="boxNote"></div>
      <div class="brainrot-timer" id="breakClock">${fmtClock(breakSeconds)}</div>
    </div>
  `;
  const clock = document.getElementById('breakClock');
  renderLostBox();

  function tick(){
    drainLostBox(flow.breakEndTime);
    const remaining = Math.max(0, Math.round((flow.breakEndTime - Date.now()) / 1000));
    const text = fmtClock(remaining);
    clock.textContent = text;
    updateMiniWindow(text, false, 'الاستراحة تنتهي في');
    if(remaining <= 0){
      clearInterval(flow.breakInterval);
      flow.breakEndTime = null;
      flow.lostBoxLastTs = null;
      flow.phase = 'main';
      markInstanceCompleted(entry.instanceId);
      persistFlow();
      updateRemainingLabel(); // يرجع يوضح "الباقي" فورًا بدل ما ينتظر تيك تاني
      renderLostBox();
      flow.subjectIndex++;
      flow.stageIndex = 0;
      renderStage();
    }
  }
  tick();
  flow.breakInterval = setInterval(tick, 1000);
}

function endFlow(){
  pauseMainTimer();
  if(flow.brainrotInterval) clearInterval(flow.brainrotInterval);
  if(flow.breakInterval) clearInterval(flow.breakInterval);
  if(flow.prayerInterval) clearInterval(flow.prayerInterval);
  if(flow.halfBreakInterval) clearInterval(flow.halfBreakInterval);
  dayFlow.classList.add('hidden-view');
  flowTopbar.classList.add('hidden-view');
  closeMiniWindow();
  lostBoxBtn.classList.add('hidden-view');
  lostBoxModal.classList.add('hidden-view');
  flow = null;
  localStorage.removeItem(FLOW_KEY);
  dayPlan = dayPlan.filter(d => !d.completed); // الي اتم يتشال، والباقي يفضل بترتيبه
  renderDayList();
  renderSideList();
}

function finishAll(){
  finalizeDaySession(true);
  endTitle.textContent = 'مبروك! خلصت يومك 🌿';
  endBody.textContent = 'كل المواد والمراحل اللي حطيتها اتخلصت في الوقت. استمتع بباقي يومك.';
  endScreen.classList.remove('hidden-view');
  endFlow();
}

function timeIsUp(){
  const unfinishedNames = computeUnfinishedNames();
  finalizeDaySession(false);
  endTitle.textContent = 'محاولة جيدة';
  endBody.textContent = unfinishedNames.length
    ? `الوقت خلص وانت لسه بتذاكر: ${unfinishedNames.join('، ')}. اللي فاتك اتضاف على المادة عشان تكمله بكرة.`
    : 'الوقت خلص، بس خلصت كل حاجة على أساسها — تمام.';
  endScreen.classList.remove('hidden-view');
  endFlow();
}

endCloseBtn.addEventListener('click', () => {
  endScreen.classList.add('hidden-view');
});

/* ============================================================
   صندوق الوقت الضائع — 60 دقيقة في اليوم بس. أي راحة (صلاة / نص ساعة /
   فترة راحة) بتتسحب منه الأول. طول ما فيه رصيد، كل ثانية بتتسحب من الصندوق
   بنزودها على endTime، فالتايمر الأساسي مبينقصش. لما يفضى، الراحة بتتخصم
   من التايمر الأساسي عادي (التايمر مبيقفش).
   ============================================================ */
function currentBreakEndTs(){
  if(!flow) return null;
  if(flow.phase === 'prayer')    return flow.prayerEndTime;
  if(flow.phase === 'halfbreak') return flow.halfBreakEndTime;
  if(flow.phase === 'break')     return flow.breakEndTime;
  return null;
}

function drainLostBox(upToTs){
  if(!flow || flow.lostBoxMs == null) return;
  const last = flow.lostBoxLastTs;
  if(last == null) return;
  const now = Math.min(Date.now(), upToTs || 0); // متتحسبش بعد نهاية الراحة
  const elapsed = now - last;
  if(elapsed <= 0) return;
  flow.lostBoxLastTs = now;

  const covered = Math.min(elapsed, flow.lostBoxMs);
  if(covered > 0){
    flow.lostBoxMs -= covered;
    flow.endTime += covered; // اللي الصندوق غطاه مبيتخصمش من التايمر الأساسي
    if(flow.lostBoxMs <= 0){
      flow.lostBoxMs = 0;
      if(!flow.lostBoxNotified){
        flow.lostBoxNotified = true;
        showToast({
          icon:'📦',
          title:'صندوق الوقت الضائع فاضي',
          body:'خلصت الساعة اللي في الصندوق. من دلوقتي أي وقت راحة هيتسحب من التايمر الأساسي.',
          duration: 9000,
        });
      }
    }
    persistFlow();
  }
  renderLostBox();
}

function renderLostBox(){
  if(!flow || flow.lostBoxMs == null) return;
  const ms = flow.lostBoxMs;
  const pct = Math.max(0, Math.min(100, (ms / LOSTBOX_TOTAL_MS) * 100));
  const empty = ms <= 0;
  const inBreak = currentBreakEndTs() != null;
  const clockText = fmtClock(Math.ceil(ms / 1000));

  lostBoxBtn.style.setProperty('--pct', pct + '%');
  lostBoxBtn.classList.toggle('empty', empty);

  // سطر صغير جوا كارت الراحة (لو ظاهر دلوقتي)
  const note = document.getElementById('boxNote');
  if(note){
    note.classList.toggle('empty', empty);
    note.textContent = empty
      ? '📦 الصندوق فاضي — الوقت ده بيتسحب من التايمر الأساسي'
      : `📦 بيتسحب من صندوق الوقت الضائع — باقي ${clockText}`;
  }

  if(lostBoxModal.classList.contains('hidden-view')) return;
  lostBoxClock.textContent = clockText;
  lostBoxBar.style.width = pct + '%';
  lostBoxStatus.classList.toggle('draining', inBreak && !empty);
  lostBoxStatus.classList.toggle('empty', empty);
  lostBoxStatus.textContent = empty
    ? 'الصندوق فاضي — أي راحة دلوقتي بتتسحب من التايمر الأساسي.'
    : inBreak
      ? 'بيتسحب دلوقتي… التايمر الأساسي مش بينقص.'
      : 'ثابت — هيبدأ يتسحب أول ما تاخد وقت راحة.';
}

lostBoxBtn.addEventListener('click', () => {
  lostBoxModal.classList.remove('hidden-view');
  renderLostBox();
});
lostBoxCloseBtn.addEventListener('click', () => lostBoxModal.classList.add('hidden-view'));
lostBoxModal.addEventListener('click', e => {
  if(e.target === lostBoxModal) lostBoxModal.classList.add('hidden-view');
});

/* إشعار بيدخل من اليمين */
function showToast({ icon = '🔔', title, body, duration = 7000 }){
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `
    <span class="toast-icon">${icon}</span>
    <div class="toast-text">
      <div class="toast-title">${title}</div>
      <div class="toast-body">${body}</div>
    </div>
    <button class="toast-close" aria-label="إغلاق">×</button>
  `;
  toastStack.appendChild(el);
  void el.offsetWidth; // عشان الأنيميشن يشتغل
  el.classList.add('show');
  const hide = () => { el.classList.remove('show'); setTimeout(() => el.remove(), 450); };
  el.querySelector('.toast-close').addEventListener('click', hide);
  setTimeout(hide, duration);
}

/* ============================================================
   Init
   ============================================================ */
renderSideList();
renderDayList();
resumeFlowIfAny();