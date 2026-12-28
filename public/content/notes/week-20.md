# Week 20 Notes — High Availability and DB Replication — Surviving Failures
10 – 16 May 2027 · Load Balancing & HA

## Goal
တစ်နေရာ ပျက်လည်း တစ်စနစ်လုံး မကျအောင်။ ဒီအပတ်မှာ တစ်နေရာ ပျက်လည်း တစ်စနစ်လုံး မကျအောင် design လုပ်တဲ့ high availability (HA) ကို သင်မယ်။ Single point of failure ရှာနည်း၊ failover အလုပ်လုပ်ပုံ၊ DNS-based balancing၊ database replication အခြေခံတွေ ပါမယ်။ Lab က ကိုယ့် VPN စနစ်မှာ SPOF တွေ စာရင်းချပြီး ပြင်ဆင်ချက် ရေးတာပဲ — စာရွက်ပေါ်က လေ့ကျင့်ခန်း ဖြစ်လို့ production ကို ဘာမှ မထိဘူး။ စစ်ဆေးတဲ့ command တွေကိုလည်း ဖတ်ရုံပဲ သုံးပါ၊ production setting မပြင်ပါနဲ့။


---

## Lesson 1 — Single Point of Failure: Find the Weak Link

**Single Point of Failure (SPOF)** ဆိုတာ စနစ်ထဲမှာ တစ်ခုတည်းရှိပြီး အဲဒါ ကျသွားရင် တစ်စနစ်လုံး ကျသွားတဲ့ နေရာပဲ။ ဥပမာ — app server နှစ်လုံး ရှိပေမယ့် database က တစ်လုံးတည်း ဆိုရင် database က SPOF ပဲ။ Load balancer တစ်လုံးတည်း ဆိုရင် LB ကိုယ်တိုင်က SPOF ပဲ။ Server တွေ အများကြီး ရှိပေမယ့် အကုန်လုံးက data center တစ်ခုတည်း၊ power တစ်ခုတည်း၊ network တစ်ခုတည်း ဆိုရင်လည်း SPOF ရှိနေသေးတယ်။ HA design ဆိုတာ ဒီနေရာတွေကို တစ်ခုချင်း ရှာပြီး အရန် ထားတာပဲ။

SPOF ရှာနည်း က **"ဒါ ကျသွားရင် ဘာဖြစ်မလဲ"** ဆိုတဲ့ မေးခွန်းကို အစိတ်အပိုင်းတိုင်းအတွက် မေးတာပဲ။ User ကနေ စပြီး လမ်းကြောင်းအတိုင်း လိုက်ပါ — DNS → CDN/LB → app server → Redis/session → database → file storage → network/power။ အဆင့်တိုင်းမှာ "ဒါ တစ်ခုတည်းလား၊ ကျရင် user က ဘာမြင်ရမလဲ၊ ဘယ်လောက်ကြာမလဲ" လို့ မေးပါ။ အဖြေက "အကုန် ကျမယ်" ဆိုရင် အဲဒါ SPOF ပဲ။ ဒီနည်းက စာရွက်ပေါ်မှာ လုပ်လို့ရပြီး lab ရဲ့ အဓိက လေ့ကျင့်ခန်းပဲ။

**Availability နံပါတ်တွေ** — "99.9% uptime" ဆိုတာ တစ်နှစ်မှာ ကျခွင့် ၈.၇ နာရီ လောက် ရှိတယ် ဆိုတဲ့ အဓိပ္ပာယ်။ 99% ဆိုရင် တစ်နှစ်မှာ ၃.၆၅ ရက် ကျခွင့် ရှိတယ်။ 99.99% (four nines) ဆိုရင် တစ်နှစ်မှာ ၅၂ မိနစ်ပဲ။ Nines တစ်လုံး တိုးတိုင်း ကုန်ကျစရိတ်က အများကြီး တက်တယ် — အရန် server၊ အရန် data center၊ အလိုအလျောက် failover၊ 24/7 စောင့်ကြည့်မှု လိုလာတယ်။ မေးရမှာက "ငါ့ user တွေအတွက် ဘယ်လောက် uptime က တကယ် လိုတာလဲ၊ ဘယ်လောက် ပေးနိုင်လဲ" ဆိုတာပဲ။ VPN service အတွက် server တစ်လုံး ကျရင် user တွေ ချိတ်မရတာ ဖြစ်လို့ အရန်ထားတာ တန်ဖိုးရှိတယ်။

SPOF က hardware တင် မဟုတ်ဘူး — **လူနဲ့ လုပ်ငန်းစဉ်** လည်း SPOF ဖြစ်နိုင်တယ်။ Password ကို လူတစ်ယောက်တည်းက သိတာ၊ backup ကို ဘယ်သူမှ စမ်းမထားတာ၊ deploy လုပ်နည်းကို မှတ်တမ်း မရှိတာ — ဒါတွေလည်း စနစ် ကျစေတယ်။ Backup ရှိပေမယ့် restore စမ်းမထားရင် backup မရှိသလိုပဲ။ HA ဆိုတာ server အရန် ထားရုံတင် မဟုတ်ဘဲ **ပြန်ထူထောင်နည်း (recovery) ကို စမ်းထားပြီး ဖြစ်တာ** လည်း ပါတယ်။

အရေးကြီး သဘောတရား — **redundancy** (အရန် ထားတာ) က SPOF ကို ဖျောက်ပေမယ့် ရှုပ်ထွေးမှု (complexity) တိုးလာတယ်။ အရန် နှစ်ခု ရှိရင် နှစ်ခုလုံး တူညီအောင် ထိန်းရတယ်၊ failover က မှန်မှန် အလုပ်လုပ်လား စမ်းရတယ်၊ နှစ်ခုလုံး တစ်ပြိုင်တည်း ကျတဲ့ အခြေအနေ (ဥပမာ config မှား deploy လုပ်မိတာ) ကိုလည်း စဉ်းစားရတယ်။ ဒါကြောင့် HA ကို အဆင့်လိုက် တည်ဆောက်ရတယ် — အရင် SPOF စာရင်းချ၊ အန္တရာယ် အကြီးဆုံးကနေ စပြင်၊ စမ်းသပ်ပြီးမှ နောက်တစ်ခု။

