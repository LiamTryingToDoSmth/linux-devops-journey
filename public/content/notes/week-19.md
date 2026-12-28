# Week 19 Notes — Caching, Redis and CDN — Answer Faster by Remembering
3 – 9 May 2027 · Load Balancing & HA

## Goal
အကြိမ်ကြိမ် တောင်းတဲ့ အဖြေကို သိမ်းထားပြီး မြန်အောင်လုပ်။ ဒီအပတ်မှာ အကြိမ်ကြိမ် တောင်းတဲ့ အဖြေကို သိမ်းထားပြီး မြန်အောင်လုပ်တဲ့ caching ကို သင်မယ်။ Cache hit/miss၊ TTL၊ cache invalidation ဆိုတဲ့ ခက်တဲ့ ပြဿနာ၊ Redis ကို session/cache store အဖြစ် သုံးပုံ၊ ကိုယ်သုံးနေတဲ့ Cloudflare CDN က အတွင်းမှာ ဘယ်လို အလုပ်လုပ်လဲ ဆိုတာတွေ ပါမယ်။ Lab က $1/month lab VPS ပေါ်မှာ nginx cache ဖွင့်ပြီး hit/miss ကို header မှာ စစ်တာပဲ — production site ရဲ့ cache setting ကို ဒီအပတ်မှာ မပြင်ပါနဲ့၊ အရင် lab မှာ နားလည်အောင် လုပ်ပါ။


---

## Lesson 1 — Caching Concepts: Hit, Miss and TTL

**Cache** ဆိုတာ အဖြေကို မှတ်ထားပြီး နောက်တစ်ခါ တောင်းရင် အစကနေ ပြန်မတွက်ဘဲ မှတ်ထားတာ ပြန်ပေးတဲ့ နည်းပဲ။ ဥပမာ — website ရဲ့ home page ကို user ၁၀၀၀ က တောင်းရင် server က database ကို ၁၀၀၀ ခါ သွားမေးစရာ မလိုဘူး၊ ပထမတစ်ခါ တွက်ပြီး သိမ်းထားရင် ကျန်တဲ့ ၉၉၉ ခါက သိမ်းထားတာ ပြန်ပေးရုံပဲ။ ရလဒ်က — user အတွက် ပိုမြန်၊ server/database အတွက် ဝန်ပိုနည်း။ စာမေးပွဲ အဖြေကို ကျက်ထားသလိုပဲ — တစ်ခါ တွက်ပြီးရင် မှတ်ထားတာ ပြန်ဖြေတာ ပိုမြန်တယ်။

အခြေခံ စကားလုံးတွေ — **cache hit** ဆိုတာ တောင်းတဲ့အရာ cache ထဲမှာ ရှိလို့ တန်းပြန်ပေးနိုင်တာ (ကောင်းတယ်)။ **Cache miss** ဆိုတာ cache ထဲမှာ မရှိလို့ မူရင်းနေရာ (origin server/database) အထိ သွားယူရတာ (နှေးတယ်၊ ဒါပေမယ့် နောက်တစ်ခါအတွက် သိမ်းထားလိုက်တယ်)။ **Hit ratio** က hit ရာခိုင်နှုန်း — 90% ဆိုရင် request ၁၀ ခုမှာ ၉ ခုကို cache က ဖြေပေးနေတာ။ Cache ကောင်းမကောင်းကို ဒီနံပါတ်နဲ့ တိုင်းတယ်။

**TTL (Time To Live)** ဆိုတာ cache ထဲက အဖြေကို ဘယ်လောက်ကြာ ယုံမလဲ ဆိုတဲ့ သက်တမ်းပဲ။ TTL 60 စက္ကန့် ဆိုရင် အဖြေကို ၁ မိနစ် သိမ်းထားပြီး ကုန်သွားရင် အသစ် ပြန်ယူတယ်။ TTL တိုရင် data က အသစ်ဖြစ်နေပေမယ့် cache အကျိုး နည်းတယ်။ TTL ရှည်ရင် မြန်ပေမယ့် **stale** (အဟောင်း) data ပြန်ပေးမိနိုင်တယ်။ ဘယ် data က ဘယ်လောက် အဟောင်းခံလဲ ဆိုတာပေါ် မူတည်ပြီး ရွေးရတယ် — logo ပုံက လချီ ခံတယ်၊ ဈေးနှုန်းက မိနစ်ပိုင်းပဲ ခံတယ်၊ account balance က cache လုံးဝ မလုပ်သင့်ဘူး။

Cache က နေရာအမျိုးမျိုးမှာ ရှိနိုင်တယ် — **browser cache** (user ရဲ့ browser ထဲ)၊ **CDN cache** (Cloudflare လိုမျိုး၊ user နဲ့ နီးတဲ့နေရာ)၊ **reverse proxy cache** (nginx cache၊ ကိုယ့် server ပေါ်)၊ **application cache** (Redis၊ app က ကိုယ်တိုင် သိမ်းတာ)၊ database ကိုယ်တိုင်ရဲ့ cache။ Request တစ်ခုက ဒီအလွှာတွေကို အစဉ်လိုက် ဖြတ်သွားပြီး တစ်နေရာရာမှာ hit ရရင် အဲဒီကတင် ပြန်လှည့်တယ်။ အလွှာ များလေ မြန်လေ ဖြစ်ပေမယ့် "အဟောင်း ဘယ်အလွှာမှာ ပိတ်မိနေလဲ" ရှာရတာ ခက်လေပဲ။

ဘာ cache လုပ်သင့်လဲ ဆိုတဲ့ စည်းကမ်း — **ဖတ်တာ များပြီး ပြောင်းတာ နည်းတဲ့ data** က cache လုပ်ဖို့ အကောင်းဆုံးပဲ (product စာရင်း၊ blog post၊ ပုံတွေ၊ CSS/JS file)။ User တစ်ယောက်ချင်းစီအတွက် သီးသန့် data (account page) ကို shared cache မှာ မထားရ — တခြား user ကို ပြမိရင် အန္တရာယ် ကြီးတယ်။ ဒါကြောင့် HTTP header မှာ `Cache-Control: public` (အားလုံး မျှသုံးလို့ရ) နဲ့ `private` (browser ပဲ သိမ်းရ)၊ `no-store` (လုံးဝ မသိမ်းရ) ဆိုပြီး ခွဲထားတာ။

