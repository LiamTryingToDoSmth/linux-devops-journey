# Networking Internals — Bytes, Latency and Failure

Deep Theory Note · Deepens Weeks 8, 9, 10, 17, 22, 37 · Teachers: Harry Yan, Thet Khine

Week 8 မှာ DNS၊ Week 9 မှာ HTTP/HTTPS၊ Week 10 မှာ reverse proxy၊ Week 17 မှာ load balancing၊ Week 22 မှာ TLS၊ Week 37 မှာ service mesh တို့ကို သင်ခဲ့တယ်။ ဒီ note က အဲဒါတွေကို တစ်ခုချင်း မဟုတ်ဘဲ **byte အဆင့်၊ millisecond အဆင့်** အထိ ဆင်းကြည့်ပြီး တစ်ခုလုံးကို ချိတ်ဆက်ပြတဲ့ note ပါ။

William အတွက် ဒါက သီအိုရီသက်သက် မဟုတ်ဘူး။ VPN service ဆိုတာ networking ကိုယ်တိုင်ပဲ — user ရဲ့ packet တွေက ဘယ်လမ်းက သွားလဲ၊ ဘယ်မှာ စောင့်ရလဲ၊ ဘယ်မှာ ပျက်နိုင်လဲ ဆိုတာက product ရဲ့ အရည်အသွေးပဲ။ Latency ကို နံပါတ်နဲ့ မပြောတတ်ရင် "လိုင်းနှေးတယ်" ဆိုတဲ့ complaint ကို ဖြေရှင်းလို့ မရဘူး။

> အဓိက အတွေးအခေါ် — network ဆိုတာ မှော်အတတ် မဟုတ်ဘူး။ Byte တွေ အစဉ်လိုက် စီးသွားတာ၊ အချိန်ကြာတာ၊ တခါတရံ ပျောက်သွားတာ — ဒီသုံးခုပဲ ရှိတယ်။

---

## HTTP at the Byte Level

HTTP ဆိုတာ အံ့သြစရာကောင်းအောင် ရိုးရှင်းတယ် — TCP connection တစ်ခုပေါ်မှာ **စာသား (text) byte တွေ** ပို့တာပဲ။ Browser က `https://example.com/` ကို ဖွင့်ရင် (HTTPS ဆိုရင် TLS အလွှာ အရင်ဖြတ်ပြီးမှ) ဒီလို byte တွေ စီးသွားတယ်။

```http
GET / HTTP/1.1
Host: example.com
User-Agent: Mozilla/5.0 ...
Accept: text/html

```

ပထမကြောင်းက **request line** — method (GET), path (/), version (HTTP/1.1)။ နောက်က ကြောင်းတွေက **headers** — `နာမည်: တန်ဖိုး` ပုံစံ။ Blank line တစ်ကြောင်းက header ပြီးပြီလို့ ပြောတာ။ POST ဆိုရင် blank line နောက်မှာ **body** လာတယ်။

Server က ပြန်ဖြေတာလည်း ဒီပုံစံပဲ။

```http
HTTP/1.1 200 OK
Content-Type: text/html
Content-Length: 1256

<html>...</html>
```

ပထမကြောင်းက **status line** — version, status code (200), reason (OK)။ `Content-Length` က body ဘယ်နှစ်� byte ရှိလဲ ပြောပြတယ် — ဒါက အရေးကြီးတယ်၊ ဘာလို့လဲဆိုတော့ TCP က byte စီးကြောင်း (stream) ပဲ ပေးတာ၊ "message တစ်ခု ဒီမှာ ပြီးပြီ" ဆိုတာ TCP က မပြောဘူး။ HTTP ကိုယ်တိုင်က length ဒါမှမဟုတ် chunked encoding နဲ့ နယ်နိမိတ် သတ်မှတ်ရတယ်။ ဒါကို **framing** လို့ ခေါ်တယ်။

ဒီနေရာမှာ အရေးကြီးတဲ့ အချက်နှစ်ခု ရှိတယ်။

