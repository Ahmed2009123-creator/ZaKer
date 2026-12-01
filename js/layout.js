/* ===== layout.js — حماية الصفحات + السايد بار + الثيم + الحساب ===== */
const THEMES = { classic: 'الأساسي', modern: 'حديث فاتح', victorian: 'فيكتوري' };
/* كل المواد الممكنة + المواد بتاعة كل تصنيف دراسي */
const CATALOG = {
  arabic:    { name:'اللغة العربية',   glyph:'ع', seal:'#A9C98C', tag:'نحو · بلاغة · نصوص' },
  english:   { name:'اللغة الإنجليزية', glyph:'E', seal:'#C9A94A', tag:'Grammar · Vocab' },
  math:      { name:'الرياضيات',       glyph:'ر', seal:'#7A1F33', tag:'جبر · هندسة' },
  science:   { name:'العلوم',          glyph:'ع', seal:'#6FA58A', tag:'علوم متكاملة' },
  social:    { name:'الدراسات',        glyph:'د', seal:'#B8864B', tag:'تاريخ · جغرافيا' },
  physics:   { name:'الفيزياء',        glyph:'ف', seal:'#B97A4A', tag:'قوانين · مسائل' },
  chemistry: { name:'الكيمياء',        glyph:'ك', seal:'#6E9BC4', tag:'تفاعلات · معادلات' },
  biology:   { name:'الأحياء',         glyph:'ح', seal:'#7FB069', tag:'خلية · وراثة' },
  history:   { name:'التاريخ',         glyph:'ت', seal:'#A8794F', tag:'أحداث · عصور' },
  geography: { name:'الجغرافيا',       glyph:'ج', seal:'#5E9C9C', tag:'خرائط · مناخ' },
  stats:     { name:'الإحصاء',         glyph:'إ', seal:'#9A7FC0', tag:'بيانات · احتمالات' },
  lang2:     { name:'اللغة الثانية',   glyph:'L', seal:'#C27A9E', tag:'لغة أجنبية' },
};
const TRACKS = {
  prep:        { label:'إعدادي',            subjects:['arabic','english','science','social','math'] },
  sci_science: { label:'ثانوي — علمي علوم',  subjects:['arabic','english','physics','chemistry','biology','lang2'] },
  sci_math:    { label:'ثانوي — علمي رياضة', subjects:['arabic','english','physics','chemistry','math','lang2'] },
  arts:        { label:'ثانوي — أدبي',       subjects:['arabic','english','history','geography','stats','lang2'] },
};

const NAV_ITEMS = [
  ['account', 'account.html', '👤', 'حسابي'],
  ['study',   'study.html',   '📚', 'المذاكرة'],
  ['stats',   'stats.html',   '📊', 'الإحصائيات'],
  ['parents', 'parents.html', '👪', 'متابعة أولياء الأمور'],
  ['themes',  'themes.html',  '🎨', 'التصاميم'],
];
/* حساب ولي الأمر: الحساب + متابعة الطلاب بس */
const NAV_GUARDIAN = [
  ['account', 'account.html', '👤', 'حسابي'],
  ['parents', 'parents.html', '👨‍👩‍👧', 'تابع طلابك'],
  ['themes',  'themes.html',  '🎨', 'التصاميم'],
];
const GUARDIAN_BLOCKED_PAGES = ['study', 'stats'];

