const plans=[
{name:"PUSH POWER",focus:"Klatka • barki • triceps • moc",items:[["Rzut piłką lekarską","4 × 4","90 s"],["Pompki plyometryczne","3 × 4–6","120 s"],["Wyciskanie sztangi leżąc","4 × 4–6","180 s"],["Wyciskanie hantli skos dodatni","3 × 8–10","120 s"],["Rozpiętki na bramie","2 × 12–15","60 s"],["Unoszenie bokiem na wyciągu","3 × 12–20","60 s"],["Prostowanie ramion na linie","3 × 10–15","60 s"],["Prostowanie nad głową","2 × 12–15","60 s"]]},
{name:"PULL STRENGTH",focus:"Plecy • biceps • chwyt",items:[["Kettlebell clean jednorącz","4 × 3/stronę","90 s"],["Podciąganie z obciążeniem","4 × 5–8","150 s"],["Wiosłowanie sztangą","3 × 6–8","120 s"],["Wiosłowanie na maszynie","2 × 8–12","90 s"],["Ściąganie drążka","2 × 10–12","75 s"],["Face pull","3 × 15–20","60 s"],["Uginanie ze sztangą","3 × 8–10","75 s"],["Uginanie hantli na skosie","2 × 10–15","60 s"]]},
{name:"LEGS EXPLOSIVE",focus:"Czworogłowe • skoczność • siła nóg",items:[["Wskoki na skrzynię","4 × 3","120 s"],["Przysiad ze sztangą","4 × 4–6","180 s"],["Goblet squat kettlebell","3 × 8–10","90 s"],["Wykroki w tył z kettlami","2 × 8/stronę","90 s"],["Suwnica","2 × 10–12","120 s"],["Prostowanie nóg","2 × 12–15","60 s"],["Wspięcia stojąc","4 × 10–15","60 s"],["Brzuch na wyciągu","3 × 12–15","60 s"]]},
{name:"SHOULDERS & ARMS",focus:"Barki • biceps • triceps",items:[["Wyciskanie hantli siedząc","3 × 6–10","120 s"],["Kettlebell press jednorącz","2 × 8/stronę","90 s"],["Unoszenie bokiem na wyciągu","4 × 12–20","60 s"],["Odwrotne rozpiętki","3 × 15–20","60 s"],["Uginanie na modlitewniku","3 × 8–12","75 s"],["Uginanie młotkowe","2 × 10–12","60 s"],["Prostowanie tricepsa nad głową","3 × 10–12","60 s"],["Prostowanie na wyciągu","2 × 12–15","60 s"]]},
{name:"POSTERIOR CHAIN",focus:"Dwugłowe uda • pośladki • moc biodra",items:[["Kettlebell swing","5 × 8","90 s"],["Martwy ciąg rumuński","4 × 6–8","150 s"],["Hip thrust","3 × 8–10","120 s"],["Uginanie nóg siedząc","3 × 10–12","75 s"],["Bulgarian split squat","2 × 8/stronę","90 s"],["Wspięcia siedząc","3 × 12–20","60 s"]]},
{name:"ATHLETIC FULL BODY",focus:"Moc • kondycja • stabilizacja",items:[["Kettlebell clean & press","4 × 3/stronę","120 s"],["Uderzenia piłką lekarską","3 × 5","90 s"],["Pchanie sanek","5 × 15–20 m","120 s"],["Farmer walk z kettlami","3 × 30 m","90 s"],["Wiosłowanie na wyciągu","2 × 10–12","75 s"],["Wyciskanie hantli na skosie","2 × 10–12","75 s"],["Pallof press","3 × 12/stronę","60 s"]]}];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const load=()=>{try{return JSON.parse(localStorage.getItem('myfitness_v1'))||{logs:{},meals:[],weights:[],history:[]}}catch{return {logs:{},meals:[],weights:[],history:[]}}};
let db=load(),activeDay=0;
function persist(){
  if(!signedInUser) return;

  localStorage.setItem(
    'myfitness_v1_' + signedInUser.id,
    JSON.stringify(db)
  );

  scheduleCloudSave();
}
function show(id){$$('.view').forEach(v=>v.classList.toggle('active',v.id===id));$$('.nav').forEach(b=>b.classList.toggle('active',b.dataset.go===id));if(id==='progress')renderProgress();if(id==='diet')renderMeals();window.scrollTo(0,0)}
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.go)));
function renderHome(){
 const todays=db.meals.filter(m=>m.date===new Date().toDateString());
 const kcal=todays.reduce((sum,m)=>sum+(Number(m.kcal)||0),0), protein=todays.reduce((sum,m)=>sum+(Number(m.protein)||0),0);
 const completed=plans[activeDay].items.filter((_,i)=>db.logs[`${activeDay}-${i}`]?.done).length;
 const pct=Math.min(100,Math.round(kcal/3300*100));
 $('#homeCalories').textContent=kcal.toLocaleString('pl-PL');$('#homeProtein').textContent=Math.round(protein);
 $('#homeWorkout').textContent=completed;$('#dailyPercent').textContent=`${pct}%`;
 $('#dailyRing').style.background=`conic-gradient(from -90deg, #8b35ff 0%, #b36cff ${pct}%, #292431 ${pct}%, #292431 100%)`;
 $('#homeDays').innerHTML=plans.map((p,i)=>`<div class="day-card" data-day="${i}"><div class="day-num">D${i+1}</div><div><b>${p.name}</b><small>${p.focus}</small></div><span class="card-chevron">›</span></div>`).join('');
 $$('#homeDays [data-day]').forEach(el=>el.onclick=()=>{activeDay=+el.dataset.day;show('training');renderTraining();renderHome()})
}
function renderTraining(){
 const p=plans[activeDay];$('#dayTabs').innerHTML=plans.map((x,i)=>`<button class="${i===activeDay?'active':''}" data-day="${i}">D${i+1}</button>`).join('');
 $$('#dayTabs button').forEach(b=>b.onclick=()=>{activeDay=+b.dataset.day;renderTraining()});
 $('#dayName').textContent=p.name;$('#dayFocus').textContent=p.focus;
 $('#exerciseList').innerHTML=p.items.map((it,i)=>{const k=`${activeDay}-${i}`,v=db.logs[k]||{};return `<article class="exercise ${v.done?'done':''}"><div class="exercise-top"><div><b>${i+1}. ${it[0]}</b><small>${it[1]} powtórzeń • przerwa ${it[2]}</small></div><input class="check" type="checkbox" data-done="${k}" ${v.done?'checked':''} aria-label="Wykonano"></div><div class="sets">${[1,2,3,4].map(n=>`<label>Seria ${n}<input inputmode="decimal" placeholder="kg" data-weight="${k}-${n}" value="${v[n]??''}"></label>`).join('')}</div></article>`}).join('');
 $$('#exerciseList [data-done]').forEach(el=>el.onchange=()=>{const v=db.logs[el.dataset.done]||{};v.done=el.checked;db.logs[el.dataset.done]=v;persist();renderTraining()});
 $$('#exerciseList [data-weight]').forEach(el=>el.onchange=()=>{const [k,n]=el.dataset.weight.split(/-(?=[^-]+$)/);const v=db.logs[k]||{};v[n]=el.value;db.logs[k]=v;persist()});
 updateDayProgress();
}
function updateDayProgress(){const p=plans[activeDay],done=p.items.filter((_,i)=>db.logs[`${activeDay}-${i}`]?.done).length;$('#dayProgress').textContent=`${done}/${p.items.length}`;$('#progressBar').style.width=`${100*done/p.items.length}%`}
$('#finishWorkout').onclick=()=>{const p=plans[activeDay],done=p.items.filter((_,i)=>db.logs[`${activeDay}-${i}`]?.done).length;if(!done){alert('Najpierw oznacz wykonane ćwiczenia.');return}db.history.unshift({date:new Date().toLocaleString('pl-PL'),name:p.name,done,total:p.items.length});persist();alert('Trening zapisany w historii!');renderProgress();renderHome()};
$('#mealForm').onsubmit=e=>{e.preventDefault();db.meals.unshift({date:new Date().toDateString(),name:$('#mealName').value,kcal:+$('#mealKcal').value,protein:+$('#mealProtein').value||0});persist();e.target.reset();renderMeals();renderHome()};
function renderMeals(){const todays=db.meals.filter(m=>m.date===new Date().toDateString()),k=todays.reduce((s,m)=>s+m.kcal,0),p=todays.reduce((s,m)=>s+m.protein,0);$('#mealSummary').innerHTML=`<b>${k.toLocaleString('pl-PL')} / 3 300 kcal</b> • ${p} g białka`;$('#mealList').innerHTML=todays.map((m,i)=>`<div class="meal-row"><div>${m.name}<small>${m.kcal} kcal • ${m.protein} g białka</small></div><button data-meal="${i}">Usuń</button></div>`).join('')||'<p style="color:#99a397;font-size:12px">Nie dodano jeszcze posiłków.</p>';$$('[data-meal]').forEach(b=>b.onclick=()=>{const item=todays[+b.dataset.meal];db.meals.splice(db.meals.indexOf(item),1);persist();renderMeals();renderHome()})}