- **TCP က stream, message မဟုတ်ဘူး။** ပို့လိုက်တဲ့ byte တွေက အစဉ်အတိုင်း ရောက်မယ်လို့ TCP က အာမခံတယ်၊ ဒါပေမယ့် တစ်ခါပို့ရင် တစ်ခါတည်း အကုန်ရောက်မယ်လို့ အာမမခံဘူး။ 1000 byte ပို့ရင် 400 + 600 နှစ်ခါ ခွဲရောက်နိုင်တယ်၊ ဒါမှမဟုတ် နောက် message နဲ့ ပေါင်းရောက်နိုင်တယ်။ ဒါကြောင့် protocol တိုင်းမှာ framing လိုတယ်။
- **HTTP က stateless။** Request တစ်ခုချင်းစီက သီးခြား၊ server က အရင် request ကို မမှတ်မိဘူး။ Login အခြေအနေကို မှတ်မိအောင် cookie/token ကို request တိုင်းမှာ ပြန်ပို့ရတာ ဒါကြောင့်ပဲ။

ကိုယ်တိုင် စမ်းကြည့်လို့ရတယ် — lab server မှာ `nc -l 8080` နဲ့ နားထောင်ပြီး browser ကနေ `http://203.0.113.10:8080/` (ဥပမာ IP) ကို ဖွင့်ကြည့်ရင် request byte တွေကို မျက်စိနဲ့ မြင်ရမယ်။ Web server ဆိုတာ ဒီ byte တွေကို ဖတ်ပြီး parse လုပ်တဲ့ program တစ်ခုပဲ — Harry Yan က Go နဲ့ web server ကိုယ်တိုင် ရေးပြတဲ့ article မှာ ဒါကို socket အဆင့်ကနေ ပြထားတယ်။

---

## HTTPS, TLS and the Man in the Middle

Plain HTTP ရဲ့ ပြဿနာက လမ်းမှာရှိတဲ့ ဘယ်သူမဆို byte တွေကို **ဖတ်လို့ရတယ်၊ ပြင်လို့ရတယ်**။ Coffee shop Wi-Fi၊ ISP၊ လမ်းက router တစ်ခုခု — ကြားကနေ ဝင်ကြည့်တဲ့သူကို **MITM (Man-In-The-Middle)** လို့ ခေါ်တယ်။ Password, cookie တွေ plain text နဲ့ စီးသွားရင် ကြားလူက အကုန် မြင်ရတယ်။

HTTPS = HTTP + **TLS (Transport Layer Security)**။ TLS က အလုပ်သုံးခု လုပ်ပေးတယ်။

1. **Confidentiality (လျှို့ဝှက်မှု)** — data ကို encrypt လုပ်ထားလို့ ကြားလူက ဖတ်လို့ မရဘူး။
2. **Integrity (မပျက်စီးမှု)** — လမ်းမှာ ပြင်လိုက်ရင် သိသာအောင် စစ်ဆေးမှုပါတယ်။
3. **Authenticity (အစစ်အမှန်)** — ကိုယ်ချိတ်နေတာ တကယ် example.com ဟုတ်ရဲ့လား ဆိုတာ **certificate** နဲ့ သက်သေပြတယ်။

TLS handshake အကြမ်းဖျင်းက ဒီလိုပါ။

```text
Client → Server : "ငါ ဒီ cipher တွေ ထောက်ပံ့တယ်" (ClientHello)
Server → Client : certificate (public key + CA လက်မှတ်) ပို့
Client          : certificate ကို စစ် — CA ကို ယုံလား၊ domain တူလား၊ သက်တမ်းကုန်ပြီလား
Client ↔ Server : key exchange — နှစ်ဖက်လုံးပဲ သိတဲ့ session key တစ်ခု ညှိနှိုင်းဖန်တီး
နောက်ပိုင်း       : data အားလုံးကို session key နဲ့ encrypt လုပ်ပြီး ပို့
```

သော့ချက် အတွေးအခေါ်က **asymmetric နဲ့ symmetric encryption ပေါင်းသုံးတာ** ပဲ။ Certificate ထဲက public key နဲ့ စစ်ဆေးတာ၊ key exchange လုပ်တာက asymmetric (ဈေးကြီးပေမယ့် handshake မှာပဲ သုံးတယ်)။ တကယ့် data စီးကြောင်းကတော့ session key နဲ့ symmetric encryption (မြန်တယ်)။

