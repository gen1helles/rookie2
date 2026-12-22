// Vor jeder Veröffentlichung: node dev/pruefe.js. Prüft, ob der Service Worker alle Dateien der Seite kennt und nichts von fremden Servern kommt.
const fs=require('fs'),path=require('path'),W=path.join(__dirname,'..'),lies=f=>fs.readFileSync(path.join(W,f),'utf8'),F=[];
const h=lies('index.html'),sw=lies('sw.js'),L=[...sw.match(/DATEIEN=\[(.*?)\]/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
const braucht=new Set([...h.matchAll(/<script src="([^"]+)"/g),...h.matchAll(/url\(([^)]+)\)/g),...h.matchAll(/<link[^>]+href="([^"]+)"/g)].map(m=>m[1])); JSON.parse(lies('manifest.json')).icons.forEach(i=>braucht.add(i.src));
for(const b of braucht){ if(/^https?:/.test(b)) F.push('fremder Server: '+b); else if(!L.includes(b)) F.push('fehlt in sw.js: '+b); }
for(const l of L) if(l!=='./'&&!fs.existsSync(path.join(W,l))) F.push('gibt es nicht: '+l);
const v=lies('version.js').match(/VERSION='([^']+)'/)[1]; if(!lies('ENTWICKLUNG.md').includes('Prototyp '+v+' ')) F.push('ENTWICKLUNG.md nennt Version '+v+' nicht');
console.log(F.length?F.join('\n'):'Version '+v+', '+L.length+' Dateien, alles da'); process.exit(F.length?1:0);
