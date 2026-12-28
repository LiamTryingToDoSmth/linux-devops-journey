# Week 08 Notes — Networking 1 — IP, DNS, Ports
15–21 Feb 2027 · Services & Networking

## Goal
ဒီအပတ်မှာ request တစ်ခု domain ကနေ process ထိ ဘယ်လို ရောက်လာလဲ သင်မယ်။ အပတ်ကုန်ရင် public/private IP နဲ့ NAT ရှင်းပြတတ်၊ CIDR ဖတ်တတ်၊ dig နဲ့ DNS စစ်တတ်၊ ss -tlnp နဲ့ listening port ရှာတတ်ရမယ်။ Lab server ($1/month lab VPS) မှာပဲ လေ့ကျင့်ပါ။

> Safety rule — ဒီအပတ် lab ကို **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ Production server မှာ စမ်းသပ်မှု လုံးဝ မလုပ်ရ။ Command မရိုက်ခင် ကိုယ် ဘယ် machine ပေါ်မှာ ရှိလဲ (ကိုယ့် computer လား၊ lab server လား) အရင် စစ်ပါ။

---

## Lesson 1 — IP Addresses: Public, Private and NAT

**IP address** ဆိုတာ network ပေါ်က လိပ်စာပဲ — စာပို့ဖို့ အိမ်လိပ်စာ လိုသလို data ပို့ဖို့ IP လိုတယ်။ IPv4 လိပ်စာက နံပါတ် လေးစု (ဥပမာ `203.0.113.10` — ဒါက စာရွက်စာတမ်းတွေမှာ ဥပမာအဖြစ် သုံးဖို့ သီးသန့် ထားတဲ့ လိပ်စာ၊ တကယ့် server မဟုတ်ဘူး)။ တစ်စုစီက 0–255 အတွင်း ရှိတယ်။

IP နှစ်မျိုး ခွဲရမယ် — **public IP** က internet ပေါ်မှာ တစ်ခုတည်းရှိတဲ့ လိပ်စာ၊ ကမ္ဘာပေါ်က ဘယ်သူ့ကိုမဆို အဲဒီ လိပ်စာနဲ့ ရောက်နိုင်တယ်။ ကိုယ့် VPS ရဲ့ IP က public IP ပဲ။ **Private IP** က ကိုယ့် network အတွင်းမှာပဲ သုံးတဲ့ လိပ်စာ — `192.168.x.x` (အိမ် Wi-Fi)၊ `10.x.x.x` (ကုမ္ပဏီ/cloud network)၊ `172.16.x.x`–`172.31.x.x`။ Private IP က internet ကနေ တိုက်ရိုက် ရောက်လို့မရဘူး။

အိမ်မှာ phone, laptop, TV အကုန်လုံးက private IP တစ်ခုစီ ရှိတယ် ဒါပေမယ့် internet ကိုတော့ router ရဲ့ public IP တစ်ခုတည်းနဲ့ ထွက်တယ်။ ဒီလို ဘာသာပြန်ပေးတာကို **NAT (Network Address Translation)** လို့ ခေါ်တယ်။ Router က "ဒီ request က phone ကလား laptop ကလား" ဆိုတာ မှတ်ထားပြီး အဖြေပြန်လာရင် မှန်တဲ့ device ဆီ ပို့ပေးတယ်။ Cloud မှာလည်း အတူတူပဲ — private subnet ထဲက server တွေက NAT ကနေတစ်ဆင့် internet ထွက်တယ် (Week 22 VPC မှာ အသေးစိတ် လာမယ်)။

ကိုယ့် server ရဲ့ IP တွေ ကြည့်ဖို့ `ip addr` (အတိုကောက် `ip a`)။ Output မှာ interface တွေ ပါတယ် — `lo` က loopback (`127.0.0.1`၊ ကိုယ့်ကိုယ်ကို ညွှန်းတာ၊ localhost လို့လည်း ခေါ်တယ်)၊ `eth0`/`ens3` လို နာမည်က တကယ့် network card။ `inet` ကြောင်းမှာ IP လိပ်စာ ပါတယ်။ **127.0.0.1 က အရေးကြီးတယ်** — service က 127.0.0.1 မှာပဲ နားထောင်ရင် အပြင်က ဝင်လို့မရဘူး၊ server အတွင်းကပဲ ရတယ် (Week 9 reverse proxy ရဲ့ အခြေခံ)။

**Prerequisite** — ဒီအပတ် command တွေကို lab server မှာ ရိုက်ရမယ်။ `dig` command က default မပါတတ်ဘူး — Module 3 မတိုင်ခင် `sudo apt update && sudo apt install dnsutils -y` နဲ့ တင်ပါ။ `traceroute` လည်း မပါတတ်ဘူး — `sudo apt install traceroute -y`။ Root ဆိုရင် sudo ဖြုတ်ပါ။

### Key Points