Certificate စစ်ဆေးမှုက ဘာလို့ အရေးကြီးလဲဆိုတော့ encryption ချည်းပဲဆိုရင် ကြားလူက ကိုယ့်သော့နဲ့ encrypt လုပ်ပြီး "ငါ example.com ပဲ" လို့ လိမ်လို့ရတယ်။ CA (Certificate Authority) က လက်မှတ်ထိုးထားတဲ့ certificate ကမှ "ဒီ public key က တကယ် example.com ပိုင်တာ" လို့ သက်သေပြနိုင်တယ်။ Browser က "Your connection is not private" လို့ သတိပေးတာက ဒီစစ်ဆေးမှု မအောင်လို့ပဲ — အဲဒီ warning ကို ကျော်သွားရင် MITM ကို ကိုယ်တိုင် ခွင့်ပြုလိုက်တာပဲ ဖြစ်တယ်။

VPN နဲ့ ဆက်စပ်ပုံ — VPN tunnel က user ရဲ့ traffic ကို encrypt လုပ်ပြီး VPN server အထိ ကာကွယ်ပေးတယ်။ ဒါပေမယ့် VPN server ကနေ destination website အထိ အပိုင်းမှာတော့ HTTPS ကပဲ ကာကွယ်ပေးနိုင်တယ်။ နှစ်လွှာလုံး လိုတယ်၊ တစ်ခုက နောက်တစ်ခုကို အစားမထိုးဘူး။

---

## The Latency Budget: Counting Milliseconds

"လိုင်းနှေးတယ်" ဆိုတာကို ဖြေရှင်းဖို့ latency ကို အပိုင်းလိုက် ခွဲပြီး နံပါတ်တပ်ရမယ်။ Yangon က user တစ်ယောက် Singapore server ကို ချိတ်တယ်ဆိုပါစို့။

| အပိုင်း | ခန့်မှန်း အချိန် | မှတ်ချက် |
|---|---|---|
| အလင်းအမြန်နှုန်း (fibre ထဲမှာ) | ~30–50 ms RTT | Yangon–Singapore ~2,000 km၊ အလင်းကတောင် အချိန်ယူတယ် |
| DNS lookup | 0–50 ms | Cache ရှိရင် 0၊ မရှိရင် query တစ်ခါ |
| TCP handshake | 1 RTT | SYN → SYN-ACK → ACK |
| TLS handshake | 1–2 RTT | TLS 1.3 ဆိုရင် 1 RTT |
| Server processing | 1–100 ms | Code + database |
| Data transfer | size ÷ bandwidth | 1 MB ကို 20 Mbps နဲ့ဆို ~400 ms |

**RTT (Round Trip Time)** က အခြေခံယူနစ်ပဲ — packet တစ်ခု သွားပြန် ကြာချိန်။ Handshake တိုင်းက RTT တွေ စားတယ်။ RTT 60ms ရှိတဲ့ connection မှာ TCP (1 RTT) + TLS (1 RTT) + HTTP request/response (1 RTT) = data မရောက်ခင် 180ms ကုန်ပြီ။ ဒါကြောင့် **connection reuse (keep-alive)** က အရေးကြီးတာ — ဖွင့်ပြီးသား connection ကို ပြန်သုံးရင် handshake ကုန်ကျစရိတ် မရှိတော့ဘူး။ Connection pooling ရဲ့ အကြောင်းရင်းလည်း ဒါပဲ။

Bandwidth နဲ့ latency ကို ရောထွေးတတ်ကြတယ်။ Bandwidth က ပိုက်အကျယ် (တစ်စက္ကန့်ကို ဘယ်လောက် စီးနိုင်လဲ)၊ latency က ပိုက်အရှည် (ပထမ byte ရောက်ဖို့ ဘယ်လောက်ကြာလဲ)။ 20 Mbps fiber ရှိပေမယ့် server က ကမ္ဘာတစ်ဖက်မှာ ရှိရင် latency က မြင့်နေဦးမှာပဲ — ပိုက်ကျယ်ပေမယ့် ရှည်နေတာ။

