# Week 18 Notes — Scaling Problems — What Breaks When You Add Servers
26 Apr – 2 May 2027 · Load Balancing & HA

## Goal
Server တိုးလိုက်ရင် ဘာတွေ ပျက်တတ်လဲ ကြိုသိထား။ ဒီအပတ်မှာ server တစ်လုံးကနေ နှစ်လုံး၊ သုံးလုံး တိုးလိုက်ရင် ဘာတွေ ပျက်တတ်လဲ ကြိုသင်မယ်။ Load balancer တင်လိုက်တာနဲ့ အကုန် ကောင်းသွားတာ မဟုတ်ဘူး — login session ပြုတ်ကျတာ၊ upload ထားတဲ့ file ပျောက်တာ၊ counter နံပါတ် ခုန်နေတာတွေ ဖြစ်တတ်တယ်။ အပတ်ကုန်ရင် stateful/stateless ခွဲတတ်၊ session ပြဿနာ ဖြေရှင်းနည်းတွေ သိ၊ app ကို scale လုပ်လို့ရအောင် design စဉ်းစားတတ်ရမယ်။ Lab က $1/month lab VPS ပေါ်မှာပဲ လုပ်ပါ — production VPN server မှာ စမ်းသပ်တာ လုံးဝ မလုပ်ရ။


---

## Lesson 1 — Why Adding Servers Breaks Your App

အရင် အခြေခံကို ပြန်စဉ်းစားပါ။ Server တစ်လုံးတည်းမှာ app run နေရင် အရာအားလုံး အဲဒီတစ်လုံးထဲမှာပဲ ရှိတယ် — login session လည်း သူ့ memory/disk ထဲမှာ၊ upload file လည်း သူ့ disk ပေါ်မှာ၊ database လည်း သူ့ဆီမှာ။ ဒါကို **single server** ပုံစံလို့ ခေါ်ပြီး စစချင်းမှာ အရမ်းလွယ်တယ်။ ဒါပေမယ့် user များလာလို့ server က မနိုင်တော့ရင် ရွေးစရာ နှစ်ခုရှိတယ် — **vertical scaling** (server ကို ပိုကြီးအောင် upgrade လုပ်တာ၊ RAM/CPU တိုးတာ) နဲ့ **horizontal scaling** (server အလုံးရေ တိုးပြီး load balancer နောက်မှာ ထားတာ)။ Vertical က လွယ်ပေမယ့် အကန့်အသတ်ရှိပြီး တစ်လုံးတည်း ကျရင် အကုန်ကျတယ်။ Horizontal က အများကြီး တိုးလို့ရပေမယ့် ဒီအပတ်သင်မယ့် ပြဿနာတွေ ပါလာတယ်။

**State** ဆိုတာ app က မှတ်ထားရတဲ့ အချက်အလက်ပဲ — ဘယ်သူ login ဝင်ထားလဲ၊ shopping cart ထဲမှာ ဘာရှိလဲ၊ upload လုပ်ထားတဲ့ ပုံ ဘယ်မှာလဲ၊ counter က ဘယ်လောက် ရောက်ပြီလဲ။ **Stateful app** က အဲဒီ state ကို ကိုယ့် server ရဲ့ memory ဒါမှမဟုတ် disk ထဲမှာ သိမ်းထားတယ်။ **Stateless app** ကတော့ ကိုယ့်ဆီမှာ ဘာမှ မမှတ်ထားဘူး — request တိုင်းမှာ လိုတဲ့ အချက်အလက် ပါလာတယ် ဒါမှမဟုတ် အပြင် shared store (database/Redis) ကနေ ဖတ်တယ်။ ဒီ ကွာခြားချက်က scaling ရဲ့ အဓိက အချက်ပဲ။

ဘာကြောင့် ပျက်တာလဲ ဆိုတော့ load balancer က request တွေကို server တွေဆီ **အလှည့်ကျ (round-robin)** ပို့လို့ပဲ။ User ရဲ့ ပထမ request က Server A ဆီ ရောက်ပြီး session က A ရဲ့ memory ထဲ သိမ်းသွားတယ်။ နောက် request က Server B ဆီ ရောက်သွားရင် B က အဲဒီ session ကို မသိဘူး — user က login မဝင်ရသေးသလို ဖြစ်သွားတယ်။ App က မှားတာ မဟုတ်ဘူး၊ **state က server တစ်လုံးထဲမှာ ပိတ်မိနေတာ**။ ဒါကို နားလည်ရင် ဖြေရှင်းနည်းတွေက ရှင်းလာမယ် — state ကို အပြင်ထုတ်တာ ဒါမှမဟုတ် user ကို server တစ်ခုတည်းဆီ အမြဲ ပို့တာ။

ဥပမာနဲ့ စဉ်းစားပါ — ဆိုင်တစ်ဆိုင်မှာ ကောင်တာ တစ်ခုတည်းရှိရင် ဝန်ထမ်းက ဖောက်သည်ကို မှတ်မိတယ်။ ကောင်တာ သုံးခု ဖွင့်လိုက်ပြီး ဖောက်သည်က ကောင်တာ တစ်ခုမှာ မှာထားတာကို နောက်ကောင်တာက ဝန်ထမ်းက မသိရင် ပြဿနာ တက်တယ်။ ဖြေရှင်းနည်းက နှစ်မျိုးပဲ — ဖောက်သည်တိုင်းကို ကောင်တာတစ်ခုတည်းဆီ အမြဲ ပို့တာ (sticky) ဒါမှမဟုတ် မှာထားတာတွေကို ဝန်ထမ်းအကုန် မြင်ရတဲ့ စာအုပ်ကြီးထဲ ရေးထားတာ (shared store)။ Web app မှာလည်း အတိအကျ ဒါပဲ။

