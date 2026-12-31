# Limits: Rate Limits, Software Limits, and Hardware Limits
Special Deep Learning Lesson · 2 Hours · For William
ဒီ lesson က William ရဲ့ Safe Route production မှာ တကယ်ဖြစ်ခဲ့တဲ့ ပြဿနာတစ်ခုကနေ စတယ်။ Server CPU က 6% ပဲ သုံးနေတယ်၊ RAM လည်း မပြည့်ဘူး၊ ဒါပေမယ့် user တွေက error ရနေတယ်။ December 30 peak မှာ alert 31,656 ခု၊ HTTP 500 error 13,506 ခု ဖြစ်ခဲ့တယ်။ Hardware က အားကောင်းနေရဲ့သားနဲ့ ဘာလို့ ပျက်တာလဲ။ အဖြေက **limit** တစ်ခုကို ထိသွားလို့ပဲ။ nginx ရဲ့ default `worker_connections 768` ဆိုတဲ့ software limit ကို ထိသွားတာ။ WebSocket session တစ်ခုက connection 2 ခု သုံးတယ်ဆိုရင် 768 ÷ 2 = session 384 ခုလောက်ပဲ လက်ခံနိုင်တယ်။ 385 ခုမြောက် user လာတဲ့အခါ CPU ဘယ်လောက် အားလပ်လပ်၊ nginx က "မရတော့ဘူး" လို့ ငြင်းတယ်။ Fix က `worker_connections 4096` နဲ့ `worker_rlimit_nofile 8192` တင်လိုက်တာပဲ။

> အဓိက အတွေးအခေါ် — System တစ်ခု ပျက်တဲ့အခါ hardware အားကုန်သွားလို့ ပျက်တာ ရှားတယ်။ တစ်နေရာရာက limit တစ်ခုကို အရင် ထိသွားလို့ ပျက်တာ များတယ်။ DevOps engineer ရဲ့ အလုပ်က အဲဒီ limit တွေ ဘယ်မှာရှိလဲ၊ ဘယ်လောက်လဲ၊ ဘယ်တော့ ထိမလဲ ဆိုတာ ကြိုသိထားဖို့ပဲ။

ဒီ 2 နာရီ lesson ပြီးရင် William က ဒါတွေ လုပ်တတ်လာမယ်။
- Limit အမျိုးအစား 4 မျိုးကို ခွဲခြားတတ်မယ် — rate, concurrency, quota, resource။
- Limit တွေ app, OS, kernel, hardware, provider ဆိုတဲ့ layer အသီးသီးမှာ ဘယ်လို ထပ်နေလဲ မြင်တတ်မယ်။
- Rate limit algorithm 4 မျိုးကို နံပါတ်နဲ့ တွက်ပြတတ်မယ်။
- `worker_connections`, connection pool, file descriptor, ephemeral port စတာတွေကို ကိုယ့် user အရေအတွက်နဲ့ တွက်ပြီး sizing လုပ်တတ်မယ်။
- Limit ထိတဲ့အခါ ဖြစ်တဲ့ retry storm, thundering herd စတဲ့ failure mode တွေကို ကြိုကာကွယ်တတ်မယ်။
- Lab VPS ပေါ်မှာ limit တွေကို ကိုယ်တိုင် ထိအောင် လုပ်ပြီး error message ကို မျက်စိနဲ့ မြင်ဖူးမယ်။

---

## How to Use This Lesson
ဒီ lesson ကို တစ်ထိုင်တည်း 2 နာရီ ဖတ်ဖို့ ဒီဇိုင်းလုပ်ထားတယ်။ ဒါပေမယ့် အပိုင်းခွဲဖတ်လည်း ရတယ်။ အရေးကြီးတာက Lab အပိုင်းကို မကျော်ဖို့ပဲ — limit ဆိုတာ ဖတ်ရုံနဲ့ မမှတ်မိဘူး၊ ကိုယ်တိုင် ထိအောင် လုပ်ဖူးမှ မှတ်မိတာ။

| Section | Time | What You Do |
|---|---:|---|
| Prerequisites + Part 1: What Is a Limit | 13 min | Concept တွေ နားလည်အောင် ဖတ်ပါ |
| Part 2: Where Limits Live | 8 min | Layer diagram ကို ကြည့်ပြီး Safe Route နဲ့ တိုက်စစ်ပါ |
| Part 3: Rate Limit Algorithms | 18 min | နံပါတ်တွေကို စာရွက်ပေါ်မှာ ကိုယ်တိုင် တွက်ပါ |
| Part 4: Concurrency Limits | 14 min | Little's Law ဥပမာကို လိုက်တွက်ပါ |
| Part 5: OS and Kernel Limits | 14 min | Error message တွေကို မှတ်ထားပါ |
| Part 6: Hardware and Provider Limits | 8 min | ကိုယ့် Vultr quota ကို သတိရပါ |
| Part 7: Failure Modes | 10 min | Retry storm ပုံကို စိတ်ထဲ မြင်အောင် ဖတ်ပါ |
| Part 8: Sizing Calculations | 10 min | Worked example 4 ခုကို လိုက်တွက်ပါ |
| Part 9: Monitoring Headroom | 5 min | Alert threshold တွေ မှတ်ပါ |
| Part 10 + Real Cases Recap | 5 min | Checklist ကို screenshot ရိုက်ထားပါ |
| Labs | 15 min | Lab VPS ပေါ်မှာ ကိုယ်တိုင် စမ်းပါ |
| **Total** | **120 min** | |

ဖတ်နေရင်း နံပါတ်တွေ တွေ့ရင် ကျော်မသွားပါနဲ့။ Calculator ဖွင့်ပြီး လိုက်တွက်ပါ။ Limit ပညာက နံပါတ်ပညာပဲ — "များတယ်၊ နည်းတယ်" ဆိုတဲ့ ခံစားချက်နဲ့ မရဘူး၊ "384 sessions" ဆိုတဲ့ အတိအကျနဲ့မှ ရတာ။

---

## Prerequisites
ဒီ lesson မစခင် အောက်ပါ အချက်တွေ သိထားရမယ်။ မသိသေးရင် အရင် ပြန်ဖတ်ပါ — ဒီ lesson ထဲမှာ အဲဒါတွေကို အစအဆုံး ပြန်မရှင်းဘူး။
1. **Process နဲ့ file descriptor အခြေခံ** — Linux မှာ open လုပ်ထားတဲ့ file, socket, pipe အားလုံးကို နံပါတ်တစ်ခုစီနဲ့ ကိုယ်စားပြုတယ်၊ အဲဒါကို file descriptor (fd) လို့ ခေါ်တယ်။ Socket connection တစ်ခုလည်း fd တစ်ခုပဲ။
2. **TCP connection ဆိုတာ ဘာလဲ** — Client နဲ့ server ကြား ချိတ်ဆက်မှုတစ်ခု၊ port နံပါတ်တွေနဲ့ ခွဲခြားတယ်။ WebSocket ဆိုတာ HTTP ကနေ စပြီး ကြာရှည် ဖွင့်ထားတဲ့ connection တစ်ခု။
3. **nginx reverse proxy အခြေခံ** — nginx က client connection ကို လက်ခံပြီး နောက်က backend (ဥပမာ 3x-ui / Xray) ဆီ ထပ်ချိတ်ပေးတယ်။ ဒါကြောင့် session တစ်ခုမှာ connection 2 ခု ဖြစ်နေတာ။
4. **HTTP status code အခြေခံ** — 200 OK, 429 Too Many Requests, 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable။
5. **systemd service အခြေခံ** — `systemctl status`, `journalctl -u <service>` နဲ့ log ကြည့်တတ်ရမယ်။
6. **အခြေခံ ဂဏန်းတွက်ချက်** — Division, multiplication, percentage။ ဒါပဲ လိုတယ်၊ calculus မလိုဘူး။
Lab အတွက် လိုတာတွေ —
- Lab VPS တစ်လုံး (production Singapore VPS လုံးဝ မသုံးပါနဲ့ — Lab မှာ limit ကို တမင် ထိအောင် လုပ်မှာ ဖြစ်လို့ production မှာ စမ်းရင် user တွေ ထိခိုက်မယ်)။
- SSH နဲ့ ဝင်တတ်ရမယ်။ Terminal မှာ command တစ်ကြောင်းချင်း ရိုက်တတ်ရမယ်။
- nginx install လုပ်ထားရင် ပိုကောင်းတယ်။ မရှိရင် Lab 3 မှာ install လုပ်နည်းပါ ထည့်ထားတယ်။
- Python 3 ရှိရမယ် (`python3 --version` နဲ့ စစ်ပါ)။

> သတိ — ဒီ lesson ထဲက command အားလုံးက **lab VPS အတွက်ပဲ**။ Production မှာ limit ပြောင်းချင်ရင် အရင် backup ယူ၊ အချိန်ရွေး၊ တစ်ခုချင်း ပြောင်းပြီး verify လုပ်ရမယ်။

---

## Part 1: What Is a Limit

### Four Types of Limits
Limit ဆိုတာ "ဒီထက် ပိုမရဘူး" ဆိုတဲ့ စည်းတစ်ခုပဲ။ ဒါပေမယ့် စည်းအမျိုးအစား 4 မျိုး ရှိတယ်။ ခွဲမသိရင် ပြဿနာ ရှာတဲ့အခါ လမ်းလွဲတယ်။
**1. Rate Limit — အချိန်တစ်ယူနစ်အတွင်း ဘယ်နှခု** "တစ်မိနစ်ကို request 30 ခုပဲ" ဆိုတာမျိုး။ Safe Route ရဲ့ registration Worker မှာ APP_KEY rate limit ရှိတယ် — IP တစ်ခုက 60 seconds အတွင်း request 30 ခု (all requests), account အသစ် ဖန်တီးတာဆိုရင် 10 ခုပဲ။ ဒါက rate limit။ ဥပမာ နောက်တစ်ခု — fail2ban က SSH login fail 5 ကြိမ်ကို 10 minutes အတွင်း လုပ်ရင် 1 hour ban တယ်။ ဒါလည်း rate limit ပဲ၊ ဒါပေမယ့် ရည်ရွယ်ချက်က security။ Rate limit ထိရင် များသောအားဖြင့် HTTP 429 Too Many Requests ပြန်တယ်။ **2. Concurrency Limit — တစ်ပြိုင်နက် ဘယ်နှခု** "အခု ဒီအချိန်မှာ connection 768 ခုပဲ တစ်ပြိုင်နက် ဖွင့်ထားလို့ရမယ်" ဆိုတာမျိုး။ nginx `worker_connections 768` က concurrency limit။ Database connection pool size 10 ဆိုတာလည်း concurrency limit ပဲ — တစ်ပြိုင်နက် query 10 ခုပဲ run လို့ရမယ်၊ 11 ခုမြောက်က စောင့်ရမယ်။ Rate နဲ့ concurrency ကွာခြားချက်ကို သေချာ မှတ်ပါ။ Rate က "တစ်မိနစ်ကို ဘယ်နှခု ဝင်လာလဲ"၊ concurrency က "အခု ဘယ်နှခု ရှိနေလဲ"။ Request တစ်ခုက 10 seconds ကြာရင် rate နည်းပေမယ့် concurrency များနိုင်တယ်။ **3. Quota Limit — စုစုပေါင်း ဘယ်လောက်** "တစ်လကို bandwidth 2 TB ပဲ" ဆိုတာမျိုး။ Safe Route ရဲ့ Vultr server တစ်လုံးကို bandwidth 2 TB target ထားတယ်၊ လက်ရှိ usage က 507 GB လောက် ရှိတယ်။ ဒါက quota။ Twitter/X ရဲ့ တစ်နေ့ကို post 600 ဖတ်ခွင့် ဆိုတာလည်း quota ပဲ (Real Case 1 မှာ ကြည့်မယ်)။ Quota က rate နဲ့ ဆင်ပေမယ့် အချိန်ကာလ ရှည်တယ် — တစ်ရက်၊ တစ်လ။ ပြီးတော့ quota ပြည့်ရင် နောက်ကာလ မရောက်မချင်း လုံးဝ မရတော့ဘူး။ **4. Resource Limit — စက်ပစ္စည်း ဘယ်လောက်** CPU core အရေအတွက်၊ RAM GB၊ disk space၊ disk IOPS, network bandwidth (Mbps) စတာတွေ။ ဒါက hardware ကိုယ်တိုင်ရဲ့ အကန့်အသတ်။ Software limit တွေကို ဘယ်လောက် တင်တင်၊ hardware limit ကို ကျော်လို့ မရဘူး။

| Type | Question It Answers | Safe Route Example | Error When Hit |
|---|---|---|---|
| Rate | တစ်ယူနစ်အချိန်မှာ ဘယ်နှခု | 30 requests / 60s per IP | 429 |
| Concurrency | အခု တစ်ပြိုင်နက် ဘယ်နှခု | worker_connections 768 | 500 / connection refused |
| Quota | စုစုပေါင်း ဘယ်လောက် | 2 TB bandwidth / month | Service stopped / bill |
| Resource | စက်က ဘယ်လောက် ခံနိုင်လဲ | CPU, RAM, disk | Slow, OOMKilled, timeout |

### Soft Limit vs Hard Limit
**Soft limit** က "ဒီကျော်ရင် သတိပေးမယ်၊ ဒါပေမယ့် ဆက်လုပ်ခွင့် ရှိသေးတယ်" ဆိုတာမျိုး။ Linux `ulimit` မှာ soft limit နဲ့ hard limit နှစ်မျိုး ရှိတယ် — soft က လက်ရှိ သတ်မှတ်ထားတဲ့ တန်ဖိုး၊ hard က soft ကို တင်လို့ရတဲ့ အမြင့်ဆုံး မျက်နှာကြက်။
**Hard limit** က "ဒီကျော်ရင် လုံးဝ မရဘူး" ဆိုတာမျိုး။ nginx worker_connections က hard limit — 769 ခုမြောက် connection ကို လက်မခံဘူး၊ ညှိနှိုင်းလို့ မရဘူး။ CPU limit နဲ့ memory limit ကွာခြားချက်က ဒီနေရာမှာ အရေးကြီးတယ် (Part 6 မှာ အသေးစိတ်) — CPU က soft သဘော ရှိတယ်၊ ကျော်သုံးရင် နှေးသွားရုံပဲ (throttling)။ Memory က hard — ကျော်ရင် process ကို သတ်ပစ်တယ် (OOMKilled)။