ဒီနေရာမှာ **CDN** ရဲ့ တန်ဖိုး ပေါ်လာတယ် — content ကို user နဲ့ နီးတဲ့နေရာမှာ cache လုပ်ထားရင် RTT က 60ms ကနေ 10ms အောက် ကျသွားနိုင်တယ်။ VPN အတွက်လည်း အတူတူပဲ — server က user နဲ့ နီးလေ၊ RTT နည်းလေ၊ ခံစားရတဲ့ အမြန်နှုန်း ကောင်းလေပဲ။ ဒါပေမယ့် နီးတဲ့ server က destination website နဲ့ ဝေးနေရင်လည်း စုစုပေါင်း လမ်းကြောင်းက ရှည်သွားနိုင်တယ် — **စုစုပေါင်း လမ်းကြောင်း** ကို ကြည့်ရတယ်၊ အပိုင်းတစ်ခုတည်းကို မကြည့်ရဘူး။

Serialization (JSON parse လုပ်တာ)၊ proxy hop တစ်ခုချင်းစီ၊ cold start တွေ — ဒါတွေအားလုံးက latency budget ထဲက အပိုင်းလေးတွေ ဖြစ်တယ်။ Harry Yan ရဲ့ performance article က ဒီအပိုင်းတွေကို တစ်ခုချင်း နံပါတ်တပ်ပြီး ပြထားတယ်။ စည်းကမ်းက — **မတိုင်းဘဲ မပြင်နဲ့၊ budget ထဲက အကြီးဆုံး အပိုင်းကို အရင် ပြင်**။

---

## TCP Behaviour: Reliable but Not Free

TCP က "byte တွေ အစဉ်အတိုင်း၊ မပျောက်ဘဲ ရောက်မယ်" လို့ အာမခံတယ်။ ဒီအာမခံချက်ရဲ့ နောက်ကွယ်မှာ mechanism တွေ ရှိတယ်။

- **Sequence number + ACK** — byte တိုင်းမှာ နံပါတ်ပါတယ်။ လက်ခံသူက "ဒီနံပါတ်အထိ ရပြီ" လို့ ACK ပြန်ပို့တယ်။
- **Retransmission** — ACK မလာရင် ပို့သူက ပြန်ပို့တယ်။ Packet ပျောက်တိုင်း စောင့်ဆိုင်းချိန် ထပ်တိုးတယ်။
- **Congestion control** — network ပိတ်နေတယ်လို့ ထင်ရင် (packet ပျောက်ရင်) ပို့တဲ့ အရှိန်ကို လျှော့ချတယ်၊ ပြီးမှ ဖြည်းဖြည်းချင်း ပြန်တင်တယ်။ ဒါကို **slow start** လို့ ခေါ်တယ် — connection အသစ်က အရှိန်အပြည့်နဲ့ မစဘဲ ဖြည်းဖြည်း တင်သွားတာ။
- **Head-of-line blocking** — packet တစ်ခု ပျောက်ရင် နောက်က ရောက်ပြီးသား packet တွေကိုပါ အစဉ်မှန်အောင် စောင့်ရတယ်။ တစ်ခုပျောက်တာနဲ့ အားလုံး ရပ်သွားတတ်တယ်။

ဒါကြောင့် packet loss 1% လောက်ရှိတဲ့ လိုင်းမှာ TCP က အများကြီး နှေးသွားတတ်တယ် — retransmission စောင့်ရတာရော၊ congestion control က အရှိန်လျှော့တာရော ပေါင်းသွားလို့ပဲ။ VPN tunnel အထဲမှာ TCP ကို ထပ်ထည့်ရင် (TCP-over-TCP) ပြဿနာ ပိုဆိုးတတ်တယ် — အပြင် TCP ကလည်း ပြန်ပို့၊ အထဲ TCP ကလည်း ပြန်ပို့နဲ့ နှစ်ထပ် စောင့်ရတယ်။ ဒါကြောင့် modern VPN protocol အများစုက UDP အပေါ်မှာ တည်ဆောက်ထားတာ — reliability ကို အထဲက protocol ကိုယ်တိုင် စီမံတာ ပိုကောင်းလို့ပဲ။