သတိထားရမှာက — scaling ပြဿနာတွေက **server တိုးတဲ့နေ့မှ ပေါ်လာတာ**။ Server တစ်လုံးတည်းတုန်းက အကုန် အလုပ်လုပ်နေတော့ ဘယ်သူမှ သတိမထားမိဘူး။ ဒါကြောင့် production မှာ LB တင်ပြီးမှ user တွေ login ပြုတ်ကျတဲ့ exam case လိုမျိုး ဖြစ်တာ။ ကောင်းတဲ့ အလေ့အကျင့်က app စရေးကတည်းက "ဒီ state က server နှစ်လုံး ဖြစ်သွားရင် ဘာဖြစ်မလဲ" လို့ မေးတတ်တာပဲ။ ဒီအပတ် lab မှာ ပြဿနာကို တမင် ဖြစ်အောင်လုပ်ပြီး ကိုယ်တိုင် ပြင်ကြည့်မယ်။

Real life case — online shop တစ်ခုက sale day မှာ user များလာလို့ server နှစ်လုံး တိုးပြီး LB တင်လိုက်တယ်။ ချက်ချင်း complaint တွေ ဝင်လာတယ် — cart ထဲ ပစ္စည်းထည့်လိုက် ပျောက်လိုက်၊ login ဝင်လိုက် ပြုတ်ကျလိုက်။ Server တွေက ကောင်းနေတယ်၊ CPU လည်း မပြည့်ဘူး။ ပြဿနာက app က session နဲ့ cart ကို server memory ထဲမှာ သိမ်းထားတာမို့ request က တခြား server ရောက်တိုင်း state ပျောက်နေတာ။ သင်ခန်းစာ — **scale မလုပ်ခင် state ဘယ်မှာ ရှိလဲ အရင် စစ်ပါ**။

### Commands and Tasks
```bash
hostname
curl -s http://127.0.0.1:8001/
ss -tlnp | grep -E '8001|8002'
```
- `hostname` — ကိုယ် ဘယ် machine ပေါ်မှာ ရှိလဲ အရင် စစ်ပါ။ Lab လုပ်မယ့်နေရာက $1/month lab VPS ပဲ ဖြစ်ရမယ်။ Expected output: lab server ရဲ့ နာမည် တစ်ကြောင်း။ Common failure: production server နာမည် ဖြစ်နေရင် တန်းထွက်ပါ — ဒီအပတ် စမ်းသပ်ချက်တွေကို production မှာ လုံးဝ မလုပ်ရ။
- `curl -s http://127.0.0.1:8001/` — Lab server ပေါ်က app instance A (port 8001) ကို တောင်းကြည့်တာ။ Expected output: app က ပြန်တဲ့ စာသား (ဥပမာ server name/counter)။ Common failure: `Connection refused` ဆိုရင် app မ run သေးဘူး — Module 5 lab အဆင့်တွေ အရင် လုပ်ပါ။
- `ss -tlnp | grep -E '8001|8002'` — Port 8001/8002 မှာ app instance နှစ်ခု နားထောင်နေလား စစ်တယ်။ Expected output: LISTEN ကြောင်း နှစ်ကြောင်း။ Common failure: တစ်ကြောင်းပဲ ရှိရင် instance တစ်ခု မ run သေးတာ ဒါမှမဟုတ် crash ဖြစ်နေတာ။

---

## Lesson 2 — Session Problems: Sticky Sessions vs Shared Store

**Session** ဆိုတာ server က "ဒီ user က login ဝင်ပြီးသား၊ နာမည်က ဘယ်သူ" လို့ မှတ်ထားတဲ့ မှတ်တမ်းပဲ။ အလုပ်လုပ်ပုံက — user login ဝင်ရင် server က session ID တစ်ခု ဖန်တီးပြီး browser ကို **cookie** အဖြစ် ပြန်ပေးတယ်။ နောက် request တိုင်းမှာ browser က အဲဒီ cookie ကို ထည့်ပို့တယ်၊ server က cookie ထဲက ID နဲ့ ကိုယ့်ဆီက session မှတ်တမ်းကို တိုက်ကြည့်ပြီး user ကို မှတ်မိတယ်။ ပြဿနာက session မှတ်တမ်းက **ဖန်တီးခဲ့တဲ့ server တစ်လုံးထဲမှာ** ရှိတာပဲ။

ဖြေရှင်းနည်း ၁ — **Sticky session (session affinity)**။ Load balancer က user တစ်ယောက်ရဲ့ request တွေကို server တစ်ခုတည်းဆီ အမြဲ ပို့ပေးတယ် (cookie ဒါမှမဟုတ် IP ကို ကြည့်ပြီး)။ အားသာချက် — app ကို ပြင်စရာ မလိုဘူး၊ မြန်မြန် အလုပ်ဖြစ်တယ်။ အားနည်းချက် — server တစ်လုံး ကျသွားရင် အဲဒီ user တွေရဲ့ session အကုန် ပျောက်တယ်၊ load လည်း မညီမညာ ဖြစ်နိုင်တယ် (user များတဲ့ server က ပိုပင်ပန်းတယ်)။ Sticky က **အမြန်ပြင်နည်း** ပဲ၊ အကောင်းဆုံး အဖြေ မဟုတ်ဘူး။

ဖြေရှင်းနည်း ၂ — **Shared session store**။ Session တွေကို server တွေရဲ့ memory ထဲမှာ မထားဘဲ အားလုံး မျှသုံးတဲ့ နေရာမှာ ထားတယ် — ပုံမှန်အားဖြင့် **Redis** (နောက်အပတ် အသေးစိတ် သင်မယ်) ဒါမှမဟုတ် database။ ဒါဆိုရင် request က ဘယ် server ရောက်ရောက် session ကို ဖတ်လို့ရတယ်။ Server တစ်လုံး ကျသွားလည်း session မပျောက်ဘူး။ ဒါက မှန်တဲ့ ရေရှည် အဖြေပဲ — ဒါပေမယ့် Redis ကိုယ်တိုင်ကလည်း ပျက်နိုင်တဲ့ နေရာအသစ် ဖြစ်လာတာကို သတိထားပါ (Week 20 HA မှာ ဆက်သင်မယ်)။