### Intentional Limit vs Accidental Limit
ဒါက ဒီ lesson ရဲ့ အရေးအကြီးဆုံး အတွေးအခေါ်ပဲ။
**Intentional limit** — ကိုယ်တိုင် ရည်ရွယ်ပြီး ထားတာ။ APP_KEY rate limit 30/60s, fail2ban ban rule, bandwidth quota စောင့်ကြည့်တာ။ ဒါတွေက ကာကွယ်ဖို့ ထားတာ၊ ထိရင် ကောင်းတယ် — ဆိုလိုတာက ကာကွယ်ရေး အလုပ်လုပ်နေတယ်။ **Accidental limit** — ဘယ်သူမှ မရည်ရွယ်ဘဲ default တန်ဖိုးအတိုင်း ကျန်နေတာ။ nginx worker_connections 768 က ဒါပဲ။ ဘယ်သူမှ "384 sessions ပဲ ရမယ်" လို့ မဆုံးဖြတ်ခဲ့ဘူး။ Ubuntu package ရဲ့ default က ဒီအတိုင်း ပါလာတာ၊ ဘယ်သူမှ သတိမထားမိဘူး၊ peak ရောက်မှ ပေါက်ကွဲတာ။

> Production incident အများစုက accidental limit တွေကြောင့်ပဲ။ Intentional limit ထိရင် system က ကာကွယ်နေတာ။ Accidental limit ထိရင် system က ကိုယ့်ကို အံ့အားသင့်စေတာ။

DevOps အလုပ်ဆိုတာ accidental limit တွေကို ရှာပြီး intentional ဖြစ်အောင် ပြောင်းတာပဲ — တန်ဖိုးကို ကိုယ်တိုင် ရွေးပြီး၊ ဘာကြောင့် ဒီတန်ဖိုးလဲ မှတ်တမ်းတင်ပြီး၊ ထိခါနီးရင် alert ရအောင် လုပ်တာ။

### Real Case 1: Twitter/X Reading Limits (July 2023)
2023 July 1 မှာ Twitter (အခု X) က ရုတ်တရက် ကြေညာတယ် — verified account က တစ်နေ့ကို post 6,000, unverified က 600, အသစ်ဖွင့်တဲ့ unverified က 300 ပဲ ဖတ်ခွင့် ရှိတော့မယ်တဲ့။ နောက်ပိုင်းမှာ 10,000 / 1,000 / 500 အထိ တိုးပေးခဲ့တယ်။
အကြောင်းပြချက်က data scraping — AI company တွေက Twitter data ကို အလကား ဆွဲယူနေတာကို တားချင်လို့တဲ့။ ဒါက intentional quota limit ရဲ့ ဥပမာ ကောင်းပဲ။ ဒါပေမယ့် သင်ခန်းစာက — limit ကို ရုတ်တရက် ချလိုက်ရင် user တွေ အံ့အားသင့်ပြီး ဒေါသထွက်တယ်။ Limit ပြောင်းတာက product ဆုံးဖြတ်ချက်ပဲ၊ technical ဆုံးဖြတ်ချက် သက်သက် မဟုတ်ဘူး။ William အတွက် ဆက်စပ်ချက် — Safe Route မှာ user တစ်ယောက်ကို device ဘယ်နှလုံး၊ bandwidth ဘယ်လောက် ဆိုတဲ့ quota ထားမယ်ဆိုရင် အဲဒါ product ဆုံးဖြတ်ချက် ဖြစ်တယ်။ နည်းပညာအရ လုပ်လို့ရတိုင်း လုပ်သင့်တာ မဟုတ်ဘူး။

### Real Case 2: GitHub API Rate Limits
GitHub API မှာ primary rate limit ရှိတယ် — authenticated request (token နဲ့) ဆိုရင် တစ်နာရီကို 5,000, unauthenticated ဆိုရင် IP တစ်ခုကို တစ်နာရီ 60 ပဲ။ ဒါ့အပြင် secondary limit လည်း ရှိတယ် — တစ်ပြိုင်နက် concurrent request 100 ထက် မပိုရဘူး။
သင်ခန်းစာ နှစ်ခု ရှိတယ်။ ပထမ — rate limit နဲ့ concurrency limit ကို တစ်ပြိုင်နက် ထားလို့ရတယ်၊ နှစ်မျိုးလုံး စစ်တယ်။ ဒုတိယ — identity ပေါ် မူတည်ပြီး limit ကွာတယ်။ Token ရှိသူက 5,000, မရှိသူက 60။ Safe Route မှာလည်း ဒီလိုပဲ လုပ်လို့ရတယ် — key buyer နဲ့ free app user ကို limit မတူအောင် ထားတာမျိုး။ GitHub က limit ထိခါနီး ဘယ်လောက် ကျန်သေးလဲ ဆိုတာကို response header တွေနဲ့ ပြန်ပြောတယ် (`X-RateLimit-Remaining` စသဖြင့်)။ ဒါက ကောင်းတဲ့ အလေ့အကျင့် — limit ထားရင် client ကို ဘယ်လောက် ကျန်လဲ၊ ဘယ်တော့ ပြန်ရမလဲ ပြောပြရမယ်။ မပြောရင် client က မှန်းပြီး retry လုပ်နေမယ်၊ အဲဒါက Part 7 မှာ ပြောမယ့် retry storm ဖြစ်စေတယ်။

---

## Part 2: Where Limits Live
Limit တစ်ခုကို ရှာတဲ့အခါ "ဘယ် layer မှာ ရှိတာလဲ" ဆိုတာ အရင် သိရမယ်။ Layer မှားရှာရင် တစ်နေကုန် အချိန်ကုန်မယ်။

### The Layered Diagram

```text
┌─────────────────────────────────────────────────────────┐
│  Provider Quota      Vultr bandwidth 2 TB, API limits   │
├─────────────────────────────────────────────────────────┤
│  Hardware            CPU cores, RAM, disk, NIC Mbps    │
├─────────────────────────────────────────────────────────┤
│  Kernel (sysctl)     ephemeral ports, conntrack,        │
│                      inotify watches, file-max          │
├─────────────────────────────────────────────────────────┤
│  OS / systemd        LimitNOFILE, ulimit -n, cgroup     │
│                      memory/CPU limits                  │
├─────────────────────────────────────────────────────────┤
│  Application         nginx worker_connections,         │
│                      DB pool size, app rate limit       │
├─────────────────────────────────────────────────────────┤
│  Edge / CDN          Cloudflare rate limit rules,       │
│                      Worker per-IP limits               │
└─────────────────────────────────────────────────────────┘
```
Request တစ်ခု ဝင်လာရင် ဒီ layer အားလုံးကို ဖြတ်ရတယ်။ **အနိမ့်ဆုံး limit က အနိုင်ရတယ်** — ဆိုလိုတာက layer တစ်ခုခုက ငြင်းရင် request ပျက်ပြီ၊ ကျန်တဲ့ layer တွေ ဘယ်လောက် အားလပ်လပ် အရေးမကြီးဘူး။ Safe Route December 30 incident ကို ဒီ diagram နဲ့ ကြည့်ပါ။ - Provider quota — bandwidth 507 GB / 2 TB၊ မထိသေးဘူး။ - Hardware — CPU 6%၊ မထိသေးဘူး။ - Kernel — ephemeral port, conntrack၊ မထိသေးဘူး။ - OS / systemd — file descriptor limit၊ အဲဒီအချိန်က မထိသေးဘူး (ဒါပေမယ့် worker_connections တင်ရင် ဒါက နောက် ထိမယ့်ဟာ ဖြစ်လာမယ်)။ - Application — nginx worker_connections 768၊ **ဒါ ထိသွားတာ**။ ဒါကြောင့် fix က နှစ်ခု တွဲလုပ်ရတာ — `worker_connections 4096` (application layer) နဲ့ `worker_rlimit_nofile 8192` (OS layer)။ Application limit ပဲ တင်ပြီး OS limit မတင်ရင် နောက် limit ကို ချက်ချင်း ထိမယ်။ Connection 4096 ခုဆိုတာ fd 4096 ခု လိုတယ်၊ OS က fd 1024 ပဲ ပေးထားရင် nginx က 1024 မှာ ရပ်သွားမယ်။

> စည်းမျဉ်း — Limit တစ်ခု တင်တိုင်း သူ့အောက်က layer ကို စစ်ပါ။ "ဒီ limit တင်လိုက်ရင် နောက် ဘာကို ထိမလဲ" ဆိုတာ အမြဲ မေးပါ။

### Each Layer in Detail
**Application layer** — ကိုယ့် code / config ထဲက တန်ဖိုးတွေ။ nginx `worker_connections`, `limit_req`, database pool size, Cloudflare Worker ထဲက rate limit counter။ ဒါတွေက ပြောင်းရတာ အလွယ်ဆုံး၊ ကိုယ့် ထိန်းချုပ်မှုအောက်မှာ အရှိဆုံး။
**OS / systemd layer** — Process တစ်ခုချင်းစီအတွက် OS က သတ်မှတ်ထားတဲ့ ကန့်သတ်ချက်တွေ။ အရေးအကြီးဆုံးက `ulimit -n` (open file descriptor အရေအတွက်)။ systemd service ဆိုရင် unit file ထဲက `LimitNOFILE=` နဲ့ သတ်မှတ်တယ်။ Container ဆိုရင် cgroup က CPU/memory limit ချတယ်။ **Kernel layer** — စက်တစ်ခုလုံးအတွက် kernel parameter တွေ၊ `sysctl` နဲ့ ကြည့်ပြီး ပြောင်းတယ်။ Ephemeral port range, conntrack table size, inotify watch အရေအတွက်, system-wide file-max။ ဒါတွေက process တစ်ခုချင်းစီ မဟုတ်ဘဲ စက်တစ်ခုလုံး မျှသုံးရတဲ့ resource တွေ။ **Hardware layer** — CPU, RAM, disk, network card။ ပြောင်းချင်ရင် ပိုက်ဆံ ကုန်တယ် — server upgrade လုပ်ရတယ်။ **Provider layer** — Vultr, Cloudflare, GitHub စတဲ့ provider တွေရဲ့ quota တွေ။ ကိုယ် ထိန်းချုပ်လို့ မရဘူး၊ သူတို့ သတ်မှတ်ထားတာ။ ကျော်ချင်ရင် plan upgrade ဒါမှမဟုတ် support ကို တောင်းရတယ်။ **Edge layer** — Cloudflare လို CDN / reverse proxy က ကိုယ့် server မရောက်ခင် ရှေ့ကနေ စစ်တာ။ APP_KEY rate limit က ဒီနေရာမှာ ရှိတယ် — request က Singapore VPS ကို မရောက်ခင် Cloudflare Worker မှာ အရင် စစ်ခံရတယ်။ ဒါက ကောင်းတယ် — မလိုတဲ့ request တွေက server အထိ မရောက်ဘူး။

### How to Find Which Layer Is Rejecting You
Incident ဖြစ်ရင် ဒီ အစဉ်အတိုင်း စစ်ပါ။
1. **Error message ကို ဖတ်ပါ။** `too many open files` ဆိုရင် fd limit။ `worker_connections are not enough` ဆိုရင် nginx application limit။ `429` ဆိုရင် rate limit။ Error message က layer ကို ပြောပြနေတာ များတယ်။
2. **Log ကြည့်ပါ။** `journalctl -u nginx`, nginx error log, application log။ Limit ထိရင် log မှာ ရေးထားတာ များတယ်။
3. **Resource graph ကြည့်ပါ။** CPU/RAM ပြည့်နေလား။ မပြည့်ဘဲ error တက်နေရင် software limit ဖြစ်ဖို့ များတယ် — December 30 မှာ CPU 6% နဲ့ error 13,506 ဆိုတာ ဒီပုံစံပဲ။
4. **တစ်ခုချင်း စစ်ပါ။** Application config → `ulimit -n` → `sysctl` တန်ဖိုးတွေ → provider quota dashboard။

---

## Part 3: Rate Limit Algorithms
Rate limit ထားမယ်ဆိုရင် algorithm ရွေးရတယ်။ Algorithm 4 မျိုး အဓိက ရှိတယ်။ တစ်ခုချင်းစီကို နံပါတ်နဲ့ ကြည့်မယ်။ ဥပမာအဖြစ် Safe Route ရဲ့ 30 requests / 60 seconds ကို သုံးမယ်။

### Algorithm 1: Fixed Window Counter
အလွယ်ဆုံး algorithm။ အချိန်ကို window တွေ ခွဲတယ် — ဥပမာ 12:00:00–12:00:59 က window တစ်ခု၊ 12:01:00–12:01:59 က နောက် window။ Window တစ်ခုချင်းစီမှာ counter တစ်ခု ထားတယ်။ Request လာရင် counter တိုး၊ 30 ကျော်ရင် ငြင်း။ Window အသစ် စရင် counter ကို 0 ပြန်ချ။
အားသာချက် — အရမ်း ရိုးရှင်းတယ်၊ memory နည်းတယ် (IP တစ်ခုကို counter တစ်ခုပဲ)။ အားနည်းချက် — **Boundary problem (2x burst)**။ ဒါကို နံပါတ်နဲ့ ကြည့်ပါ။

```text
12:00:59  user က request 30 ခု ပို့တယ်  → counter = 30, OK
12:01:00  window အသစ်, counter = 0 ပြန်ဖြစ်တယ်
12:01:01  user က request 30 ခု ထပ်ပို့တယ် → counter = 30, OK
```
ရလဒ် — 2 seconds အတွင်း request 60 ခု ဝင်သွားတယ်။ Limit က 30/60s ဆိုပေမယ့် boundary နားမှာ 2 ဆ burst ရသွားတယ်။ Server က 30/60s = တစ်စက္ကန့်ကို 0.5 request ပဲ ခံနိုင်အောင် sizing လုပ်ထားရင် ဒီ burst က server ကို ရိုက်ခတ်နိုင်တယ်။ ဒါကြောင့် fixed window ကို "ခန့်မှန်းခြေ ကာကွယ်ရုံ" အတွက်ပဲ သုံးသင့်တယ်၊ တိကျဖို့ လိုတဲ့နေရာမှာ မသုံးသင့်ဘူး။