- Public IP = internet လိပ်စာ၊ private IP = network အတွင်း
- Private range — 192.168, 10, 172.16-31
- NAT = private အများကြီးကို public တစ်ခုနဲ့ ထွက်
- 127.0.0.1 = localhost၊ အတွင်းကပဲ ရောက်
- ip addr / ip route နဲ့ စစ်

### Commands Step by Step

```bash
ip addr
ip route
ping -c 4 127.0.0.1
```

- `ip addr` — Server ရဲ့ network interface တွေနဲ့ IP လိပ်စာတွေ ပြတယ်။ Expected output: `lo` (127.0.0.1) နဲ့ `eth0`/`ens3` လို interface မှာ `inet x.x.x.x/xx` ကြောင်း။ Common failure: output ရှည်ပြီး ဖတ်ရခက်ရင် `ip -brief addr` နဲ့ အတိုကြည့်ပါ။
  Parts: `ip` = network setting ကြည့်/ပြင် command · `addr` = IP လိပ်စာတွေ ပြပါ
- `ip route` — Traffic ဘယ်လမ်းသွားမလဲ ဆိုတဲ့ route စာရင်း ပြတယ်။ Expected output: `default via 203.0.113.1 dev eth0` လို ကြောင်း — default gateway က router လိပ်စာ။ Common failure: default route မရှိရင် internet ထွက်လို့မရဘူး။
  Parts: `ip route` = route စာရင်း ပြပါ
- `ping -c 4 127.0.0.1` — ကိုယ့်ကိုယ်ကို ping ပို့ပြီး network အခြေခံ အလုပ်လုပ်လား စစ်တယ်။ Expected output: `64 bytes from 127.0.0.1: time=0.0xx ms` ကြောင်း ၄ ကြောင်းနဲ့ packet loss 0%။ Common failure: ဒါတောင် မရရင် server network အခြေခံ ပြဿနာ ရှိတယ်။
  Parts: `ping` = ရောက်လား စစ်တဲ့ command · `-c 4` = ၄ ခါပဲ ပို့ပါ · `127.0.0.1` = localhost — ကိုယ့်ကိုယ်ကို

### Real Life Case

Real life case — app တစ်ခုက server ပေါ်မှာ run နေပြီး `curl http://127.0.0.1:8000/` နဲ့ ရတယ် ဒါပေမယ့် အပြင်က browser နဲ့ ဖွင့်ရင် မရဘူး။ အကြောင်းရင်း နှစ်ခု ဖြစ်နိုင်တယ် — app က 127.0.0.1 မှာပဲ နားထောင်နေတာ (အပြင်က ဝင်မရ)၊ ဒါမှမဟုတ် firewall က port ပိတ်ထားတာ (Week 10)။ Public/private/loopback ကွာခြားချက် သိရင် ဒီပြဿနာကို မိနစ်ပိုင်းအတွင်း ခွဲခြားနိုင်တယ်။

---

## Lesson 2 — CIDR and Subnets: Reading 10.0.0.0/24

IP လိပ်စာ တစ်ခုတည်းတင် မဟုတ်ဘူး — လိပ်စာ **အစုလိုက်** ကို ဖော်ပြဖို့ လိုတယ်။ ဥပမာ "10.0.0.0 ကနေ 10.0.0.255 အထိ" ဆိုတာကို တိုတိုရေးရင် **`10.0.0.0/24`**။ ဒီပုံစံကို **CIDR notation** လို့ ခေါ်တယ်။ Slash နောက်က နံပါတ်က "ရှေ့ပိုင်း bit ဘယ်နှစ်ခု က ပုံသေလဲ" ဆိုတာ ပြောတယ်။

တွက်နည်းက လွယ်တယ် — IPv4 က bit ၃၂ ခု ရှိတယ်။ `/24` ဆိုရင် ရှေ့ ၂၄ bit က network အပိုင်း (ပုံသေ)၊ ကျန် ၈ bit က device အပိုင်း — 2^8 = လိပ်စာ ၂၅၆ ခု ရတယ် (တကယ်သုံးလို့ရတာ ၂၅၄ ခု၊ ပထမဆုံးက network လိပ်စာ၊ နောက်ဆုံးက broadcast)။ `/16` ဆိုရင် 2^16 = ၆၅၅၃၆ ခု။ **နံပါတ် ကြီးလေ network သေးလေ** — /32 ဆိုရင် လိပ်စာ တစ်ခုတည်း၊ /0 ဆိုရင် လိပ်စာ အကုန်လုံး (internet တစ်ခုလုံး)။

အဖြစ်အများဆုံး CIDR တွေ မှတ်ထားပါ — **/24** = ၂၅၆ ခု (အိမ် Wi-Fi၊ cloud subnet ပုံမှန်)၊ **/16** = ၆၅၅၃၆ ခု (VPC တစ်ခုလုံး)၊ **/32** = တစ်ခုတည်း (firewall မှာ IP တစ်ခုတည်းကို ခွင့်ပြုဖို့)၊ **0.0.0.0/0** = အကုန်လုံး ("ဘယ်သူ့ကိုမဆို ခွင့်ပြု" ဆိုတဲ့ firewall rule — သတိထားသုံး)။