Real life case — VPN website ရဲ့ home page ကို user ထောင်ချီ ဝင်ကြည့်တယ်။ Page က database ကနေ plan ဈေးနှုန်းတွေ ဖတ်ပြီး ပြတာမို့ request တိုင်း database ကို ထိနေတယ်။ Cache TTL 5 မိနစ် ထားလိုက်တော့ database load က အများကြီး ကျသွားပြီး page က ပိုမြန်လာတယ်။ ဒါပေမယ့် ဈေးနှုန်း ပြောင်းလိုက်တဲ့အခါ ၅ မိနစ်အတွင်း user တွေက ဈေးအဟောင်း မြင်နေတယ် — ဒါက TTL ရဲ့ အပေးအယူပဲ။ ဈေးပြောင်းတာ ရှားပြီး ၅ မိနစ် နောက်ကျတာ လက်ခံနိုင်ရင် ဒီ cache က တန်တယ်။

### Commands and Tasks
```bash
curl -I https://example.com/
curl -s -D - -o /dev/null http://127.0.0.1:8080/ | grep -i -E 'cache|age|expires'
date && curl -s -I http://127.0.0.1:8080/ | grep -i -E 'date|age|expires'
```
- `curl -I https://example.com/` — Page ရဲ့ HTTP header တွေကို ကြည့်တယ် — Cache-Control၊ Age၊ CF-Cache-Status လို cache အချက်အလက် ပါတယ် (example.com က ဥပမာ domain)။ Expected output: HTTP/2 200 နဲ့ header ကြောင်းတွေ။ Common failure: -I က HEAD request ပို့တာမို့ တချို့ server က 405 ပြန်တတ်တယ် — အဲဒါဆိုရင် `curl -s -D - -o /dev/null <url>` သုံးပါ။
- `curl -s -D - -o /dev/null http://127.0.0.1:8080/ | grep -i -E 'cache|age|expires'` — Lab nginx က ပြန်တဲ့ header ထဲက cache နဲ့ ဆိုင်တာတွေပဲ စစ်ထုတ်ကြည့်တယ်။ Expected output: X-Cache-Status: MISS ဒါမှမဟုတ် HIT ကြောင်း။ Common failure: ဘာမှ မထွက်ရင် nginx က cache header မထည့်ထားသေးတာ — Module 5 lab config ကို စစ်ပါ။
- `date && curl -s -I http://127.0.0.1:8080/ | grep -i -E 'date|age|expires'` — Server အချိန်နဲ့ cache Age/Expires ကို နှိုင်းကြည့်တယ် — TTL ကုန်ခါနီးလား သိရတယ်။ Expected output: လက်ရှိအချိန်နဲ့ header ကြောင်းတွေ။ Common failure: Age header မပါရင် cache က Age မပို့တာ ဖြစ်နိုင်တယ်၊ X-Cache-Status ကို အဓိက ကြည့်ပါ။

---

## Lesson 2 — Cache Invalidation: The Hard Problem

Computer science မှာ နာမည်ကြီး စကားတစ်ခွန်း ရှိတယ် — "ခက်တဲ့ ပြဿနာ နှစ်ခုပဲ ရှိတယ်၊ cache invalidation နဲ့ နာမည်ပေးတာ"။ **Cache invalidation** ဆိုတာ မူရင်း data ပြောင်းသွားရင် cache ထဲက အဟောင်းကို ဖယ်ပစ်တာ/အသစ်နဲ့ လဲတာပဲ။ ဘာကြောင့် ခက်လဲဆိုတော့ data ပြောင်းတဲ့နေရာနဲ့ cache ရှိတဲ့နေရာက သီးခြားစီ ဖြစ်နေပြီး အလွှာတွေလည်း များလို့ပဲ — browser၊ CDN၊ nginx၊ Redis အကုန်လုံးမှာ အဟောင်း ကျန်နေနိုင်တယ်။

နည်းလမ်း ၁ — **TTL ကုန်တာ စောင့်တာ**။ အရိုးရှင်းဆုံးပဲ — ဘာမှ မလုပ်ဘဲ သက်တမ်းကုန်ရင် အသစ် ပြန်ယူတယ်။ အားနည်းချက်က TTL အတွင်း အဟောင်း မြင်နေရတာ။ ဈေးနှုန်း/အရေးကြီး data အတွက် TTL တိုတို ထားပြီး၊ ပုံ/CSS အတွက် TTL ရှည်ရှည် ထားတာ ဒီနည်းရဲ့ လက်တွေ့ပုံစံပဲ။ "Update လုပ်ပြီးလည်း အဟောင်း မြင်နေတယ်" ဆိုတဲ့ exam case ရဲ့ အဖြေအများစုက ဒါပဲ — TTL မကုန်သေးတာ။

နည်းလမ်း ၂ — **Purge / invalidate လုပ်တာ**။ Data ပြောင်းတာနဲ့ cache ကို တမင် ဖယ်ခိုင်းတာ — Cloudflare dashboard မှာ "Purge Cache" နှိပ်တာ၊ Redis မှာ key ဖျက်တာ၊ nginx cache file ဖျက်တာ။ မြန်ပေမယ့် ဘယ် cache အလွှာတွေကို purge လုပ်ရမလဲ အကုန် သိထားရတယ်၊ တစ်ခုခု လွတ်သွားရင် အဟောင်း ကျန်နေမယ်။ Purge အကုန် (purge everything) လုပ်ရင် cache အားလုံး လွတ်သွားပြီး origin server ကို request အကုန် ရောက်သွားလို့ server ဝန်ပိနိုင်တယ် — URL အလိုက် purge လုပ်တာ ပိုကောင်းတယ်။