ဖြေရှင်းနည်း ၃ — **Stateless token (ဥပမာ JWT)**။ Session မှတ်တမ်းကို server မှာ လုံးဝ မသိမ်းဘဲ user အချက်အလက်ကို လက်မှတ်ထိုးထားတဲ့ token အဖြစ် browser ဆီ ပေးလိုက်တယ်။ Request တိုင်းမှာ token ပါလာပြီး server တိုင်းက လက်မှတ်ကို စစ်ပြီး ယုံလို့ရတယ် — shared store တောင် မလိုဘူး။ အားနည်းချက် — token ကို သက်တမ်းမကုန်ခင် အတင်း ပယ်ဖျက်ရခက်တယ် (logout လုပ်ခိုင်းချင်ရင် ပြဿနာ)၊ token ထဲ အချက်အလက် အများကြီး ထည့်လို့မရဘူး။ VPN subscription key တွေနဲ့ သဘောတရား ဆင်တယ် — key ကိုယ်တိုင်က သက်သေ ဖြစ်နေတာ။

ဘယ်ဟာ ရွေးမလဲ — အရေးပေါ် production ပြဿနာဆိုရင် sticky နဲ့ အရင် ထိန်းပြီး shared store ကို နောက်မှ ရွှေ့တာ လက်တွေ့ကျတယ်။ အသစ်ဆောက်တဲ့ app ဆိုရင် အစကတည်းက Redis session store ဒါမှမဟုတ် token သုံးတာ ကောင်းတယ်။ အရေးကြီးတာက **ရွေးချယ်မှုရဲ့ အားနည်းချက်ကို သိထားဖို့** ပဲ — exam မှာရော အလုပ်မှာရော "sticky သုံးလိုက်ပါ" ဆိုတဲ့ အဖြေတစ်ခုတည်း မလုံလောက်ဘူး၊ ဘာကြောင့်လဲ၊ ဘာတွေ ဆုံးရှုံးမလဲ ရှင်းပြနိုင်ရမယ်။

Real life case — admin က LB တင်ပြီး user တွေ login ပြုတ်ကျတာ တွေ့တော့ sticky session ဖွင့်လိုက်တယ်၊ ပြဿနာ ချက်ချင်း ပျောက်သွားတယ်။ တစ်ပတ်ကြာတော့ server တစ်လုံး update လုပ်ဖို့ ရပ်လိုက်တဲ့အခါ အဲဒီ server ပေါ်က user အကုန် logout ဖြစ်သွားပြီး complaint တက်တယ်။ Sticky က ပြဿနာကို ဖုံးထားတာပဲ ဖြစ်ပြီး session က server ထဲမှာ ရှိနေဆဲမို့ server ရပ်တိုင်း ပြုတ်ကျတယ်။ နောက်ဆုံးမှာ Redis shared session store ကို ရွှေ့မှ အပြီးတိုင် ပြီးသွားတယ်။

### Commands and Tasks
```bash
curl -s -c cookies.txt http://127.0.0.1:8001/login
curl -s -b cookies.txt http://127.0.0.1:8002/me
cat cookies.txt
grep -rn "ip_hash" /etc/nginx/ 2>/dev/null || echo "no sticky config"
```
- `curl -s -c cookies.txt http://127.0.0.1:8001/login` — App instance A မှာ login ဝင်ပြီး cookie ကို cookies.txt ထဲ သိမ်းတယ် (lab app အတွက် ဥပမာ)။ Expected output: login အောင်မြင်တဲ့ စာသား။ Common failure: cookie file မပေါ်ရင် app က Set-Cookie header မပို့တာ — `curl -i` နဲ့ header ကြည့်ပါ။
- `curl -s -b cookies.txt http://127.0.0.1:8002/me` — A ဆီက ရတဲ့ cookie နဲ့ instance B (port 8002) ကို တောင်းကြည့်တယ် — session ပြဿနာကို ကိုယ်တိုင် မြင်ရမယ့် command။ Expected output: B က session ကို မသိလို့ "not logged in" လို ပြန်တာ။ Common failure: B က မှတ်မိနေရင် session က shared ဖြစ်နေပြီ (ဒါမှမဟုတ် app နှစ်ခုက တကယ်တော့ တစ်ခုတည်း)။
- `cat cookies.txt` — Browser က သိမ်းထားတဲ့ cookie file ကို ကြည့်တယ် — session ID က ဒီထဲမှာ ရှိတယ်။ Expected output: domain/path/expiry/session-id ပါတဲ့ ကြောင်း။ Common failure: file အလွတ်ဖြစ်နေရင် login က cookie မပေးခဲ့တာ။ သတိ — တကယ့် session cookie ကို သူများကို မပြရ၊ ဒါက lab ဥပမာပဲ။
- `grep -rn "ip_hash" /etc/nginx/ 2>/dev/null || echo "no sticky config"` — nginx LB မှာ sticky session (ip_hash) ဖွင့်ထားလား စစ်တယ်။ Expected output: config ကြောင်း ဒါမှမဟုတ် "no sticky config"။ Common failure: permission error ဆိုရင် sudo နဲ့ ပြန်ရိုက်ပါ။ ip_hash က client IP အလိုက် server တစ်ခုတည်းဆီ ပို့ပေးတာ။

---

## Lesson 3 — Uploads and Shared State: Files That Vanish

Session ပြဿနာနဲ့ အမျိုးအစားတူ နောက်တစ်ခုက **file upload** ပဲ။ User က profile ပုံ upload လုပ်ရင် အဲဒီ file က request ရောက်သွားတဲ့ server ရဲ့ local disk ပေါ်မှာ သိမ်းသွားတယ်။ နောက် request မှာ ပုံကို ပြန်တောင်းရင် တခြား server ဆီ ရောက်သွားရင် အဲဒီ server မှာ file မရှိလို့ **404 Not Found** ပြတယ်။ User အတွက်တော့ ပုံက ပေါ်လိုက် ပျောက်လိုက် ဖြစ်နေတယ် — refresh လုပ်တိုင်း အခြေအနေ ပြောင်းနေတာ ဒီပြဿနာရဲ့ လက္ခဏာပဲ။