**Subnet** ဆိုတာ network ကြီးတစ်ခုကို အပိုင်းသေးတွေ ခွဲတာ။ ဥပမာ VPC က 10.0.0.0/16 ဆိုရင် အထဲမှာ public subnet 10.0.1.0/24 နဲ့ private subnet 10.0.2.0/24 ခွဲထားတယ်။ ဘာကြောင့် ခွဲလဲ — public ပိုင်းက internet နဲ့ ချိတ်ပြီး private ပိုင်းက မချိတ်ဘူး၊ database ကို private ထဲမှာ ထားရင် အပြင်က တိုက်ရိုက် ဝင်လို့မရဘူး။ Week 22 မှာ လက်တွေ့ ဆောက်မယ်၊ ဒီအပတ်မှာ ဖတ်တတ်ရင် လုံလောက်တယ်။

Firewall rule တွေမှာ CIDR က အမြဲ ပါတယ် — "SSH ကို ကိုယ့် IP တစ်ခုတည်းကပဲ ခွင့်ပြု" ဆိုရင် `203.0.113.10/32`၊ "web ကို လူတိုင်း ခွင့်ပြု" ဆိုရင် `0.0.0.0/0`။ Week 10 UFW မှာ ဒါတွေကို လက်တွေ့ သုံးမယ်။ CIDR ဖတ်မှားရင် ကိုယ့်ကိုယ်ကို lock ချမိတာ ဒါမှမဟုတ် လူတိုင်းကို ဖွင့်ပေးမိတာ ဖြစ်နိုင်တယ်။

### Key Points

- CIDR = လိပ်စာ အစုကို တိုတိုရေးတဲ့ ပုံစံ
- /24 = 256၊ /16 = 65536၊ /32 = 1၊ 0.0.0.0/0 = အကုန်
- နံပါတ် ကြီးလေ network သေးလေ
- Subnet = network ကြီးကို ခွဲတာ (public/private)
- Firewall rule မှာ CIDR အမြဲ ပါ

### Commands Step by Step

```bash
ip -brief addr
ping -c 4 203.0.113.1
hostname -I
```

- `ip -brief addr` — IP လိပ်စာတွေကို အတိုချုံး ပြတယ် — CIDR ပုံစံ (ဥပမာ `203.0.113.10/24`) ပါတာ သတိထားကြည့်ပါ။ Expected output: interface နာမည်နဲ့ IP/CIDR ကြောင်းတွေ။ Common failure: မရှိဘူး။
  Parts: `ip -brief addr` = IP စာရင်း အတိုပြ
- `ping -c 4 203.0.113.1` — Default gateway (router) ကို ping ပို့တယ် (ဥပမာ IP — `ip route` မှာ မြင်ရတဲ့ gateway IP နဲ့ အစားထိုးပါ)။ Expected output: အဖြေကြောင်း ၄ ကြောင်း၊ time က 1ms ဝန်းကျင် (နီးလို့ မြန်တယ်)။ Common failure: အဖြေမရရင် gateway ပြဿနာ ဒါမှမဟုတ် ping ပိတ်ထားတာ ဖြစ်နိုင်တယ်။
  Parts: `ping -c 4` = ၄ ခါ ပို့ပါ · `203.0.113.1` = gateway IP (ဥပမာ)
- `hostname -I` — Server ရဲ့ IP လိပ်စာတွေ အတိုပြတယ်။ Expected output: IP တစ်ခု ဒါမှမဟုတ် အများကြီး space ခြားပြီး။ Common failure: မရှိဘူး — ဒါပေမယ့် ဒါက interface IP ပဲ၊ public IP က NAT နောက်မှာ ရှိနေရင် မတူနိုင်ဘူး။
  Parts: `hostname -I` = IP လိပ်စာတွေ ပြပါ

### Real Life Case

Real life case — cloud မှာ database server ကို private subnet 10.0.2.0/24 ထဲ ထားပြီး app server က public subnet 10.0.1.0/24 ထဲ ထားတယ်။ App က DB ကို private IP နဲ့ ချိတ်တယ် (အမြန်၊ လုံခြုံ)၊ internet က DB ကို တိုက်ရိုက် ဝင်လို့မရဘူး။ CIDR ဖတ်တတ်မှ ဒီ design ကို နားလည်ပြီး ကိုယ်တိုင် ဆောက်နိုင်မယ်။

---

## Lesson 3 — DNS: Turning Names into Addresses

လူတွေက နာမည် မှတ်တယ် (`example.com`)၊ computer တွေက IP လိုတယ်။ **DNS (Domain Name System)** က နာမည်ကို IP အဖြစ် ဘာသာပြန်ပေးတဲ့ စနစ်ပဲ — internet ရဲ့ ဖုန်းစာအုပ်။ Browser မှာ domain ရိုက်လိုက်ရင် ပထမဆုံး အလုပ်က DNS ကို မေးတာပဲ — "example.com ရဲ့ IP က ဘာလဲ"၊ အဖြေရမှ အဲဒီ IP ဆီ ချိတ်တယ်။