### Algorithm 2: Sliding Window Log
Request တစ်ခုချင်းစီရဲ့ timestamp ကို မှတ်ထားတယ်။ Request အသစ် လာရင် လွန်ခဲ့တဲ့ 60 seconds အတွင်းက timestamp ဘယ်နှခု ရှိလဲ ရေတွက်တယ်။ 30 ကျော်ရင် ငြင်း။
အားသာချက် — အတိအကျ မှန်တယ်။ Boundary problem မရှိဘူး။ အားနည်းချက် — Memory များတယ်။ IP တစ်ခုကို timestamp 30 ခု မှတ်ရတယ်။ User 100,000 ဆိုရင် timestamp 3,000,000 ခု မှတ်ရမယ်။ ပြီးတော့ request တိုင်းမှာ ရေတွက်ရတာ တွက်ချက် ကုန်တယ်။

### Algorithm 3: Sliding Window Counter
Fixed window နဲ့ sliding window log ကြားက အလယ်အလတ် ဖြေရှင်းချက်။ Cloudflare က ဒါကို သုံးတယ်လို့ သိရတယ်။
အတွေးအခေါ်က — လက်ရှိ window ရဲ့ counter နဲ့ အရင် window ရဲ့ counter ကို အချိုးကျ ပေါင်းတယ်။ **Real Case 8: Cloudflare Sliding Window Example** Limit က 50 requests / minute ဆိုပါစို့။ အရင် မိနစ်မှာ request 42 ခု ဝင်ခဲ့တယ်။ လက်ရှိ မိနစ်မှာ 18 ခု ဝင်ပြီးပြီ၊ လက်ရှိ မိနစ်ထဲကို 15 seconds ရောက်နေပြီ (မိနစ်ရဲ့ 25% ကုန်ပြီ၊ ကျန်တာ 75%)။

```text
Estimated count = current + previous × (remaining fraction)
                = 18 + 42 × 0.75
                = 18 + 31.5
                = 49.5
```
49.5 က limit 50 အောက်မှာ ရှိသေးလို့ request ကို ခွင့်ပြုတယ်။ နောက် request လာရင် 50.5 ဖြစ်ပြီး ငြင်းမယ်။ ဒါက ခန့်မှန်းချက်ပဲ — အရင် မိနစ်က request တွေ အချိန်အနှံ့ ညီညီ ဝင်ခဲ့တယ်လို့ ယူဆထားတာ။ တကယ်တမ်း အရင် မိနစ်ရဲ့ နောက်ဆုံး စက္ကန့်တွေမှာ စုဝင်ခဲ့ရင် ခန့်မှန်းချက် လွဲနိုင်တယ်။ ဒါပေမယ့် Cloudflare ရဲ့ စမ်းသပ်ချက်အရ request သန်း 400 မှာ မှားတဲ့ အချိုးက 0.003% ပဲ ရှိတယ်တဲ့။ ဆိုလိုတာက လက်တွေ့မှာ လုံလောက်အောင် မှန်တယ်၊ memory လည်း counter 2 ခုပဲ လိုတယ်။ သင်ခန်းစာ — Engineering ဆိုတာ အတိအကျ မှန်ဖို့ မဟုတ်ဘူး၊ လုံလောက်အောင် မှန်ပြီး စျေးသက်သာဖို့ပဲ။

### Algorithm 4: Token Bucket
ပုံးတစ်ပုံးထဲမှာ token တွေ ရှိတယ်လို့ စိတ်ကူးပါ။ Token တွေက အချိန်နဲ့အမျှ ပုံမှန် နှုန်းနဲ့ ပြန်ပြည့်လာတယ်။ Request တစ်ခု လာရင် token တစ်ခု ယူတယ်။ Token မရှိတော့ရင် ငြင်းတယ်။
Parameter 2 ခု ရှိတယ်။
- **Bucket size (burst capacity)** — ပုံးထဲမှာ အများဆုံး token ဘယ်နှခု ဆံ့လဲ။ ဒါက တစ်ပြိုင်နက် burst ဘယ်လောက် ခွင့်ပြုမလဲ ဆိုတာ။
- **Refill rate** — တစ်စက္ကန့်ကို token ဘယ်နှခု ပြန်ပြည့်လဲ။ ဒါက ရေရှည် ပျမ်းမျှ နှုန်း။
Safe Route ရဲ့ 30/60s ကို token bucket နဲ့ ဖော်ပြရင် — bucket size 30, refill rate 0.5 token/second (60 seconds မှာ 30)။ User က တစ်ပြိုင်နက် 30 ခု ပို့လို့ရတယ် (burst), ပြီးရင် 2 seconds ကို တစ်ခု နှုန်းနဲ့ပဲ ဆက်ပို့လို့ရမယ်။ **Real Case 3: AWS API Gateway Token Bucket** AWS API Gateway ရဲ့ default throttling က token bucket algorithm သုံးတယ် — account နဲ့ region တစ်ခုကို တစ်စက္ကန့်ကို request 10,000 (steady-state rate), burst က 5,000။ ဆိုလိုတာက ပုံမှန် 10,000 rps ခွင့်ပြုတယ်၊ ဒါပေမယ့် ရုတ်တရက် burst အနေနဲ့ နောက်ထပ် 5,000 အထိ ခဏတာ ကျော်လို့ရတယ်။ Token bucket ရဲ့ အားသာချက်က burst ကို ခွင့်ပြုတာပဲ။ တကယ့် user တွေက request ကို ညီညီ မပို့ဘူး — app ဖွင့်လိုက်ရင် တစ်ပြိုင်နက် 5 ခု ပို့ပြီး နောက်တော့ ငြိမ်သွားတာ။ Fixed window က ဒီ သဘာဝ burst ကို ဒဏ်ခတ်တယ်၊ token bucket က ခွင့်လွှတ်တယ်။

### Algorithm 5: Leaky Bucket
Token bucket နဲ့ ဆင်ပေမယ့် ပြောင်းပြန် စိတ်ကူးတာ။ ပုံးထဲကို ရေ (request) တွေ လောင်းထည့်တယ်၊ ပုံးအောက်က အပေါက်ကနေ ပုံမှန် နှုန်းနဲ့ ယိုထွက်တယ် (process လုပ်တယ်)။ ပုံး ပြည့်သွားရင် နောက် request တွေကို ငြင်းတယ် (ဒါမှမဟုတ် queue ထဲ ထည့်တယ်)။
Token bucket နဲ့ ကွာခြားချက် — leaky bucket က output ကို လုံးဝ ညီအောင် လုပ်တယ်။ Burst ဝင်လာရင်တောင် process လုပ်တဲ့ နှုန်းက ပုံမှန်ပဲ။ ဒါက backend ကို ကာကွယ်ဖို့ ကောင်းတယ်၊ ဒါပေမယ့် user အတွက် latency တိုးတယ် — request တွေက queue ထဲမှာ စောင့်ရလို့။

### Choosing an Algorithm

| Algorithm | Accuracy | Memory | Burst Allowed | Use When |
|---|---|---|---|---|
| Fixed window | Boundary မှာ 2x လွဲနိုင် | အနည်းဆုံး | Boundary မှာ ဟုတ်တယ် | ရိုးရှင်းတဲ့ ကာကွယ်မှု |
| Sliding window log | အတိအကျ | အများဆုံး | မဟုတ်ဘူး | တိကျဖို့ အရေးကြီးရင် |
| Sliding window counter | ~99.997% မှန် | နည်းတယ် | အနည်းငယ် | Scale ကြီးရင် (Cloudflare) |
| Token bucket | ကောင်းတယ် | နည်းတယ် | ဟုတ်တယ်၊ ထိန်းချုပ်လို့ရတယ် | API throttling (AWS) |
| Leaky bucket | ကောင်းတယ် | နည်းတယ် | Output မှာ မဟုတ်ဘူး | Backend ကာကွယ်ဖို့ |

### The Key Design Question: What Is the Key?
Rate limit algorithm ထက် ပိုအရေးကြီးတာက **ဘာကို key အဖြစ် သုံးမလဲ** ဆိုတာပဲ။ IP လား၊ user ID လား၊ device ID လား၊ API key လား။
Safe Route ရဲ့ လက်ရှိ အခြေအနေကို ကြည့်ပါ — APP_KEY rate limit က per-IP ပဲ၊ deviceId က key ထဲမှာ မပါဘူး။ ဆိုလိုတာက —
- IP တစ်ခုက 60s မှာ request 30, account အသစ် 10 ခုပဲ ရမယ်။
- ဒါပေမယ့် attacker က IP ပြောင်းပြီး (VPN, mobile network ပြောင်း) ဆက်လုပ်လို့ရတယ်။
- ပြောင်းပြန်အားဖြင့် — NAT နောက်က user အများကြီး (ဥပမာ ကျောင်းတစ်ကျောင်း၊ ရုံးတစ်ရုံးက IP တစ်ခုတည်း မျှသုံးနေရင်) က တစ်ယောက်ချင်းစီ မဟုတ်ဘဲ စုပေါင်းပြီး limit ထိနိုင်တယ်။ Myanmar မှာ mobile carrier NAT ကြောင့် user အများကြီးက IP တစ်ခု မျှသုံးနေတာ ဖြစ်နိုင်တယ် — ဒါက တကယ့် စဉ်းစားစရာပဲ။
deviceId ကို key ထဲ ထည့်ရင် user တစ်ယောက်ချင်းစီကို တိတိကျကျ ကန့်သတ်လို့ရတယ်၊ ဒါပေမယ့် deviceId ကို အတုလုပ်လို့ရတယ် (app က ပို့တာမို့)။ ဒါကြောင့် ပုံမှန် အဖြေက **နှစ်ခုလုံး တွဲသုံးတာ** — per-IP limit က အကြမ်းဖျင်း ကာကွယ်မှု၊ per-device / per-account limit က တိကျတဲ့ ကာကွယ်မှု။ GitHub ရဲ့ ဥပမာကို ပြန်သတိရပါ — authenticated ဆိုရင် token ကို key လုပ်ပြီး 5,000/hr, unauthenticated ဆိုရင် IP ကို key လုပ်ပြီး 60/hr။ Identity ရှိရင် identity နဲ့၊ မရှိရင် IP နဲ့။

---

## Part 4: Concurrency Limits

### worker_connections, Explained Slowly
nginx မှာ worker process တွေ ရှိတယ်။ Worker တစ်ခုချင်းစီက connection ဘယ်နှခု တစ်ပြိုင်နက် ကိုင်ထားနိုင်လဲ ဆိုတာကို `worker_connections` က သတ်မှတ်တယ်။

```nginx
events {
    worker_connections 768;   # Ubuntu default
}
```
အရေးကြီးတဲ့ အသေးစိတ် — ဒီ 768 ဆိုတာ client connection ချည်းပဲ မဟုတ်ဘူး။ nginx က reverse proxy အဖြစ် အလုပ်လုပ်ရင် client ဘက်က connection တစ်ခုနဲ့ backend ဘက်က connection တစ်ခု၊ စုစုပေါင်း 2 ခု သုံးတယ်။ Safe Route မှာ WebSocket session တစ်ခုက connection 2 ခု သုံးတယ်။ ဒါကြောင့် —

```text
Max sessions = worker_connections / connections per session
             = 768 / 2
             = 384 sessions
```
Worker process တစ်ခုတည်း run နေရင် session 384 ခုပဲ ရမယ်။ Worker 2 ခု run ရင် 768 sessions ရမယ် (worker တစ်ခုချင်းစီက 768 connection စီ)။ ဒါကြောင့် sizing လုပ်ရင် `worker_processes` ကိုပါ ထည့်တွက်ရတယ်။ Fix ပြီးတဲ့ အခြေအနေ —

```text
worker_connections 4096, worker_rlimit_nofile 8192
Max sessions (per worker) = 4096 / 2 = 2048 sessions
```
384 ကနေ 2048 ဆိုတာ 5 ဆ ကျော် တိုးလာတာ။ ဒါပေမယ့် ဒီ နံပါတ်ကို ဘာကြောင့် ရွေးတာလဲ ဆိုတာ မှတ်တမ်းတင်ထားရမယ်။ "4096 က ကြီးလို့" ဆိုတာ အကြောင်းပြချက် မဟုတ်ဘူး။ "Peak session က X, growth Y ဆ မျှော်လင့်လို့ 2048 session capacity ထားတယ်" ဆိုမှ အကြောင်းပြချက် ဖြစ်တယ်။ Part 8 မှာ တွက်နည်းပြမယ်။

### Connection Pools
Database connection pool ဆိုတာ application က database ဆီ ကြိုဖွင့်ထားတဲ့ connection အစုတစ်စု။ Query လာရင် pool ထဲက connection တစ်ခု ယူသုံး၊ ပြီးရင် ပြန်ထည့်။ Pool size က concurrency limit ပဲ — pool 10 ဆိုရင် တစ်ပြိုင်နက် query 10 ခုပဲ run လို့ရမယ်။
Pool ဘာလို့ လိုတာလဲ။ Database connection အသစ် ဖွင့်ရတာ စျေးကြီးတယ် — TCP handshake, authentication, session setup စသဖြင့် အချိန်ကုန်တယ်၊ database ဘက်မှာလည်း memory ကုန်တယ်။ Pool က ဒီ ကုန်ကျစရိတ်ကို တစ်ခါပဲ ပေးပြီး ပြန်သုံးတာ။ **Real Case 5: Database Connection Pool Exhaustion (Reported Story)** ဒါက Medium မှာ ရေးထားတဲ့ reported story တစ်ပုဒ်ပါ — ကိုယ်တိုင် verify လုပ်ထားတာ မဟုတ်ဘူး၊ ဒါပေမယ့် ပုံစံက အဖြစ်များတဲ့ ပုံစံမို့ သင်ခန်းစာအဖြစ် သုံးတယ်။ ဇာတ်လမ်းက ဒီလိုပါ။ Postgres database ရဲ့ `max_connections` က 200 လောက် ရှိတယ်။ Application pod တစ်ခုချင်းစီမှာ pool size 10 ရှိတယ်။ Pod 10 ခုဆိုရင် connection 100, ပြဿနာ မရှိဘူး။ Traffic တက်လာတော့ autoscaling က pod တွေကို 30 အထိ တိုးလိုက်တယ်။