Real life case — VPN server တစ်လုံးတည်းနဲ့ run နေတုန်းက server ကျသွားရင် user အကုန် ချိတ်မရတော့ဘူး။ Japan နဲ့ Singapore server နှစ်လုံး ထားပြီး subscription link က အလိုလို update ဖြစ်တဲ့ ပုံစံ လုပ်လိုက်တော့ တစ်လုံး ရပ်လိုက်လည်း user တွေက နောက်တစ်လုံးဆီ ရွှေ့သွားတယ် — ဒါက လက်တွေ့ HA ပဲ။ ဒါပေမယ့် subscription service ကိုယ်တိုင်က တစ်နေရာတည်းမှာ ရှိရင် အဲဒါက SPOF အသစ် ဖြစ်နေသေးတယ်။ Lab မှာ ကိုယ့်စနစ်ကို ဒီမျက်လုံးနဲ့ အပြည့်အစုံ စစ်မယ်။

### Commands and Tasks
```bash
dig +short example.com
curl -s -o /dev/null -w "%{http_code} %{time_total}s\n" https://example.com/
uptime && systemctl --failed --no-pager
curl -sI https://example.com/ | head -1
```
- `dig +short example.com` — Domain က ဘယ် IP တွေ ညွှန်းနေလဲ စစ်တယ် — IP တစ်ခုတည်းဆိုရင် အဲဒီနေရာက SPOF ဖြစ်နိုင်တယ် (example.com က ဥပမာ)။ Expected output: IP တစ်ခု ဒါမှမဟုတ် အများကြီး။ Common failure: dig မရှိရင် nslookup သုံးပါ။ Cloudflare နောက်ကဆိုရင် edge IP တွေ မြင်ရမယ်။
- `curl -s -o /dev/null -w "%{http_code} %{time_total}s\n" https://example.com/` — Site က တုံ့ပြန်လား၊ ဘယ်လောက် ကြာလဲ စစ်တဲ့ health check အရိုးရှင်းဆုံးပုံစံ။ Expected output: 200 နဲ့ အချိန်။ Common failure: 000 ပြန်လာရင် ချိတ်မရတာ — DNS/network/server တစ်ခုခု ပြဿနာ။ ဒီလို စစ်ဆေးမှုကို အလိုအလျောက် လုပ်ပေးတာက uptime monitoring ပဲ။
- `uptime && systemctl --failed --no-pager` — Lab server ရဲ့ run နေတဲ့အချိန်နဲ့ fail ဖြစ်နေတဲ့ service တွေ စစ်တယ်။ Expected output: load average ကြောင်းနဲ့ failed unit စာရင်း (မရှိရင် 0 loaded units listed)။ Common failure: failed service ရှိရင် journalctl နဲ့ log ကြည့်ပါ။ Production မှာလည်း ဖတ်ရုံပဲ စစ်ပါ၊ ဘာမှ မပြင်ပါနဲ့။
- `curl -sI https://example.com/ | head -1` — Site က တုံ့ပြန်လား status line ပဲ စစ်တယ် (example.com က ဥပမာ) — uptime monitoring က ဒီလိုပဲ အချိန်မှန် စစ်နေတာ။ Expected output: HTTP/2 200 လို ကြောင်း။ Common failure: ဘာမှ မထွက်ရင် DNS/network/server ပြဿနာ — dig နဲ့ ထပ်စစ်ပါ။

---

## Lesson 2 — Failover: The Backup Takes Over

**Failover** ဆိုတာ အဓိက (primary/active) ကျသွားရင် အရန် (standby/backup) က အလုပ်ကို ဝင်ယူတာပဲ။ ပုံစံ နှစ်မျိုး ရှိတယ် — **active-passive** (တစ်ခုက အလုပ်လုပ်၊ နောက်တစ်ခုက စောင့်နေ၊ ကျမှ ဝင်ယူ) နဲ့ **active-active** (နှစ်ခုလုံး အလုပ်လုပ်နေပြီး တစ်ခုကျရင် ကျန်တစ်ခုက ဝန်အကုန် ယူ)။ Load balancer နောက်က app server တွေက active-active ပုံစံပဲ။ Database replication က ပုံမှန်အားဖြင့် active-passive (primary တစ်ခု၊ replica က စောင့်နေ) ဖြစ်တတ်တယ်။

Failover အလုပ်လုပ်ဖို့ အဆင့် သုံးခု လိုတယ် — ၁) **Detection**: ကျသွားတာ သိရမယ် (health check က စက္ကန့်အနည်းငယ်တိုင်း စစ်နေတာ)၊ ၂) **Decision**: အရန်ကို ဝင်ယူခိုင်းဖို့ ဆုံးဖြတ်ရမယ် (အလိုအလျောက် ဒါမှမဟုတ် လူက)၊ ၃) **Switching**: traffic/data ကို အရန်ဆီ လွှဲရမယ် (LB က server ဖယ်တာ၊ DNS ပြောင်းတာ၊ IP ရွှေ့တာ)။ အဆင့်တစ်ခုခု နှေးရင် failover က ကြာမယ်။ Health check က 30 စက္ကန့်တိုင်း စစ်ရင် ကျတာ သိဖို့ အနည်းဆုံး 30 စက္ကန့် ကြာနိုင်တယ် — ဒါက downtime ရဲ့ အစိတ်အပိုင်းပဲ။

**Health check** က failover ရဲ့ မျက်လုံးပဲ။ LB က backend server တစ်ခုချင်းစီကို အချိန်မှန် တောင်းကြည့်တယ် (ဥပမာ GET /health) — အဖြေမရရင်/500 ပြန်ရင် အဲဒီ server ကို rotation ကနေ ဖယ်လိုက်တယ်၊ ပြန်ကောင်းလာရင် ပြန်ထည့်တယ်။ Health check က ရိုးရှင်းရမယ် — server အသက်ရှင်လား တင် မဟုတ်ဘဲ အလုပ်လုပ်နိုင်လား (database ချိတ်မိလား) ပါ စစ်ရင် ပိုကောင်းပေမယ့် အရမ်း တင်းကျပ်ရင် database ခဏ နှေးတာနဲ့ server အကုန် ဖယ်မိပြီး စနစ်တစ်ခုလုံး ကျသွားနိုင်တယ်။ ချိန်ညှိရတဲ့ အချက်ပဲ။