UDP က အာမခံချက် ဘာမှ မပေးဘူး — packet ပို့တယ်၊ ရောက်ချင်ရောက်၊ မရောက်ချင်နေ၊ အစဉ်လည်း မမှန်နိုင်ဘူး။ ဒါပေမယ့် ပေါ့တယ်၊ မြန်တယ်။ Voice/video call၊ game၊ DNS query တို့လို "နောက်ကျမှ ရောက်တာထက် ပျောက်သွားတာ ပိုကောင်းတဲ့" အလုပ်တွေမှာ UDP က မှန်တဲ့ ရွေးချယ်မှုပဲ။

> စည်းကမ်း — reliability လိုရင် TCP၊ အချိန်က အရေးကြီးပြီး ပျောက်တာ လက်ခံနိုင်ရင် UDP။ ဒါပေမယ့် UDP သုံးရင် ပျောက်တဲ့ packet ကို ကိုယ်တိုင် ဘယ်လိုလုပ်မလဲ ဆိုတာ စဉ်းစားရမယ်။

---

## Load Balancing: L4 vs L7 and the HTTP/2 Problem

Server တစ်ခုတည်းက load မနိုင်တော့ရင် server အများကြီးဆီ ခွဲပေးတဲ့ **load balancer (LB)** လိုလာတယ်။ LB က အလွှာနှစ်မျိုးမှာ အလုပ်လုပ်နိုင်တယ်။

**L4 (Layer 4 / transport layer)** — IP နဲ့ port ကိုပဲ ကြည့်ပြီး TCP connection တစ်ခုလုံးကို backend တစ်ခုဆီ လွှဲပေးတယ်။ မြန်တယ်၊ ရိုးရှင်းတယ်။ ဒါပေမယ့် HTTP အထဲက path ကို မမြင်ရဘူး — `/api` ကို server A၊ `/images` ကို server B ဆိုပြီး ခွဲလို့ မရဘူး။

**L7 (Layer 7 / application layer)** — HTTP request ကို ဖတ်ပြီး path, header, cookie ကို ကြည့်ပြီး ဆုံးဖြတ်တယ်။ စွမ်းအားများတယ်၊ ဒါပေမယ့် request တိုင်းကို parse လုပ်ရလို့ ပိုလေးတယ်။

ဒီနေရာမှာ HTTP/2 က ပြဿနာတစ်ခု ဖန်တီးတယ်။ HTTP/1.1 ခေတ်မှာ browser က connection အများကြီး ဖွင့်ပြီး request တွေ ခွဲပို့တယ် — L4 LB က connection တွေကို backend တွေဆီ ညီညီ ခွဲပေးနိုင်တယ်။ HTTP/2 မှာတော့ connection **တစ်ခုတည်း** ပေါ်မှာ request အများကြီးကို multiplex လုပ်ပြီး ပို့တယ်။ L4 LB အမြင်မှာ connection တစ်ခုပဲ မြင်ရလို့ backend တစ်ခုတည်းဆီ အကုန်ရောက်သွားပြီး ကျန်တဲ့ backend တွေ အားနေတယ် — load မညီတော့ဘူး။

အဖြေတွေက — L7 LB သုံးတာ၊ ဒါမှမဟုတ် **client-side load balancing** (client ကိုယ်တိုင်က backend စာရင်းကို သိပြီး request တစ်ခုချင်း ခွဲပို့တာ)။ Kubernetes မှာ kube-proxy ရဲ့ DNAT ပုံစံက L4 ဆန်လို့ ဒီပြဿနာ ရှိပြီး headless service + client-side LB က အဖြေဖြစ်လာတာ ဒါကြောင့်ပဲ။

နောက်ထပ် အသေးစိတ် နှစ်ခု —

- **Warm-up** — backend အသစ်တစ်ခု စစချင်းမှာ cache အေးနေလို့ ဖြည်းဖြည်းချင်း load တင်ပေးရတယ်။ ချက်ချင်း load အပြည့် ပေးရင် ကျသွားနိုင်တယ်။
- **Graceful shutdown** — backend ကို ရပ်တော့မယ်ဆိုရင် connection အသစ် မပေးတော့ဘဲ လက်ရှိ request တွေ ပြီးအောင် စောင့်ပြီးမှ ရပ်ရတယ်။ ချက်ချင်း သတ်ပစ်ရင် user request တွေ ပျက်သွားမယ်။

---

