/* Sound pack: opens the encrypted file made by tools/seal.mjs, in memory only. No libraries. (Cartridge part, parts/sound-pack)
   SoundPack.open({src, key}) or SoundPack.open({data, key}) gives a promise of {name: bytes}, ready for Juice.load.
   key is the text seal.mjs wrote, or a function that returns it (or a promise of it), for a key that comes from a server. */
const SoundPack=(()=>{
  const bytes=t=>{const b=atob(t),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
  async function file(src){const r=await fetch(src);if(!r.ok)throw Error('sound pack: '+r.status);return new Uint8Array(await r.arrayBuffer())}
  async function open({src,data,key}){
    if(!globalThis.crypto?.subtle)throw Error('sound pack: needs https or localhost');
    const [box,k]=await Promise.all([src?file(src):bytes(data),typeof key==='function'?key():key]);
    const lock=await crypto.subtle.importKey('raw',bytes(k),'AES-GCM',false,['decrypt']);
    const all=await crypto.subtle.decrypt({name:'AES-GCM',iv:box.subarray(0,12)},lock,box.subarray(12));   // fails if the key is wrong or the file was changed
    const size=new DataView(all).getUint32(0),list=JSON.parse(new TextDecoder().decode(new Uint8Array(all,4,size))),out={};
    let at=4+size;for(const [name,n] of list){out[name]=new Uint8Array(all.slice(at,at+n));at+=n}
    return out}
  return{open}
})();