DNS record အမျိုးအစားတွေ — **A record** က domain → IPv4 လိပ်စာ (အဖြစ်အများဆုံး)၊ **AAAA** က domain → IPv6၊ **CNAME** က domain → တခြား domain နာမည် ("ဟိုနာမည်ကို လိုက်မေး")၊ **MX** က email ဘယ်ကို ပို့ရမလဲ၊ **TXT** က စာသား မှတ်ချက် (domain ပိုင်ဆိုင်မှု သက်သေပြဖို့ သုံးတယ်)။ Cloudflare dashboard မှာ ဒီ record တွေကို ကိုယ်တိုင် ထည့်ဖူးလိမ့်မယ် — အခု အဓိပ္ပာယ် သိသွားပြီ။

DNS အဖြေ စစ်ဖို့ **`dig`** command သုံးတယ်။ `dig example.com` ဆိုရင် အဖြေ အသေးစိတ် ပြတယ် — ANSWER SECTION မှာ A record IP ကို ကြည့်ပါ။ အတိုပဲ လိုချင်ရင် `dig +short example.com`။ Record အမျိုးအစား သတ်မှတ်ချင်ရင် `dig example.com MX`၊ `dig example.com TXT`။ **Prerequisite** — dig မရှိရင် `sudo apt update && sudo apt install dnsutils -y` နဲ့ lab မှာ တင်ပါ။

**TTL (Time To Live)** — DNS အဖြေကို ဘယ်လောက်ကြာ cache သိမ်းထားမလဲ ဆိုတဲ့ စက္ကန့်။ TTL 3600 ဆိုရင် တစ်နာရီကြာ cache သုံးပြီး ပြန်မမေးဘူး။ ဒါကြောင့် DNS record ပြောင်းပြီးရင် တချို့နေရာမှာ အဟောင်းပဲ မြင်နေတာ — cache မကုန်သေးလို့။ Server ရွှေ့ခါနီး TTL ကို ကြိုလျှော့ထားတာ admin နည်း တစ်ခုပဲ။

DNS ပြဿနာ လက္ခဏာတွေ — domain ဖွင့်ရင် မတက်ဘူး ဒါပေမယ့် IP တိုက်ရိုက် ဖွင့်ရင် ရတယ် ဆိုရင် DNS ပြဿနာ။ `dig` နဲ့ အဖြေ စစ်ပြီး IP မှန်လား ကြည့်ပါ။ Cloudflare သုံးရင် သတိထားရမှာက — proxy (orange cloud) ဖွင့်ထားရင် dig အဖြေမှာ ကိုယ့် server IP မဟုတ်ဘဲ Cloudflare IP တွေ ပေါ်လာတယ်၊ ဒါက ပုံမှန်ပဲ (Cloudflare က ရှေ့က ခံနေတာ)။

### Key Points

- DNS = နာမည် → IP ဖုန်းစာအုပ်
- A/AAAA/CNAME/MX/TXT record တွေ
- dig +short = အဖြေတို၊ dig = အသေးစိတ် + TTL
- TTL cache ကြောင့် DNS ပြောင်းရင် စောင့်ရတယ်
- Cloudflare proxy ဆိုရင် dig မှာ Cloudflare IP ပေါ်

### Commands Step by Step

```bash
dig +short example.com
dig example.com
dig +short example.com MX
dig @1.1.1.1 +short example.com
```

- `dig +short example.com` — example.com ရဲ့ IP ကို အတိုပြတယ်။ Expected output: IP လိပ်စာ တစ်ကြောင်း (ဒါမှမဟုတ် အများကြီး)။ Common failure: `dig: command not found` ဆိုရင် `sudo apt install dnsutils -y` နဲ့ အရင်တင်ပါ။ ဘာမှ မထွက်ရင် DNS အဖြေ မရှိတာ။
  Parts: `dig` = DNS မေးတဲ့ command · `+short` = အဖြေတိုတိုပဲ ပြပါ · `example.com` = မေးမယ့် domain (ဥပမာ)
- `dig example.com` — DNS အဖြေ အသေးစိတ် ပြတယ်။ Expected output: QUESTION/ANSWER SECTION တွေနဲ့ A record + TTL နံပါတ်။ ANSWER SECTION ကို အဓိက ကြည့်ပါ။ Common failure: `SERVFAIL` ပြရင် DNS server ပြဿနာ၊ `NXDOMAIN` ဆိုရင် domain မရှိဘူး။
  Parts: `dig example.com` = အသေးစိတ် DNS အဖြေ ပြပါ