**Split-brain** ဆိုတဲ့ အန္တရာယ် — network ပြတ်သွားလို့ primary နဲ့ standby က တစ်ယောက်ကို တစ်ယောက် မမြင်ရတော့တဲ့အခါ နှစ်ခုလုံးက "ငါက primary" လို့ ထင်ပြီး data နှစ်နေရာ ကွဲသွားတာ။ ဒါက HA ရဲ့ အဆိုးဆုံး အခြေအနေတွေထဲက တစ်ခုပဲ — data ပျက်စီးနိုင်တယ်။ ကာကွယ်နည်းတွေက — quorum (အများစု သဘောတူမှ primary ဖြစ်ခွင့်)၊ fencing (အဟောင်း primary ကို အတင်း ရပ်ပစ်တာ)၊ witness node (တတိယ ဆုံးဖြတ်သူ)။ အခုအဆင့်မှာ အသေးစိတ် မလိုဘူး၊ ဒီအန္တရာယ် ရှိတယ် ဆိုတာ သိထားရင် လုံလောက်တယ်။

Failover ကို **စမ်းသပ်ထားဖို့** အရေးကြီးတယ်။ အရန် server က ရှိနေပေမယ့် config အဟောင်း ဖြစ်နေတာ၊ data sync မဖြစ်နေတာ၊ failover script က အလုပ်မလုပ်တာ — ဒါတွေက တကယ် ကျတဲ့နေ့မှ သိရင် နောက်ကျပြီ။ Netflix က chaos engineering ဆိုပြီး production မှာ တမင် server တွေ သတ်ကြည့်တဲ့ အလေ့အကျင့် လုပ်တယ်။ ကိုယ့်အဆင့်မှာတော့ lab မှာ server တစ်ခု ရပ်ကြည့်ပြီး traffic က ကျန်တစ်ခုဆီ ရွှေ့သွားလား စမ်းတာက အစပဲ။ မစမ်းထားတဲ့ failover က မရှိသလိုပဲ။

Real life case — server နှစ်လုံး ထားပြီး တစ်လုံး ကျရင် နောက်တစ်လုံးက ဝင်ယူမယ်လို့ ထင်ထားတယ်။ တကယ် ကျတဲ့နေ့မှာ အရန် server က config အဟောင်း ဖြစ်နေပြီး subscription key အသစ်တွေ မရှိလို့ user တချို့ ချိတ်မရဘူး။ Failover က ရှိပေမယ့် sync နဲ့ စမ်းသပ်မှု မရှိခဲ့တာ။ သင်ခန်းစာ — အရန်ထားရုံ မလုံလောက်ဘူး၊ data/config တူညီမှုနဲ့ failover စမ်းသပ်မှုက HA ရဲ့ တစ်ဝက်ပဲ။

### Commands and Tasks
```bash
curl -s http://127.0.0.1:8001/health; echo "exit=$?"
for i in 1 2 3 4; do curl -s http://127.0.0.1:8080/; done
grep -rn "health_check\|max_fails\|fail_timeout" /etc/nginx/ 2>/dev/null || echo "no health check config found"
```
- `curl -s http://127.0.0.1:8001/health; echo "exit=$?"` — Backend instance ရဲ့ health endpoint စစ်ပြီး exit code ကြည့်တယ်။ Expected output: ok နဲ့ exit=0။ Common failure: connection refused ဆိုရင် exit က 7 လို ဖြစ်မယ် — LB က ဒီ server ကို ဖယ်လိုက်သင့်တယ်။ Health check script တွေက ဒီ exit code ကို ကြည့်ပြီး ဆုံးဖြတ်တယ်။
- `for i in 1 2 3 4; do curl -s http://127.0.0.1:8080/; done` — LB ကို လေးခါ တောင်းပြီး အလှည့်ကျ server ပြောင်းလား ကြည့်တယ် (lab nginx LB ရှိရင်)။ Expected output: instance နာမည်/port အလှည့်ကျ ပြောင်းနေတာ။ Common failure: အမြဲ တစ်ခုတည်း ပြန်လာရင် sticky ဖွင့်ထားတာ ဒါမှမဟုတ် backend တစ်ခု ကျပြီး ဖယ်ထားတာ ဖြစ်နိုင်တယ်။
- `grep -rn "health_check\|max_fails\|fail_timeout" /etc/nginx/ 2>/dev/null || echo "no health check config found"` — nginx LB မှာ passive health check setting ရှိလား စစ်တယ်။ Expected output: config ကြောင်း ဒါမှမဟုတ် မတွေ့တဲ့ စာသား။ Common failure: permission ဆိုရင် sudo သုံးပါ။ nginx free version က passive check (fail ဖြစ်မှ ဖယ်) ပဲ ရတယ်၊ active check က commercial/တခြား LB မှာ ရှိတယ်။

---

## Lesson 3 — DNS-Based Balancing and Its Limits

**DNS-based load balancing** ဆိုတာ domain တစ်ခုအတွက် IP အများကြီး ပြန်ပေးပြီး client က တစ်ခုကို ရွေးချိတ်တဲ့ နည်းပဲ။ DNS server က အလှည့်ကျ IP တွေ ပြန်ပေးရင် traffic က server တွေဆီ ပျံ့သွားတယ်။ အားသာချက် — LB သီးခြား မလိုဘူး၊ ရိုးရှင်းတယ်၊ region အလိုက် အနီးဆုံး IP ပြန်ပေးတဲ့ geo-DNS လုပ်လို့ရတယ် (Route 53 လိုမျိုး၊ Week 23)။ ကိုယ့် subscription link က server IP ပြောင်းသွားရင် user တွေ အလိုလို လိုက်ပြောင်းတာက DNS/ subscription update သဘောတရားပဲ။

