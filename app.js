
const fallbackProducts = [
  {id:'CAT-000001', title:'Conjunto deportivo negro', cat:'tracksuit', price:'29,90 €', fresh:true, fav:false, published:false, image_type:'demo', image_label:'CONJUNTO', image_num:'01'},
  {id:'CAT-000002', title:'Chaqueta técnica naranja', cat:'jacket', price:'34,90 €', fresh:true, fav:true, published:false, image_type:'demo', image_label:'CHAQUETA', image_num:'02'},
  {id:'CAT-000003', title:'Camiseta entrenamiento', cat:'shirt', price:'19,90 €', fresh:false, fav:false, published:true, image_type:'demo', image_label:'CAMISETA', image_num:'03'},
  {id:'CAT-000004', title:'Conjunto deportivo gris', cat:'tracksuit', price:'32,90 €', fresh:true, fav:false, published:false, image_type:'demo', image_label:'CONJUNTO', image_num:'04'},
  {id:'CAT-000005', title:'Chaqueta ligera', cat:'jacket', price:'36,90 €', fresh:false, fav:true, published:true, image_type:'demo', image_label:'CHAQUETA', image_num:'05'},
  {id:'CAT-000006', title:'Camiseta técnica', cat:'shirt', price:'21,90 €', fresh:true, fav:false, published:false, image_type:'demo', image_label:'CAMISETA', image_num:'06'}
];

let products = [];
let filter='all', view='home', query='', selected=null;

function svg(n,label){
  const txt = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#181818"/><stop offset="1" stop-color="#2b211a"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <circle cx="640" cy="150" r="170" fill="#ff6a00" opacity=".08"/>
  <text x="60" y="110" fill="#ff6a00" font-family="Arial" font-size="32" font-weight="700">CAT ${n}</text>
  <text x="60" y="660" fill="#fff" font-family="Arial" font-size="54" font-weight="800">${label}</text>
  <text x="60" y="710" fill="#888" font-family="Arial" font-size="24">imagen de demostración</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(txt);
}

function normalizeProduct(p){
  const copy = {...p};
  if(copy.image_type === 'demo'){
    copy.image = svg(copy.image_num || '00', copy.image_label || 'PRODUCTO');
  } else if(!copy.image) {
    copy.image = svg('00','PRODUCTO');
  }
  return copy;
}

const FIREBASE_DB_URL = 'https://catalogo-a6k-default-rtdb.europe-west1.firebasedatabase.app';
const FIREBASE_API_KEY = 'AIzaSyAdOpc8hP_yj8tCyOu4EJTgrQ1qP9GEKGw';
let adminSession = null;
let pendingPrivateId = null;

function firebaseObjectToArray(data){
  if(!data || typeof data !== 'object') return [];
  if(Array.isArray(data)) return data.filter(Boolean);
  return Object.entries(data).map(([key,value])=>{
    if(value && typeof value === 'object'){
      return { id: value.id || key, ...value };
    }
    return null;
  }).filter(Boolean);
}

async function loadProducts(){
  // 1) Firebase público
  try{
    const res = await fetch(FIREBASE_DB_URL + '/publico.json?ts=' + Date.now(), {cache:'no-store'});
    if(!res.ok) throw new Error('Firebase HTTP '+res.status);
    const data = await res.json();
    const firebaseProducts = firebaseObjectToArray(data);
    if(firebaseProducts.length){
      products = firebaseProducts.map(normalizeProduct);
      syncText.textContent = 'Conectado · Firebase';
      render();
      return;
    }
  }catch(err){
    console.warn('Firebase no disponible o vacío.', err);
  }

  // 2) products.json local
  try{
    const res = await fetch('./products.json?ts=' + Date.now(), {cache:'no-store'});
    if(!res.ok) throw new Error('HTTP '+res.status);
    const data = await res.json();
    if(!Array.isArray(data)) throw new Error('Formato inválido');
    products = data.map(normalizeProduct);
    syncText.textContent = 'Modo seguro · products.json';
    render();
    return;
  }catch(err){
    console.warn('products.json no disponible.', err);
  }

  // 3) Última red de seguridad
  products = fallbackProducts.map(normalizeProduct);
  syncText.textContent = 'Modo seguro · datos demo';
  render();
}

