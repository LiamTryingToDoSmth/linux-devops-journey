# Module 12 — Prometheus and Monitoring in Depth

> Harry Yan Track · Module 12 of 18 · Sources: Harry Yan blog articles [41](https://harryyan.uk/article41.html), [45](https://harryyan.uk/article45.html), [46](https://harryyan.uk/article46.html), [47](https://harryyan.uk/article47.html), [48](https://harryyan.uk/article48.html) · Extension material marked where the blog doesn't cover.

## Why This Module Exists
Monitoring ဆိုတာ application security လိုပဲ — software ရေးစရာရှိတာ အကုန်ရေးပြီး functional ဖြစ်ပြီဆိုမှ နောက်ကနေ လိုက်ထည့်ဖို့ စဉ်းစားဖြစ်ကြတဲ့ ခေါင်းစဉ်လို့ Harry က article 41 မှာ ဖွင့်တယ်။ အဲလို မလုပ်သင့်ဘူး။ System တစ်ခု production မှာ run နေပြီဆိုတာနဲ့ "အခု ဘာဖြစ်နေလဲ" ဆိုတဲ့ မေးခွန်းကို ဖြေနိုင်ဖို့ လိုတယ်။ မဖြေနိုင်ရင် user က လာပြောမှ သိရမယ် — အဲဒါက အဆိုးဆုံး monitoring system ပဲ၊ user ကို sensor အဖြစ် သုံးနေတာ။

မင်းရဲ့ VPN ကို ကြည့်ပါ။ User တစ်ယောက်က "လိုင်းကျတယ်" လာပြောရင် မင်း ဘာတွေ စစ်လို့ရလဲ။ Server CPU ပြည့်နေလား၊ memory ကုန်နေလား၊ disk ပြည့်နေလား၊ xray process ကျနေလား၊ bandwidth saturate ဖြစ်နေလား။ အခု ဒါတွေကို SSH ဝင်ပြီး အဲဒီအချိန်ကျမှ ကြည့်ရတယ် — ပြဿနာ ဖြစ်တုန်းက အခြေအနေကို ပြန်ကြည့်လို့ မရဘူး။ Prometheus က ဒီအခြေအနေတွေကို အချိန်နဲ့တကွ မှတ်ထားပေးပြီး threshold ကျော်ရင် မင်းကို အရင် အသိပေးတဲ့ စနစ်ပါ။ Module 11 ရဲ့ canary rollout ကလည်း metric မရှိရင် အလုပ်မဖြစ်ဘူး — SLO ကြည့်ပြီး တိုးရမှာကိုး။ ဒီ module က အဲဒီ metric တွေ ဘယ်က လာလဲ၊ ဘယ်လို သိမ်းလဲ၊ ဘယ်လို query လုပ်လဲ၊ ဘယ်လို alert ဆင်လဲ ဆိုတာပါ။

## How Harry Sees It
**Monitoring က design-time ဆုံးဖြတ်ချက်ပါ၊ bolt-on မဟုတ်ဘူး။** Security လိုပဲ၊ software ပြီးမှ ထည့်မယ်ဆိုရင် အရေးကြီးတဲ့ signal တွေ လွတ်သွားမယ်။ Application ရေးကတည်းက "ဒီ service ကျန်းမာလား ဆိုတာ ဘယ် metric နဲ့ သိမလဲ" ဆိုတာ စဉ်းစားထားရမယ်။

**Signal လေးမျိုးကို မရောပါနဲ့။** Harry က monitoring medium လေးခု ခွဲပြတယ် — profiling, logging, tracing, metric။ တစ်ခုချင်းစီက မေးခွန်းမတူတာကို ဖြေတယ်။ Log နဲ့ metric ကို ရောပြီး log ကနေ graph ဆွဲဖို့ ကြိုးစားတာမျိုး၊ metric နဲ့ transaction တစ်ခုချင်းစီ လိုက်ရှာတာမျိုးက မှားတဲ့ tool ကို မှားတဲ့ အလုပ်မှာ သုံးတာပဲ။

**Percentile နဲ့ ပြောပါ၊ average နဲ့ မပြောပါနဲ့။** "ပျမ်းမျှ response time 230ms" ဆိုတာ ဘယ် user မှ တကယ် မကြုံခဲ့ရတဲ့ ကိန်းဂဏန်း ဖြစ်နိုင်တယ်။ User တွေ တကယ် ကြုံရတာက distribution ပဲ။

**Cardinality ကို ကြောက်ပါ။** Label တစ်ခုထည့်တိုင်း time series အရေအတွက် မြှောက်သွားတယ်။ Metric design မှာ ဒါက အကြီးဆုံး ကုန်ကျစရိတ် ဆုံးဖြတ်ချက်ပဲ။

**Alert က on-call engineer ကို ကူညီဖို့၊ နှိပ်စက်ဖို့ မဟုတ်ဘူး။** Alert များလွန်းရင် လူတွေက လျစ်လျူရှုလာမယ်၊ အဲဒီအခါ တကယ် အရေးကြီးတဲ့ alert ကိုပါ လွတ်သွားမယ်။

## Theory in Depth
### The Four Signals: Profile, Log, Trace, Metric
Article 41 ရဲ့ ခွဲခြားမှုကို request တစ်ခု fail သွားတဲ့ ဥပမာနဲ့ ကြည့်ပါ။

- **Profiling** — program နဲ့ machine ထဲ အသေးစိတ် ဘာဖြစ်နေလဲ ကြည့်တာ။ CPU consumption, memory, request throttled rate, component re-render။ Android Studio မှာ profiling tool တွေ ပါပြီးသားမို့ မင်း ရင်းနှီးပြီးသား ဖြစ်မယ်။ Monitoring ရဲ့ အစဟာ profiling ပဲ — ping script တွေ၊ traffic profiling script တွေက primitive ပုံစံတွေ။
- **Logging** — event-based မှတ်တမ်း။ Error တစ်ကြိမ်တက်ရင် log တစ်ခု၊ နှစ်ကြိမ်တက်ရင် နှစ်ခု။ Request ရဲ့ method, path, remote origin စတဲ့ အသေးစိတ်ကို မှတ်တယ်။ Storage ကို ဂရုစိုက်ရတယ် — log rotation, ingestion pipeline လိုတယ်။ ပိုက်ဆံနဲ့ ပတ်သက်တဲ့ app မှာ transaction failed log တွေက အရမ်း အရေးကြီးတယ်။
- **Tracing** — business action တစ်ခုကို program ထဲ ခြေရာခံတာ။ Checkout request က identity gateway ကနေ orchestrator ဆီ ဘယ်အချိန်ရောက်တယ်၊ orchestrator က users, warehouse, payment, shipping, notification service တွေကို ချိတ်တာ ဘယ်လောက်ကြာတယ်၊ ရလဒ်က success လား fail လား။ Request ရဲ့ ရှေ့နောက် context ကို နားလည်စေတယ်။
- **Metric** — စုစုပေါင်း ကိန်းဂဏန်းတွေ။ Request စုစုပေါင်း ဘယ်နှခု၊ 200 ဘယ်နှခု၊ 404 ဘယ်နှခု၊ 500 ဘယ်နှခု။ Database connection idle ဘယ်နှခု၊ pool ပြည့်လို့ စောင့်ခဲ့ရတဲ့ အချိန် ပျမ်းမျှ ဘယ်လောက်။

Prometheus က metric monitoring tool သက်သက်ပဲ။ Log ထုတ်တာက သူ့တာဝန် မဟုတ်ဘူး (အဲဒါ Loki လို tool ရဲ့ အလုပ်)။ ဒီ နယ်နိမိတ်ကို သိထားမှ tool ရွေးတာ မှန်မယ်။

### The Pull Model and Service Discovery
Prometheus ရဲ့ design က **pull-based** ပါ။ Application တွေက metric ကို Prometheus ဆီ ပို့တာ မဟုတ်ဘူး၊ Prometheus က application တွေဆီ သွားယူ (scrape) တာ။ ဒါကြောင့် ဘယ် machine/program တွေဆီက data ယူရမလဲ သိဖို့ registration လိုတယ် — အဲဒီအတွက် service discovery ပါတယ်။ Kubernetes API server, Consul စတဲ့ backend တွေကို consult လုပ်ပြီး target list ကို dynamic ထုတ်တယ်။ VM/pod/container တွေ ပေါ်လိုက်ပျောက်လိုက် ဖြစ်နေတဲ့ ephemeral environment မှာ target တွေကို hardcode လုပ်လို့ မရဘူး။

Pull model ရဲ့ အားသာချက်တွေ — target တစ်ခု scrape မရရင် `up == 0` ဆိုပြီး ချက်ချင်း သိရတယ် (push model မှာ data မလာတာက service ကျတာလား၊ network ပြတ်တာလား၊ ပို့စရာ မရှိတာလား ခွဲရခက်တယ်)။ Scrape frequency ကို Prometheus ဘက်က ထိန်းချုပ်လို့ရတယ် — application တစ်ခုက metric အများကြီး ပို့ပြီး system ကို ဖိအားပေးလို့ မရဘူး။ Local development မှာ ကိုယ့် machine ပေါ်က Prometheus ကနေ production target ကို scrape လုပ်ပြီး debug လုပ်လို့လည်း ရတယ်။

Application ဘက်ကလည်း ပြင်ဆင်ထားရတယ်။ ကိုယ့် code ဆိုရင် client library သုံးပြီး metric တွေ expose လုပ်တာ — **instrumentation** လို့ ခေါ်တယ်။ Third-party app (database, proxy, Linux OS) ဆိုရင် **exporter** ဆိုတဲ့ adapter သုံးတယ် — node_exporter က Linux OS stats ကို ဖတ်ပြီး Prometheus format နဲ့ ပြန်ထုတ်ပေးတဲ့ proxy software ပဲ။

Scrape interval က trade-off ပါ။ 15 စက္ကန့်တစ်ခါ scrape လုပ်ရင် data point တွေက 15 စက္ကန့် ခြားမယ်။ ပိုစိပ်ရင် resolution ကောင်းတယ် ဒါပေမယ့် storage နဲ့ network ပိုကုန်တယ်။ တွက်ကြည့်ပါ — target 100 ခု၊ target တစ်ခုမှာ series 1000၊ 15 စက္ကန့်တစ်ခါ ဆိုရင် တစ်စက္ကန့်ကို sample 100 × 1000 ÷ 15 ≈ 6,700 sample ဝင်နေမယ်။ ဒီ ကိန်းဂဏန်းက Prometheus server ရဲ့ အရွယ်အစားကို ဆုံးဖြတ်တယ်။

### The Four Data Types
Article 46 ရဲ့ data type လေးမျိုး။

**Gauge** — လက်ရှိ absolute တန်ဖိုး။ တက်လည်းရတယ် ကျလည်းရတယ်။ Machine temperature, queue ထဲ ကျန်တဲ့ task အရေအတွက်, memory usage။

```text
# HELP demo_num_cpus The number of CPUs.
# TYPE demo_num_cpus gauge
demo_num_cpus 4
```

**Counter** — ရေတွက်တာ၊ တက်ပဲ တက်ရမယ်၊ ကျလို့ မရဘူး။ ဆိုင်ဖွင့်ကတည်းက customer စုစုပေါင်း၊ HTTP request စုစုပေါင်း။ Process restart လုပ်ရင် 0 က ပြန်စတယ် — PromQL ရဲ့ `rate()` က ဒီ reset ကို နားလည်ပြီး မှန်အောင် တွက်ပေးတယ်။ Counter ကို တိုက်ရိုက် graph ဆွဲရင် အမြဲ တက်နေတဲ့ မျဉ်းပဲ မြင်ရမယ်၊ အဓိပ္ပါယ် မရှိဘူး — `rate()` နဲ့ တစ်စက္ကန့်နှုန်း ပြောင်းမှ အဓိပ္ပါယ် ရှိတယ်။

**Histogram** — တန်ဖိုးတွေကို bucket (range) တွေထဲ ခွဲထည့်ပြီး distribution ကြည့်တာ။ ဒေါ်လာ 20 အောက် သုံးတာ ဘယ်နှယောက်၊ 40 အောက် ဘယ်နှယောက် ဆိုတာမျိုး။ Bucket များရင် storage ပိုကုန်တယ်၊ နည်းရင် insight မကောင်းဘူး။ Histogram က `_bucket`, `_sum`, `_count` ဆိုပြီး series အများကြီး ထုတ်တယ် — bucket 10 ခု ဆိုရင် label combination တစ်ခုကို series 12 ခု ဖြစ်သွားတယ်။ ဒါ cardinality ကုန်ကျစရိတ်ပဲ။

**Summary** — quantile တွေကို client ဘက်မှာ ကြိုတွက်ထားတာ။ 99% က ဘယ်လောက်၊ 75% က ဘယ်လောက် ဆိုတာမျိုး။ Storage သက်သာတယ် ဒါပေမယ့် service အများကြီးကို aggregate လုပ်လို့ မရဘူး — quantile တွေကို ပျမ်းမျှလို့ မရလို့ပဲ။ ဒါကြောင့် modern practice မှာ histogram ကို ပိုသုံးတယ်။

### Percentiles Over Averages
Harry ရဲ့ ဥပမာ — request 5 ခုက 280ms, 120ms, 500ms, 100ms, 150ms ကြာတယ်။ Mean က 230ms။ ဒါပေမယ့် 230ms က ဘယ် user မှ ကြုံခဲ့ရတာ မဟုတ်ဘူး၊ user ဘယ်နှယောက်က အဲဒီ ပျမ်းမျှကို ခံစားခဲ့ရလဲ ဆိုတာလည်း မသိနိုင်ဘူး။ Sort လုပ်ပြီး အလယ်ကိန်း median ကို ရှာရင် 150ms — "request တွေရဲ့ 50% က 150ms နဲ့အောက် ကြာတယ်" လို့ ပြောနိုင်တယ်။ အဲဒီကနေ p90, p99, p99.9 (tail latency) တွက်ရင် ကံဆိုးဆုံး user တွေ ဘယ်လောက် ကြာခဲ့လဲ သိနိုင်တယ်။

ဘာကြောင့် tail က အရေးကြီးလဲ တွက်ကြည့်ပါ။ Page တစ်ခုက backend service 10 ခုကို ခေါ်ရတယ်ဆိုပါစို့။ Service တစ်ခုချင်းစီရဲ့ p99 က 500ms ဆိုရင် page load တစ်ခုမှာ အနည်းဆုံး service တစ်ခု p99 ထိတဲ့ ဖြစ်နိုင်ခြေက 1 − 0.99^10 ≈ 9.6% ရှိတယ်။ ဆိုလိုတာက user 10 ယောက်မှာ 1 ယောက်လောက်က နှေးတာကို ကြုံရမယ် — service တစ်ခုချင်းစီက "99% ကောင်းတယ်" လို့ ပြောနေပေမယ့်ပေါ့။

နောက်တစ်ချက် — service အများကြီးကို aggregate လုပ်တဲ့အခါ ပျမ်းမျှတွေကို ပျမ်းမျှ ပြန်ချတာ အဓိပ္ပါယ် မရှိဘူး။ Service တစ်ခုချင်းစီက histogram bucket တွေကို စုပေါင်းပြီးမှ quantile တွက်ရမယ်။ ဒါ histogram က summary ကို နိုင်တဲ့ အကြောင်းရင်းပဲ။

### PromQL and the TSDB
Article 47 — Prometheus က monolithic binary တစ်ခုတည်းပဲ။ Scraping, TSDB (time series database), PromQL evaluation, Web UI အကုန် တစ်ပါတည်း ပါတယ်။ Loki လို microservice အပိုင်းလိုက် install လို့ မရဘူး။ Go နဲ့ ရေးထားလို့ native binary တစ်ခု download ဆွဲပြီး တန်းသုံးလို့ရတယ် — Java app တွေလို JRE/JDK အရင် install လုပ်စရာ မလိုဘူး။

TSDB က LSM-inspired database ပါ — Cassandra/HBase/DynamoDB ကို တုထားတဲ့ ပုံစံ။ ကွာခြားချက်က arbitrary write မရှိဘူး၊ data က အချိန်အစီအစဉ်အတိုင်း ဝင်လာတာမို့ head block ကို chronological order နဲ့ ဆောက်လို့ရတယ်။ Head block ကို disk ပေါ် flush တာက size ပေါ် မမူတည်ဘဲ duration ပေါ် မူတည်တယ်။

Time series တစ်ခုဆိုတာ metric name + label set တစ်ခုပါ။ Name တူပေမယ့် label မတူရင် series မတူဘူး။ Label value မတူရင် cardinality ကွဲပြီး series ထပ်ပွားတယ်။ Harry ရဲ့ သတိပေးချက် — `http_requests_total{user="alice"}` လို user label ထည့်ရင် user 100 ရှိရင် series 100၊ user n ရှိရင် series n ဖြစ်လာမယ်။ Series တစ်ခု တိုးတိုင်း scrape လုပ်ဖို့၊ relabeling compute လုပ်ဖို့၊ index လုပ်ဖို့၊ memory ထဲ ရေးဖို့၊ disk သိမ်းဖို့ အလုပ်တွေ အကုန် တိုးလာတယ်။ **Label အဖြစ် သုံးလို့ရတာက တန်ဖိုး အရေအတွက် ကန့်သတ်ထားတဲ့ အရာတွေ** — method (GET/POST), status code, endpoint ပုံစံ။ User ID, email, IP address, request ID တွေက label မဟုတ်ဘူး၊ အဲဒါတွေက log ရဲ့ အလုပ်။

PromQL အခြေခံ —

```promql
http_requests_total{status=~"2.."}        # selector with regex
rate(http_requests_total[5m])             # per-second rate over 5m
sum by (deployment) (rate(http_requests_total[5m]))
topk(5, rate(errors_total[5m]))
```

Instant vector ဆိုတာ series တစ်ခုချင်းစီမှာ တန်ဖိုးတစ်ခု — လက်ရှိ timestamp ကို anchor ထားပြီး အနီးဆုံး value ကို ယူတာ။ Range vector (`[5m]`) က အဲဒီ ကာလအတွင်း data point အကုန်။ Counter အတွက် `rate`/`increase`၊ gauge အတွက် `delta`/`deriv` သုံးရတယ်။ `sum by (...)` က label aggregation — pod တစ်ခုချင်းစီ မဟုတ်ဘဲ deployment အလိုက် စုစုပေါင်း ကြည့်တာ။ `@` နဲ့ `offset` modifier တွေက time-shifting အတွက် — "မနေ့က ဒီအချိန်နဲ့ ယှဉ်ကြည့်" ဆိုတာမျိုး။

### Alertmanager and the Alert Lifecycle
Article 48 — alert တစ်ခု ဆင်ဖို့ အပိုင်းသုံးခု လိုတယ်။ (၁) Metric က threshold ကျော်တာ သိရမယ် — Prometheus က PromQL ကို ဆက်တိုက် evaluate လုပ်ပေးတယ်။ (၂) Threshold ကျော်ရင် alert အဖြစ် သတ်မှတ်ပြီး notify လုပ်မယ့် system — Alertmanager။ (၃) Notification လက်ခံမယ့် system — Pager, Slack, email စသဖြင့် ကိုယ့်အဖွဲ့ သုံးတာ။

Alert ရဲ့ lifecycle က INACTIVE → PENDING → FIRING ပါ။ `for: 30s` ဆိုတာ condition က 30 စက္ကန့် ဆက်တိုက် မှန်နေမှ FIRING ဖြစ်မယ်လို့ ဆိုတယ် — ခဏတာ glitch တွေအတွက် alert မထွက်အောင် ကာကွယ်တာ။ ဒီ `for` duration က trade-off ပဲ — တိုရင် မြန်မြန် သိရတယ် ဒါပေမယ့် false alarm များတယ်၊ ရှည်ရင် noise နည်းတယ် ဒါပေမယ့် တကယ် ပျက်နေတာကို နောက်ကျမှ သိရတယ်။

Alertmanager က routing, grouping, inhibition, silencing လုပ်ပေးတယ်။ Grouping ဆိုတာ alert အများကြီးကို notification တစ်ခုတည်း စုပို့တာ — server တစ်လုံး ကျရင် alert 50 ခု တစ်ပြိုင်နက် ထွက်လာတာကို message 50 ခု မပို့ဘဲ တစ်ခု ပို့တာ။ `group_wait`, `group_interval`, `repeat_interval` တွေက ဒါကို ထိန်းတယ်။

Resiliency မေးခွန်းတွေ — Alertmanager ရပ်သွားရင် alert တွေ ပျောက်သွားမလား။ မပျောက်ဘူး။ ပို့ပြီးသား/muted alert တွေကို disk ပေါ် ရေးတယ်၊ HA အတွက် peer state သိမ်းတယ်၊ in-memory queue နဲ့ retry logic မှာ backoff သုံးတယ်။ အရေးအကြီးဆုံးက — Prometheus ရဲ့ alert evaluation က interval အတိုင်း ဆက်တိုက် ဖြစ်နေပြီး resolve မဖြစ်မချင်း alert ကို Alertmanager ဆီ ဆက်ပို့နေတယ်။ Alertmanager ပြန်တက်လာရင် alert ကို ထပ်ရမယ်။ System ကိုယ်တိုင်က self-healing ဖြစ်အောင် ဒီဇိုင်းလုပ်ထားတာ — ဒါ declarative/reconciliation အတွေးရဲ့ နောက်ထပ် ဥပမာပဲ။

### Recording Rules, Federation, and Burn-Rate Alerts (Extension — beyond Harry's blog)
**Recording rules** — ခဏခဏ သုံးတဲ့ ရှုပ်ထွေးတဲ့ query ကို ကြိုတွက်ပြီး series အသစ်အဖြစ် သိမ်းထားတာ။ Dashboard က query ကို ဖွင့်တိုင်း 30 ရက်စာ data ကို ပြန်တွက်နေမယ့်အစား recording rule က 1 မိနစ်တစ်ခါ တွက်ပြီး သိမ်းထားတယ်။ Dashboard မြန်လာတယ်၊ alert query ရိုးရှင်းလာတယ်။

**Federation and remote-write** — Prometheus တစ်လုံးက series သန်းချီ ကိုင်နိုင်ပေမယ့် အကန့်အသတ် ရှိတယ်။ Federation က Prometheus အချင်းချင်း series အချို့ကို ဆွဲယူတာ။ Remote-write က data ကို long-term storage (Thanos, Mimir, VictoriaMetrics) ဆီ ပို့တာ — retention ကို လနဲ့ချီ ထားလို့ရတယ်၊ HA အတွက် Prometheus နှစ်လုံး အပြိုင် run လို့ရတယ်။ မင်းအဆင့်မှာ မလိုသေးဘူး၊ ဒါပေမယ့် "Prometheus က local disk မှာပဲ သိမ်းတယ်၊ server ပျက်ရင် history ပျောက်မယ်" ဆိုတဲ့ အကန့်အသတ်ကို သိထားပါ။

**SLO burn-rate alerts** — threshold alert ("error rate > 5%") အစား "error budget ကို ဘယ်လောက် မြန်မြန် သုံးနေလဲ" ဆိုတာ alert လုပ်တာ။ ဥပမာ 99.9% SLO ဆိုရင် budget က တစ်လ 0.1%။ Error rate က 1 နာရီအတွင်း budget ရဲ့ 2% ကို စားသွားရင် ဒီနှုန်းနဲ့ဆို ၂ ရက်အတွင်း budget ကုန်မယ် — အဲဒါ page လုပ်သင့်တဲ့ အခြေအနေ။ Multi-window burn rate (1h + 6h နှစ်ခုလုံး ကြည့်) က false alarm နည်းပြီး တကယ် အရေးကြီးတာကို ဖမ်းတယ်။ Module 11 ရဲ့ canary ဆုံးဖြတ်ချက်နဲ့ တိုက်ရိုက် ဆက်စပ်တယ်။

## Real-Life Cases
**Harry ရဲ့ လက်တွေ့** — Article 45-48 က သူကိုယ်တိုင် install လုပ်ပြီး ပြထားတဲ့ lab တွေပဲ။ Prometheus 3.5.0 binary ကို wget နဲ့ ဆွဲ၊ tar ဖြည်၊ `prometheus.yml` ပြင်၊ sample target တွေကို scrape လုပ်။ Alertmanager 0.28.1 နဲ့ node_exporter 1.9.1 ကို ချိတ်ပြီး node_exporter ကို ရပ်လိုက်တဲ့အခါ alert က PENDING ကနေ FIRING ဖြစ်ပြီး Slack channel ထဲ message ရောက်လာတာအထိ ပြထားတယ်။ Linux အခြေခံ (wget vs curl, tar flags, cd/ls) ကိုပါ ကြားညှပ် သင်သွားတယ် — tool သင်ရင်း အောက်ခံကို မလွတ်စေတဲ့ သူ့ပုံစံပဲ။

**William ရဲ့ VPN mapping** — Production Singapore node မှာ node_exporter တင်ပြီး lab က Prometheus က scrape လုပ်ရင် (firewall နဲ့ ကိုယ့် IP ပဲ ခွင့်ပြုပြီး) CPU/memory/disk/network graph တွေ ရမယ်။ Alert ဆင်ထားရမယ့် အနည်းဆုံး သုံးခု — disk 85% ကျော်ရင် (log တွေ ပြည့်ပြီး xray ကျတတ်တယ်)၊ memory 90% ကျော်ပြီး 5 မိနစ် ကြာရင်၊ `up == 0` ဖြစ်ရင် (node လုံးဝ မရောက်တော့တာ)။ User က "လိုင်းကျတယ်" လာပြောမှ သိရတဲ့ အခြေအနေကနေ မင်းက အရင် သိတဲ့ အခြေအနေကို ပြောင်းသွားမယ်။ သတိထားရမှာက exporter port (9100) ကို public ဖွင့်မထားရ — metric တွေက system အချက်အလက်တွေ ဖော်ပြနေတယ်၊ firewall နဲ့ ပိတ်ပြီး ကိုယ့် IP ပဲ ခွင့်ပြုပါ၊ ဒါမှမဟုတ် SSH tunnel သုံးပါ။

**School mapping** — ကျောင်း system တွေမှာ Prometheus အပြည့်အစုံ မလိုပေမယ့် အတွေးက သုံးလို့ရတယ်။ "Exam result sheet ကို ဘယ်နှခါ ဖွင့်လဲ၊ error ဘယ်နှခါ တက်လဲ" ဆိုတာ metric ပဲ။ အရေးကြီးတာက ပြဿနာဖြစ်မှ လိုက်ရှာမယ့်အစား ကိန်းဂဏန်းတွေကို အချိန်နဲ့တကွ မှတ်ထားတဲ့ အကျင့်ပဲ။

## What Would Harry Ask Here?
1. ဒီ မေးခွန်းကို ဖြေဖို့ လိုတာက profile လား၊ log လား၊ trace လား၊ metric လား။ မှန်တဲ့ signal ကို သုံးနေလား။
2. "ပျမ်းမျှ latency" လို့ ပြောနေလား။ p95/p99 က ဘယ်လောက်လဲ၊ tail မှာ user ဘယ်နှယောက် ရှိနေလဲ။
3. ဒီ label ရဲ့ တန်ဖိုး အရေအတွက်က ကန့်သတ်ထားလား။ User ID ကို label ထည့်မိနေလား။
4. Scrape interval က ဘယ်လောက်လဲ၊ တစ်စက္ကန့်ကို sample ဘယ်နှခု ဝင်နေလဲ တွက်ပြနိုင်လား။
5. Alert တစ်ခုချင်းစီက လူတစ်ယောက် ချက်ချင်း လုပ်စရာ ရှိတဲ့ အရာလား။ မရှိရင် ဘာလို့ page လုပ်နေတာလဲ။
6. `for:` duration က ဘာကြောင့် ဒီလောက် ရွေးထားတာလဲ။ False alarm နဲ့ detection delay trade-off ကို ရှင်းပြနိုင်လား။
7. Prometheus server ကိုယ်တိုင် ကျရင် ဘယ်သူက alert ပေးမလဲ။ Monitoring ကို ဘယ်သူ monitor လုပ်နေလဲ။

## Lab — Do It on Your Lab VPS
ရည်ရွယ်ချက် — lab VPS ပေါ်မှာ Prometheus + node_exporter + Alertmanager တင်ပြီး alert တစ်ခု တကယ် FIRING ဖြစ်တာအထိ လုပ်ကြည့်မယ်။ Production ပေါ်မှာ မလုပ်ရ။ Port တွေကို public မဖွင့်ရ — SSH tunnel နဲ့ ကြည့်မယ်။

**Prerequisites** — lab VPS ကို SSH ဝင်လို့ရရမယ်၊ `curl` နဲ့ `tar` ရှိရမယ်။ Version တွေက Harry ရဲ့ article တွေထဲက အတိုင်းပဲ သုံးထားတယ်။

**Step 1 — node_exporter install လုပ်ပါ။**

```bash
ssh lab
cd /tmp
wget https://github.com/prometheus/node_exporter/releases/download/v1.9.1/node_exporter-1.9.1.linux-amd64.tar.gz
tar xzf node_exporter-1.9.1.linux-amd64.tar.gz
cd node_exporter-1.9.1.linux-amd64
./node_exporter --web.listen-address=127.0.0.1:9100 &
curl -s http://127.0.0.1:9100/metrics | head -20
```

Expected — `# HELP node_cpu_seconds_total` စတဲ့ metric တွေ မြင်ရမယ်။ `127.0.0.1` မှာပဲ bind လုပ်ထားတာ သတိထားပါ — အပြင်က ဝင်လို့မရဘူး။

**Step 2 — Prometheus install လုပ်ပြီး config ရေးပါ။**

```bash
cd /tmp
wget https://github.com/prometheus/prometheus/releases/download/v3.5.0/prometheus-3.5.0.linux-amd64.tar.gz
tar xzf prometheus-3.5.0.linux-amd64.tar.gz
cd prometheus-3.5.0.linux-amd64
cat > prometheus.yml <<'EOF'
global:
  scrape_interval: 15s
  evaluation_interval: 15s
alerting:
  alertmanagers:
    - static_configs: [{ targets: ["127.0.0.1:9093"] }]
rule_files: ["alerts.yml"]
scrape_configs:
  - job_name: "node"
    static_configs: [{ targets: ["127.0.0.1:9100"] }]
  - job_name: "prometheus"
    static_configs: [{ targets: ["127.0.0.1:9090"] }]
EOF
```

**Step 3 — Alert rule ရေးပါ။**

```bash
cat > alerts.yml <<'EOF'
groups:
  - name: node.rules
    rules:
      - alert: NodeExporterDown
        expr: up{job="node"} == 0
        for: 30s
        labels: { severity: critical }
        annotations: { summary: "Node exporter is down" }
      - alert: DiskAlmostFull
        expr: (1 - node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"}) * 100 > 85
        for: 5m
        labels: { severity: warning }
        annotations: { summary: "Root disk above 85 percent full" }
EOF
./promtool check config prometheus.yml
```

Expected — `SUCCESS: prometheus.yml is valid prometheus config file syntax` ပြမယ်။ လေ့ကျင့်ခန်းအနေနဲ့ CPU alert တစ်ခုလည်း ကိုယ်တိုင် ထည့်ကြည့်ပါ — expr က `100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[2m])) * 100) > 80`၊ `for: 2m`။

**Step 4 — Alertmanager install လုပ်ပါ။**

```bash
cd /tmp
wget https://github.com/prometheus/alertmanager/releases/download/v0.28.1/alertmanager-0.28.1.linux-amd64.tar.gz
tar xzf alertmanager-0.28.1.linux-amd64.tar.gz
cd alertmanager-0.28.1.linux-amd64
cat > alertmanager.yml <<'EOF'
global: { resolve_timeout: 5m }
route:
  group_by: ["alertname"]
  group_wait: 10s
  group_interval: 1m
  repeat_interval: 1h
  receiver: "local-webhook"
receivers:
  - name: "local-webhook"
    webhook_configs: [{ url: "http://127.0.0.1:5001/alert", send_resolved: true }]
EOF
./amtool check-config alertmanager.yml
```

Slack webhook အစား local webhook receiver သုံးမယ် — secret မလိုဘဲ notification ရောက်တာ မြင်ရမယ်။

**Step 5 — Webhook receiver အသေးလေး run ပါ။**

```bash
cat > /tmp/receiver.py <<'EOF'
from http.server import BaseHTTPRequestHandler, HTTPServer
class H(BaseHTTPRequestHandler):
    def do_POST(self):
        body = self.rfile.read(int(self.headers["Content-Length"]))
        print("ALERT RECEIVED:", body.decode(), flush=True)
        self.send_response(200); self.end_headers()
HTTPServer(("127.0.0.1", 5001), H).serve_forever()
EOF
python3 /tmp/receiver.py > /tmp/receiver.log 2>&1 &
```

**Step 6 — အားလုံး run ပြီး target health စစ်ပါ။**

```bash
cd /tmp/alertmanager-0.28.1.linux-amd64
./alertmanager --config.file=alertmanager.yml --web.listen-address=127.0.0.1:9093 &
cd /tmp/prometheus-3.5.0.linux-amd64
./prometheus --config.file=prometheus.yml --web.listen-address=127.0.0.1:9090 --storage.tsdb.retention.time=7d &
sleep 20
curl -s "http://127.0.0.1:9090/api/v1/query?query=up" | python3 -m json.tool | grep -E 'job|value' 
```

Expected — job `node` နဲ့ `prometheus` နှစ်ခုလုံး value `"1"` ပြမယ်။ Browser နဲ့ ကြည့်ချင်ရင် local machine ကနေ `ssh -L 9090:127.0.0.1:9090 lab` လုပ်ပြီး `http://localhost:9090` ဖွင့်ပါ။

**Step 7 — PromQL လေ့ကျင့်ပါ။**

```bash
curl -s --data-urlencode 'query=100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[2m])) * 100)' http://127.0.0.1:9090/api/v1/query | python3 -m json.tool
curl -s --data-urlencode 'query=node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes * 100' http://127.0.0.1:9090/api/v1/query | python3 -m json.tool
curl -s --data-urlencode 'query=topk(3, rate(node_network_receive_bytes_total[2m]))' http://127.0.0.1:9090/api/v1/query | python3 -m json.tool
```

Expected — CPU usage ရာခိုင်နှုန်း၊ memory available ရာခိုင်နှုန်း၊ network receive rate အမြင့်ဆုံး interface တွေ ပြမယ်။ Counter ကို `rate()` နဲ့ သုံးတာ၊ gauge ကို တိုက်ရိုက် သုံးတာ ကွာခြားချက် သတိထားပါ။

**Step 8 — Alert ကို တကယ် firing ဖြစ်အောင် လုပ်ပါ။**

```bash
pkill node_exporter
sleep 60
curl -s http://127.0.0.1:9090/api/v1/alerts | python3 -m json.tool | grep -E 'alertname|state'
cat /tmp/receiver.log
```

Expected — `NodeExporterDown` alert က PENDING ကနေ FIRING ဖြစ်ပြီး receiver log မှာ `ALERT RECEIVED` နဲ့ JSON payload ရောက်နေမယ်။ Scrape interval 15s + `for: 30s` + group_wait 10s မို့ တစ်မိနစ်ဝန်းကျင် ကြာတာ ပုံမှန်ပဲ။

```bash
cd /tmp/node_exporter-1.9.1.linux-amd64
./node_exporter --web.listen-address=127.0.0.1:9100 &
sleep 45
tail -2 /tmp/receiver.log
```

Expected — resolved notification ရောက်လာမယ် (`send_resolved: true` ကြောင့်)။ Alert lifecycle တစ်ခုလုံး ကိုယ်တိုင် မြင်ပြီးပြီ။

**Step 9 — ရှင်းပါ။** Lab ကို ဆက်ထားချင်ရင် systemd service အဖြစ် ပြောင်းပါ (restart ဖြစ်ရင် အလိုအလျောက် ပြန်တက်အောင်)။ မထားချင်ရင် `pkill prometheus; pkill alertmanager; pkill node_exporter; pkill -f receiver.py` run ပါ။

Production read-only variant — production node မှာ exporter တင်တာက ပြောင်းလဲမှု ဖြစ်လို့ မင်းကိုယ်တိုင် ဆုံးဖြတ်ပြီးမှ လုပ်ပါ။ အဲဒီအစား lab Prometheus ကနေ production ကို scrape မလုပ်ဘဲ၊ အရင် lab မှာ alert တွေ ကျွမ်းကျင်အောင် လုပ်ပါ။

## Exam — Think Like Harry
**Q1.** Developer တစ်ယောက်က `http_requests_total{user_email="...", request_id="..."}` ဆိုပြီး label ထည့်ထားတယ်။ တစ်ပတ်အကြာမှာ Prometheus memory ကုန်ပြီး ကျသွားတယ်။ ဘာဖြစ်ခဲ့တာလဲ၊ ဘယ်လို ပြင်မလဲ။

<details><summary>Answer guidance</summary>
Cardinality explosion ဖြစ်ခဲ့တာ။ User email နဲ့ request ID က တန်ဖိုး အကန့်အသတ် မရှိဘူး — request တစ်ခုချင်းစီက series အသစ် တစ်ခု ဖြစ်သွားတယ်။ Series သန်းချီ ဖြစ်လာပြီး index/memory/disk အကုန် ပြည့်သွားတယ်။ ပြင်နည်း — label ကို method/status/endpoint ပုံစံလို ကန့်သတ်ထားတဲ့ တန်ဖိုးတွေပဲ ထားပါ။ User/request အသေးစိတ်က log ရဲ့ အလုပ်၊ metric ရဲ့ အလုပ် မဟုတ်ဘူး။
</details>

**Q2.** "ပျမ်းမျှ latency 200ms ပဲ ရှိတယ်၊ system ကောင်းတယ်" လို့ report လုပ်ထားတယ်။ User တွေက နှေးတယ်လို့ ပြောနေတယ်။ ဘယ်သူ မှန်လဲ၊ ဘာကို ကြည့်ရမလဲ။

<details><summary>Answer guidance</summary>
နှစ်ယောက်လုံး မှန်နိုင်တယ်။ Mean က outlier တွေကို ဖုံးထားတယ်။ p95/p99 ကို ကြည့်ပါ — request 5% က 2 စက္ကန့် ကြာနေရင် user 20 ယောက်မှာ 1 ယောက်က အဲဒါကို ကြုံရတယ်။ Page တစ်ခုက service အများကြီး ခေါ်ရရင် tail ထိတဲ့ ဖြစ်နိုင်ခြေ ပိုများတယ်။ Histogram bucket တွေကနေ quantile တွက်ပြီး SLO ကို percentile နဲ့ သတ်မှတ်ပါ။
</details>

**Q3.** Alert 200 ခု ဆင်ထားတယ်၊ နေ့တိုင်း notification 80 လောက် ရောက်တယ်၊ team က အကုန် လျစ်လျူရှုလာတယ်။ ပြီးခဲ့တဲ့ညက တကယ် disk ပြည့်သွားတာကို ဘယ်သူမှ မမြင်လိုက်ဘူး။ ပြဿနာက ဘာလဲ၊ ဘယ်လို ပြင်မလဲ။

<details><summary>Answer guidance</summary>
Alert fatigue ဖြစ်နေတာ။ Alert အများစုက လူ ချက်ချင်း လုပ်စရာ မရှိတဲ့ အရာတွေ ဖြစ်နေလို့ signal က noise ထဲ နစ်သွားတယ်။ ပြင်နည်း — page လုပ်တဲ့ alert ကို "user ထိခိုက်နေတယ် + လူ ချက်ချင်း လုပ်စရာရှိတယ်" ဆိုတဲ့ စံနဲ့ ပြန်စစ်ပါ။ ကျန်တာကို ticket/dashboard အဆင့် ချပါ။ `for:` duration တိုးပြီး glitch တွေ ဖယ်ပါ။ Grouping နဲ့ notification အရေအတွက် လျှော့ပါ။
</details>

**Q4.** Counter metric တစ်ခုကို graph ဆွဲကြည့်တာ အမြဲ တက်နေတဲ့ မျဉ်းပဲ မြင်ရတယ်။ Process restart လုပ်လိုက်တော့ 0 က ပြန်စသွားတယ်။ ဒီ metric က ပျက်နေတာလား။

<details><summary>Answer guidance</summary>
မပျက်ဘူး၊ counter ရဲ့ သဘာဝပဲ။ Counter က စုစုပေါင်းကိုပဲ မှတ်တယ်၊ အဓိပ္ပါယ်ရှိတဲ့ တန်ဖိုးက နှုန်း (rate) ပဲ။ `rate(metric[5m])` သုံးပါ — restart ကြောင့် 0 က ပြန်စတာကိုလည်း rate() က နားလည်ပြီး မှန်အောင် တွက်ပေးတယ်။ Gauge နဲ့ မရောပါနဲ့ — gauge က လက်ရှိတန်ဖိုး တိုက်ရိုက် ကြည့်လို့ရတယ်။
</details>

**Q5.** Alertmanager က crash ဖြစ်ပြီး 10 မိနစ် down သွားတယ်။ အဲဒီ ကာလအတွင်း firing ဖြစ်တဲ့ alert တွေ ပျောက်သွားမလား။

<details><summary>Answer guidance</summary>
မပျောက်ဘူး။ Prometheus က evaluation interval အတိုင်း ဆက်တိုက် evaluate လုပ်ပြီး resolve မဖြစ်မချင်း alert ကို ဆက်ပို့နေတယ်။ Alertmanager ပြန်တက်လာရင် alert ကို ထပ်ရပြီး notification ပို့မယ်။ ပို့ပြီးသား/muted state ကိုလည်း disk ပေါ် သိမ်းထားတယ်။ ဒါ reconciliation ဒီဇိုင်းရဲ့ အားသာချက်ပဲ — တစ်ခါပို့ပြီး မေ့လိုက်တာ မဟုတ်ဘူး။
</details>

## Checklist
- [ ] Signal လေးမျိုး (profile, log, trace, metric) ကို မေးခွန်းအလိုက် ခွဲခြားနိုင်တယ်
- [ ] Pull model, scrape interval trade-off, service discovery အခန်းကဏ္ဍ ရှင်းပြနိုင်တယ်
- [ ] Gauge, counter, histogram, summary ကို ဥပမာနဲ့ ခွဲခြားနိုင်ပြီး counter ကို rate() နဲ့ သုံးတတ်တယ်
- [ ] Percentile က average ထက် ဘာကြောင့် ကောင်းလဲ၊ tail latency တွက်ပြနိုင်တယ်
- [ ] Cardinality ဆိုတာ ဘာလဲ၊ label အဖြစ် မသုံးရတဲ့ အရာတွေ သိတယ်
- [ ] PromQL အခြေခံ (selector, range vector, rate, sum by, topk) ရေးတတ်တယ်
- [ ] Alert lifecycle (INACTIVE → PENDING → FIRING) နဲ့ Alertmanager grouping/routing သိတယ်
- [ ] Lab မှာ Prometheus + node_exporter + Alertmanager တင်ပြီး alert firing + resolved ကိုယ်တိုင် မြင်ပြီးပြီ

## Sources and Further Reading
- Harry Yan, [Article 41 — Prometheus and monitoring basics](https://harryyan.uk/article41.html) — four signals, pull model, service discovery, instrumentation vs exporters.
- Harry Yan, [Article 45 — Prometheus hands-on basics](https://harryyan.uk/article45.html) — binary install, scrape_interval, target health.
- Harry Yan, [Article 46 — The four data types](https://harryyan.uk/article46.html) — gauge/counter/histogram/summary, percentiles over means.
- Harry Yan, [Article 47 — Writing PromQL](https://harryyan.uk/article47.html) — TSDB internals, cardinality cost, instant vs range vectors.
- Harry Yan, [Article 48 — Alerting](https://harryyan.uk/article48.html) — Alertmanager + node_exporter lab, alert lifecycle, resilience.
- Harry Yan, *The Journey to DevOps* (book): https://leanpub.com/thejourneytodevops
- Extension reading: Prometheus documentation on recording rules and alerting, Google SRE Workbook chapter on alerting on SLOs (burn-rate alerts), Thanos/Mimir documentation for long-term storage.