// --- Skaner kodów kreskowych i baza Open Food Facts ---
let barcodeScanner = null;
let selectedFood = null;
const resultBox = $('#productResult');

function showScanMessage(message) {
  resultBox.innerHTML = `<div class="scan-message">${message}</div>`;
}
function escapeFoodText(value) {
  return String(value || '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
}
async function stopBarcodeScanner() {
  const scanner = barcodeScanner;
  barcodeScanner = null;
  if (scanner) {
    try { await scanner.stop(); } catch (_) {}
    try { await scanner.clear(); } catch (_) {}
  }
  $('#reader').hidden = true;
  $('#stopScan').hidden = true;
  $('#startScan').hidden = false;
}
async function lookupFood(code) {
  const clean = String(code || '').replace(/\D/g, '');
  if (clean.length < 8 || clean.length > 14) {
    showScanMessage('Wpisz poprawny kod kreskowy (8–14 cyfr).');
    return;
  }
  $('#barcodeInput').value = clean;
  showScanMessage('Szukam produktu w bazie Open Food Facts…');
  try {
    const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(clean)}.json`);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    if (data.status !== 1 || !data.product) {
      showScanMessage('Nie znaleziono produktu w bazie. Możesz wpisać go ręcznie w formularzu poniżej.');
      return;
    }
    const p = data.product, n = p.nutriments || {};
    const kcal = Number(n['energy-kcal_100g']);
    const energyKj = Number(n.energy_100g);
    selectedFood = {
      name: p.product_name_pl || p.product_name || p.abbreviated_product_name || 'Produkt bez nazwy',
      brand: p.brands || '',
      code: clean,
      kcal: Number.isFinite(kcal) && kcal > 0 ? kcal : (energyKj > 0 ? energyKj / 4.184 : 0),
      protein: Number(n.proteins_100g) || 0,
      carbs: Number(n.carbohydrates_100g) || 0,
      fat: Number(n.fat_100g) || 0
    };
    renderFoundFood();
  } catch (err) {
    showScanMessage('Nie udało się pobrać danych. Sprawdź połączenie z internetem i spróbuj ponownie.');
  }
}
function renderFoundFood() {
  if (!selectedFood) return;
  const f = selectedFood;
  resultBox.innerHTML = `<div class="product-found">
    <h3>${escapeFoodText(f.name)}</h3>
    <p>${escapeFoodText(f.brand || 'Producent niepodany')} • kod ${f.code} • wartości na 100 g</p>
    <div class="product-macros">
      <div><b>${f.kcal.toFixed(0)}</b><small>KCAL</small></div>
      <div><b>${f.protein.toFixed(1)} g</b><small>BIAŁKO</small></div>
      <div><b>${f.carbs.toFixed(1)} g</b><small>WĘGLOWODANY</small></div>
      <div><b>${f.fat.toFixed(1)} g</b><small>TŁUSZCZE</small></div>
    </div>
    <label>Ilość produktu (g)<input id="foodGrams" type="number" min="1" step="1" value="100"></label>
    <button type="button" class="primary" id="addScannedFood">Dodaj do dziennika</button>
  </div>`;
  $('#addScannedFood').onclick = () => {
    const grams = Number($('#foodGrams').value);
    if (!Number.isFinite(grams) || grams <= 0) {
      showScanMessage('Podaj prawidłową ilość produktu w gramach.');
      return;
    }
    const factor = grams / 100;
    db.meals.unshift({
      date: new Date().toDateString(),
      name: `${f.name} (${grams} g)`,
      kcal: Math.round(f.kcal * factor),
      protein: Math.round(f.protein * factor * 10) / 10
    });
    persist();
    selectedFood = null;
    $('#barcodeInput').value = '';
    showScanMessage('Dodano produkt do dzisiejszego dziennika!');
    renderMeals();
    renderHome();
  };
}
$('#barcodeForm').addEventListener('submit', e => {
  e.preventDefault();
  lookupFood($('#barcodeInput').value);
});
$('#startScan').addEventListener('click', async () => {
  if (!window.Html5Qrcode) {
    showScanMessage('Nie załadowała się biblioteka skanera. Odśwież stronę i spróbuj ponownie.');
    return;
  }
  if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showScanMessage('Aparat wymaga HTTPS. Otwórz opublikowaną stronę przez adres Vercel zaczynający się od https://');
    return;
  }
  $('#reader').hidden = false;
  $('#startScan').hidden = true;
  $('#stopScan').hidden = false;
  barcodeScanner = new Html5Qrcode('reader');
  try {
    await barcodeScanner.start(
      { facingMode: 'environment' },
      {
        fps: 12,
        qrbox: { width: 280, height: 150 },
        aspectRatio: 1.777,
        formatsToSupport: [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E
        ]
      },
      async decodedText => {
        await stopBarcodeScanner();
        lookupFood(decodedText);
      },
      () => {}
    );
  } catch (err) {
    await stopBarcodeScanner();
    showScanMessage('Nie można uruchomić aparatu. Sprawdź uprawnienia Safari do aparatu albo wpisz kod ręcznie.');
  }
});
$('#stopScan').addEventListener('click', stopBarcodeScanner);

$('#weightForm').onsubmit=e=>{e.preventDefault();db.weights.unshift({date:new Date().toLocaleDateString('pl-PL'),value:+$('#weightValue').value});persist();e.target.reset();renderProgress()};
function renderProgress(){$('#weightHistory').innerHTML=db.weights.slice(0,12).map(w=>`<div class="history-row"><span>${w.date}</span><b>${w.value.toFixed(1)} kg</b></div>`).join('')||'<small>Brak pomiarów.</small>';$('#workoutHistory').innerHTML=db.history.slice(0,12).map(w=>`<div class="history-row"><span>${w.name}<small>${w.date}</small></span><b>${w.done}/${w.total}</b></div>`).join('')||'<small>Brak zapisanych treningów.</small>'}
$('#exportData').onclick=()=>{const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='my-fitness-backup.json';a.click();URL.revokeObjectURL(a.href)};
$('#clearData').onclick=()=>{if(confirm('Usunąć całą historię, pomiary i posiłki z tego urządzenia?')){db={logs:{},meals:[],weights:[],history:[]};persist();renderProgress();renderTraining();renderMeals();renderHome()}};
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
renderHome();renderTraining();renderMeals();renderProgress();

// --- Supabase: rejestracja, logowanie i synchronizacja danych konta ---
let supabaseClient = null;
let signedInUser = null;
let cloudReady = false;
let cloudSaveTimer = null;
const authGate = $('#authGate');
const authMessage = $('#authMessage');
function authStatus(message, isError=false){authMessage.textContent=message||'';authMessage.classList.toggle('error',!!isError)}
function setAuthTab(tab){$$('[data-auth-tab]').forEach(b=>b.classList.toggle('active',b.dataset.authTab===tab));$('#loginForm').hidden=tab!=='login';$('#registerForm').hidden=tab!=='register';authStatus('')}
$$('[data-auth-tab]').forEach(b=>b.addEventListener('click',()=>setAuthTab(b.dataset.authTab)));
function setAuthUI(user){signedInUser=user||null;authGate.hidden=!!user;$('#accountButton').textContent=user?(user.user_metadata?.full_name||user.email||'Moje konto')+' · Wyloguj':'Zaloguj się';}
function scheduleCloudSave(){if(!signedInUser||!cloudReady||!supabaseClient)return;clearTimeout(cloudSaveTimer);cloudSaveTimer=setTimeout(saveCloudData,900)}
async function saveCloudData(){if(!signedInUser||!cloudReady)return;const {error}=await supabaseClient.from('user_data').upsert({user_id:signedInUser.id,data:db,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)console.error('MY FITNESS cloud save:',error.message)}
async function loadAccountData(user){cloudReady=false;const {data,error}=await supabaseClient.from('user_data').select('data').eq('user_id',user.id).maybeSingle();if(error){authStatus('Nie udało się pobrać danych konta: '+error.message,true);return false}if(data?.data){db=data.data;localStorage.setItem('myfitness_v1',JSON.stringify(db))}else{const hasLocal=!!(db&&((Object.keys(db.logs||{}).length)||(db.meals||[]).length||(db.weights||[]).length||(db.history||[]).length));if(hasLocal){if(confirm('Znaleźliśmy dane MY FITNESS zapisane na tym urządzeniu. Czy przenieść je do nowego konta?')){await saveCloudData()}else{db={logs:{},meals:[],weights:[],history:[]};localStorage.setItem('myfitness_v1',JSON.stringify(db))}}else{db={logs:{},meals:[],weights:[],history:[]};localStorage.setItem('myfitness_v1',JSON.stringify(db))}}cloudReady=true;renderHome();renderTraining();renderMeals();renderProgress();return true}
async function handleAuthSession(session){if(!session){cloudReady=false;setAuthUI(null);return}setAuthUI(session.user);const ok=await loadAccountData(session.user);if(ok){authStatus('Zalogowano. Twoje dane są zsynchronizowane.');}}
async function initSupabaseAuth(){const cfg={url:window.SUPABASE_URL,anonKey:window.SUPABASE_KEY};if(!cfg.url||!cfg.anonKey||cfg.url.includes('TUTAJ_')||cfg.anonKey.includes('TUTAJ_')){setAuthUI(null);authStatus('Najpierw podłącz Supabase: uzupełnij supabase-config.js zgodnie z instrukcją w pliku README.',true);return}if(!window.supabase?.createClient){authStatus('Nie udało się załadować biblioteki logowania. Odśwież stronę.',true);return}supabaseClient=window.supabase.createClient(cfg.url,cfg.anonKey);const {data:{session}}=await supabaseClient.auth.getSession();await handleAuthSession(session);supabaseClient.auth.onAuthStateChange((_event,nextSession)=>{setTimeout(()=>handleAuthSession(nextSession),0)})}
$('#loginForm').addEventListener('submit',async e=>{e.preventDefault();if(!supabaseClient){authStatus('Najpierw skonfiguruj Supabase.',true);return}const button=e.submitter;button.disabled=true;authStatus('Logowanie…');const {data,error}=await supabaseClient.auth.signInWithPassword({email:$('#loginEmail').value.trim(),password:$('#loginPassword').value});button.disabled=false;if(error){authStatus(error.message,true);return}await handleAuthSession(data.session)});

$('#registerForm').addEventListener('submit', async e => {
  e.preventDefault();

  if (!supabaseClient) {
    authStatus('Najpierw skonfiguruj Supabase.', true);
    return;
  }

  const email = $('#registerEmail').value.trim();
  const pass = $('#registerPassword').value;
  const name = $('#registerName').value.trim();

  if (pass !== $('#registerPassword2').value) {
    authStatus('Hasła nie są identyczne.', true);
    return;
  }

  const button = e.submitter;
  button.disabled = true;
  authStatus('Tworzenie konta…');

  try {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password: pass,
      options: {
        data: { full_name: name }
      }
    });

    if (error) throw error;

    if (data.session) {
      await handleAuthSession(data.session);
    } else {
      authStatus(
        'Konto utworzone! Sprawdź pocztę i potwierdź adres e-mail, a następnie się zaloguj.'
      );
      setAuthTab('login');
    }
  } catch (error) {
    console.error('REGISTER ERROR:', error);
    authStatus('Błąd rejestracji: ' + error.message, true);
  } finally {
    button.disabled = false;
  }
});

$('#forgotPassword').addEventListener('click',async()=>{if(!supabaseClient){authStatus('Najpierw skonfiguruj Supabase.',true);return}const email=$('#loginEmail').value.trim();if(!email){authStatus('Wpisz najpierw swój adres e-mail.',true);return}const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:location.origin});authStatus(error?error.message:'Jeśli konto istnieje, wysłaliśmy instrukcję resetowania hasła.');});
$('#accountButton').addEventListener('click',async()=>{if(signedInUser&&supabaseClient){if(confirm('Wylogować się z MY FITNESS?')){await supabaseClient.auth.signOut();setAuthTab('login')}}else{authGate.hidden=false}});
initSupabaseAuth();