ဖြေရှင်းနည်းက session နဲ့ အတူတူပဲ — **shared storage** ထဲ ထားတာ။ ရွေးစရာတွေ — object storage (S3 လိုမျိုး၊ Week 21 မှာ သင်မယ်) က အခုခေတ် စံပဲ၊ file တွေကို server တွေနဲ့ သီးခြား သိမ်းပြီး URL နဲ့ ဖတ်တယ်။ နောက်တစ်ခုက network filesystem (NFS) — server အားလုံးက folder တစ်ခုကို မျှသုံးတာ၊ ဒါပေမယ့် နှေးတတ်ပြီး NFS server ကိုယ်တိုင်က SPOF ဖြစ်နိုင်တယ်။ Database ထဲ file သိမ်းတာကတော့ file ကြီးရင် မသင့်တော်ဘူး။ အဓိက စည်းကမ်း — **user data ကို app server ရဲ့ local disk ပေါ်မှာ မထားရ**။

File တင်မကဘူး၊ **local state အမျိုးမျိုး** ရှိသေးတယ် — local disk ပေါ် ရေးတဲ့ log file တွေ (server တစ်ခုချင်းစီမှာ log ကွဲနေမယ်)၊ memory ထဲက cache (server တိုင်းမှာ cache မတူဘူး)၊ scheduled job/cron (server သုံးလုံးမှာ cron run ရင် email သုံးခါ ပို့မိမယ်)၊ local counter/rate limit (server တိုင်းက သီးခြား ရေတွက်နေမယ်)။ ဒါတွေအားလုံးက "server တစ်လုံးတည်း" ဆိုတဲ့ ယူဆချက်ပေါ် တည်ဆောက်ထားတာမို့ scale လုပ်ရင် ပျက်တယ်။

**Database ကိုယ်တိုင်လည်း state ပဲ** — ဒါပေမယ့် database ကို server အားလုံး မျှသုံးဖို့ design လုပ်ထားတာမို့ ပုံမှန်အားဖြင့် app server တွေက database တစ်ခုတည်းကို ချိတ်သုံးတယ်။ ပြဿနာက database က bottleneck ဖြစ်လာတဲ့အခါမှ စတာ (Week 20 replication မှာ သင်မယ်)။ အခုအဆင့်မှာ မှတ်ထားရမှာက — app server တွေက state မသိမ်းဘဲ database/Redis/object storage လို **shared service** တွေဆီ state ကို လွှဲထားရမယ် ဆိုတာပဲ။

ကိုယ့် VPN စနစ်နဲ့ ချိတ်စဉ်းစားပါ — subscription key တွေက ဘယ်မှာ ရှိလဲ။ Server နှစ်လုံး ဖြစ်သွားရင် key စာရင်းက နှစ်နေရာ ကွဲသွားမလား၊ တစ်ခုတည်းကနေ ဖတ်မလား။ User က key အသစ် ဝယ်ရင် server နှစ်လုံးလုံး သိဖို့ လိုတယ်။ ဒါက upload ပြဿနာနဲ့ သဘောတရား အတူတူပဲ — **အမှန်တရား တစ်ခုတည်း (single source of truth)** ရှိရမယ်။ Lab မှာ file တစ်ခုကို instance A မှာ တင်ပြီး B ကနေ ဖတ်ကြည့်လို့ မရတာကို ကိုယ်တိုင် စမ်းမယ်။

Real life case — school admin system တစ်ခုမှာ ဆရာတွေက student ပုံတွေ upload လုပ်တယ်။ Server နှစ်လုံး တင်လိုက်ပြီးမှ ပုံတချို့က ပေါ်လိုက် ပျောက်လိုက် ဖြစ်တယ်။ စစ်ကြည့်တော့ ပုံတွေက server တစ်ခုချင်းစီရဲ့ local folder ထဲမှာ ကွဲနေတာ — upload ရောက်တဲ့ server မှာပဲ ရှိတယ်။ ပြင်နည်းက ပုံတွေကို shared object storage ကို ရွှေ့ပြီး database ထဲမှာ URL ပဲ သိမ်းတာ။ ဒီကြားထဲမှာ file တွေကို server နှစ်လုံးကြား rsync နဲ့ ကူးပေးတဲ့ ယာယီနည်းကိုလည်း သုံးခဲ့ရတယ် — အလုပ်ဖြစ်ပေမယ့် ရှုပ်ပြီး နောက်ကျနေတတ်တယ်။

### Commands and Tasks
```bash
echo "hello from A" > /tmp/lab-upload.txt && ls -l /tmp/lab-upload.txt
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8002/uploads/lab-upload.txt
rsync -av /tmp/lab-upload.txt 203.0.113.10:/tmp/
df -h /tmp
```
- `echo "hello from A" > /tmp/lab-upload.txt && ls -l /tmp/lab-upload.txt` — Instance A ရဲ့ local disk ပေါ် file တစ်ခု တင်ထားသလို စမ်းတယ်။ Expected output: file အရွယ်အစားနဲ့ ls ကြောင်း။ Common failure: permission error ဆိုရင် /tmp အစား ကိုယ့် home folder သုံးပါ။ ဒီ file က ဒီ machine မှာပဲ ရှိတယ် ဆိုတာ အချက်ပဲ။
- `curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8002/uploads/lab-upload.txt` — Instance B ကနေ upload file ကို တောင်းပြီး HTTP status code ပဲ ကြည့်တယ်။ Expected output: 404 (file က A မှာပဲ ရှိလို့) — ဒါက ပြဿနာကို သက်သေပြတာ။ Common failure: 200 ပြန်လာရင် file က shared ဖြစ်နေပြီ ဒါမှမဟုတ် app က တခြားနေရာက ဖတ်နေတာ။
- `rsync -av /tmp/lab-upload.txt 203.0.113.10:/tmp/` — File ကို တခြား server ဆီ ကူးပေးတဲ့ ယာယီနည်း (203.0.113.10 က ဥပမာ IP)။ Expected output: ကူးပြီးတဲ့ file နာမည်နဲ့ bytes ပမာဏ။ Common failure: SSH key မချိတ်ထားရင် permission denied — Week 1 SSH အဆင့်တွေ ပြန်စစ်ပါ။ rsync က ယာယီနည်းပဲ၊ shared storage က အဖြေအမှန်။
- `df -h /tmp` — Local disk ဘယ်လောက် ပြည့်နေလဲ ကြည့်တယ် — upload တွေ local မှာ စုနေရင် disk ပြည့်ပြီး server ကျတတ်တယ်။ Expected output: filesystem အရွယ်အစားနဲ့ Use% ။ Common failure: Use% 100% နီးနေရင် upload folder ကို အရင် စစ်ပါ (`du -sh`)။

