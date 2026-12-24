// Two phones talk through free public MQTT relays. All relays are used at once, so one being down does not matter.
const RELAYS=self.RELAYS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
// The small part of MQTT 3.1.1 this needs: connect, subscribe, publish (optionally kept by the relay), ping. Reconnects by itself.
function relay(url,topics,onmsg,onup){
  let ws=null,up=false,dead=false,last=0,delay=1000,timer=0;
  const bytes=s=>new TextEncoder().encode(s), str=s=>{const b=bytes(s);return [b.length>>8,b.length&255,...b]};
  const packet=(type,body)=>{const h=[type];let n=body.length;do{let d=n&127;n>>=7;if(n)d|=128;h.push(d)}while(n);return new Uint8Array([...h,...body])};
  function open(){
    clearTimeout(timer);up=false;if(dead)return;let buf=new Uint8Array(0),s;last=Date.now();
    try{s=ws=new WebSocket(url,'mqtt')}catch(e){return again()}
    s.binaryType='arraybuffer';
    s.onopen=()=>s.send(packet(0x10,[...str('MQTT'),4,2,0,60,...str('bg'+Math.random().toString(36).slice(2,14))]));
    s.onclose=()=>{if(s===ws)again()};
    s.onmessage=e=>{
      if(s!==ws)return;last=Date.now();const d=new Uint8Array(e.data),j=new Uint8Array(buf.length+d.length);j.set(buf);j.set(d,buf.length);buf=j;
      for(;;){ // a frame can hold several packets, or part of one
        let i=1,n=0,m=0,b;do{if(i>=buf.length)return;b=buf[i++];n|=(b&127)<<m;m+=7}while(b&128&&m<28);
        if(buf.length<i+n)return;const type=buf[0]>>4,body=buf.slice(i,i+n);buf=buf.slice(i+n);
        if(type===2){if(body[1])return s.close();s.send(packet(0x82,[0,1,...topics.flatMap(t=>[...str(t),0])]))}
        if(type===9){up=true;delay=1000;onup()}
        if(type===3){const l=body[0]<<8|body[1],dec=new TextDecoder();onmsg(dec.decode(body.slice(2,2+l)),dec.decode(body.slice(2+l)))}
      }};
  }
  const again=()=>{up=false;ws=null;clearTimeout(timer);if(!dead)timer=setTimeout(open,delay);delay=Math.min(delay*1.7,15000)};
  const drop=()=>{const s=ws;ws=null;up=false;try{s&&s.close()}catch(e){}};
  const beat=setInterval(()=>{if(up)ws.send(new Uint8Array([0xC0,0]));if(ws&&Date.now()-last>60000){drop();open()}},25000);
  open();
  return {send(t,p,keep){if(up)ws.send(packet(keep?0x31:0x30,[...str(t),...bytes(p)]))},
    wake(){if(!up||Date.now()-last>30000){drop();open()}}, // phones freeze sockets in the background
    stop(){dead=true;clearInterval(beat);clearTimeout(timer);drop()}};
}