နည်းလမ်း ၃ — **Versioned URL / cache busting**။ File နာမည်ထဲမှာ version ထည့်တာ — `style.css?v=2` ဒါမှမဟုတ် `app.a1b2c3.js` လိုမျိုး။ File ပြောင်းရင် URL အသစ် ဖြစ်သွားတော့ cache က အသစ်လို့ မြင်ပြီး ပြန်ယူတယ်၊ အဟောင်းက သူ့ဘာသာ သက်တမ်းကုန်သွားတယ်။ ဒါကြောင့် CSS/JS အတွက် TTL အရမ်းရှည်ရှည် (တစ်နှစ်) ထားလို့ရတာ — ပြောင်းရင် URL ပြောင်းသွားမှာမို့။ Website deploy လုပ်တိုင်း file နာမည် ပြောင်းပေးတဲ့ build tool တွေက ဒီနည်းကို သုံးတာ။

လက်တွေ့ စစ်ဆေးနည်း — user က အဟောင်း မြင်နေတယ်ဆိုရင် အလွှာလိုက် စစ်ပါ။ ၁) `curl -I` နဲ့ header ကြည့် — Age က ဘယ်လောက်လဲ၊ CF-Cache-Status က HIT လား။ ၂) URL နောက်မှာ `?test=123` ထည့်ပြီး တောင်းကြည့် — အသစ် မြင်ရရင် cache ပြဿနာ သေချာပြီ။ ၃) Browser private/incognito window နဲ့ ဖွင့်ကြည့် — browser cache ကို ဖယ်စစ်တာ။ ၄) Origin server ကို တိုက်ရိုက် တောင်းကြည့် — origin မှာ အသစ် ရှိလား။ ဒီအစဉ်နဲ့ စစ်ရင် အဟောင်း ပိတ်မိနေတဲ့ အလွှာကို တွေ့မယ်။

Real life case — website update လုပ်ပြီး logo အသစ် တင်လိုက်တယ်၊ ဒါပေမယ့် user တွေက logo အဟောင်းပဲ မြင်နေတယ်။ Server မှာ file အသစ် ရှိနေပြီ။ စစ်ကြည့်တော့ Cloudflare CDN cache မှာ logo အဟောင်းက TTL ကျန်နေသေးပြီး HIT ပြန်ပေးနေတာ။ ဖြေရှင်းနည်းက အဲဒီ URL ကို Cloudflare မှာ purge လုပ်တာ ဒါမှမဟုတ် logo file နာမည်ကို version ပြောင်းတာ (logo-v2.png)။ နောက်ပိုင်း deploy တိုင်းမှာ static file တွေကို versioned နာမည် သုံးတဲ့ အလေ့အကျင့် လုပ်လိုက်တော့ ဒီပြဿနာ မတက်တော့ဘူး။

### Commands and Tasks
```bash
curl -s -I "http://127.0.0.1:8080/style.css?v=2" | head -5
curl -s -I http://127.0.0.1:8080/ | grep -i "x-cache"
ls /var/cache/nginx/ 2>/dev/null | head
```
- `curl -s -I "http://127.0.0.1:8080/style.css?v=2" | head -5` — Versioned URL နဲ့ တောင်းကြည့်တယ် — ?v=2 က cache အသစ်လို့ မြင်စေတယ်။ Expected output: HTTP status နဲ့ header အစပိုင်း။ Common failure: quote မထည့်ရင် shell က ? ကို wildcard လို့ ထင်နိုင်တယ် — URL ကို quote အမြဲ ထည့်ပါ။
- `curl -s -I http://127.0.0.1:8080/ | grep -i "x-cache"` — Cache status header ကို စစ်တယ်။ Expected output: X-Cache-Status: HIT ဒါမှမဟုတ် MISS။ Common failure: header မရှိရင် nginx config မှာ add_header မထည့်ထားတာ — lab config စစ်ပါ။
- `ls /var/cache/nginx/ 2>/dev/null | head` — nginx cache file တွေ သိမ်းတဲ့ folder ကို ကြည့်တယ် (lab မှာ)။ Expected output: hash နာမည်နဲ့ subfolder တွေ။ Common failure: folder မရှိရင် nginx cache မ run သေးတာ ဒါမှမဟုတ် path မတူတာ — config ထဲက proxy_cache_path ကို စစ်ပါ။ သတိ — production cache folder ကို လက်နဲ့ မဖျက်ပါနဲ့။

---

## Lesson 3 — Redis: The Fast Shared Store

**Redis** ဆိုတာ memory (RAM) ထဲမှာ data သိမ်းတဲ့ key-value store ပဲ — disk ကို မသွားလို့ အရမ်းမြန်တယ် (microsecond အဆင့်)။ Data ကို **key → value** ပုံစံနဲ့ သိမ်းတယ် — ဥပမာ `session:abc123` → user အချက်အလက်၊ `cache:homepage` → page HTML။ Week 18 မှာ သင်ခဲ့တဲ့ shared session store အဖြစ် အသုံးအများဆုံးက Redis ပဲ။ ဒါ့အပြင် cache၊ rate limiting counter၊ queue အဖြစ်လည်း သုံးတယ်။

Prerequisite — lab server မှာ Redis တင်ပါ။ Ubuntu/Debian မှာ `apt update && apt install -y redis-server` (root မဟုတ်ရင် sudo ထည့်ပါ)၊ ပြီးရင် `systemctl status redis-server` နဲ့ run နေလား စစ်ပါ။ **အရေးကြီး သတိပေးချက်** — Redis ကို internet ပေါ် တိုက်ရိုက် မဖွင့်ရ။ Default အနေနဲ့ localhost (127.0.0.1) မှာပဲ နားထောင်တယ်၊ အဲဒီအတိုင်း ထားပါ။ Password မရှိဘဲ internet ဖွင့်ထားတဲ့ Redis ကို attacker တွေ အလွယ်တကူ ဝင်ပြီး data ဖျက်တာ/server သိမ်းတာ လုပ်တတ်တယ်။ App server တွေက Redis ကို private network အတွင်းကနေပဲ ချိတ်ရတယ်။

