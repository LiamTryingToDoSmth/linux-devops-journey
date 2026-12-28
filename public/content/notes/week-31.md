# Week 31 Notes — Deployment Strategies
26 Jul – 1 Aug 2027 · CI/CD & Observability

## Goal
User မထိခိုက်ဘဲ version အသစ် တင်နည်း သင်မယ်။ အပတ်ကုန်ရင် — ✅ strategy သုံးမျိုး ခွဲတတ်၊ ✅ အခြေအနေအလိုက် ရွေးတတ်၊ ✅ canary metric ကြည့်တတ်ရမယ်။

> ⚠️ Safety rule — Lab က **$1 lab VPS** ပေါ်မှာပဲ လုပ်ပါ။ RAM နည်းလို့ app အသေးလေးနဲ့ လေ့ကျင့်ပါ။ Production မှာ strategy အသစ် မစမ်းရ။

---

## Lesson 1 — Rolling Updates: One at a Time

**Deployment strategy ဆိုတာ** version အသစ်ကို user မထိခိုက်ဘဲ ဘယ်လို တင်မလဲ ဆိုတဲ့ နည်းလမ်းပဲ။ အရိုးရှင်းဆုံး (အဟောင်းရပ်၊ အသစ်စ) က downtime ရှိတယ် — အဲဒီကြားမှာ site က ပျက်နေတယ်။ ဒီအပတ်မှာ strategy သုံးမျိုး သင်မယ် — rolling၊ blue-green၊ canary။ တစ်ခုချင်းစီမှာ အားသာချက်/အားနည်းချက် ရှိပြီး အခြေအနေအလိုက် ရွေးရတယ်။

**Rolling update** ဆိုတာ server/container အများကြီး ရှိတဲ့အခါ တစ်လုံးချင်း အစားထိုးတာပဲ။ ဥပမာ app container ၄ လုံး ရှိရင် — တစ်လုံးကို ရပ်၊ version အသစ်နဲ့ ပြန်စ၊ health check အောင်မှ နောက်တစ်လုံး ဆက်လုပ်။ ဒီလိုနဲ့ အချိန်တိုင်းမှာ container အနည်းဆုံး ၃ လုံးက user ကို ဆက်ပြီး ဝန်ဆောင်နေတယ်၊ downtime မရှိဘူး။ Kubernetes Deployment ရဲ့ default strategy က ဒါပဲ (Week 34 မှာ လက်တွေ့ မြင်မယ်)။

**Capacity လျော့တဲ့ အချိန် သတိထား** — rolling လုပ်နေတုန်း container တစ်လုံး လျော့နေတယ်။ Traffic အပြည့် ရှိနေချိန်မှာ လုပ်ရင် ကျန်တဲ့ container တွေက ဝန်ပိုထမ်းရပြီး နှေးသွားနိုင်တယ်။ ဒါကြောင့် deploy ကို traffic နည်းတဲ့ အချိန် ရွေးတာ၊ ဒါမှမဟုတ် container အပို တစ်လုံး အရင် တင်ပြီး ပြီးမှ အဟောင်းတွေ ဖျက်တာ (surge) လုပ်ကြတယ်။ **Max unavailable** (တစ်ချိန်တည်း ဘယ်နှစ်လုံး ရပ်လို့ရလဲ) နဲ့ **max surge** (အပို ဘယ်နှစ်လုံး တင်လို့ရလဲ) ဆိုတဲ့ setting နှစ်ခုက ဒါကို ထိန်းတယ်။

**Health check က rolling ရဲ့ အသက်ပဲ။** Container အသစ် တက်လာတာနဲ့ တန်းပြီး traffic မပို့ရ — app က အဆင်သင့် ဖြစ်ပြီလား (database ချိတ်ပြီးပြီလား၊ cache ပူပြီးပြီလား) health endpoint ကို စစ်ပြီးမှ ပို့ရတယ်။ Health check မရှိရင် အသစ်က မအဆင်သင့်သေးဘဲ request တွေ ရပြီး error ပြန်တယ်။ Version အသစ်က health check fail ရင် rolling က ရပ်သွားရမယ် — ကျန်တဲ့ container အဟောင်းတွေက ဆက်ပြီး ဝန်ဆောင်နေလို့ user မထိခိုက်ဘူး။

**Rolling ရဲ့ အားနည်းချက်** — deploy လုပ်နေတုန်း version အဟောင်းနဲ့ အသစ် နှစ်မျိုး တစ်ပြိုင်တည်း run နေတယ်။ ဒါကြောင့် code နဲ့ database က **backward compatible** ဖြစ်ရမယ် (Week 30 migration သင်ခန်းစာ)။ နောက်တစ်ခုက rollback က ချက်ချင်း မဟုတ်ဘူး — တစ်လုံးချင်း ပြန်လှည့်ရလို့ အချိန် ကြာတယ်။ ဒီနှစ်ချက်က blue-green/canary ကို ရွေးရတဲ့ အကြောင်းတွေ ဖြစ်လာတယ်။