ဒါပေမယ့် DNS balancing ရဲ့ **ကြီးမားတဲ့ အားနည်းချက်** က caching ပဲ။ DNS အဖြေကို browser/OS/ISP က **TTL** အထိ သိမ်းထားတယ်။ Server တစ်လုံး ကျလို့ DNS record ကို ပြောင်းလိုက်ပေမယ့် TTL မကုန်သေးတဲ့ client တွေက IP အဟောင်းဆီ ဆက်သွားနေမယ်။ TTL ကို 60 စက္ကန့် လို တိုတို ထားရင် မြန်မြန် ပြောင်းပေမယ့် DNS query များလာပြီး တချို့ resolver တွေက TTL ကို လျစ်လျူရှုပြီး ကြာကြာ သိမ်းထားတတ်တယ်။ ဒါကြောင့် DNS failover က စက္ကန့်ပိုင်းမဟုတ်ဘဲ **မိနစ်ပိုင်း** ကြာတတ်တယ်။

နောက်အားနည်းချက် — DNS က server ကျန်းမာလား **မသိဘူး** (health check ပါတဲ့ DNS service မသုံးရင်)။ ကျသွားတဲ့ server ရဲ့ IP ကိုလည်း ဆက်ပြန်ပေးနေမယ်။ Route 53 health check လိုမျိုး service တွေက server ကို စစ်နေပြီး ကျရင် DNS အဖြေကနေ ဖယ်ပေးတယ် — ဒါက DNS failover ကို အလုပ်ဖြစ်စေတယ်။ ဒါပေမယ့် TTL caching ပြဿနာက ကျန်နေသေးတယ်။ ဒါကြောင့် အရေးကြီး စနစ်တွေက LB (စက္ကန့်ပိုင်း failover) နဲ့ DNS (region အဆင့် failover) ကို ပေါင်းသုံးတယ်။

**Anycast** ဆိုတဲ့ နောက်တစ်နည်း ရှိသေးတယ် — IP တစ်ခုတည်းကို နေရာအများကြီးက ကြေညာထားပြီး network routing က အနီးဆုံး နေရာဆီ ပို့ပေးတာ။ Cloudflare edge က ဒီနည်းကို သုံးတယ် — domain ရဲ့ IP က တစ်ခုတည်း ထင်ရပေမယ့် တကယ်က ကမ္ဘာအနှံ့ server တွေက ဖြေနေတာ။ နေရာတစ်ခု ကျရင် routing က တခြားနေရာဆီ အလိုလို ရွှေ့သွားတယ်။ အခုအဆင့်မှာ အသေးစိတ် မလိုဘူး၊ CDN က ဘာကြောင့် မြန်ပြီး ခံနိုင်ရည် ရှိလဲ ဆိုတဲ့ အဖြေရဲ့ အစိတ်အပိုင်း ဆိုတာ သိထားပါ။

လက်တွေ့ ရွေးချယ်မှု — server နှစ်လုံး တစ်နေရာတည်းမှာ ဆိုရင် LB သုံးပါ (health check နဲ့ မြန်တဲ့ failover)။ Region နှစ်ခု ခွဲထားရင် DNS-based (geo/health-check) နဲ့ region ရွေးပြီး region အတွင်းမှာ LB သုံးပါ။ VPN လိုမျိုး client က subscription link ကနေ server စာရင်း ယူတဲ့ စနစ်မှာ client-side failover (app က server တစ်ခု မရရင် နောက်တစ်ခု စမ်းတာ) ကလည်း အရေးကြီးတယ်။ နည်းလမ်းတိုင်းရဲ့ failover အချိန်ကို သိထားပါ — စက္ကန့်၊ မိနစ်၊ နာရီ ကွာတယ်။

Real life case — server IP ပြောင်းပြီး DNS update လုပ်လိုက်တယ်၊ ဒါပေမယ့် user တချို့က နာရီပိုင်းကြာအောင် server အဟောင်းဆီ သွားနေတုန်းပဲ။ အကြောင်းက DNS TTL ကို 86400 (တစ်ရက်) ထားထားပြီး ISP resolver တွေက အဖြေအဟောင်းကို သိမ်းထားတာ။ သင်ခန်းစာ — IP ပြောင်းဖို့ စီစဉ်ထားရင် ရက်အနည်းငယ် ကြိုပြီး TTL ကို တိုအောင် (300 စက္ကန့်) လျှော့ထားပါ၊ ပြောင်းပြီးမှ ပြန်တိုးပါ။ ဒါက DNS ပြောင်းလဲမှုတိုင်းရဲ့ စံ လုပ်ငန်းစဉ်ပဲ။

### Commands and Tasks
```bash
dig example.com
dig +short example.com @8.8.8.8
getent hosts example.com
nslookup example.com
```
- `dig example.com` — Domain ရဲ့ DNS အဖြေ အပြည့်အစုံ ကြည့်တယ် — TTL နံပါတ် ပါတယ်။ Expected output: ANSWER SECTION မှာ domain TTL IN A IP ကြောင်း။ Common failure: အဖြေ မရှိရင် domain/record မရှိတာ ဒါမှမဟုတ် DNS ပြဿနာ။ TTL က ဘယ်လောက် ကျန်သေးလဲ ဆိုတာ ဒီနံပါတ်က ပြတယ်။
- `dig +short example.com @8.8.8.8` — Google DNS (8.8.8.8) ကို တိုက်ရိုက် မေးပြီး ကိုယ့် ISP cache နဲ့ မတူလား နှိုင်းကြည့်တယ်။ Expected output: IP စာရင်း။ Common failure: network က DNS port ပိတ်ထားရင် timeout ဖြစ်မယ်။ DNS ပြောင်းပြီးရင် resolver အမျိုးမျိုးကနေ စစ်တာ အလေ့အကျင့်ကောင်းပဲ။
- `getent hosts example.com` — OS က domain ကို ဘယ် IP လို့ မြင်နေလဲ စစ်တယ် — /etc/hosts နဲ့ DNS cache အပါအဝင်။ Expected output: IP နဲ့ domain ကြောင်း။ Common failure: ဘာမှ မထွက်ရင် OS က resolve မလုပ်နိုင်တာ။ dig နဲ့ getent အဖြေ မတူရင် local cache/hosts file ကြောင့် ဖြစ်နိုင်တယ်။
- `nslookup example.com` — Domain ရဲ့ DNS အဖြေကို dig မရှိတဲ့နေရာမှာ စစ်တယ်။ Expected output: server နဲ့ address ကြောင်းတွေ။ Common failure: NXDOMAIN ဆိုရင် domain/record မရှိတာ။ dig က ပိုအသေးစိတ် ပြတယ်။