- `dig +short example.com MX` — example.com ရဲ့ email record (MX) ကို ပြတယ်။ Expected output: ဦးစားပေး နံပါတ်နဲ့ mail server နာမည်တွေ (ဒါမှမဟုတ် ဘာမှ မရှိ)။ Common failure: MX မရှိရင် အဲဒီ domain က email လက်မခံဘူး — error မဟုတ်ဘူး။
  Parts: `dig +short` = အဖြေတို · `example.com MX` = MX record မေးပါ
- `dig @1.1.1.1 +short example.com` — Cloudflare DNS server (1.1.1.1) ကို တိုက်ရိုက် မေးတယ်။ Expected output: IP လိပ်စာ။ ကိုယ့် ပုံမှန် DNS အဖြေနဲ့ နှိုင်းကြည့်ဖို့ အသုံးဝင်တယ် — မတူရင် cache ပြဿနာ ဖြစ်နိုင်တယ်။ Common failure: network က DNS ပိတ်ထားရင် timeout ပြမယ်။
  Parts: `dig @1.1.1.1` = ဒီ DNS server ကို မေးပါ · `+short example.com` = အဖြေတို

### Real Life Case

Real life case — server အသစ်ကို ရွှေ့ပြီး DNS record ကို IP အသစ် ပြောင်းလိုက်တယ်။ တချို့ user တွေ site အသစ် မြင်တယ်၊ တချို့က အဟောင်းပဲ မြင်တယ်။ အကြောင်းရင်းက TTL cache — user တွေရဲ့ DNS resolver က အဖြေဟောင်းကို cache သိမ်းထားတုန်း။ TTL ကုန်ရင် အကုန် အသစ် မြင်လာမယ်။ ဒါကို မသိရင် "DNS ပျက်နေတယ်" လို့ မှားထင်တတ်တယ်။

---

## Lesson 4 — Ports and Checking Connections

IP လိပ်စာက အဆောက်အအုံ လိပ်စာ ဆိုရင် **port** က အခန်းနံပါတ်ပဲ။ Server တစ်လုံးမှာ service အများကြီး run နေတယ် — ဘယ် service ဆီ သွားရမလဲ ဆိုတာ port နံပါတ်က ခွဲပေးတယ်။ Port နံပါတ်က 0–65535 အတွင်း ရှိတယ်။ မှတ်ထားရမယ့် port တွေ — **22** SSH၊ **80** HTTP (web)၊ **443** HTTPS (လုံခြုံတဲ့ web)၊ **53** DNS။ ကိုယ်ပိုင် app တွေက များသောအားဖြင့် 8000, 3000, 8080 လို port တွေ သုံးတယ်။

Service တစ်ခုက port တစ်ခုမှာ **နားထောင် (listen)** နေတယ် — "ဒီ port ကို လာတဲ့ connection ကို ငါ လက်ခံမယ်" လို့ ကြေညာထားတာ။ ဘယ် port မှာ ဘာနားထောင်နေလဲ စစ်ဖို့ **`ss -tlnp`** — t=TCP, l=listening, n=နံပါတ်နဲ့ပြ, p=process နာမည် (p အတွက် sudo လိုတတ်တယ်)။ Output ရဲ့ Local Address column မှာ `0.0.0.0:80` ဆိုရင် interface အကုန်က ဝင်လို့ရတယ်၊ `127.0.0.1:8000` ဆိုရင် အတွင်းကပဲ ရတယ်။

ချိတ်ဆက်မှု စစ်တဲ့ tool တွေ — **`ping`** က ရောက်လား စစ်တယ် (ဒါပေမယ့် တချို့ server က ping ကို ပိတ်ထားတယ်၊ ping မရတိုင်း server ကျတာ မဟုတ်ဘူး)။ **`curl -I http://example.com/`** က web server အဖြေ header ပဲ တောင်းတယ် — status code (200/404/502) ကို မြင်ရတယ်။ **`traceroute`** က လမ်းကြောင်းမှာ ဘယ် router တွေ ဖြတ်လဲ ပြတယ် — ဘယ်နေရာမှာ ပိတ်နေလဲ ရှာဖို့။

**TCP vs UDP** အခြေခံ — TCP က သေချာအောင် ပို့တယ် (ရောက်မရောက် အတည်ပြု၊ ပျောက်ရင် ပြန်ပို့) — web, SSH က TCP။ UDP က မြန်တယ် ဒါပေမယ့် အာမမခံဘူး — DNS, video call, တချို့ VPN protocol က UDP။ `ss -tlnp` က TCP၊ `ss -ulnp` က UDP နားထောင်နေတာတွေ ပြတယ်။

Troubleshooting အစဉ် မှတ်ထားပါ — site မတက်ရင် ၁) DNS မှန်လား (`dig`)၊ ၂) Server ရောက်လား (`ping`)၊ ၃) Port ဖွင့်ထားလား/service နားထောင်နေလား (`ss -tlnp` server ပေါ်မှာ၊ `curl` အပြင်က)၊ ၄) Service ကိုယ်တိုင် ကောင်းလား (`systemctl status` + log)။ ဒီအစဉ်က exam case ပဲ။

