// Planètes de l'accueil et des pages intérieures, calculées sur place (aucune image)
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
// La vraie Terre : continents décodés dans une grille du monde entier (4096 x 2048), vue centrée à la hauteur de l'Europe
var LAT0=.6772,LON0=.4312,LG=4096,HG=2048,grille;
function remplir(txt,val){var A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';txt.split(' ').forEach(function(t){var n=[],v=0,d=0,x=0,y=0,p=[];for(var i=0;i<t.length;i++){var b=A.indexOf(t[i]);v|=(b&31)<<d;d+=5;if(!(b&32)){n.push(v&1?-(v+1)/2:v/2);v=d=0}}
for(i=0;i<n.length;i+=2){x+=n[i];y+=n[i+1];p.push([(x/20+180)*LG/360,(90-y/20)*HG/180])}
var h=1e9,b=-1e9;p.forEach(function(q){h=Math.min(h,q[1]);b=Math.max(b,q[1])});for(var l=Math.max(0,Math.ceil(h));l<=Math.min(HG-1,b);l++){var c=[];for(i=0;i<p.length;i++){var q=p[i],r=p[(i+1)%p.length];if((q[1]<=l)!=(r[1]<=l))c.push(q[0]+(l-q[1])*(r[0]-q[0])/(r[1]-q[1]))}c.sort(function(a,b){return a-b});for(i=0;i+1<c.length;i+=2)for(var k=Math.max(0,Math.ceil(c[i]));k<=Math.min(LG-1,c[i+1]);k++)grille[l*LG+k]=val}})}
function monter(){if(!grille){grille=new Uint8Array(LG*HG);remplir(self.sofTerre[0],1);remplir(self.sofTerre[1],0)}}
function sol(lo,la){var x=((lo+540)%360)*LG/360,y=Math.max(0,Math.min(HG-2,(90-la)*HG/180)),i=Math.floor(x),j=Math.floor(y),k=(i+1)%LG,n=j*LG;x-=i;y-=j;return(grille[n+i]*(1-x)+grille[n+k]*x)*(1-y)+(grille[n+LG+i]*(1-x)+grille[n+LG+k]*x)*y}
// Reliefs et déserts : [latitude, longitude, demi-largeur, demi-hauteur, neige]
var MONTS=[[46.3,9.5,4.2,1],[42.7,.6,1.7,.4],[44.8,2.8,1,.8,.25],[42.8,44,4,.8],[32,84,12,3],[62.5,9.5,3,3.5],[67,17,4,2],[31.8,-6,3,.8],[39.5,41,4,1.2,.5],[35,52,5,2,.35],[50,-119,6,6,.7],[41,-109,4,5,.6],[62,-148,10,2.5],[-14,-72,4,5,.7],[-32,-70,1.6,8],[-48,-73,1.6,5],[43,78,8,2]],DESERTS=[[35,-113,6,5],[27,-104,4,5],[-25,132,14,6],[-23,19,5,5],[42,103,13,4],[41,62,9,4],[-24,-69,2,6],[-45,-69,3,5],[27,71,5,4]];
function bosse(q,LA,LO){var a=(LO-q[1])/q[2],b=(LA-q[0])/q[3];return Math.exp(-(a*a+b*b))}
function nuages(X,Y,Z){var w=fbm(X*3.2+4,Y*3.2,Z*3.2,4);return[pente(.53,.74,fbm(X*3+w*2.2,Y*3+w*1.5,Z*5.4+w,6))*.9,w]}
function clair(LA,LO){return .12+.88*pente(5,15,Math.hypot((LO-3.88)*.72,LA-43.6))} // moins de nuages sur la France
function terrain(LA,LO,h){ // couleur de la terre ferme et relief
var g=(h-.5)*9,hm=0,ds=0,des=pente(13,18,LA+g)*pente(35.5,30,LA+g)*pente(63,52,LO)*pente(-24,-17,LO),med=pente(35,38,LA)*pente(46,41,LA+g*.5)*.55*pente(-14,-8,LO)*pente(60,50,LO),sec=pente(34,40,LA)*pente(52,46,LA+g)*pente(42,58,LO)*pente(100,85,LO)*.8,trop=pente(15,7,LA+g)*pente(-22,-8,LA+g),nord=pente(54,62,LA+g);
var c=mel([[.3,58,92,44],[.5,84,116,58],[.7,122,140,78]],h),m=function(a,r,v,b){c=[c[0]+(r-c[0])*a,c[1]+(v-c[1])*a,c[2]+(b-c[2])*a]};
DESERTS.forEach(function(q){ds+=bosse(q,LA+g*.4,LO+g*.4)});
m(med,146,138,86);m(trop,36,82,34);m(nord*.7,48,76,52);m(Math.max(des,sec,Math.min(1,ds*1.3)),190+h*40,158+h*36,110+h*30);
var neige=pente(70,76,LA+g*.4)+pente(-60,-64,LA)+(LA>59&&LO<-11&&(LO>-56&&(LO<-26||LA>70)||LO>-72&&LA>76)?1:0);MONTS.forEach(function(q){var e=bosse(q,LA,LO);hm+=e;neige+=e*(q[4]||1)*pente(.38,.6,h+e*.12)});
m(Math.min(1,hm)*.35,120,100,76);m(Math.min(1,neige),240,243,246);return{c:c,h:(h-.5)*.03+hm*(h-.45)*.05}}
var MER=[[.3,8,30,84],[.5,14,52,122],[.7,24,78,150]];
function terre(x,y,z){monter(); // image fixe, si la carte graphique manque
var c0=Math.cos(LAT0),s0=Math.sin(LAT0),sl=-y*c0+z*s0,la=Math.asin(Math.max(-1,Math.min(1,sl))),lo=LON0+Math.atan2(x,z*c0+y*s0),cl=Math.cos(la),X=cl*Math.cos(lo),Y=cl*Math.sin(lo),LA=la*57.2958,LO=(lo*57.2958+540)%360-180;
var h=fbm(X*9+3,Y*9,sl*9,5),t=pente(.35,.65,sol(LO,LA)),n=nuages(X,Y,sl),e=mel(MER,h*.6+n[1]*.4),nu=n[0]*clair(LA,LO);
if(t<.02)return{h:0,c:e,n:nu,s:1};
var o=terrain(LA,LO,h),c=o.c;return{h:t*o.h,c:[e[0]+(c[0]-e[0])*t,e[1]+(c[1]-e[1])*t,e[2]+(c[2]-e[2])*t],n:nu,s:t<.4?1:0}}
// Planisphères pour la Terre qui tourne : couleurs du sol ; nuages, profondeur de la mer et pentes ; contours
function planispheres(){monter();var L=1024,H=512,A=new Uint8Array(L*H*4),B=new Uint8Array(L*H*4),C=new Uint8Array(2048*1024),R=new Float32Array(L*H),i,j,n,pas=6.28319/L;
for(j=0;j<1024;j++)for(i=0;i<2048;i++){n=j*2*LG+i*2;C[j*2048+i]=(grille[n]+grille[n+1]+grille[n+LG]+grille[n+LG+1])*63.75}
for(j=0;j<H;j++){var la=1.570796-(j+.5)*pas,cl=Math.cos(la),Z=Math.sin(la);for(i=0;i<L;i++){var lo=(i+.5)*pas-3.141593,X=cl*Math.cos(lo),Y=cl*Math.sin(lo),h=fbm(X*9+3,Y*9,Z*9,5),w=nuages(X,Y,Z);n=j*L+i;
B[n*4]=w[0]*255;B[n*4+1]=(h*.6+w[1]*.4)*255;
var gi=i*4+2,gj=j*4+2,terreIci=0;for(var u=-6;u<7;u+=3)for(var v=-6;v<7;v+=3)terreIci|=grille[Math.max(0,Math.min(HG-1,gj+v))*LG+(gi+u+LG)%LG];if(!terreIci)continue; // pleine mer : rien d'autre à calculer
var o=terrain(la*57.2958,lo*57.2958,h);A[n*4]=o.c[0];A[n*4+1]=o.c[1];A[n*4+2]=o.c[2];A[n*4+3]=255;R[n]=o.h}}
for(j=0;j<H;j++){cl=Math.max(.15,Math.cos(1.570796-(j+.5)*pas));for(i=0;i<L;i++){n=j*L+i;var e=(R[j*L+(i+1)%L]-R[j*L+(i+L-1)%L])/(2*pas*cl),s=(R[Math.max(0,j-1)*L+i]-R[Math.min(H-1,j+1)*L+i])/(2*pas);B[n*4+2]=Math.max(0,Math.min(255,127.5+e*180));B[n*4+3]=Math.max(0,Math.min(255,127.5+s*180))}}
return[A,B,C]}
// Un monde par page. g : tirage du hasard ; air : couleur de l'atmosphère ; tilt : inclinaison ; S : d'où vient le soleil (gauche, haut, face), selon la place de la planète ; f : relief (h), couleur (c), nuages (n), mer brillante (s) en un point
var M={
experiences:{g:11,S:[-.70,.10,.71],air:[90,160,255],tilt:0,zoom:1.25,f:terre},
competences:{g:23,S:[-.50,-.66,.56],air:[170,130,255],tilt:.45,f(x,y,z){var q=fbm(x*2.2,y*2.2,z*2.2,4),l=y+(q-.5)*.34,b=fbm(3,l*7,1,4)*.7+fbm(x*3+q*3,l*16,z*3,4)*.5;return{h:0,c:mel([[.3,52,32,104],[.45,98,66,176],[.56,150,116,224],[.68,214,190,250],[.8,246,236,255]],b)}}},
projets:{g:5,S:[-.80,-.12,.59],air:[255,214,130],tilt:.18,f(x,y,z){var q=fbm(x*2.6,y*2.6,z*2.6,5),dx=x+.25,dy=(y-.32)*1.9,d=Math.sqrt(dx*dx+dy*dy),t=z>0?Math.exp(-d*d*26):0,l=y+(q-.5)*(.15+.3*t)+t*.12*Math.sin(d*40),b=.5+.2*Math.sin(l*17)+.12*Math.sin(l*37+1)+(fbm(x*4+q*4,l*22,z*4,4)-.5)*.75;var c=mel([[.15,118,70,12],[.38,192,128,28],[.52,242,188,58],[.68,254,226,136],[.85,255,248,212]],b);return{h:0,c:[c[0]+(206-c[0])*t*.75,c[1]+(92-c[1])*t*.75,c[2]+(44-c[2])*t*.75]}}},
veille:{g:42,S:[-.76,.22,.61],air:[255,170,120],tilt:.4,f(x,y,z){var h=fbm(x*2,y*2,z*2,7),k=Math.abs(fbm(x*1.6+5,y*3.4,z*1.6,5)-.49),v=pente(.035,0,k)*pente(.62,.2,Math.abs(y)),cr=crateres(x,y,z,5,.35)+crateres(x,y,z,11,.4),p=pente(.86,.93,-y+(h-.5)*.35);var c=mel([[.3,98,42,18],[.45,174,80,32],[.55,226,122,52],[.68,250,176,106]],h);return{h:h*.16-v*.035+cr*.5,c:[c[0]*(1-.45*v)+(245-c[0])*p,c[1]*(1-.5*v)+(240-c[1])*p,c[2]*(1-.5*v)+(238-c[2])*p]}}},
'lab-notes':{g:77,S:[-.62,-.58,.53],tilt:0,f(x,y,z){var h=fbm(x*2.4,y*2.4,z*2.4,6),cr=crateres(x,y,z,2.6,.35)+crateres(x,y,z,6,.45)+crateres(x,y,z,14,.5);var c=mel([[.3,112,40,56],[.48,188,82,102],[.62,246,136,152],[.75,255,216,218]],h-cr*.9);return{h:h*.06+cr*.62,c:c}}},
'a-propos':{g:9,S:[-.74,-.38,.555],air:[110,220,255],tilt:.5,f(x,y,z){var q=fbm(x*1.8,y*1.8,z*1.8,4),l=y+(q-.5)*.22,b=.5+.16*Math.sin(l*8)+(fbm(x*2+q*2,l*11,z*2,4)-.5)*.5,n=fbm(x*2.2+q,l*26,z*2.2,5),dx=x-.2,dy=(y-.22)*2.2,t=z>0?pente(.2,.08,Math.sqrt(dx*dx+dy*dy)):0;var c=mel([[.25,6,62,98],[.45,12,124,160],[.6,34,194,220],[.8,140,238,248]],b);return{h:0,c:[c[0]*(1-.55*t),c[1]*(1-.5*t),c[2]*(1-.4*t)],n:pente(.6,.74,n)*.8}}}
};
function monde(m, T) {
  graine(m.g);
  var R = T / 2 / 1.09, d = new Uint8ClampedArray(T * T * 4), S = m.S, ct = Math.cos(m.tilt), st = Math.sin(m.tilt), H = new Float32Array(T * T), C = new Float32Array(T * T * 5), c = [0, 0, 0];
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
  for (var j = 0; j < T; j++) matiere(j);
  for (j = 0; j < T; j++) lumiere(j);
  return d;
}
// Planète à anneaux de l'accueil : couleurs d'Uranus, anneaux larges
function uranus(R) {
  var l = Math.ceil(R * 4.7), h = Math.ceil(R * 2.2), d = new Uint8ClampedArray(l * h * 4), B = 0.33, sB = Math.sin(B), cB = Math.cos(B);
  var S = [-0.80, -0.36, 0.48]; // direction du soleil : à gauche, un peu au-dessus
  var profil = function (r) { // densité selon la distance, avec la division de Cassini et des sillons fins
    if (r < 1.22 || r > 2.29) return 0;
    var v = 0.16 * pente(1.22, 1.3, r) + 0.62 * pente(1.5, 1.56, r) - 0.7 * pente(1.93, 1.955, r) + 0.5 * pente(2.01, 2.035, r) - 0.58 * pente(2.255, 2.285, r);
    v *= 0.86 + 0.09 * Math.sin(r * 71) + 0.07 * Math.sin(r * 163 + 1);
    return Math.max(0, v - 0.35 * Math.max(0, 1 - Math.abs(r - 2.2) / 0.012));
  };
  var table = new Float32Array(1200), bandes = new Float32Array(401); // valeurs préparées d'avance : bien plus rapide
  for (var f = 0; f < 1200; f++) table[f] = profil(1.2 + f / 1000);
  for (f = 0; f < 401; f++) { var o = f / 200 - 1; bandes[f] = 0.5 + 0.22 * Math.sin(o * 13) + 0.13 * Math.sin(o * 29 + 1) + 0.08 * Math.sin(o * 53); }
  var anneau = function (r) { return r > 1.2 && r < 2.39 ? table[(r - 1.2) * 1000 | 0] : 0; };
  var j = 0;
  function ligne() { for (var i = 0; i < l; i++) {
    var x = (i + 0.5 - l / 2) / R, y = (j + 0.5 - h / 2) / R, q = x * x + y * y, r = Math.sqrt(x * x + y * y / (sB * sB)), n = (j * l + i) * 4;
    if (q > 1.03 && (r < 1.22 || r > 2.29)) continue;
    var a = 0, c0 = 0, c1 = 0, c2 = 0, bord = Math.min(1, (1 - Math.sqrt(q)) * R + 0.5);
    if (bord > 0) {
      var z = Math.sqrt(Math.max(0, 1 - q)), jour = x * S[0] + y * S[1] + z * S[2], lat = -y * cB + z * sB;
      var e = pente(-0.06, 1, jour) * 1.12;
      var k = -lat / (-S[1] * cB + S[2] * sB); // ombre des anneaux portée sur la planète
      if (k > 0) e *= 1 - 0.8 * Math.min(1, 1.25 * anneau(Math.sqrt(q + z * z + 2 * k * jour + k * k)));
      var t = bandes[(lat + 1) * 200 | 0];
      c0 = (70 + 92 * t) * e + 3; c1 = (186 + 56 * t) * e + 4; c2 = (158 + 66 * t) * e + 9; a = bord;
    }
    var m = anneau(r);
    if (m > 0 && (y > 0 || bord < 1)) { // devant la planète en bas, derrière en haut
      var pz = y * cB / sB, p = x * S[0] + y * S[1] + pz * S[2], ecart = Math.sqrt(Math.max(0, x * x + y * y + pz * pz - p * p));
      var g = p < 0 ? 0.03 + 0.97 * pente(0.975, 1.03, ecart) : 1, u = y > 0 ? m : m * (1 - Math.max(0, bord)), w = u + a * (1 - u);
      c0 = (188 * g * u + c0 * a * (1 - u)) / w; c1 = (228 * g * u + c1 * a * (1 - u)) / w; c2 = (212 * g * u + c2 * a * (1 - u)) / w; a = w;
    }
    d[n] = c0; d[n + 1] = c1; d[n + 2] = c2; d[n + 3] = 255 * a;
  } }
  for (; j < h; j++) ligne();
  return d;
}