အခြေခံ command တွေ — `redis-cli ping` က PONG ပြန်ရင် Redis အသက်ရှင်နေတယ်။ `SET key value` က သိမ်းတယ်၊ `GET key` က ပြန်ဖတ်တယ်၊ `DEL key` က ဖျက်တယ်၊ `EXPIRE key 60` က ၆၀ စက္ကန့်အကြာမှာ အလိုလို ပျောက်အောင် TTL ထားတယ်၊ `TTL key` က ကျန်တဲ့ သက်တမ်း ပြတယ်။ Session သိမ်းတဲ့ပုံစံက — login ဝင်ရင် `SET session:<id> <user-data>` + `EXPIRE session:<id> 3600` (၁ နာရီ)၊ request တိုင်းမှာ `GET session:<id>` နဲ့ စစ်တယ်။ သက်တမ်းကုန်ရင် session အလိုလို ပျောက်သွားတယ် — ဒါက Redis က session အတွက် ကောင်းတဲ့ အကြောင်းပဲ။

Redis က memory ထဲမှာ ရှိတော့ server restart လုပ်ရင် data ပျောက်နိုင်တယ်။ Redis မှာ disk ကို snapshot ရေးတဲ့ persistence setting ရှိပေမယ့် session/cache အတွက်တော့ ပျောက်သွားရင် user တွေ ပြန် login ဝင်ရတာ/ cache ပြန်တည်ဆောက်ရတာပဲ ဖြစ်ပြီး အကြီးအကျယ် မပျက်ဘူး။ ဒါပေမယ့် **အရေးကြီး data ရဲ့ တစ်ခုတည်းသော မိတ္တူကို Redis ထဲမှာ မထားရ** — order/payment data က database ထဲမှာ ရှိရမယ်။ Redis က မြန်တဲ့ အရန်မှတ်ဉာဏ်၊ database က အမှန်တရား မှတ်တမ်းပဲ။

App နဲ့ ချိတ်ပုံ သဘောတရား — app code က Redis client library နဲ့ 127.0.0.1:6379 ကို ချိတ်ပြီး SET/GET လုပ်တယ်။ Cache ပုံစံက **cache-aside** လို့ ခေါ်တယ် — ၁) Redis မှာ အရင် ရှာ၊ တွေ့ရင် ပြန်ပေး (hit)၊ ၂) မတွေ့ရင် database က ဖတ် (miss)၊ ၃) Redis ထဲ TTL နဲ့ သိမ်းထား၊ ၄) ပြန်ပေး။ Data ပြောင်းရင် Redis key ကို ဖျက် (invalidate) လိုက်ရင် နောက် request က အသစ် ပြန်ယူမယ်။ ဒီပုံစံက app cache ရဲ့ စံပဲ။

Real life case — Week 18 ရဲ့ login ပြုတ်ကျတဲ့ ပြဿနာကို Redis နဲ့ ပြင်လိုက်တယ်။ App server နှစ်လုံးလုံးက session ကို Redis တစ်ခုတည်းမှာ သိမ်းပြီး ဖတ်တော့ request က ဘယ် server ရောက်ရောက် login မှတ်မိတယ်။ Server တစ်လုံး update လုပ်ဖို့ ရပ်လိုက်လည်း user တွေ logout မဖြစ်တော့ဘူး။ ဒါပေမယ့် Redis ကိုယ်တိုင် ကျသွားရင် login အကုန် ကျမယ် ဆိုတဲ့ SPOF အသစ် ပေါ်လာတယ် — Week 20 မှာ Redis ကို အရန် ထားတဲ့ HA ပုံစံ သင်မယ်။

### Commands and Tasks
```bash
apt update && apt install -y redis-server
systemctl status redis-server --no-pager | head -5
redis-cli ping
redis-cli SET session:demo123 "william" EX 3600
redis-cli GET session:demo123 && redis-cli TTL session:demo123
redis-cli DEL session:demo123
ss -tlnp | grep 6379
```
- `apt update && apt install -y redis-server` — Lab server မှာ Redis တင်တယ် (root မဟုတ်ရင် sudo ထည့်ပါ)။ Expected output: package download/install ပြီးတဲ့ ကြောင်းတွေ။ Common failure: internet/DNS မရရင် apt error ပြမယ် — lab server network စစ်ပါ။ Production မှာ မတင်ပါနဲ့၊ lab ပဲ။
- `systemctl status redis-server --no-pager | head -5` — Redis service run နေလား စစ်တယ်။ Expected output: Active: active (running) ကြောင်း။ Common failure: inactive ဆိုရင် `systemctl start redis-server` နဲ့ စပြီး `journalctl -u redis-server` နဲ့ log ကြည့်ပါ။
- `redis-cli ping` — Redis အသက်ရှင်လား စစ်တဲ့ အရိုးရှင်းဆုံး command။ Expected output: PONG။ Common failure: Could not connect ဆိုရင် Redis မ run သေးတာ — systemctl status နဲ့ စစ်ပါ။
- `redis-cli SET session:demo123 "william" EX 3600` — Session တစ်ခု သိမ်းပြီး TTL 3600 စက္ကန့် (၁ နာရီ) ထားတယ်။ Expected output: OK။ Common failure: quote မထည့်ရင် space ပါတဲ့ value က ကွဲသွားမယ်။ ဒါက lab ဥပမာ session ပဲ — တကယ့် session ID က ရှည်ပြီး မှန်းရခက်တဲ့ random ဖြစ်ရမယ်။
- `redis-cli GET session:demo123 && redis-cli TTL session:demo123` — Session ကို ပြန်ဖတ်ပြီး ကျန်တဲ့ သက်တမ်း ကြည့်တယ်။ Expected output: "william" နဲ့ 3600 နီးပါး နံပါတ်။ Common failure: (nil) ပြန်လာရင် key မရှိတော့တာ — TTL ကုန်သွားတာ ဒါမှမဟုတ် ဖျက်ပြီးသား။ TTL က -1 ဆိုရင် သက်တမ်း မထားထားဘူး၊ -2 ဆိုရင် key မရှိဘူး။
- `redis-cli DEL session:demo123` — Session ကို ဖျက်တယ် — logout/invalidate လုပ်တဲ့ ပုံစံ။ Expected output: (integer) 1 (key တစ်ခု ဖျက်ပြီး)။ Common failure: 0 ပြန်လာရင် key က မရှိပြီးသား။ Cache invalidation ကလည်း ဒီလိုပဲ — data ပြောင်းရင် key ဖျက်လိုက်တယ်။
- `ss -tlnp | grep 6379` — Redis က ဘယ် address မှာ နားထောင်နေလဲ စစ်တယ်။ Expected output: 127.0.0.1:6379 (localhost ပဲ — လုံခြုံတယ်)။ Common failure/အန္တရာယ်: 0.0.0.0:6379 ဆိုရင် internet ဘက်ပါ ဖွင့်ထားတာ — firewall/config ချက်ချင်း စစ်ပါ၊ password မရှိဘဲ မဖွင့်ရ။