Real life case — Real life case — VPN service မှာ server တစ်လုံးတည်း ရှိရင် rolling လုပ်လို့ မရဘူး၊ restart လုပ်တိုင်း user ပြတ်တယ်။ Server နှစ်လုံး ရှိလာမှ တစ်လုံးချင်း update လုပ်ပြီး user မပြတ်အောင် လုပ်လို့ရတယ်။ Strategy ရွေးတာက architecture ပေါ် မူတည်တယ် — **server တစ်လုံးတည်းဆိုရင် blue-green ပုံစံ (container နှစ်ခု port မတူဘဲ) က ပိုသင့်တော်တယ်** (Module 2 နဲ့ lab)။

### Commands and Tasks

```bash
docker run -d --name app-v1 -p 8081:80 myapp:v1
```
Version အဟောင်း container ကို port 8081 နဲ့ စတယ် (lab server ပေါ်မှာ)။ Expected: `curl localhost:8081` က v1 အဖြေ ပြန်တယ်။ Common failure: image မရှိရင် အရင် build/pull လုပ်ပါ (Week 29)။

- `docker run -d` — background မှာ container စ
- `--name app-v1` — နာမည်မှာ version ထည့်
- `-p 8081:80` — port 8081 ကနေ ဝင်

```bash
docker run -d --name app-v2 -p 8082:80 myapp:v2
```
Version အသစ်ကို port 8082 နဲ့ ဘေးမှာ စတယ် — အဟောင်းက ဆက်ပြီး ဝန်ဆောင်နေတုန်း။ Expected: port နှစ်ခုလုံး အဖြေ ပြန်တယ်၊ version မတူဘူး။ Common failure: RAM နည်းတဲ့ lab VPS မှာ container နှစ်ခု တစ်ပြိုင်တည်း run ရင် နှေးနိုင်တယ် — app အသေးလေးနဲ့ လေ့ကျင့်ပါ။

- `--name app-v2` — version အသစ် container
- `-p 8082:80` — မတူတဲ့ port သုံး

```bash
curl -s http://localhost:8082/health
```
အသစ်ရဲ့ health check — traffic မပို့ခင် အဆင်သင့်လား စစ်တယ်။ Expected: `ok` ဒါမှမဟုတ် 200 status။ Common failure: connection refused ဆိုရင် container မတက်သေးတာ — `docker logs app-v2` ကြည့်ပြီး စက္ကန့်အနည်းငယ် စောင့်ပါ။

- `curl -s` — တိတ်တိတ်လေး တောင်း
- `/health` — health endpoint

```bash
docker stop app-v1 && docker rm app-v1
```
အသစ် ကောင်းပြီဆိုမှ အဟောင်းကို ရပ်ပြီး ဖျက်တယ်။ Expected: port 8081 က အဖြေ မပြန်တော့ဘူး၊ 8082 က ဆက်ရှိတယ်။ Common failure: အဟောင်းကို အရင် ဖျက်မိရင် အသစ် မကောင်းရင် ပြန်လှည့်စရာ မရှိတော့ဘူး — **အသစ် အတည်ပြုပြီးမှ အဟောင်း ဖျက်** ဆိုတဲ့ အစဉ်ကို မမေ့ပါနဲ့။

- `docker stop` — container ရပ်
- `docker rm` — container ဖျက်

---

## Lesson 2 — Blue-Green: Build Beside, Switch Traffic

**Blue-green deployment** ဆိုတာ environment နှစ်ခု ထားတာပဲ — blue က လက်ရှိ production (version အဟောင်း)၊ green က version အသစ် တင်ထားတဲ့ ဘေးက environment။ Green ကို အပြည့်အစုံ ဆောက်၊ test လုပ်၊ အဆင်သင့်ဖြစ်မှ traffic ကို blue ကနေ green ကို **တစ်ချက်တည်း လွှဲ**လိုက်တယ် (load balancer ဒါမှမဟုတ် nginx config ပြောင်းတာ)။ User တွေက အသစ်ကို ချက်ချင်း မြင်ရတယ်၊ ကြားထဲမှာ version နှစ်မျိုး ရောနေတာ မရှိဘူး။

**Rollback က အမြန်ဆုံးပဲ** — green မှာ ပြဿနာ တွေ့ရင် traffic ကို blue ကို ပြန်လွှဲလိုက်ရုံပဲ၊ စက္ကန့်ပိုင်းအတွင်း ပြီးတယ်။ Blue ကို deploy ပြီးပြီးချင်း မဖျက်ဘဲ အချိန်အနည်းငယ် (ဥပမာ ၁ နာရီ) ဆက်ထားရတယ် — ဒါမှ ပြန်လှည့်စရာ ရှိတယ်။ ဒါက blue-green ရဲ့ အကြီးဆုံး အားသာချက်ပဲ — **rollback က deploy လောက် မြန်တယ်။**

**အားနည်းချက် — ကုန်ကျစရိတ်နဲ့ database။** Environment နှစ်ခု တစ်ပြိုင်တည်း run ရလို့ server/RAM နှစ်ဆ လိုတယ်။ Lab မှာဆိုရင် container နှစ်ခုနဲ့ လေ့ကျင့်လို့ရတယ်၊ ဒါပေမယ့် production cloud မှာဆိုရင် VM နှစ်ဆ ကုန်ကျစရိတ် ရှိတယ် — deploy အချိန်တိုတိုအတွက်ပဲ ဆောက်ပြီး ပြီးရင် ဖျက်တာ လုပ်ကြတယ်။ Database က တစ်ခုတည်း မျှသုံးရတတ်လို့ schema ပြောင်းရင် blue နဲ့ green နှစ်ခုလုံး အလုပ်လုပ်ရမယ် — backward compatible စည်းကမ်း ဒီမှာလည်း အကျုံးဝင်တယ်။

