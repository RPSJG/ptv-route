self.addEventListener('install',function(e){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
// Ontvangt een PDF die via 'Delen' naar de app is gestuurd en geeft hem door aan de pagina.
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(e.request.method==='POST'&&u.pathname.slice(-13)==='/share-target'){
    e.respondWith((async function(){
      try{
        var fd=await e.request.formData();
        var f=fd.get('pdf');
        if(f){
          var c=await caches.open('gedeeld');
          await c.put(new URL('gedeeld-pdf',self.registration.scope).href,
            new Response(f,{headers:{'X-Naam':encodeURIComponent(f.name||'route.pdf')}}));
        }
      }catch(err){}
      return Response.redirect(new URL('index.html?gedeeld=1',self.registration.scope).href,303);
    })());
  }
});