const App = {
  user: null, profile: null,
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  points(p = App.profile){ return Math.floor(((p && p.study_minutes) || 0) / 60) * 10; },
  shownName(p = App.profile){ return (p && p.display_name) || 'مستخدم'; },
  isGuardian(p = App.profile){ return !!(p && p.role === 'guardian'); },
  /* اسم المستخدم (Name): فريد، 4 لـ 16 خانة، حروف وأرقام و _ فقط */
  checkUsername(v){
    if(/\s/.test(v)) return 'اسم المستخدم مينفعش فيه مسافات.';
    if(/[^\p{L}\p{N}_]/u.test(v)) return 'اسم المستخدم مينفعش فيه رموز — بس حروف وأرقام وعلامة _ .';
    const n = Array.from(v).length;
    if(n < 4) return 'اسم المستخدم لازم يكون 4 خانات على الأقل.';
    if(n > 16) return 'اسم المستخدم لازم يكون 16 خانة على الأكتر.';
    return '';
  },
  /* الاسم الظاهر (Display name): من 1 لحد 16 خانة، ممكن يتكرر، من غير رموز زي @ و . */
  checkDisplayName(v){
    if(!v) return 'اكتب الاسم الظاهر.';
    if(/[^\p{L}\p{N} _-]/u.test(v)) return 'الاسم الظاهر مينفعش فيه رموز زي @ و . — المسموح حروف وأرقام ومسافة و _ و - .';
    if(Array.from(v).length > 16) return 'الاسم الظاهر لحد 16 خانة.';
    return '';
  },
  errText(e){
    const m = (e && e.message) || String(e); let x;
    if((x = m.match(/DISPLAY_COOLDOWN:(\d+)/))) return `استنى ${x[1]} ثانية وجرب تاني.`;
    if(/BAD_DISPLAY_NAME/.test(m)) return 'الاسم الظاهر مش مطابق للشروط (من 1 لحد 16 خانة، من غير رموز زي @ و .).';
    if(/BAD_USERNAME/.test(m)) return 'اسم المستخدم لازم 4 لـ 16 خانة: حروف وأرقام و _ فقط.';
    if(/USERNAME_TAKEN/.test(m)) return 'اسم المستخدم ده مستخدم قبل كده، اختار غيره.';
    if((x = m.match(/NAME_LOCKED:(\d+)/))) return 'اسم المستخدم متقفل لحد ما يعدي 7 أيام من آخر تغيير.';
    if(/could not find the function/i.test(m)) return 'لازم تشغّل ملف الـ SQL الجديد في Supabase الأول.';
    return m;
  },
  /* لوحة إجبارية لتغيير اسم المستخدم أو الاسم الظاهر لو مش مطابقين للشروط */
  async fixName(kind){
    const isUser = kind === 'user';
    const cur = (isUser ? App.profile.full_name : App.profile.display_name) || '';
    await UI.form({
      title: isUser ? 'لازم تختار اسم مستخدم' : 'لازم تغيّر الاسم الظاهر', icon: '✏️', okText: 'حفظ', maxLength: 20,
      message: isUser
        ? 'اسم المستخدم هو اللي بيميزك على المنصة، ولازم يكون فريد (مفيش حد تاني يستخدمه).'
        : 'الاسم الظاهر الحالي مش مطابق للشروط الجديدة، ولازم تغيّره عشان تكمل.',
      rules: isUser
        ? ['حروف وأرقام وعلامة _ بس (من غير مسافات أو رموز)', 'من 4 لـ 16 خانة', 'لازم يكون اسم محدش استخدمه قبلك']
        : ['من خانة واحدة لحد 16 خانة (حروف وأرقام ومسافة و _ و -)', 'من غير رموز زي @ و . أو أي رموز غريبة', 'ممكن يتكرر مع مستخدمين تانيين'],
      initial: Array.from(cur.replace(isUser ? /[^\p{L}\p{N}_]/gu : /[^\p{L}\p{N} _-]/gu, '')).slice(0, 16).join(''),
      validate: isUser ? App.checkUsername : App.checkDisplayName,
      submit: async v => {
        try{
          const args = isUser ? { p_full_name: v, p_display_name: App.profile.display_name }
                              : { p_full_name: App.profile.full_name, p_display_name: v };
          const { data, error } = await sb.rpc('update_names', args);
          if(error) throw error;
          Object.assign(App.profile, data);
        }catch(e){ throw new Error(App.errText(e)); }
        App.refreshNav();
      },
    });
  },
  pwCode(c){
    c = String(c || ''); let x;
    if(c === 'WRONG_PASSWORD') return 'الباسورد الحالي غلط.';
    if((x = c.match(/^LOCKED:(\d+)/))) return `محاولات غلط كتير. استنى ${Math.ceil(+x[1] / 60)} دقيقة وجرب تاني.`;
    if(c === 'SAME_PASSWORD') return 'الباسورد الجديد لازم يختلف عن القديم.';
    if(c === 'BAD_NEW') return 'الباسورد الجديد لازم يكون من 6 لـ 72 خانة.';
    if((x = c.match(/^TOO_SOON:(\d+)/))) return `استنى ${x[1]} ثانية قبل ما تطلب تاني.`;
    if(c === 'NOT_AUTH' || c === 'NO_PROFILE') return 'في مشكلة في الحساب، اعمل تسجيل خروج ودخول تاني.';
    return 'حصل خطأ: ' + c;
  },
  /* خروج محلي إجباري (بعد تغيير الباسورد من أي جهاز) */
  async forceLogout(reason = 'pw'){
    Auth.hardClear();
    location.replace(reason === 'pw' ? 'index.html?pw=changed' : 'index.html?expired=1');
    await new Promise(() => {});
  },
  async onPasswordChanged(){
    if(App._pwNotified) return;
    App._pwNotified = true;
    await UI.alert({ title: 'تم تغيير الباسورد', icon: '✅', okText: 'تمام',
      message: 'الباسورد اتغير واتسجل خروجك من كل الأجهزة.\nادخل بالباسورد الجديد.' });
    await App.forceLogout();
  },
  /* حذف الحساب نهائيًا: تأكيد + الباسورد الحالي */
  async deleteAccount(){
    const ok = await UI.confirm({ title: 'حذف الحساب نهائيًا؟', icon: '🗑️', danger: true, okText: 'كمّل',
      message: 'بياناتك كلها هتتمسح (المواد والتاسكات والإحصائيات والنقاط والصورة) ومش هتقدر ترجعها.\nالإيميل هيبقى متاح تعمل بيه حساب جديد.' });
    if(!ok) return;
    const done = await UI.fields({
      title: 'اكتب الباسورد للتأكيد', icon: '🔐', danger: true, okText: 'احذف حسابي',
      message: 'ده آخر خطوة. الحذف نهائي.',
      fields: [{ id: 'pw', label: 'الباسورد الحالي', type: 'password', autocomplete: 'current-password' }],
      validate: v => v.pw ? '' : 'اكتب الباسورد الحالي',
      submit: async v => {
        try{
          const chk = await sb.rpc('check_my_password', { p_password: v.pw });
          if(chk.error) throw chk.error;
          if(chk.data !== 'OK') throw new Error(App.pwCode(chk.data));
          await sb.storage.from('avatars').remove([`${App.user.id}/avatar.jpg`]).catch(() => {});
          const { data, error } = await sb.rpc('delete_my_account', { p_password: v.pw });
          if(error) throw error;
          if(data !== 'OK') throw new Error(App.pwCode(data));
        }catch(e){ throw new Error(e.message && !/^حصل خطأ|الباسورد|محاولات/.test(e.message) ? App.errText(e) : e.message); }
      },
    });
    if(!done) return;
    Auth.hardClear();
    location.replace('index.html?deleted=1');
    await new Promise(() => {});
  },
  /* كمبيوتر ولا لأ (تليفون / تابلت / أي جهاز لمس) */
  isDesktop(){
    const ua = navigator.userAgent || '';
    const mobileUA = /Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle|webOS/i.test(ua);
    const iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    const coarse = matchMedia('(hover:none) and (pointer:coarse)').matches;
    return !(mobileUA || iPadOS || coarse);
  },
  /* تليفون (مش تابلت): بنستخدمها عشان الزرار العائم للنقاط */
  isPhone(){
    const ua = navigator.userAgent || '';
    if(/iPhone|iPod/.test(ua) || /Android.*Mobile/i.test(ua)) return true;
    return matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600;
  },
  subjectsFor(track){ return (TRACKS[track] || TRACKS.prep).subjects.map(id => [id, CATALOG[id].name]); },
  async pickTrack(){
    const id = await UI.choose({
      title: 'اختار مرحلتك الدراسية',
      message: 'هنظبطلك المواد على حسب مرحلتك، وتقدر تغيرها بعدين من إعدادات حسابك.',
      options: Object.entries(TRACKS).map(([k, t]) => ({ id: k, label: t.label })),
    });
    const { error } = await sb.from('profiles').update({ track: id }).eq('id', App.user.id);
    if(error) throw error;
    App.profile.track = id;
  },

  avatar(p = App.profile, cls = ''){
    const inner = p && p.avatar_url
      ? `<img src="${App.esc(p.avatar_url)}" alt="">`
      : App.esc(Array.from(App.shownName(p))[0] || '؟');
    return `<span class="avatar ${cls}">${inner}</span>`;
  },

  applyTheme(t){
    t = THEMES[t] ? t : 'classic';
    document.documentElement.dataset.theme = t;
    try{ localStorage.setItem('theme_hint', t); }catch(e){}
  },

  async loadProfile(){
    for(let i = 0; i < 3; i++){
      const { data } = await sb.from('profiles').select('*').eq('id', App.user.id).maybeSingle();
      if(data){ App.profile = data; return; }
      await new Promise(r => setTimeout(r, 700));
    }
    throw new Error('مفيش بروفايل للحساب ده — اتأكد إن الـ SQL اتنفذ كامل (trigger التسجيل).');
  },

  refreshNav(){
    const box = document.getElementById('navUser');
    if(!box || !App.profile) return;
    const sub = App.isGuardian() ? 'ولي أمر' : `⭐ ${App.points()} نقطة`;
    box.innerHTML = `${App.avatar()}<div class="nav-user-text"><b>${App.esc(App.shownName())}</b><span>${sub}</span></div>`;
  },

  injectNav(page){
    document.body.classList.add('has-nav');
    const nav = document.createElement('aside');
    nav.className = 'app-nav'; nav.id = 'appNav';
    nav.innerHTML =
      `<button class="nav-close" id="navClose" type="button" aria-label="إغلاق">×</button><div class="nav-brand">ZaKer</div><div class="nav-user" id="navUser"></div>` +
      (App.isGuardian() ? NAV_GUARDIAN : NAV_ITEMS).map(([id, href, ic, label]) =>
        `<a class="nav-link${id === page ? ' active' : ''}" href="${href}"><span>${ic}</span><b>${label}</b>` +
        (id === 'parents' ? '<i class="nav-badge hidden-view" id="navBadge"></i>' : '') + `</a>`).join('') +
      `<div class="nav-spacer"></div>` +
      `<button class="nav-link nav-danger" id="deleteAcctBtn" type="button"><span>🗑️</span><b>حذف الحساب</b></button>` +
      `<button class="nav-link nav-logout" id="logoutBtn"><span>🚪</span><b>تسجيل الخروج</b></button>`;
    /* التليفون: هيدر فوق (لوجو + اسم + زرار 3 شرطات) والسايد بار بيفتح من الزرار */
    const head = document.createElement('header');
    head.className = 'm-header';
    head.innerHTML = `<button class="m-burger" id="mBurger" type="button" aria-label="القايمة" aria-expanded="false"><i></i><i></i><i></i></button>
      <div class="m-brand"><img src="ICON.png" alt="" onerror="this.remove()"><b>ZaKer</b></div>`;
    const backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    document.body.append(head, nav, backdrop);
    const setOpen = o => {
      document.body.classList.toggle('nav-open', o);
      document.getElementById('mBurger').setAttribute('aria-expanded', String(o));
    };
    document.getElementById('mBurger').addEventListener('click', () => setOpen(!document.body.classList.contains('nav-open')));
    backdrop.addEventListener('click', () => setOpen(false));
    document.getElementById('navClose').addEventListener('click', () => setOpen(false));
    addEventListener('keydown', e => { if(e.key === 'Escape') setOpen(false); });
    matchMedia('(min-width:901px)').addEventListener('change', e => { if(e.matches) setOpen(false); });
    document.getElementById('logoutBtn').addEventListener('click', App.logout);
    document.getElementById('deleteAcctBtn').addEventListener('click', App.deleteAccount);
    App.refreshNav();
  },

  /* ---------- متابعة ولي الأمر: الشارة الحمرا والإشعارات (صندوق الوارد) ---------- */
  setBadge(n){
    App._badge = n || 0;
    const el = document.getElementById('navBadge');
    if(!el) return;
    el.textContent = n > 9 ? '9+' : String(n);
    el.classList.toggle('hidden-view', !n);
  },
  noteText(n, role){
    const u = (n.payload && n.payload.username) || '';
    const T = role === 'guardian' ? {
      student_linked:   `تمت مشاركة حسابك بحساب الطالب ${u}`,
      request_rejected: `الطالب ${u} رفض طلب المتابعة`,
      cancel_requested: `الطالب ${u} عايز يلغي المراقبة. راجع قسم \"تابع طلابك\"`,
      cancel_auto:      `اتلغت متابعة الطالب ${u} تلقائيًا لأن طلب الإلغاء فضل 7 أيام من غير رد`,
    } : {
      guardian_linked:  `رحّب بولي أمرك ${u} في حسابك`,
      cancel_approved:  `ولي الأمر ${u} وافق على إلغاء المراقبة`,
      cancel_rejected:  `ولي الأمر ${u} رفض طلب إلغاء المراقبة`,
      guardian_removed: `ولي الأمر ${u} أوقف متابعة حسابك`,
      cancel_auto:      `اتلغت مراقبة ولي الأمر ${u} تلقائيًا لأنه ما ردش على طلب الإلغاء خلال 7 أيام`,
    };
    return T[n.kind] || '';
  },
  startInbox(){
    const tick = async () => {
      if(document.visibilityState === 'hidden') return;
      try{
        const { data, error } = await sb.rpc('my_inbox');
        if(error || !data || data.code !== 'OK') return;
        App.setBadge(data.badge);
        (data.notes || []).forEach(n => {
          const t = App.noteText(n, data.role);
          if(t) UI.toast({ icon: '👪', message: t, duration: 8000 });
        });
        if((data.notes || []).length) document.dispatchEvent(new CustomEvent('inbox-notes', { detail: data.notes }));
        document.dispatchEvent(new CustomEvent('inbox-badge', { detail: data.badge }));
      }catch(e){}
    };
    tick();
    setInterval(tick, 20000);
    document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') tick(); });
  },
  /* نبضة الحضور للطالب: أونلاين / بيذاكر (من صفحة المذاكرة بس) / في راحة */
  startPresence(page){
    const info = () => {
      let status = 'online', subject = null;
      if(page === 'study' && typeof flow !== 'undefined' && flow && flow.phase){
        const e = flow.subjects && flow.subjects[flow.subjectIndex];
        if(flow.phase === 'main' && e && e.kind !== 'break'){ status = 'studying'; subject = e.displayName; }
        else if(flow.phase === 'break' || flow.phase === 'prayer' || flow.phase === 'halfbreak') status = 'break';
      }
      return { status, subject };
    };
    const beat = () => {
      const { status, subject } = info();
      sb.rpc('student_heartbeat', { p_device: Store.device, p_status: status, p_subject: subject }).then(() => {}, () => {});
    };
    beat();
    setInterval(() => { if(document.visibilityState === 'visible' || page === 'study') beat(); }, 30000);
    document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') beat(); });
  },

  async logout(){
    const running = Store.getItem('almansa_flow_v1');
    const ok = await UI.confirm({
      title: 'تسجيل الخروج', icon: '🚪', okText: 'اخرج', danger: true,
      message: 'متأكد إنك عايز تخرج من حسابك؟' + (running ? '\nيومك الشغال هيفضل محفوظ وتكمله لما تدخل تاني.' : ''),
    });
    if(!ok) return;
    await UI.busy('جاري تسجيل الخروج…', async () => {
      try{ await Store.flush(); }catch(e){}
      await sb.auth.signOut();
      Auth.hardClear();
    });
    location.replace('index.html');
  },

  async boot(page){
    try{
      const { data: { session } } = await sb.auth.getSession();
      if(!session){ location.replace('index.html'); await new Promise(() => {}); }
      App.user = session.user;
      // الجلسة لازم تكون لسه صالحة على السيرفر (لو الباسورد اتغير من جهاز تاني بتتلغي)
      if(!(await Auth.isValid())) await App.forceLogout('expired');
      await Promise.all([Store.load(App.user.id), App.loadProfile()]);
      // جلسة أقدم من آخر تغيير باسورد = لازم تدخل بالباسورد الجديد
      App._pwAt = App.profile.password_changed_at || null;
      if(App._pwAt && new Date(App._pwAt) > new Date(session.user.last_sign_in_at || 0)) await App.forceLogout();
      App.applyTheme(App.profile.theme);
      // ولي الأمر ملوش صفحات المذاكرة والإحصائيات والتصاميم
      if(App.isGuardian() && GUARDIAN_BLOCKED_PAGES.includes(page)){ location.replace('parents.html'); await new Promise(() => {}); }
      App.injectNav(page);
      if(!App.isGuardian() && !App.profile.track) await App.pickTrack();
      if(App.checkUsername(App.profile.full_name || '')) await App.fixName('user');
      if(App.checkDisplayName(App.profile.display_name || '')) await App.fixName('display');

      sb.channel('profile-' + App.user.id).on('postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'profiles', filter: 'id=eq.' + App.user.id },
        p => {
          if((p.new.password_changed_at || null) !== App._pwAt){ App.onPasswordChanged(); return; }
          App.profile = p.new;
          App.applyTheme(p.new.theme);
          App.refreshNav();
          document.dispatchEvent(new CustomEvent('profile-changed'));
        }).subscribe();

      App.startInbox();
      if(!App.isGuardian()) App.startPresence(page);

      const recheck = async () => { if(!(await Auth.isValid())) App.forceLogout('expired'); };
      setInterval(recheck, 60000);
      document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible') recheck(); });

      sb.auth.onAuthStateChange(ev => { if(ev === 'SIGNED_OUT') location.replace('index.html'); });
    }catch(err){
      console.error(err);
      document.body.innerHTML = `<div class="boot-error"><h2>مقدرناش نحمّل حسابك</h2><p>${App.esc(err.message || err)}</p><button onclick="location.reload()">جرب تاني</button></div>`;
      await new Promise(() => {});
    }
  },

  /* بيحمل سكريبتات الصفحة بالترتيب بعد ما الحساب والداتا يجهزوا */
  async loadScripts(list){
    for(const src of list){
      await new Promise((ok, fail) => {
        const s = document.createElement('script');
        s.src = src; s.onload = ok; s.onerror = () => fail(new Error('فشل تحميل ' + src));
        document.body.appendChild(s);
      });
    }
    UI.hideSplash();
  },
};

document.documentElement.classList.toggle('is-phone', App.isPhone());