**Traffic လွှဲတဲ့ နည်းလမ်းတွေ** — (1) nginx upstream config ပြောင်းပြီး reload လုပ် (connection မပြတ်ဘူး)၊ (2) load balancer target group ပြောင်း၊ (3) DNS record ပြောင်း (နှေးတယ် — DNS cache ကြောင့် မိနစ်ချီ ကြာတတ်လို့ blue-green အတွက် မကောင်းဘူး)။ Lab မှာတော့ nginx upstream ကို သုံးမယ် — Week 7-8 က nginx အခြေခံကို ပြန်သုံးတာပဲ။

**Blue-green ကို ဘယ်အချိန် ရွေးမလဲ** — rollback မြန်မြန် လိုတဲ့အခါ၊ version နှစ်မျိုး ရောနေလို့ မရတဲ့အခါ (ကြီးမားတဲ့ ပြောင်းလဲမှု)၊ deploy မလုပ်ခင် production နဲ့ တူတဲ့ environment မှာ အပြည့် test လုပ်ချင်တဲ့အခါ။ Server တစ်လုံးတည်း ရှိတဲ့ အသေးစား service အတွက်လည်း container နှစ်ခုနဲ့ လုပ်လို့ရလို့ သင့်တော်တယ်။

Real life case — Real life case — exam နီးနေတဲ့ ကျောင်း website ကို ကြီးမားတဲ့ update တင်ရမယ်။ Blue-green နဲ့ green ကို ဘေးမှာ ဆောက်ပြီး ဆရာတွေကို အရင် test လုပ်ခိုင်းတယ်၊ ကောင်းမှ traffic လွှဲတယ်။ ပြဿနာ တွေ့ရင် blue ကို စက္ကန့်ပိုင်းအတွင်း ပြန်လွှဲလို့ရတယ်။ Exam ရက်မှာ site ပျက်တဲ့ အန္တရာယ်ကို ဒီနည်းနဲ့ လျှော့ချတာပဲ။

### Commands and Tasks

```bash
upstream app_backend {
    server 127.0.0.1:8081;
}
```
nginx upstream — traffic ကို port 8081 (blue) ကို ပို့ထားတယ်။ ဒါက nginx config file ထဲ ရေးရတာ၊ terminal command မဟုတ်ဘူး။ Green (8082) ကို လွှဲချင်ရင် port နံပါတ် ပြောင်းပြီး reload လုပ်ရုံပဲ။ Common failure: config syntax မှားရင် nginx reload fail တယ် — reload မလုပ်ခင် `nginx -t` နဲ့ အမြဲ စစ်ပါ။

- `upstream app_backend` — backend အုပ်စု နာမည်
- `server 127.0.0.1:8081` — traffic ပို့မယ့် container port

```bash
sudo nginx -t
```
nginx config မှန်လား စစ်တယ် — reload မလုပ်ခင် အမြဲ ဒါအရင်။ Expected: `syntax is ok` နဲ့ `test is successful`။ Common failure: error ပြရင် ဘယ် file ဘယ် line လဲ ပြောပြတယ် — ပြင်ပြီးမှ reload လုပ်ပါ၊ မပြင်ဘဲ reload ရင် nginx က အဟောင်း config နဲ့ ဆက်ရှိတာ ကံကောင်းတာ။

- `nginx -t` — config test လုပ်

```bash
sudo systemctl reload nginx
```
nginx ကို connection မပြတ်ဘဲ config အသစ် ဖတ်ခိုင်းတယ် — traffic က green ကို လွှဲသွားပြီ။ Expected: error မရှိ၊ `curl localhost` က version အသစ် အဖြေ ပြန်တယ်။ Common failure: `restart` သုံးရင် connection ခဏ ပြတ်တယ် — traffic လွှဲဖို့က `reload` ပဲ သုံးပါ။

- `systemctl reload` — မရပ်ဘဲ config အသစ် ဖတ်

```bash
curl -s http://localhost/version
```
လက်ရှိ ဘယ် version က traffic ရနေလဲ စစ်တယ်။ Expected: `v2` (green) ဒါမှမဟုတ် rollback ပြီးရင် `v1` (blue)။ Common failure: version endpoint မရှိရင် app က ဘယ် version လဲ သိဖို့ ခက်တယ် — app တိုင်းမှာ /version ဒါမှမဟုတ် /health မှာ version ထည့်ထားတာ အလေ့အကျင့်ကောင်းပဲ။

- `curl -s` — တိတ်တိတ်လေး တောင်း
- `/version` — version ပြတဲ့ endpoint

---

## Lesson 3 — Canary: A Few Users First