```text
30 pods × pool 10 = 300 connections wanted
Postgres max_connections = 200
300 > 200  →  100 connections rejected
```
Database CPU က အားလပ်နေတယ်။ ဒါပေမယ့် application က connection မရလို့ error တက်တယ်။ Autoscaling က ပြဿနာကို ဖြေရှင်းမယ့်အစား ပိုဆိုးအောင် လုပ်လိုက်တာ — pod တိုးလေ connection လိုလေ၊ database limit က မပြောင်းဘူး။ သင်ခန်းစာ — **Autoscaling က limit ကို မြှောက်ပေးတယ်။** Instance တစ်ခု တိုးတိုင်း သူ့ရဲ့ pool, သူ့ရဲ့ fd, သူ့ရဲ့ memory အားလုံး တိုးလာတယ်။ Downstream service (database) ရဲ့ limit က ဒီ မြှောက်လဒ်ကို ခံနိုင်ရမယ်။ Sizing လုပ်ရင် "instance တစ်ခု" မဟုတ်ဘဲ "အများဆုံး instance အရေအတွက်" နဲ့ တွက်ရမယ်။ ဖြေရှင်းနည်းတွေ — pool size လျှော့တာ (pod 30 ဆိုရင် pool 5 ဆိုရင် 150, 200 အောက် ရှိတယ်), PgBouncer လို connection pooler ကြားခံထားတာ, ဒါမှမဟုတ် database max_connections တင်တာ (ဒါပေမယ့် connection တစ်ခုချင်းစီက memory သုံးလို့ အကန့်အသတ် ရှိတယ်)။

### Little's Law
Concurrency, rate, latency သုံးခုရဲ့ ဆက်နွယ်မှုကို ပြောတဲ့ နာမည်ကြီး formula တစ်ခု ရှိတယ် — **Little's Law**။

```text
L = λ × W

L = system ထဲမှာ တစ်ပြိုင်နက် ရှိနေတဲ့ အရေအတွက် (concurrency)
λ = တစ်စက္ကန့်ကို ဝင်လာတဲ့ အရေအတွက် (arrival rate)
W = တစ်ခုချင်းစီ system ထဲမှာ ကြာတဲ့ အချိန် (latency / duration)
```
ဥပမာ — Coffee ဆိုင်တစ်ဆိုင်မှာ တစ်မိနစ်ကို customer 2 ယောက် ဝင်လာတယ် (λ = 2/min), customer တစ်ယောက်က ဆိုင်ထဲမှာ ပျမ်းမျှ 30 minutes နေတယ် (W = 30 min)။ ဆိုင်ထဲမှာ တစ်ပြိုင်နက် customer ဘယ်နှယောက် ရှိနေမလဲ။

```text
L = 2/min × 30 min = 60 customers
```
ထိုင်ခုံ 40 ပဲ ရှိရင် ပြဿနာ တက်ပြီ။ Customer ဝင်နှုန်း မပြောင်းပေမယ့် နေတဲ့ အချိန် ကြာလာရင် (W တက်ရင်) L တက်လာတယ်။ **Safe Route နဲ့ တွက်ကြည့်ပါ။** WebSocket session တွေက ကြာရှည် ဖွင့်ထားတာ။ တစ်မိနစ်ကို session အသစ် 10 ခု စတယ်ဆိုပါစို့ (λ = 10/min), session တစ်ခုက ပျမ်းမျှ 30 minutes ကြာတယ် (W = 30 min)။

```text
L = 10/min × 30 min = 300 concurrent sessions
Connections needed = 300 × 2 = 600
worker_connections 768 → 600/768 = 78% used, headroom နည်းနေပြီ
```
Peak အချိန်မှာ λ က တစ်မိနစ်ကို 20 ဖြစ်သွားရင် —

```text
L = 20/min × 30 min = 600 sessions
Connections = 600 × 2 = 1200 > 768  →  LIMIT HIT
```
ဒါက December 30 မှာ ဖြစ်ခဲ့တဲ့ ပုံစံပဲ။ User ဝင်နှုန်း တက်လာတာ၊ session ကြာချိန် မပြောင်းဘူး၊ concurrency က limit ကို ကျော်သွားတာ။ Little's Law ရဲ့ အရေးကြီးတဲ့ သင်ခန်းစာ နောက်တစ်ခု — **Latency တက်ရင် concurrency တက်တယ်။** Backend နှေးသွားရင် request တွေက ကြာကြာ ကိုင်ထားရတယ် (W တက်တယ်), ဒါကြောင့် concurrency တက်တယ် (L တက်တယ်), ဒါကြောင့် limit ထိတယ်။ နှေးတာက ပျက်တာအဖြစ် ပြောင်းသွားတဲ့ ယန္တရားက ဒါပဲ။

### Queueing: What Happens at the Limit
Limit ထိတဲ့အခါ ရွေးချယ်စရာ 3 ခု ရှိတယ်။
1. **Reject** — ချက်ချင်း ငြင်းတယ်။ HTTP 429 / 503 ပြန်တယ်။ Client က သိတယ်၊ retry လုပ်ချင် လုပ်လို့ရတယ်။ ဒါက များသောအားဖြင့် အကောင်းဆုံး။
2. **Queue** — စောင့်ခိုင်းတယ်။ Pool ကုန်ရင် query က စောင့်ရတာ ဒါပဲ။ Queue က တိုရင် ကောင်းတယ်၊ ရှည်လာရင် latency ပေါက်ကွဲတယ်။
3. **Accept and degrade** — လက်ခံပြီး အားလုံးကို နှေးအောင် လုပ်တယ်။ ဒါက အဆိုးဆုံး ဖြစ်တတ်တယ် — အားလုံး နှေးပြီး အားလုံး timeout ဖြစ်တယ်။

> စည်းမျဉ်း — မြန်မြန် ငြင်းတာက နှေးနှေး ပျက်တာထက် ကောင်းတယ်။ "Fail fast" လို့ ခေါ်တယ်။

Queue ထားမယ်ဆိုရင် queue length ကိုပါ limit ထားရမယ်၊ ပြီးတော့ timeout ထားရမယ်။ အကန့်အသတ်မရှိ queue ဆိုတာ memory ကုန်ပြီး crash ဖို့ စောင့်နေတာပဲ။

---

## Part 5: OS and Kernel Limits
Application limit ကို တင်ပြီးရင် နောက် ထိမယ့်ဟာတွေက OS နဲ့ kernel limit တွေပဲ။ ဒီ အပိုင်းမှာ error message တွေကို မှတ်ထားပါ — incident အချိန်မှာ error message ကိုပဲ ကြည့်ပြီး layer ကို ပြောနိုင်ရမယ်။

### File Descriptors
Linux မှာ process တစ်ခုက open လုပ်ထားတဲ့ file, socket, pipe အားလုံးက fd တစ်ခုစီ။ Connection တစ်ခုက fd တစ်ခု။ Log file ဖွင့်ထားရင်လည်း fd တစ်ခု။

```bash
ulimit -n          # soft limit ကြည့်ရန်
ulimit -Hn         # hard limit ကြည့်ရန်
cat /proc/sys/fs/file-max   # system-wide limit
ls /proc/<pid>/fd | wc -l   # process တစ်ခု fd ဘယ်နှခု သုံးနေလဲ
```
Default soft limit က များသောအားဖြင့် 1024။ ဒါက nginx worker_connections 768 နဲ့ တွဲပြီး စဉ်းစားရမယ့် နံပါတ်ပဲ — fd 1024 ပဲ ရရင် connection 768 ဆိုတာတောင် log file တွေ ဘာတွေနဲ့ဆို နီးစပ်နေပြီ။ Error message —

```text
accept() failed (24: Too many open files)
```
ဒီ error မြင်ရင် fd limit ထိနေပြီ။ Fix က `worker_rlimit_nofile` (nginx), `LimitNOFILE=` (systemd), ဒါမှမဟုတ် `ulimit -n` တင်တာပဲ။ Safe Route fix မှာ 8192 တင်ခဲ့တာ ဒါကြောင့်ပဲ — worker_connections 4096 ဆိုရင် fd အနည်းဆုံး 4096 ကျော် လိုတယ်၊ 8192 ဆိုရင် 2 ဆ headroom ရှိတယ်။ သတိထားရမှာက — fd limit တင်တာက အလကား မဟုတ်ဘူး။ fd တစ်ခုချင်းစီက kernel memory သုံးတယ်။ ဒါပေမယ့် fd တစ်ခုကို bytes ရာဂဏန်းလောက်ပဲ ဆိုတော့ 8192 ဆိုတာ ပြဿနာ မဟုတ်ဘူး။ 1,000,000 တင်တာမျိုးကတော့ စဉ်းစားရမယ်။

### Ephemeral Ports and TIME_WAIT
**Real Case 4: Ephemeral Port Exhaustion**
Client ဘက်က server ဆီ connection ဖွင့်တဲ့အခါ client က port နံပါတ်တစ်ခု ရွေးရတယ် — ဒါကို ephemeral port လို့ ခေါ်တယ်။ Linux default range က 32768 ကနေ 60999 အထိ။

```text
60999 - 32768 + 1 = 28,232 ports
```
Connection ပိတ်ပြီးရင် port က ချက်ချင်း ပြန်သုံးလို့ မရဘူး — TIME_WAIT အခြေအနေမှာ 60 seconds လောက် စောင့်ရတယ်။ ဘာကြောင့်လဲဆိုတော့ network ထဲမှာ နောက်ကျနေတဲ့ packet အဟောင်းတွေ ရောက်လာရင် connection အသစ်နဲ့ ရောမသွားအောင် ကာကွယ်တာပဲ။ ဒါကြောင့် destination တစ်ခုတည်းဆီကို တစ်စက္ကန့်မှာ connection အသစ် ဘယ်နှခု ဖွင့်နိုင်လဲ ဆိုတာ တွက်လို့ရတယ် —

```text
Max new connections/sec = ports / TIME_WAIT seconds
                        = 28,232 / 60
                        ≈ 470 connections/second
```
တစ်စက္ကန့်ကို 470 ထက် ပိုပြီး connection အသစ် ဖွင့်ဖို့ ကြိုးစားရင် port ကုန်ပြီး ဒီ error ရမယ် —

```text
connect: cannot assign requested address
EADDRNOTAVAIL
```
ဒါက ဘယ်အချိန်မှာ ဖြစ်တတ်လဲ။ Application က database ဒါမှမဟုတ် API တစ်ခုတည်းဆီကို connection အသစ်တွေ အဆက်မပြတ် ဖွင့်ပြီး ပိတ်နေရင်။ ဥပမာ — connection pool မသုံးဘဲ request တိုင်းမှာ connection အသစ် ဖွင့်တဲ့ code။ တစ်စက္ကန့်ကို request 500 ဆိုရင် port ကုန်ပြီ။ Safe Route နဲ့ ဆက်စပ်ချက် — nginx က backend ဆီ proxy လုပ်တဲ့အခါ nginx က client အဖြစ် connection ဖွင့်တယ်။ Backend က တစ်ခုတည်းဆိုရင် ephemeral port limit က သက်ရောက်နိုင်တယ်။ ဒါပေမယ့် WebSocket session တွေက ကြာရှည် ဖွင့်ထားတာမို့ connection အသစ် ဖွင့်တဲ့ နှုန်းက နည်းတယ် — ဒီ limit က Safe Route အတွက် အဓိက ပြဿနာ မဟုတ်ဘူး။ ဒါပေမယ့် သိထားရမယ်။ ဖြေရှင်းနည်းတွေ — - Connection pool / keepalive သုံးပါ (connection ပြန်သုံးရင် port အသစ် မလိုဘူး)။ ဒါက အကောင်းဆုံး ဖြေရှင်းနည်း။ - Ephemeral port range ကျယ်အောင် လုပ်ပါ — `net.ipv4.ip_local_port_range` sysctl။ - `net.ipv4.tcp_tw_reuse=1` နဲ့ TIME_WAIT port ကို ပြန်သုံးခွင့် ပေးပါ (client ဘက်အတွက် လုံခြုံတယ်)။ မှတ်ချက် — TIME_WAIT က bug မဟုတ်ဘူး၊ TCP ရဲ့ မှန်ကန်တဲ့ အပြုအမူပဲ။ `ss -s` ဒါမှမဟုတ် `ss -tan state time-wait | wc -l` နဲ့ TIME_WAIT connection ဘယ်နှခု ရှိလဲ ကြည့်လို့ရတယ်။ Lab မှာ စမ်းမယ်။

### inotify Watches
**Real Case 6: VS Code ENOSPC**
Linux မှာ file ပြောင်းလဲမှုကို စောင့်ကြည့်တဲ့ စနစ်ကို inotify လို့ ခေါ်တယ်။ VS Code, webpack, nodemon စတဲ့ tool တွေက project folder ထဲက file တွေ ပြောင်းရင် သိအောင် inotify watch တွေ ထားတယ်။ Default limit — `fs.inotify.max_user_watches` က 8192။ Project ကြီးရင် (node_modules ထဲမှာ file သောင်းချီ ရှိရင်) ဒီ limit ကို ထိပြီး ဒီ error ရတယ် —

```text
ENOSPC: System limit for number of file watchers reached
```
ENOSPC ဆိုတာ ပုံမှန်အားဖြင့် "disk ပြည့်ပြီ" ဆိုတဲ့ error code ပဲ။ ဒါပေမယ့် ဒီနေရာမှာ disk မပြည့်ဘဲ watch limit ထိလို့ ဒီ code ကို ပြန်သုံးထားတာ။ Error message က လမ်းလွဲစေနိုင်တဲ့ ဥပမာ ကောင်းပဲ — disk စစ်ကြည့်ရင် အများကြီး ကျန်နေမယ်၊ ပြဿနာက watch limit ဖြစ်နေမယ်။ Fix က limit တင်တာပဲ —