### Key Points

- Port = အခန်းနံပါတ် (22/80/443/53 မှတ်ထား)
- ss -tlnp = ဘယ် port မှာ ဘာနားထောင်
- 0.0.0.0 = အကုန်ဝင်၊ 127.0.0.1 = အတွင်းကပဲ
- Refused = နားထောင်သူ မရှိ၊ timeout = firewall ဖြစ်နိုင်
- စစ်တဲ့အစဉ် — DNS → ping → port → service

### Commands Step by Step

```bash
ss -tlnp
curl -I http://example.com/
ping -c 4 example.com
traceroute example.com
```

- `ss -tlnp` — TCP port နားထောင်နေတဲ့ service တွေ စာရင်းပြတယ်။ Expected output: Local Address column မှာ `0.0.0.0:22`, `0.0.0.0:80` လို ကြောင်းတွေနဲ့ process နာမည်တွေ။ Common failure: process နာမည် မပေါ်ရင် sudo ထည့်ပါ — `sudo ss -tlnp`။
  Parts: `ss` = socket/port စစ်တဲ့ command · `-t` = TCP · `-l` = listening ပဲ · `-n` = နံပါတ်နဲ့ ပြပါ · `-p` = process နာမည် ပြပါ
- `curl -I http://example.com/` — Web server ကို header ပဲ တောင်းတယ်။ Expected output: `HTTP/1.1 200 OK` နဲ့ header ကြောင်းတွေ။ Common failure: `Connection refused` ဆိုရင် port မှာ ဘာမှ နားမထောင်ဘူး၊ `timed out` ဆိုရင် firewall ပိတ်ထားတာ ဖြစ်နိုင်တယ်။
  Parts: `curl` = URL တောင်းတဲ့ command · `-I` = header ပဲ တောင်းပါ · `http://example.com/` = တောင်းမယ့် လိပ်စာ (ဥပမာ)
- `ping -c 4 example.com` — example.com ကို ping ပို့တယ် — DNS + ရောက်လား နှစ်ခုလုံး စစ်ပြီးသား ဖြစ်တယ်။ Expected output: IP လိပ်စာနဲ့ အဖြေကြောင်းတွေ၊ time ms နဲ့။ Common failure: `Name or service not known` ဆိုရင် DNS ပြဿနာ၊ အဖြေမရရင် ping ပိတ်ထားတာ ဖြစ်နိုင်တယ် (server ကျတာ မဟုတ်နိုင်)။
  Parts: `ping -c 4` = ၄ ခါ ပို့ပါ · `example.com` = domain နာမည်
- `traceroute example.com` — example.com ဆီ လမ်းကြောင်းက router တွေ ပြတယ်။ Expected output: အဆင့်ဆင့် IP တွေနဲ့ time တွေ၊ နောက်ဆုံးမှာ destination။ Common failure: `command not found` ဆိုရင် `sudo apt install traceroute -y` နဲ့ တင်ပါ။ `* * *` ကြောင်းတွေက အဲဒီ router က အဖြေမပေးတာ — ပုံမှန် ဖြစ်တတ်တယ်။
  Parts: `traceroute` = လမ်းကြောင်း ပြတဲ့ command · `example.com` = destination

### Real Life Case

Real life case — domain ဖွင့်ရင် site မတက်ဘူး။ `dig` ကြည့်တော့ IP မှန်တယ်။ `ping` ရတယ် — server အသက်ရှင်တယ်။ `curl -I` က connection refused ပြတယ်။ Server ထဲဝင်ပြီး `ss -tlnp` ကြည့်တော့ port 80 မှာ ဘာမှ နားမထောင်ဘူး — nginx ကျသွားတာ။ `systemctl status nginx` + log ကြည့်ပြီး ပြင်လိုက်တော့ ပြန်တက်လာတယ်။ အစဉ်လိုက် စစ်ရင် မိနစ်ပိုင်းပဲ ကြာတယ်။

---

## Lesson 5 — Guided Lab: Map Your Server's Network

ဒီ lab က lab server မှာပဲ လုပ်ပါ။ ရည်ရွယ်ချက် — ကိုယ့် server ရဲ့ network ပုံစံကို ကိုယ်တိုင် မြေပုံဆွဲဖို့ — IP ဘာလဲ၊ gateway ဘာလဲ၊ DNS အဖြေ ဘာလဲ၊ ဘယ် port တွေ ဖွင့်ထားလဲ။ ဒီမြေပုံက နောက်ပိုင်း ပြဿနာ ဖြစ်ရင် နှိုင်းယှဉ်ဖို့ baseline ဖြစ်လာမယ်။