---

## Lesson 4 — Stateless Design: Make Any Server Able to Answer

**Stateless design** ရဲ့ စည်းကမ်းက ရှင်းတယ် — app server က request တစ်ခုကို ဖြေဖို့ ကိုယ့် memory/disk ထဲက ဘာကိုမှ မမှီခိုရ။ လိုတဲ့ အချက်အလက်က request ထဲမှာ ပါလာရမယ် (cookie/token) ဒါမှမဟုတ် shared store (database/Redis/object storage) ကနေ ဖတ်ရမယ်။ ဒါဆိုရင် server တစ်လုံး ရပ်လိုက်လည်း၊ အသစ် ထပ်တိုးလိုက်လည်း user က ဘာမှ မသိလိုက်ဘူး။ ဒါက horizontal scaling ရဲ့ ရည်မှန်းချက်ပဲ — **server တွေက အစားထိုးလို့ရတဲ့ အရာတွေ (cattle, not pets)** ဖြစ်လာတယ်။

State ကို ဘယ်ပို့မလဲ ဆိုတဲ့ မြေပုံ — session/cart က Redis ထဲ၊ user data နဲ့ order တွေက database ထဲ၊ upload file တွေက object storage ထဲ၊ config က environment variable ဒါမှမဟုတ် config service ထဲ၊ log တွေက central log စနစ်ထဲ (local file မဟုတ်)။ App server ပေါ်မှာ ကျန်တာက code ပဲ ရှိရမယ် — code က server တိုင်းမှာ အတူတူ ဖြစ်ပြီး deploy လုပ်ရင် အစားထိုးလို့ရတယ်။ ဒီမြေပုံကို မှတ်ထားရင် scaling design မေးခွန်းအများစု ဖြေနိုင်တယ်။

ဒါပေမယ့် stateless က အလကား မရဘူး။ Shared store ကို request တိုင်း သွားဖတ်ရတော့ network round-trip တစ်ခု ပိုလာတယ် — Redis က မြန်လို့ ပုံမှန်အားဖြင့် ပြဿနာ မရှိပေမယ့် database ကို အကြိမ်ကြိမ် တောင်းရင် နှေးနိုင်တယ် (caching က Week 19)။ ပြီးတော့ shared store ကိုယ်တိုင်က **single point of failure** အသစ် ဖြစ်လာတယ် — Redis ကျရင် login အကုန် ကျတယ်။ ဒါကြောင့် HA design (Week 20) မှာ shared store ကိုလည်း အရန် ထားရတယ်။ Engineering ဆိုတာ ပြဿနာကို ဖျောက်တာ မဟုတ်ဘဲ **နေရာရွှေ့ပြီး စီမံတာ** ပဲ။

**12-factor app** ဆိုတဲ့ စည်းကမ်းစုထဲက အချက်တစ်ခုက ဒါကို အတိအကျ ပြောထားတယ် — process တွေက stateless ဖြစ်ရမယ်၊ state ကို backing service (database/Redis) ထဲ ထားရမယ်။ နောက်အချက်က config ကို code ထဲ မထည့်ဘဲ environment ကနေ ဖတ်ရမယ် — ဒါမှ server အသစ်တိုးရင် config မတူတဲ့ ပြဿနာ မတက်ဘူး။ ဒီ စည်းကမ်းတွေက Kubernetes (နောက်ပိုင်း အပတ်တွေ) ရဲ့ အခြေခံလည်း ဖြစ်တယ် — container တွေက အစားထိုးလို့ရမှ အလုပ်ဖြစ်တာ။

လက်တွေ့ စစ်ဆေးနည်းက **"server ကို သတ်ကြည့်ပါ"** ဆိုတဲ့ စမ်းသပ်ချက်ပဲ။ App server တစ်လုံးကို ရပ်လိုက်လို့ user data ပျောက်ရင်၊ login ပြုတ်ကျရင် အဲဒီ server မှာ state ရှိနေသေးတယ်။ ဘာမှ မဖြစ်ရင် stateless ဖြစ်ပြီ။ Production မှာ တမင် မသတ်ပါနဲ့ — lab မှာပဲ စမ်းပါ။ ဒီအပတ် lab ရဲ့ နောက်ဆုံးအဆင့်က အဲဒါပဲ — session ကို shared file/store ကို ရွှေ့ပြီးရင် instance တစ်ခုကို ရပ်ကြည့်ပြီး login ဆက်ရှိနေလား စစ်မယ်။

Real life case — VPN service တစ်ခုက server တစ်လုံးတည်းကနေ နှစ်လုံး တိုးချင်တယ်။ စစ်ကြည့်တော့ subscription key စာရင်းက server ရဲ့ local file ထဲမှာ ရှိပြီး user ဝယ်တိုင်း အဲဒီ file ကို ပြင်နေတာ။ ဒီပုံစံနဲ့ server နှစ်လုံး လုပ်ရင် key စာရင်း နှစ်ခု ကွဲသွားမယ်။ ပြင်နည်းက key တွေကို database တစ်ခုတည်းထဲ ရွှေ့ပြီး server နှစ်လုံးလုံးက အဲဒီ database ကနေ ဖတ်တာ — app server တွေက stateless ဖြစ်သွားပြီး ဘယ်နှစ်လုံး တိုးတိုး ရတယ်။ ကိုယ့် subscription စနစ်ကို ဒီမျက်လုံးနဲ့ ပြန်ကြည့်ပါ။