---

## Lesson 4 — CDN and Cloudflare: Answer From Nearby

**CDN (Content Delivery Network)** ဆိုတာ ကမ္ဘာအနှံ့ နေရာအများကြီးမှာ cache server (edge location) တွေ ထားပြီး user နဲ့ အနီးဆုံးနေရာကနေ အဖြေပေးတဲ့ စနစ်ပဲ။ Yangon က user က Singapore edge ကနေ page ရရင် Europe က origin server အထိ သွားစရာ မလိုတော့လို့ ပိုမြန်တယ်။ ပထမ user က တောင်းရင် edge က origin ကနေ ယူပြီး သိမ်းထားတယ် (miss)၊ နောက် user တွေက edge ကနေပဲ ရတယ် (hit)။ **Cloudflare** က ကိုယ်သုံးနေတဲ့ CDN ပဲ — domain ရဲ့ DNS ကို Cloudflare ဆီ ညွှန်းထားပြီး proxy (orange cloud) ဖွင့်ထားရင် traffic က Cloudflare edge ကို အရင် ဖြတ်သွားတယ်။

Cloudflare က cache တင်မကဘူး — DDoS protection (attack traffic ကို edge မှာ စစ်ထုတ်တာ)၊ TLS/HTTPS certificate၊ WAF (web application firewall)၊ DNS hosting တွေပါ ပေးတယ်။ ဒါကြောင့် VPN subscription frontend တွေကို Cloudflare/Vercel နောက်မှာ ထားတာက origin server ကို ဖုံးထားပြီး ကာကွယ်ပေးတာ ဖြစ်တယ်။ ဒါပေမယ့် သတိထားပါ — Cloudflare က **HTTP/HTTPS traffic** ကိုပဲ proxy လုပ်တယ်၊ VPN protocol traffic (WireGuard/Xray port တွေ) က Cloudflare CDN ကို ဖြတ်လို့မရဘူး၊ အဲဒါတွေက server ကို တိုက်ရိုက် သွားရတယ်။

Cloudflare cache အလုပ်လုပ်ပုံ အသေးစိတ် — default အနေနဲ့ Cloudflare က **static file** တွေကိုပဲ cache လုပ်တယ် (ပုံ၊ CSS၊ JS)။ HTML page တွေကို default cache မလုပ်ဘူး — page rule/cache rule နဲ့ ဖွင့်မှ လုပ်တယ်။ ဒါကြောင့် "Cloudflare တင်ထားပေမယ့် page က origin ကိုပဲ သွားနေတယ်" ဆိုတာ ဖြစ်တတ်တယ်။ Response header ထဲက **CF-Cache-Status** ကို ကြည့်ပါ — HIT (edge က ဖြေတာ)၊ MISS (origin က ယူတာ)၊ DYNAMIC (cache မလုပ်ဘဲ origin ကို ပို့တာ)၊ BYPASS/EXPIRED စသဖြင့် ပြတယ်။ ဒီ header က CDN ပြဿနာ ရှာတဲ့ ပထမဆုံး နေရာပဲ။

**Origin ကို ကာကွယ်ခြင်း** — CDN သုံးရင် origin server က Cloudflare က လာတဲ့ traffic ကိုပဲ လက်ခံသင့်တယ်။ မဟုတ်ရင် attacker က origin IP ကို တိုက်ရိုက် တိုက်ပြီး CDN ကို ကျော်သွားနိုင်တယ်။ နည်းလမ်းတွေက — firewall မှာ Cloudflare IP range တွေကိုပဲ ဖွင့်တာ၊ Cloudflare Tunnel သုံးတာ (origin က အပြင် ချိတ်ဆက်မှု လုပ်တာမို့ port ဖွင့်စရာ မလို)၊ Authenticated Origin Pulls သုံးတာ။ ကိုယ့် setup မှာ Tunnel/Access သုံးနေတာက ဒီသဘောတရားပဲ။ အရေးကြီးတာ — origin IP ကို public မှာ မပေါ်အောင် ထားပါ။

CDN ရဲ့ အပေးအယူတွေ — cache ကြောင့် အဟောင်း ပြဿနာ (Module 2)၊ dynamic/personalized page တွေကို cache လုပ်ရခက်တာ၊ Cloudflare ကျရင် site လည်း ကျသလို ဖြစ်တာ (ရှားပေမယ့် ဖြစ်တတ်တယ်)။ ပြီးတော့ **cache rule မှားရင် private page ကို public cache ထဲ ထည့်မိပြီး တခြား user ကို ပြမိနိုင်တဲ့** အန္တရာယ် ရှိတယ် — logged-in page တွေကို cache လုပ်တဲ့ rule ကို အထူး သတိထားပါ။ စည်းကမ်း — static file ကို ရဲရဲ cache လုပ်၊ HTML ကို သတိနဲ့၊ private data ကို လုံးဝ မ cache လုပ်နဲ့။