Lab အဆင့်တွေ — ၁) SSH ဝင်ပြီး hostname စစ်၊ ၂) `ip -brief addr` နဲ့ IP/CIDR မှတ်၊ ၃) `ip route` နဲ့ gateway မှတ်၊ ၄) `dig +short example.com` နဲ့ DNS စမ်းပြီး TTL ကို `dig example.com` မှာ ကြည့်၊ ၅) `sudo ss -tlnp` နဲ့ listening port စာရင်းချ — port တိုင်းအတွက် ဘာ service လဲ၊ 0.0.0.0 လား 127.0.0.1 လား မှတ်၊ ၆) `curl -I http://127.0.0.1/` နဲ့ ကိုယ့် nginx ကို စမ်းပြီး အပြင် IP နဲ့လည်း စမ်း။

Prerequisite စစ်ပါ — dig/traceroute မရှိရင် `sudo apt update && sudo apt install dnsutils traceroute -y` နဲ့ အရင်တင်ပါ (root ဆိုရင် sudo မလို)။ nginx မရှိရင် port 80 မပေါ်ဘူး — `sudo apt install nginx -y` နဲ့ တင်ပါ။ Install လုပ်တာ lab မှာပဲ လုပ်ပါ။

Port စာရင်းကို ဖတ်တဲ့အခါ မေးခွန်းသုံးခု မေးပါ — ဒီ port က ဘာအတွက်လဲ၊ အပြင်က ဝင်လို့ရအောင် ဖွင့်ထားတာ လိုအပ်လား၊ မလိုရင် Week 10 firewall နဲ့ ပိတ်ရမလား။ မသိတဲ့ port တွေ့ရင် process နာမည်ကို ကြည့်ပြီး ရှာပါ — မသိတဲ့ listening port က လုံခြုံရေး သတိပေးချက်ပဲ။

Lab ပြီးရင် မြေပုံကို linux-notes repo ထဲ ရေးပြီး commit + push လုပ်ပါ — IP/CIDR၊ gateway၊ listening port စာရင်း (service နာမည်နဲ့တကွ)၊ dig အဖြေ ဥပမာ၊ ဒီအပတ် cheat-sheet။

### Key Points

- Lab = IP/gateway/DNS/port မြေပုံ ဆွဲ
- dig/traceroute/nginx လိုရင် apt နဲ့ တင် (lab မှာ)
- Port တိုင်း ဘာအတွက်လဲ မေးပါ
- မသိတဲ့ port = လုံခြုံရေး သတိပေးချက်
- မြေပုံကို linux-notes ထဲ commit လုပ်

### Commands Step by Step

```bash
sudo apt update && sudo apt install dnsutils traceroute nginx -y
ip -brief addr && ip route
sudo ss -tlnp
curl -I http://127.0.0.1/
```

- `sudo apt update && sudo apt install dnsutils traceroute nginx -y` — Lab အတွက် လိုတဲ့ tool တွေ တင်တယ် (ရှိပြီးသားဆိုရင် ကျော်သွားမယ်)။ Expected output: install ပြီးတဲ့ ကြောင်းတွေ။ Root ဆိုရင် sudo ဖြုတ်ပါ။ Common failure: internet/DNS မရရင် apt error ပြမယ် — `ping -c 2 1.1.1.1` နဲ့ အခြေခံ ချိတ်ဆက်မှု စစ်ပါ။
  Parts: `sudo apt update` = package စာရင်း အသစ်ယူပါ · `apt install dnsutils traceroute nginx -y` = dig + traceroute + nginx တင်ပါ
- `ip -brief addr && ip route` — IP/CIDR နဲ့ gateway ကို တစ်ခါတည်း ပြတယ်။ Expected output: interface IP ကြောင်းတွေနဲ့ `default via ...` ကြောင်း။ ဒါတွေကို notes ထဲ မှတ်ပါ။ Common failure: မရှိဘူး။
  Parts: `ip -brief addr` = IP အတိုပြ · `&& ip route` = route စာရင်း ပြ
- `sudo ss -tlnp` — Listening port အကုန် process နာမည်နဲ့တကွ ပြတယ်။ Expected output: 22 (sshd), 80 (nginx) အနည်းဆုံး ပါရမယ်။ Port တိုင်းကို notes ထဲ မှတ်ပြီး ဘာအတွက်လဲ ရေးပါ။ Common failure: sudo မပါရင် process နာမည် မပေါ်တတ်ဘူး။
  Parts: `sudo ss -tlnp` = listening TCP port + process
- `curl -I http://127.0.0.1/` — ကိုယ့် server ပေါ်က nginx ကို localhost ကနေ စမ်းတယ်။ Expected output: `HTTP/1.1 200 OK` နဲ့ Server: nginx header။ Common failure: Connection refused ဆိုရင် nginx မတင်ထား/run မနေတာ — `systemctl status nginx` စစ်ပါ။
  Parts: `curl -I` = header ပဲ တောင်းပါ · `http://127.0.0.1/` = localhost web

### Real Life Case