**Canary deployment** ဆိုတာ version အသစ်ကို user အနည်းငယ် (ဥပမာ 5%) ကို အရင် ပေးပြီး metric ကြည့်ပြီးမှ တဖြည်းဖြည်း တိုးသွားတာပဲ — 5% → 25% → 50% → 100%။ နာမည်က ကျောက်မီးသွေး မိုင်းတွင်းမှာ canary ငှက်ကို အရင် ချပြီး အဆိပ်ငွေ့ ရှိလား စစ်တဲ့ အလေ့အကျင့်က လာတယ် — **အနည်းငယ်နဲ့ အရင် စမ်းပြီး အများကြီး မထိခိုက်အောင် ကာကွယ်တာ** ပဲ။

**Metric ကြည့်ပြီး ဆုံးဖြတ်ရတယ်** — canary အဆင့်တိုင်းမှာ error rate၊ response time (latency)၊ CPU/RAM ကို version အဟောင်းနဲ့ နှိုင်းကြည့်တယ်။ Error rate တက်လာရင် **ချက်ချင်း ရပ်ပြီး traffic အကုန် အဟောင်းကို ပြန်ပို့**တယ် — user 5% ပဲ ထိခိုက်ပြီး ကျန်တဲ့ 95% က မသိလိုက်ဘူး။ Week 32 observability က dashboard/alert တွေက ဒီနေရာမှာ အသုံးဝင်လာတယ် — metric မရှိရင် canary က မျက်စိမှိတ်ပြီး လုပ်တာ ဖြစ်သွားတယ်။

**Traffic ခွဲတဲ့ နည်းလမ်း** — nginx မှာ `split_clients` နဲ့ ရာခိုင်နှုန်း ခွဲလို့ရတယ်၊ load balancer မှာ weight ပေးလို့ရတယ်၊ Kubernetes မှာ replica အရေအတွက်နဲ့ ခွဲလို့ရတယ် (container ၁၀ လုံးမှာ ၁ လုံးက အသစ် ဆိုရင် 10%)။ အရေးကြီးတာ — **user တစ်ယောက်က အမြဲ version တစ်ခုတည်းကိုပဲ မြင်ရမယ်** (session stickiness)၊ မဟုတ်ရင် page တစ်ခု ဖွင့်တိုင်း version ပြောင်းနေပြီး ရှုပ်ကုန်မယ်။

**Canary ကို ဘယ်အချိန် ရွေးမလဲ** — user များတဲ့အခါ၊ ပြောင်းလဲမှု ကြီးပြီး အန္တရာယ် များတဲ့အခါ၊ metric ကောင်းကောင်း ရှိတဲ့အခါ။ User နည်းတဲ့ service အသေးမှာတော့ 5% ဆိုတာ user တစ်ယောက်တောင် မပြည့်လို့ metric က အဓိပ္ပာယ် မရှိဘူး — blue-green က ပိုသင့်တော်တယ်။ Canary က အချိန်လည်း ပိုကြာတယ် (အဆင့်တိုင်းမှာ စောင့်ကြည့်ရတယ်) — အရေးပေါ် security fix အတွက်တော့ မြန်တဲ့ နည်းလမ်း ရွေးရတယ်။

**Feature flag နဲ့ တွဲသုံးတာ** — feature flag ဆိုတာ code ထဲမှာ ခလုတ်တစ်ခု ထားပြီး feature အသစ်ကို deploy မလုပ်ဘဲ ဖွင့်/ပိတ် လုပ်လို့ရတာပဲ။ Canary နဲ့ တွဲရင် — code ကို အကုန်လုံးဆီ deploy လုပ်ထား၊ flag ကို user 5% အတွက် ဖွင့်၊ ပြဿနာရှိရင် flag ပိတ်လိုက်ရုံ (deploy ပြန်လုပ်စရာ မလို)။ ဒါက အမြန်ဆုံး rollback နည်းလမ်းတွေထဲက တစ်ခုပဲ။

Real life case — Real life case — user သန်းချီရှိတဲ့ social app က feed algorithm အသစ် တင်တယ်။ Canary 1% မှာ error rate ပုံမှန်ပေမယ့် response time က ၂ ဆ နှေးနေတာ တွေ့တယ်။ 100% တင်ခဲ့ရင် server တွေ ဝန်ပိပြီး site တစ်ခုလုံး နှေးသွားမှာ။ 1% မှာ ဖမ်းမိလို့ ပြင်ပြီး ပြန်စမ်းတယ်။ **အမှားကို သေးသေးလေးနဲ့ ဖမ်းတာက canary ရဲ့ တန်ဖိုးပဲ။**

### Commands and Tasks

```bash
split_clients "${remote_addr}" $app_version {
    5%     canary;
    *      stable;
}
```
nginx မှာ traffic 5% ကို canary၊ ကျန်တာကို stable ပို့တဲ့ config (nginx config file ထဲ ရေးရတာ)။ User IP အပေါ် မူတည်ပြီး ခွဲလို့ user တစ်ယောက်က အမြဲ version တစ်ခုတည်းပဲ ရတယ်။ Common failure: percentage တွေ ပေါင်းရင် 100% ကျော်ရင် nginx -t fail တယ်။

- `split_clients` — traffic ကို ရာခိုင်နှုန်း ခွဲ
- `5% canary` — 5% က version အသစ်
- `* stable` — ကျန်တာ အဟောင်း

