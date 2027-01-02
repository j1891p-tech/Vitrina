/* Medición de Vitrina. Un solo archivo para todas las páginas.
   Si cambia el píxel o Analytics, se cambia aquí y en ningún otro lado. */
(function () {
  var PIXEL_META  = '1216170724114706';   // píxel "vitrina", negocio Ruta 40 Ads & Maps
  var ANALYTICS   = 'G-RM3X2S880D';       // Google Analytics de vitrina.com.co
  var WHATSAPP    = '573192493401';       // el WhatsApp de Vitrina (no el de los ejemplos)
  var LLAVE       = 'vitrina_medicion';

  // Solo cuenta visitas reales: nada cuando se abre el archivo en su computador.
  if (!/(^|\.)vitrina\.com\.co$/.test(location.hostname)) return;

  var eleccion = null;
  try { eleccion = localStorage.getItem(LLAVE); } catch (e) {}

  var p = new URLSearchParams(location.search);
  var origen = p.get('utm_content') || p.get('utm_campaign') || p.get('ref') || '';
  var pagina = location.pathname.replace(/^\//, '').replace(/\.html$/, '') || 'portada';

  function analytics() {
    var g = document.createElement('script'); g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + ANALYTICS;
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', ANALYTICS);
  }

  function pixel() {
    if (window.fbq) return;
    var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    window._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    var t = document.createElement('script'); t.async = true;
    t.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(t);
    fbq('init', PIXEL_META); fbq('track', 'PageView');
  }

  if (eleccion === 'no') { window['ga-disable-' + ANALYTICS] = true; window.gtag = function () {}; }
  else analytics();
  if (eleccion === 'si') pixel();

  // El dato que importa: alguien le escribe a Vitrina. Los botones de los
  // ejemplos llevan a un número de muestra y no cuentan aquí.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.href.indexOf(WHATSAPP) < 0) return;
    if (window.gtag) gtag('event', 'escribir_a_vitrina', { desde: pagina, origen: origen });
    if (window.fbq) fbq('track', 'Contact', { content_name: pagina, source: origen });
  }, true);

  function aviso() {
    var d = document.createElement('div');
    d.id = 'aviso-medicion'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Aviso de medición');
    d.innerHTML = '<style>#aviso-medicion{position:fixed;left:12px;z-index:2147483000;box-sizing:border-box;width:min(340px,calc(100vw - 24px));' +
      'background:#fffdf7;color:#2b2a26;border:1px solid #d8d2c2;border-radius:12px;padding:14px 16px;font:15px/1.45 system-ui,sans-serif;text-align:left;box-shadow:0 6px 24px rgba(0,0,0,.18)}' +
      '#aviso-medicion p{margin:0 0 10px;font:inherit;color:inherit}#aviso-medicion a{color:#2b2a26;text-decoration:underline}' +
      '#aviso-medicion .bt{display:flex;gap:8px}#aviso-medicion button{flex:1;min-height:44px;border-radius:8px;border:1px solid #2b2a26;background:transparent;color:#2b2a26;font:600 15px system-ui,sans-serif;cursor:pointer}' +
      '#aviso-medicion button[data-r=si]{background:#2b2a26;color:#fffdf7}</style>' +
      '<p>¿Nos permite contar su visita para mejorar Vitrina? <a href="/privacidad.html">Ver cómo lo hacemos</a></p>' +
      '<div class="bt"><button type="button" data-r="no">No, gracias</button><button type="button" data-r="si">Sí, claro</button></div>';
    // se apoya encima de la barra fija de cada página, sin taparla
    function acomodar() {
      var alto = 0, h = innerHeight;
      [].forEach.call(document.querySelectorAll('body *'), function (x) {
        if (d.contains(x) || getComputedStyle(x).position !== 'fixed') return;
        var r = x.getBoundingClientRect();
        if (r.width && r.height && r.height < h * .3 && r.bottom > h - 40 && r.top < h && r.left < 352) alto = Math.max(alto, h - r.top);
      });
      d.style.bottom = (alto + 12) + 'px';
    }
    d.addEventListener('click', function (e) {
      var r = e.target.getAttribute && e.target.getAttribute('data-r'); if (!r) return;
      try { localStorage.setItem(LLAVE, r); } catch (x) {}
      if (r === 'si') pixel(); else window['ga-disable-' + ANALYTICS] = true;
      removeEventListener('resize', acomodar); removeEventListener('scroll', tarde); d.remove();
    });
    var rl; function tarde() { clearTimeout(rl); rl = setTimeout(acomodar, 250); }
    document.body.appendChild(d); acomodar();
    addEventListener('resize', acomodar); addEventListener('scroll', tarde, { passive: true });
  }
  if (!eleccion && pagina !== 'privacidad') setTimeout(aviso, 5000);

  // En la página de privacidad se puede cambiar la respuesta.
  var cambiar = document.getElementById('cambiar-medicion');
  if (cambiar) cambiar.addEventListener('click', function () {
    try { localStorage.removeItem(LLAVE); } catch (e) {}
    aviso(); cambiar.disabled = true;
  });
})();