```bash
sudo sysctl fs.inotify.max_user_watches=524288
```
ဒါပေမယ့် ကုန်ကျစရိတ် ရှိတယ် — watch တစ်ခုချင်းစီက kernel memory ~1 KB လောက် သုံးတယ်။

```text
524,288 watches × 1 KB ≈ 512 MB kernel memory
```
ဒါက watch အားလုံး တကယ် သုံးမှပါ။ Limit တင်တာကိုယ်တိုင်က memory မစားဘူး၊ တကယ် သုံးမှ စားတာ။ ဒါပေမယ့် "limit တင်လိုက်ရုံပဲ၊ ဘာမှ မဖြစ်ဘူး" လို့ မတွေးပါနဲ့ — limit ဆိုတာ resource သုံးခွင့် ပေးတာပဲ၊ သုံးရင် ကုန်တယ်။

### conntrack Table
Linux firewall (iptables / nftables) နဲ့ NAT က connection တစ်ခုချင်းစီကို မှတ်ထားတဲ့ table တစ်ခု ရှိတယ် — conntrack table။ Size က `net.netfilter.nf_conntrack_max` နဲ့ သတ်မှတ်တယ်။
Table ပြည့်သွားရင် connection အသစ်တွေကို ချပစ်တယ်၊ log မှာ ဒီလို ရေးတယ် —

```text
nf_conntrack: table full, dropping packet
```
ဒါက ကြောက်စရာ ကောင်းတဲ့ failure ပဲ — packet တွေ တိတ်တိတ်လေး ပျောက်သွားတယ်၊ client က timeout ပဲ မြင်ရတယ်၊ error message ရှင်းရှင်း မရှိဘူး။ VPN server လို connection များတဲ့ စက်မှာ ဒါက တကယ့် စဉ်းစားစရာပဲ။ fail2ban နဲ့ UFW သုံးနေတဲ့ Safe Route server မှာ conntrack က အလုပ်လုပ်နေတယ်။

```bash
cat /proc/sys/net/netfilter/nf_conntrack_count   # လက်ရှိ သုံးနေတာ
cat /proc/sys/net/netfilter/nf_conntrack_max     # limit
```

### Summary Table: OS/Kernel Limits

| Limit | Check Command | Error When Hit |
|---|---|---|
| File descriptors | `ulimit -n` | Too many open files |
| Ephemeral ports | `sysctl net.ipv4.ip_local_port_range` | EADDRNOTAVAIL |
| inotify watches | `sysctl fs.inotify.max_user_watches` | ENOSPC |
| conntrack | `cat /proc/sys/net/netfilter/nf_conntrack_max` | table full, dropping packet |
| System file-max | `cat /proc/sys/fs/file-max` | Too many open files in system |

---

## Part 6: Hardware and Provider Limits

### CPU: Throttling, Not Death
**Real Case 7: Kubernetes Memory vs CPU Limits**
Kubernetes မှာ container တစ်ခုကို CPU limit နဲ့ memory limit ထားလို့ရတယ်။ ဒီ နှစ်ခုရဲ့ အပြုအမူက လုံးဝ ကွာတယ်။ CPU limit ကျော်သုံးရင် — container ကို သတ်မပစ်ဘူး။ CPU အချိန်ကို လျှော့ပေးတယ်၊ ဒါကို **throttling** လို့ ခေါ်တယ်။ Application က နှေးသွားတယ်၊ ဒါပေမယ့် ဆက်အလုပ်လုပ်တယ်။ Memory limit ကျော်သုံးရင် — container ကို ချက်ချင်း သတ်ပစ်တယ်။ **OOMKilled**, exit code 137။ Application က ရုတ်တရက် ပျောက်သွားတယ်၊ restart ဖြစ်တယ်၊ memory ထပ်ကျော်ရင် ထပ်သတ်ခံရတယ် — CrashLoopBackOff ဖြစ်သွားနိုင်တယ်။ Exit code 137 ကို မှတ်ထားပါ — 128 + 9 = 137, signal 9 (SIGKILL) နဲ့ သတ်ခံရတာ။ OOM killer က SIGKILL ပို့တာပဲ၊ application က ကာကွယ်လို့ မရဘူး၊ cleanup လုပ်ချိန်တောင် မရဘူး။ ဘာကြောင့် ကွာတာလဲ။ CPU က အချိန်နဲ့ ခွဲဝေလို့ရတယ် — ဒီ process ကို 0.5 core, ဟို process ကို 0.5 core ဆိုပြီး အချိန်ခွဲပေးလို့ရတယ်။ Memory က ခွဲဝေလို့ မရဘူး — RAM 2 GB ရှိရင် 2 GB ပဲ၊ 3 GB လိုရင် တစ်ယောက်ယောက်ကို သတ်ရတော့မယ်။ ဒါကြောင့် memory က hard limit, CPU က soft limit သဘော ရှိတာပဲ။ လက်တွေ့ သင်ခန်းစာ — Memory limit ကို တကယ် သုံးတဲ့ ပမာဏထက် အနည်းငယ် ပိုထားပါ (headroom ပေးပါ)။ CPU limit ကိုတော့ တင်းတင်းထားရင် throttling ကြောင့် latency တက်နိုင်တယ် — တချို့ team တွေက CPU limit လုံးဝ မထားဘဲ request ပဲ ထားတယ်။ Safe Route server မှာ container မသုံးပေမယ့် ဒီ သဘောတရားက အတူတူပဲ — RAM ကုန်ရင် Linux OOM killer က process တစ်ခုခုကို ရွေးသတ်မယ်။ အဲဒါက 3x-ui ဖြစ်နိုင်တယ်၊ nginx ဖြစ်နိုင်တယ်။ `dmesg | grep -i "out of memory"` နဲ့ စစ်လို့ရတယ်။

### RAM, Disk, and Bandwidth
**RAM** — ကုန်ရင် swap သုံးတယ် (အရမ်း နှေးတယ်) ဒါမှမဟုတ် OOM killer သတ်တယ်။ VPN server မှာ RAM က connection အရေအတွက်နဲ့ တိုက်ရိုက် ဆက်နွယ်တယ် — session တစ်ခုချင်းစီက buffer memory သုံးတယ်။
**Disk** — ပြည့်ရင် log မရေးနိုင်တော့ဘူး၊ database က ရပ်သွားတယ်။ Disk ပြည့်တာက ဖြည်းဖြည်းချင်း ဖြစ်တတ်လို့ monitoring မရှိရင် သတိမထားမိဘူး။ Log rotation မထားရင် တစ်နေ့ disk ပြည့်မယ် — ဒါက သေချာပေါက် ဖြစ်မယ့် incident ပဲ။ **Disk IOPS** — Disk space မဟုတ်ဘဲ တစ်စက္ကန့်ကို read/write operation ဘယ်နှခု လုပ်နိုင်လဲ ဆိုတာ။ Cloud provider တွေက ဒါကို limit ထားတတ်တယ်။ Database နှေးနေပြီး CPU/RAM အားလပ်နေရင် IOPS limit ထိနေတာ ဖြစ်နိုင်တယ်။ **Bandwidth** — နှစ်မျိုး ရှိတယ်။ Speed (Mbps) နဲ့ volume quota (TB/month)။ Safe Route ရဲ့ 507 GB usage, 2 TB target က volume quota။ Speed limit ထိရင် user တွေ နှေးတယ်။ Volume quota ထိရင် provider က အပိုကြေး ကောက်တယ် ဒါမှမဟုတ် speed လျှော့တယ် ဒါမှမဟုတ် ရပ်ပစ်တယ် — provider ပေါ် မူတည်တယ်။ Bandwidth တွက်ချက် ဥပမာ —

```text
507 GB used / 2048 GB target = 24.8% used
Headroom = 75.2%
```
ဒီ နံပါတ်က လုံခြုံသေးတယ်။ ဒါပေမယ့် user တိုးလာရင် ဒီ အချိုး တက်လာမယ်။ တစ်လကို ဘယ်လောက် တိုးနေလဲ ဆိုတာ trend ကြည့်ရမယ် — Part 9 မှာ ပြောမယ်။

### Provider Quotas
Provider quota တွေက ကိုယ် ထိန်းချုပ်လို့ မရတဲ့ limit တွေ။
- Vultr — bandwidth quota, API rate limit, instance အရေအတွက် limit။
- Cloudflare — Worker request quota (plan ပေါ် မူတည်), rate limit rule အရေအတွက်။
- GitHub — API 5,000/hr (Real Case 2)။
Provider quota ရဲ့ အန္တရာယ်က — ကိုယ့် code က မှန်နေရဲ့သားနဲ့ provider က ငြင်းလို့ ပျက်တာပဲ။ ပြီးတော့ quota တင်ဖို့က support ticket ဖွင့်ပြီး စောင့်ရတတ်တယ် — incident အချိန်မှာ ချက်ချင်း မရဘူး။ ဒါကြောင့် provider quota ကို ကြိုသိထားပြီး headroom ထားရမယ်။

---

## Part 7: Failure Modes at the Limit
Limit ထိတာကိုယ်တိုင်က ပြဿနာ မဟုတ်သေးဘူး။ Limit ထိပြီးနောက် ဖြစ်တဲ့ တုံ့ပြန်မှုတွေက ပြဿနာကို အဆပေါင်းများစွာ ကြီးအောင် လုပ်တတ်တယ်။ ဒီ အပိုင်းက အရေးအကြီးဆုံး အပိုင်းတွေထဲက တစ်ခုပဲ။

### Retry Storm
Client က request ပို့တယ်၊ server က 429 ဒါမှမဟုတ် 500 ပြန်တယ်။ Client က "ထပ်ကြိုးစားမယ်" ဆိုပြီး ချက်ချင်း retry လုပ်တယ်။ Server က ပိုပြီး ဖိအားများလာတယ်၊ ပို error တက်တယ်၊ client တွေက ပို retry လုပ်တယ်။

```text
Normal:     100 req/s  → server OK
Spike:      150 req/s  → server struggling, some 500s
Retry:      150 + 50 retries = 200 req/s → more 500s
Retry²:     200 + 100 retries = 300 req/s → server down
```
မူလ spike က 150 ပဲ၊ ဒါပေမယ့် retry တွေကြောင့် 300 ဖြစ်သွားတယ်။ Server က ပြန်ကောင်းဖို့ အခွင့်အရေး မရတော့ဘူး — user အသစ် မလာတော့ရင်တောင် retry တွေက ဆက်ရိုက်နေတုန်းပဲ။ Safe Route မှာ ဒီ အန္တရာယ် တကယ် ရှိတယ်။ App က connection ပျက်ရင် အလိုအလျောက် reconnect လုပ်တယ်။ Server က limit ထိနေချိန်မှာ user 384 ယောက်လုံးရဲ့ app က တစ်ပြိုင်နက် reconnect ကြိုးစားနေရင် server က ပြန်မထနိုင်ဘူး။ December 30 မှာ alert 31,656 ခု ဆိုတာ ဒီလို ထပ်ခါထပ်ခါ ကြိုးစားမှုတွေရဲ့ လက္ခဏာ ဖြစ်နိုင်တယ် — user 384 ယောက်က alert 31,656 ဆိုတာ တစ်ယောက်ကို အကြိမ် 80 ကျော် ကြိုးစားခဲ့တဲ့ သဘောပဲ။ **ဖြေရှင်းနည်း 3 ခု —** 1. **Exponential backoff** — Retry လုပ်တိုင်း စောင့်ချိန်ကို 2 ဆ တိုးပါ။ 1s, 2s, 4s, 8s, 16s... ဒါဆိုရင် retry နှုန်း ဖြည်းဖြည်းချင်း ကျသွားတယ်။ 2. **Jitter** — စောင့်ချိန်ထဲမှာ random အနည်းငယ် ထည့်ပါ။ Client အားလုံးက အတိအကျ 2 seconds စောင့်ပြီး တစ်ပြိုင်နက် retry လုပ်ရင် spike က ပြန်ဖြစ်တယ်။ Random ထည့်ရင် retry တွေ ပြန့်သွားတယ်။ 3. **Retry limit** — အများဆုံး 3 ကြိမ်ပဲ retry လုပ်ပြီး ရပ်ပါ။ အဆုံးမရှိ retry က အဆုံးမရှိ ဖိအားပဲ။

```python
import random, time

for attempt in range(5):
    try:
        response = make_request()
        break
    except Exception:
        wait = (2 ** attempt) + random.uniform(0, 1)  # backoff + jitter
        time.sleep(wait)
```
Server ဘက်ကလည်း ကူညီလို့ရတယ် — 429 ပြန်ရင် `Retry-After` header နဲ့ "ဘယ်နှစက္ကန့် စောင့်ပါ" လို့ ပြောပါ။ GitHub က ဒီလို လုပ်တယ် (Real Case 2)။ Client က မှန်းစရာ မလိုတော့ဘူး။

### Thundering Herd
Client အများကြီးက တစ်ပြိုင်နက် တစ်ခုတည်းကို စောင့်နေပြီး တစ်ပြိုင်နက် နိုးလာတဲ့ ပြဿနာ။
ဥပမာ — Cache မှာ key တစ်ခု expire ဖြစ်သွားတယ်။ Request 1,000 က တစ်ပြိုင်နက် cache miss ဖြစ်ပြီး အားလုံး database ကို သွားမေးတယ်။ Database က ရုတ်တရက် query 1,000 ရပြီး ပြိုကျတယ်။ နောက် ဥပမာ — Server restart လုပ်ပြီးချိန်။ User အားလုံးရဲ့ app က reconnect လုပ်ဖို့ စောင့်နေတာ၊ server ပြန်တက်လာတာနဲ့ အားလုံး တစ်ပြိုင်နက် ဝင်လာတယ်။ Server က အေးနေသေးချိန် (cache မပူသေး) မှာ peak load ကို ခံရတယ်။ ဖြေရှင်းနည်းတွေ — cache lock (တစ်ယောက်ပဲ database ကို သွားမေးပြီး ကျန်တဲ့သူတွေ စောင့်တာ), jitter ထည့်တာ (expire အချိန်ကို random အနည်းငယ် ခွဲတာ), gradual warm-up (server ကို traffic ဖြည်းဖြည်းချင်း ပေးတာ)။