const grid=document.querySelector('#grid');

function visibleProducts(){
  return products.filter(p=>{
    const f = filter==='all' || (filter==='new' && p.fresh) || p.cat===filter;
    const v = view==='favorites' ? p.fav : view==='catalog' ? p.published : true;
    const q = !query || (p.title+' '+p.id).toLowerCase().includes(query.toLowerCase());
    return f && v && q;
  });
}

function render(){
  const items=visibleProducts();
  grid.innerHTML=items.length?items.map(p=>`
    <article class="card" data-id="${p.id}">
      ${p.fresh?'<span class="badge">NUEVO</span>':''}
      <img src="${p.image}" alt="${p.title}">
      <div class="card-body">
        <div class="code">${p.id}</div>
        <h3>${p.title}</h3>
        <div class="card-bottom">
          <span class="price">${p.price || '—'}</span>
          <button class="mini-btn" aria-label="Abrir">›</button>
        </div>
      </div>
    </article>`).join(''):`<div class="empty">No hay artículos con este filtro.</div>`;
  document.querySelector('#newCount').textContent = products.filter(p=>p.fresh).length+' nuevos';
}

document.addEventListener('click',e=>{
  const card=e.target.closest('.card');
  if(card){openProduct(card.dataset.id)}
  if(e.target.matches('[data-close]')) e.target.closest('dialog').close();
});

document.querySelectorAll('.chip').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.chip').forEach(x=>x.classList.remove('active'));
  b.classList.add('active'); filter=b.dataset.filter; render();
}));

document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.nav-item').forEach(x=>x.classList.remove('active'));
  b.classList.add('active'); view=b.dataset.view;
  if(view==='admin'){
    view='home';
    pendingPrivateId = null;
    if(adminSession?.idToken){
      openPrivate(adminSession.idToken);
    }else{
      document.querySelector('#adminDialog').showModal();
    }
  }
  render();
}));

document.querySelector('#searchInput').addEventListener('input',e=>{query=e.target.value;render()});

function openProduct(id){
  selected=products.find(p=>p.id===id);
  if(!selected) return;
  dlgImage.src=selected.image; dlgCode.textContent=selected.id; dlgTitle.textContent=selected.title; dlgPrice.textContent=selected.price || '—';
  favBtn.textContent=selected.fav?'♥ Guardado':'♡ Guardar';
  publishBtn.textContent=selected.published?'✓ Publicado':'✓ Publicar';
  productDialog.showModal();
}
favBtn.addEventListener('click',()=>{selected.fav=!selected.fav;favBtn.textContent=selected.fav?'♥ Guardado':'♡ Guardar';render()});
publishBtn.addEventListener('click',()=>{selected.published=!selected.published;publishBtn.textContent=selected.published?'✓ Publicado':'✓ Publicar';render()});
hideBtn.addEventListener('click',()=>{selected.published=false;productDialog.close();render()});
originBtn.addEventListener('click',()=>{
  pendingPrivateId = selected?.id || null;
  productDialog.close();
  if(adminSession?.idToken){
    openPrivate(adminSession.idToken, pendingPrivateId);
  }else{
    adminDialog.showModal();
  }
});

async function firebaseLogin(email,password){
  const res = await fetch(
    'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + encodeURIComponent(FIREBASE_API_KEY),
    {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({email,password,returnSecureToken:true})
    }
  );
  const data = await res.json();
  if(!res.ok){
    const code = data?.error?.message || 'LOGIN_ERROR';
    throw new Error(code);
  }
  return data;
}

function escapeHtml(value){
  return String(value ?? '').replace(/[&<>"']/g, c=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'
  }[c]));
}

