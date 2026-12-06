/* Pase Libre — conexión online sin cuentas (PeerJS / WebRTC).
   Imita la parte de la base de datos que usa el juego: doc('games/CODE').set(body) y .onSnapshot(fn).
   Quien crea la partida la "aloja"; si se va, cualquiera que tenga una copia la vuelve a alojar. */
(function(){
  if(typeof window.Peer!=='function')return;
  const ICE={config:{iceServers:[
    {urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},
    {urls:'turn:openrelay.metered.ca:80',username:'openrelayproject',credential:'openrelayproject'},
    {urls:'turn:openrelay.metered.ca:443',username:'openrelayproject',credential:'openrelayproject'},
    {urls:'turn:openrelay.metered.ca:443?transport=tcp',username:'openrelayproject',credential:'openrelayproject'}]}};
  const pid=c=>'paselibre-v1-'+c;
  const cacheKey=c=>'paselibre_online_'+c;
  const verOf=b=>b&&+b.ver||0;
  function remember(code,b){try{localStorage.setItem(cacheKey(code),JSON.stringify(b))}catch(e){}}
  function cached(code){try{return JSON.parse(localStorage.getItem(cacheKey(code)))}catch(e){return null}}
  function snap(b,fromCache){return {id:'x',exists:!!b,data:()=>b||undefined,metadata:{fromCache:!!fromCache,hasPendingWrites:false}}}

  function makeRoom(code){
    const r={code,role:null,peer:null,conns:[],conn:null,last:null,listeners:[],err:null,pending:null,tries:0,closed:false};
    r.emit=fromCache=>{const s=snap(r.last,fromCache);r.listeners.forEach(f=>{try{f(s)}catch(e){}})};
    r.accept=b=>{if(!b||verOf(b)<=verOf(r.last))return false;r.last=b;remember(code,b);return true};
    r.broadcast=(b,except)=>{r.conns.forEach(c=>{if(c!==except&&c.open){try{c.send(b)}catch(e){}}})};
    r.becomeHost=()=>{
      if(r.peer){try{r.peer.destroy()}catch(e){}}r.role='host';r.conn=null;r.conns=[];
      const p=new Peer(pid(code),ICE);r.peer=p;
      p.on('connection',c=>{
        c.on('open',()=>{r.conns.push(c);if(r.last)try{c.send(r.last)}catch(e){}});
        c.on('data',d=>{if(d&&d.hello){if(r.last)try{c.send(r.last)}catch(e){}return}if(r.accept(d)){r.broadcast(d,c);r.emit(false)}else if(r.last&&verOf(d)<verOf(r.last)){try{c.send(r.last)}catch(e){}}});
        c.on('close',()=>{r.conns=r.conns.filter(x=>x!==c)});c.on('error',()=>{});
      });
      p.on('error',e=>{if(e&&e.type==='unavailable-id'){setTimeout(()=>r.becomeClient(),1500)}});
      p.on('disconnected',()=>{if(!r.closed&&!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch(e){}},1500)});
    };
    r.becomeClient=()=>{
      if(r.peer){try{r.peer.destroy()}catch(e){}}r.role='client';r.conns=[];
      const p=new Peer(undefined,ICE);r.peer=p;
      const connect=()=>{if(r.closed||p.destroyed)return;
        const c=p.connect(pid(code),{reliable:true,serialization:'json'});r.conn=c;
        c.on('open',()=>{r.tries=0;try{c.send({hello:1})}catch(e){}if(r.pending){try{c.send(r.pending)}catch(e){}r.pending=null}});
        c.on('data',d=>{if(r.accept(d))r.emit(false)});
        c.on('close',()=>{if(r.role==='client'&&!r.closed)setTimeout(connect,1500)});c.on('error',()=>{});
      };
      p.on('open',connect);
      p.on('error',e=>{if(!e)return;
        if(e.type==='peer-unavailable'){
          const mine=r.last||cached(code);
          if(mine){r.last=r.last||mine;r.becomeHost();r.emit(false);return}
          r.tries++;if(r.tries===1){r.listeners.forEach(f=>{try{f(snap(null,false))}catch(x){}})}
          setTimeout(connect,4000);return}
        if(e.type==='network'||e.type==='server-error'||e.type==='socket-error'){setTimeout(()=>{try{p.reconnect()}catch(x){}},2000)}});
      p.on('disconnected',()=>{if(!r.closed&&!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch(e){}},1500)});
    };
    return r;
  }
  const rooms={};
  window.makePeerDB=function(){
    return {doc(path){const code=String(path).split('/')[1]||'';
      return {
        set(body){let r=rooms[code];
          if(!r){r=rooms[code]=makeRoom(code);r.accept(body);r.becomeHost();return Promise.resolve()}
          r.accept(body);
          if(r.role==='host')r.broadcast(body);
          else if(r.conn&&r.conn.open){try{r.conn.send(body)}catch(e){r.pending=body}}else r.pending=body;
          return Promise.resolve()},
        onSnapshot(next,err){let r=rooms[code];
          if(!r){r=rooms[code]=makeRoom(code);r.listeners.push(next);r.err=err;r.becomeClient()}
          else{r.listeners.push(next);r.err=err;if(r.last)setTimeout(()=>next(snap(r.last,false)),0)}
          return ()=>{r.listeners=r.listeners.filter(f=>f!==next);if(!r.listeners.length){r.closed=true;try{r.peer&&r.peer.destroy()}catch(e){}delete rooms[code]}}}
      }}}
  };
})();
