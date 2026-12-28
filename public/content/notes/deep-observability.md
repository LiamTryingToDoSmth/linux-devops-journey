# Observability in Depth — Metrics, Logs, Traces

> Deep Theory note · Deepens Weeks 7, 13, 32, 39 and 43 · Teacher: Harry Yan ([harryyan.uk](https://harryyan.uk/))

Server နှေးနေတယ်၊ user တွေက လိုင်းကျတယ်လို့ ပြောတယ်။ ကိုယ်က SSH ဝင်ပြီး `top` ကြည့်တယ် — အဲဒီအချိန်မှာ ပြဿနာက ပျောက်နေပြီ။ ဒါမျိုး ကြုံဖူးရင် observability လိုနေပြီ ဆိုတာ သိပြီ။
**Monitoring** က "သိပြီးသား ပြဿနာတွေ ဖြစ်နေလား" လို့ မေးတာ။ **Observability** က "မသိသေးတဲ့ ပြဿနာကို data ကနေ မေးခွန်းမေးပြီး ရှာနိုင်လား" ဆိုတာ။
ဒီ note က Harry Yan ရဲ့ Prometheus/Loki series က အတွေးအခေါ်တွေကို ကိုယ့်စကားနဲ့ ပြန်ရှင်းထားတာ။ Tool command တွေထက် **ဘာလို့ ဒီလိုဒီဇိုင်းလုပ်ထားလဲ** ဆိုတာကို ဦးစားပေးတယ်။

---

## Four Signals, Four Different Questions

Observability data က လေးမျိုး ရှိတယ်၊ တစ်ခုချင်းစီက မေးခွန်း မတူတာကို ဖြေတယ် —

| Signal | Question It Answers | Example |
|---|---|---|
| **Metrics** | "ဘယ်လောက် ဖြစ်နေလဲ၊ trend က ဘာလဲ" | CPU 80%, request 500/sec, error 2% |
| **Logs** | "အဲဒီအချိန်မှာ အတိအကျ ဘာဖြစ်ခဲ့လဲ" | `ERROR: connection refused to db:5432` |
| **Traces** | "Request တစ်ခုက ဘယ်နေရာမှာ ကြာသွားလဲ" | API 800ms = DB 700ms + cache 50ms + ... |
| **Profiles** | "Code ဘယ် function က CPU စားနေလဲ" | `parseConfig()` က CPU ရဲ့ 40% |

Metric က နံပါတ်မို့ သိမ်းရ ဈေးပေါတယ်၊ trend ကြည့်ရ လွယ်တယ်၊ alert လုပ်ရ ကောင်းတယ်။ ဒါပေမယ့် "ဘာလို့" ဆိုတာကို မဖြေနိုင်ဘူး — error နှုန်း တက်နေတာ သိတယ်၊ ဘာကြောင့်လဲ မသိဘူး။
Log က အသေးစိတ် ပြောပြတယ်၊ ဒါပေမယ့် ပမာဏ ကြီးတယ်၊ ရှာရ ခက်တယ်၊ trend ကြည့်ရ မလွယ်ဘူး။
Trace က request တစ်ခုရဲ့ ခရီးကို ပြတယ် — service အများကြီး ဖြတ်သွားရတဲ့ system မှာ "ဘယ်သူ နှေးနေတာလဲ" ကို ဖြေတယ်။
Profile က code အဆင့်အထိ ဆင်းတယ်။

> လေးမျိုးလုံး လိုတာ မဟုတ်ဘူး။ ကိုယ့်အရွယ်နဲ့ အရင်ဆုံး metrics + logs က လုံလောက်တယ်။ Service များလာမှ traces လိုလာတယ်။

အရေးကြီးတာက ဒါတွေကို software ပြီးမှ ထည့်ရတာ မဟုတ်ဘူး။ **Instrumentation** — code ထဲမှာ တိုင်းတာမှု ထည့်ထားတာက design အဆင့်ကတည်းက ပါရမယ့် အရာ။ ပြဿနာ ဖြစ်မှ log ထည့်ဖို့ စဉ်းစားရင် နောက်ကျပြီ၊ ပြဿနာက ပြီးသွားပြီ။

---

## The Pull Model and Service Discovery

Prometheus ရဲ့ အထူးခြားဆုံး ဆုံးဖြတ်ချက်က **pull model** — target တွေက metric ကို Prometheus ဆီ ပို့တာ မဟုတ်ဘူး၊ Prometheus က target တွေဆီ သွားပြီး ဆွဲယူတာ (scrape)။

ဘာလို့ pull လဲ —
- Target ပျက်နေရင် scrape fail ဖြစ်တယ်၊ Prometheus က ချက်ချင်း သိတယ်။ Push model မှာ target သေသွားရင် တိတ်ဆိတ်နေတယ် — "data မလာတာ" က "အလုပ်မရှိတာ" လား "သေနေတာ" လား ခွဲရခက်တယ်။
- Prometheus က scrape အချိန်ကို ထိန်းချုပ်တယ် — target က metric အများကြီး ပို့ပြီး ဖိအားပေးလို့ မရဘူး။
- Local မှာ test လုပ်ရလွယ်တယ် — ကိုယ့် app ရဲ့ `/metrics` page ကို browser မှာ ဖွင့်ကြည့်ရုံပဲ။

Target စာရင်းကို လက်နဲ့ ရေးထားတာ (static config) က သင်ယူဖို့ပဲ ကောင်းတယ်။ Production မှာ server တွေ လာလိုက် သွားလိုက် ဖြစ်နေတယ် — **service discovery** က Kubernetes/cloud API ကနေ target စာရင်းကို အလိုအလျောက် ယူပေးတယ်။ Server အသစ် ပေါ်လာရင် Prometheus က သူ့ဘာသာ တွေ့ပြီး scrape စတယ်။
**Exporter** ဆိုတာက ကိုယ် မပြင်နိုင်တဲ့ software (database, node OS) အတွက် metric ထုတ်ပေးတဲ့ ကြားခံ program ပဲ။ Node Exporter က CPU/RAM/disk metric တွေ ထုတ်ပေးတယ်။ ကိုယ့် code ဆိုရင် library နဲ့ တိုက်ရိုက် instrumentation ထည့်တာ ပိုကောင်းတယ်။

အခန်းကဏ္ဍ ခွဲထားတာကိုလည်း သတိထားပါ — Prometheus က သိမ်းပြီး query လုပ်တယ်၊ **Alertmanager** က alert ပို့တာ စီမံတယ်၊ **Grafana** က ပုံဆွဲပြတယ်။ တစ်ခုချင်းစီက အလုပ်တစ်ခု ကောင်းကောင်း လုပ်တယ် (Single Responsibility — design note မှာ ပြောခဲ့တာနဲ့ ဆက်စပ်တယ်)။

---

## Metric Types and Percentiles Over Averages

Prometheus metric လေးမျိုး —

| Type | Behaviour | Example |
|---|---|---|
| **Gauge** | တက်လိုက် ကျလိုက် | Memory သုံးနေတာ၊ temperature |
| **Counter** | တက်ပဲ တက်တယ်၊ reset ဖြစ်ရင် 0 က ပြန်စ | Request စုစုပေါင်း၊ error စုစုပေါင်း |
| **Histogram** | တန်ဖိုးတွေကို bucket တွေထဲ ခွဲသိမ်းတယ် | Request ကြာချိန် ဖြန့်ဝေမှု |
| **Summary** | Quantile ကို client ဘက်မှာ တွက်ထားတယ် | ကြာချိန် p95 (ဒါပေမယ့် ပေါင်းလို့မရ) |

Counter ကို တိုက်ရိုက် ကြည့်တာ အဓိပ္ပာယ် မရှိဘူး — "request စုစုပေါင်း ၁ သန်း" ဆိုတာ ဘာပြောတာလဲ။ `rate()` နဲ့ "တစ်စက္ကန့်ကို ဘယ်နှစ်ခု" ပြောင်းမှ အဓိပ္ပာယ် ရှိတယ်။
Histogram က summary ထက် ကောင်းတဲ့ အကြောင်းရင်းက **ပေါင်းလို့ရလို့** — server ၁၀ လုံးရဲ့ bucket တွေကို ပေါင်းပြီး စုစုပေါင်း p95 တွက်လို့ရတယ်။ Summary quantile တွေက ပေါင်းလို့မရဘူး (p95 တွေရဲ့ ပျမ်းမျှက p95 မဟုတ်ဘူး)။

အရေးအကြီးဆုံး သင်ခန်းစာ — **average က လိမ်တယ်၊ percentile ကို ကြည့်ပါ။**
ဥပမာ — request ၁၀၀ မှာ ၉၉ ခုက 10ms ကြာတယ်၊ ၁ ခုက 10,000ms (၁၀ စက္ကန့်) ကြာတယ်။
Average = (99×10 + 10,000) / 100 ≈ 110ms။ "ပျမ်းမျှ 110ms၊ ကောင်းပါတယ်" လို့ ပြောလို့ရတယ် — ဒါပေမယ့် user တစ်ယောက်က ၁၀ စက္ကန့် စောင့်ခဲ့ရတယ်။
**p50** (median) = 10ms — ပုံမှန် user အတွေ့အကြုံ။
**p99** = 10,000ms အနီး — အဆိုးဆုံး user အတွေ့အကြုံ။
User တွေ ညည်းတာက average ကြောင့် မဟုတ်ဘူး၊ p99 ကြောင့်။ ဒါကြောင့် SLO တွေကို percentile နဲ့ သတ်မှတ်တယ် — "request ရဲ့ 99% က 300ms အောက် ဖြစ်ရမယ်" လိုမျိုး။

---

## Cardinality, the Hidden Cost, and PromQL Thinking

Prometheus က time series database (TSDB) ပဲ။ Time series တစ်ခုဆိုတာ metric နာမည် + label အတွဲတစ်ခု။ ဥပမာ `http_requests{method="GET", status="200"}` က series တစ်ခု။
**Cardinality** ဆိုတာ series စုစုပေါင်း အရေအတွက်။ ဒါက ကုန်ကျစရိတ်ရဲ့ အဓိက မောင်းနှင်အားပဲ — series များလေ memory/disk များလေ၊ query နှေးလေ။

အန္တရာယ်က label မှာ တန်ဖိုး အများကြီး ရှိနိုင်တဲ့ အရာ ထည့်မိတာ —
- `user_id` ကို label လုပ်ရင် user ၁၀,၀၀၀ ဆိုရင် series ၁၀,၀၀၀ ဖြစ်သွားတယ်။
- Email, IP address, request ID တွေလည်း အတူတူပဲ — **cardinality explosion** ဖြစ်ပြီး Prometheus ကိုယ်တိုင် ပျက်သွားနိုင်တယ်။

စည်းကမ်း — label တန်ဖိုးက **ကန့်သတ်ထားတဲ့ စာရင်း** ဖြစ်ရမယ် (method: GET/POST/PUT, status: 200/404/500)။ အကန့်အသတ်မရှိတဲ့ တန်ဖိုး (user ID) က log/trace ထဲမှာ ထားရမယ့် အရာ၊ metric label မှာ မဟုတ်ဘူး။

**PromQL** စဉ်းစားပုံ အခြေခံ —
- **Instant vector** — အချိန်တစ်ချက်မှာ series တိုင်းရဲ့ တန်ဖိုး။ "အခု CPU ဘယ်လောက်လဲ။"
- **Range vector** — အချိန်အပိုင်းအခြားတစ်ခုရဲ့ data။ `rate()` လို function တွေက ဒါကို သုံးတယ်။
- `rate(counter[5m])` — ပြီးခဲ့တဲ့ ၅ မိနစ်မှာ တစ်စက္ကန့်နှုန်း။ Counter အတွက် အမြဲ ဒါသုံး။
- `sum by (status) (...)` — status အလိုက် အုပ်စုဖွဲ့ ပေါင်းတာ။
- `topk(5, ...)` — အများဆုံး ၅ ခု။ "CPU အစားဆုံး server တွေ ဘယ်ဟာလဲ။"

PromQL က SQL နဲ့ မတူဘူး — table ကို query လုပ်တာ မဟုတ်ဘူး၊ time series တွေကို သင်္ချာလုပ်တာ။ ဒီအတွေးပြောင်းရင် လွယ်သွားတယ်။

---

## Alerting Philosophy: Symptoms, PENDING to FIRING

Alert အများကြီး ရှိတာ ကောင်းတာ မဟုတ်ဘူး။ Alert များလွန်းရင် လူတွေက လျစ်လျူရှုလာတယ် (**alert fatigue**) — တကယ့် ပြဿနာ လာတဲ့အခါ ဘယ်သူမှ မကြည့်တော့ဘူး။

အခြေခံ principle — **cause ကို မဟုတ်ဘဲ symptom ကို alert လုပ်ပါ။**
- Cause alert — "CPU 90% ကျော်နေတယ်"။ ဒါပေမယ့် CPU မြင့်တာ ပုံမှန် ဖြစ်နိုင်တယ် (batch job run နေတာ)။ User ထိခိုက်လား မသိဘူး။
- Symptom alert — "error နှုန်း 5% ကျော်နေတယ်"၊ "p99 latency 1s ကျော်နေတယ်"။ ဒါက user တကယ် ထိခိုက်နေပြီ ဆိုတဲ့ အဓိပ္ပာယ်။

Cause တွေက dashboard မှာ ကြည့်ဖို့၊ symptom တွေက လူကို နှိုးဖို့။ ည ၃ နာရီ နှိုးခံရရင် အဲဒါက user ထိခိုက်နေလို့ပဲ ဖြစ်သင့်တယ်။

Alert lifecycle က အဆင့်သုံးဆင့် —
1. **INACTIVE** — ပုံမှန်၊ စည်းကမ်း မကျော်သေးဘူး။
2. **PENDING** — စည်းကမ်း ကျော်နေပြီ၊ ဒါပေမယ့် `for:` ကြာချိန် မပြည့်သေးဘူး။ ခဏတာ spike လား စောင့်ကြည့်နေတာ။
3. **FIRING** — ကြာချိန် ပြည့်သွားပြီ၊ Alertmanager ဆီ ပို့ပြီး လူကို အသိပေးတယ်။

`for: 5m` လို ထားတာက အရေးကြီးတယ် — ၁၀ စက္ကန့် spike တိုင်းကို alert လုပ်ရင် alert fatigue ပဲ ရမယ်။ ၅ မိနစ် ဆက်တိုက် ကျော်နေမှသာ တကယ့် ပြဿနာ။
Alertmanager က routing (ဘယ်သူ့ဆီ ပို့မလဲ — Slack, email), grouping (alert ၅၀ ကို သတင်းတစ်စောင်တည်း လုပ်တာ), silencing (maintenance အချိန်မှာ ပိတ်ထားတာ) တွေ လုပ်ပေးတယ်။ Alertmanager ကိုယ်တိုင်လည်း ပျက်နိုင်တာမို့ production မှာ cluster လုပ်ထားရတယ် — monitoring system ကိုယ်တိုင် monitor လုပ်ရတဲ့ သဘော။

Kubernetes ပေါ်မှာဆိုရင် **kube-prometheus-stack** (Helm + Operator) က ဒါတွေအကုန် တပ်ဆင်ပေးတယ်။ Operator က CRD တွေနဲ့ အလုပ်လုပ်တယ် — `ServiceMonitor` က "ဒီ service ကို scrape လုပ်ပါ" လို့ ကြေညာတာ (declarative thinking ပြန်လာပြီ)။ `kube-state-metrics` က Kubernetes object တွေရဲ့ အခြေအနေကို metric အဖြစ် ထုတ်ပေးတယ်။

---

## Loki: Index Labels, Not Every Word

Log system အဟောင်းတွေ (Elasticsearch လိုမျိုး) က log စာသားတိုင်းကို full-text index လုပ်တယ်။ ရှာရမြန်တယ်၊ ဒါပေမယ့် index က ကြီးတယ်၊ ဈေးကြီးတယ်၊ ထိန်းရခက်တယ်။
**Loki** ရဲ့ အတွေးက ပြောင်းပြန် — **metadata (label) ကိုပဲ index လုပ်တယ်၊ log စာသားကိုတော့ ဖိသိမ်းပြီး query အချိန်မှ ရှာတယ်။**
Prometheus label တွေနဲ့ အတူတူပဲ — `{app="nginx", level="error"}` လို့ စစ်ထုတ်ပြီး အဲဒီ stream ထဲမှာမှ စာသားရှာတာ။

အတွင်း component တွေ —
- **Distributor** — log လက်ခံပြီး ခွဲပို့တယ်။
- **Ingester** — memory ထဲ စုပြီး chunk အဖြစ် သိမ်းတယ်။
- **Compactor** — chunk တွေကို ဖိပြီး ရှင်းလင်းတယ်။
- **Querier** — query ဖြေတယ်။

ဘာလို့ ဒီဒီဇိုင်းလဲ — log ရဲ့ 99% က ဘယ်တော့မှ ပြန်မဖတ်ရဘူး။ အဲဒါတွေကို index လုပ်ဖို့ ပိုက်ဆံကုန်ခံတာ မတန်ဘူး။ Label နဲ့ စစ်ထုတ်လိုက်ရင် ရှာရမယ့် ပမာဏက သေးသွားပြီး full-text index မလိုတော့ဘူး။
ဒါပေမယ့် trade-off ရှိတယ် — label မပါဘဲ စာသားသက်သက် ရှာရင် နှေးတယ်။ ဒါကြောင့် label ဒီဇိုင်းက အရေးကြီးတယ် (cardinality သင်ခန်းစာ ပြန်လာပြီ — label တန်ဖိုး အများကြီး မထည့်နဲ့)။
**LGTM stack** (Loki + Grafana + Tempo + Mimir) က ဒီအတွေးကို signal အကုန်လုံးအထိ ချဲ့ထားတာ — ဈေးပေါတဲ့ storage ပေါ်မှာ သိမ်း၊ label နဲ့ စစ်ထုတ်၊ လိုမှ ရှာ။

---

## How the Teacher Thinks

Harry Yan ရဲ့ observability အတွေးပုံစံ —

1. **Monitoring က design-time အလုပ်။** Software ပြီးမှ ထည့်ရတာ မဟုတ်ဘူး၊ security လိုပဲ အစကတည်းက ပါရမယ်။
2. **ကုန်ကျစရိတ်ကို နံပါတ်နဲ့ ပြောတယ်။** Observability က အလကား မဟုတ်ဘူး — cardinality, retention, log volume တိုင်းမှာ ဈေးရှိတယ်။ ဒီဇိုင်းဆုံးဖြတ်ချက်တိုင်းက ငွေနဲ့ ဆက်စပ်နေတယ်။
3. **အလွှာဆင်းကြည့်တယ်။** PromQL သင်ရင် TSDB အတွင်းပိုင်းကိုပါ ရှင်းတယ်၊ Loki သင်ရင် component တစ်ခုချင်းစီ ဘာလုပ်လဲ ရှင်းတယ်။ Tool သုံးတတ်ရုံနဲ့ မရပ်ဘူး။
4. **Theory → lab → query → alert → Kubernetes** ဆိုတဲ့ အစဉ်နဲ့ သင်တယ်။ အရင် ဘာလို့လဲ၊ ပြီးမှ ဘယ်လိုလဲ။
5. **အရွယ်နဲ့ ကိုက်တာ ရွေးတယ်။** Datadog က မကောင်းလို့ မဟုတ်ဘူး၊ သူ့အဖွဲ့အရွယ်နဲ့ ဈေးမကိုက်လို့ Loki ရွေးတာ။ Tool ရွေးချယ်မှုက context ပေါ် မူတည်တယ်။

---

## Real-Life Case

Harry ရဲ့ ပထမဆုံး UK company မှာ Datadog သုံးနေတယ် — တစ်လ **£၃,၀၀၀** လောက် ကုန်တယ် (article 44 ကနေ ကိုယ့်စကားနဲ့ ပြန်ရေးထားတာ)။
Datadog က ကောင်းတဲ့ product ပဲ။ ပြဿနာက ဈေးနှုန်းပုံစံ — host အရေအတွက်၊ log volume၊ custom metric အရေအတွက်နဲ့ ကုန်ကျစရိတ်က တက်လာတယ်။ System ကြီးလာတာနဲ့ observability bill က လိုက်ကြီးလာတယ်၊ တစ်ခါတလေ server bill ထက်တောင် ကြီးသွားတတ်တယ်။

ဖြေရှင်းပုံက self-hosted **Loki** ပြောင်းတာ — log တွေကို ဈေးပေါတဲ့ object storage ပေါ် သိမ်းတယ်၊ label ပဲ index လုပ်တယ်။ ကုန်ကျစရိတ်က အများကြီး ကျသွားတယ်၊ ဒါပေမယ့် ကိုယ်တိုင် ထိန်းသိမ်းရတဲ့ အလုပ် (toil) တိုးလာတယ်။
သင်ခန်းစာ သုံးခု —
1. **Observability economics က တကယ့် engineering ဆုံးဖြတ်ချက်ပဲ။** "အကောင်းဆုံး tool" မရှိဘူး၊ "ကိုယ့်အရွယ်/ဘတ်ဂျက်နဲ့ ကိုက်တဲ့ tool" ပဲ ရှိတယ်။
2. **Cardinality နဲ့ log volume က bill ကို မောင်းနှင်တာ။** ဒါကြောင့် label ဒီဇိုင်းက ပိုက်ဆံနဲ့ တိုက်ရိုက် ဆက်စပ်နေတယ်။
3. **Build vs buy က trade-off ပဲ။** Datadog ဝယ်ရင် အချိန်သက်သာတယ်၊ ပိုက်ဆံကုန်တယ်။ Loki ကိုယ်တိုင်ဆောက်ရင် ပိုက်ဆံသက်သာတယ်၊ အချိန်ကုန်တယ်။ နှစ်ခုလုံး မှန်နိုင်တယ်၊ context ပေါ် မူတည်တယ်။

ကိုယ့် VPN service အရွယ်နဲ့ဆိုရင် Prometheus + Grafana + Loki ကို lab/server သေးသေးမှာ run တာက လုံလောက်ပြီး အလကားနီးပါးပဲ။ Datadog လို ဈေးကြီးတာ မလိုသေးဘူး — ဒါပေမယ့် ဘာလို့ မလိုသေးဘူးလဲ ဆိုတာ သိထားတာက အရေးကြီးတာ။

---

## Try This in Your Lab

Lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ — production ကို မထိပါနဲ့။ Lab RAM နည်းတာမို့ Prometheus ကို retention တိုတိုထားပါ။

1. **Percentile by Hand** — latency နံပါတ် ၁၀၀ ခုကို စာရွက်ပေါ်/ spreadsheet မှာ ရေးပါ (၉၉ ခုက 10ms, ၁ ခုက 10,000ms)။ Average, p50, p99 တွက်ပါ။ "Average ကောင်းတယ်" လို့ ပြောရင် ဘယ်သူ့ကို လိမ်နေတာလဲ ကိုယ့်စကားနဲ့ မှတ်ပါ။
2. **Scrape Yourself** — lab မှာ Prometheus + Node Exporter တပ်ပြီး `up` metric နဲ့ CPU rate query ကို ရေးကြည့်ပါ။ Node Exporter ကို ရပ်လိုက်ပြီး alert က INACTIVE → PENDING → FIRING ပြောင်းတာ စောင့်ကြည့်ပါ (`for:` ကို 1m ထားပါ)။
3. **Cardinality Trap** — lab မှာ ကိုယ့် metric တစ်ခုကို `user_id` label ထည့်ပြီး series အရေအတွက် ဘယ်လောက် တက်သွားလဲ ကြည့်ပါ (Prometheus UI မှာ series count စစ်လို့ရတယ်)။ ပြီးရင် ပြန်ဖြုတ်ပါ — ဒီအမှားကို production မှာ မလုပ်မိအောင် လက်တွေ့ မြင်ဖူးထားပါ။

---

## Sources

ဒီ note က Harry Yan ရဲ့ Prometheus/Loki series က အတွေးအခေါ်တွေကို ကိုယ့်စကားနဲ့ ပြန်ရှင်းထားတာပါ။ မူရင်းကို အစဉ်လိုက် ဖတ်ပါ —

- Article 41 — Prometheus and monitoring basics — [harryyan.uk/article41.html](https://harryyan.uk/article41.html)
- Article 45 — Prometheus hands-on basics — [harryyan.uk/article45.html](https://harryyan.uk/article45.html)
- Article 46 — Four metric data types — [harryyan.uk/article46.html](https://harryyan.uk/article46.html)
- Article 47 — Writing PromQL — [harryyan.uk/article47.html](https://harryyan.uk/article47.html)
- Article 48 — Alerting with Alertmanager — [harryyan.uk/article48.html](https://harryyan.uk/article48.html)
- Article 49 — Prometheus on Kubernetes — [harryyan.uk/article49.html](https://harryyan.uk/article49.html)
- Article 44 — Loki theory and lab — [harryyan.uk/article44.html](https://harryyan.uk/article44.html)
- Article 29 — LGTM stack — [harryyan.uk/article29.html](https://harryyan.uk/article29.html)
- Teacher blog home — [harryyan.uk](https://harryyan.uk/)