// Ce fichier sert deux fois : ici dans le fil de calcul (la page ne se fige jamais), plus bas dans la page elle-même
if (typeof document === 'undefined') {
  onmessage = function (e) {
    var o = e.data, r;
    if (o.terre) importScripts(o.terre);
    if (o.nom === 'accueil') r = [uranus(o.R)];
    else if (o.tourne) { graine(M[o.nom].g); r = planispheres(); }
    else r = [monde(M[o.nom], o.T)];
    postMessage(r, r.map(function (x) { return x.buffer; })); close();
  };
  return;
}
var boite = document.querySelector('div.sc-planet'), nom = Object.keys(M).filter(function (n) { return document.body.classList.contains('page-' + n) || document.body.classList.contains('tag-' + n); })[0];
if (!boite || !nom) return;
var ici = document.currentScript, toile = document.createElement('canvas'), estTerre = M[nom].f === terre;
var T = Math.min(estTerre ? 860 : 640, Math.round(boite.offsetWidth * (M[nom].zoom || 1) * Math.min(2, window.devicePixelRatio || 1)));
toile.width = toile.height = T;
var ech = 1.09 * (M[nom].zoom || 1); // le halo occupe 9 % : la planète garde la taille prévue dans la page
boite.style.scale = ech;
boite.appendChild(toile);
// Terre : elle tourne si l'ordinateur a une vraie carte graphique, sinon image fixe
var gl = estTerre && toile.getContext('webgl', { failIfMajorPerformanceCaveat: true }), rep;
if (estTerre) { // un point sur Montpellier
  rep = document.createElement('div'); rep.className = 'repere';
  rep.innerHTML = '<span style="font-size:' + 12.5 / ech + 'px">Montpellier</span>';
  boite.appendChild(rep);
}
function pointer(lon) {
  var la = 43.61 / 57.2958, dl = 3.88 / 57.2958 - lon, r = boite.offsetWidth / 2.18, z = Math.sin(la) * Math.sin(LAT0) + Math.cos(la) * Math.cos(dl) * Math.cos(LAT0);
  rep.style.transform = 'translate(' + r * Math.cos(la) * Math.sin(dl) + 'px,' + -r * (Math.sin(la) * Math.cos(LAT0) - Math.cos(la) * Math.cos(dl) * Math.sin(LAT0)) + 'px)';
  rep.style.opacity = pente(.08, .3, z); // s'efface en passant derrière
}
var fil = new Worker(ici.src);
fil.onmessage = function (e) {
  if (gl) tourner(e.data); else { toile.getContext('2d').putImageData(new ImageData(e.data[0], T, T), 0, 0); if (estTerre) pointer(LON0); }
  boite.style.opacity = .85;
};
fil.postMessage({ nom: nom, T: T, tourne: !!gl, terre: ici.dataset.terre });