---

## Lesson 4 — DB Replication: Primary, Replica and Lag

**Database replication** ဆိုတာ database တစ်ခုရဲ့ data ကို နောက်တစ်လုံးဆီ အဆက်မပြတ် ကူးပေးနေတာပဲ။ အဓိက ပုံစံက **primary-replica** (အရင်က master-slave လို့ ခေါ်တယ်) — **primary** က write (ရေးတာ) အားလုံး လက်ခံတယ်၊ **replica** တွေက primary ရဲ့ ပြောင်းလဲမှုတွေကို ကူးယူပြီး read (ဖတ်တာ) တွေ ဖြေပေးတယ်။ App က write ကို primary ဆီ၊ read ကို replica ဆီ ပို့ရင် primary ရဲ့ ဝန် လျော့သွားတယ် — website အများစုက read များပြီး write နည်းလို့ ဒါက အလုပ်ဖြစ်တယ်။

အလုပ်လုပ်ပုံ အတွင်းပိုင်း — primary မှာ data ပြောင်းတိုင်း **write-ahead log (WAL)/binlog** ဆိုတဲ့ မှတ်တမ်းထဲ အရင် ရေးတယ်။ Replica က အဲဒီ log ကို ဆက်တိုက် ဖတ်ပြီး ကိုယ့်ဆီမှာ အစဉ်လိုက် ပြန်လုပ်တယ် (replay)။ ဒါကြောင့် replica က primary ရဲ့ နောက်ကို အမြဲ လိုက်နေပြီး ခဏတာ နောက်ကျနေနိုင်တယ် — ဒါကို **replication lag** လို့ ခေါ်တယ်။ ပုံမှန်အားဖြင့် millisecond/စက္ကန့်ပိုင်း ပဲ ဖြစ်ပေမယ့် primary အလုပ်များရင် lag က မိနစ်ပိုင်း ဖြစ်သွားနိုင်တယ်။

Lag ကြောင့် ဖြစ်တဲ့ ပြဿနာ — user က profile ပြင်လိုက်တယ် (write က primary ဆီ)၊ ချက်ချင်း page refresh လုပ်တော့ read က replica ဆီ ရောက်ပြီး အဟောင်း မြင်ရတယ် (replica က မကူးရသေးဘူး)။ ဒါကို **read-your-writes** ပြဿနာ လို့ ခေါ်တယ်။ ဖြေရှင်းနည်းတွေက — ကိုယ် ရေးပြီးခါစ data ကို primary ကနေ ဖတ်တာ၊ lag ကို စောင့်ကြည့်ပြီး lag များရင် replica ကို rotation က ဖယ်တာ၊ ဒါမှမဟုတ် user ကို "ခဏစောင့်ပါ" လို့ design လုပ်တာ။ ဒါက eventual consistency ရဲ့ လက်တွေ့ ပုံစံပဲ — data က နောက်ဆုံးမှာ တူညီသွားမယ်၊ ချက်ချင်း မဟုတ်ဘူး။

**Synchronous vs asynchronous replication** — async က primary က replica ကို မစောင့်ဘဲ write အောင်မြင်တယ်လို့ တန်းဖြေတယ် (မြန်တယ်၊ ဒါပေမယ့် primary ကျသွားရင် replica ဆီ မရောက်သေးတဲ့ write တွေ ပျောက်နိုင်တယ်)။ Sync က replica က လက်ခံပြီးမှ အောင်မြင်တယ်လို့ ဖြေတယ် (data မပျောက်ဘူး၊ ဒါပေမယ့် နှေးပြီး replica ကျရင် write ပါ ရပ်သွားနိုင်တယ်)။ အများစုက async ကို သုံးပြီး lag ကို စောင့်ကြည့်တယ်။ ပိုက်ဆံနဲ့ ဆိုင်တဲ့ data ဆိုရင် sync ဒါမှမဟုတ် အနည်းဆုံး semi-sync ကို စဉ်းစားရတယ်။

Replica က backup **မဟုတ်ဘူး** ဆိုတာ အရေးကြီးတယ်။ Primary မှာ data ကို မှားဖျက်လိုက်ရင် (DELETE မှားရိုက်မိတာ) အဲဒီ ဖျက်မှုက replica ဆီ ချက်ချင်း ကူးသွားတယ် — replica ကလည်း ပျက်သွားတယ်။ Backup က အချိန်တစ်ခုက data ကို သီးခြား သိမ်းထားပြီး ပြန်ယူလို့ရတာ၊ replication က လက်ရှိ data ကို ကူးထားတာ။ နှစ်ခုလုံး လိုတယ် — replication က HA/scale အတွက်၊ backup က အမှား/ပျက်စီးမှုက ပြန်ထူထောင်ဖို့။ ဒီ ကွာခြားချက်ကို exam မှာရော အလုပ်မှာရော မရောပါနဲ့။