Real life case — server တစ်ခုကို လက်ခံရရှိပြီး ဘာတွေ run နေလဲ မသိဘူး။ `ss -tlnp` တစ်ချက်ရိုက်လိုက်တော့ port တွေ အကုန် ပေါ်လာတယ် — SSH, web, ပြီးတော့ မသိတဲ့ port တစ်ခု အပြင်ကို ဖွင့်ထားတာ တွေ့တယ်။ စစ်ကြည့်တော့ test app တစ်ခု မေ့ပြီး ထားခဲ့တာ။ Network မြေပုံ ဆွဲတတ်တာက လုံခြုံရေး စစ်ဆေးမှုရဲ့ ပထမအဆင့်ပဲ။

---

## Terminal Practice

1. Server IP လိပ်စာတွေ အတိုပြတဲ့ command — Expected: `ip -brief addr` (Hint: ip + addr)
2. Default gateway ကြည့်တဲ့ command — Expected: `ip route` (Hint: ip route)
3. example.com ရဲ့ IP အတိုမေးတဲ့ command — Expected: `dig +short example.com` (Hint: dig +short)
4. MX record မေးတဲ့ command — Expected: `dig +short example.com MX` (Hint: MX ထည့်ပါ)
5. Listening TCP port တွေ process နဲ့တကွ ပြတဲ့ command — Expected: `sudo ss -tlnp` (Hint: ss -tlnp)
6. Web header ပဲ တောင်းတဲ့ command — Expected: `curl -I http://example.com/` (Hint: curl -I)
7. လမ်းကြောင်းက router တွေ ပြတဲ့ command — Expected: `traceroute example.com` (Hint: traceroute)

## Checklist

- [ ] Public/private IP နဲ့ NAT ရှင်းပြတတ်ပြီ
- [ ] CIDR (/24, /32, 0.0.0.0/0) ဖတ်တတ်ပြီ
- [ ] A/CNAME/MX/TXT record ကွာခြားချက် သိပြီ
- [ ] dig နဲ့ DNS အဖြေ + TTL စစ်တတ်ပြီ
- [ ] ss -tlnp နဲ့ listening port စာရင်းချတတ်ပြီ
- [ ] DNS → ping → port → service အစဉ် သိပြီ
- [ ] Lab server network မြေပုံ ဆွဲပြီးပြီ
- [ ] ရလဒ်ကို linux-notes repo ထဲ commit + push လုပ်ပြီးပြီ

---

## Exam Cases

### Case 1

> Case: domain ဖွင့်ရင် site မတက်ဘူး။ DNS လား၊ port လား၊ service လား — အစဉ်လိုက် စစ်ပြ။

dig နဲ့ DNS အဖြေ စစ်ပုံ၊ ping နဲ့ ရောက်လား၊ curl/ss နဲ့ port၊ systemctl status + log နဲ့ service စစ်ပုံ အစဉ်လိုက် စဉ်းစားပါ။

### Case 2

> Case: app က curl http://127.0.0.1:8000/ နဲ့ ရတယ် ဒါပေမယ့် အပြင်က ဖွင့်ရင် မရဘူး။ ဘာဖြစ်နိုင်လဲ။

127.0.0.1 မှာပဲ နားထောင်နေတာ ဖြစ်နိုင်ပုံ ss -tlnp မှာ ဘယ်လို ပေါ်မလဲ၊ firewall ပိတ်ထားတာ ဖြစ်နိုင်ပုံ ခွဲခြားစဉ်းစားပါ။

### Case 3

> Case: DNS record ပြောင်းပြီးတာ နာရီဝက် ရှိပြီ တချို့ user က အဟောင်းပဲ မြင်နေတယ်။ ဘာကြောင့်လဲ။

TTL cache ကို စဉ်းစားပါ။ dig @1.1.1.1 နဲ့ နှိုင်းစစ်ပုံ၊ နောက်တစ်ခါ TTL ကြိုလျှော့ထားပုံ စဉ်းစားပါ။

---

## Cheat Sheet

```bash
ip -brief addr   # IP လိပ်စာတွေ အတိုပြ
ip route   # gateway/route ကြည့်
ping -c 4 example.com   # ရောက်လား စစ်
dig +short example.com   # DNS အဖြေတို
dig example.com   # DNS အသေးစိတ် + TTL
dig +short example.com MX   # email record
dig @1.1.1.1 +short example.com   # Cloudflare DNS ကို တိုက်ရိုက်မေး
sudo ss -tlnp   # listening TCP port + process
sudo ss -ulnp   # listening UDP port
curl -I http://example.com/   # web header တောင်း
traceroute example.com   # လမ်းကြောင်း ကြည့်
hostname -I   # server IP တွေ
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Networking Internals — Bytes, Latency and Failure](#/deep/networking-internals)** — Network ဆိုတာ byte တွေ အချိန်နဲ့ ပြိုင်ရွေ့နေတာပါ — latency ကို ဂဏန်းနဲ့ တွက်တတ်ရင် 'နှေးတယ်' ဆိုတာ ခံစားချက်မဟုတ်တော့ဘဲ တိုင်းတာလို့ရတဲ့ budget ဖြစ်သွားတယ်။
