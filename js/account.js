/* account.js — صفحة الحساب (بيتحمل بعد App.boot) */
(function(){
  const $ = id => document.getElementById(id);
  const msg = (t, ok) => { const el = $('msg'); el.textContent = t; el.className = 'msg' + (t ? (ok ? ' ok' : ' err') : ''); };

  const fmtLeft = sec => {
    const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.ceil(sec % 3600 / 60);
    return d > 0 ? `${d} يوم و${h} ساعة` : h > 0 ? `${h} ساعة و${m} دقيقة` : `${Math.max(1, m)} دقيقة`;
  };
  function mapErr(e){
    const m = (e && e.message) || String(e); let x;
    if((x = m.match(/NAME_LOCKED:(\d+)/))) return `اسم المستخدم متقفل، تقدر تغيّره بعد ${fmtLeft(+x[1])}`;
    if((x = m.match(/DISPLAY_COOLDOWN:(\d+)/))) return `استنى ${x[1]} ثانية قبل ما تغيّر الاسم الظاهر تاني`;
    if(/BAD_DISPLAY_NAME/.test(m)) return 'الاسم الظاهر من 1 لحد 16 خانة من غير رموز زي @ و .';
    if(/BAD_USERNAME/.test(m)) return 'اسم المستخدم لازم 4 لـ 16 خانة: حروف وأرقام و _ فقط';
    if(/USERNAME_TAKEN/.test(m)) return 'اسم المستخدم ده مستخدم قبل كده، اختار غيره';
    if(/could not find the function/i.test(m)) return 'لازم تشغّل ملف الـ SQL الجديد في Supabase الأول';
    return m;
  }

  /* ---------- عرض البيانات ---------- */
  function nameLockLeft(){
    const t = App.profile.name_changed_at;
    if(!t) return 0;
    const left = Math.ceil((new Date(t).getTime() + 7 * 86400000 - Date.now()) / 1000);
    return left > 0 ? left : 0;
  }
  function paintNameLock(){
    const left = nameLockLeft(), hint = $('fullNameHint');
    $('fullName').disabled = left > 0;
    hint.className = 'fhint' + (left > 0 ? ' lock' : '');
    hint.textContent = left > 0
      ? `اسم المستخدم متقفل، تقدر تغيّره بعد ${fmtLeft(left)}.`
      : 'فريد (محدش يقدر ياخده): 4 لـ 16 خانة، حروف وأرقام و _ فقط. بيتغير مرة كل 7 أيام.';
  }
  function paintLive(){
    const p = App.profile;
    $('acctAvatar').innerHTML = App.avatar(p, 'xl');
    if(!isG){
      $('pointsNum').textContent = App.points();
      const inHour = (p.study_minutes || 0) % 60;
      $('pointsBar').style.width = (inHour / 60 * 100) + '%';
      $('pointsNote').textContent = `باقي ${60 - inHour} دقيقة مذاكرة على الـ 10 نقاط الجايين`;
    }
    paintNameLock();
  }
  const isG = App.isGuardian();
  if(isG){
    document.querySelectorAll('.student-only').forEach(el => el.remove());
    document.querySelectorAll('.guardian-only').forEach(el => el.classList.remove('hidden-view'));
    $('pageSub').textContent = 'بياناتك (حساب ولي أمر)';
  }
  const p0 = App.profile;
  $('displayName').value = p0.display_name || '';
  $('fullName').value = p0.full_name || '';
  $('email').value = App.user.email || '';
  paintLive();
  document.addEventListener('profile-changed', paintLive);

  /* ---------- المرحلة الدراسية ---------- */
  const ts = isG ? null : $('trackSelect');
  if(ts){
  ts.innerHTML = Object.entries(TRACKS).map(([id, t]) => `<option value="${id}">${t.label}</option>`).join('');
  ts.value = p0.track;
  ts.addEventListener('change', async () => {
    const next = ts.value, prev = App.profile.track;
    const ok = await UI.confirm({
      title: 'تغيير المرحلة الدراسية', icon: '🎓', okText: 'غيّر',
      message: `موادك في المذاكرة هتتغير لـ "${TRACKS[next].label}".\nاللي ذاكرته قبل كده فضل محفوظ.`,
    });
    if(!ok){ ts.value = prev; return; }
    try{
      await UI.busy('جاري التغيير…', async () => {
        const { error } = await sb.from('profiles').update({ track: next }).eq('id', App.user.id);
        if(error) throw error;
        App.profile.track = next;
      });
      buildPlatforms();
      msg('اتغيرت المرحلة ✓', true);
    }catch(e){ ts.value = prev; msg(mapErr(e)); }
  });
  }

  /* ---------- منصات المدرسين (لحد منصتين لكل مادة، حسب مرحلتك) ---------- */
  function buildPlatforms(){
    let plats = {};
    try{ plats = JSON.parse(Store.getItem('almansa_platforms') || '{}'); }catch(e){}
    $('platformsBox').innerHTML = App.subjectsFor(App.profile.track).map(([id, name]) =>
      `<div class="plat-subject"><b>${App.esc(name)}</b>` +
      [0, 1].map(i => {
        const p = (plats[id] || [])[i] || {};
        return `<div class="plat-row">
          <input data-p="${id}:${i}:name" maxlength="30" placeholder="اسم المنصة${i ? ' (اختياري)' : ''}" value="${App.esc(p.name || '')}">
          <input data-p="${id}:${i}:url" dir="ltr" placeholder="https://..." value="${App.esc(p.url || '')}">
        </div>`;
      }).join('') + `</div>`).join('');
  }
  if(!isG) buildPlatforms();

  function collectPlatforms(){
    let out = {};
    try{ out = JSON.parse(Store.getItem('almansa_platforms') || '{}'); }catch(e){}
    for(const [id, name] of App.subjectsFor(App.profile.track)){
      const list = [];
      for(const i of [0, 1]){
        const n = document.querySelector(`[data-p="${id}:${i}:name"]`).value.trim();
        const u = document.querySelector(`[data-p="${id}:${i}:url"]`).value.trim();
        if(!n && !u) continue;
        if(!n || !u) return { error: `كمّل اسم المنصة ورابطها في ${name}` };
        if(!/^https?:\/\//i.test(u)) return { error: `الرابط في ${name} لازم يبدأ بـ http:// أو https://` };
        list.push({ name: n, url: u });
      }
      if(list.length) out[id] = list; else delete out[id];
    }
    return { out };
  }

  /* ---------- حفظ ---------- */
  $('saveBtn').addEventListener('click', async () => {
    msg('');
    const display = $('displayName').value.trim(), full = $('fullName').value.trim(), p = App.profile;
    const dnErr = App.checkDisplayName(display);
    if(dnErr) return msg(dnErr);
    const unErr = App.checkUsername(full);
    if(unErr) return msg(unErr);
    const pl = isG ? { out: null } : collectPlatforms();
    if(pl.error) return msg(pl.error);

    const nameChanged = full !== p.full_name, dispChanged = display !== p.display_name;
    if(nameChanged){
      const ok = await UI.confirm({
        title: 'تغيير اسم المستخدم', icon: '✏️', okText: 'أيوه، غيّره',
        message: `هتغيّر اسم المستخدم لـ "${full}".\nبعد كده مش هتقدر تغيّره تاني قبل 7 أيام.`,
      });
      if(!ok) return;
    }
    try{
      await UI.busy('جاري الحفظ…', async () => {
        if(nameChanged || dispChanged){
          const { data, error } = await sb.rpc('update_names', { p_full_name: full, p_display_name: display });
          if(error) throw error;
          Object.assign(App.profile, data);
        }
        if(!isG){ Store.setItem('almansa_platforms', JSON.stringify(pl.out)); await Store.flush(); }
      });
      $('displayName').value = App.profile.display_name;
      $('fullName').value = App.profile.full_name;
      paintLive(); App.refreshNav();
      msg('اتحفظ ✓', true);
    }catch(e){ msg(mapErr(e)); }
  });

  /* ---------- تغيير الباسورد (بتأكيد من الإيميل) ---------- */
  // رسالة "Reset password" العادية من Supabase، واللينك اللي فيها بيرجّعك للمنصة لتأكيد التغيير
  const sendResetMail = async () => {
    const { error } = await sb.auth.resetPasswordForEmail(App.user.email, {
      redirectTo: new URL('index.html?pwconfirm=1', location.href).href,
    });
    if(error) throw new Error(/rate|seconds|only request/i.test(error.message)
      ? 'بعتنا رسايل كتير، استنى شوية وجرب تاني.' : 'معرفتش أبعت رسالة التأكيد: ' + error.message);
  };
  $('changePwBtn').addEventListener('click', async () => {
    const email = App.user.email;
    const vals = await UI.fields({
      title: 'تغيير الباسورد', icon: '🔐', okText: 'تأكيد',
      message: 'اكتب الباسورد الحالي، وبعدين الباسورد الجديد مرتين. هنبعتلك رسالة على الإيميل تأكد منها التغيير.',
      fields: [
        { id: 'old', label: 'الباسورد الحالي', type: 'password', autocomplete: 'current-password' },
        { id: 'n1',  label: 'الباسورد الجديد', type: 'password', autocomplete: 'new-password' },
        { id: 'n2',  label: 'أكّد الباسورد الجديد', type: 'password', autocomplete: 'new-password' },
      ],
      validate: v => {
        if(!v.old || !v.n1 || !v.n2) return 'املا كل الخانات';
        if(v.n1.length < 6 || v.n1.length > 72) return 'الباسورد الجديد لازم يكون من 6 لـ 72 خانة';
        if(v.n1 !== v.n2) return 'الباسوردين الجداد مش متطابقين';
        if(v.n1 === v.old) return 'الباسورد الجديد لازم يختلف عن القديم';
        return '';
      },
      submit: async v => {
        let r = await sb.rpc('request_password_change', { p_old: v.old, p_new: v.n1 });
        if(r.error) throw new Error(App.errText(r.error));
        if(r.data !== 'OK') throw new Error(App.pwCode(r.data));
        await sendResetMail();
      },
    });
    if(vals) UI.resend({
      title: 'راجع إيميلك', icon: '📧', seconds: 60, onResend: sendResetMail,
      message: `بعتنا رسالة "Reset password" على ${email}.\nدوس على اللينك اللي جواها خلال 30 دقيقة من أول إرسال عشان الباسورد يتغير (بص في Spam لو مجتش).\nلحد ما تأكد، الباسورد القديم هو اللي شغال.`,
    });
  });

  /* ---------- قص ورفع الصورة ---------- */
  const modal = $('cropModal'), cv = $('cropCanvas'), ctx = cv.getContext('2d'), zoom = $('cropZoom');
  const V = 280;
  let img = null, base = 1, z = 1, ox = 0, oy = 0, drag = null;

  const clamp = () => {
    const s = base * z;
    ox = Math.min(0, Math.max(V - img.width * s, ox));
    oy = Math.min(0, Math.max(V - img.height * s, oy));
  };
  const draw = () => { ctx.clearRect(0, 0, V, V); ctx.drawImage(img, ox, oy, img.width * base * z, img.height * base * z); };

  $('changePhotoBtn').addEventListener('click', () => $('photoInput').click());
  $('photoInput').addEventListener('change', e => {
    const f = e.target.files[0];
    e.target.value = '';
    if(!f) return;
    if(f.size > 8 * 1024 * 1024) return UI.alert({ title: 'الصورة كبيرة', message: 'اختار صورة أقل من 8 ميجا.' });
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      img = im; base = Math.max(V / im.width, V / im.height); z = 1; zoom.value = 1;
      ox = (V - im.width * base) / 2; oy = (V - im.height * base) / 2;
      draw(); modal.classList.remove('hidden-view'); URL.revokeObjectURL(url);
    };
    im.onerror = () => UI.alert({ title: 'مقدرتش أفتح الصورة', message: 'جرب صورة تانية (JPG أو PNG).' });
    im.src = url;
  });
  zoom.addEventListener('input', () => {
    const cx = (V / 2 - ox) / (base * z), cy = (V / 2 - oy) / (base * z);
    z = parseFloat(zoom.value);
    ox = V / 2 - cx * base * z; oy = V / 2 - cy * base * z;
    clamp(); draw();
  });
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ox, oy }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if(!drag) return;
    ox = drag.ox + (e.clientX - drag.x); oy = drag.oy + (e.clientY - drag.y);
    clamp(); draw();
  });
  ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, () => { drag = null; }));
  $('cropCancel').addEventListener('click', () => modal.classList.add('hidden-view'));

  $('cropSave').addEventListener('click', async () => {
    const out = document.createElement('canvas'); out.width = out.height = 512;
    const k = 512 / V;
    out.getContext('2d').drawImage(img, ox * k, oy * k, img.width * base * z * k, img.height * base * z * k);
    const blob = await new Promise(r => out.toBlob(r, 'image/jpeg', 0.9));
    modal.classList.add('hidden-view');
    try{
      await UI.busy('جاري رفع الصورة…', async () => {
        const path = `${App.user.id}/avatar.jpg`;
        const up = await sb.storage.from('avatars').upload(path, blob, { upsert: true, contentType: 'image/jpeg' });
        if(up.error) throw up.error;
        const url = sb.storage.from('avatars').getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
        const { error } = await sb.from('profiles').update({ avatar_url: url }).eq('id', App.user.id);
        if(error) throw error;
        App.profile.avatar_url = url;
      });
      paintLive(); App.refreshNav();
      msg('الصورة اتغيرت ✓', true);
    }catch(e){ UI.alert({ title: 'فشل رفع الصورة', message: mapErr(e) }); }
  });
})();
