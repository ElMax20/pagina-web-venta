// Mobile menu toggle
const nav = document.querySelector('[data-nav]');
const toggle = document.querySelector('.nav-toggle');
if (toggle && nav) {
	toggle.addEventListener('click', () => {
		const isOpen = nav.classList.toggle('open');
		toggle.setAttribute('aria-expanded', String(isOpen));
	});
}

// Theme toggle
const THEME_KEY = 'technova_theme';
function applyTheme(){
	const theme = localStorage.getItem(THEME_KEY) || 'light';
	document.documentElement.setAttribute('data-theme', theme);
}
applyTheme();

document.addEventListener('click',(e)=>{
	const t = e.target;
	if (!(t instanceof HTMLElement)) return;
	if (t.id === 'theme-toggle'){
		const current = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
		const next = current === 'dark' ? 'light' : 'dark';
		localStorage.setItem(THEME_KEY, next);
		applyTheme();
	}
});

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Add-to-cart demo
document.querySelectorAll('.add-to-cart').forEach(btn => {
	btn.addEventListener('click', () => {
		const name = btn.getAttribute('data-name') || 'Producto';
		alert(`${name} agregado al carrito (demo)`);
	});
});

// ----- Data layer (localStorage) -----
const STORE_KEYS = {
	products: 'technova_products',
	orders: 'technova_orders',
	user: 'technova_user'
};

