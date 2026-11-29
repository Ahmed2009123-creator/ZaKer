/* ===== core.js — اتصال Supabase + Store (بديل localStorage لمفاتيح almansa_*) ===== */
const SUPABASE_URL = 'https://mfwvrddbvlcghnieibck.supabase.co';
const SUPABASE_KEY = 'sb_publishable_KpqgWdcwx7kA9fZIrS1rxQ_JhRfrang';
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

/* Store: نسخة محلية في الذاكرة + رفع للسيرفر (بعد 0.9 ثانية من آخر تغيير) + استقبال لحظي من الأجهزة التانية.
   كل صف في user_state قيمته { d: رقم الجهاز, t: الوقت, v: البيانات } — الجهاز بيتجاهل اللي كتبه هو. */
const Store = (() => {
  const cache = {}, timers = {}, listeners = [];
  const device = (self.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Math.random()).slice(2);
  let uid = null, channel = null;

  // أرقام الـ intervals خاصة بكل جهاز، فبنشيلها قبل الحفظ عشان الأجهزة ما تفضلش تتبادل تحديثات بدون سبب
  function normalize(k, s){
    if(k !== 'almansa_flow_v1') return s;
    try{
      const o = JSON.parse(s);
      Object.keys(o).forEach(x => { if(/Interval$/.test(x)) delete o[x]; });
      return JSON.stringify(o);
    }catch(e){ return s; }
  }
  async function send(key){
    const s = cache[key];
    const { error } = await sb.from('user_state').upsert({
      user_id: uid, key,
      value: { d: device, t: Date.now(), v: s == null ? null : JSON.parse(s) },
      updated_at: new Date().toISOString(),
    });
    if(error) console.warn('sync failed:', key, error.message);
  }
  function push(key){
    clearTimeout(timers[key]);
    timers[key] = setTimeout(() => { delete timers[key]; send(key); }, 900);
  }
  function flush(){
    return Promise.all(Object.keys(timers).map(k => { clearTimeout(timers[k]); delete timers[k]; return send(k); }));
  }
  const fromRow = r => (r.value && r.value.v != null) ? JSON.stringify(r.value.v) : null;

  async function load(userId){
    uid = userId;
    const { data, error } = await sb.from('user_state').select('key,value');
    if(error) throw error;
    data.forEach(r => { const s = fromRow(r); if(s != null) cache[r.key] = s; });
    if(channel) sb.removeChannel(channel);
    channel = sb.channel('state-' + uid).on('postgres_changes',
      { event: '*', schema: 'public', table: 'user_state', filter: 'user_id=eq.' + uid },
      p => {
        const r = p.new;
        if(!r || !r.value || r.value.d === device) return;
        const s = fromRow(r);
        if((cache[r.key] ?? null) === s) return;
        if(s == null) delete cache[r.key]; else cache[r.key] = s;
        listeners.forEach(f => f(r.key));
      }).subscribe();
  }

  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'hidden') flush(); });

  return {
    device, load, flush,
    getItem: k => (k in cache ? cache[k] : null),
    setItem(k, v){ v = normalize(k, String(v)); if(cache[k] === v) return; cache[k] = v; push(k); },
    removeItem(k){ if(!(k in cache)) return; delete cache[k]; push(k); },
    onRemote: f => listeners.push(f),
  };
})();

const RealLS = window.localStorage; // التخزين الحقيقي للمتصفح (قبل التحويل)

/* تحويل localStorage للمفاتيح اللي بتبدأ بـ almansa_ لـ Store — كده study.js و stats.js يشتغلوا من غير ما نعدل فيهم */
(() => {
  const real = window.localStorage;
  const mine = k => String(k).startsWith('almansa_');
  const shim = {
    getItem: k => mine(k) ? Store.getItem(k) : real.getItem(k),
    setItem: (k, v) => mine(k) ? Store.setItem(k, v) : real.setItem(k, v),
    removeItem: k => mine(k) ? Store.removeItem(k) : real.removeItem(k),
  };
  try{ Object.defineProperty(window, 'localStorage', { configurable: true, get: () => shim }); }
  catch(e){ console.error('localStorage shim failed', e); }
})();

/* تسجيل الـ service worker عشان المتصفح يعرض "تثبيت التطبيق" */
if('serviceWorker' in navigator){
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

/* أدوات الجلسة: مسح بالقوة + فحص إن الجلسة لسه صالحة على السيرفر */
const Auth = {
  /* بنمسح جلسة Supabase من المتصفح بإيدينا، لأن signOut ساعات بيفشل لو الجلسة اتلغت من السيرفر (وده كان بيعمل لفّة لا نهائية) */
  hardClear(){
    try{
      for(let i = RealLS.length - 1; i >= 0; i--){
        const k = RealLS.key(i);
        if(k && /^sb-.*-auth-token/.test(k)) RealLS.removeItem(k);
      }
    }catch(e){}
    try{ sb.auth.signOut({ scope: 'local' }).catch(() => {}); }catch(e){}
  },
  async isValid(){
    try{
      const { error } = await sb.auth.getUser();
      if(!error) return true;
      const st = error.status;
      if(st === 401 || st === 403 || st === 404 || error.name === 'AuthSessionMissingError') return false;
      return true; // مشكلة نت مؤقتة: منعتبرش الجلسة باظت
    }catch(e){ return true; }
  },
};
