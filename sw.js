var CACHE='ptv-route-v1';
var SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','vendor/pdf.min.js','vendor/pdf.worker.min.js','vendor/montserrat-latin-wght-normal.woff2'];

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE&&k!=='gedeeld'}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});

self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);

  // PDF ontvangen via 'Delen' en doorgeven aan de pagina.
  if(r.method==='POST'&&u.pathname.slice(-13)==='/share-target'){
    e.respondWith((async function(){
      try{
        var fd=await r.formData();
        var f=fd.get('pdf');
        if(f){
          var c=await caches.open('gedeeld');
          await c.put(new URL('gedeeld-pdf',self.registration.scope).href,
            new Response(f,{headers:{'X-Naam':encodeURIComponent(f.name||'route.pdf')}}));
        }
      }catch(err){}
      return Response.redirect(new URL('index.html?gedeeld=1',self.registration.scope).href,303);
    })());
    return;
  }

  // Eigen bestanden: eerst het netwerk (altijd de nieuwste versie), anders de bewaarde kopie.
  if(r.method==='GET'&&u.origin===location.origin){
    e.respondWith(
      fetch(r).then(function(res){
        if(res&&res.status===200){
          var kopie=res.clone();
          caches.open(CACHE).then(function(c){c.put(r,kopie)});
        }
        return res;
      }).catch(function(){
        return caches.match(r,{ignoreSearch:true}).then(function(m){
          return m||caches.match('index.html');
        });
      })
    );
  }
});