### Queueing and Backpressure
**Backpressure** ဆိုတာ "ငါ မခံနိုင်တော့ဘူး၊ ဖြည်းဖြည်း ပို့ပါ" လို့ နောက်ကို အချက်ပြတာပဲ။
Queue က backpressure ရဲ့ တစ်ပုံစံပဲ — request တွေကို queue ထဲ ထည့်ထားပြီး process လုပ်နိုင်တဲ့ နှုန်းနဲ့ ထုတ်ယူတယ်။ ဒါပေမယ့် queue က အကန့်အသတ် ရှိရမယ်။ Queue ပြည့်ရင် အသစ်တွေကို ငြင်းရမယ် (load shedding)။ Load shedding က ကြောက်စရာ မဟုတ်ဘူး၊ ပညာရှိတဲ့ ရွေးချယ်မှုပဲ။ Request 100% ကို လက်ခံပြီး အားလုံး timeout ဖြစ်တာထက် 80% ကို ကောင်းကောင်း အလုပ်လုပ်ပေးပြီး 20% ကို ချက်ချင်း ငြင်းတာက ပိုကောင်းတယ်။ ငြင်းခံရတဲ့ 20% က retry လုပ်လို့ရတယ်၊ timeout ဖြစ်တဲ့ 100% က ဘာမှ မရဘူး။

> စည်းမျဉ်း — System ကို ကာကွယ်ဖို့ တချို့ request ကို ငြင်းတာက system တစ်ခုလုံး ပြိုကျတာထက် အများကြီး ကောင်းတယ်။

### Cascading Failure
Service A က Service B ကို ခေါ်တယ်၊ B က C ကို ခေါ်တယ်။ C နှေးသွားရင် B ရဲ့ request တွေက စောင့်နေရတယ် (W တက်တယ်), Little's Law အရ B ရဲ့ concurrency တက်တယ်, B ရဲ့ pool ကုန်တယ်, A ရဲ့ request တွေ စောင့်ရတယ်, A လည်း ပြိုကျတယ်။ C တစ်ခုတည်း နှေးတာက အားလုံးကို ဆွဲချသွားတယ်။
ကာကွယ်နည်းတွေ —
- **Timeout** — ဘယ် call ကိုမှ အဆုံးမရှိ မစောင့်ပါနဲ့။ Timeout မရှိတဲ့ code က cascading failure ကို ဖိတ်ခေါ်နေတာပဲ။
- **Circuit breaker** — B က ဆက်တိုက် fail နေရင် ခဏ ရပ်ပြီး ချက်ချင်း error ပြန်ပါ။ B ကို ပြန်ကောင်းချိန် ပေးတာပဲ။
- **Bulkhead** — Service တစ်ခုချင်းစီအတွက် pool သီးခြား ခွဲထားပါ။ တစ်ခု ကုန်သွားရင် ကျန်တာတွေ မထိခိုက်ဘူး။ သင်္ဘောမှာ အခန်းခွဲထားသလိုပဲ — တစ်ခန်း ရေဝင်ရင် သင်္ဘောတစ်ခုလုံး မနစ်ဘူး။
Safe Route မှာ — Cloudflare Worker က panel API ကို ခေါ်တယ်။ Panel နှေးရင် Worker request တွေ စောင့်ရမယ်။ Worker မှာ timeout ထားထားလား ဆိုတာ စစ်သင့်တဲ့ အချက်ပဲ။

### The December 30 Pattern, Revisited
အခု December 30 incident ကို ဒီ အသိပညာနဲ့ ပြန်ကြည့်ပါ။
1. Peak အချိန်မှာ session အရေအတွက် တက်လာတယ် (λ တက်တယ်)။
2. Concurrency က 384 sessions limit ကို ထိတယ်။
3. နောက် user တွေက HTTP 500 ရတယ် — 13,506 ခု။
4. App တွေက reconnect retry လုပ်တယ် — alert 31,656 ခု။
5. Retry တွေက limit ထိနေတဲ့ server ကို ဆက်ဖိတယ်။
6. CPU က 6% ပဲ — hardware ပြဿနာ မဟုတ်ဘူး၊ software limit ပြဿနာ။
ဒီ ပုံစံကို မှတ်ထားပါ။ "CPU အားလပ်နေရဲ့သားနဲ့ error တက်နေတယ်" ဆိုရင် software limit ကို အရင် သံသယ ဝင်ပါ။

---

## Part 8: Sizing Calculations
Limit ကို မှန်းပြီး မထားပါနဲ့၊ တွက်ပြီး ထားပါ။ Formula အခြေခံ 4 ခု ရှိတယ်။

### The Formulas

```text
1. Max concurrency      = limit / resources per unit
                          (384 = 768 / 2)

2. Required limit       = peak concurrency × resources per unit × headroom
                          (4096 ≈ peak × 2 × safety factor)

3. Little's Law         L = λ × W
                          (concurrency = arrival rate × duration)

4. Total downstream     = instances × pool per instance
   connections            (300 = 30 pods × 10)

5. New connections/sec  = ephemeral ports / TIME_WAIT
                          (470 ≈ 28,232 / 60)

6. Usage percentage     = current / limit × 100
                          (24.8% = 507 / 2048)
```

### Worked Example 1: nginx worker_connections
မေးခွန်း — Safe Route က session ဘယ်လောက် အထိ ကြီးလာနိုင်လဲ၊ worker_connections ဘယ်လောက် ထားသင့်လဲ။

```text
လက်ရှိ peak sessions (ခန့်မှန်း)     = 384 (limit ထိခဲ့တဲ့ အဆင့်)
Growth မျှော်လင့်ချက်               = 3 ဆ (တစ်နှစ်အတွင်း)
Target capacity                     = 384 × 3 = 1,152 sessions
Connections per session             = 2
Connections needed                  = 1,152 × 2 = 2,304
Headroom 1.5 ဆ ထပ်ထည့်             = 2,304 × 1.5 = 3,456
Round up to nice number             = 4,096  ✓
fd limit (2 ဆ)                     = 8,192  ✓
```
4096 ဆိုတာ မှန်းထားတာ မဟုတ်ဘူး — peak, growth, headroom ကနေ တွက်ထားတာ။ ဒီ တွက်ချက်မှုကို မှတ်တမ်းတင်ထားရင် နောက်တစ်ယောက်က (ဒါမှမဟုတ် 6 လ ကြာရင် William ကိုယ်တိုင်က) ဘာကြောင့် 4096 လဲ နားလည်မယ်။

### Worked Example 2: Database Pool Sizing
မေးခွန်း — Pod 30 အထိ autoscale ဖြစ်နိုင်တယ်၊ Postgres max_connections 200, pool size ဘယ်လောက် ထားမလဲ။

```text
Available connections        = 200
Reserve for admin/migration  = 20 (10%)
Usable                       = 180
Max pods                     = 30
Pool per pod                 = 180 / 30 = 6
```
Pool 6 ဆိုတာ pod တစ်ခုမှာ တစ်ပြိုင်နက် query 6 ခုပဲ ရမယ်။ မလုံလောက်ရင် ရွေးချယ်စရာ — PgBouncer ထားတာ, max_connections တင်တာ, ဒါမှမဟုတ် pod အရေအတွက် လျှော့တာ။ အရေးကြီးတာက ဒီ တွက်ချက်မှုကို launch မလုပ်ခင် လုပ်ဖို့ပဲ၊ 10:04 AM မှာ database ပြိုမှ မဟုတ်ဘူး (Real Case 5 ရဲ့ ခေါင်းစဉ်က အဲဒီ အချိန်ကို ရည်ညွှန်းတာ)။

### Worked Example 3: Rate Limit Sizing
မေးခွန်း — APP_KEY rate limit 30/60s က သင့်တော်လား။

```text
ပုံမှန် user တစ်ယောက် app ဖွင့်ရင် request ဘယ်နှခု ပို့လဲ?
  - Registration / key fetch: 1-3 requests
  - Retry ပါရင်တောင်: 5 requests ထက် မပို
Limit: 30 requests / 60s per IP
Headroom: 30 / 5 = 6 ဆ
```
ပုံမှန် user အတွက် 6 ဆ headroom ရှိတယ် — ကောင်းတယ်။ Attacker အတွက်တော့ တစ်မိနစ်ကို 30 ဆိုတာ တစ်နာရီကို 1,800, တစ်နေ့ကို 43,200 request။ Account အသစ် limit 10/60s ဆိုရင် တစ်နေ့ကို account 14,400 အထိ ဖန်တီးလို့ရသေးတယ် — IP တစ်ခုတည်းကနေ။ ဒါက လုံလောက်အောင် တင်းကျပ်လား ဆိုတာ product ဆုံးဖြတ်ချက်။ ဒါပေမယ့် သတိထားရမှာက NAT ပြဿနာ — IP တစ်ခုကို user 100 မျှသုံးနေရင် (carrier NAT) တစ်ယောက်ကို ပျမ်းမျှ 0.3 request/60s ပဲ ရမယ်။ ပုံမှန် user တွေပါ ထိခိုက်နိုင်တယ်။ ဒါကြောင့် per-IP limit ကို အရမ်း တင်းကျပ်လို့ မရဘူး၊ deviceId key တွဲသုံးဖို့ စဉ်းစားရတာ ဒါကြောင့်ပဲ (Part 3 မှာ ပြောခဲ့တယ်)။

### Worked Example 4: Bandwidth Quota
မေးခွန်း — Bandwidth 507 GB / 2 TB, user တိုးလာရင် ဘယ်တော့ ကုန်မလဲ။

```text
Current usage        = 507 GB/month
Target quota         = 2,048 GB/month
Usage                = 24.8%
Growth rate          = တစ်လကို 20% တိုးတယ်ဆိုပါစို့

Month 1:  507 GB   (24.8%)
Month 2:  608 GB   (29.7%)
Month 3:  730 GB   (35.7%)
Month 4:  876 GB   (42.8%)
Month 5:  1,051 GB (51.3%)
Month 6:  1,261 GB (61.6%)
Month 7:  1,514 GB (73.9%)  ← alert threshold ကျော်
Month 8:  1,816 GB (88.7%)  ← အန္တရာယ်
Month 9:  2,180 GB (106%)   ← QUOTA ကျော်
```
20% monthly growth ဆိုရင် 9 လ အတွင်း quota ကျော်မယ်။ ဒါက အခုကတည်းက စီစဉ်ရမယ့် ကိစ္စ — server ထပ်တိုးမလား, plan upgrade မလား, user quota ထားမလား။ Growth rate အတိအကျက မသိနိုင်ပေမယ့် "ဘယ်တော့ ကုန်မလဲ" ဆိုတဲ့ မေးခွန်းကို တွက်ပြီး ဖြေတတ်ဖို့က အရေးကြီးတာ။

### Headroom: How Much Is Enough?

| Situation | Headroom |
|---|---|
| တည်ငြိမ်တဲ့ system, growth နှေး | 1.5 ဆ |
| Growth မြန်, peak က မခန့်မှန်းနိုင် | 2–3 ဆ |
| ထိရင် အရမ်း ဆိုးတဲ့ limit (OOM, disk full) | 2 ဆ အနည်းဆုံး |
| တင်ရတာ စျေးကြီးတဲ့ limit (hardware) | 1.3 ဆ + monitoring တင်းကျပ် |

Headroom က အလကား မဟုတ်ဘူး — memory, ပိုက်ဆံ ကုန်တယ်။ ဒါပေမယ့် headroom မရှိတဲ့ system က peak တိုင်းမှာ ပြိုကျတယ်။ ဟန်ချက်ညီအောင် ရွေးရတာ engineering ပဲ။

---

## Part 9: Monitoring Headroom
Limit ကို ထားရုံနဲ့ မပြီးဘူး။ ထိခါနီး သိရမယ်။ Incident ဖြစ်မှ သိရင် နောက်ကျပြီ။

### Alert Thresholds

```text
70% of limit  →  Warning. စီစဉ်စရာ အချိန် ရှိသေးတယ်။
85% of limit  →  Urgent. အခု လုပ်ရမယ်။
95% of limit  →  Critical. ထိတော့မယ်။
100%          →  Incident ဖြစ်နေပြီ။
```
70% မှာ alert ပေးတာက အကြောင်းရှိတယ်။ Growth က ဖြည်းဖြည်းချင်း ဖြစ်တတ်တယ် — 70% ကနေ 100% အထိ သွားဖို့ ရက်သတ္တပတ် ဒါမှမဟုတ် လ ကြာနိုင်တယ်။ အဲဒီ အချိန်အတွင်း စီစဉ်လို့ရတယ်။ 95% မှ alert ပေးရင် စီစဉ်ချိန် မရှိတော့ဘူး။ Safe Route အတွက် စောင့်ကြည့်သင့်တာတွေ —

| Metric | Warning | Urgent |
|---|---|---|
| nginx active connections / worker_connections | 70% | 85% |
| fd used / LimitNOFILE | 70% | 85% |
| Bandwidth used / 2 TB | 70% | 85% |
| Disk used | 75% | 90% |
| RAM used | 80% | 90% |
| conntrack count / max | 70% | 85% |
| Panel clients (Safe Route) growth | Trend ကြည့်ပါ | — |

