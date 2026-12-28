# Module 5 — Networking and Performance in Depth

> Harry Yan Track · Module 5 of 18 · Sources: Harry Yan blog articles [3](https://harryyan.uk/article3.html), [43](https://harryyan.uk/article43.html), [22](https://harryyan.uk/article22.html) · Extension material marked where blog doesn't cover.

## Why This Module Exists

Harry Yan ရဲ့ article 3 က performance အကြောင်း ပြောတဲ့ အခါ လူအများစု မေ့ထားတဲ့ အချက်နဲ့ စတယ် — response time 50–100 ms ဆိုတာ
application တစ်ခုတည်းရဲ့ တာဝန် မဟုတ်ဘူး။ Request တစ်ခုက application ဆီ မရောက်ခင် ပင်လယ်အောက် fibre ကြိုးတွေ၊ router တွေ၊ TCP
handshake, TLS negotiation, proxy အလွှာတွေကို ဖြတ်ခဲ့ရပြီးသားပါ။ Article 43 က HTTP နဲ့ REST က မတူဘူးဆိုတာကို ရှင်းတယ် — တစ်ခုက
protocol, နောက်တစ်ခုက architectural style ပါ။ Article 22 ကတော့ Go နဲ့ web server ကို socket အဆင့်ကနေ ကိုယ်တိုင် ရေးပြပြီး
framework တွေ ဖုံးထားတဲ့ အလွှာကို ဖွင့်ပြတယ်။ William အတွက် ဒီ module က အထူး အရေးကြီးတယ်။ Safe Route VPN ဆိုတာ networking
ကိုယ်တိုင်ပဲ — user ရဲ့ packet တွေက Yangon ကနေ Singapore အထိ သွားပြီး ပြန်လာရတယ်။ Hop တစ်ခုချင်းစီ၊ protocol overhead
တစ်ခုချင်းစီက product ရဲ့ အရည်အသွေးပဲ။ Latency ကို နံပါတ်နဲ့ မပြောတတ်ရင် "လိုင်းနှေးတယ်" ဆိုတဲ့ complaint ကို ဖြေရှင်းလို့ မရဘူး။

## How Harry Sees It

- **Latency က budget တစ်ခု။** 50–100 ms ဆိုတဲ့ စုစုပေါင်း budget ကို အလွှာတိုင်းက ခွဲယူသွားတယ်။ Application က 5 ms ပဲ ကြာပေမယ့်
  လမ်းမှာ 80 ms ကုန်နေရင် user အမြင်မှာ နှေးနေတုန်းပဲ။ Optimize လုပ်မယ်ဆိုရင် budget တစ်ခုလုံးကို မြင်ရမယ်။
- **Protocol နဲ့ style ကို မရောနဲ့။** HTTP က byte တွေ ဘယ်လို စီမလဲ ဆိုတဲ့ သဘောတူညီချက်ပါ။ REST က အဲဒီ အပေါ်မှာ တည်ဆောက်တဲ့ design
  စည်းကမ်းပါ။ နှစ်ခု ရောသွားရင် API design ဆုံးဖြတ်ချက်တွေ မှားကုန်တယ်။
- **Framework အောက်ကို တစ်ခါတော့ ဆင်းကြည့်ပါ။** `http.ListenAndServe()` တစ်ကြောင်းက socket, framing, parsing, concurrency
  အားလုံးကို ဖုံးထားတယ်။ ကိုယ်တိုင် ရေးကြည့်ဖူးမှ ဘယ်နေရာမှာ ဘာပျက်နိုင်လဲ သိတယ်။ Proxy/VPN ရေးတဲ့သူအတွက် ဒါက ရွေးချယ်ခွင့်
  မဟုတ်ဘူး — မဖြစ်မနေပါ။
- **နံပါတ်နဲ့ ပြောပါ။** Protobuf က JSON ထက် 5 ဆ မြန်တယ်၊ serialization က 0.5–1 ms ကုန်တယ် ဆိုတဲ့ ပုံစံမျိုး။ "မြန်တယ်" ဆိုတဲ့
  စကားက ဆုံးဖြတ်ချက် ချဖို့ မလုံလောက်ဘူး။

## Theory in Depth

### The Latency Budget: Harry's 11 Considerations

Article 3 ရဲ့ 11 ချက်ကို budget အမြင်နဲ့ ပြန်စီရင် ဒီလို မြင်ရတယ်။

1. **Distance** — server ကို user နဲ့ နီးနီး ထားပါ။ အလင်းအလျင်က fibre ထဲမှာ တစ်စက္ကန့်ကို km 200,000 လောက်ပဲ သွားတယ်။
   Yangon–Singapore အကွာအဝေး km 1,900 လောက်ဆိုရင် သီအိုရီ အနည်းဆုံး round trip က 19 ms လောက် ရှိတယ်။ လက်တွေ့မှာ router hop
   တွေကြောင့် 40–60 ms ဖြစ်နေတတ်တယ်။ ဒါကို code နဲ့ ပြင်လို့ မရဘူး — server နေရာရွေးတာနဲ့ပဲ ပြင်လို့ရတယ်။
2. **Serialization** — JSON parse လုပ်တာက payload ကြီးရင် 0.5–1 ms ကုန်တယ်။ Protobuf လို binary format က 5 ဆ လောက် မြန်ပြီး
   payload လည်း သေးတယ်။ ဒါပေမယ့် debug လုပ်ရခက်တယ်၊ schema စီမံရတယ် — trade-off ပါ။
3. **Parallelism** — request တွေ အပြိုင် ပို့နိုင်ရင် စုစုပေါင်း အချိန် ကျသွားတယ်။ HTTP/1.1 မှာ connection အသစ်တွေ ဖွင့်ရတယ်။
   HTTP/2 က connection တစ်ခုတည်းပေါ်မှာ multiplex လုပ်နိုင်တယ်။
4. **CDN** — static asset နဲ့ cache လုပ်လို့ရတဲ့ response ကို user နဲ့ အနီးဆုံး cache ကနေ ပေးပါ။ Distance ပြဿနာကို cache နဲ့
   ဖြေရှင်းတာပါ။
5. **Proxy hops** — load balancer, gateway, sidecar, NAT တစ်ခုချင်းစီက latency ထပ်ပေါင်းတယ်။ Hop တစ်ခုက 0.5–2 ms လောက်
   ပေါင်းနိုင်တယ်။
6. **Cold start** — Lambda/WASM လို request ရောက်မှ စတဲ့ service တွေမှာ စတင်ချိန် ထပ်ပေါင်းတယ်။ 100 ms ကနေ စက္ကန့်အထိ
   ဖြစ်နိုင်တယ်။
7. **Colocation** — အတူ အလုပ်လုပ်ရတဲ့ service တွေကို region တစ်ခု၊ ဖြစ်နိုင်ရင် data center တစ်ခုတည်းမှာ ထားပါ။ Service-to-service
   call တစ်ခုက cross-region ဆိုရင် 50–150 ms ထပ်ပေါင်းတယ်။
8. **Language/runtime** — compile လုပ်ထားတဲ့ binary (Go, Rust) က interpreter ထက် မြန်တယ်။ GC pause မလိုချင်ရင် Rust လို
   ရွေးနိုင်တယ်။
9. **Data structure/algorithm** — random access လိုရင် hash map, sorted access လိုရင် tree။ မှားရွေးရင် O(n) က O(log n)
   ဖြစ်ရမယ့်နေရာမှာ ကြီးလာတာနဲ့အမျှ နှေးလာတယ်။
10. **Concurrency/async** — အလုပ် 5 ခုကို အစဉ်လိုက် လုပ်တာနဲ့ အပြိုင် လုပ်တာ ကွာတယ်။ ဒါပေမယ့် downstream က bottleneck ဆိုရင်
    အပြိုင် လုပ်လည်း မထူးဘူး။
11. **Downstream latency** — database, cache, external API ခေါ်တိုင်း အချိန် ပေါင်းတယ်။ Query တစ်ခု 2 ms ဆိုပေမယ့် request
    တစ်ခုမှာ query 20 ခု အစဉ်လိုက် ခေါ်နေရင် 40 ms ဖြစ်သွားတယ် (N+1 ပြဿနာ)။

ဒီ 11 ချက်ရဲ့ သင်ခန်းစာက — optimize မလုပ်ခင် budget ကို အရင် ခွဲခြမ်းပါ။ ဘယ်အလွှာက အများဆုံး စားနေလဲ တိုင်းပြီးမှ အဲဒီနေရာကို
ပြင်ပါ။

### HTTP Is a Protocol, REST Is a Style

Article 43 ရဲ့ အဓိက အချက်က ဒါပါ။ HTTP က application protocol — byte တွေကို ဘယ်လို စီမလဲ ဆိုတဲ့ သဘောတူညီချက်ပါ။ Request line,
headers, blank line, body ဆိုတဲ့ ပုံစံပါ။ Client က request ပို့တယ်၊ server က response ပြန်တယ် — တစ်စုံကို one cycle လို့
သတ်မှတ်တယ်။ REST ကတော့ architectural style ပါ။ HTTP သုံးစရာ မလိုဘူး၊ ဒါပေမယ့် လက်တွေ့မှာ JSON-over-HTTP နဲ့ တည်ဆောက်ကြလို့
ရောနေတာပါ။ REST principle 6 ခုက ဒါတွေပါ။

1. **Client–server separation** — client က request လုပ်တယ်၊ server က response ပြန်တယ်။ Server က client ရဲ့ UI state ကို
   မသိမ်းရဘူး။
2. **Statelessness** — request တိုင်းမှာ ကိုယ်ဘယ်သူလဲ ဆိုတဲ့ token/cookie ပါရမယ်။ Server မှာ session သိမ်းတာက လက်တွေ့မှာ
   လုပ်ကြပေမယ့် REST ကို ချိုးဖောက်တာပါ။
3. **Uniform interface** — resource တိုင်းမှာ URI ရှိရမယ်၊ verb တွေကို မှန်မှန် သုံးရမယ် (`DELETE /books/1` ဖြစ်ရမယ်၊ `GET
   /delete-book/1` မဖြစ်ရဘူး)၊ status code ကို ရိုးသားစွာ ပြန်ရမယ် — error ကို 200 ပြန်ပြီး payload ထဲမှာ 404 ထည့်တာမျိုး
   မလုပ်ရဘူး။
4. **Layered architecture** — SSL termination ကို proxy မှာ လုပ်တာ၊ data ကို database က ယူတာ စသဖြင့် အလွှာလိုက် ခွဲထားပြီး client
   က မမြင်ရဘူး။
5. **Cacheability** — cache လုပ်လို့ရတဲ့ resource ဆိုရင် server က ဘယ်လို cache လုပ်ရမလဲ တိတိကျကျ ကြေညာရမယ်။
6. **Code on demand** — server က ပို့လိုက်တဲ့ code (JavaScript) ကို client က run နိုင်ရမယ်။

William ရဲ့ school system API တွေမှာ status code ရိုးသားမှုက လက်တွေ့ အကျိုးရှိတယ် — client (Android app) က 200/404/500 ကို
ကြည့်ပြီး ဆုံးဖြတ်ချက် ချနိုင်မှ error handling မှန်တယ်။

### Writing a Web Server from Sockets

Article 22 က Go ရဲ့ `net.Listen` ကို ကိုယ်တိုင် ပြန်ရေးရင် ဘာတွေ လိုလဲ ပြထားတယ် — `syscall.Socket`, `Bind`, `Listen`, `Accept`
တို့နဲ့ socket ဖွင့်ရ၊ `Read`/`Write` နဲ့ byte stream ဖတ်ရ၊ file descriptor တွေ ကိုင်တွယ်ရ၊ concurrent connection အတွက်
epoll/kqueue သုံးရ၊ byte stream ကို ကိုယ်တိုင် parse လုပ်ရပါတယ်။ အရေးကြီးဆုံး သင်ခန်းစာက **TCP က message-based protocol မဟုတ်ဘူး**
ဆိုတာပါ။ UDP က message unit နဲ့ ပို့တယ်။ TCP က byte stream ပဲ ပေးတယ် — message တစ်ခု ဘယ်မှာ စပြီး ဘယ်မှာ ဆုံးလဲ ဆိုတာ ကိုယ်တိုင်
သတ်မှတ်ရတယ်။ ဒါကို **framing** လို့ခေါ်တယ်။ HTTP က delimiter (blank line) နဲ့ `Content-Length` ကို သုံးတယ်။ ကိုယ်ပိုင် protocol
ရေးရင် length-prefix (ပထမ 4 byte က message အရှည်) ဒါမှမဟုတ် delimiter တစ်ခု ရွေးရတယ်။ Framing မှားရင် ဘာဖြစ်လဲ — client က
ကြေညာထားတဲ့ length နဲ့ တကယ် ပို့တဲ့ content မကိုက်ရင် server က စောင့်နေရင်း ညပ်သွားတယ်၊ ဒါမှမဟုတ် နောက် message ရဲ့ byte တွေကို ဒီ
message ရဲ့ အစိတ်အပိုင်းလို့ မှားဖတ်တယ်။ Parser hardening လည်း လိုတယ် — attacker က endless byte ပို့နေရင် server က infinite loop
ထဲ မညပ်ရဘူး။ Header size limit, timeout, max body size တို့က မဖြစ်မနေပါ။ Slowloris attack က ဒီ အားနည်းချက်ကို အသုံးချတာပါ —
connection တွေ အများကြီး ဖွင့်ပြီး byte တစ်လုံးချင်း ဖြည်းဖြည်း ပို့နေတာ။ Harry ရဲ့ နိဂုံးက ရိုးသားတယ် — performance tweak
လုပ်ဖို့၊ security tool ရေးဖို့၊ ကိုယ်ပိုင် proxy စမ်းဖို့ ဆိုရင် ဒီအဆင့် လိုတယ်။ မဟုတ်ရင် `http.ListenAndServe()` တစ်ကြောင်းက
လုံလောက်တာထက် ပိုတယ်။ William ရဲ့ VPN က proxy ကိုယ်တိုင် ဖြစ်လို့ ဒီအဆင့်ကို နားလည်တာက ရွေးချယ်ခွင့် မဟုတ်ဘူး။

### TCP Congestion, Retransmits and Head-of-Line Blocking (Extension — beyond Harry's blog)

TCP က packet ပျောက်ရင် ပြန်ပို့တယ် (**retransmit**)။ Retransmit တစ်ခုက အနည်းဆုံး round trip တစ်ခု ထပ်ကြာတယ်။ Packet loss 1% ရှိတဲ့
လမ်းကြောင်းမှာ throughput က သိသိသာသာ ကျသွားတယ် — TCP က loss ကို congestion လို့ ယူဆပြီး ပို့တဲ့ အရှိန်ကို လျှော့ချလိုက်လို့ပါ
(**congestion control**)။ **Congestion window** က တစ်ချိန်မှာ ပို့ထားနိုင်တဲ့ data ပမာဏပါ။ Throughput ရဲ့ သီအိုရီ အများဆုံးက
window size ÷ RTT ပါ။ RTT 50 ms, window 64 KB ဆိုရင် 64 KB ÷ 0.05 s = 1.28 MB/s ≈ 10 Mbps ပဲ ရတယ်။ Bandwidth များနေပေမယ့် window
သေးရင် အရှိန် မတက်ဘူး။ Modern TCP က window scaling နဲ့ ဒါကို ဖြေရှင်းထားပေမယ့် buffer ကြီးလွန်းရင် **bufferbloat** ဖြစ်တယ် —
packet တွေ buffer ထဲမှာ စောင့်နေရလို့ latency တက်သွားတာ။ VPN user တွေ "download လုပ်နေရင် ping တက်တယ်" ဆိုတာ ဒါပဲ။ **Head-of-line
blocking** က TCP ရဲ့ နောက်ထပ် ပြဿနာပါ။ Packet တစ်ခု ပျောက်သွားရင် နောက်က packet တွေ ရောက်နေပြီးသားဖြစ်ပေမယ့် TCP က အစဉ်လိုက်
ပေးရလို့ စောင့်ရတယ်။ HTTP/2 က stream တွေ multiplex လုပ်ပေမယ့် TCP အဆင့်မှာ ဒီပြဿနာ ရှိနေတုန်းပဲ။ QUIC/HTTP3 က UDP ပေါ်မှာ
တည်ဆောက်ပြီး ဒါကို ဖြေရှင်းတယ်။ VPN အတွက် လက်တွေ့ အကျိုးဆက်က — TCP-over-TCP ပြဿနာပါ။ VPN tunnel ကိုယ်တိုင်က TCP ဖြစ်နေပြီး အထဲက
traffic ကလည်း TCP ဆိုရင် packet loss ဖြစ်တိုင်း နှစ်ထပ် retransmit ဖြစ်ပြီး အရှိန် ပြိုကျသွားတယ်။ ဒါကြောင့် modern VPN protocol
တွေက UDP ကို အခြေခံတာ များတယ်။

### TLS Handshake Cost and Session Resumption (Extension — beyond Harry's blog)

TLS က confidentiality, integrity, authenticity သုံးခု ပေးတယ်။ ကုန်ကျစရိတ်က handshake ပါ။ TLS 1.3 မှာ handshake က round trip 1 ခု
(1-RTT) ကုန်တယ်။ TLS 1.2 က 2-RTT ပါ။ RTT 50 ms လမ်းကြောင်းမှာ TLS 1.2 handshake က 100 ms ထပ်ပေါင်းတယ် — TCP handshake 50 ms နဲ့
ပေါင်းရင် data မစခင် 150 ms ကုန်နေပြီ။ **Session resumption** က ဒါကို လျှော့ပေးတယ် — အရင် ချိတ်ဖူးတဲ့ server ဆိုရင် ticket နဲ့
မြန်မြန် ပြန်ချိတ်နိုင်တယ်။ TLS 1.3 ရဲ့ 0-RTT က ပိုမြန်ပေမယ့် replay attack အန္တရာယ် ရှိလို့ သတိထားရတယ်။ **TLS termination** က
proxy မှာ decrypt လုပ်တာပါ။ Harry ရဲ့ layered architecture အချက်နဲ့ ဆက်စပ်တယ် — termination ကို ဘယ်မှာ လုပ်လဲ ဆိုတာက security နဲ့
performance trade-off ပါ။ Cloudflare က termination လုပ်ပေးရင် origin server ရဲ့ CPU သက်သာတယ်၊ ဒါပေမယ့် Cloudflare က plaintext ကို
မြင်ရတယ်။ VPN အတွက်တော့ end-to-end encryption က product ရဲ့ ကတိပဲ ဖြစ်လို့ termination ကို ကြားမှာ မလုပ်ရဘူး။

### DNS Resolution Path (Extension — beyond Harry's blog)

Domain name တစ်ခုကို IP အဖြစ် ပြောင်းတာက အဆင့်ဆင့် သွားရတယ် — browser cache → OS cache → recursive resolver (ISP ဒါမှမဟုတ်
8.8.8.8) → root server → TLD server (.com) → authoritative server ပါ။ Cache မှာ ရှိရင် 0 ms နီးပါး။ မရှိရင် 20–100 ms
ကုန်နိုင်တယ်။ **TTL** က cache ဘယ်လောက် ကြာကြာ ထားမလဲ ဆိုတာပါ။ TTL တိုရင် ပြောင်းလဲမှု မြန်မြန် ပျံ့တယ်၊ ဒါပေမယ့် DNS query
များပြီး latency တက်တယ်။ TTL ရှည်ရင် ဆန့်ကျင်ဘက်ပါ။ Server IP ပြောင်းမယ်ဆိုရင် တစ်ရက်လောက် ကြိုပြီး TTL ကို လျှော့ထားရတယ် — ဒါက
production အလေ့အကျင့်ပါ။ VPN context မှာ DNS က အထူး အရေးကြီးတယ်။ VPN ချိတ်ထားပေမယ့် DNS query က ISP resolver ဆီ တိုက်ရိုက်
သွားနေရင် **DNS leak** ဖြစ်တယ် — user ဘယ် site တွေ ဝင်လဲ ISP က မြင်နေရတုန်းပဲ။ `dig` နဲ့ စစ်နိုင်တယ်။

### MTU and Fragmentation (Extension — beyond Harry's blog)

**MTU (Maximum Transmission Unit)** က packet တစ်ခုရဲ့ အများဆုံး အရွယ်ပါ။ Ethernet မှာ ပုံမှန် 1500 byte ပါ။ VPN tunnel က header
တွေ ထပ်ပေါင်းလို့ အထဲက packet အတွက် နေရာ နည်းသွားတယ် — tunnel MTU ကို 1280–1400 လောက် လျှော့ထားရတယ်။ MTU မှားရင် လက္ခဏာက
ထူးဆန်းတယ် — သေးတဲ့ request တွေ အလုပ်လုပ်ပြီး ကြီးတဲ့ file transfer တွေ ညပ်သွားတယ်။ ဒါကို MTU black hole လို့ခေါ်တယ်။ `ping -M do
-s 1472 example.com` နဲ့ fragmentation မလုပ်ဘဲ ပို့နိုင်တဲ့ အများဆုံး အရွယ်ကို စမ်းနိုင်တယ်။

### Measuring: ss, dig, curl, tcpdump (Extension — beyond Harry's blog)

တိုင်းတာခြင်း မရှိရင် performance ဆွေးနွေးမှုက မှန်းဆချက်ပဲ ဖြစ်တယ်။

- `curl -w` နဲ့ DNS, TCP connect, TLS, first byte, total အချိန်တွေကို ခွဲပြီး မြင်နိုင်တယ်။ Budget ကို ခွဲခြမ်းတဲ့ ပထမဆုံး tool
  ပါ။
- `ss -tin` က TCP connection တွေရဲ့ RTT, retransmit, congestion window ကို ပြတယ်။ Retransmit များနေရင် လမ်းကြောင်း ပြဿနာပါ။
- `dig example.com` က DNS resolution အချိန်နဲ့ TTL ကို ပြတယ်။
- `tcpdump -i any port 443` က packet အဆင့်ထိ မြင်ရတယ်။ Retransmission, RST, handshake အချိန်တွေကို မျက်စိနဲ့ စစ်နိုင်တယ်။
- `mtr example.com` က hop တိုင်းရဲ့ latency နဲ့ loss ကို ပြတယ်။ ဘယ် hop မှာ ပြဿနာ စလဲ မြင်ရတယ်။

## Real-Life Cases

William ရဲ့ VPN ကို Harry ရဲ့ 11 ချက်နဲ့ တိုင်းကြည့်ရင် ဒီလို မြင်ရတယ်။ Distance — Singapore server က Yangon user တွေအတွက်
အနီးဆုံး ရွေးချယ်မှုတွေထဲက တစ်ခုပါ၊ ဒါက မှန်တဲ့ ဆုံးဖြတ်ချက်။ Proxy hops — Cloudflare Workers က subscription front-end အဖြစ်
ရှိနေတာက hop တစ်ခု ထပ်ပေါင်းပေမယ့် origin ကို ဖုံးပေးတဲ့ security အကျိုး ရှိတယ်။ Serialization — subscription data က သေးလို့ JSON
ပြဿနာ မရှိဘူး။ Downstream — 3x-ui panel နဲ့ database က same server မှာ ရှိရင် colocation ကောင်းတယ်။ School system ဘက်မှာ Apps
Script ရဲ့ latency က Google server နေရာနဲ့ quota ပေါ် မူတည်တယ်။ ကိုယ် ထိန်းချုပ်လို့ ရတာက request အရေအတွက် လျှော့တာ (batching),
cache သုံးတာ တို့ပဲ ရှိတယ်။ Budget ခွဲခြမ်းတတ်ရင် ဘယ်နေရာက ကိုယ့် လက်ထဲမှာ ရှိလဲ မြင်လာတယ်။ Harry ရဲ့ article 22 သင်ခန်းစာက
William ရဲ့ Android app မှာလည်း ပြန်လာတယ် — NekoBox fork က VPN tunnel ကို ကိုင်တွယ်ရတော့ framing, parser hardening, concurrency
ဆိုတာတွေက app ရဲ့ stability ကို တိုက်ရိုက် ထိတယ်။

## What Would Harry Ask Here?

1. User က "လိုင်းနှေးတယ်" လို့ ပြောရင် ဘယ် နံပါတ်နဲ့ ပြန်ဖြေမလဲ။ RTT လား၊ throughput လား၊ packet loss လား။
2. Latency budget ထဲမှာ အကြီးဆုံး အပိုင်းက ဘယ်အလွှာလဲ။ တိုင်းထားပြီးပြီလား၊ မှန်းနေတာလား။
3. Hop တစ်ခု ထပ်ထည့်တိုင်း ဘာရပြီး ဘာပေးရလဲ။ Security အကျိုးက latency cost ထက် တန်ရဲ့လား။
4. API က REST လို့ ပြောနေပေမယ့် status code တွေ ရိုးသားရဲ့လား။ Error ကို 200 နဲ့ ပြန်နေတာ ရှိလား။
5. ကိုယ့် protocol မှာ framing က ဘာလဲ။ Client က length လိမ်ပြောရင် server က ဘာဖြစ်မလဲ။
6. TCP-over-TCP ဖြစ်နေလား။ Packet loss ရှိတဲ့ လမ်းကြောင်းမှာ throughput ပြိုကျတာ မြင်ဖူးလား။
7. DNS က VPN tunnel ထဲက သွားနေတာ သေချာလား။ Leak စစ်ပြီးပြီလား။

## Lab — Do It on Your Lab VPS

Prerequisite: lab VPS ကို SSH ဝင်ထားပါ။ `curl`, `dig`, `ss` တို့ ပါပြီးသား ဖြစ်ဖို့ များတယ်။ `dig` မရှိရင် `sudo apt install
dnsutils` လုပ်ပါ။ Production server မှာတော့ read-only တိုင်းတာမှုတွေပဲ လုပ်ပါ။

အဆင့် 1 — latency budget ကို ခွဲခြမ်းပါ။

```bash
curl -o /dev/null -s -w "dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} first=%{time_starttransfer} total=%{time_total}\n" https://example.com
```

Expected output: အဆင့်တိုင်းရဲ့ အချိန်ကို စက္ကန့်နဲ့ မြင်ရမယ်။ ဘယ်အဆင့်က အကြာဆုံးလဲ မှတ်ထားပါ။

အဆင့် 2 — DNS ကို စစ်ပါ။

```bash
dig example.com
dig @8.8.8.8 example.com
```

Expected output: query time (ms) နဲ့ TTL ကို မြင်ရမယ်။ နှစ်ခု နှိုင်းယှဉ်ပါ။

အဆင့် 3 — TCP connection အခြေအနေ ကြည့်ပါ။

```bash
ss -tin | head -20
ss -s
```

Expected output: RTT, retransmit အရေအတွက် ပါတဲ့ connection စာရင်း မြင်ရမယ်။

အဆင့် 4 — hop တိုင်းကို တိုင်းပါ။

```bash
mtr -r -c 10 example.com
```

Expected output: hop တိုင်းရဲ့ loss % နဲ့ latency မြင်ရမယ်။ mtr မရှိရင် `sudo apt install mtr-tiny` လုပ်ပါ။

အဆင့် 5 — MTU စမ်းပါ။

```bash
ping -M do -s 1472 -c 3 example.com
ping -M do -s 1200 -c 3 example.com
```

Expected output: 1472 က ရရင် MTU 1500 ပြည့်တယ်။ မရရင် လမ်းမှာ MTU သေးတဲ့ အပိုင်း ရှိတယ်။

အဆင့် 6 — raw HTTP ကို မျက်စိနဲ့ မြင်ပါ။

```bash
printf "GET / HTTP/1.1\r\nHost: example.com\r\nConnection: close\r\n\r\n" | nc example.com 80 | head -20
```

Expected output: status line နဲ့ headers တွေကို raw text အဖြစ် မြင်ရမယ်။

အဆင့် 7 — packet ဖမ်းကြည့်ပါ (lab VPS မှာပဲ လုပ်ပါ)။

```bash
sudo tcpdump -i any -c 10 host example.com
```

Expected output: SYN, SYN-ACK, ACK handshake packet တွေ မြင်ရမယ်။

## Exam — Think Like Harry

1. VPN user တွေက ညနေပိုင်းမှာ လိုင်းနှေးတယ်လို့ တိုင်တယ်။ မနက်ပိုင်းမှာ အဆင်ပြေတယ်။ Server CPU/memory ပုံမှန်ပဲ။ ဘာတွေ စစ်မလဲ။
   <details><summary>Answer guidance</summary> Congestion ဖြစ်နိုင်ခြေ မြင့်တယ် — ISP လမ်းကြောင်း ကြပ်တာပါ။ `mtr` နဲ့ hop
   တိုင်းရဲ့ loss/latency ကို မနက်နဲ့ ညနေ နှိုင်းယှဉ်ပါ။ `ss -tin` မှာ retransmit တက်နေလား စစ်ပါ။ Server ပြဿနာ မဟုတ်ကြောင်း
   သက်သေနဲ့ ပြနိုင်မှ user ကို ရှင်းပြနိုင်မယ်။
   </details>
2. API တစ်ခုက error ဖြစ်တိုင်း HTTP 200 ပြန်ပြီး body ထဲမှာ `{"error": "not found"}` ထည့်ပေးတယ်။ ဘာပြဿနာ ရှိလဲ။
   <details><summary>Answer guidance</summary> Uniform interface ကို ချိုးဖောက်တာပါ။ Client, proxy, monitoring အားလုံးက status
   code ကို ကြည့်ပြီး ဆုံးဖြတ်တယ်။ 200 ဆိုရင် cache က error response ကို cache လုပ်ထားနိုင်တယ်၊ alert က မတက်ဘူး။ 404 ကို
   ရိုးသားစွာ ပြန်ရမယ်။
   </details>
3. File download က 90% ရောက်မှ ညပ်သွားတယ်။ သေးတဲ့ page တွေက အဆင်ပြေတယ်။ VPN ချိတ်ထားမှ ဖြစ်တယ်။ ဘာဖြစ်နိုင်လဲ။
   <details><summary>Answer guidance</summary> MTU black hole ဖြစ်နိုင်ခြေ မြင့်တယ်။ Tunnel MTU လျှော့ထားလား စစ်ပါ၊ `ping -M do
   -s` နဲ့ အဆင့်ဆင့် စမ်းပါ။ MSS clamping ထည့်တာက လက်တွေ့ အဖြေတစ်ခုပါ။
   </details>
4. Web page load က 800 ms ကြာတယ်။ Application log မှာ handler က 10 ms ပဲ ကြာတယ်လို့ ပြတယ်။ ကျန်တဲ့ 790 ms က ဘယ်မှာ ကုန်နေလဲ။
   <details><summary>Answer guidance</summary> Budget ခွဲခြမ်းရမယ် — `curl -w` နဲ့ DNS/TCP/TLS/first byte ခွဲပါ။ Downstream call
   တွေ အစဉ်လိုက် ခေါ်နေလား၊ proxy hop ဘယ်နှစ်ခု ရှိလဲ၊ client နဲ့ server အကွာအဝေး ဘယ်လောက်လဲ စစ်ပါ။ Handler ကို optimize လုပ်တာက
   10 ms ကိုပဲ ထိမှာ။
   </details>
5. ကိုယ်ပိုင် chat protocol ရေးမယ်။ Message framing အတွက် ဘာရွေးမလဲ၊ ဘာကြောင့်လဲ။ Attacker က ဘယ်လို ဖျက်နိုင်လဲ။
   <details><summary>Answer guidance</summary> Length-prefix (4-byte big-endian) က ရိုးရှင်းပြီး binary data နဲ့ ကိုက်တယ်။
   ဒါပေမယ့် max length limit မထားရင် attacker က 4 GB လို့ ကြေညာပြီး server ကို memory ကုန်အောင် လုပ်နိုင်တယ်။ Limit, timeout,
   partial read handling တို့ မဖြစ်မနေ ပါရမယ်။
   </details>

## Checklist

- [ ] Latency budget ကို အလွှာလိုက် ခွဲခြမ်းပြီး နံပါတ်နဲ့ ပြောနိုင်တယ်
- [ ] Harry ရဲ့ 11 ချက်ထဲက ကိုယ့် system နဲ့ ဆိုင်တာတွေကို ရွေးထုတ်နိုင်တယ်
- [ ] HTTP protocol နဲ့ REST style ကို ခွဲခြားပြီး principle 6 ခု ရှင်းပြနိုင်တယ်
- [ ] TCP stream မှာ framing ဘာကြောင့် လိုလဲ၊ မရှိရင် ဘာပျက်လဲ သိတယ်
- [ ] Congestion window, retransmit, bufferbloat ကို throughput နဲ့ ချိတ်ဆက်နိုင်တယ်
- [ ] TLS handshake cost ကို RTT နဲ့ တွက်ပြီး resumption အကျိုး ရှင်းပြနိုင်တယ်
- [ ] DNS resolution path, TTL, DNS leak ကို စစ်ဆေးနိုင်တယ်
- [ ] curl/ss/dig/mtr/tcpdump နဲ့ ပြဿနာကို တိုင်းတာပြီး ခွဲခြားနိုင်တယ်

## Sources and Further Reading

- Harry Yan, article 3 — 11 performance considerations: https://harryyan.uk/article3.html
- Harry Yan, article 43 — HTTP is not REST: https://harryyan.uk/article43.html
- Harry Yan, article 22 — writing a web server in Go: https://harryyan.uk/article22.html
- Extension reading: Cloudflare, "What is MTU?" — https://www.cloudflare.com/learning/network-layer/what-is-mtu/
- Extension reading: Brendan Gregg, USE Method for networks — https://www.brendangregg.com/usemethod.html