### Commands and Tasks
```bash
env | grep -i app
curl -s http://127.0.0.1:8001/health
ps aux | grep -E '8001|8002' | grep -v grep
```
- `env | grep -i app` — App config ကို environment variable ကနေ ဖတ်ထားလား စစ်တဲ့ ဥပမာ။ Expected output: APP_ နဲ့ စတဲ့ variable တွေ (ရှိရင်)။ Common failure: ဘာမှ မထွက်ရင် config က code/file ထဲမှာ ရှိနေနိုင်တယ် — server တိုင်း တူအောင် ထိန်းရခက်တယ်။ သတိ — secret တန်ဖိုးတွေကို screen မှာ မပြပါနဲ့၊ lab ဥပမာပဲ စစ်ပါ။
- `curl -s http://127.0.0.1:8001/health` — Instance A က ကျန်းမာလား စစ်တဲ့ health endpoint။ Expected output: "ok" လို စာသား။ Common failure: connection refused ဆိုရင် instance မ run ဘူး။ LB က ဒီ endpoint ကို ကြည့်ပြီး ကျန်းမာတဲ့ server ဆီပဲ ပို့တယ် (Week 20/23)။
- `ps aux | grep -E '8001|8002' | grep -v grep` — Lab app instance နှစ်ခု run နေလား စစ်တယ်။ Expected output: python process နှစ်ကြောင်း။ Common failure: တစ်ကြောင်းပဲ ရှိရင် instance တစ်ခု သေနေတာ — log ကြည့်ပြီး ပြန်စပါ။

---

## Lesson 5 — Guided Lab: Break a Session, Then Fix It

ဒီ lab က **$1/month lab VPS ပေါ်မှာပဲ** လုပ်ပါ။ Prerequisite တွေ — lab server ကို SSH ဝင်တတ်ရမယ် (Week 1)၊ python3 ရှိရမယ် (Ubuntu မှာ default ပါတယ်၊ `python3 --version` နဲ့ စစ်ပါ)၊ curl ရှိရမယ်။ nginx မလိုဘူး — app instance နှစ်ခုကို port 8001/8002 မှာ run ပြီး ကိုယ်တိုင် အလှည့်ကျ တောင်းကြည့်တာက LB round-robin ကို အတုယူတာပဲ။ Production မှာ ဒီ app ကို လုံးဝ မ run ပါနဲ့။

Lab app က သေးသေးလေးပဲ — login လုပ်ရင် session ကို **ကိုယ့် memory ထဲမှာ** သိမ်းပြီး cookie ပြန်ပေးတယ်၊ /me က cookie ကို ကြည့်ပြီး user ကို ပြန်ပြောတယ်။ Instance နှစ်ခုက memory သီးခြားစီ ဖြစ်လို့ A မှာ login ဝင်ပြီး B ကို တောင်းရင် B က မသိဘူး။ ဒါက တမင် ပျက်အောင် လုပ်ထားတာ — ပြဿနာကို ကိုယ်တိုင် မြင်ရမှ ပြင်နည်းက အဓိပ္ပာယ် ရှိတယ်။

အဆင့်တွေ — ၁) SSH ဝင်ပြီး hostname စစ် (lab ဖြစ်တာ အတည်ပြု)၊ ၂) app.py ဖန်တီးပြီး instance နှစ်ခု စ၊ ၃) A မှာ login ဝင် cookie သိမ်း၊ ၄) B ကို အဲဒီ cookie နဲ့ တောင်း — "not logged in" မြင်ရမယ် (ပြဿနာ သက်သေ)၊ ၅) session ကို shared file (/tmp/shared-sessions.json) ကို ရွှေ့တဲ့ version နဲ့ ပြန်စ၊ ၆) A မှာ login ဝင်ပြီး B ကနေ တောင်း — အခု မှတ်မိရမယ်၊ ၇) instance တစ်ခု ရပ်ကြည့်ပြီး ကျန်တစ်ခုနဲ့ ဆက်အလုပ်လုပ်လား စစ်။

Shared file က lab အတွက် အရိုးရှင်းဆုံး shared store ပဲ — production မှာတော့ Redis သုံးရတယ် (file က server နှစ်လုံး ခွဲသွားရင် မျှသုံးလို့မရဘူး၊ တစ်ပြိုင်တည်း ရေးရင် ပျက်နိုင်တယ်)။ ဒီ lab ရဲ့ ရည်ရွယ်ချက်က tool မဟုတ်ဘဲ **သဘောတရား** ပဲ — state ကို app server အပြင်ထုတ်လိုက်ရင် ဘယ် instance ကမဆို ဖြေနိုင်တယ် ဆိုတာကို လက်တွေ့ မြင်ဖို့ပဲ။ Lab ပြီးရင် process တွေ ရပ်ပြီး ရလဒ်ကို linux-notes repo ထဲ commit လုပ်ပါ။

Real life case — ဒီ lab က exam case ရဲ့ အတုယူပုံပဲ။ Production မှာ LB တင်ပြီးမှ login ပြုတ်ကျရင် အစဉ်လိုက် စစ်ရမှာက — session က ဘယ်မှာ သိမ်းထားလဲ (memory/file/Redis)၊ LB မှာ sticky ဖွင့်ထားလား၊ server တစ်ခုချင်းစီကို တိုက်ရိုက် တောင်းကြည့်ရင် ဘာပြန်လဲ။ Lab မှာ ကိုယ်တိုင် ဖျက်ပြီး ပြင်ဖူးရင် production မှာ လန့်စရာ မလိုတော့ဘူး။