Real life case — website က read များလာလို့ replica တစ်လုံး ထပ်ထည့်ပြီး read တွေကို replica ဆီ ပို့လိုက်တယ်။ Primary load ကျသွားတယ်။ ဒါပေမယ့် user တွေက "post တင်ပြီးရင် ချက်ချင်း မပေါ်ဘူး" လို့ complaint လာတယ် — replication lag ကြောင့် replica က နောက်ကျနေတာ။ ပြင်နည်းက post တင်ပြီးခါစ user ရဲ့ read ကို ခဏ primary ကနေ ဖတ်ခိုင်းတာနဲ့ lag monitoring ထည့်တာပဲ။ နောက်တစ်မျိုး — admin က primary မှာ table မှားဖျက်မိတော့ replica မှာပါ ပျောက်သွားပြီး backup ကနေပဲ ပြန်ယူရတယ်။ Replication ≠ backup ဆိုတဲ့ သင်ခန်းစာ။

### Commands and Tasks
```bash
psql "host=127.0.0.1 dbname=app user=readonly" -c "SELECT pg_is_in_recovery();"
redis-cli INFO replication | head -10
ls -lh ~/backups/ 2>/dev/null || echo "no backup folder found"
pg_isready -h 127.0.0.1 -p 5432
```
- `psql "host=127.0.0.1 dbname=app user=readonly" -c "SELECT pg_is_in_recovery();"` — PostgreSQL က primary လား replica (recovery mode) လား စစ်တဲ့ ဥပမာ command။ Expected output: f (false = primary) ဒါမှမဟုတ် t (true = replica)။ Common failure: psql မရှိရင်/ချိတ်မရရင် ဒါက ဥပမာ command ပဲ — ကိုယ့် DB အမျိုးအစားအလိုက် command ကွဲတယ်။ Password ကို command ထဲ မထည့်ပါနဲ့။
- `redis-cli INFO replication | head -10` — Redis replication အခြေအနေ ကြည့်တယ် (lab Redis မှာ) — role:master/slave၊ connected replicas ပြတယ်။ Expected output: role ကြောင်းနဲ့ replica အရေအတွက်။ Common failure: Redis မ run ရင် connection error — Week 19 lab အတိုင်း အရင် စ ပါ။ DB replication သဘောတရားကို Redis နဲ့ အလွယ်တကူ စမ်းမြင်နိုင်တယ်။
- `ls -lh ~/backups/ 2>/dev/null || echo "no backup folder found"` — Backup folder ရှိလား၊ နောက်ဆုံး backup က ဘယ်တုန်းကလဲ စစ်တယ်။ Expected output: backup file စာရင်း ဒါမှမဟုတ် မတွေ့တဲ့ စာသား။ Common failure: folder မရှိရင် backup စနစ် မရှိသေးတာ — replication ရှိလည်း backup သီးခြား လိုတယ် ဆိုတာ သတိရပါ။
- `pg_isready -h 127.0.0.1 -p 5432` — PostgreSQL database က connection လက်ခံနေလား စစ်တဲ့ ဥပမာ command။ Expected output: accepting connections။ Common failure: no response ဆိုရင် DB မ run တာ ဒါမှမဟုတ် port ပိတ်နေတာ။ Health check script တွေက ဒီလိုမျိုး စစ်တယ်။

---

## Lesson 5 — Guided Lab: SPOF Audit of Your Own System

ဒီ lab က စာရွက်ပေါ်က လေ့ကျင့်ခန်းပဲ — **production ကို ဘာမှ မပြင်ပါနဲ့၊ ဖတ်ရုံ စစ်ဆေးရုံပဲ** လုပ်ပါ။ Prerequisite က ကိုယ့် VPN စနစ်ရဲ့ အစိတ်အပိုင်းတွေကို သိထားဖို့ပဲ — domain/DNS၊ subscription frontend၊ subscription service၊ VPN server တွေ၊ database/key စာရင်း၊ Cloudflare၊ VPS provider။ မသိတဲ့ အပိုင်းရှိရင် "မသိ" လို့ ရေးထားပါ — အဲဒါကိုယ်တိုင်က အန္တရာယ် တစ်ခုပဲ။

အဆင့် ၁ — **မြေပုံဆွဲပါ**။ User ကနေ စပြီး လမ်းကြောင်းအတိုင်း အစိတ်အပိုင်းတွေ စာရင်းချပါ။ ဥပမာ — user app → subscription link (frontend) → subscription service (VPS) → key database/file → VPN server (Singapore/Japan) → internet။ အစိတ်အပိုင်းတိုင်းအတွက် ဘယ်မှာ run နေလဲ၊ ဘယ်သူက ထိန်းလဲ ရေးပါ။

အဆင့် ၂ — **SPOF မေးခွန်း မေးပါ**။ အစိတ်အပိုင်းတိုင်းအတွက် "ဒါ ကျသွားရင် user က ဘာဖြစ်မလဲ၊ ဘယ်လောက် ကြာမလဲ၊ ဘယ်လို သိမလဲ (monitoring ရှိလား)၊ ဘယ်လို ပြန်ထူမလဲ" လို့ ဖြေပါ။ အဖြေက "user အကုန် ချိတ်မရ" ဆိုရင် အနီ၊ "user တချို့ ထိခိုက်" ဆိုရင် အဝါ၊ "ဘာမှ မဖြစ်" ဆိုရင် အစိမ်း လို့ အမှတ်ပေးပါ။ DNS TTL၊ backup/restore စမ်းထားလား၊ password က လူတစ်ယောက်တည်း သိလား ဆိုတာတွေပါ ထည့်စစ်ပါ။

အဆင့် ၃ — **ပြင်ဆင်ချက် ရေးပါ**။ အနီ အဆင့်တွေအတွက် ပြင်နည်း၊ ကုန်ကျစရိတ်၊ ဦးစားပေး အစဉ် ရေးပါ။ ဥပမာ — subscription service ကို ဒုတိယနေရာမှာ အရန် ထားတာ၊ key database ကို backup အလိုအလျောက် လုပ်ပြီး restore စမ်းတာ၊ uptime monitoring နဲ့ alert ထားတာ၊ DNS TTL လျှော့ထားတာ။ အကုန်လုံး တစ်ခါတည်း မပြင်ပါနဲ့ — အန္တရာယ် အကြီးဆုံး + ကုန်ကျစရိတ် အနည်းဆုံး ကနေ စပါ။