```bash
for i in $(seq 1 20); do curl -s http://localhost/version; echo; done
```
Version endpoint ကို ၂၀ ကြိမ် တောင်းပြီး ဘယ် version တွေ ပြန်လာလဲ ကြည့်တယ် (lab မှာ)။ Expected: အများစုက v1၊ တစ်ခါတစ်လေ v2 (5% ဆိုရင် ၂၀ ကြိမ်မှာ ၁ ကြိမ်လောက်)။ Common failure: IP တစ်ခုတည်းက တောင်းနေရင် split_clients က IP အပေါ် မူတည်လို့ version တစ်ခုတည်းပဲ ပြန်လာနိုင်တယ် — အဲဒါက stickiness အလုပ်လုပ်နေတာ သက်သေပဲ။

- `for i in $(seq 1 20)` — ၂၀ ကြိမ် ထပ်လုပ်
- `curl -s .../version` — version စစ်

```bash
tail -f /var/log/nginx/access.log
```
nginx access log ကို live ကြည့်တယ် — canary traffic မှာ error (500) တွေ ပါနေလား စောင့်ကြည့်တာ။ Expected: request ကြောင်းတွေ ဆက်တိုက် ပေါ်လာတယ်၊ Ctrl+C နဲ့ ရပ်။ Common failure: log file လမ်းကြောင်း မတူရင် `ls /var/log/nginx/` နဲ့ အရင် စစ်ပါ။

- `tail -f` — file အဆုံးကို live ကြည့်
- `access.log` — request မှတ်တမ်း

```bash
grep -c " 500 " /var/log/nginx/access.log
```
500 error ဘယ်နှစ်ကြိမ် ဖြစ်ခဲ့လဲ ရေတွက်တယ်။ Expected: နံပါတ်တစ်ခု — canary မစခင်က နံပါတ်နဲ့ နှိုင်းကြည့်ပါ။ Common failure: log က rotate ဖြစ်သွားရင် နံပါတ် နည်းနေနိုင်တယ် — အချိန်အပိုင်းအခြား တူတာချင်း နှိုင်းပါ။

- `grep -c` — ကိုက်တဲ့ ကြောင်း အရေအတွက် ရေတွက်
- `" 500 "` — server error status

---

## Lesson 4 — Choosing a Strategy and Database Changes

**Strategy သုံးမျိုး နှိုင်းယှဉ်** — Rolling: server အပို မလို၊ ဒါပေမယ့် version နှစ်မျိုး ရောနေပြီး rollback နှေးတယ်။ Blue-green: rollback အမြန်ဆုံး၊ version မရောဘူး၊ ဒါပေမယ့် environment နှစ်ဆ ကုန်ကျတယ်။ Canary: အမှားကို အနည်းဆုံးနဲ့ ဖမ်းတယ်၊ ဒါပေမယ့် metric လိုပြီး အချိန်ကြာတယ်။ **တစ်ခုက အမြဲ အကောင်းဆုံး မဟုတ်ဘူး** — user အရေအတွက်၊ server အရေအတွက်၊ ပြောင်းလဲမှု အန္တရာယ်၊ metric ရှိမရှိ ပေါ် မူတည်ပြီး ရွေးရတယ်။

**အခြေအနေအလိုက် ရွေးနည်း ဥပမာတွေ** — VPN server တစ်လုံး၊ user ရာဂဏန်း: blue-green (container နှစ်ခု) — ရိုးရှင်းပြီး rollback မြန်တယ်။ Website၊ server ၄ လုံး၊ ပုံမှန် update: rolling — ကုန်ကျစရိတ် သက်သာတယ်။ User သန်းချီ၊ ကြီးမားတဲ့ feature အသစ်: canary — အမှား ဖမ်းဖို့ အရေးကြီးဆုံး။ Security အရေးပေါ် fix: အမြန်ဆုံး နည်းလမ်း (rolling/blue-green) — canary ရဲ့ စောင့်ကြည့်ချိန်က အန္တရာယ် ဖြစ်လာတယ်။

**Database ပြောင်းလဲမှုက strategy တိုင်းရဲ့ ခက်တဲ့ အပိုင်း။** Expand-contract ပုံစံကို သုံးပါ — (1) Expand: column/table အသစ် ထည့် (code အဟောင်း အလုပ်လုပ်သေးတယ်)၊ (2) Code အသစ် deploy လုပ် (အသစ်ကို သုံးတယ်)၊ (3) Contract: နောက် deploy မှာ column အဟောင်း ဖျက်။ ဒီလို အဆင့်ခွဲထားရင် ဘယ် strategy သုံးသုံး rollback လမ်း ပွင့်နေတယ်။ **Deploy တစ်ခုတည်းမှာ schema ကို အပြီးသတ် ပြောင်းပစ်တာက rollback ကို သတ်ပစ်တာပဲ။**