function privateEntryHtml(id,entry){
  const supplier = entry?.proveedor || entry?.supplier || '—';
  const album = entry?.album_id || entry?.albumId || entry?.yupoo_id || '—';
  const detected = entry?.detectado || entry?.detected || entry?.fecha || '—';
  const cost = entry?.coste || entry?.cost || entry?.precio_origen || '—';
  const url = entry?.url_yupoo || entry?.url || entry?.source_url || '';
  return `
    <div>
      <span>${escapeHtml(id)}</span>
      <strong>${escapeHtml(supplier)}</strong>
      <small style="color:#9b9da3;margin-top:5px">
        Álbum: ${escapeHtml(album)} · Coste: ${escapeHtml(cost)} · Detectado: ${escapeHtml(detected)}
      </small>
      ${url ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" style="color:#ff6a00;margin-top:7px">Ver origen</a>` : ''}
    </div>`;
}

async function openPrivate(idToken, requestedId=null){
  const privateContent = document.querySelector('#privateContent');
  const privateTitle = document.querySelector('#privateTitle');
  privateTitle.textContent = requestedId ? `Origen · ${requestedId}` : 'Zona privada';
  privateContent.innerHTML = '<div><span>Estado</span><strong>Comprobando acceso…</strong></div>';
  if(!privateDialog.open) privateDialog.showModal();

  try{
    const res = await fetch(
      FIREBASE_DB_URL + '/privado.json?auth=' + encodeURIComponent(idToken) + '&ts=' + Date.now(),
      {cache:'no-store'}
    );
    if(res.status===401 || res.status===403) throw new Error('ACCESS_DENIED');
    if(!res.ok) throw new Error('HTTP_' + res.status);

    const data = await res.json();

    if(!data){
      privateContent.innerHTML = `
        <div><span>Acceso</span><strong>Autorizado ✓</strong></div>
        <div><span>/privado</span><strong>Todavía está vacío</strong></div>`;
      return;
    }

    if(requestedId){
      const entry = data[requestedId];
      privateContent.innerHTML = entry
        ? privateEntryHtml(requestedId, entry)
        : `<div><span>${escapeHtml(requestedId)}</span><strong>No hay origen privado guardado todavía</strong></div>`;
      return;
    }

    const entries = Object.entries(data);
    privateContent.innerHTML = entries.length
      ? entries.map(([id,entry])=>privateEntryHtml(id,entry)).join('')
      : '<div><span>Acceso</span><strong>Autorizado ✓</strong></div>';
  }catch(err){
    console.error(err);
    if(err.message==='ACCESS_DENIED'){
      adminSession = null;
      privateContent.innerHTML = '<div><span>Acceso</span><strong>No autorizado</strong></div>';
    }else{
      privateContent.innerHTML = `<div><span>Error</span><strong>${escapeHtml(err.message)}</strong></div>`;
    }
  }
}

loginBtn.addEventListener('click',async()=>{
  const email = adminEmail.value.trim();
  const password = adminPassword.value;
  loginStatus.textContent = 'Comprobando…';
  loginBtn.disabled = true;

  try{
    if(!email || !password) throw new Error('Introduce correo y contraseña');
    const session = await firebaseLogin(email,password);
    adminSession = session;
    adminPassword.value = '';
    loginStatus.textContent = 'Acceso correcto';
    adminDialog.close();
    await openPrivate(session.idToken, pendingPrivateId);
  }catch(err){
    console.error(err);
    const map = {
      'INVALID_LOGIN_CREDENTIALS':'Correo o contraseña incorrectos',
      'EMAIL_NOT_FOUND':'Correo o contraseña incorrectos',
      'INVALID_PASSWORD':'Correo o contraseña incorrectos',
      'USER_DISABLED':'Usuario deshabilitado'
    };
    loginStatus.textContent = map[err.message] || err.message || 'No se pudo iniciar sesión';
  }finally{
    loginBtn.disabled = false;
  }
});

adminPassword.addEventListener('keydown',e=>{
  if(e.key==='Enter') loginBtn.click();
});

logoutBtn.addEventListener('click',()=>{
  adminSession = null;
  pendingPrivateId = null;
  privateDialog.close();
  loginStatus.textContent = 'Sesión cerrada';
});

refreshBtn.addEventListener('click',async()=>{
  refreshBtn.animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:450});
  await loadProducts();
  if(syncText.textContent.startsWith('Conectado')) syncText.textContent='Conectado · Firebase';
});

if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'))}
loadProducts();