အဆင့် ၄ — **မှတ်တမ်းတင်ပါ**။ Audit ရလဒ်ကို linux-notes repo ထဲ ရေးပြီး commit လုပ်ပါ — ဒါပေမယ့် **တကယ့် IP/domain/secret တွေ မထည့်ပါနဲ့**၊ sanitized ဥပမာ (example.com၊ 203.0.113.10) ပဲ သုံးပါ။ Repo က private ဖြစ်ပေမယ့် အလေ့အကျင့်ကောင်းအဖြစ် secret ကို repo ထဲ လုံးဝ မထည့်ပါနဲ့။ ဒီ audit ကို သုံးလတစ်ခါ ပြန်လုပ်ပါ — စနစ် ပြောင်းတိုင်း SPOF အသစ်တွေ ပေါ်လာတတ်တယ်။

Real life case — exam case က "production server တစ်လုံးတည်း ကျသွားရင် user တွေ ဘာဖြစ်မလဲ" ဆိုတဲ့ မေးခွန်းပဲ။ ဒီ lab က အဲဒီမေးခွန်းကို ကိုယ့်စနစ်အမှန်နဲ့ ဖြေကြည့်တာပဲ။ Server နှစ်လုံး ရှိတာက အစပဲ — subscription service၊ DNS၊ key data၊ monitoring၊ backup restore အထိ စစ်မှ တကယ့် HA ပုံ ပေါ်လာတယ်။ ဒီစာရင်းက နောက် အပတ်တွေ (cloud/Kubernetes) မှာ design လုပ်တဲ့အခါ အခြေခံ ဖြစ်လာမယ်။

### Commands and Tasks
```bash
dig +short example.com && dig example.com | grep -A2 "ANSWER SECTION"
curl -s -o /dev/null -w "%{http_code}\n" https://example.com/
ls -lt ~/backups/ 2>/dev/null | head -5 || echo "no backups found - audit finding"
git -C ~/linux-notes status --short
tar -tzf ~/backups/backup.tar.gz | head
```
- `dig +short example.com && dig example.com | grep -A2 "ANSWER SECTION"` — ကိုယ့် domain (ဥပမာ example.com နေရာမှာ ကိုယ့် domain အစစ် သုံးပါ၊ မှတ်တမ်းထဲတော့ sanitized ရေးပါ) ရဲ့ IP နဲ့ TTL စစ်တယ်။ Expected output: IP စာရင်းနဲ့ TTL နံပါတ်။ Common failure: TTL က 86400 လို ရှည်နေရင် DNS ပြောင်းရင် တစ်ရက် ကြာနိုင်တယ် — audit ထဲ မှတ်ထားပါ။
- `curl -s -o /dev/null -w "%{http_code}\n" https://example.com/` — Subscription frontend/site က တုံ့ပြန်လား စစ်တယ် (ဖတ်ရုံပဲ)။ Expected output: 200။ Common failure: 000/5xx ဆိုရင် တစ်ခုခု ပြဿနာ — audit ထဲ မှတ်ပြီး monitoring လိုလား စဉ်းစားပါ။ Production ကို load test မလုပ်ပါနဲ့၊ တစ်ခါ တောင်းရုံပဲ။
- `ls -lt ~/backups/ 2>/dev/null | head -5 || echo "no backups found - audit finding"` — Backup နောက်ဆုံး ဘယ်တုန်းက လုပ်ထားလဲ စစ်တယ်။ Expected output: ရက်စွဲအလိုက် file စာရင်း။ Common failure: backup မတွေ့ရင် အဲဒါက audit ရဲ့ အနီအဆင့် တွေ့ရှိချက်ပဲ — backup + restore စမ်းဖို့ စီစဉ်ပါ။
- `git -C ~/linux-notes status --short` — Audit မှတ်တမ်း ရေးပြီးရင် linux-notes repo အခြေအနေ စစ်တယ်။ Expected output: ပြောင်းထားတဲ့ file စာရင်း။ Common failure: repo path မတူရင် ကိုယ့် path နဲ့ အစားထိုးပါ။ Commit မလုပ်ခင် secret/IP အစစ် ပါမပါ အရင် စစ်ပါ။
- `tar -tzf ~/backups/backup.tar.gz | head` — Backup file ထဲမှာ ဘာတွေ ပါလဲ မဖွင့်ဘဲ စာရင်းကြည့်တယ် — backup အလုပ်လုပ်လား စစ်တဲ့ အဆင့်တစ်ခု။ Expected output: file နာမည်စာရင်း အစပိုင်း။ Common failure: file မရှိရင်/ပျက်နေရင် error ပြမယ် — အဲဒါက audit တွေ့ရှိချက်ပဲ။ Path က ဥပမာ။

---

## Extra Notes and Lab Details
### Availability Table
| Uptime | တစ်နှစ်မှာ ကျခွင့် | တစ်လမှာ ကျခွင့် |
|---|---|---|
| 99% | ၃.၆၅ ရက် | ၇.၂ နာရီ |
| 99.9% | ၈.၇ နာရီ | ၄၃ မိနစ် |
| 99.99% | ၅၂ မိနစ် | ၄.၃ မိနစ် |
| 99.999% | ၅.၂ မိနစ် | ၂၆ စက္ကန့် |

### SPOF Audit Template
အစိတ်အပိုင်းတိုင်းအတွက် ဒီဇယားကို ဖြည့်ပါ (sanitized ဥပမာပဲ သုံးပါ — တကယ့် IP/domain/secret မထည့်ရ)။

| အစိတ်အပိုင်း | ဘယ်မှာ run | ကျရင် user ဘာဖြစ် | သိနိုင်မယ့် monitoring | ပြန်ထူနည်း + ကြာချိန် | အဆင့် (နီ/ဝါ/စိမ်း) |
|---|---|---|---|---|---|
| DNS | ဥပမာ Cloudflare | | | | |
| Subscription frontend | ဥပမာ Vercel | | | | |
| Subscription service | ဥပမာ VPS တစ်လုံး | | | | |
| Key database/file | ဥပမာ local file | | | | |
| VPN server A | ဥပမာ Singapore | | | | |
| VPN server B | ဥပမာ Japan | | | | |
| Backup | ဥပမာ မရှိ/ရှိတယ် | | | restore စမ်းထားလား | |
| Password/secret | လူတစ်ယောက်တည်း သိ | | | | |