Real life case — learning website ကို Cloudflare Access နဲ့ ကာထားပြီး Workers ကနေ serve လုပ်တယ်။ User ဝင်ရင် အရင်ဆုံး Cloudflare edge က Access login စစ်တယ်၊ ပြီးမှ Worker က page ပေးတယ်။ Static asset တွေက edge cache ကနေ မြန်မြန် ရတယ်။ နောက်တစ်မျိုး — subscription frontend က Vercel/Cloudflare နောက်မှာ ရှိပြီး origin VPS ကို တိုက်ရိုက် မမြင်ရဘူး။ ဒါတွေအားလုံးက CDN/edge သဘောတရားရဲ့ လက်တွေ့ပဲ — user က edge ကို မြင်တယ်၊ origin က နောက်မှာ ဖုံးနေတယ်။

### Commands and Tasks
```bash
dig +short example.com
curl -s -I https://example.com/ | grep -i -E 'cf-cache|server|age'
curl -s -o /dev/null -w "ttfb=%{time_starttransfer}s total=%{time_total}s\n" https://example.com/
```
- `dig +short example.com` — Domain က ဘယ် IP ကို ညွှန်းနေလဲ စစ်တယ် (example.com က ဥပမာ)။ Expected output: IP address တစ်ခု ဒါမှမဟုတ် အများကြီး။ Cloudflare proxy ဖွင့်ထားရင် ပြန်လာတဲ့ IP က Cloudflare edge IP ဖြစ်ပြီး origin IP မဟုတ်ဘူး။ Common failure: dig မရှိရင် `nslookup example.com` သုံးပါ။
- `curl -s -I https://example.com/ | grep -i -E 'cf-cache|server|age'` — Cloudflare cache status ကို header မှာ စစ်တယ်။ Expected output: cf-cache-status: HIT/MISS/DYNAMIC နဲ့ server: cloudflare ကြောင်း (Cloudflare နောက်က site ဆိုရင်)။ Common failure: cf header မရှိရင် site က Cloudflare proxy နောက်မှာ မရှိတာ (DNS only/grey cloud ဖြစ်နိုင်တယ်)။
- `curl -s -o /dev/null -w "ttfb=%{time_starttransfer}s total=%{time_total}s\n" https://example.com/` — Page ရဲ့ တုံ့ပြန်ချိန် (TTFB) နဲ့ စုစုပေါင်းချိန် တိုင်းတယ် — cache hit ဆိုရင် TTFB တိုတယ်။ Expected output: ttfb=0.123s total=0.234s လိုမျိုး။ Common failure: ပထမတစ်ခါ နှေးပြီး ဒုတိယတစ်ခါ မြန်ရင် အဲဒါ cache miss → hit ဖြစ်သွားတာ။

---

## Lesson 5 — Guided Lab: nginx Cache Hit and Miss

ဒီ lab က **$1/month lab VPS ပေါ်မှာပဲ** လုပ်ပါ။ Prerequisite — nginx တင်ထားရမယ် (`nginx -v` နဲ့ စစ်၊ မရှိရင် lab မှာ `apt update && apt install -y nginx`)၊ curl ရှိရမယ်၊ Week 18 lab app လိုမျိုး backend app တစ်ခု port 8001 မှာ run နေရင် ပိုကောင်းတယ် (မရှိရင် notes ထဲက သေးသေး python app ကို သုံးပါ)။ ရည်ရွယ်ချက်က nginx ကို reverse proxy + cache အဖြစ် ထားပြီး ပထမ request MISS၊ ဒုတိယ request HIT ဖြစ်တာကို header မှာ ကိုယ်တိုင် မြင်ဖို့ပဲ။

Config သဘောတရား — `proxy_cache_path` က cache file တွေ သိမ်းမယ့် folder နဲ့ အရွယ်အစား သတ်မှတ်တယ်။ `proxy_cache` က ဒီ location အတွက် cache ဖွင့်တယ်။ `proxy_cache_valid 200 60s` က အောင်မြင်တဲ့ (200) အဖြေကို ၆၀ စက္ကန့် cache လုပ်ခိုင်းတယ်။ `add_header X-Cache-Status $upstream_cache_status` က hit/miss ကို header မှာ ပြခိုင်းတယ် — ဒါ မပါရင် cache အလုပ်လုပ်လား မမြင်ရဘူး။ Config အပြည့်အစုံကို notes ထဲမှာ ပေးထားတယ်၊ lab server ရဲ့ /etc/nginx/conf.d/cache-lab.conf အဖြစ် သိမ်းပါ။

အဆင့်တွေ — ၁) backend app ကို port 8001 မှာ စ (အချိန်ပြတဲ့ page ဆိုရင် cache ကို မြင်ရလွယ်တယ်)၊ ၂) nginx cache config ထည့်ပြီး `nginx -t` နဲ့ စစ်၊ reload လုပ်၊ ၃) `curl -I http://127.0.0.1:8080/` ပထမတစ်ခါ — MISS မြင်ရမယ်၊ ၄) ချက်ချင်း ဒုတိယတစ်ခါ — HIT မြင်ရမယ်၊ page ထဲက အချိန်က မပြောင်းဘူး (cache က ပြန်ပေးနေတာ)၊ ၅) ၆၁ စက္ကန့် စောင့်ပြီး ထပ်တောင်း — TTL ကုန်လို့ MISS ပြန်ဖြစ်ပြီး အချိန်အသစ် မြင်ရမယ်။