function readJSON(key, fallback){
	try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function writeJSON(key, value){
	try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// Seed default products if empty
function seedProducts(){
	const existing = readJSON(STORE_KEYS.products, null);
	if (!existing){
		writeJSON(STORE_KEYS.products, [
			{ id: 'p1', name: 'PC Gamer RGB', price: 1299, desc: 'Ryzen 5, 16GB RAM, RTX 3060, SSD 1TB NVMe', img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80' },
			{ id: 'p2', name: 'Ultrabook Pro 14"', price: 999, desc: 'Intel i7, 16GB RAM, Iris Xe, SSD 512GB', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80' },
			{ id: 'p3', name: 'PC Oficina Compacta', price: 599, desc: 'Intel i5, 8GB RAM, UHD, SSD 512GB', img: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80' }
		]);
	}
}
seedProducts();

// Render products on homepage
function renderHomeProducts(){
	const container = document.querySelector('#productos .grid');
	if (!container) return;
	const products = readJSON(STORE_KEYS.products, []);
	container.innerHTML = products.slice(0, 9).map(p => `
		<article class="card">
			<img src="${p.img}" alt="${p.name}">
			<h3>${p.name}</h3>
			<p>${p.desc}</p>
			<div class="price-row">
				<span class="price">$${p.price}</span>
				<button class="btn add-to-cart" data-name="${p.name}">Agregar</button>
			</div>
		</article>
	`).join('');
	// reattach add-to-cart
	container.querySelectorAll('.add-to-cart').forEach(btn => {
		btn.addEventListener('click', () => alert(`${btn.getAttribute('data-name')} agregado al carrito (demo)`));
	});
}
renderHomeProducts();

// Products admin list
function renderProductsAdmin(){
	const list = document.getElementById('products-admin-list');
	if (!list) return;
	const products = readJSON(STORE_KEYS.products, []);
	list.innerHTML = products.map(p => `
		<div class="card" style="display:grid;grid-template-columns:80px 1fr auto;gap:10px;align-items:center">
			<img src="${p.img}" alt="${p.name}" style="width:80px;height:60px;object-fit:cover;border-radius:8px">
			<div>
				<strong>${p.name}</strong><br>
				<span class="small">$${p.price} · ${p.desc}</span>
			</div>
			<button class="btn" data-remove="${p.id}">Eliminar</button>
		</div>
	`).join('');
	list.querySelectorAll('[data-remove]').forEach(btn => {
		btn.addEventListener('click', () => {
			const id = btn.getAttribute('data-remove');
			const items = readJSON(STORE_KEYS.products, []);
			writeJSON(STORE_KEYS.products, items.filter(x => x.id !== id));
			renderProductsAdmin();
			renderHomeProducts();
		});
	});
}
renderProductsAdmin();

// Handle add product form
const pdForm = document.getElementById('product-form');
if (pdForm){
	const err = (id,msg)=>{ const el=document.querySelector(`[data-error-for="${id}"]`); if(el) el.textContent=msg; };
	pdForm.addEventListener('submit', (e)=>{
		e.preventDefault();
		const data = new FormData(pdForm);
		const name = (data.get('name')||'').toString().trim();
		const price = Number(data.get('price'));
		const desc = (data.get('desc')||'').toString().trim();
		let img = (data.get('img')||'').toString().trim();
		let ok=true;
		if (!name){ ok=false; err('pd-name','Ingresa un nombre'); } else err('pd-name','');
		if (!price || price<0){ ok=false; err('pd-price','Precio inválido'); } else err('pd-price','');
		if (!desc || desc.length<5){ ok=false; err('pd-desc','Describe el producto'); } else err('pd-desc','');
		if (!img){ img = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80'; err('pd-img',''); }
		if (!ok) return;
		const items = readJSON(STORE_KEYS.products, []);
		const id = 'p' + Math.random().toString(36).slice(2,8);
		items.unshift({ id, name, price, desc, img });
		writeJSON(STORE_KEYS.products, items);
		const s = document.getElementById('pd-success'); if(s) s.hidden=false;
		pdForm.reset();
		renderProductsAdmin();
		renderHomeProducts();
	});
}

// Orders list rendering (demo data)
function seedOrders(){
	const existing = readJSON(STORE_KEYS.orders, null);
	if (!existing){
		writeJSON(STORE_KEYS.orders, [
			{ id:'o1', date:'2025-09-20', customer:'Juan', total:1299, items:2 },
			{ id:'o2', date:'2025-09-21', customer:'María', total:599, items:1 }
		]);
	}
}
seedOrders();

function renderOrders(){
	const list = document.getElementById('orders-list');
	if (!list) return;
	const orders = readJSON(STORE_KEYS.orders, []);
	list.innerHTML = orders.map(o => `
		<div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:12px">
			<div>
				<strong>#${o.id}</strong> · ${o.date} · ${o.customer}
			</div>
			<div>
				<span class="price">$${o.total}</span> · ${o.items} ítems
			</div>
		</div>
	`).join('');
}
renderOrders();

// Stats page
function renderStats(){
	const p = readJSON(STORE_KEYS.products, []);
	const o = readJSON(STORE_KEYS.orders, []);
	const k1 = document.getElementById('kpi-products'); if (k1) k1.textContent = p.length.toString();
	const k2 = document.getElementById('kpi-orders'); if (k2) k2.textContent = o.length.toString();
	const revenue = o.reduce((s,x)=>s+Number(x.total||0),0);
	const k3 = document.getElementById('kpi-revenue'); if (k3) k3.textContent = `$${revenue}`;
	const top = document.getElementById('top-products');
	if (top){
		top.innerHTML = p.slice(0,5).map(x=>`<div class="card"><strong>${x.name}</strong> · $${x.price}</div>`).join('');
	}
}
renderStats();

// Profile form load/save
function loadUser(){
	const u = readJSON(STORE_KEYS.user, { name:'', email:'', phone:'' });
	const n=document.getElementById('pf-name'); if(n) n.value=u.name||'';
	const em=document.getElementById('pf-email'); if(em) em.value=u.email||'';
	const ph=document.getElementById('pf-phone'); if(ph) ph.value=u.phone||'';
}
loadUser();

const pfForm = document.getElementById('profile-form');
if (pfForm){
	const err=(id,msg)=>{const el=document.querySelector(`[data-error-for="${id}"]`); if(el) el.textContent=msg;};
	pfForm.addEventListener('submit',(e)=>{
		e.preventDefault();
		const data=new FormData(pfForm);
		const name=(data.get('name')||'').toString().trim();
		const email=(data.get('email')||'').toString().trim();
		const phone=(data.get('phone')||'').toString().trim();
		let ok=true;
		if(name.length<2){ok=false;err('pf-name','Nombre muy corto');} else err('pf-name','');
		if(email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ok=false;err('pf-email','Correo inválido');} else err('pf-email','');
		if(phone && phone.length<7){ok=false;err('pf-phone','Teléfono inválido');} else err('pf-phone','');
		if(!ok) return;
		writeJSON(STORE_KEYS.user,{name,email,phone});
		const s=document.getElementById('pf-success'); if(s) s.hidden=false;
	});
}
// Contact form validation
const form = document.getElementById('contact-form');
if (form) {
	const fields = ['name','email','message'];
	const showError = (id, msg) => {
		const el = document.querySelector(`[data-error-for="${id}"]`);
		if (el) el.textContent = msg || '';
	};
	form.addEventListener('submit', (e) => {
		e.preventDefault();
		let ok = true;
		const data = new FormData(form);
		// Name
		const name = (data.get('name') || '').toString().trim();
		if (name.length < 2) { ok = false; showError('name','Ingresa tu nombre'); } else { showError('name',''); }
		// Email
		const email = (data.get('email') || '').toString().trim();
		const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
		if (!emailOk) { ok = false; showError('email','Correo inválido'); } else { showError('email',''); }
		// Message
		const msg = (data.get('message') || '').toString().trim();
		if (msg.length < 10) { ok = false; showError('message','Cuéntanos un poco más'); } else { showError('message',''); }
		// Success
		if (ok) {
			const success = document.getElementById('form-success');
			if (success) success.hidden = false;
			form.reset();
		}
	});
}

// Simple client-side auth (DEMO ONLY)
const AUTH_KEY = 'technova_auth';
const USERS_KEY = 'technova_users';
const CART_KEY = 'technova_cart';

function getUsers(){
	const users = readJSON(USERS_KEY, null);
	if (!users){
		const seed = [
			{ username:'admin', password:'admin', role:'admin' }
		];
		writeJSON(USERS_KEY, seed);
		return seed;
	}
	return users;
}

function isLoggedIn(){
	try { return !!localStorage.getItem(AUTH_KEY); } catch { return false; }
}

function currentUser(){
	const u = localStorage.getItem(AUTH_KEY);
	if (!u) return null;
	return getUsers().find(x => x.username === u) || { username:u, role:'customer' };
}

function setLoggedIn(username){
	try { localStorage.setItem(AUTH_KEY, username); } catch {}
}

function logout(){
	try { localStorage.removeItem(AUTH_KEY); } catch {}
	window.location.href = 'index.html';
}

// Update auth link in navbar
function updateAuthLink(){
	const link = document.getElementById('auth-link');
	if (!link) return;
	if (isLoggedIn()){
		link.textContent = 'Mi perfil';
		link.href = 'perfil.html';
	} else {
		link.textContent = 'Login';
		link.href = 'login.html';
	}
}
updateAuthLink();

// Protect perfil.html
if (location.pathname.endsWith('perfil.html') && !isLoggedIn()){
	window.location.replace('login.html');
}

// Handle logout button
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn){
	logoutBtn.addEventListener('click', logout);
}

// Fill profile details
const profileName = document.getElementById('profile-username');
const detailUsername = document.getElementById('detail-username');
if (profileName) profileName.textContent = isLoggedIn() ? (currentUser()?.username||'usuario') : 'usuario';
if (detailUsername) detailUsername.textContent = isLoggedIn() ? (currentUser()?.username||'-') : '-';

// Login form handling
const loginForm = document.getElementById('login-form');
if (loginForm){
	const err = (id,msg)=>{ const el=document.querySelector(`[data-error-for="${id}"]`); if(el) el.textContent=msg; };
	loginForm.addEventListener('submit', (e)=>{
		e.preventDefault();
		const data = new FormData(loginForm);
		const user = (data.get('username')||'').toString().trim();
		const pass = (data.get('password')||'').toString();
		let ok = true;
		if (!user) { ok=false; err('username','Ingresa tu usuario'); } else { err('username',''); }
		if (!pass) { ok=false; err('password','Ingresa tu contraseña'); } else { err('password',''); }
		if (!ok) return;
		const found = getUsers().find(u => u.username===user && u.password===pass);
		if (found){
			setLoggedIn(found.username);
			const s = document.getElementById('login-success');
			if (s) s.hidden = false;
			setTimeout(()=>{ window.location.href = 'perfil.html'; }, 600);
		} else {
			err('password','Credenciales inválidas');
		}
	});
}

// ----- Roles & permissions -----
function requireRole(page, roles){
	const u = currentUser();
	if (!u || !roles.includes(u.role)){
		// redirect to login if not allowed
		if (location.pathname.endsWith(page)) window.location.replace('login.html');
	}
}
requireRole('usuarios.html', ['admin']);
requireRole('productos.html', ['admin','seller']);
requireRole('pedidos.html', ['admin','seller']);
requireRole('estadisticas.html', ['admin']);

// Show admin-only quick links
const quickLinks = document.querySelectorAll('a[href="usuarios.html"], a[href="productos.html"], a[href="pedidos.html"], a[href="estadisticas.html"]');
const cu = currentUser();
quickLinks.forEach(a => {
	if (!cu) return;
	const href = a.getAttribute('href')||'';
	const allowed = (
		href.includes('usuarios') ? cu.role==='admin' :
		href.includes('productos') ? (cu.role==='admin'||cu.role==='seller') :
		href.includes('pedidos') ? (cu.role==='admin'||cu.role==='seller') :
		href.includes('estadisticas') ? cu.role==='admin' : true
	);
	if (!allowed) a.style.display='none';
});

// ----- Users admin page -----
function renderUsers(){
	const list = document.getElementById('users-list');
	if (!list) return;
	const users = getUsers();
	const adminCount = users.filter(u=>u.role==='admin').length;
	list.innerHTML = users.map(u => `
		<div class="card" style="display:flex;justify-content:space-between;align-items:center;padding:12px">
			<div><strong>${u.username}</strong> · <span class="small">${u.role}</span></div>
			<div>
				<select data-role="${u.username}">
					<option value="admin" ${u.role==='admin'?'selected':''}>Administrador</option>
					<option value="seller" ${u.role==='seller'?'selected':''}>Vendedor</option>
					<option value="customer" ${u.role==='customer'?'selected':''}>Cliente</option>
				</select>
				<button class="btn" data-del="${u.username}">Eliminar</button>
			</div>
		</div>
	`).join('');
	list.querySelectorAll('[data-del]').forEach(btn => {
		btn.addEventListener('click', () => {
			const username = btn.getAttribute('data-del');
			let users = getUsers();
			if (users.find(x=>x.username===username)?.role==='admin' && adminCount<=1){
				alert('Debe existir al menos un administrador.');
				return;
			}
			users = users.filter(x=>x.username!==username);
			writeJSON(USERS_KEY, users);
			renderUsers();
		});
	});
	list.querySelectorAll('[data-role]').forEach(sel => {
		sel.addEventListener('change', () => {
			const username = sel.getAttribute('data-role');
			const users = getUsers().map(u => u.username===username ? { ...u, role: sel.value } : u);
			writeJSON(USERS_KEY, users);
			renderUsers();
		});
	});
}
renderUsers();

const userForm = document.getElementById('user-form');
if (userForm){
	const err=(id,msg)=>{const el=document.querySelector(`[data-error-for="${id}"]`); if(el) el.textContent=msg;};
	userForm.addEventListener('submit',(e)=>{
		e.preventDefault();
		const data=new FormData(userForm);
		const username=(data.get('username')||'').toString().trim();
		const password=(data.get('password')||'').toString();
		const role=(data.get('role')||'customer').toString();
		let ok=true;
		if(username.length<3){ok=false;err('us-username','Usuario muy corto');} else err('us-username','');
		if(password.length<3){ok=false;err('us-password','Contraseña muy corta');} else err('us-password','');
		if(!ok) return;
		const users=getUsers();
		if(users.some(u=>u.username===username)){ err('us-username','Ya existe'); return; }
		users.push({ username, password, role });
		writeJSON(USERS_KEY, users);
		const s=document.getElementById('us-success'); if(s) s.hidden=false;
		userForm.reset();
		renderUsers();
	});
}

// ----- Cart -----
function getCart(){ return readJSON(CART_KEY, []); }
function setCart(items){ writeJSON(CART_KEY, items); updateCartLink(); renderCart(); }

function updateCartLink(){
	const link=document.getElementById('cart-link');
	const count=document.getElementById('cart-count');
	if(!link||!count) return;
	const items=getCart();
	const totalQty=items.reduce((s,i)=>s+i.qty,0);
	count.textContent=String(totalQty);
	link.hidden = totalQty===0;
}
updateCartLink();

// add-to-cart buttons
document.addEventListener('click',(e)=>{
	const t = e.target;
	if (!(t instanceof HTMLElement)) return;
	if (t.classList.contains('add-to-cart')){
		const name=t.getAttribute('data-name')||'Producto';
		const products=readJSON(STORE_KEYS.products, []);
		const p=products.find(x=>x.name===name);
		if(!p) return;
		const cart=getCart();
		const existing=cart.find(x=>x.id===p.id);
		if(existing) existing.qty+=1; else cart.push({id:p.id,name:p.name,price:p.price,img:p.img,qty:1});
		setCart(cart);
		alert(`${p.name} agregado al carrito`);
	}
});

function renderCart(){
	const list=document.getElementById('cart-items');
	if(!list) return;
	const items=getCart();
	list.innerHTML = items.length? items.map(i=>`
		<div class="card" style="display:grid;grid-template-columns:80px 1fr auto;gap:10px;align-items:center">
			<img src="${i.img}" alt="${i.name}" style="width:80px;height:60px;object-fit:cover;border-radius:8px">
			<div><strong>${i.name}</strong><br><span class="small">$${i.price} · Cant: <input data-qid="${i.id}" type="number" min="1" value="${i.qty}" style="width:60px"></span></div>
			<button class="btn" data-rmid="${i.id}">Quitar</button>
		</div>
	`).join('') : '<p>No hay productos en el carrito.</p>';
	// totals
	const subtotal = items.reduce((s,i)=>s+i.price*i.qty,0);
	const subEl=document.getElementById('cart-subtotal'); if(subEl) subEl.textContent=`$${subtotal}`;
	const totEl=document.getElementById('cart-total'); if(totEl) totEl.textContent=`$${subtotal}`;
	// handlers
	list.querySelectorAll('[data-rmid]').forEach(btn=>btn.addEventListener('click',()=>{
		const id=btn.getAttribute('data-rmid');
		setCart(getCart().filter(x=>x.id!==id));
	}));
	list.querySelectorAll('[data-qid]').forEach(inp=>inp.addEventListener('change',()=>{
		const id=inp.getAttribute('data-qid');
		const cart=getCart();
		const it=cart.find(x=>x.id===id); if(it){ it.qty=Math.max(1,Number(inp.value)||1); setCart(cart);} 
	}));
}
renderCart();

const checkoutBtn=document.getElementById('checkout-btn');
if(checkoutBtn){
	checkoutBtn.addEventListener('click',()=>{
		const items=getCart();
		if(!items.length){ alert('Carrito vacío'); return; }
		const orders = readJSON(STORE_KEYS.orders, []);
		const total = items.reduce((s,i)=>s+i.price*i.qty,0);
		orders.unshift({ id:'o'+Math.random().toString(36).slice(2,8), date:new Date().toISOString().slice(0,10), customer:(currentUser()?.username||'Invitado'), total, items: items.length });
		writeJSON(STORE_KEYS.orders, orders);
		setCart([]);
		const s=document.getElementById('checkout-success'); if(s) s.hidden=false;
		renderOrders();
		renderStats();
	});
}


