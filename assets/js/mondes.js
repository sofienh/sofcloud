// Planètes des pages intérieures, calculées sur place (aucune image)
(function () {
// Bruit 3D lissé, puis superposé sur plusieurs échelles
var P=new Uint8Array(512),V=new Float32Array(256);
function graine(s){for(var i=0;i<256;i++){s=(s*16807)%2147483647;P[i]=i;V[i]=s/2147483647}for(i=255;i>0;i--){s=(s*16807)%2147483647;var j=s%(i+1),t=P[i];P[i]=P[j];P[j]=t}for(i=0;i<256;i++)P[i+256]=P[i]}
function bruit(x,y,z){var X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;X&=255;Y&=255;Z&=255;var u=x*x*(3-2*x),v=y*y*(3-2*y),w=z*z*(3-2*z),A=P[X]+Y&255,B=P[X+1]+Y&255,a=P[A]+Z&255,b=P[A+1]+Z&255,c=P[B]+Z&255,d=P[B+1]+Z&255;
var m=function(p){var q=V[P[a+p]],r=V[P[b+p]],s=V[P[c+p]],t=V[P[d+p]];q+=(s-q)*u;r+=(t-r)*u;return q+(r-q)*v},e=m(0);return e+(m(1)-e)*w}
function fbm(x,y,z,n){var a=.5,s=0;for(;n--;){s+=a*bruit(x,y,z);x=x*2.03+7.1;y=y*2.03+3.7;z=z*2.03+1.9;a*=.5}return s}
// cratères : distance au centre le plus proche dans une grille irrégulière → [relief]
function crateres(x,y,z,f,dens){x*=f;y*=f;z*=f;var X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),h=0;for(var i=-1;i<2;i++)for(var j=-1;j<2;j++)for(var k=-1;k<2;k++){var p=P[P[P[X+i&255]+(Y+j)&255]+(Z+k)&255];if(V[p]>dens)continue;var dx=X+i+.2+.6*V[P[p+1]]-x,dy=Y+j+.2+.6*V[P[p+2]]-y,dz=Z+k+.2+.6*V[P[p+3]]-z,r=.18+.3*V[P[p+4]],d=Math.sqrt(dx*dx+dy*dy+dz*dz)/r;if(d<1.35)h+=r*(d<1?-.8*(1-d*d)+.35*d*d*d:.35*(1.35-d)/.35)}return h/f}
function pente(a,b,v){v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)}
function mel(c,v){for(var i=1;i<c.length;i++)if(v<=c[i][0]||i==c.length-1){var a=c[i-1],b=c[i],t=Math.max(0,Math.min(1,(v-a[0])/(b[0]-a[0])));return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t]}}
// La vraie Terre : continents décodés dans une grille (10 cases par degré), vue centrée pour que Montpellier soit bien visible
var LAT0=.6772,LON0=.4312,OUEST=-80,NORD=84,LG=2060,HG=1290,grille;
function remplir(txt,val){var A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';txt.split(' ').forEach(function(t){var n=[],v=0,d=0,x=0,y=0,p=[];for(var i=0;i<t.length;i++){var b=A.indexOf(t[i]);v|=(b&31)<<d;d+=5;if(!(b&32)){n.push(v&1?-(v+1)/2:v/2);v=d=0}}
for(i=0;i<n.length;i+=2){x+=n[i];y+=n[i+1];p.push([(x/20-OUEST)*10,(NORD-y/20)*10])}
var h=1e9,b=-1e9;p.forEach(function(q){h=Math.min(h,q[1]);b=Math.max(b,q[1])});for(var l=Math.max(0,Math.ceil(h));l<=Math.min(HG-1,b);l++){var c=[];for(i=0;i<p.length;i++){var q=p[i],r=p[(i+1)%p.length];if((q[1]<=l)!=(r[1]<=l))c.push(q[0]+(l-q[1])*(r[0]-q[0])/(r[1]-q[1]))}c.sort(function(a,b){return a-b});for(i=0;i+1<c.length;i+=2)for(var k=Math.max(0,Math.ceil(c[i]));k<=Math.min(LG-1,c[i+1]);k++)grille[l*LG+k]=val}})}
function sol(lo,la){var x=(lo-OUEST)*10,y=(NORD-la)*10,i=Math.floor(x),j=Math.floor(y);if(i<0||j<0||i>LG-2||j>HG-2)return la<-65||la>83?0:0;x-=i;y-=j;var n=j*LG+i;return(grille[n]*(1-x)+grille[n+1]*x)*(1-y)+(grille[n+LG]*(1-x)+grille[n+LG+1]*x)*y}
var MONTS=[[46.3,9.5,4.2,1],[42.7,.6,1.7,.4],[44.8,2.8,1,.8,.25],[42.8,44,4,.8],[32,84,12,3],[62.5,9.5,3,3.5],[67,17,4,2],[31.8,-6,3,.8],[39.5,41,4,1.2,.5],[35,52,5,2,.35]];
function terre(x,y,z){if(!grille){grille=new Uint8Array(LG*HG);remplir(window.sofTerre[0],1);remplir(window.sofTerre[1],0)}
var c0=Math.cos(LAT0),s0=Math.sin(LAT0),sl=-y*c0+z*s0,la=Math.asin(Math.max(-1,Math.min(1,sl))),lo=LON0+Math.atan2(x,z*c0+y*s0),cl=Math.cos(la),X=cl*Math.cos(lo),Y=cl*Math.sin(lo),Z=sl,LA=la*57.2958,LO=lo*57.2958;
var h=fbm(X*9+3,Y*9,Z*9,5),t=pente(.35,.65,sol(LO,LA)),pr=Math.hypot((LO-3.88)*.72,LA-43.6);
var w=fbm(X*3.2+4,Y*3.2,Z*3.2,4),n=pente(.53,.74,fbm(X*3+w*2.2,Y*3+w*1.5,Z*5.4+w,6))*.9*(.12+.88*pente(5,15,pr));
if(t<.02)return{h:0,c:mel([[.3,8,30,84],[.5,14,52,122],[.7,24,78,150]],h*.6+w*.4),n:n,s:1};
var g=(h-.5)*9,des=pente(13,18,LA+g)*pente(35.5,30,LA+g)*pente(63,52,LO),med=pente(35,38,LA)*pente(46,41,LA+g*.5)*.55,sec=pente(34,40,LA)*pente(52,46,LA+g)*pente(42,58,LO)*.8,trop=pente(15,7,LA+g)*pente(-22,-8,LA+g),nord=pente(54,62,LA+g);
var c=mel([[.3,58,92,44],[.5,84,116,58],[.7,122,140,78]],h),m=function(a,r,v,b){c=[c[0]+(r-c[0])*a,c[1]+(v-c[1])*a,c[2]+(b-c[2])*a]};
m(med,146,138,86);m(trop,36,82,34);m(nord*.7,48,76,52);m(Math.max(des,sec),190+h*40,158+h*36,110+h*30);
var neige=pente(70,76,LA+g*.4)+(LO<-18&&LA>59?1:0),hm=0;MONTS.forEach(function(q){var a=(LO-q[1])/q[2],b=(LA-q[0])/q[3];var e=Math.exp(-(a*a+b*b));hm+=e;neige+=e*(q[4]||1)*pente(.38,.6,h+e*.12)});
m(Math.min(1,hm)*.35,120,100,76);m(Math.min(1,neige),240,243,246);
var mer=[14,52,122];return{h:t*((h-.5)*.03+hm*(h-.45)*.05),c:[mer[0]+(c[0]-mer[0])*t,mer[1]+(c[1]-mer[1])*t,mer[2]+(c[2]-mer[2])*t],n:n,s:t<.4?1:0}}
// Un monde par page. g : tirage du hasard ; air : couleur de l'atmosphère ; tilt : inclinaison ; S : d'où vient le soleil (gauche, haut, face), selon la place de la planète ; f : relief (h), couleur (c), nuages (n), mer brillante (s) en un point
var M={
experiences:{g:11,S:[-.70,.10,.71],air:[90,160,255],tilt:0,zoom:1.25,f:terre},
competences:{g:23,S:[-.50,-.66,.56],air:[170,130,255],tilt:.45,f(x,y,z){var q=fbm(x*2.2,y*2.2,z*2.2,4),l=y+(q-.5)*.34,b=fbm(3,l*7,1,4)*.7+fbm(x*3+q*3,l*16,z*3,4)*.5;return{h:0,c:mel([[.3,52,32,104],[.45,98,66,176],[.56,150,116,224],[.68,214,190,250],[.8,246,236,255]],b)}}},
projets:{g:5,S:[-.80,-.12,.59],air:[255,214,130],tilt:.18,f(x,y,z){var q=fbm(x*2.6,y*2.6,z*2.6,5),dx=x+.25,dy=(y-.32)*1.9,d=Math.sqrt(dx*dx+dy*dy),t=z>0?Math.exp(-d*d*26):0,l=y+(q-.5)*(.15+.3*t)+t*.12*Math.sin(d*40),b=.5+.2*Math.sin(l*17)+.12*Math.sin(l*37+1)+(fbm(x*4+q*4,l*22,z*4,4)-.5)*.75;var c=mel([[.15,118,70,12],[.38,192,128,28],[.52,242,188,58],[.68,254,226,136],[.85,255,248,212]],b);return{h:0,c:[c[0]+(206-c[0])*t*.75,c[1]+(92-c[1])*t*.75,c[2]+(44-c[2])*t*.75]}}},
veille:{g:42,S:[-.76,.22,.61],air:[255,170,120],tilt:.4,f(x,y,z){var h=fbm(x*2,y*2,z*2,7),k=Math.abs(fbm(x*1.6+5,y*3.4,z*1.6,5)-.49),v=pente(.035,0,k)*pente(.62,.2,Math.abs(y)),cr=crateres(x,y,z,5,.35)+crateres(x,y,z,11,.4),p=pente(.86,.93,-y+(h-.5)*.35);var c=mel([[.3,98,42,18],[.45,174,80,32],[.55,226,122,52],[.68,250,176,106]],h);return{h:h*.16-v*.035+cr*.5,c:[c[0]*(1-.45*v)+(245-c[0])*p,c[1]*(1-.5*v)+(240-c[1])*p,c[2]*(1-.5*v)+(238-c[2])*p]}}},
'lab-notes':{g:77,S:[-.62,-.58,.53],tilt:0,f(x,y,z){var h=fbm(x*2.4,y*2.4,z*2.4,6),cr=crateres(x,y,z,2.6,.35)+crateres(x,y,z,6,.45)+crateres(x,y,z,14,.5);var c=mel([[.3,112,40,56],[.48,188,82,102],[.62,246,136,152],[.75,255,216,218]],h-cr*.9);return{h:h*.06+cr*.62,c:c}}},
'a-propos':{g:9,S:[-.74,-.38,.555],air:[110,220,255],tilt:.5,f(x,y,z){var q=fbm(x*1.8,y*1.8,z*1.8,4),l=y+(q-.5)*.22,b=.5+.16*Math.sin(l*8)+(fbm(x*2+q*2,l*11,z*2,4)-.5)*.5,n=fbm(x*2.2+q,l*26,z*2.2,5),dx=x-.2,dy=(y-.22)*2.2,t=z>0?pente(.2,.08,Math.sqrt(dx*dx+dy*dy)):0;var c=mel([[.25,6,62,98],[.45,12,124,160],[.6,34,194,220],[.8,140,238,248]],b);return{h:0,c:[c[0]*(1-.55*t),c[1]*(1-.5*t),c[2]*(1-.4*t)],n:pente(.6,.74,n)*.8}}}
};
// Calcule l'image par petits morceaux (5 ms à la fois) pour ne jamais figer la page
function monde(m, T, ctx, fini) {
  graine(m.g);
  var R = T / 2 / 1.09, img = ctx.createImageData(T, T), d = img.data, S = m.S, ct = Math.cos(m.tilt), st = Math.sin(m.tilt), H = new Float32Array(T * T), C = new Float32Array(T * T * 5), c = [0, 0, 0];
  function matiere(j) {
    for (var i = 0; i < T; i++) {
      var x = (i + .5 - T / 2) / R, y = (j + .5 - T / 2) / R, q = x * x + y * y; if (q >= 1.02) continue;
      var o = m.f(x * ct + y * st, y * ct - x * st, Math.sqrt(Math.max(0, 1 - q))), k = j * T + i, n = k * 5;
      H[k] = o.h; C[n] = o.c[0]; C[n + 1] = o.c[1]; C[n + 2] = o.c[2]; C[n + 3] = o.n || 0; C[n + 4] = o.s || 0;
    }
  }
  function lumiere(j) {
    if (!j || j === T - 1) return;
    for (var i = 1; i < T - 1; i++) {
      var x = (i + .5 - T / 2) / R, y = (j + .5 - T / 2) / R, q = x * x + y * y, r = Math.sqrt(q), k = j * T + i, n = k * 4, p = k * 5, w;
      var a = Math.max(0, Math.min(1, (1 - r) * R + .5)); c[0] = c[1] = c[2] = 0;
      if (a > 0) {
        var z = Math.sqrt(Math.max(0, 1 - q)), gx = 0, gy = 0;
        if (r < .985) { gx = (H[k + 1] - H[k - 1]) * R / 2; gy = (H[k + T] - H[k - T]) * R / 2; } // pentes du relief
        var nx = x - gx, ny = y - gy, L0 = x * S[0] + y * S[1] + z * S[2], L = (nx * S[0] + ny * S[1] + z * S[2]) / Math.sqrt(nx * nx + ny * ny + z * z);
        var e = pente(-.05, .95, L) * pente(-.12, .12, L0) * 1.15, nu = C[p + 3];
        for (w = 0; w < 3; w++) c[w] = (C[p + w] * (1 - nu) + 246 * nu) * e;
        if (C[p + 4]) { var sp = Math.pow(Math.max(0, 2 * L0 * z - S[2]), 26) * .5 * (1 - nu); c[0] += 255 * sp; c[1] += 240 * sp; c[2] += 215 * sp; } // reflet du soleil sur la mer
        if (m.air) { var f = Math.pow(1 - z, 3) * pente(-.15, .6, L0) * .75; for (w = 0; w < 3; w++) c[w] += (m.air[w] - c[w]) * f; }
        c[0] += 3; c[1] += 4; c[2] += 9;
      }
      if (m.air && a < 1) { // halo de l'atmosphère, côté soleil
        var ha = Math.exp(-Math.max(0, r - 1) * 38) * pente(-.25, .8, (x * S[0] + y * S[1]) / r) * .6 * pente(1.09, 1.05, r), t = a + ha * (1 - a);
        if (t > 0) for (w = 0; w < 3; w++) c[w] = (c[w] * a + m.air[w] * ha * (1 - a)) / t;
        a = t;
      }
      d[n] = c[0]; d[n + 1] = c[1]; d[n + 2] = c[2]; d[n + 3] = 255 * a;
    }
  }
  var j = 0;
  (function suite() {
    var debut = performance.now();
    while (j < 2 * T && performance.now() - debut < 5) { if (j < T) matiere(j); else lumiere(j - T); j++; }
    if (j < 2 * T) return requestAnimationFrame(suite);
    ctx.putImageData(img, 0, 0); fini();
  })();
}
var boite = document.querySelector('div.sc-planet'), nom = Object.keys(M).filter(function (n) { return document.body.classList.contains('page-' + n) || document.body.classList.contains('tag-' + n); })[0];
if (!boite || !nom) return;
var toile = document.createElement('canvas'), T = Math.min(nom === 'experiences' ? 860 : 640, Math.round(boite.offsetWidth * (M[nom].zoom || 1) * Math.min(2, window.devicePixelRatio || 1)));
toile.width = toile.height = T;
var ech = 1.09 * (M[nom].zoom || 1); // le halo occupe 9 % : la planète garde la taille prévue dans la page
boite.style.scale = ech;
boite.appendChild(toile);
if (M[nom].f === terre) { // un point sur Montpellier
  var la = 43.61 / 57.2958, dl = 3.88 / 57.2958 - LON0, rep = document.createElement('div');
  rep.className = 'repere'; rep.innerHTML = '<span style="font-size:' + 12.5 / ech + 'px">Montpellier</span>';
  rep.style.left = 50 + Math.cos(la) * Math.sin(dl) / 2.18 * 100 + '%';
  rep.style.top = 50 - (Math.sin(la) * Math.cos(LAT0) - Math.cos(la) * Math.cos(dl) * Math.sin(LAT0)) / 2.18 * 100 + '%';
  boite.appendChild(rep);
}
var pret = function () { monde(M[nom], T, toile.getContext('2d'), function () { boite.style.opacity = .85; }); };
sofNext(toile, pret); // après le chargement de la page

// De temps en temps, une boule de feu traverse le ciel, derrière le contenu
if (!window.sofStill && window.sofBolide) {
  var ciel = document.createElement('canvas'), cx = ciel.getContext('2d'), boule = null, attente = 5, avant = 0;
  ciel.setAttribute('aria-hidden', 'true');
  ciel.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:1;pointer-events:none';
  boite.parentNode.before(ciel);
  (function image(ms) {
    var dt = Math.max(0, Math.min(.05, ((ms || 0) - avant) / 1000)); avant = ms || 0;
    if (ms && !boule && (attente -= dt) <= 0) {
      ciel.width = innerWidth; ciel.height = innerHeight; attente = 14 + Math.random() * 18; // toutes les 15 à 35 secondes
      boule = window.sofBolide(ciel.width, ciel.height, Math.max(.6, Math.min(1.1, innerWidth / 1700)));
    }
    if (boule) { cx.clearRect(0, 0, ciel.width, ciel.height); if (!boule(cx, dt)) boule = null; }
    sofNext(ciel, image);
  })();
}
})();