**Deploy အချိန် ရွေးတာ** — traffic နည်းတဲ့ အချိန်၊ အဖွဲ့က နိုးနေပြီး ပြင်နိုင်တဲ့ အချိန် ရွေးပါ။ Friday ညနေ deploy လုပ်ပြီး weekend မှာ ပြဿနာ ဖြစ်ရင် ပြင်မယ့်သူ မရှိဘူး။ ဒါက နည်းပညာ မဟုတ်ဘဲ **လုပ်ငန်းစဉ် ဆုံးဖြတ်ချက်** ပဲ — ကောင်းတဲ့ DevOps က ဒါကိုပါ စဉ်းစားတယ်။ အရေးပေါ် fix ကတော့ ခြွင်းချက်ပဲ။

**Deploy မှတ်တမ်း ထားပါ** — ဘယ်အချိန်၊ ဘယ် version၊ ဘယ် strategy၊ ရလဒ် ဘာလဲ ဆိုတာ မှတ်ထားပါ (linux-notes repo ထဲမှာ ရတယ်)။ ပြဿနာ ဖြစ်လာရင် "နောက်ဆုံး ဘာပြောင်းခဲ့လဲ" ဆိုတဲ့ မေးခွန်းက ပထမဆုံး မေးရမယ့် မေးခွန်းပဲ — မှတ်တမ်း ရှိရင် စက္ကန့်ပိုင်းအတွင်း ဖြေလို့ရတယ်။ Pipeline က ဒီမှတ်တမ်းကို အလိုအလျောက် ထုတ်ပေးတယ် (Week 30) — လက်နဲ့ deploy လုပ်ရင်တော့ ကိုယ်တိုင် မှတ်ရမယ်။

Real life case — Real life case — အဖွဲ့တစ်ခုက canary သုံးချင်ပေမယ့် metric dashboard မရှိဘူး။ Canary 5% တင်ပြီး "ဘာမှ မဖြစ်ဘူးထင်တယ်" ဆိုပြီး 100% တိုးလိုက်တယ် — တကယ်တော့ error rate တက်နေတာ မမြင်လိုက်ဘူး။ သင်ခန်းစာ — **metric မရှိရင် canary မလုပ်နဲ့၊ blue-green လုပ်ပြီး log ကို သေချာ ကြည့်ပါ။** Strategy က ကိုယ့်မှာ ရှိတဲ့ tool နဲ့ ကိုက်ရမယ်။

### Commands and Tasks

```bash
docker ps --format "{{.Names}} {{.Image}} {{.Ports}}"
```
Lab server မှာ container တွေ ဘယ် version၊ ဘယ် port နဲ့ run နေလဲ တစ်ချက်ကြည့်တယ်။ Expected: blue/green container နှစ်ခု port မတူဘဲ ပေါ်လာတယ်။ Common failure: container မပေါ်ရင် ရပ်နေတာ — `docker ps -a` နဲ့ ရပ်နေတာတွေပါ ကြည့်ပါ။

- `docker ps` — container စာရင်း
- `--format` — နာမည်/version/port ပဲ ပြ

```bash
echo "$(date) deploy v2 blue-green OK" >> ~/deploy-log.txt
```
Deploy မှတ်တမ်းကို file ထဲ ရေးထည့်တယ် — အချိန်၊ version၊ strategy၊ ရလဒ်။ Expected: file ထဲ ကြောင်းတစ်ကြောင်း တိုးလာတယ်။ Common failure: `>` တစ်ခုတည်း သုံးမိရင် မှတ်တမ်း အဟောင်း အကုန် ပျက်သွားမယ် — `>>` (append) သုံးပါ။

- `$(date)` — လက်ရှိ အချိန်
- `>> ~/deploy-log.txt` — file အဆုံးမှာ ထပ်ထည့်

```bash
cat ~/deploy-log.txt
```
Deploy မှတ်တမ်း အကုန် ပြန်ဖတ်တယ် — ပြဿနာ ဖြစ်ရင် နောက်ဆုံး ဘာပြောင်းခဲ့လဲ ဒီက ကြည့်တယ်။ Expected: deploy ကြောင်းတွေ အစဉ်လိုက်။ Common failure: file မရှိရင် မှတ်တမ်း မထားခဲ့တာ — ဒီနေ့က စပြီး ထားပါ။

- `cat` — file အကြောင်းအရာ ပြ

```bash
docker stats --no-stream
```
Container တွေရဲ့ CPU/RAM သုံးစွဲမှုကို တစ်ချက် ကြည့်တယ် — canary/blue-green မှာ အသစ်က resource ပိုစားနေလား နှိုင်းဖို့။ Expected: container တစ်ခုချင်း CPU%/MEM ပေါ်လာတယ်။ Common failure: `--no-stream` မပါရင် live screen ဖြစ်နေမယ် — q ဒါမှမဟုတ် Ctrl+C နဲ့ ထွက်ပါ။

- `docker stats` — resource သုံးစွဲမှု ပြ
- `--no-stream` — တစ်ချက်ပဲ ပြ

---

## Lesson 5 — Guided Lab: Blue-Green on the Lab Server