## Failure: Circuit Breakers, Retries and mTLS

Network မှာ failure က ပုံမှန်ပဲ — server ကျတယ်၊ လိုင်းပြတ်တယ်၊ နှေးသွားတယ်။ မေးခွန်းက "ပျက်မလား" မဟုတ်ဘူး၊ "ပျက်ရင် ဘယ်လို ဖြစ်သွားမလဲ" ပဲ။

**Retry ရဲ့ အန္တရာယ်** — backend နှေးနေလို့ request fail ဖြစ်တယ်။ Client က ချက်ချင်း retry လုပ်တယ်။ Client အများကြီးက တစ်ပြိုင်တည်း retry လုပ်ရင် backend ပေါ် load က နှစ်ဆ၊ သုံးဆ တက်သွားပြီး ပိုဆိုးသွားတယ် — **retry storm**။ ဖြေရှင်းပုံက retry ကို အကန့်အသတ်ထားတာ (အကြိမ်ရေ ကန့်သတ်)၊ စောင့်ပြီးမှ retry လုပ်တာ (**exponential backoff** — 100ms, 200ms, 400ms စသဖြင့်)၊ အချိန်ကို ကျပန်းနည်းနည်း ရောတာ (**jitter** — အားလုံး တစ်ပြိုင်တည်း ပြန်မလာအောင်)။

**Circuit breaker** — လျှပ်စစ် breaker လိုပဲ။ Backend ကို ခေါ်တိုင်း fail ဖြစ်နေရင် breaker က "ဖွင့်" သွားပြီး ခဏတာ ခေါ်တာကို ရပ်ထားတယ် — fail ဖြစ်မယ့် request တွေကို စောင့်မနေဘဲ ချက်ချင်း error ပြန်ပေးတယ်။ အချိန်တစ်ခုကြာရင် စမ်းခေါ်ကြည့်ပြီး ကောင်းသွားရင် ပြန်ပိတ်တယ်။ ဒါက ကျသွားတဲ့ backend ကို ပြန်ထဖို့ အသက်ရှူချိန် ပေးတာရော၊ client တွေကို မစောင့်ရအောင် လုပ်တာရော နှစ်မျိုးလုံး အကျိုးရှိတယ်။

**Timeout** — အရေးအကြီးဆုံး ကာကွယ်မှုပဲ ဖြစ်ပြီး အမေ့အများဆုံးလည်း ဖြစ်တယ်။ Timeout မထားရင် နှေးနေတဲ့ backend တစ်ခုက client ရဲ့ thread/connection တွေကို အကုန် ပိတ်ထားပြီး system တစ်ခုလုံး ရပ်သွားနိုင်တယ် (**cascading failure**)။

**mTLS (mutual TLS)** — ပုံမှန် TLS မှာ server ကပဲ certificate ပြတယ်။ mTLS မှာတော့ client ကလည်း certificate ပြရတယ် — နှစ်ဖက်လုံး အပြန်အလှန် သက်သေပြတယ်။ Service အချင်းချင်း ဆက်သွယ်တဲ့ microservices တွေမှာ "cloud network အထဲမှာမို့ လုံခြုံတယ်" လို့ မယူဆဘဲ service တိုင်းက အချင်းချင်း စစ်ဆေးတဲ့ **zero trust** အတွေးအခေါ်ရဲ့ အခြေခံပဲ။

**Service mesh** က ဒါတွေအားလုံး (mTLS, circuit breaker, retry, load balancing, observability) ကို application code ထဲ မရေးဘဲ **sidecar proxy** တစ်ခုက ကိုင်တွယ်ပေးတဲ့ ပုံစံပဲ။ အကျိုးက code သန့်တယ်၊ policy ကို တစ်နေရာတည်းက စီမံနိုင်တယ်။ ဒါပေမယ့် **mesh tax** ရှိတယ် — request တိုင်းက proxy နှစ်ခု (ပို့သူ sidecar + လက်ခံသူ sidecar) ဖြတ်ရလို့ latency millisecond အနည်းငယ် ထပ်တိုးတယ်၊ CPU/memory လည်း ထပ်ကုန်တယ်။ ဒါကြောင့် eBPF နဲ့ kernel အဆင့်မှာ လုပ်တဲ့ ပုံစံတွေ ပေါ်လာတယ် — ဒါပေမယ့် L7 (HTTP) အဆင့် ဆုံးဖြတ်ချက်နဲ့ TLS ကိုင်တွယ်မှုကတော့ kernel ထဲ ရွှေ့လို့ မရသေးဘူး။