### The USE Method
Performance ပြဿနာ ရှာတဲ့ နာမည်ကြီး နည်းလမ်းတစ်ခု ရှိတယ် — **USE Method** (Brendan Gregg). Resource တစ်ခုချင်းစီအတွက် 3 ခု စစ်ပါ။
- **U — Utilization:** Resource က ဘယ်လောက် အလုပ်များနေလဲ။ CPU 6% ဆိုတာ utilization နည်းတယ်။
- **S — Saturation:** Queue မှာ စောင့်နေတာ ဘယ်လောက် ရှိလဲ။ Connection queue, run queue, pool waiters။ **ဒါက limit ထိခါနီး အစောဆုံး လက္ခဏာ** — utilization မပြည့်သေးပေမယ့် saturation တက်နေရင် limit တစ်ခုခု ထိနေပြီ။
- **E — Errors:** Error ဘယ်နှခု တက်နေလဲ။ HTTP 500 အရေအတွက်, dropped packets, OOM kills။
December 30 ကို USE နဲ့ ကြည့်ရင် — Utilization နည်းတယ် (CPU 6%), Saturation မြင့်တယ် (connection queue ပြည့်နေတယ်), Errors မြင့်တယ် (13,506 HTTP 500)။ ဒီ ပုံစံက "hardware မဟုတ်ဘူး၊ software limit" လို့ ပြောနေတာပဲ။

### What to Graph
နံပါတ်တစ်ခုတည်းကို ကြည့်တာထက် trend ကို ကြည့်ပါ။
- ဒီနေ့ peak connections က မနေ့ကထက် ဘယ်လောက် တိုးလာလဲ။
- တစ်ပတ်ချင်းစီ growth rate က ဘယ်လောက်လဲ။
- ဒီ growth နဲ့ဆို limit ကို ဘယ်နေ့ ထိမလဲ။
နောက်ဆုံး မေးခွန်းက အရေးအကြီးဆုံး — **"ဘယ်တော့ ထိမလဲ"** ဆိုတာ ကြိုသိရင် incident မဖြစ်ခင် ပြင်လို့ရတယ်။ ဒါက monitoring ရဲ့ တကယ့် ရည်ရွယ်ချက်ပဲ — ဖြစ်ပြီးမှ သိဖို့ မဟုတ်ဘူး၊ မဖြစ်ခင် သိဖို့။

---

## Part 10: DevOps Practices Checklist
ဒီ checklist ကို Safe Route server အတွက် သုံးပါ။ အသစ် server ထောင်တိုင်း၊ config ပြောင်းတိုင်း စစ်ပါ။

### Before Launch
- [ ] Application limit အားလုံးကို စာရင်းလုပ်ထားလား (worker_connections, pool sizes, rate limits)။
- [ ] Default တန်ဖိုးတွေကို စစ်ပြီးပြီလား — default က ကိုယ့် workload အတွက် သင့်တော်လား။
- [ ] Limit တစ်ခုချင်းစီရဲ့ တန်ဖိုးကို တွက်ချက်မှုနဲ့ ရွေးထားလား၊ မှန်းထားတာလား။
- [ ] အောက် layer က limit က ဒီ တန်ဖိုးကို ခံနိုင်လား (worker_connections 4096 → fd 8192)။
- [ ] Autoscaling ရှိရင် အများဆုံး instance နဲ့ တွက်ထားလား။
- [ ] Provider quota တွေကို သိထားလား၊ headroom ရှိလား။

### In Production
- [ ] Limit တစ်ခုချင်းစီအတွက် usage % ကို graph ဆွဲထားလား။
- [ ] 70% နဲ့ 85% မှာ alert ထားလား။
- [ ] Error log မှာ limit ထိတဲ့ message တွေကို စောင့်ကြည့်နေလား။
- [ ] Disk usage နဲ့ log rotation ကို စစ်ထားလား။
- [ ] Bandwidth trend ကို လတိုင်း ကြည့်လား။

### When Changing a Limit
- [ ] ဘာကြောင့် ဒီ တန်ဖိုးလဲ မှတ်တမ်းတင်ထားလား (comment ဒါမှမဟုတ် doc)။
- [ ] Backup ယူထားလား။
- [ ] တစ်ခုချင်း ပြောင်းပြီး verify လုပ်လား။
- [ ] နောက် ထိမယ့် limit က ဘာလဲ သိလား။
- [ ] Rollback နည်း သိလား။

### Client Behaviour
- [ ] Retry မှာ exponential backoff + jitter ပါလား။
- [ ] Retry အကြိမ်ရေ ကန့်သတ်ထားလား။
- [ ] Timeout အားလုံးမှာ ထားထားလား။
- [ ] 429 ပြန်ရင် Retry-After header ပါလား။

### Real Cases Recap

| Case | Limit Type | Lesson |
|---|---|---|
| Twitter/X reading limits | Quota, intentional | Limit ပြောင်းတာက product ဆုံးဖြတ်ချက် |
| GitHub API 5,000/hr, 60/hr | Rate + concurrency | Identity ပေါ် မူတည်ပြီး limit ခွဲပါ၊ header နဲ့ အသိပေးပါ |
| AWS API Gateway 10,000 rps, burst 5,000 | Rate, token bucket | Burst ကို ခွင့်ပြုပါ |
| Ephemeral port exhaustion | Kernel | 28,232 ports / 60s ≈ 470 conn/s |
| DB pool 30 × 10 > 200 (reported story) | Concurrency | Autoscaling က limit ကို မြှောက်တယ် |
| inotify 8192 → ENOSPC | Kernel | Error code က လမ်းလွဲစေနိုင်တယ် |
| K8s OOMKilled 137 vs CPU throttle | Resource | Memory hard, CPU soft |
| Cloudflare sliding window 49.5 | Rate algorithm | လုံလောက်အောင် မှန်ရင် ရပြီ |
| Safe Route worker_connections 768 | Concurrency, accidental | Default က အန္တရာယ်၊ CPU 6% နဲ့လည်း ပျက်နိုင်တယ် |

---

## Labs

> **သတိ အကြီးကြီး — Lab အားလုံးကို lab VPS ပေါ်မှာပဲ လုပ်ပါ။ Production Singapore VPS မှာ လုံးဝ မလုပ်ပါနဲ့။** Lab မှာ limit ကို တမင် ထိအောင် လုပ်မှာ ဖြစ်လို့ service ပျက်သွားမယ်။ Production မှာ လုပ်ရင် တကယ့် user တွေ ထိခိုက်မယ်။

Lab တစ်ခုချင်းစီက 3 minutes လောက် ကြာမယ်။ စုစုပေါင်း 15 minutes။

### Lab 1: ulimit -n Experiment
ရည်ရွယ်ချက် — File descriptor limit ကို ကိုယ်တိုင် ထိအောင် လုပ်ပြီး error ကို မြင်ဖူးဖို့။

```bash
# Step 1: လက်ရှိ limit ကြည့်ပါ
ulimit -n
ulimit -Hn

# Step 2: ဒီ shell session အတွက်ပဲ limit ကို 64 အထိ လျှော့ပါ
# (shell ပိတ်ရင် ပျောက်သွားမယ်၊ စက်ကို မထိခိုက်ဘူး)
ulimit -n 64
ulimit -n

# Step 3: File တွေ အများကြီး ဖွင့်ဖို့ ကြိုးစားပါ
python3 -c "
files = []
try:
    for i in range(200):
        files.append(open('/etc/hosts'))
        print(i, 'opened')
except OSError as e:
    print('ERROR at', len(files), 'files:', e)
"
```
မျှော်လင့်ရမယ့် ရလဒ် — File 50 ကျော်လောက် ဖွင့်ပြီးရင် `Too many open files` error ရမယ်။ 64 အတိအကျ မဟုတ်ဘူး — Python ကိုယ်တိုင်က stdin, stdout, stderr နဲ့ library file တွေအတွက် fd တချို့ သုံးထားပြီးသားမို့လို့။ စဉ်းစားစရာ — nginx worker က fd limit 1024 ဆိုရင် connection အတွက် တကယ် ရတာ 1024 အတိအကျ မဟုတ်ဘူး။ Log file တွေ၊ upstream connection တွေ နှုတ်ရသေးတယ်။ ဒါကြောင့် headroom လိုတာပဲ။

```bash
# Step 4: Shell အသစ် ဖွင့်ပြီး limit ပြန်မှန်လား စစ်ပါ
exit
# SSH ပြန်ဝင်ပြီး
ulimit -n
```

### Lab 2: nginx worker_connections Small + Load Test
ရည်ရွယ်ချက် — December 30 incident ကို lab မှာ အသေးစား ပြန်ဖန်တီးဖို့။

```bash
# Step 1: nginx ရှိလား စစ်ပါ၊ မရှိရင် install လုပ်ပါ
nginx -v || sudo apt update && sudo apt install -y nginx

# Step 2: လက်ရှိ worker_connections ကြည့်ပါ
grep -r worker_connections /etc/nginx/
```
အခု config ကို ပြင်ပြီး worker_connections ကို 16 အထိ လျှော့ပါ။

```bash
# Step 3: Config backup အရင် ယူပါ
sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak

# Step 4: worker_connections ကို 16 ပြောင်းပါ
sudo sed -i 's/worker_connections.*/worker_connections 16;/' /etc/nginx/nginx.conf
grep worker_connections /etc/nginx/nginx.conf

# Step 5: Config မှန်လား စစ်ပြီး reload လုပ်ပါ
sudo nginx -t && sudo systemctl reload nginx
```
အခု connection တွေ အများကြီး တစ်ပြိုင်နက် ဖွင့်ပြီး ထိန်းထားပါ။

```bash
# Step 6: Python နဲ့ connection 50 ခု ဖွင့်ပြီး ထိန်းထားပါ
python3 -c "
import socket, time
socks = []
for i in range(50):
    try:
        s = socket.create_connection(('127.0.0.1', 80), timeout=2)
        s.sendall(b'GET / HTTP/1.1\r\nHost: localhost\r\n\r\n')
        socks.append(s)
        print(i, 'connected')
    except Exception as e:
        print(i, 'FAILED:', e)
print('Holding', len(socks), 'connections for 10 seconds...')
time.sleep(10)
"
```
တခြား terminal တစ်ခုမှာ nginx error log ကို ကြည့်ပါ။

```bash
# Step 7: Error log ကြည့်ပါ
sudo tail -20 /var/log/nginx/error.log
```
မျှော်လင့်ရမယ့် ရလဒ် — `worker_connections are not enough while connecting to upstream` ဒါမှမဟုတ် `...while accepting new connection` ဆိုတဲ့ error။ ဒါက December 30 မှာ production log ထဲမှာ ရှိခဲ့မယ့် error အမျိုးအစားပဲ။ အခု William က ဒီ error ကို မြင်ဖူးပြီ — နောက်တစ်ခါ မြင်ရင် ချက်ချင်း သိမယ်။

```bash
# Step 8: မူလ config ပြန်ထားပါ
sudo cp /etc/nginx/nginx.conf.bak /etc/nginx/nginx.conf
sudo nginx -t && sudo systemctl reload nginx
grep worker_connections /etc/nginx/nginx.conf
```

### Lab 3: limit_req Rate Limit
ရည်ရွယ်ချက် — nginx rate limit ကို ကိုယ်တိုင် ထားပြီး 429/503 error ကို မြင်ဖူးဖို့။
nginx ရဲ့ `limit_req` က leaky bucket algorithm သုံးတယ် (Part 3 ကို ပြန်သတိရပါ)။

```bash
# Step 1: Rate limit zone သတ်မှတ်ပါ
# /etc/nginx/nginx.conf ရဲ့ http block ထဲမှာ ထည့်ပါ
sudo nano /etc/nginx/nginx.conf
```
http block ထဲမှာ ဒီကြောင်း ထည့်ပါ —

```nginx
limit_req_zone $binary_remote_addr zone=mylimit:10m rate=5r/s;
```
ရှင်းလင်းချက် — `$binary_remote_addr` က client IP ကို key အဖြစ် သုံးတာ (Part 3 က key ရွေးချယ်မှုပဲ)။ `zone=mylimit:10m` က counter မှတ်ဖို့ memory 10 MB။ `rate=5r/s` က တစ်စက္ကန့်ကို request 5 ခု။

```bash
# Step 2: Site config ထဲမှာ limit ကို သုံးပါ
sudo nano /etc/nginx/sites-available/default
```
`location /` block ထဲမှာ ထည့်ပါ —

```nginx
limit_req zone=mylimit burst=3 nodelay;
```
`burst=3` က queue ထဲမှာ 3 ခု အပို လက်ခံမယ် ဆိုတာ။ `nodelay` က စောင့်မခိုင်းဘဲ ချက်ချင်း process လုပ်မယ် ဒါမှမဟုတ် ငြင်းမယ် ဆိုတာ။

```bash
# Step 3: Reload လုပ်ပြီး စမ်းပါ
sudo nginx -t && sudo systemctl reload nginx

# Step 4: Request 20 ခု မြန်မြန် ပို့ပါ
for i in $(seq 1 20); do
  curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1/
done
```
မျှော်လင့်ရမယ့် ရလဒ် — ပထမ 8 ခုလောက် (5 rate + 3 burst) က 200, ကျန်တာတွေက 503။ nginx က default အနေနဲ့ rate limit ထိရင် 429 မဟုတ်ဘဲ 503 ပြန်တယ် — `limit_req_status 429;` နဲ့ ပြောင်းလို့ရတယ်။ ဒါက သိထားသင့်တဲ့ အသေးစိတ်ပဲ — client က 429 ကိုပဲ စောင့်နေရင် 503 ကို နားမလည်ဘဲ retry storm ဖြစ်နိုင်တယ်။

```bash
# Step 5: Error log မှာ limit ထိတဲ့ မှတ်တမ်း ကြည့်ပါ
sudo grep limiting /var/log/nginx/error.log | tail -5

# Step 6: စမ်းပြီးရင် limit ကို ပြန်ဖြုတ်ပါ (ထည့်ထားတဲ့ ကြောင်း 2 ကြောင်းကို ဖျက်ပြီး reload)
```

### Lab 4: Connection Pool Demo in Python
ရည်ရွယ်ချက် — Pool ကုန်ရင် စောင့်ရတာ၊ timeout ဖြစ်တာကို မြင်ဖူးဖို့။
ဒီ lab က database မလိုဘူး — Python `threading.Semaphore` နဲ့ pool ကို အတုလုပ်ပြမယ်။ Semaphore ဆိုတာ "တစ်ပြိုင်နက် N ခုပဲ ဝင်ခွင့်ရှိတယ်" ဆိုတဲ့ ကန့်သတ်ချက် ကိရိယာပဲ။