ဒီ lab မှာ **blue-green deploy** ကို $1 lab VPS ပေါ်မှာ လက်တွေ့ လုပ်မယ် — container နှစ်ခု (blue v1 port 8081၊ green v2 port 8082) + nginx က traffic လွှဲပေးမယ်။ လိုအပ်တာ — lab server မှာ Docker နဲ့ nginx တင်ထားတာ (အရင်အပတ်တွေ)၊ version ပြတဲ့ app image နှစ်ခု။ **RAM သတိ** — lab VPS က RAM နည်းတယ်၊ app အသေးလေး (static page ပြတဲ့ nginx image လိုမျိုး) သုံးပါ။ Production မှာ မလုပ်ရ — lab မှာပဲ။

**Step 1 — Blue ကို စ။** `myapp:v1` container ကို port 8081 နဲ့ စပြီး nginx upstream ကို 8081 ကို ညွှန်းပါ။ `curl localhost/version` က v1 ပြန်တာ အတည်ပြုပါ။ ဒါက လက်ရှိ production အတုပဲ — user တွေ ဒီကို သုံးနေတယ် လို့ သဘောထားပါ။

**Step 2 — Green ကို ဘေးမှာ ဆောက်။** `myapp:v2` ကို port 8082 နဲ့ စပါ။ Blue က ဆက်ပြီး ဝန်ဆောင်နေတုန်း green ကို တိုက်ရိုက် စမ်းပါ — `curl localhost:8082/health` နဲ့ `/version` စစ်ပါ။ Green မကောင်းရင် ဒီနေရာမှာပဲ ရပ်ပြီး ပြင်ပါ — user က blue ကိုပဲ သုံးနေလို့ ဘာမှ မထိခိုက်ဘူး။ **ဒါက blue-green ရဲ့ အလှပဲ — အသစ်ကို user မမြင်ခင် အပြည့် စမ်းလို့ရတယ်။**

**Step 3 — Traffic လွှဲ။** nginx upstream port ကို 8081 ကနေ 8082 ကို ပြောင်း၊ `nginx -t` စစ်၊ `systemctl reload nginx` လုပ်ပါ။ `curl localhost/version` က v2 ပြန်လာရမယ်။ ပြီးရင် **rollback လေ့ကျင့်ပါ** — upstream ကို 8081 ပြန်ပြောင်း၊ reload လုပ်၊ v1 ပြန်လာတာ အတည်ပြုပါ။ ဒီ ပြန်လှည့်တာက စက္ကန့်ပိုင်းပဲ ကြာတာ ကိုယ်တိုင် မြင်ရမယ်။

**Step 4 — သန့်ရှင်းရေးနဲ့ မှတ်တမ်း။** Green ကို အတည်ပြုပြီးရင် blue container ကို ရပ်ပြီး ဖျက်ပါ (တကယ့် production မှာတော့ အချိန်အနည်းငယ် ဆက်ထားရတယ် ဆိုတာ မှတ်ထားပါ)။ Deploy မှတ်တမ်းကို deploy-log.txt ထဲ ရေးပြီး linux-notes repo ထဲ commit လုပ်ပါ — ဘယ် strategy ကို ဘာကြောင့် ရွေးလဲ၊ rollback ဘယ်လောက် ကြာလဲ ကိုယ့်စကားနဲ့ ရေးပါ။

Real life case — Real life case — ဒီ lab က ကိုယ့် VPN subscription page လို service အသေးအတွက် တကယ် သုံးလို့ရတဲ့ ပုံစံပဲ။ Container နှစ်ခုနဲ့ nginx reload ပဲ လိုတယ်၊ server အပို မလိုဘူး၊ user မပြတ်ဘဲ update တင်လို့ရပြီး ပြဿနာရှိရင် စက္ကန့်ပိုင်းအတွင်း ပြန်လှည့်လို့ရတယ်။ ဒါပေမယ့် production မှာ လုပ်မယ်ဆိုရင် lab မှာ အရင် ကျွမ်းအောင် လေ့ကျင့်ပြီးမှ လုပ်ပါ။

### Commands and Tasks

```bash
docker run -d --name blue -p 8081:80 myapp:v1 && curl -s http://localhost:8081/version
```
Blue (v1) ကို စပြီး version စစ်တယ်။ Expected: `v1` ပြန်လာတယ်။ Common failure: image မရှိရင် Week 29 နည်းနဲ့ အရင် build လုပ်ပါ — version စာသား မတူတဲ့ image နှစ်ခု လိုတယ်။

- `docker run -d --name blue` — blue container စ
- `curl -s .../version` — v1 ဟုတ်လား စစ်

```bash
docker run -d --name green -p 8082:80 myapp:v2 && curl -s http://localhost:8082/health
```
Green (v2) ကို ဘေးမှာ စပြီး health စစ်တယ် — blue က ဆက်ပြီး ဝန်ဆောင်နေတုန်း။ Expected: health `ok` ပြန်လာတယ်။ Common failure: RAM မလောက်ရင် container တက်မလာဘူး — `docker logs green` နဲ့ `free -h` စစ်ပါ။

- `--name green -p 8082:80` — green ကို မတူတဲ့ port နဲ့ စ
- `/health` — အဆင်သင့်လား စစ်