> စည်းကမ်း — mesh က အခမဲ့ မဟုတ်ဘူး။ Service နည်းနည်းပဲ ရှိရင် tax က အကျိုးထက် ကြီးနိုင်တယ်။ Scale နဲ့ ကိုက်တဲ့ အဖြေကို ရွေးပါ။

---

## How the Teacher Thinks

**Harry Yan** ရဲ့ networking အတွေးအခေါ်က သုံးချက်မှာ စုလို့ရတယ်။ ပထမ — **နံပါတ်နဲ့ ပြော**။ Latency ဆိုရင် millisecond ဘယ်လောက်၊ mesh tax ဆိုရင် CPU ဘယ်လောက်၊ payload ဆိုရင် တစ်ရက်ကို TB ဘယ်လောက် ဆိုပြီး ဈေးနှုန်း တပ်ပြတယ်။ ဒုတိယ — **failure ကို ပုံမှန်လို့ ယူဆ**။ Circuit breaker, bounded retry, canary rollout ဆိုတာတွေက "ပျက်မှာ သေချာတယ်၊ ပျက်ပုံကို ကိုယ်က ပုံသွင်းထား" ဆိုတဲ့ အတွေးပဲ။ တတိယ — **concept ကို နားလည်ရင် tool က configuration ပဲ**။ Mesh concept တွေ သိရင် Istio/Linkerd က setting ချရတာပဲ ရှိတယ်၊ tool နာမည်တွေ ကျက်စရာ မလိုဘူး။

**Thet Khine** ကတော့ HTTP/HTTPS ကို protocol အဆင့်ကနေ ရှင်းပြတယ် — request line, headers, body, status line ဆိုတဲ့ byte ပုံစံကနေ စပြီး MITM အန္တရာယ်နဲ့ encryption လိုအပ်ချက်အထိ။ သူ့ပုံစံက အမြဲတမ်း "သုံးတတ်ရုံ မဟုတ်ဘူး၊ အောက်မှာ ဘာဖြစ်နေလဲ" ပဲ။

နှစ်ယောက်လုံးဆီက ယူရမှာက — networking ပြဿနာတစ်ခုကို တွေ့ရင် အလွှာလိုက် ခွဲပြီး ကြည့်တဲ့ အလေ့အကျင့်ပဲ။ Byte လား၊ TCP လား၊ TLS လား၊ HTTP လား၊ application လား — အလွှာမှန်ကို ရှာနိုင်ရင် ပြဿနာတစ်ဝက် ပြေလည်ပြီ။

---

## Real-Life Case

VPN user တစ်ယောက်က "ညနေပိုင်းဆို လိုင်းအရမ်းနှေးတယ်" လို့ ပြောလာတယ် ဆိုပါစို့။ အလွှာလိုက် စဉ်းစားရအောင်။

1. **Latency တိုင်းပါ** — user ကနေ VPN server အထိ ping RTT က ပုံမှန် 60ms လား၊ ညနေမှာ 200ms ဖြစ်သွားလား။ RTT တက်သွားရင် လမ်းကြောင်း ပိတ်နေတာ (congestion) ဒါမှမဟုတ် routing ပြောင်းသွားတာ ဖြစ်နိုင်တယ်။
2. **Packet loss စစ်ပါ** — loss 2-3% ရှိရင် TCP-based traffic က retransmission ကြောင့် အများကြီး နှေးမယ်။ UDP-based protocol သုံးနေရင် loss ရဲ့ သက်ရောက်မှုက မတူဘူး။
3. **Server load စစ်ပါ** — CPU ပြည့်နေလား၊ bandwidth ပြည့်နေလား။ User အများဆုံး အချိန်မှာ server တစ်ခုတည်းက မနိုင်တာ ဖြစ်နိုင်တယ်။
4. **Destination ဘက်ကို စစ်ပါ** — VPN server ကနေ destination website အထိ လမ်းကြောင်းက ကောင်းရဲ့လား။ ပြဿနာက VPN မှာ မဟုတ်ဘဲ နောက်အပိုင်းမှာ ဖြစ်နေနိုင်တယ်။