### Commands and Tasks
```bash
ssh root@203.0.113.10
python3 --version && curl --version | head -1
mkdir -p ~/scaling-lab && cd ~/scaling-lab && pwd
PORT=8001 python3 app.py & PORT=8002 python3 app.py & jobs
curl -s -c cookies.txt http://127.0.0.1:8001/login && curl -s -b cookies.txt http://127.0.0.1:8002/me
kill %1 %2; sleep 1; ss -tlnp | grep -E '8001|8002' || echo "lab stopped"
```
- `ssh root@203.0.113.10` — အဆင့် ၁ — lab server ထဲ SSH ဝင်ပါ (203.0.113.10 က ဥပမာ IP — ကိုယ့် lab IP နဲ့ အစားထိုးပါ)။ ဝင်ပြီးရင် `hostname` စစ်ပါ။ Common failure: hostname က production ဖြစ်နေရင် တန်းထွက်ပါ။
- `python3 --version && curl --version | head -1` — Prerequisite စစ်တယ် — python3 နဲ့ curl ရှိလား။ Expected output: Python 3.x.x နဲ့ curl version ကြောင်း။ Common failure: command not found ဆိုရင် lab မှာ `apt update && apt install -y python3 curl` နဲ့ တင်ပါ (root မဟုတ်ရင် sudo ထည့်ပါ)။
- `mkdir -p ~/scaling-lab && cd ~/scaling-lab && pwd` — Lab folder ဆောက်ပြီး ဝင်တယ်။ Expected output: /root/scaling-lab လို path။ Common failure: pwd က production app folder ဖြစ်နေရင် ရပ်ပြီး lab folder ကိုပဲ သုံးပါ။
- `PORT=8001 python3 app.py & PORT=8002 python3 app.py & jobs` — App instance နှစ်ခုကို port မတူဘဲ background မှာ စတယ် (app.py ကို notes ထဲက code နဲ့ အရင် ဖန်တီးထားရမယ်)။ Expected output: job နှစ်ခု Running။ Common failure: address already in use ဆိုရင် port ကို တခြား process သုံးနေတာ — `ss -tlnp` နဲ့ စစ်ပြီး အဟောင်းကို ရပ်ပါ။
- `curl -s -c cookies.txt http://127.0.0.1:8001/login && curl -s -b cookies.txt http://127.0.0.1:8002/me` — အဓိက စမ်းသပ်ချက် — A မှာ login ဝင်ပြီး B ကို တောင်းတယ်။ Expected output: ပထမက login အောင်မြင်၊ ဒုတိယက "not logged in" (ပြဿနာ သက်သေ)။ Shared-store version နဲ့ ပြန်စပြီးရင် ဒုတိယက user နာမည် ပြန်ရမယ်။ Common failure: connection refused ဆိုရင် instance တွေ မ run သေးဘူး — jobs နဲ့ စစ်ပါ။
- `kill %1 %2; sleep 1; ss -tlnp | grep -E '8001|8002' || echo "lab stopped"` — Lab ပြီးရင် instance နှစ်ခုလုံး ရပ်ပြီး port လွတ်သွားတာ အတည်ပြုတယ်။ Expected output: "lab stopped"။ Common failure: job နံပါတ် မတူရင် `jobs` နဲ့ အရင် စစ်ပြီး မှန်တဲ့ နံပါတ် သုံးပါ။ Lab process တွေ မေ့ပြီး ထားခဲ့တာ မလုပ်ပါနဲ့။

---

## Extra Notes and Lab Details
### State Map Table
| State အမျိုးအစား | မထားရမယ့်နေရာ | ထားရမယ့်နေရာ |
|---|---|---|
| Login session / cart | App server memory | Redis / database / stateless token |
| Upload file | App server local disk | Object storage (S3) + URL in DB |
| User/order data | Local file | Database (shared) |
| Config / secret | Code ထဲ hardcode | Environment variable / config service |
| Log | Local file သက်သက် | Central log စနစ် |
| Cron / scheduled job | Server တိုင်းမှာ | တစ်နေရာ / lock / worker service |

### Lab App Code (app.py)
Lab server ရဲ့ `~/scaling-lab/app.py` အဖြစ် ဒီ code ကို သိမ်းပါ။ ပထမ version က session ကို memory ထဲမှာ သိမ်းတယ် (ပျက်မယ့် version)။

```python
import os
from http.server import BaseHTTPRequestHandler, HTTPServer

PORT = int(os.environ.get("PORT", "8001"))
sessions = {}  # <-- state ပိတ်မိနေတဲ့နေရာ: ဒီ process ရဲ့ memory

class H(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/login":
            sessions["demo-session-id"] = "william"
            self.send_response(200)
            self.send_header("Set-Cookie", "session=demo-session-id; Path=/")
            self.end_headers()
            self.wfile.write(f"logged in on port {PORT}\n".encode())
        elif self.path == "/me":
            cookie = self.headers.get("Cookie", "")
            user = sessions.get("demo-session-id") if "demo-session-id" in cookie else None
            self.send_response(200)
            self.end_headers()
            msg = f"hello {user} from port {PORT}\n" if user else f"not logged in (port {PORT})\n"
            self.wfile.write(msg.encode())
        elif self.path == "/health":
            self.send_response(200); self.end_headers()
            self.wfile.write(b"ok\n")
        else:
            self.send_response(200); self.end_headers()
            self.wfile.write(f"instance on port {PORT}\n".encode())
    def log_message(self, *args):
        pass

HTTPServer(("127.0.0.1", PORT), H).serve_forever()
```

### Fix Version: Shared Session File
`sessions` dict အစား session ကို `/tmp/shared-sessions.json` ထဲ ရေးပြီး ဖတ်အောင် ပြင်ပါ — instance နှစ်ခုလုံးက file တစ်ခုတည်းကို သုံးတော့ B ကလည်း မှတ်မိလာမယ်။ Production မှာတော့ ဒီနေရာမှာ Redis သုံးရတယ် (Week 19)။

```python
import json, os
STORE = "/tmp/shared-sessions.json"
def load():
    try:
        with open(STORE) as f: return json.load(f)
    except Exception:
        return {}
def save(data):
    with open(STORE, "w") as f: json.dump(data, f)
# in /login: data = load(); data["demo-session-id"] = "william"; save(data)
# in /me:    user = load().get("demo-session-id")
```