```bash
sudo sed -i 's/8081/8082/' /etc/nginx/sites-available/app && sudo nginx -t && sudo systemctl reload nginx
```
nginx upstream ကို blue (8081) ကနေ green (8082) ကို လွှဲတယ် — config ပြောင်း၊ စစ်၊ reload။ Expected: nginx -t အောင်ပြီး `curl localhost/version` က v2 ပြန်တယ်။ Common failure: file လမ်းကြောင်း မတူရင် `ls /etc/nginx/sites-available/` နဲ့ စစ်ပါ။ sed က file ကို တိုက်ရိုက် ပြင်တာမို့ မလုပ်ခင် `cp` နဲ့ backup ယူထားပါ။

- `sed -i 's/8081/8082/'` — port နံပါတ် အစားထိုး
- `nginx -t` — config စစ်
- `systemctl reload nginx` — traffic လွှဲ

```bash
sudo sed -i 's/8082/8081/' /etc/nginx/sites-available/app && sudo nginx -t && sudo systemctl reload nginx && curl -s http://localhost/version
```
Rollback လေ့ကျင့်တာ — traffic ကို blue ကို ပြန်လွှဲပြီး v1 ပြန်လာတာ အတည်ပြုတယ်။ Expected: `v1` ပြန်လာတယ်၊ စက္ကန့်ပိုင်းပဲ ကြာတယ်။ Common failure: blue container ကို ဖျက်ပြီးသားဆိုရင် ပြန်လှည့်လို့ မရဘူး — blue ကို မဖျက်ခင် rollback လေ့ကျင့်ပါ။

- `s/8082/8081/` — port ပြန်လှည့်
- `curl .../version` — v1 ပြန်လာလား စစ်

---

## Exam Cases

> Case: user သန်းချီရှိတဲ့ site မှာ ကြီးမားတဲ့ update တင်ရမယ်။ ဘယ် strategy ရွေးပြီး ဘာကြောင့်လဲ။

User အရေအတွက်နဲ့ ပြောင်းလဲမှု အန္တရာယ် စဉ်းစားပါ။ Canary ဆိုရင် ဘယ်နှရာခိုင်နှုန်းက စ၊ ဘာ metric ကြည့်၊ ဘယ်အချိန် ရပ်မလဲ စဉ်းစားပါ။ Metric မရှိရင် ဘာဖြစ်မလဲ၊ database ပြောင်းလဲမှု ပါရင် ဘယ်လို ကိုင်တွယ်မလဲ စဉ်းစားပါ။

> Case: deploy လုပ်နေတုန်း version အဟောင်းနဲ့ အသစ် နှစ်မျိုး run နေပြီး user တစ်ယောက်က page ဖွင့်တိုင်း version ပြောင်းနေတယ်။ ဘယ် strategy တွေမှာ ဒါဖြစ်နိုင်ပြီး ဘယ်လို ကာကွယ်မလဲ?

Rolling/canary မှာ version ရောနေတာ စဉ်းစားပါ။ Session stickiness ဆိုတာ ဘာလဲ၊ blue-green မှာ ဒီပြဿနာ ရှိလား စဉ်းစားပါ။

> Case: Friday ညနေ ၅ နာရီမှာ ကြီးမားတဲ့ deploy တင်ဖို့ အဖွဲ့က စီစဉ်ထားတယ်။ သဘောတူသင့်လား၊ ဘာတွေ မေးရမလဲ?

ပြဿနာ ဖြစ်ရင် ပြင်မယ့်သူ ရှိလား၊ rollback အဆင်သင့်လား၊ traffic အချိန် ဘယ်လိုလဲ စဉ်းစားပါ။ အရေးပေါ် fix ဆိုရင် အဖြေ ပြောင်းလား စဉ်းစားပါ။

---

## Cheat Sheet
```bash
docker run -d --name blue -p 8081:80 myapp:v1   # Blue (အဟောင်း) စ
docker run -d --name green -p 8082:80 myapp:v2   # Green (အသစ်) ဘေးမှာ စ
curl -s http://localhost:8082/health   # Green health စစ် (traffic မပို့ခင်)
curl -s http://localhost/version   # ဘယ် version traffic ရနေလဲ စစ်
sudo nginx -t   # Config စစ် (reload မလုပ်ခင် အမြဲ)
sudo systemctl reload nginx   # Traffic လွှဲ (connection မပြတ်)
tail -f /var/log/nginx/access.log   # Access log live ကြည့်
grep -c " 500 " /var/log/nginx/access.log   # 500 error ရေတွက်
docker ps --format "{{.Names}} {{.Image}} {{.Ports}}"   # Container version/port ကြည့်
docker stats --no-stream   # CPU/RAM တစ်ချက် ကြည့်
docker stop blue && docker rm blue   # Blue သန့်ရှင်း (သေချာမှ)
echo "$(date) deploy v2 OK" >> ~/deploy-log.txt   # Deploy မှတ်တမ်း ရေး
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[DevOps Philosophy — Operate Software with Software](#/deep/devops-philosophy)** — DevOps ရဲ့ အရင်းခံက software ကို software နဲ့ operate လုပ်တာပါ။ SLO/error budget နဲ့ စဉ်းစားရင် 'လုံးဝ မပျက်စေရ' ဆိုတဲ့ မဖြစ်နိုင်တဲ့ ရည်မှန်းချက်အစား တိုင်းတာလို့ရတဲ့ ယုံကြည်မှု ရလာတယ်။