ဒီလို ခွဲခြားမစစ်ဘဲ "server အသစ် ဝယ်လိုက်" လို့ ဆုံးဖြတ်ရင် ပိုက်ဆံကုန်ပြီး ပြဿနာ မပြေလည်တာ ဖြစ်နိုင်တယ်။ တိုင်းတာမှုက ဆုံးဖြတ်ချက်ကို ဦးဆောင်ရမယ်။

နောက်တစ်မျိုး — retry storm က VPN subscription service မှာလည်း ဖြစ်နိုင်တယ်။ Subscription server က ခဏကျသွားရင် app ထောင်ချီက တစ်ပြိုင်တည်း ပြန်ချိတ်ဖို့ ကြိုးစားပြီး server ပြန်တက်လာတဲ့အခါ load အလုံးအရင်းနဲ့ ပြန်ကျသွားနိုင်တယ်။ Backoff + jitter ထည့်ထားတဲ့ client က ဒီပြဿနာကို ကာကွယ်ပေးတယ်။

---

## Try This in Your Lab

**Lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ — production မှာ မလုပ်ရ။**

1. **HTTP byte တွေကို မျက်စိနဲ့ ကြည့်ပါ။** Lab မှာ `nc -l 8080` run ပြီး browser/curl ကနေ `curl http://203.0.113.10:8080/` (ဥပမာ IP — ကိုယ့် lab IP နဲ့ အစားထိုး) ခေါ်ကြည့်ပါ။ Request line နဲ့ headers တွေ ပေါ်လာတာ မြင်ရမယ်။ ပြီးရင် `curl -v https://example.com` နဲ့ TLS handshake အဆင့်တွေကို verbose output မှာ လိုက်ကြည့်ပါ။
2. **Latency budget ကို ကိုယ်တိုင် တိုင်းပါ။** `ping -c 10 example.com` နဲ့ RTT တိုင်းပါ။ `curl -w` format နဲ့ DNS, TCP connect, TLS, first byte အချိန်တွေကို ခွဲတိုင်းပါ — `curl -o /dev/null -s -w "dns:%{time_namelookup} connect:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer} total:%{time_total}\n" https://example.com`။ ဘယ်အပိုင်းက အကြီးဆုံးလဲ မှတ်ထားပါ။
3. **Packet loss ရဲ့ သက်ရောက်မှုကို စမ်းပါ။** Lab မှာ `tc` command နဲ့ ကိုယ့် lab interface မှာ loss အတု ထည့်ပြီး (`tc qdisc add dev eth0 root netem loss 2%` — interface နာမည် စစ်ပြီးမှ လုပ်ပါ၊ ပြီးရင် `tc qdisc del dev eth0 root` နဲ့ မဖြစ်မနေ ပြန်ဖျက်ပါ) download အမြန်နှုန်း ဘယ်လောက် ကျသွားလဲ တိုင်းကြည့်ပါ။

---

## Sources

ဒီ note က အောက်က ဆရာနှစ်ယောက်ရဲ့ article/post တွေက အတွေးအခေါ်တွေကို အခြေခံပြီး ကိုယ့်စကားနဲ့ ပြန်ရေးထားတာပါ။ မူရင်းတွေကို ကိုယ်တိုင် ဖတ်ကြည့်ဖို့ တိုက်တွန်းပါတယ်။

- Harry Yan — 11 performance considerations (latency budget): https://harryyan.uk/article3.html
- Harry Yan — Resilient networking for microservices (circuit breakers, mesh tax): https://harryyan.uk/article4.html
- Harry Yan — mTLS and service mesh: https://harryyan.uk/article5.html
- Harry Yan — Why client-side load balancing (L4 vs L7, HTTP/2 problem): https://harryyan.uk/article63.html
- Harry Yan — eBPF-powered mesh (sidecar overhead, mesh tax): https://harryyan.uk/article54.html
- Thet Khine — Facebook profile (HTTP/HTTPS protocol-level posts): https://facebook.com/thet.khine.587