function tourner(cartes) {
  var S = M[nom].S, prog = gl.createProgram(), nb = function (v) { return v.toFixed(5); };
  [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x,-a.y)*1.09;gl_Position=vec4(a,0.,1.);}'],
   [gl.FRAGMENT_SHADER, 'precision highp float;varying vec2 p;uniform sampler2D A,B,C;uniform float lon,vent;const float R=' + nb(T / 2.18) + ',c0=' + nb(Math.cos(LAT0)) + ',s0=' + nb(Math.sin(LAT0)) + ';const vec3 S=vec3(' + S.map(nb) + '),air=vec3(.353,.627,1.);' +
    'float ha(vec3 q){q=fract(q*.3183+.1);q*=17.;return fract(q.x*q.y*q.z*(q.x+q.y+q.z));}' +
    'float br(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ha(i),ha(i+vec3(1,0,0)),f.x),mix(ha(i+vec3(0,1,0)),ha(i+vec3(1,1,0)),f.x),f.y),mix(mix(ha(i+vec3(0,0,1)),ha(i+vec3(1,0,1)),f.x),mix(ha(i+vec3(0,1,1)),ha(i+vec3(1,1,1)),f.x),f.y),f.z);}' +
    'void main(){float q=dot(p,p),r=sqrt(q),a=clamp((1.-r)*R+.5,0.,1.);vec3 c=vec3(0.);' +
    'if(a>0.){float z=sqrt(max(0.,1.-q));vec3 v=vec3(p,z),K=vec3(0.,-c0,s0);float sl=clamp(dot(v,K),-1.,1.),la=asin(sl),lo=lon+atan(p.x,z*c0+p.y*s0);' +
    'vec2 t=vec2(lo/6.2831853+.5,.5-la/3.1415927);float sol=smoothstep(.35,.65,texture2D(C,t).r);vec4 b=texture2D(B,t);' +
    'vec3 g=vec3(cos(la)*cos(lo),cos(la)*sin(lo),sl);float d=br(g*70.)*.6+br(g*150.)*.4-.5;' + // grain fin du terrain
    'vec3 mer=b.g<.5?mix(vec3(.031,.118,.329),vec3(.055,.204,.478),clamp((b.g-.3)*5.,0.,1.)):mix(vec3(.055,.204,.478),vec3(.094,.306,.588),clamp((b.g-.5)*5.,0.,1.));' +
    'c=mix(mer,texture2D(A,t).rgb*(1.+d*.28),sol);' +
    'float ec=length(vec2((mod(lo*57.2958+176.12,360.)-180.)*.72,la*57.2958-43.6));float nu=texture2D(B,t+vec2(vent,0.)).r*(.12+.88*smoothstep(5.,15.,ec));' + // moins de nuages sur la France
    'vec3 E=normalize(cross(v,K)+1e-5),N=normalize(K-v*sl+1e-5),n=normalize(v-(E*(b.b-.5)+N*(b.a-.5))*1.4*sol*(1.-nu));' +
    'float L0=dot(v,S),e=smoothstep(-.05,.95,dot(n,S))*smoothstep(-.12,.12,L0)*1.15;c=mix(c,vec3(.965),nu)*e;' +
    'c+=vec3(1.,.94,.84)*pow(max(0.,2.*L0*z-S.z),26.)*.5*(1.-nu)*(1.-sol);' +
    'c=mix(c,air,pow(1.-z,3.)*smoothstep(-.15,.6,L0)*.75)+vec3(.012,.016,.035);}' +
    'float h=exp(-max(0.,r-1.)*38.)*smoothstep(-.25,.8,dot(p,S.xy)/max(r,.001))*.6*(1.-smoothstep(1.05,1.09,r))*(1.-a);gl_FragColor=vec4(min(c,1.)*a+air*h,a+h);}']
  ].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(prog, o); });
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  cartes.forEach(function (c, i) {
    var f = i === 2 ? gl.LUMINANCE : gl.RGBA, l = i === 2 ? 2048 : 1024;
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, f, l, l / 2, 0, f, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(prog, 'ABC'[i]), i);
  });
  var uLon = gl.getUniformLocation(prog, 'lon'), uVent = gl.getUniformLocation(prog, 'vent'), lon = .94, temps = 0, avant = 0;
  function peindre() { gl.uniform1f(uLon, lon); gl.uniform1f(uVent, temps * .0002 % 1); gl.drawArrays(gl.TRIANGLES, 0, 3); pointer(lon); }
  peindre();
  if (!window.sofStill) (function image(ms) {
    if (ms && ms - avant > 30) { // 30 images par seconde suffisent
      var dt = Math.min(.1, (ms - avant) / 1000); avant = ms; temps += dt;
      lon -= dt * .063 * (1.45 - Math.cos(3.88 / 57.2958 - lon + .5)); // un tour en 95 s environ, plus lent quand la France est visible
      peindre();
    }
    sofNext(toile, image);
  })();
}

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