ပြဿနာ ရှာနည်း — HIT လုံးဝ မဖြစ်ရင် စစ်ရမှာတွေက — backend က `Cache-Control: no-store` header ပို့နေလား (ပို့ရင် nginx က cache မလုပ်ဘူး)၊ Set-Cookie header ပါနေလား (cookie ပါတဲ့ အဖြေကို nginx က default cache မလုပ်ဘူး — private data ကာကွယ်ဖို့)၊ config က reload ဖြစ်ပြီလား။ ဒီအချက်တွေက production မှာလည်း cache မလုပ်မိတဲ့ အကြောင်းရင်း အများဆုံးပဲ။ Lab ပြီးရင် config ကို ဖယ်ပြီး nginx reload ပြန်လုပ်ပါ၊ ရလဒ်ကို linux-notes ထဲ commit လုပ်ပါ။

Real life case — ဒီ lab က Cloudflare နောက်ကွယ်မှာ ဖြစ်နေတာရဲ့ အသေးစား ပုံစံပဲ။ nginx cache မှာ MISS → HIT → TTL ကုန်ပြီး MISS ပြန်ဖြစ်တာ မြင်ဖူးရင် Cloudflare ရဲ့ CF-Cache-Status ကိုလည်း အဓိပ္ပာယ် ဖတ်တတ်သွားမယ်။ Production မှာ "page က အဟောင်း ပြနေတယ်" ဆိုရင် header ကြည့်ပြီး ဘယ်အလွှာက cache က ပြန်ပေးနေလဲ ရှာတဲ့ အလေ့အကျင့် ရသွားမယ်။

### Commands and Tasks
```bash
nginx -v
nano /etc/nginx/conf.d/cache-lab.conf
nginx -t && systemctl reload nginx
curl -s -I http://127.0.0.1:8080/ | grep -i x-cache
curl -s http://127.0.0.1:8080/ && sleep 2 && curl -s http://127.0.0.1:8080/
rm /etc/nginx/conf.d/cache-lab.conf && nginx -t && systemctl reload nginx
```
- `nginx -v` — nginx တင်ထားလား၊ version ဘယ်လောက်လဲ စစ်တယ်။ Expected output: nginx version: nginx/1.x.x။ Common failure: command not found ဆိုရင် lab မှာ `apt update && apt install -y nginx` နဲ့ တင်ပါ (root မဟုတ်ရင် sudo)။
- `nano /etc/nginx/conf.d/cache-lab.conf` — Lab cache config file ကို ဖန်တီး/ပြင်တယ် — notes ထဲက config ကို ကူးထည့်ပါ။ Expected output: nano editor ပွင့်လာမယ် (Ctrl+O save၊ Ctrl+X ထွက်)။ Common failure: permission denied ဆိုရင် sudo နဲ့ ဖွင့်ပါ။ ဒီ file က lab အတွက်ပဲ၊ production config ကို မထိပါနဲ့။
- `nginx -t && systemctl reload nginx` — Config မှန်လား စစ်ပြီးမှ reload လုပ်တယ်။ Expected output: syntax is ok / test is successful ကြောင်းတွေ။ Common failure: nginx -t က error ပြရင် reload မလုပ်ပါနဲ့ — error ကြောင်းနံပါတ်ကို ကြည့်ပြီး config ပြင်ပါ။ ဒီအစဉ်က production မှာလည်း အမြဲ သုံးရမယ့် အလေ့အကျင့်ပဲ။
- `curl -s -I http://127.0.0.1:8080/ | grep -i x-cache` — Cache status စစ်တယ် — ပထမတစ်ခါ MISS၊ ဒုတိယတစ်ခါ HIT မြင်ရမယ်။ Expected output: X-Cache-Status: MISS/HIT။ Common failure: အမြဲ MISS ဖြစ်နေရင် backend header (no-store/Set-Cookie) ကို စစ်ပါ၊ config reload ဖြစ်လား စစ်ပါ။
- `curl -s http://127.0.0.1:8080/ && sleep 2 && curl -s http://127.0.0.1:8080/` — Page ကို နှစ်ခါ တောင်းပြီး အကြောင်းအရာ တူလား ကြည့်တယ် — backend က အချိန်ပြရင် cache hit မှာ အချိန် မပြောင်းဘူး။ Expected output: အချိန်တူတဲ့ စာသား နှစ်ကြောင်း။ Common failure: အချိန် ပြောင်းနေရင် cache မလုပ်မိတာ — X-Cache-Status header နဲ့ အတူ စစ်ပါ။
- `rm /etc/nginx/conf.d/cache-lab.conf && nginx -t && systemctl reload nginx` — Lab ပြီးရင် cache config ကို ဖယ်ပြီး nginx ကို မူလအတိုင်း ပြန်ထားတယ်။ Expected output: config test successful။ Common failure: file မရှိရင် rm error ပြမယ် — path မှန်လား စစ်ပါ။ Lab အကြွင်းအကျန် မထားခဲ့ပါနဲ့။

---

## Extra Notes and Lab Details
### Cache Layers Table
| အလွှာ | ဥပမာ | ဘယ်သူ့အတွက် |
|---|---|---|
| Browser cache | User ရဲ့ browser | အဲဒီ user တစ်ယောက်တည်း |
| CDN edge cache | Cloudflare | နီးစပ်ရာ user အားလုံး (public data ပဲ) |
| Reverse proxy cache | nginx proxy_cache | ကိုယ့် server ဆီ လာသူ အားလုံး |
| App cache | Redis | App server အားလုံး မျှသုံး |
| Database cache | DB buffer pool | Database ကိုယ်တိုင် |

### Lab Backend App (time_app.py)
Backend က အချိန်ပြတဲ့ page ဖြစ်ရင် cache hit မှာ အချိန် မပြောင်းတာ မြင်ရလွယ်တယ်။

```python
from http.server import BaseHTTPRequestHandler, HTTPServer
import datetime
class H(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/plain")
        self.end_headers()
        now = datetime.datetime.now().isoformat(timespec="seconds")
        self.wfile.write(f"backend time: {now}\n".encode())
    def log_message(self, *args):
        pass
HTTPServer(("127.0.0.1", 8001), H).serve_forever()
```

