/* account.js — صفحة الحساب (بيتحمل بعد App.boot) */
(function(){
  const $ = id => document.getElementById(id);
  const msg = (t, ok) => { const el = $('msg'); el.textContent = t; el.className = 'msg' + (t ? (ok ? ' ok' : ' err') : ''); };

  function paintLive(){
    const p = App.profile;
    $('acctAvatar').innerHTML = App.avatar(p, 'xl');
    $('pointsNum').textContent = App.points();
    const inHour = (p.study_minutes || 0) % 60;
    $('pointsBar').style.width = (inHour / 60 * 100) + '%';
    $('pointsNote').textContent = `باقي ${60 - inHour} دقيقة مذاكرة على الـ 10 نقاط الجايين`;
  }
  const p0 = App.profile;
  $('fullName').value = p0.full_name || '';
  $('displayName').value = p0.display_name || '';
  $('email').value = App.user.email || '';
  let st = {};
  try{ st = JSON.parse(Store.getItem('almansa_settings') || '{}'); }catch(e){}
  $('summariesUrl').value = st.summariesUrl || '';
  $('questionsUrl').value = st.questionsUrl || '';
  paintLive();
  document.addEventListener('profile-changed', paintLive);

  /* ---------- حفظ ---------- */
  $('saveBtn').addEventListener('click', async () => {
    const full_name = $('fullName').value.trim(), display_name = $('displayName').value.trim();
    const summariesUrl = $('summariesUrl').value.trim(), questionsUrl = $('questionsUrl').value.trim();
    if(!full_name || !display_name) return msg('الاسم والاسم الظاهر مطلوبين');
    if([summariesUrl, questionsUrl].some(u => u && !/^https?:\/\//i.test(u))) return msg('الروابط لازم تبدأ بـ http:// أو https://');
    $('saveBtn').disabled = true; msg('');
    const { error } = await sb.from('profiles').update({ full_name, display_name }).eq('id', App.user.id);
    $('saveBtn').disabled = false;
    if(error) return msg('معرفتش أحفظ: ' + error.message);
    App.profile.full_name = full_name; App.profile.display_name = display_name;
    Store.setItem('almansa_settings', JSON.stringify({ summariesUrl, questionsUrl }));
    Store.flush();
    App.refreshNav();
    msg('اتحفظ ✓', true);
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
    if(f.size > 8 * 1024 * 1024) return msg('الصورة كبيرة، اختار صورة أقل من 8 ميجا');
    const url = URL.createObjectURL(f), im = new Image();
    im.onload = () => {
      img = im; base = Math.max(V / im.width, V / im.height); z = 1; zoom.value = 1;
      ox = (V - im.width * base) / 2; oy = (V - im.height * base) / 2;
      draw(); modal.classList.remove('hidden-view'); URL.revokeObjectURL(url);
    };
    im.onerror = () => msg('معرفتش أفتح الصورة دي، جرب صورة تانية');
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
    const btn = $('cropSave'); btn.disabled = true;
    const out = document.createElement('canvas'); out.width = out.height = 512;
    const k = 512 / V;
    out.getContext('2d').drawImage(img, ox * k, oy * k, img.width * base * z * k, img.height * base * z * k);
    const blob = await new Promise(r => out.toBlob(r, 'image/jpeg', 0.9));
    const path = `${App.user.id}/avatar.jpg`;
    const up = await sb.storage.from('avatars').upload(path, blob, { upsert: true, contentType: 'image/jpeg' });
    if(up.error){ btn.disabled = false; return msg('فشل رفع الصورة: ' + up.error.message); }
    const url = sb.storage.from('avatars').getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
    const { error } = await sb.from('profiles').update({ avatar_url: url }).eq('id', App.user.id);
    btn.disabled = false;
    if(error) return msg('الصورة اترفعت بس معرفتش أربطها بالحساب: ' + error.message);
    App.profile.avatar_url = url;
    paintLive(); App.refreshNav();
    modal.classList.add('hidden-view');
    msg('الصورة اتغيرت ✓', true);
  });
})();