### Lab Steps Checklist
1. `ssh root@203.0.113.10` (ဥပမာ IP) — `hostname` စစ်၊ lab ဖြစ်တာ အတည်ပြု
2. `python3 --version && curl --version | head -1` — prerequisite စစ်
3. `mkdir -p ~/scaling-lab && cd ~/scaling-lab` — app.py ဖန်တီး (nano app.py)
4. `PORT=8001 python3 app.py & PORT=8002 python3 app.py &` — instance နှစ်ခု စ
5. A မှာ login ဝင်၊ B ကို တောင်း — "not logged in" မြင်ရမယ်
6. Shared-file version နဲ့ ပြန်စ၊ ထပ်စမ်း — B က မှတ်မိရမယ်
7. Instance တစ်ခု ရပ်ကြည့် — ကျန်တစ်ခုနဲ့ login ဆက်ရှိရမယ်
8. `kill %1 %2` — lab ရပ်၊ ရလဒ်ကို linux-notes ထဲ commit + push

---

## Exam Cases
> Case: LB တင်ပြီးမှ user တွေ login ခဏခဏ ပြုတ်ကျနေတယ်။ ဘာကြောင့်လဲ။

Session က ဘယ်မှာ သိမ်းထားလဲ အရင် စဉ်းစားပါ — server memory/file လား၊ Redis လား။ LB က round-robin ပို့နေလား၊ sticky ဖွင့်ထားလား စစ်ပုံ စဉ်းစားပါ။ Server တစ်ခုချင်းစီကို တိုက်ရိုက် တောင်းပြီး session မှတ်မိလား စမ်းပုံ၊ ယာယီနည်း (sticky) နဲ့ ရေရှည်နည်း (shared store/token) ရဲ့ အားနည်းချက်တွေ စဉ်းစားပါ။

> Case: User တွေ upload လုပ်တဲ့ ပုံတွေက ပေါ်လိုက် ပျောက်လိုက် ဖြစ်နေတယ်။ Refresh လုပ်တိုင်း အခြေအနေ ပြောင်းတယ်။ ဘာကြောင့်လဲ၊ ဘယ်လို ပြင်မလဲ?

File က ဘယ် server ရဲ့ local disk မှာ ရှိလဲ စဉ်းစားပါ။ Request က server အမျိုးမျိုးဆီ ရောက်နေလို့ 404 နဲ့ 200 အလှည့်ကျ ပြန်တာ ဖြစ်နိုင်လား စဉ်းစားပါ။ Shared storage ရွေးစရာတွေ (object storage/NFS/rsync ယာယီ) နဲ့ database ထဲမှာ URL ပဲ သိမ်းတဲ့ ပုံစံ စဉ်းစားပါ။

> Case: App ကို server သုံးလုံး တိုးလိုက်တယ်။ ညတိုင်း ပို့ရမယ့် report email က သုံးခါ ရောက်နေတယ်။ ဘာကြောင့်လဲ၊ ဘယ်လို ပြင်မလဲ?

Cron/scheduled job က server တိုင်းမှာ run နေလား စဉ်းစားပါ။ Job ကို တစ်နေရာတည်းမှာ run တာ၊ lock သုံးတာ၊ ဒါမှမဟုတ် သီးခြား worker service ခွဲထုတ်တာ စဉ်းစားပါ။ Local state ရဲ့ တခြား ဥပမာတွေ (log/cache/counter) ပါ စဉ်းစားပါ။

---

## Cheat Sheet
```bash
curl -s http://127.0.0.1:8001/   # Instance A ကို တောင်း (lab)
curl -s -c cookies.txt http://127.0.0.1:8001/login   # Login ဝင်၊ cookie သိမ်း
curl -s -b cookies.txt http://127.0.0.1:8002/me   # အဲဒီ cookie နဲ့ instance B ကို တောင်း
cat cookies.txt   # သိမ်းထားတဲ့ cookie ကြည့် (lab ဥပမာပဲ)
ss -tlnp | grep -E '8001|8002'   # Instance port တွေ နားထောင်နေလား စစ်
curl -s -o /dev/null -w "%{http_code}\n" <url>   # HTTP status code ပဲ ကြည့်
grep -rn "ip_hash" /etc/nginx/   # nginx sticky session ဖွင့်ထားလား စစ်
rsync -av file 203.0.113.10:/tmp/   # File ကူးတဲ့ ယာယီနည်း (ဥပမာ IP)
df -h /tmp   # Local disk ပြည့်နေလား စစ်
env | grep -i app   # Config က environment က လာလား စစ်
curl -s http://127.0.0.1:8001/health   # Health endpoint စစ်
jobs / kill %1 %2   # Lab job ကြည့် / ရပ်
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Data Systems in Depth — Storage, CAP and Scale](#/deep/data-systems)** — Database ရွေးတာက B-Tree vs LSM လို storage mechanism ကနေ စဉ်းစားရတယ်။ Scale ကိစ္စတိုင်းကို ဂဏန်းနဲ့ တွက်ကြည့်တဲ့ အလေ့အကျင့်က senior နဲ့ junior ကွာခြားချက်ပါ။

## Real Incident — Worker Connections (Week 09B Case)

Scaling ပြဿနာက server ထပ်ထည့်မှ ပေါ်တာ မဟုတ်ဘူး — config limit တစ်ခုတည်းကလည်း peak time မှာ user တွေကို fail ဖြစ်စေနိုင်တယ်။ William ရဲ့ production server မှာ nginx `worker_connections` default 768 က WebSocket proxy session ~384 ခုမှာပဲ ပြည့်ပြီး HTTP 500 13,506 ကြိမ် ဖြစ်ခဲ့တယ်၊ CPU က 6% ပဲ ရှိချိန်မှာ။ အသေးစိတ်ကို [Week 09B Case — Worker Connections](#/case/9b) မှာ ဖတ်ပြီး test 20 ခု ဖြေကြည့်ပါ။