### Lab nginx Cache Config (/etc/nginx/conf.d/cache-lab.conf)
```nginx
proxy_cache_path /var/cache/nginx/lab levels=1:2 keys_zone=lab_cache:10m max_size=100m inactive=10m;

server {
    listen 8080;
    location / {
        proxy_pass http://127.0.0.1:8001;
        proxy_cache lab_cache;
        proxy_cache_valid 200 60s;
        add_header X-Cache-Status $upstream_cache_status;
    }
}
```

### Lab Steps Checklist
1. `nginx -v` — မရှိရင် lab မှာ `apt update && apt install -y nginx redis-server`
2. Backend app ကို port 8001 မှာ စ (`python3 time_app.py &`)
3. Cache config ကို `/etc/nginx/conf.d/cache-lab.conf` ထဲ ထည့်
4. `nginx -t && systemctl reload nginx` — config စစ်ပြီးမှ reload
5. `curl -s -I http://127.0.0.1:8080/ | grep -i x-cache` — ပထမ MISS
6. ချက်ချင်း ထပ်တောင် — HIT၊ page အချိန် မပြောင်း
7. ၆၁ စက္ကန့် စောင့်၊ ထပ်တောင် — TTL ကုန်လို့ MISS ပြန်ဖြစ်
8. Redis စမ်း — `redis-cli ping`, SET/GET/TTL/DEL session ဥပမာ
9. Lab config ဖယ်၊ reload၊ ရလဒ်ကို linux-notes ထဲ commit + push

### Redis Session Pattern
```bash
redis-cli SET session:demo123 "william" EX 3600   # login: သိမ်း + TTL 1 နာရီ
redis-cli GET session:demo123                     # request တိုင်း: စစ်
redis-cli TTL session:demo123                     # ကျန်တဲ့ သက်တမ်း
redis-cli DEL session:demo123                     # logout / invalidate
ss -tlnp | grep 6379                              # 127.0.0.1 ပဲ ဖြစ်ရမယ်!
```

---

## Exam Cases
> Case: site update လုပ်ပြီးလည်း user တွေ အဟောင်းပဲ မြင်နေတယ်။ ဘာကြောင့်လဲ။

Cache အလွှာတွေ စဉ်းစားပါ — browser၊ Cloudflare CDN၊ nginx၊ Redis ဘယ်မှာ အဟောင်း ကျန်နေနိုင်လဲ။ Header စစ်ပုံ (Age၊ CF-Cache-Status)၊ ?v= ထည့်စမ်းပုံ၊ incognito စမ်းပုံ၊ origin တိုက်ရိုက် တောင်းပုံ စဉ်းစားပါ။ ဖြေရှင်းနည်း — TTL စောင့်တာ၊ URL purge လုပ်တာ၊ versioned URL သုံးတာ ဘယ်ဟာ သင့်တော်လဲ စဉ်းစားပါ။

> Case: Redis server ကျသွားတယ်။ Website က ဘာဖြစ်မလဲ — session နဲ့ cache နှစ်မျိုးလုံးအတွက် စဉ်းစားပါ။

Session က Redis ထဲမှာ ရှိရင် user အကုန် logout ဖြစ်နိုင်လား စဉ်းစားပါ။ Cache ပဲ ဆိုရင် app က database ကနေ ပြန်ဖတ်ပြီး နှေးသွားရုံလား စဉ်းစားပါ။ App code က Redis မရရင် error ပြမလား၊ fallback ရှိလား စဉ်းစားပါ။ HA အရန် ထားဖို့ လိုလား စဉ်းစားပါ (Week 20)။

> Case: Logged-in user ရဲ့ account page ကို တခြား user က မြင်နေရတယ်လို့ report လာတယ်။ Cache နဲ့ ဆိုင်နိုင်လား၊ ဘာတွေ ချက်ချင်း စစ်မလဲ?

Private page ကို public/shared cache ထဲ ထည့်မိတဲ့ cache rule ရှိလား စဉ်းစားပါ။ Cache-Control header က public ဖြစ်နေလား၊ Cloudflare cache rule က HTML ကို cache လုပ်နေလား စစ်ပုံ စဉ်းစားပါ။ ချက်ချင်း purge လုပ်ပြီး rule ပြင်ဖို့၊ private/no-store ထားဖို့ စဉ်းစားပါ။

---

## Cheat Sheet
```bash
curl -I https://example.com/   # Header ကြည့် (Cache-Control/Age/CF-Cache-Status)
curl -s -I http://127.0.0.1:8080/ | grep -i x-cache   # nginx cache HIT/MISS စစ်
curl -s -I "http://127.0.0.1:8080/style.css?v=2"   # Versioned URL နဲ့ cache bust လုပ်
dig +short example.com   # Domain ညွှန်းတဲ့ IP ကြည့် (CDN edge လား)
redis-cli ping   # Redis အသက်ရှင်လား (PONG)
redis-cli SET session:demo123 "william" EX 3600   # Session သိမ်း + TTL 1 နာရီ
redis-cli GET session:demo123   # Session ပြန်ဖတ်
redis-cli TTL session:demo123   # ကျန်တဲ့ သက်တမ်း ကြည့်
redis-cli DEL session:demo123   # Session/cache key ဖျက် (invalidate)
ss -tlnp | grep 6379   # Redis က localhost ပဲ နားထောင်လား စစ်
nginx -t && systemctl reload nginx   # Config စစ်ပြီးမှ reload
systemctl status redis-server --no-pager | head -5   # Redis service အခြေအနေ
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Data Systems in Depth — Storage, CAP and Scale](#/deep/data-systems)** — Database ရွေးတာက B-Tree vs LSM လို storage mechanism ကနေ စဉ်းစားရတယ်။ Scale ကိစ္စတိုင်းကို ဂဏန်းနဲ့ တွက်ကြည့်တဲ့ အလေ့အကျင့်က senior နဲ့ junior ကွာခြားချက်ပါ။
