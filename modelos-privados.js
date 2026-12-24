/* Modelos 3D que não podem ficar abertos no site (licença). Ficam criptografados no Firestore, só para quem entrou na conta:
   modelos/info = {chave, versoes:{moto, sport, truck}} e modelos/<tipo> = {v, iv, dados}.
   No aparelho, a cópia continua criptografada e a chave é guardada sem poder ser exportada. Sair da conta apaga tudo. */
const MODELOS = (() => {
  const TIPOS = ['moto', 'sport', 'truck'], LIMITE = 1000000;   /* um documento do Firestore vai até 1 MiB */
  const tipoDoArquivo = n => /moto/i.test(n) ? 'moto' : /carreta/i.test(n) ? 'truck' : /carro|gtr/i.test(n) ? 'sport' : null;
  const txt = k => new TextEncoder().encode('modelo:' + k);
  const b64 = u => btoa(String.fromCharCode(...u)), deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const importar = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  let banco = null, vez = 0;   /* vez: muda ao sair da conta, para um download em andamento não gravar depois */
  const abrirBanco = () => banco || (banco = new Promise((ok, no) => {
    const r = indexedDB.open('modelos-3d', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(r.result); r.onerror = () => { banco = null; no(r.error); };
  }));
  const usar = async (modo, fn) => { const d = await abrirBanco(); return new Promise((ok, no) => { const t = d.transaction('m', modo), q = fn(t.objectStore('m')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
  const ler = id => usar('readonly', s => s.get(id)), gravar = (id, v) => usar('readwrite', s => s.put(v, id));

  /* devolve o GLB aberto (ArrayBuffer) ou null, quando este aparelho não tem o modelo */
  async function abrir(k){
    if(!TIPOS.includes(k)) return null;
    try{
      const [chave, m] = await Promise.all([ler('chave'), ler(k)]); if(!chave || !m) return null;
      return await crypto.subtle.decrypt({name:'AES-GCM', iv:m.iv, additionalData:txt(k)}, chave, m.dados);
    }catch(e){ return null; }
  }
  /* baixa só o que mudou; chama mudou(tipo) para cada modelo novo */
  async function atualizar(db, mudou){
    const n = vez, info = (await db.collection('modelos').doc('info').get()).data(); if(!info || !info.chave || n !== vez) return;
    await gravar('chave', await importar(deB64(info.chave)));
    for(const k of TIPOS){
      const v = (info.versoes || {})[k], m = await ler(k); if(!v || (m && m.v === v)) continue;
      const d = (await db.collection('modelos').doc(k).get()).data(); if(n !== vez) break;
      if(!d) continue;
      await gravar(k, {v:d.v, iv:d.iv.toUint8Array(), dados:d.dados.toUint8Array()}); mudou(k);
    }
    if(n !== vez) await limpar();
  }
  /* devolve true se havia algo para apagar */
  async function limpar(){ vez++; const n = await usar('readonly', s => s.count()); if(n) await usar('readwrite', s => s.clear()); return n > 0; }
  /* só o administrador (as regras do Firestore garantem): criptografa os .glb escolhidos e envia */
  async function enviar(db, arquivos){
    const Blob_ = firebase.firestore.Blob, itens = [];
    for(const f of arquivos){
      const k = tipoDoArquivo(f.name), u = new Uint8Array(await f.arrayBuffer());
      if(!k) throw new Error('Não reconheci o arquivo ' + f.name + '. O nome precisa ter moto, carro ou carreta.');
      if(String.fromCharCode(...u.slice(0, 4)) !== 'glTF') throw new Error(f.name + ' não é um modelo .glb.');
      if(u.length > LIMITE) throw new Error(f.name + ' é grande demais. Use a versão meshopt.');
      if(itens.some(i => i.k === k)) throw new Error('Há dois arquivos para o mesmo veículo.');
      itens.push({k, u});
    }
    const ref = db.collection('modelos').doc('info'), info = (await ref.get({source:'server'})).data();
    const raw = info && info.chave ? deB64(info.chave) : crypto.getRandomValues(new Uint8Array(32)), chave = await importar(raw);
    const lote = db.batch(), v = Date.now(), versoes = {};
    for(const {k, u} of itens){
      const iv = crypto.getRandomValues(new Uint8Array(12)), dados = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv, additionalData:txt(k)}, chave, u));
      lote.set(db.collection('modelos').doc(k), {v, iv:Blob_.fromUint8Array(iv), dados:Blob_.fromUint8Array(dados)}); versoes[k] = v;
    }
    lote.set(ref, {chave:b64(raw), versoes}, {merge:true});
    await lote.commit(); return itens.map(i => i.k);
  }
  return {abrir, atualizar, limpar, enviar};
})();
