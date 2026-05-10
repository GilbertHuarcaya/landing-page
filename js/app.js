// App JS: render content and add interactions
(async function(){
  // load i18n and components, then initialize UI
  const defaultLang = localStorage.getItem('r2g_lang') || 'en_US'
  let translations = {}
  async function loadTranslations(lang){
    try{
      const res = await fetch(`i18n/${lang}.json`)
      translations = await res.json()
    }catch(e){ console.error('i18n load error',e) }
  }

  function t(path){
    if(!path) return ''
    const parts = path.split('.')
    let cur = translations
    for(const p of parts){ if(cur && p in cur) cur = cur[p]; else return path }
    return cur
  }

  async function loadComponent(path){
    const res = await fetch(path)
    return await res.text()
  }

  async function loadAll(){
    await loadTranslations(defaultLang)
    const components = ['sections/header.html','sections/hero.html','sections/features.html','sections/fleet.html','sections/how.html','sections/requirements.html','sections/testimonials.html','sections/faq.html','sections/contact.html','sections/footer.html']
    const app = document.createElement('div')
    for(const c of components){
      const html = await loadComponent(c)
      const wrapper = document.createElement('div')
      wrapper.innerHTML = html
      app.appendChild(wrapper)
    }
    document.body.insertBefore(app, document.querySelector('script[src$="js/app.js"]'))
    // after insertion remove old static main if exists
    const oldMain = document.querySelector('main')
    if(oldMain) oldMain.remove()
    applyTranslations()
    initUI()
  }

  function applyTranslations(){
    document.querySelectorAll('[data-i18n]').forEach(el=>{
      const key = el.getAttribute('data-i18n')
      const val = t(key)
      if(el.tagName.toLowerCase() === 'input' || el.tagName.toLowerCase() === 'textarea'){
        el.setAttribute('placeholder', val)
      } else {
        el.textContent = val
      }
    })
  }

  function initUI(){
    // theme toggle
    const themeToggle = document.getElementById('theme-toggle')
    if(themeToggle) themeToggle.addEventListener('click', ()=> document.documentElement.classList.toggle('dark'))

    // mobile menu
    const menuToggle = document.getElementById('menu-toggle')
    const mobileNav = document.getElementById('mobile-nav')
    if(menuToggle && mobileNav){
      menuToggle.addEventListener('click', ()=>{
        const open = mobileNav.getAttribute('aria-hidden') === 'false'
        mobileNav.style.display = open ? 'none' : 'block'
        mobileNav.setAttribute('aria-hidden', (!open).toString())
      })
    }

    // language selector
    const langSelect = document.getElementById('lang-select')
    if(langSelect){
      langSelect.value = defaultLang
      langSelect.addEventListener('change', async (e)=>{
        const lang = e.target.value
        localStorage.setItem('r2g_lang', lang)
        await loadTranslations(lang)
        applyTranslations()
      })
    }

    // Year
    const yearEl = document.getElementById('year')
    if(yearEl) yearEl.textContent = new Date().getFullYear()

    // Render dynamic content (features, fleet, steps, requirements, testimonials, faq)
    renderFeatures()
    renderFleet()
    renderSteps()
    renderRequirements()
    renderTestimonials()
    renderFAQ()
    initForm()
  }

  // Data and renderers (same content as before)
  const featuresData = [
    { titleKey: 'features.items.0.title', descKey: 'features.items.0.desc', title: 'Flota Premium', description: 'Vehículos modernos y bien mantenidos para garantizar tu seguridad y confort.' },
    { title: 'Reservas Flexibles', description: 'Modifica o cancela tu reserva sin complicaciones hasta 48 horas antes.' },
    { title: 'Proceso Sencillo', description: 'Reserva en línea o por teléfono y recoge tu vehículo en minutos.' },
    { title: 'Servicio 24/7', description: 'Asistencia en carretera y soporte al cliente disponible las 24 horas.' },
    { title: 'Tarifas Transparentes', description: 'Sin cargos ocultos. Nuestros precios incluyen seguro básico y kilometraje ilimitado.' },
    { title: 'Limpieza Garantizada', description: 'Todos nuestros vehículos pasan por un riguroso proceso de limpieza y desinfección.' },
  ]

  function renderFeatures(){
    const container = document.getElementById('features-list')
    if(!container) return
    container.innerHTML = ''
    featuresData.forEach(f=>{
      const el = document.createElement('div')
      el.className = 'card'
      el.innerHTML = `<h3>${f.title}</h3><p class="muted">${f.description}</p>`
      container.appendChild(el)
    })
  }

  const categories = [ { id: 'all', name: 'Todos' }, { id: 'Económico', name: 'Económicos' }, { id: 'suv', name: 'SUVs' }, { id: 'Lujo', name: 'Lujo' }, { id: 'vans', name: 'Vans' } ]
  const vehicles = [
    { id: 1, name: 'Toyota Yaris', category: 'Económico', image: 'https://images.pexels.com/photos/1638459/pexels-photo-1638459.jpeg', price: 35, features: ['5 pasajeros','A/C','Manual'] },
    { id: 2, name: 'Kia Sportage', category: 'suv', image: 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg', price: 55, features: ['5 pasajeros','A/C','Automático'] },
    { id: 3, name: 'BMW Serie 3', category: 'Lujo', image: 'https://images.pexels.com/photos/892522/pexels-photo-892522.jpeg', price: 95, features: ['5 pasajeros','A/C','Automático'] },
    { id: 4, name: 'Hyundai H1', category: 'vans', image: 'https://images.pexels.com/photos/2533092/pexels-photo-2533092.jpeg', price: 75, features: ['12 pasajeros','A/C'] },
    { id: 5, name: 'Suzuki Swift', category: 'Económico', image: 'https://images.pexels.com/photos/1592261/pexels-photo-1592261.jpeg', price: 32, features: ['5 pasajeros','A/C','Manual'] },
    { id: 6, name: 'Toyota RAV4', category: 'suv', image: 'https://images.pexels.com/photos/13001670/pexels-photo-13001670.jpeg', price: 60, features: ['5 pasajeros','A/C','Automático'] },
  ]

  function renderFleet(){
    const catContainer = document.getElementById('fleet-categories')
    const fleetGrid = document.getElementById('fleet-grid')
    if(!catContainer || !fleetGrid) return
    catContainer.innerHTML = ''
    categories.forEach(cat=>{
      const btn = document.createElement('button')
      btn.textContent = cat.name
      btn.dataset.id = cat.id
      if(cat.id === 'all') btn.classList.add('active')
      btn.addEventListener('click', ()=> setActiveCategory(cat.id, btn))
      catContainer.appendChild(btn)
    })
    function render(list){
      fleetGrid.innerHTML = ''
      list.forEach(v=>{
        const card = document.createElement('div')
        card.className = 'card'
        card.innerHTML = `\n          <div class="img-wrap"><img src="${v.image}" alt="${v.name}"/></div>\n          <h3>${v.name}</h3>\n          <div class="tags">${v.features.map(f=>`<span class="tag">${f}</span>`).join(' ')}</div>\n          <div class="fleet-footer"><div class="price">$${v.price} <small>/día</small></div><a class="btn-primary" href="#contact">${t('cta.reserve')||'Reservar'}</a></div>\n        `
        fleetGrid.appendChild(card)
      })
    }
    render(vehicles)
    window.setActiveCategory = function(id, btn){ setActiveCategory(id, btn) }
    function setActiveCategory(id, btn){
      document.querySelectorAll('#fleet-categories button').forEach(b=>b.classList.remove('active'))
      btn.classList.add('active')
      if(id === 'all') render(vehicles)
      else render(vehicles.filter(v=>v.category === id))
    }
  }

  function renderSteps(){
    const steps = [
      { number: 1, title: 'Elige tu vehículo', description: 'Explora nuestra flota y selecciona el vehículo.' },
      { number: 2, title: 'Reserva en línea', description: 'Completa el formulario y recibe confirmación.' },
      { number: 3, title: 'Prepara los documentos', description: 'Licencia, ID y tarjeta de crédito.' },
      { number: 4, title: 'Recoge el vehículo', description: 'Inspección y firma del contrato.' },
      { number: 5, title: 'Disfruta tu viaje', description: 'Soporte 24/7 disponible.' },
      { number: 6, title: 'Devuelve el vehículo', description: 'Entrega según lo acordado.' },
    ]
    const cont = document.getElementById('how-steps')
    if(!cont) return
    cont.innerHTML = ''
    steps.forEach(s=>{ const el=document.createElement('div'); el.className='card'; el.innerHTML=`<div class="badge">${s.number}</div><h3>${s.title}</h3><p class="muted">${s.description}</p>`; cont.appendChild(el) })
  }

  function renderRequirements(){
    const requirements = [
      { title: 'Requisitos para conductores', items: ['Edad mínima de 23 años', 'Licencia con 2 años de antigüedad', 'DNI o pasaporte'] },
      { title: 'Requisitos financieros', items: ['Tarjeta de crédito a nombre del conductor', 'Depósito de seguridad', 'Pago anticipado'] },
      { title: 'Documentos adicionales', items: ['Comprobante de hospedaje', 'Contacto de emergencia', 'Itinerario de viaje'] },
    ]
    const reqContainer = document.getElementById('requirements-list')
    if(!reqContainer) return
    reqContainer.innerHTML = ''
    requirements.forEach(r=>{ const el=document.createElement('div'); el.className='card'; el.innerHTML=`<h3>${r.title}</h3><ul>${r.items.map(i=>`<li>${i}</li>`).join('')}</ul>`; reqContainer.appendChild(el) })

    const secContainer = document.getElementById('security-measures')
    if(!secContainer) return
    const sec = [
      { title: 'Verificación de identidad', desc: 'Validamos minuciosamente todos los documentos.' },
      { title: 'Seguimiento GPS', desc: 'Nuestros vehículos cuentan con sistemas de seguimiento GPS.' },
      { title: 'Seguros completos', desc: 'Ofrecemos diferentes opciones de cobertura.' },
      { title: 'Inspección detallada', desc: 'Inspección antes y después de cada alquiler.' },
    ]
    const secWrap = document.createElement('div')
    secWrap.className = 'grid'
    sec.forEach(s=>{ const c=document.createElement('div'); c.className='card'; c.innerHTML=`<h4>${s.title}</h4><p class="muted">${s.desc}</p>`; secWrap.appendChild(c) })
    secContainer.appendChild(secWrap)
  }

  function renderTestimonials(){
    const testimonials = [
      { name:'Carlos Mendoza', location:'Lima', avatar:'https://randomuser.me/api/portraits/men/32.jpg', rating:5, text:'Excelente servicio.' },
      { name:'María Fernández', location:'Arequipa', avatar:'https://randomuser.me/api/portraits/women/44.jpg', rating:5, text:'La atención fue impecable.' },
      { name:'Juan García', location:'Cusco', avatar:'https://randomuser.me/api/portraits/men/62.jpg', rating:4, text:'Muy buena experiencia.' },
      { name:'Ana López', location:'Trujillo', avatar:'https://randomuser.me/api/portraits/women/68.jpg', rating:5, text:'Increíble servicio al cliente.' },
    ]
    const tContainer = document.getElementById('testimonials-list')
    if(!tContainer) return
    tContainer.innerHTML = ''
    testimonials.forEach(t=>{ const c=document.createElement('div'); c.className='card'; c.innerHTML=`<div style="display:flex;gap:12px;align-items:center"><img src="${t.avatar}" alt="${t.name}"><div><strong>${t.name}</strong><div class="muted">${t.location}</div></div></div><p class="muted">${t.text}</p>`; tContainer.appendChild(c) })
  }

  function renderFAQ(){
    const faqs = [
      { q:'¿Cuál es la edad mínima para alquilar un vehículo?', a:'La edad mínima para alquilar un vehículo estándar es de 23 años. Para vehículos de lujo y SUVs se requiere 25 años.' },
      { q:'¿Qué documentos necesito?', a:'Licencia válida, DNI o pasaporte y tarjeta de crédito a nombre del conductor.' },
      { q:'Políticas de combustible?', a:'Entregamos con tanque lleno. Si se devuelve sin combustible se aplicará cargo.' },
      { q:'Qué incluye el precio?', a:'Incluye alquiler, seguro básico y kilometraje ilimitado. No incluye combustible ni multas.' },
    ]
    const faqList = document.getElementById('faq-list')
    if(!faqList) return
    faqList.innerHTML = ''
    faqs.forEach((f,i)=>{ const el=document.createElement('div'); el.className='faq'; el.innerHTML=`<button aria-expanded="false">${f.q}</button><div class="answer">${f.a}</div>`; faqList.appendChild(el) })
    document.querySelectorAll('#faq-list .faq button').forEach(btn=>btn.addEventListener('click',()=>{ const ans=btn.nextElementSibling; const open=ans.style.display==='block'; document.querySelectorAll('#faq-list .answer').forEach(a=>a.style.display='none'); if(!open) ans.style.display='block' }))
  }

  function initForm(){
    const form = document.getElementById('contact-form')
    if(!form) return
    form.addEventListener('submit', (e)=>{
      e.preventDefault()
      const success = document.getElementById('form-success')
      if(success) success.style.display = 'block'
      form.reset()
      setTimeout(()=> success.style.display='none',3000)
    })
  }

  // load everything
  await loadAll()
})()
