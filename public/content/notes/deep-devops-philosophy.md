# DevOps Philosophy — Operate Software with Software

> Deep Theory note · Deepens Weeks 13, 25, 27, 30, 31, 38 and 43 · Teacher: Harry Yan ([harryyan.uk](https://harryyan.uk/))

Week တွေမှာ Docker, Kubernetes, Terraform, CI/CD တွေ သင်ရမယ်။ ဒါပေမယ့် tool တွေ မသင်ခင် မေးခွန်းတစ်ခုရှိတယ် — **ဒီ tool တွေ ဘာလို့ ပေါ်လာတာလဲ။**
အဖြေမသိဘဲ tool သုံးရင် cargo cult ဖြစ်သွားတယ် — သူများလုပ်လို့ လိုက်လုပ်တာ၊ ကိုယ့်အရွယ်နဲ့ လိုမလို မသိတာ။
ဒီ note က Harry Yan ရဲ့ DevOps philosophy ကို ကိုယ့်စကားနဲ့ ပြန်ရှင်းထားတာ။ သူက Burmese learner တွေအတွက် Burmese လိုပဲ ရေးတဲ့ software engineer တစ်ယောက် — William ရဲ့ learning format နဲ့ အတိအကျ ကိုက်တယ်။

---

## DevOps Means Operate Software with Software

Harry ရဲ့ အဓိပ္ပာယ်ဖွင့်ဆိုချက်က ရိုးရိုးလေးနဲ့ နက်တယ် — **DevOps ဆိုတာ software ကို software နဲ့ပဲ operate လုပ်တာ။**
စဉ်းစားကြည့်ပါ — IT industry က software နဲ့ အသက်မွေးတာ။ ဒါပေမယ့် ကိုယ့် server တွေကိုတော့ လူက လက်နဲ့ SSH ဝင်၊ command ရိုက်၊ config ပြင်ပြီး ထိန်းနေတာ ကြာပြီ။ ဒါက ဆန့်ကျင်ဘက်ပဲ။
DevOps က အဲဒီ manual administration ကို software နဲ့ အစားထိုးတာ — deploy ကို script က လုပ်တယ်၊ server ပျက်ရင် system က ပြန်စတယ်၊ config က code အဖြစ် သိမ်းထားတယ်။

"Cloud native" tool တွေ (Kubernetes, Prometheus, Terraform) က တကယ်တော့ cloud အကြောင်း မဟုတ်ဘူး။ အဲဒါတွေက ဒီ အတွေးပြောင်းလဲမှုရဲ့ အသီးအပွင့်တွေ — operate လုပ်တာကို software ပြဿနာအဖြစ် မြင်လာတဲ့ ရလဒ်။
ဒါကြောင့် ကိုယ့် lab VPS တစ်လုံးတည်းမှာတောင် DevOps thinking သုံးလို့ရတယ် — cloud ကြီးကြီး မလိုဘူး။ Deploy script တစ်ခု၊ config ကို Git ထဲ ထားတာ၊ health check တစ်ခု — ဒါတွေက DevOps ပဲ။

> Tool က အဖြေ မဟုတ်ဘူး။ "လူလက်နဲ့ လုပ်နေတာကို software က လုပ်နိုင်မလား" ဆိုတဲ့ မေးခွန်းက အစပဲ။

သတိထားရမှာက automation ကိုယ်တိုင်က ရည်ရွယ်ချက် မဟုတ်ဘူး။ တစ်နှစ်မှ တစ်ခါ လုပ်တဲ့ အလုပ်ကို automate လုပ်ဖို့ တစ်ပတ် ကုန်ရင် မတန်ဘူး။ နေ့တိုင်း လုပ်ရပြီး မှားတတ်တဲ့ အလုပ်ကို automate လုပ်ရင် တန်တယ်။ **Toil** ဆိုတာ ဒါပဲ — ထပ်ခါထပ်ခါ လုပ်ရတဲ့ manual အလုပ်၊ system ကြီးလာတာနဲ့ လိုက်ကြီးလာတဲ့ အလုပ်။

---

## SLO and Error Budget: One Shared Goal

အဟောင်းပုံစံမှာ developer နဲ့ ops က ဆန့်ကျင်ဘက် ရည်မှန်းချက် ရှိတယ် —
Developer က feature အသစ် မြန်မြန် ထုတ်ချင်တယ် (ပြောင်းလဲမှု = risk)။
Ops က system မပျက်အောင် ထိန်းချင်တယ် (ပြောင်းလဲမှု မလုပ်လေ ဘေးကင်းလေ)။
ဒီနှစ်ဖက် ဆွဲအားကြားမှာ အဖွဲ့အစည်းက ပိတ်မိနေတယ်။

ဖြေရှင်းပုံက **SLO (Service Level Objective)** — "ဒီ service က အချိန်ရဲ့ 99.9% မှာ အလုပ်လုပ်ရမယ်" လို တိုင်းလို့ရတဲ့ ရည်မှန်းချက်။ Customer နဲ့ သဘောတူထားတဲ့ **SLA** ထက် အတွင်းမှာ နည်းနည်း ပိုတင်းအောင် ထားတယ်။
ပြီးရင် **error budget** တွက်တယ် — 99.9% ဆိုရင် တစ်လမှာ ပျက်ခွင့် 0.1%၊ မိနစ် ၄၃ မိနစ်လောက် ရှိတယ်။ ဒီ budget က **သုံးခွင့်ရှိတဲ့ အမှား** ပဲ။

- Budget ကျန်သေးရင် — feature အသစ် ထုတ်၊ စမ်းသပ်မှု လုပ်၊ risk ယူလို့ရတယ်။
- Budget ကုန်ခါနီးရင် — feature ရပ်၊ reliability ကို အရင် ပြင်ရတယ်။

ဒါက နှစ်ဖက်လုံးကို ရည်မှန်းချက် တစ်ခုတည်း ပေးလိုက်တာ။ Ops ကို "လုံးဝ မပျက်ရ" လို့ မချီးကျူးနဲ့၊ developer ကို "feature ဘယ်နှစ်ခု ထုတ်လဲ" နဲ့ မတိုင်းနဲ့။ နှစ်ဖက်လုံးက budget ကို ဘယ်လို ပညာရှိရှိ သုံးလဲ ဆိုတာနဲ့ တိုင်းပါ။
ကိုယ့် VPN service အတွက် ဥပမာ — "user connection အောင်မြင်နှုန်း 99% အထက် ရှိရမယ်" လို့ သတ်မှတ်ထားရင် update ထုတ်သင့်မထုတ်သင့် ဆုံးဖြတ်ချက်က ခံစားချက် မဟုတ်တော့ဘူး၊ နံပါတ် ဖြစ်သွားတယ်။

နံပါတ်တွေ ခံစားကြည့်ပါ — တစ်လ (၃၀ ရက်) အတွက် error budget —

| SLO | Allowed Downtime per Month | Feeling |
|---|---|---|
| 99% | ~7.2 hours | တစ်ည ပျက်လည်း ရသေးတယ် |
| 99.9% | ~43 minutes | Update တစ်ခါ မှားရင် budget ကုန်နိုင်တယ် |
| 99.99% | ~4.3 minutes | အလိုအလျောက် ပြန်ကောင်းတဲ့ system မရှိရင် မဖြစ်နိုင်ဘူး |

"ကိုးတွေ" တစ်ခုတိုးတိုင်း ကုန်ကျစရိတ်က အဆပေါင်းများစွာ တက်တယ်။ ဒါကြောင့် SLO ကို အမြင့်ဆုံး မထားရဘူး၊ user တကယ် လိုတာနဲ့ ကိုက်အောင် ထားရတယ်။

---

## Monitoring Before Automation

Automation မလုပ်ခင် monitoring အရင် လုပ်ရတယ်။ အကြောင်းရင်းက ရှင်းတယ် — **မမြင်ရတာကို automate လုပ်ရင် မျက်စိမှိတ်ပြီး မောင်းနေတာပဲ။**
Software က လူမပါဘဲ operate လုပ်မယ်ဆိုရင် အရင်ဆုံး software က system အခြေအနေကို မြင်ရရမယ်။ Instrumentation လိုတယ် — ထောင့်တိုင်းကနေ တိုင်းတာမှု။

- **Traffic** — request ဘယ်နှစ်ခု လာလဲ၊ ဘယ်လောက် ကြာလဲ (latency), error နှုန်း ဘယ်လောက်လဲ၊ downstream service တွေ နှေးနေလား။
- **Resources** — CPU, memory, disk ဘယ်လောက် သုံးနေလဲ၊ ကုန်ခါနီးပြီလား။
- **Network** — bandwidth, RTT (round-trip time), retransmit နှုန်း၊ TCP window အခြေအနေ။

Security လည်း အတူတူပဲ — software အလုပ်လုပ်ပြီးမှ ထည့်ရတဲ့ အရာ မဟုတ်ဘူး၊ design အဆင့်ကတည်းက ပါရမယ့် အရာ။ Monitoring လည်း ဒီလိုပဲ။
ဥပမာ — auto-restart script ရေးထားတယ်၊ ဒါပေမယ့် service က ဘာလို့ ပျက်နေလဲ မသိဘူး။ Script က တစ်နာရီကို အခါ ၅၀ restart လုပ်နေတယ်၊ user တွေက ဆက်ပြတ်နေတယ်၊ ကိုယ်က "automation ရှိတယ်" ဆိုပြီး စိတ်ချနေတယ်။ Monitoring မရှိတဲ့ automation က ပြဿနာကို ဖုံးထားတာပဲ။

> အရင် မြင်အောင် လုပ်၊ ပြီးမှ automate လုပ်။ အစဉ်မှားရင် အန္တရာယ်ရှိတယ်။

---

## Immutability, Self-Healing and Progressive Rollout

လူ လက်နဲ့ ထိတဲ့နေရာတိုင်းမှာ delay နဲ့ အမှား ပါလာတယ်။ ဒီကနေ principle သုံးခု ထွက်လာတယ်။

**Immutability** — server ကို ပြင်မနေနဲ့၊ အသစ် အစားထိုးပါ။ Config ပြောင်းချင်ရင် server ထဲ SSH ဝင်ပြီး ပြင်တာ မဟုတ်ဘူး၊ image/config အသစ် ဆောက်ပြီး အစားထိုးတာ။ ဘာလို့လဲ — လက်နဲ့ ပြင်ထားတဲ့ server က ဘယ်သူ ဘာပြင်ထားလဲ မသိတော့ဘူး (configuration drift)။ အစားထိုးတဲ့ server က Git ထဲက code အတိုင်း အတိအကျ ဖြစ်တယ်။
**Self-healing** — process ပျက်ရင် system က ပြန်စတယ်၊ server ကျရင် တခြားနေရာမှာ ပြန်ပေါ်တယ်။ လူက ည ၃ နာရီ ထပြီး ပြင်စရာ မလိုဘူး။
**Progressive rollout** — အသစ်ကို user ၁၀၀% ဆီ တစ်ခါတည်း မပို့နဲ့။ **Canary** ပုံစံ — အရင် ၁%၊ ကောင်းရင် ၁၀%၊ ၅၀%၊ ၁၀၀%။ ပျက်ရင် user ၁% ပဲ ထိတယ်၊ error budget က ဖြည်းဖြည်းချင်းပဲ ကုန်တယ်။

Staging environment က production နဲ့ ဘယ်တော့မှ အတိအကျ မတူဘူး — data မတူဘူး၊ load မတူဘူး၊ HA setup မတူဘူး။ ဒါကြောင့် "staging မှာ အလုပ်လုပ်တယ်" ဆိုတာ production မှာ အလုပ်လုပ်မယ်လို့ အာမ မခံဘူး။ Canary က production မှာပဲ အသေးစား စမ်းတာမို့ အမှန်ဆုံး စမ်းသပ်ချက်ပဲ။
**Lean release** ကလည်း အတွေးအတူတူပဲ — ပြောင်းလဲမှု သေးသေးလေးတွေ မကြာခဏ ထုတ်ပါ။ တစ်လကြာ စုထားတဲ့ ပြောင်းလဲမှု အကြီးကြီး ထုတ်ရင် ပျက်တဲ့အခါ ဘယ်အပိုင်းက ပျက်တာလဲ ရှာရခက်တယ်။ သေးသေးလေး ထုတ်ရင် တရားခံက ချက်ချင်း ပေါ်တယ်။

---

## Principles Over Tools and Declarative Thinking

Harry ရဲ့ အထပ်ထပ် ပြောတဲ့ အချက် — **principle က tool ထက် အရေးကြီးတယ်။**
Language ဆိုတာ ခဲတံလိုပဲ — ဘာဆွဲနိုင်လဲ ဆိုတာက အရေးကြီးတာ၊ ခဲတံ brand က မဟုတ်ဘူး။ Framework တစ်ခုတည်းကို သစ္စာရှိတာ အချစ်မှာပဲ ကောင်းတယ်။ Service mesh concept ကို နားလည်ရင် Istio ဖြစ်ဖြစ် Linkerd ဖြစ်ဖြစ် configuration ပဲ ဖြစ်သွားတယ်။

အရေးအကြီးဆုံး principle တစ်ခုက **declarative thinking** —
- **Imperative** — "ဒီအဆင့်တွေ လုပ်ပါ" (step 1, step 2, step 3...)။ Script တွေ ဒီလိုပဲ။
- **Declarative** — "နောက်ဆုံး အခြေအနေက ဒီလိုဖြစ်ရမယ်" လို့ ပြောထားပြီး system က ကိုယ်တိုင် အဲဒီနေရာ ရောက်အောင် လုပ်တယ်။

Kubernetes မှာ "container ၃ ခု run နေရမယ်" လို့ ကြေညာထားရင် တစ်ခု ပျက်သွားရင် Kubernetes က အသစ်တစ်ခု ပြန်စပေးတယ် — ကိုယ်က command ထပ်ရိုက်စရာ မလိုဘူး။ Terraform မှာ "server က ဒီပုံစံ ဖြစ်ရမယ်" လို့ ရေးထားရင် Terraform က လက်ရှိအခြေအနေနဲ့ နှိုင်းပြီး လိုတာ ပြင်ပေးတယ်။ GitOps မှာ Git repo က အမှန်တရား၊ system က Git နဲ့ ကိုက်အောင် ကိုယ်တိုင် ပြင်နေတယ်။
ဒါကို **reconciliation loop** လို့ ခေါ်တယ် — လိုချင်တဲ့ အခြေအနေ (desired state) နဲ့ လက်ရှိ အခြေအနေ (actual state) ကို အမြဲ နှိုင်းပြီး ကွာဟချက်ကို ပိတ်နေတာ။ Thermostat လိုပဲ — အပူချိန် သတ်မှတ်ထားရင် သူ့ဘာသာ ထိန်းနေတယ်။

ဘာလို့ declarative က အနိုင်ရလဲ — imperative script က တစ်ခါ run ပြီးရင် ပြီးပြီ၊ နောက်မှ တစ်ခုခု ပြောင်းသွားရင် script က မသိဘူး။ Declarative system က အမြဲ စောင့်ကြည့်ပြီး ပြင်နေတယ်။ ဒါက "operate software with software" ရဲ့ အနှစ်ပဲ။

---

## History Explains Design

Tool တစ်ခုကို နားလည်ချင်ရင် သူ့သမိုင်းကို ကြည့်ပါ — ဘယ်ပြဿနာကြောင့် ပေါ်လာတာလဲ သိရင် ဘယ်အချိန် မသုံးသင့်ဘူးလဲ သိလာတယ်။

- **Waterfall → CI** — အရင်က code ကို လချီ ခွဲရေးပြီး နောက်ဆုံးမှ ပေါင်းတယ်၊ ပေါင်းတဲ့အချိန်က ငရဲပဲ (integration hell)။ ဒါကြောင့် နေ့တိုင်း ပေါင်းပြီး အလိုအလျောက် စမ်းတဲ့ **Continuous Integration** ပေါ်လာတယ်။
- **Cloud API → SDK → Terraform** — cloud provider တိုင်းမှာ API ရှိတယ်၊ ဒါပေမယ့် provider တိုင်းရဲ့ API က မတူဘူး။ Terraform က အဲဒါတွေအပေါ်မှာ တစ်ပုံစံတည်း declarative interface ပေးလိုက်တာ။
- **Borg/Omega → Kubernetes** — Google က အတွင်းမှာ နှစ်ပေါင်းများစွာ သုံးခဲ့တဲ့ container orchestration အတွေ့အကြုံက Kubernetes ဖြစ်လာတယ်။ ဒါကြောင့် Kubernetes က ရှုပ်ထွေးတာ — Google အရွယ် ပြဿနာတွေအတွက် ဒီဇိုင်းလုပ်ထားတာ။ ကိုယ့် VPS တစ်လုံးအတွက် အဲဒီ complexity လိုမလို စဉ်းစားရမယ်။
- **LAMP → MEAN/MERN → Cloud Native** — stack တွေ လည်နေတယ်၊ ဒါပေမယ့် အောက်က concept တွေ (web server, database, cache, queue) က အတူတူပဲ။

> သမိုင်းသိရင် tool က magic မဟုတ်တော့ဘူး၊ ဆုံးဖြတ်ချက်တွေ စုထားတာ ဖြစ်သွားတယ်။

Harry ရဲ့ စကားတစ်ခွန်းနဲ့ ပြောရရင် "there is no magic" — အရာတိုင်းရဲ့ နောက်မှာ mechanism ရှိတယ်၊ တူးကြည့်လို့ရတယ်။

---

## How the Teacher Thinks

Harry Yan ရဲ့ အတွေးပုံစံ —

1. **Principle အရင်၊ tool နောက်။** Concept နားလည်ရင် tool က configuration ပဲ။ Tool ပဲ တတ်ပြီး concept မသိရင် tool ပြောင်းတာနဲ့ အစက ပြန်စရတယ်။
2. **တစ်လွှာ ဆင်းကြည့်တယ်။** Container ဆိုရင် namespace/cgroup အထိ၊ concurrency ဆိုရင် epoll အထိ၊ web app ဆိုရင် socket အထိ ဆင်းတယ်။ "အတွင်းမှာ ဘာဖြစ်နေလဲ" က သူ့မေးခွန်း။
3. **နံပါတ်နဲ့ ပြောတယ်။** "နှေးတယ်" လို့ မပြောဘူး၊ "latency ၅ms တိုးတယ်၊ တစ်လ £၃,၀၀၀ ကုန်တယ်" လို့ ပြောတယ်။ Back-of-envelope arithmetic က သင်ယူလို့ရတဲ့ skill ပဲ။
4. **Failure က ပုံမှန်ပဲ၊ ပုံစံပေးရမယ်။** ပျက်မှာကို ကြောက်မနေနဲ့၊ ပျက်ရင် ထိခိုက်မှု သေးအောင် ဒီဇိုင်းလုပ်ပါ — canary, circuit breaker, error budget။
5. **Junior အတွက် ရိုးသားတဲ့ အစဉ်။** 80:20 core ကို အရင်၊ framework က နောက်။ သူကိုယ်တိုင် cloud networking မှာ ရှုံးခဲ့ဖူးတဲ့သူ၊ ဒါကြောင့် "မသိတာ ရှက်စရာ မဟုတ်ဘူး" ဆိုတာ စကားသက်သက် မဟုတ်ဘူး။

---

## Real-Life Case

Harry ရဲ့ production အတွေ့အကြုံက သင်ခန်းစာ နှစ်ခု (article 65 ကနေ ကိုယ့်စကားနဲ့ ပြန်ရေးထားတာ)။

**Retry storm** — backend service က နှေးလာတယ်။ Load balancer က request fail ရင် အလိုအလျောက် retry လုပ်တယ်။ ကောင်းတဲ့ ရည်ရွယ်ချက်ပဲ၊ ဒါပေမယ့် ရလဒ်က ဆိုးတယ်။
တွက်ကြည့်ပါ (ဥပမာ နံပါတ်တွေ) — ပုံမှန် request ၁,၀၀၀/sec လာနေတယ်။ Backend နှေးလို့ တစ်ဝက် timeout ဖြစ်တယ်။ Retry ၂ ခါစီ လုပ်ရင် load က ၁,၀၀၀ ကနေ ၂,၀၀၀+ ဖြစ်သွားတယ်။ Backend က ပိုပိတ်တယ်၊ timeout ပိုများတယ်၊ retry ပိုများတယ် — **ကိုယ့်ကိုယ်ကို တိုက်ခိုက်နေတဲ့ loop** ဖြစ်သွားတယ်။
သင်ခန်းစာ — retry ကို မျက်စိမှိတ် မလုပ်ရဘူး။ Retry quota (အများဆုံး ဘယ်နှစ်ခါ) ထားရမယ်၊ backend က "ငါ ပိတ်နေပြီ၊ retry မလုပ်နဲ့" လို့ ပြန်ပြောနိုင်ရမယ် (backpressure)။

**Load absorber** — အဲဒီ system မှာပဲ ဈေးပေါတဲ့ stateless frontend layer တစ်ခု ရှေ့မှာ ထည့်လိုက်တယ်။ ဒီ layer က request တွေကို စုပ်ယူပြီး backend ကို ကာကွယ်ပေးတယ်။
ရလဒ် — downtime က တစ်ပတ်ကို ၁၂ မိနစ်ကနေ ၁ မိနစ်အထိ ကျသွားတယ်၊ **၉၂% လောက် လျော့သွားတာ**။ ဈေးကြီးတဲ့ ပြင်ဆင်မှု မဟုတ်ဘူး၊ architecture ဆုံးဖြတ်ချက် တစ်ခုပဲ။
သင်ခန်းစာ — ပြဿနာက code မှာ မဟုတ်ဘဲ structure မှာ ရှိနေတတ်တယ်။ တစ်ခါတလေ အဖြေက "ပိုမြန်အောင် code ပြင်" မဟုတ်ဘူး၊ "ကာကွယ်တဲ့ အလွှာတစ်ခု ထည့်" ပဲ။

---

## Try This in Your Lab

Lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ — production ကို မထိပါနဲ့။

1. **Write Your SLO** — ကိုယ့် lab service တစ်ခုအတွက် SLO တစ်ကြောင်း ရေးပါ ("health check အောင်မြင်နှုန်း 99%")။ Error budget က တစ်လ မိနစ် ဘယ်လောက်လဲ တွက်ပါ။ 99% နဲ့ 99.9% ကြား ကွာခြားချက်ကို နံပါတ်နဲ့ မြင်အောင် ကြည့်ပါ။
2. **Declarative vs Imperative** — lab မှာ nginx ကို imperative script (apt install, config copy, restart) နဲ့ တစ်ခါ setup လုပ်ပါ။ ပြီးရင် config file တစ်ခု လက်နဲ့ ဖျက်ပြီး script ကို ပြန် run ကြည့်ပါ — script က ပြင်ပေးလား။ Declarative system ဆိုရင် ဘာလုပ်မလဲ စဉ်းစားပါ။
3. **Canary by Hand** — lab မှာ web page version နှစ်ခု ထားပြီး request ရဲ့ ၁၀% ကို version အသစ်ဆီ ပို့ကြည့်ပါ (nginx `split_clients` နဲ့ ရတယ်)။ Log မှာ နှစ်မျိုးလုံး ပေါ်တာ စစ်ပါ။

---

## Sources

ဒီ note က Harry Yan ရဲ့ articles တွေက အတွေးအခေါ်တွေကို ကိုယ့်စကားနဲ့ ပြန်ရှင်းထားတာပါ။ မူရင်းကို ဖတ်ပါ —

- Article 59 — Cloud native and DevOps (philosophy) — [harryyan.uk/article59.html](https://harryyan.uk/article59.html)
- Article 42 — Reliable rollout / canary — [harryyan.uk/article42.html](https://harryyan.uk/article42.html)
- Article 61 — Lean releases — [harryyan.uk/article61.html](https://harryyan.uk/article61.html)
- Article 65 — Frontend / load absorber case — [harryyan.uk/article65.html](https://harryyan.uk/article65.html)
- Article 12 — Modern CD pipelines / GitOps — [harryyan.uk/article12.html](https://harryyan.uk/article12.html)
- Article 17 — What CI/CD pipelines really are — [harryyan.uk/article17.html](https://harryyan.uk/article17.html)
- Teacher blog home — [harryyan.uk](https://harryyan.uk/)