```bash
cat > /tmp/pool_demo.py << 'EOF'
import threading, time

POOL_SIZE = 3                      # pool ထဲမှာ connection 3 ခုပဲ
pool = threading.Semaphore(POOL_SIZE)

def query(n):
    start = time.time()
    acquired = pool.acquire(timeout=2)   # 2 seconds ပဲ စောင့်မယ်
    if not acquired:
        print(f"Query {n}: TIMEOUT waiting for pool connection")
        return
    waited = time.time() - start
    print(f"Query {n}: got connection after {waited:.1f}s, running...")
    time.sleep(3)                        # query က 3 seconds ကြာတယ်
    pool.release()
    print(f"Query {n}: done, connection returned")

threads = []
for i in range(10):                      # query 10 ခု တစ်ပြိုင်နက်
    t = threading.Thread(target=query, args=(i,))
    threads.append(t)
    t.start()

for t in threads:
    t.join()
EOF
python3 /tmp/pool_demo.py
```
မျှော်လင့်ရမယ့် ရလဒ် — Query 3 ခုက ချက်ချင်း connection ရမယ်။ ကျန် 7 ခုက စောင့်ရမယ်။ 2 seconds ကျော်ရင် timeout ဖြစ်မယ် — query တွေက 3 seconds ကြာတာမို့ စောင့်နေတဲ့သူတွေက timeout ဖြစ်ဖို့ များတယ်။ စဉ်းစားစရာ — Pool size 3 ကို 10 တိုးရင် အားလုံး ချက်ချင်း ရမယ်။ ဒါပေမယ့် တကယ့် database မှာဆိုရင် connection 10 ခုက database ကို ဖိအားပေးမယ်။ Pool size ရွေးတာက "application စောင့်ရတာ" နဲ့ "database ဖိအားများတာ" ကြားက ဟန်ချက်ပဲ။ Real Case 5 ကို ပြန်သတိရပါ။ `POOL_SIZE = 3` ကို 5, ပြီးတော့ 10 ပြောင်းပြီး ပြန် run ကြည့်ပါ။ Timeout ဘယ်တော့ ပျောက်သွားလဲ ကြည့်ပါ။

### Lab 5: ss TIME_WAIT Count
ရည်ရွယ်ချက် — TIME_WAIT connection တွေကို မျက်စိနဲ့ မြင်ဖူးဖို့၊ ephemeral port ကုန်နိုင်ခြေကို တွက်တတ်ဖို့။

```bash
# Step 1: Ephemeral port range ကြည့်ပါ
sysctl net.ipv4.ip_local_port_range

# Step 2: လက်ရှိ TIME_WAIT connection အရေအတွက်
ss -tan state time-wait | wc -l

# Step 3: Connection အခြေအနေ အားလုံး အကျဉ်းချုပ်
ss -s

# Step 4: Connection အများကြီး ဖွင့်ပြီး ပိတ်ပါ (TIME_WAIT ဖန်တီးဖို့)
for i in $(seq 1 50); do curl -s -o /dev/null http://127.0.0.1/; done

# Step 5: TIME_WAIT အရေအတွက် ပြန်ကြည့်ပါ
ss -tan state time-wait | wc -l
ss -tan state time-wait | head -10
```
မျှော်လင့်ရမယ့် ရလဒ် — curl 50 ကြိမ် လုပ်ပြီးရင် TIME_WAIT connection တွေ တိုးလာမယ်။ 60 seconds လောက် စောင့်ပြီး ပြန်ကြည့်ရင် ပျောက်သွားမယ်။ တွက်ကြည့်ပါ —

```bash
# Port range ကနေ အများဆုံး new connection/sec တွက်ပါ
# ဥပမာ range က 32768-60999 ဆိုရင်
python3 -c "print((60999 - 32768 + 1) / 60)"
# အဖြေ: 470.53...
```
စဉ်းစားစရာ — Application က တစ်စက္ကန့်ကို connection အသစ် 500 ဖွင့်နေရင် ဘာဖြစ်မလဲ။ အဖြေက Part 5 မှာ ရှိတယ် — EADDRNOTAVAIL။ ဖြေရှင်းနည်းက connection pool / keepalive သုံးပြီး connection ပြန်သုံးတာပဲ။

### Lab Cleanup
Lab ပြီးရင် —
- [ ] nginx config က မူလ အတိုင်း ပြန်ဖြစ်နေလား စစ်ပါ (`grep worker_connections /etc/nginx/nginx.conf`)။
- [ ] Rate limit ကြောင်းတွေ ဖြုတ်ပြီးပြီလား။
- [ ] `ulimit -n` က ပုံမှန် တန်ဖိုး ပြန်ဖြစ်နေလား (shell အသစ်မှာ စစ်ပါ)။

---

## Summary
ဒီ lesson ရဲ့ အဓိက အချက်တွေကို ပြန်ချုပ်ရင် —
1. **Limit 4 မျိုး ရှိတယ်** — rate (တစ်ယူနစ်အချိန်မှာ ဘယ်နှခု), concurrency (အခု တစ်ပြိုင်နက် ဘယ်နှခု), quota (စုစုပေါင်း ဘယ်လောက်), resource (စက်က ဘယ်လောက် ခံနိုင်လဲ)။
2. **Intentional limit က ကာကွယ်တယ်၊ accidental limit က အံ့အားသင့်စေတယ်။** nginx worker_connections 768 default က accidental limit — CPU 6% နဲ့ HTTP 500 error 13,506 ခု ဖြစ်စေခဲ့တယ်။
3. **Limit တွေက layer အသီးသီးမှာ ထပ်နေတယ်** — edge, application, OS/systemd, kernel, hardware, provider။ အနိမ့်ဆုံးက အနိုင်ရတယ်။ တစ်ခု တင်ရင် အောက်က layer ကို စစ်ပါ (4096 → fd 8192)။
4. **Rate limit algorithm မှာ ဟန်ချက် ရှိတယ်** — fixed window က boundary မှာ 2 ဆ burst ရတယ်၊ sliding window counter က 99.997% မှန်ပြီး စျေးသက်သာတယ်၊ token bucket က burst ကို ခွင့်ပြုတယ်။ Algorithm ထက် key ရွေးတာ (IP vs deviceId) က ပိုအရေးကြီးတတ်တယ်။
5. **Little's Law: L = λ × W** — Concurrency = arrival rate × duration။ Latency တက်ရင် concurrency တက်တယ်၊ နှေးတာက ပျက်တာအဖြစ် ပြောင်းတယ်။
6. **Autoscaling က limit ကို မြှောက်တယ်** — 30 pods × pool 10 = 300 > Postgres 200။ အများဆုံး instance နဲ့ တွက်ပါ။
7. **Kernel limit တွေက တိတ်တိတ်လေး ပျက်စေတယ်** — ephemeral ports 28,232 / 60s ≈ 470 conn/s, inotify 8192 → ENOSPC, conntrack table full → packet ပျောက်။
8. **Memory က hard, CPU က soft** — Memory ကျော်ရင် OOMKilled (exit 137), CPU ကျော်ရင် throttling (နှေးရုံပဲ)။
9. **Limit ထိပြီးနောက် တုံ့ပြန်မှုက ပိုဆိုးစေတတ်တယ်** — retry storm, thundering herd, cascading failure။ Backoff + jitter + timeout + fail fast က ကာကွယ်နည်းတွေ။
10. **တွက်ပြီး ထားပါ၊ စောင့်ကြည့်ပါ** — Peak × growth × headroom။ 70% မှာ warning, 85% မှာ urgent။ "ဘယ်တော့ ထိမလဲ" ကို ကြိုသိတာက monitoring ရဲ့ ရည်ရွယ်ချက်ပဲ။

> နောက်ဆုံး အတွေးအခေါ် — Limit မရှိတဲ့ system ဆိုတာ မရှိဘူး။ Limit ကို ကိုယ်တိုင် ရွေးထားတဲ့ system နဲ့ limit က ကိုယ့်ကို အံ့အားသင့်စေတဲ့ system ပဲ ရှိတယ်။ William ရဲ့ အလုပ်က Safe Route ကို ပထမ အမျိုးအစား ဖြစ်အောင် လုပ်ဖို့ပဲ။

---

## Open Questions
ဒီ မေးခွန်း 5 ခုက auto-grade လုပ်လို့ မရတဲ့ open question တွေပါ။ Chat ထဲမှာ အဖြေရေးပို့ပါ၊ Muse က စစ်ပြီး ရှင်းပြပေးမယ်။ နံပါတ်တွေ ပါအောင် ဖြေပါ — "များတယ်" ဆိုတဲ့ အဖြေမျိုး မဟုတ်ဘဲ တွက်ချက်မှု ပါတဲ့ အဖြေမျိုး ဖြစ်ရမယ်။

**Question 1 — Sizing Calculation** Safe Route user က အခု peak session 384 လောက် ရှိတယ်။ တစ်နှစ်အတွင်း user 5 ဆ တိုးလာမယ်လို့ မျှော်လင့်ရင် worker_connections နဲ့ worker_rlimit_nofile ကို ဘယ်လောက် ထားသင့်လဲ။ တွက်ချက်မှုကို အဆင့်ဆင့် ပြပါ။ Headroom ဘယ်လောက် ထည့်မလဲ၊ ဘာကြောင့်လဲ ဆိုတာပါ ရှင်းပြပါ။ ပြီးတော့ အဲဒီ တန်ဖိုးတွေ တင်ပြီးရင် နောက် ထိမယ့် limit က ဘာဖြစ်နိုင်လဲ။ 

**Question 2 — Rate Limit Key Design** APP_KEY rate limit က လက်ရှိမှာ per-IP ပဲ ရှိတယ် (30/60s all, 10/60s new accounts), deviceId က key ထဲမှာ မပါဘူး။ Myanmar mobile carrier NAT ကြောင့် user အများကြီးက IP တစ်ခု မျှသုံးနေနိုင်တယ် ဆိုတဲ့ အချက်ကို ထည့်စဉ်းစားပြီး — ဒီ ဒီဇိုင်းကို ဘယ်လို ပြောင်းသင့်လဲ။ Per-IP, per-deviceId, နှစ်ခုလုံး တွဲသုံး — ဘယ်ဟာကို ရွေးမလဲ၊ ဘာကြောင့်လဲ။ တစ်ခုချင်းစီရဲ့ အားနည်းချက်ကိုပါ ပြောပါ။ 

**Question 3 — Retry Storm Diagnosis** တစ်ည server CPU က 10% ပဲ ရှိတယ်၊ ဒါပေမယ့် HTTP 500 error က တစ်မိနစ်ကို 2,000 တက်နေတယ်၊ alert တွေလည်း အများကြီး လာနေတယ်။ ဘာတွေ အစဉ်လိုက် စစ်မလဲ။ ဘယ် command တွေ သုံးမလဲ။ ဘယ် limit တွေ သံသယ ဝင်မလဲ။ Retry storm ဖြစ်နေလား ဆိုတာ ဘယ်လို သိနိုင်မလဲ။ 

**Question 4 — Autoscaling Trap** Safe Route ကို နောင်မှာ server 3 လုံး ထားပြီး load balance လုပ်မယ်ဆိုပါစို့။ Server တစ်ခုချင်းစီမှာ worker_connections 4096 ထားတယ်။ Panel database က တစ်ခုတည်း ရှိတယ်၊ max_connections 200, server တစ်ခုချင်းစီက pool 80 နဲ့ ချိတ်တယ်။ ဒီ ဒီဇိုင်းမှာ ပြဿနာ ရှိလား။ နံပါတ်နဲ့ ပြပါ။ ဘယ်လို ပြင်မလဲ။ 

**Question 5 — Quota Planning** Bandwidth usage က 507 GB/month, target က 2 TB/server။ User growth က တစ်လကို 15% ဆိုရင် quota ကို ဘယ်နှလ အကြာမှာ ထိမလဲ။ တွက်ပြပါ။ ထိခါနီး ဘာတွေ လုပ်ဖို့ စီစဉ်ထားသင့်လဲ — ရွေးချယ်စရာ အနည်းဆုံး 3 ခု ပြောပြီး တစ်ခုချင်းစီရဲ့ ကောင်းကျိုး ဆိုးကျိုး ပြောပါ။

---

## Sources
Real case တွေကို အောက်ပါ source တွေကနေ paraphrase လုပ်ပြီး ရေးထားတာပါ။ အသေးစိတ် ဖတ်ချင်ရင် မူရင်း link တွေကို ကြည့်ပါ။
1. Twitter/X daily reading limits (July 2023) — https://www.androidauthority.com/twitter-daily-post-limit-3341566/
2. GitHub API rate limits — https://docs.github.com/en/enterprise-server@3.5/rest/overview/resources-in-the-rest-api
3. AWS API Gateway throttling (token bucket) — https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-throttling.html
4. Ephemeral port exhaustion, measured — https://cloudandsre.com/blog/ephemeral-port-exhaustion-measured/
5. Database connection pool / autoscaling (reported story) — https://medium.com/engineering-playbook/our-launch-died-at-10-04-am-the-database-had-plenty-of-cpu-left-autoscaling-killed-it-5424d06fde3b
6. VS Code ENOSPC / inotify max_user_watches — https://errornotes.dev/en/errors/vscode/fix-enospc-system-limit-for-number-of-file-watchers-reached-on-vs-code-linux
7. Kubernetes memory limits and OOMKilled — https://dev.to/pbrissaud/kubernetes-memory-limits-and-oomkilled-how-they-work-231o
8. Rate limiting algorithms: token bucket vs sliding window — https://dev.to/pavan_yn/rate-limiting-algorithms-explained-token-bucket-vs-sliding-window-4e6e
Safe Route အချက်အလက်များ (worker_connections 768, session 384, December 30 alert 31,656 / HTTP 500 13,506 / CPU 6%, fix 4096 + 8192, APP_KEY 30/60s နဲ့ 10/60s, fail2ban 5/10min ban 1h, bandwidth 507 GB / 2 TB) က William ရဲ့ production architecture study မှတ်တမ်းကနေ ယူထားတာပါ။