### Audit Steps Checklist
1. User လမ်းကြောင်း မြေပုံဆွဲ — DNS → frontend → service → data → VPN server
2. အစိတ်အပိုင်းတိုင်း "ဒါ ကျရင် ဘာဖြစ်မလဲ" မေး၊ နီ/ဝါ/စိမ်း အမှတ်ပေး
3. `dig +short <domain>` + TTL စစ် — TTL ရှည်ရင် DNS ပြောင်းရင် ကြာမယ်
4. Backup ရှိလား၊ နောက်ဆုံးက ဘယ်တုန်းကလဲ၊ restore စမ်းထားလား စစ်
5. Monitoring/alert ရှိလား — ကျရင် ဘယ်လို သိမလဲ
6. အနီအဆင့်တွေအတွက် ပြင်နည်း + ကုန်ကျစရိတ် + ဦးစားပေး အစဉ် ရေး
7. Sanitized မှတ်တမ်းကို linux-notes ထဲ commit + push (secret မထည့်ရ)
8. သုံးလတစ်ခါ audit ပြန်လုပ်

### Failover Time Comparison
| နည်းလမ်း | Failover ကြာချိန် | မှတ်ချက် |
|---|---|---|
| LB health check | စက္ကန့်ပိုင်း | Backend ဖယ်ပြီး ကျန်တစ်ခုဆီ ပို့ |
| DNS failover | မိနစ်ပိုင်း | TTL cache ကြောင့် နှေး |
| Client-side (app) | စက္ကန့်–မိနစ် | App က နောက် server စမ်း |
| Manual (လူက ပြင်) | မိနစ်–နာရီ | Monitoring + မှတ်တမ်း လိုတယ် |

---

## Exam Cases
> Case: Production server တစ်လုံးတည်း ကျသွားရင် မင်းရဲ့ user တွေ ဘာဖြစ်မလဲ။ ဘယ်လို ကာကွယ်မလဲ။

User လမ်းကြောင်းအတိုင်း အစိတ်အပိုင်းတွေ စဉ်းစားပါ — DNS၊ frontend၊ subscription service၊ key data၊ VPN server။ တစ်ခုချင်း ကျရင် ဘာဖြစ်မလဲ၊ monitoring က ဘယ်လို သိမလဲ၊ failover က အလိုအလျောက်လား လူက လုပ်ရမလား စဉ်းစားပါ။ အရန် server၊ backup/restore စမ်းထားမှု၊ DNS TTL၊ ကုန်ကျစရိတ်နဲ့ ဦးစားပေး အစဉ် စဉ်းစားပါ။

> Case: Database replica ထည့်ပြီးမှ user တွေ ကိုယ် တင်ထားတဲ့ post ကို ချက်ချင်း မမြင်ရဘူးလို့ ပြောတယ်။ ဘာကြောင့်လဲ၊ ဘယ်လို ပြင်မလဲ?

Replication lag ကို စဉ်းစားပါ — write က primary၊ read က replica ဆိုရင် lag အတွင်း အဟောင်း မြင်ရတယ်။ Lag ကို တိုင်းပုံ၊ ကိုယ် ရေးပြီးခါစ read ကို primary က ဖတ်ခိုင်းပုံ၊ lag များရင် replica ဖယ်ပုံ စဉ်းစားပါ။ Eventual consistency ကို user experience နဲ့ ချိန်ညှိပုံ စဉ်းစားပါ။

> Case: Load balancer တစ်လုံးတည်း တင်ထားပြီး backend server သုံးလုံး ရှိတယ်။ ဒါ HA ဖြစ်ပြီလား?

LB ကိုယ်တိုင်က SPOF ဖြစ်နေလား စဉ်းစားပါ။ LB အရန် နှစ်လုံး (active-passive + virtual IP) ဒါမှမဟုတ် cloud managed LB သုံးပုံ စဉ်းစားပါ။ Backend တွေ stateless ဖြစ်လား၊ session/file state က ဘယ်မှာလဲ၊ database/Redis က SPOF ဖြစ်နေသေးလား စဉ်းစားပါ။

---

## Cheat Sheet
```bash
dig +short example.com   # Domain IP စာရင်း စစ် (SPOF လား)
dig example.com   # DNS TTL အပါအဝင် အပြည့်အစုံ ကြည့်
dig +short example.com @8.8.8.8   # Google DNS ကနေ စစ် (ISP cache ရှောင်)
getent hosts example.com   # OS က မြင်တဲ့ IP စစ်
curl -s -o /dev/null -w "%{http_code}\n" https://example.com/   # Health check အရိုးရှင်းဆုံး
curl -s http://127.0.0.1:8001/health; echo "exit=$?"   # Backend health + exit code
systemctl --failed --no-pager   # Fail ဖြစ်နေတဲ့ service တွေ စစ်
redis-cli INFO replication | head -10   # Redis replication အခြေအနေ
ls -lt ~/backups/ | head -5   # Backup နောက်ဆုံး ဘယ်တုန်းကလဲ စစ်
for i in 1 2 3 4; do curl -s http://127.0.0.1:8080/; done   # LB အလှည့်ကျ ပို့လား စမ်း
grep -rn "max_fails" /etc/nginx/   # nginx passive health check setting စစ်
uptime   # Run နေတဲ့အချိန် + load ကြည့်
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Data Systems in Depth — Storage, CAP and Scale](#/deep/data-systems)** — Database ရွေးတာက B-Tree vs LSM လို storage mechanism ကနေ စဉ်းစားရတယ်။ Scale ကိစ္စတိုင်းကို ဂဏန်းနဲ့ တွက်ကြည့်တဲ့ အလေ့အကျင့်က senior နဲ့ junior ကွာခြားချက်ပါ။
