
const products = [
  {id:'CAT-000001', title:'Conjunto deportivo negro', cat:'tracksuit', price:'29,90 €', fresh:true, fav:false, published:false, image:svg('01','CONJUNTO')},
  {id:'CAT-000002', title:'Chaqueta técnica naranja', cat:'jacket', price:'34,90 €', fresh:true, fav:true, published:false, image:svg('02','CHAQUETA')},
  {id:'CAT-000003', title:'Camiseta entrenamiento', cat:'shirt', price:'19,90 €', fresh:false, fav:false, published:true, image:svg('03','CAMISETA')},
  {id:'CAT-000004', title:'Conjunto deportivo gris', cat:'tracksuit', price:'32,90 €', fresh:true, fav:false, published:false, image:svg('04','CONJUNTO')},
  {id:'CAT-000005', title:'Chaqueta ligera', cat:'jacket', price:'36,90 €', fresh:false, fav:true, published:true, image:svg('05','CHAQUETA')},
  {id:'CAT-000006', title:'Camiseta técnica', cat:'shirt', price:'21,90 €', fresh:true, fav:false, published:false, image:svg('06','CAMISETA')}
];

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

let filter='all', view='home', query='', selected=null;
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
          <span class="price">${p.price}</span>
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
  if(view==='admin'){document.querySelector('#adminDialog').showModal(); view='home';}
  render();
}));

document.querySelector('#searchInput').addEventListener('input',e=>{query=e.target.value;render()});

function openProduct(id){
  selected=products.find(p=>p.id===id);
  dlgImage.src=selected.image; dlgCode.textContent=selected.id; dlgTitle.textContent=selected.title; dlgPrice.textContent=selected.price;
  favBtn.textContent=selected.fav?'♥ Guardado':'♡ Guardar';
  publishBtn.textContent=selected.published?'✓ Publicado':'✓ Publicar';
  productDialog.showModal();
}
favBtn.addEventListener('click',()=>{selected.fav=!selected.fav;favBtn.textContent=selected.fav?'♥ Guardado':'♡ Guardar';render()});
publishBtn.addEventListener('click',()=>{selected.published=!selected.published;publishBtn.textContent=selected.published?'✓ Publicado':'✓ Publicar';render()});
hideBtn.addEventListener('click',()=>{selected.published=false;productDialog.close();render()});
originBtn.addEventListener('click',()=>{productDialog.close();adminDialog.showModal()});

loginBtn.addEventListener('click',()=>{
  if(demoPin.value==='2468'){adminDialog.close();privateDialog.showModal();demoPin.value='';}
  else{demoPin.value='';demoPin.placeholder='PIN incorrecto';}
});

refreshBtn.addEventListener('click',()=>{
  syncText.textContent='Revisado ahora · modo demo';
  refreshBtn.animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:450});
});

if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js'))}
render();
