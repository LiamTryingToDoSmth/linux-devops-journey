# Module 13 — Logs, Traces and Observability Economics

> Harry Yan Track · Module 13 of 18 · Sources: Harry Yan blog articles [44](https://harryyan.uk/article44.html), [29](https://harryyan.uk/article29.html), [49](https://harryyan.uk/article49.html) · Extension material marked where blog doesn't cover.

## Why This Module Exists

- William, မင်း Safe Route VPN ကို Singapore Vultr ပေါ်မှာ run နေတယ်။
- user တစ်ယောက် "ချိတ်မရဘူး" လို့လာပြောရင် မင်း ဘာကိုကြည့်မလဲ။
- SSH ဝင်ပြီး `journalctl` ဖတ်မလား၊ 3x-ui panel ဖွင့်မလား၊ Cloudflare dashboard ကြည့်မလား။
- ဒါတွေအကုန်လုံးက observability ပဲ — system အတွင်းမှာ ဘာဖြစ်နေလဲ အပြင်ကနေ သိနိုင်အောင် လုပ်ထားတာ။
- Harry က UK မှာ ပထမဆုံး အလုပ်လုပ်တဲ့ company မှာ ဒီပြဿနာကို ငွေနဲ့ တိုင်းရတဲ့ ပုံစံနဲ့ ကြုံခဲ့တယ်။
- အဲဒီ company က Datadog သုံးနေပြီး တစ်လကို ပေါင် ၃,၀၀၀ လောက် ကုန်နေခဲ့တယ်။
- ဒါကြောင့် self-hosted အဖြေရှာရင်း Loki ကို ရွေးဖြစ်သွားတယ်။
- သင်ခန်းစာက ရှင်းတယ် — observability ဆိုတာ free မဟုတ်ဘူး၊ design decision တစ်ခုပဲ။
- log တစ်ကြောင်းချင်းစီက storage ကုန်တယ်၊ index ကုန်တယ်၊ query ကုန်တယ်။
- မင်း VPN က သေးသေးလေးဆိုတော့ ပေါင် ၃,၀၀၀ ပြဿနာ မရှိသေးဘူး။
- ဒါပေမယ့် အတွေးအခေါ်က အတူတူပဲ — ဘာကို သိမ်းမလဲ၊ ဘယ်လောက်ကြာ သိမ်းမလဲ၊ ရှာရင် ဘယ်လောက် မြန်ရမလဲ။
- ဒီ module မှာ Loki architecture၊ LGTM stack၊ Prometheus on Kubernetes ကို mechanism အဆင့်ထိ ခွဲမယ်။
- ပြီးရင် structured logging၊ tracing၊ cardinality ဆိုတဲ့ extension တွေနဲ့ ဆက်မယ်။

## How Harry Sees It

- Harry ရဲ့ decision framework ကို ဒီလို အကျဉ်းချုပ်လို့ရတယ်။
- ပထမ — tool နာမည်ကနေ မစနဲ့၊ ကုန်ကျစရိတ်နဲ့ workload ကနေ စ။
- log volume တစ်နေ့ 100 GB အောက်ဆို monolithic Loki လုံလောက်တယ်၊ microservice ခွဲစရာ မလိုဘူး။
- 100 GB ကနေ 1 TB ကြားရောက်လာမှ decoupled mode ကို စဉ်းစားသင့်တယ်။
- ဒုတိယ — indexing strategy က trade-off ပဲ၊ အကောင်းဆုံး ဆိုတာ မရှိဘူး။
- Elasticsearch က content တစ်ခုလုံးကို index လုပ်တော့ full-text search မြန်တယ်၊ ဒါပေမယ့် storage နဲ့ compute ဈေးကြီးတယ်။
- Loki က metadata (label) ကိုပဲ index လုပ်တော့ resource အများကြီး သက်သာတယ်၊ ဒါပေမယ့် full-text search အားနည်းတယ်။
- တတိယ — ကိုယ့် platform ပေါ်မှာ ကိုယ်တင်ထားရင် သုံးသလောက်ပဲ ကုန်တယ်။
- LGTM stack ရဲ့ အားသာချက်က infra ဖိုးပဲ ပေးရတာ၊ per-host / per-GB SaaS pricing မဟုတ်ဘူး။
- စတုတ္ထ — agent ရွေးတာလည်း performance trade-off ပဲ။
- Fluentd က plugin ရာနဲ့ချီ ရှိပေမယ့် Ruby ဖြစ်လို့ throughput တက်ရင် နှေးတယ်။
- Fluent Bit က C နဲ့ ရေးထားတော့ resource နည်းတဲ့နေရာမှာတောင် ကောင်းတယ်။
- Promtail က Go ဖြစ်ပြီး Loki နဲ့ default အဆင်အပြေဆုံးဖြစ်တယ်၊ performance က အလယ်အလတ်။
- Harry ကိုယ်တိုင်က factory equipment တွေအတွက် Fluent Bit၊ backend တွေအတွက် Promtail သုံးတယ်လို့ ပြောထားတယ်။
- ဆိုလိုတာက တစ်နေရာတည်း အဖြေတစ်ခု မဟုတ်ဘူး၊ context အလိုက် ရွေးတာ။
- နောက်ဆုံးတစ်ခု — Kubernetes ပေါ်မှာဆို config file လိုက်ပြင်မနေနဲ့၊ Operator နဲ့ CRD သုံး။

## Theory in Depth

### The Three Parts of Any Logging System

- Logging system တိုင်းမှာ အပိုင်း ၃ ပိုင်း ရှိတယ်။ ပထမ — log agent: file တွေ ဖတ်တယ်၊ filter လုပ်တယ်၊ label တပ်တယ်၊ server ဆီ ပို့တယ်။
- ဒုတိယ — log server: လက်ခံတယ်၊ index လုပ်တယ်၊ compress လုပ်ပြီး chunk အလိုက် သိမ်းတယ်။ တတိယ — storage: log တွေ တကယ်နေတဲ့နေရာ။
- storage ကို in-cluster disk ပေါ် ထားလို့ရတယ်၊ Elasticsearch ပုံစံမျိုးပေါ့။ ဒါမှမဟုတ် external object storage — S3၊ GCS၊ Azure Blob — ပေါ် ထားလို့ရတယ်၊ Loki ပုံစံမျိုးပေါ့။
- object storage ရဲ့ အားသာချက်က log volume များလာတိုင်း node အကြီးကြီး ထပ်ထည့်စရာ မလိုဘူး။ storage ကို compute ကနေ ခွဲထားလိုက်တာကိုး။
- ဥပမာ William ရဲ့ VPN မှာ Xray log ကို local disk ပေါ်ပဲ ထားရင် disk ပြည့်တာနဲ့ service ကျမယ်။ log ကို သီးခြားနေရာပို့ထားရင် အဲဒီ failure mode ပျောက်သွားတယ်။
- ဒါပေမယ့် network hop တစ်ခု ပိုလာပြီး ပို့မရတဲ့အချိန် log ပျောက်နိုင်တဲ့ risk အသစ် ဝင်လာတယ်။ ဒါကြောင့် agent တွေမှာ buffer နဲ့ retry ပါရတယ်။

### Metadata Indexing vs Full-Text Indexing

- ဒါက Loki ရဲ့ အဓိက idea ပဲ၊ သေချာ နားလည်ရမယ်။ Elasticsearch: log စာသားထဲက စကားလုံးတိုင်းကို inverted index ထဲ ထည့်တယ်။
- ဒါကြောင့် "payment failed" လို့ ရှာရင် ချက်ချင်း တွေ့တယ်။ ဒါပေမယ့် index က log ကိုယ်တိုင်ထက်တောင် ကြီးနိုင်တယ်။
- Loki: label တွေကိုပဲ index လုပ်တယ် — ဥပမာ `app="xray"`, `namespace="prod"`, `level="error"`။ query လုပ်ရင် အရင် label နဲ့ stream ကို ကျဉ်းချတယ်၊ ပြီးမှ content ကို scan လုပ်တယ်။
- stream ဆိုတာ label အတွဲတစ်တွဲနဲ့ သတ်မှတ်ထားတဲ့ log အစဉ်တစ်ခု။ trade-off က ရှင်းတယ် — သိမ်းရတာ ဈေးပေါတယ်၊ ဒါပေမယ့် label မပါဘဲ စာသားချည်း ရှာရင် နှေးတယ်။
- ဒါကြောင့် Loki မှာ label design က အသက်ပဲ။ label ကောင်းရင် query မြန်ပြီး ဈေးပေါတယ်၊ label ဆိုးရင် system တစ်ခုလုံး လေးသွားတယ်။
- နောက်ပိုင်း cardinality အပိုင်းမှာ ဒါကို ဂဏန်းနဲ့ တွက်ပြမယ်။

### Loki Components: Distributor, Ingester, Compactor, Querier

- Loki ကို monolithic (binary တစ်ခုတည်း) run လို့ရတယ်၊ ဒါမှမဟုတ် microservice ခွဲလို့ရတယ်။ ခွဲလိုက်ရင် component တွေ ဒီလို ကွဲသွားတယ်။
- **Distributor** — agent တွေဆီက log လက်ခံတယ်၊ hash ring အတိုင်း ဘယ် ingester ဆီ ပို့ရမလဲ ဆုံးဖြတ်တယ်။ stream တစ်ခုတည်းရဲ့ log တွေကို တာဝန်ယူထားတဲ့ ingester ဆီပဲ အမြဲပို့တယ်။
- လိုအပ်ရင် replication လည်း လုပ်ပေးတယ်။
- **Ingester** — log ကို label အလိုက် index လုပ်တယ်၊ index DB မှာ entry ဆောက်တယ်။ chunk တစ်ခု ပြည့်လာရင် compress လုပ်ပြီး storage backend ဆီ ပို့တယ်။
- ရလာတဲ့ storage key ကို index DB မှာ ပြန် update လုပ်တယ်။ index DB အတွက် ရွေးစရာရှိတယ် — BoltDB လို file-based ပေါ့ပေါ့ပါးပါး၊ ဒါမှမဟုတ် DynamoDB / Cassandra လို LSM database။
- log write က heavy ဖြစ်လို့ LSM က logging nature နဲ့ ပိုကိုက်တယ်လို့ Harry က ထောက်ပြတယ်။ ဒီ LSM vs B-Tree ကိစ္စကို Module 14 မှာ အသေးစိတ် လာမယ်။
- **Compactor** — chunk အသေးလေးတွေကို စုပြီး chunk အကြီး ဖြစ်အောင် ပြောင်းတယ်။ storage နေရာ သက်သာတယ်၊ range query လည်း ပိုမြန်တယ်။
- retention (ဘယ်လောက်ကြာ သိမ်းမလဲ) ကိုလည်း compactor က ကိုင်တွယ်တယ်။
- **Query frontend** — Grafana လို dashboard ဆီက query လက်ခံတယ်၊ result cache လုပ်တယ်။ query ကြီးရင် sub-query လေးတွေ ခွဲပြီး parallel run ခိုင်းတယ်။
- **Querier** — ingester နဲ့ storage backend ဆီက index ဖတ်၊ log ရှာ၊ အဖြေထုတ်ပေးသူ။ မှတ်ထားရမယ့် ပုံစံက — write path နဲ့ read path ကို ခွဲထားတာ။
- write များလာရင် ingester ပဲ scale လုပ်၊ read များလာရင် querier ပဲ scale လုပ်။ ELK မှာလို node ထပ်ထည့်ရုံနဲ့ အကုန်လုံး ကြီးလာတာ မဟုတ်ဘူး။

### The LGTM Stack and the Three Signals

- LGTM ဆိုတာ Loki, Grafana, Tempo, Mimir လေးခု ပေါင်းထားတဲ့ stack။ code review မှာ ရေးတဲ့ "looks good to me" မဟုတ်ဘူး၊ Grafana Labs က ထုတ်တဲ့ stack။
- observability signal အဓိက ၃ ခု ရှိတယ် — log, metric, trace။
- **Log** — event မှတ်တမ်း။ ဥပမာ "user က cart ထဲက ပစ္စည်း ၃ ခု ငွေရှင်းသွားတယ်"၊ "ပိုက်ဆံဖြတ်ပြီးမှ order creation fail သွားတယ်"။
- **Metric** — time-series ဂဏန်း။ ဥပမာ HTTP 500 ဘယ်နှခု ထွက်ထားလဲ၊ ဘယ် endpoint အထိဆုံးလဲ။
- **Trace** — request တစ်ခု service တွေကြား ဖြတ်သွားတဲ့ လမ်းကြောင်း တစ်ခုလုံး။ LGTM မှာ log အတွက် Loki၊ trace အတွက် Tempo ရှိတယ်။
- metric အတွက်တော့ collection software မပါဘူး — Mimir က Prometheus နဲ့ တွဲသုံးရတဲ့ long-term storage။ Prometheus က scrape လုပ်၊ သိမ်း၊ PromQL နဲ့ analysis လုပ်၊ alerting ပါ ပါပြီးသား။
- ဒါပေမယ့် metric ကို ရေရှည် သိမ်းချင်ရင် Prometheus-compatible storage လိုတယ်၊ အဲဒါ Mimir။ Grafana က visualization — bar chart, pie chart, table, histogram, heatmap အကုန် ရတယ်။
- Grafana ရဲ့ အားသာချက်တွေက real-time query (ingest မလုပ်ဘဲ source ကို တိုက်ရိုက် query တာ)၊ integration ကောင်းတာ (Prometheus, Mongo, Postgres နဲ့ third-party အများကြီး)၊
- access control (authn + authz နှစ်ခုလုံး) နဲ့ community dashboard တွေ အဆင်သင့် ရှိတာ။ Harry ကိုယ်တိုင်က tracing အတွက် Tempo ကို မသုံးဖြစ်ဘူးလို့ ရိုးရိုးသားသား ပြောထားတယ်။
- ဒါလည်း သင်ခန်းစာပဲ — stack တစ်ခုလုံး ယူစရာ မလိုဘူး၊ လိုတာပဲ ယူ။

### Prometheus on Kubernetes and Operator CRDs

- Prometheus က Kubernetes application မဟုတ်ပေမယ့် K8s ပေါ် တင်ဖို့ image နဲ့ chart အဆင်သင့် ရှိတယ်။ Harry က kube-prometheus-stack chart ကို Terraform + Helm provider နဲ့ install လုပ်ပြထားတယ်။
- install ပြီးရင် ဒါတွေ မြင်ရမယ်။
- **Prometheus Operator** (Deployment) — CRD တွေကို စောင့်ကြည့်ပြီး Prometheus ကို configure လုပ်ပေးသူ။
- **Kube State Metrics** (Deployment) — cluster metrics ကို Prometheus format ပြောင်းပေးသူ။
- **Prometheus Server + Alertmanager** (StatefulSet) — data သိမ်းရလို့ stable identity လိုတယ်။
- **Node Exporter** (DaemonSet) — node တိုင်းမှာ တစ်ခု၊ Linux host metrics ထုတ်ပေးတယ်။ Kube State Metrics ဘာလို့ လိုလဲ ဆိုတော့ API server ရဲ့ `/metrics` က API server ကျန်းမာရေးအတွက်ပဲ။
- Pod crash နေလား၊ Pending ဘယ်နှလုံးလဲ၊ kubelet ကျနေလား ဆိုတာ Kube State Metrics ကမှ ပြောနိုင်တယ်။ သူက Kubernetes client နဲ့ API server ကို query ဆွဲပြီး Prometheus format ပြန်ထုတ်ပေးတယ်။
- K8s ပေါ်မှာ config file လိုက်ပြင်စရာ မလိုဘူး၊ CRD တွေနဲ့ လုပ်တယ်။ သိထားသင့်တဲ့ CRD ၅ မျိုး ရှိတယ်။
- **Prometheus CRD** — `prometheus.yml` ထဲက target discovery, rule file, Alertmanager discovery အစား သုံးတယ်။ ဘယ် namespace၊ ဘယ် label နဲ့ CRD ရှာရမလဲ၊ TSDB ကို ဘယ်လို configure လုပ်မလဲ ဒီမှာ သတ်မှတ်တယ်။
- **Alertmanager CRD** — Alertmanager StatefulSet ရဲ့ config၊ route/receiver CRD တွေကို ဘယ်လို ရှာရမလဲ။
- **ServiceMonitor / PodMonitor** — scrape job တွေကို သတ်မှတ်တယ်၊ scheme, endpoint, namespace, label အသေးစိတ်။
- **AlertmanagerConfig** — alert ကို deduplicate, route လုပ်တာ၊ Slack ချိတ်တာ စတဲ့ config။ token နဲ့ webhook URL လို secret တွေကို ဒီထဲ hardcode မလုပ်ဘဲ Kubernetes Secret ကနေ reference လုပ်ရတယ်။
- ဒီ pattern ရဲ့ အနှစ်သာရက — config ကို code လို version control ထဲ ထားပြီး Operator က reconcile လုပ်ပေးတာ။

### Structured Logging (Extension — beyond Harry's blog)

- Harry က log format အကြောင်း အသေးစိတ် မရေးထားဘူး၊ ဒါက extension။ plain text log: `2026-12-28 user login failed from 203.0.113.10` — လူဖတ်လို့ ကောင်းတယ်၊ machine parse ရခက်တယ်။
- structured log (JSON): `{"ts":"2026-12-28T10:00:00Z","level":"warn","event":"login_failed","ip":"203.0.113.10","user_id":"u_123"}` JSON ဖြစ်ရင် field အလိုက် filter လုပ်လို့ရတယ်၊ count လို့ရတယ်၊ alert ထုတ်လို့ရတယ်။
- စည်းမျဉ်း ၃ ခု မှတ်ထား။ တစ်ခု — event နာမည်ကို stable ထား၊ စာသားပြောင်းတိုင်း dashboard မကျိုးအောင်။
- နှစ်ခု — လူဖတ်ဖို့ message နဲ့ machine ဖတ်ဖို့ field ခွဲထား။ သုံးခု — secret, token, password, subscription key ဘယ်တော့မှ log ထဲ မထည့်နဲ့။
- William ရဲ့ VPN မှာ subscription key log ထဲ ပါသွားရင် log ဖတ်နိုင်သူတိုင်း key ရသွားမယ်။ log level ကိုလည်း စနစ်တကျ သုံး — DEBUG က development၊ INFO က ပုံမှန် event၊ WARN က သတိထားစရာ၊ ERROR က လူ ဝင်ကြည့်ရမယ့် အရာ။
- အကုန်လုံး ERROR လို့ တပ်ထားရင် တကယ့် error ကို ဘယ်သူမှ သတိမထားတော့ဘူး။

### OpenTelemetry Tracing and Sampling (Extension — beyond Harry's blog)

- trace ဆိုတာ request တစ်ခုရဲ့ ခရီးစဉ် မှတ်တမ်း။ request ဝင်လာရင် trace ID တစ်ခု ထုတ်တယ်၊ service တစ်ခုချင်းစီက span တစ်ခု ထည့်တယ်။
- span မှာ စချိန်၊ ကြာချိန်၊ service နာမည်၊ status ပါတယ်။ OpenTelemetry (OTel) က ဒါအတွက် vendor-neutral standard — code တစ်ခါရေး၊ backend ကြိုက်တာ ပြောင်းလို့ရတယ်။
- William ရဲ့ case နဲ့ ပြောရရင် — Android app → Cloudflare Worker → subscription service → 3x-ui panel။ user က "key မရဘူး" ဆိုရင် trace ကြည့်ရုံနဲ့ ဘယ် hop မှာ ကြာနေလဲ၊ ဘယ်မှာ fail လဲ သိတယ်။
- ဒါပေမယ့် trace တိုင်းကို သိမ်းရင် ဈေးကြီးတယ်။ တစ်စက္ကန့် request 1,000၊ span ၁၀ ခု၊ span တစ်ခု 500 bytes ဆိုရင် တစ်နေ့ 432 GB။
- ဒါကြောင့် sampling လုပ်တယ် — အချို့ကိုပဲ သိမ်းတယ်။ head-based sampling: အစမှာတင် ဆုံးဖြတ်တယ်၊ ဥပမာ 10% ပဲ ယူမယ်။
- tail-based sampling: ပြီးမှ ဆုံးဖြတ်တယ်၊ error ဖြစ်တဲ့ trace နဲ့ နှေးတဲ့ trace ကို အကုန်ယူပြီး ပုံမှန်ကို နည်းနည်းပဲ ယူတယ်။ tail-based က ပိုအသုံးဝင်ပေမယ့် collector က trace တစ်ခုလုံး စောင့်ရလို့ ပိုရှုပ်တယ်။
- စည်းမျဉ်းက — error trace ကို ဘယ်တော့မှ sample out မလုပ်နဲ့။

### Cardinality and Cost Control (Extension — beyond Harry's blog)

- cardinality ဆိုတာ label တန်ဖိုး အတွဲအစပ် ဘယ်နှမျိုး ရှိနိုင်လဲ ဆိုတာ။ `app` label မှာ တန်ဖိုး ၅ မျိုး၊ `level` မှာ ၄ မျိုးဆိုရင် stream ၂၀ ပဲ။
- ဒါပေမယ့် `user_id` ကို label တပ်လိုက်ရင် user 10,000 ဆိုရင် stream 10,000 ဖြစ်သွားတယ်။ `request_id` တပ်လိုက်ရင်တော့ log တစ်ကြောင်းချင်းစီက stream တစ်ခု ဖြစ်သွားပြီး Loki သေသွားမယ်။
- Prometheus မှာလည်း အတူတူပဲ — label တစ်ခုချင်းစီက time series အသစ် ဆောက်တယ်။ series ၁ သန်းကျော်ရင် Prometheus memory ကုန်ပြီး OOM kill ခံရတတ်တယ်။
- စည်းမျဉ်း — label မှာ တန်ဖိုး အကန့်အသတ်ရှိတာပဲ တပ် (app, level, region, status_code)။ တန်ဖိုး အကန့်အသတ်မရှိတာ (user_id, email, IP, request_id) ကို log content / field ထဲပဲ ထား။
- cost တွက်နည်း အခြေခံကို မှတ်ထား။ log တစ်ကြောင်း 300 bytes၊ တစ်စက္ကန့် 1,000 ကြောင်းဆိုရင် တစ်နေ့ 25.9 GB။
- retention 30 ရက်ဆိုရင် 778 GB၊ compression 10:1 ရရင် disk ပေါ် 78 GB လောက်။ ဒီဂဏန်းကို မတွက်ဘဲ "log အကုန် သိမ်းမယ်" လို့ ပြောရင် bill က မင်းကို သင်ပေးလိမ့်မယ်။
- Datadog ပေါင် ၃,၀၀၀ ဆိုတာ ဒီဂဏန်းတွေကို SaaS ဈေးနဲ့ မြှောက်ထားတာပဲ။

### Dashboards That Answer Questions (Extension — beyond Harry's blog)

- dashboard က chart အလှပြပွဲ မဟုတ်ဘူး၊ မေးခွန်းဖြေတဲ့ ကိရိယာ။ panel တစ်ခုချင်းစီမှာ မေးခွန်းတစ်ခု ရှိရမယ်။
- "အခု user တွေ ချိတ်လို့ရနေလား" — success rate panel။ "ဘယ် node က လေးနေလဲ" — CPU / memory / bandwidth panel။
- "error တက်လာရင် ဘယ်က စလဲ" — error rate by service panel။ RED method ကို မှတ်ထား — Rate (request ဘယ်လောက်), Errors (ဘယ်လောက် fail), Duration (ဘယ်လောက် ကြာ)။
- infrastructure အတွက် USE method — Utilization, Saturation, Errors။ alert က dashboard ကနေ မလာဘူး၊ SLO ကနေ လာရတယ်။
- "CPU 80% ကျော်ရင် alert" က မကောင်းဘူး — CPU မြင့်တာ ပြဿနာ မဟုတ်နိုင်ဘူး။ "error rate 5 မိနစ်အတွင်း 2% ကျော်ရင် alert" က ကောင်းတယ် — user ထိခိုက်နေတာ သေချာတယ်။
- alert တိုင်းမှာ runbook link ပါရမယ် — ည ၃ နာရီ ထလာရင် ဘာလုပ်ရမလဲ ရေးထားတာ။

## Real-Life Cases

- **Harry ရဲ့ Datadog case** — ပေါင် ၃,၀၀၀/လ ကုန်နေတဲ့ SaaS ကနေ self-hosted Loki ကို ပြောင်းခဲ့တယ်။
- သင်ခန်းစာက "Datadog မကောင်းဘူး" မဟုတ်ဘူး၊ "ကိုယ့် scale နဲ့ ကိုယ့် bill ကို တွက်ပြီး ရွေးရတယ်" ဆိုတာပဲ။
- SaaS က လူအင်အား သက်သာတယ်၊ self-hosted က ငွေသက်သာပြီး လူအင်အား ကုန်တယ်။
- **Factory vs backend agent case** — Harry က factory equipment မှာ Fluent Bit၊ backend မှာ Promtail သုံးတယ်။
- resource နည်းတဲ့နေရာမှာ C agent၊ Loki နဲ့ အဆင်ပြေတဲ့နေရာမှာ Go agent။
- **William ရဲ့ VPN mapping** — Singapore node တစ်လုံးတည်းဆိုတော့ Loki အကြီးကြီး မလိုသေးဘူး။
- လိုတာက structured log၊ log rotation၊ disk ပြည့်ရင် alert၊ ပြီးတော့ node exporter + Prometheus အသေးစားလေး။
- user များလာပြီး node ၃-၄ လုံး ဖြစ်လာမှ central Loki က အဓိပ္ပာယ် ရှိလာမယ်။
- **William ရဲ့ school mapping** — Apps Script / Sheets system မှာ log ဆိုတာ execution log ပဲ။
- ဆရာတစ်ယောက် attendance သွင်းတာ fail ရင် ဘယ် sheet၊ ဘယ် row၊ ဘယ် error လဲ သိရမယ်။
- structured log အတွေးအခေါ်က ဒီမှာလည်း အသုံးဝင်တယ် — event, actor, entity, result field တွေ ခွဲမှတ်။
- **Cardinality disaster case (extension)** — developer တစ်ယောက် `email` ကို Prometheus label တပ်လိုက်တယ်။
- user များလာတာနဲ့ series သန်းချီ ဖြစ်ပြီး Prometheus OOM ကျသွားတယ်။
- monitoring ကိုယ်တိုင် ကျသွားတော့ တခြား ပြဿနာတွေပါ မမြင်ရတော့ဘူး။

## What Would Harry Ask Here?

- မင်း log volume က တစ်နေ့ ဘယ်လောက် GB လဲ၊ တွက်ဖူးလား။
- monolithic လုံလောက်နေတာကို ဘာလို့ microservice ခွဲချင်တာလဲ။
- label တွေထဲမှာ တန်ဖိုး အကန့်အသတ်မရှိတာ ပါလား။
- full-text search တကယ် လိုလား၊ label နဲ့ ကျဉ်းပြီး scan လုပ်ရင် လုံလောက်လား။
- SaaS bill နဲ့ self-hosted လူအင်အား၊ ဘယ်ဟာ ပိုဈေးကြီးလဲ။
- retention ဘယ်နှရက်လဲ၊ အဲဒီ retention ကို ဘယ်သူက တောင်းဆိုတာလဲ။
- alert တစ်ခုချင်းစီက user ထိခိုက်မှုကို တိုင်းတာလား၊ resource ဂဏန်းကိုပဲ တိုင်းတာလား။
- monitoring system ကိုယ်တိုင် ကျရင် ဘယ်သူက သိမှာလဲ။

## Lab — Do It on Your Lab VPS

- Prerequisite: $1 lab VPS ကို SSH ဝင်နိုင်ရမယ်၊ Docker install ထားရမယ်။
- Docker မရှိသေးရင် အရင် စစ်ပါ၊ production Singapore server မှာ လုံးဝ မလုပ်ပါနဲ့။

```bash
docker --version
```

- Expected output: `Docker version 27.x.x, build ...` လို မြင်ရမယ်။
- မမြင်ရရင် Docker install လုပ်ပြီးမှ ဆက်လုပ်ပါ။
- RAM စစ်ပါ — Loki + Grafana အတွက် အနည်းဆုံး 1 GB free လိုတယ်။

```bash
free -h
```

- Expected output: `Mem:` line မှာ total နဲ့ available မြင်ရမယ်။
- lab folder ဆောက်ပါ။

```bash
mkdir -p ~/loki-lab && cd ~/loki-lab
```

- Expected output: ဘာမှ မထွက်ဘူး၊ prompt ပြန်လာမယ်။
- `docker-compose.yml` ဖိုင် ဆောက်ပါ — Loki နဲ့ Grafana နှစ်ခုပဲ ပါမယ်။

```bash
cat > docker-compose.yml <<'EOF'
services:
  loki:
    image: grafana/loki:3.0.0
    ports: ["3100:3100"]
    command: -config.file=/etc/loki/local-config.yaml
  grafana:
    image: grafana/grafana:11.0.0
    ports: ["3000:3000"]
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=labpassword
EOF
```

- Expected output: ဘာမှ မထွက်ဘူး။
- stack ကို စတင်ပါ။

```bash
docker compose up -d
```

- Expected output: `Container loki-lab-loki-1 Started` လို မြင်ရမယ်။
- Loki အသင့်ဖြစ်ပြီလား စစ်ပါ။

```bash
curl -s http://localhost:3100/ready
```

- Expected output: `ready` လို့ ပြန်လာရမယ်၊ မလာရင် ၁၀ စက္ကန့် စောင့်ပြီး ပြန်စမ်းပါ။
- structured log တစ်ကြောင်း Loki ဆီ တိုက်ရိုက် ပို့ကြည့်ပါ။

```bash
curl -s -X POST http://localhost:3100/loki/api/v1/push -H 'Content-Type: application/json' -d '{"streams":[{"stream":{"app":"xray","level":"warn"},"values":[["'$(date +%s%N)'","{\"event\":\"login_failed\",\"ip\":\"203.0.113.10\"}"]]}]}'
```

- Expected output: ဘာမှ မထွက်ဘူး၊ HTTP 204 ဆိုရင် အောင်မြင်တယ်။
- LogQL နဲ့ ပြန်ရှာကြည့်ပါ။

```bash
curl -s -G http://localhost:3100/loki/api/v1/query --data-urlencode 'query={app="xray"}' | head -c 500
```

- Expected output: JSON ထဲမှာ ကိုယ်ပို့ထားတဲ့ `login_failed` စာသား ပြန်ပါလာရမယ်။
- label မပါဘဲ content ပဲ ရှာရင် ဘာဖြစ်လဲ စမ်းပါ။

```bash
curl -s -G http://localhost:3100/loki/api/v1/query --data-urlencode 'query={app=~".+"} |= "login_failed"' | head -c 300
```

- Expected output: ရလဒ် ရပေမယ့် stream အကုန် scan လုပ်ရတဲ့ query ဖြစ်နေတာ သတိထားမိပါ။
- cardinality စမ်းသပ်ချက် — `user_id` ကို label တပ်ပြီး stream အများကြီး ဆောက်ကြည့်ပါ။

```bash
for i in $(seq 1 50); do curl -s -X POST http://localhost:3100/loki/api/v1/push -H 'Content-Type: application/json' -d '{"streams":[{"stream":{"app":"xray","user_id":"u_'$i'"},"values":[["'$(date +%s%N)'","test"]]}]}'; done; echo done
```

- Expected output: `done` လို့ မြင်ရမယ်။
- stream ဘယ်နှခု ဖြစ်သွားလဲ စစ်ပါ။

```bash
curl -s 'http://localhost:3100/loki/api/v1/label/user_id/values' | head -c 300
```

- Expected output: `u_1` ကနေ `u_50` ထိ တန်ဖိုးတွေ မြင်ရမယ် — user 10,000 ဆိုရင် ဘာဖြစ်မလဲ စဉ်းစားပါ။
- lab ပြီးရင် stack ကို ရပ်ပါ။

```bash
docker compose down
```

- Expected output: container တွေ ရပ်သွားကြောင်း မြင်ရမယ်။
- Production read-only variant: Singapore server မှာ log volume ကိုပဲ တိုင်းပါ၊ ဘာမှ မပြောင်းပါနဲ့။

```bash
du -sh /var/log/* 2>/dev/null | sort -h | tail -5
```

- Expected output: အကြီးဆုံး log folder ၅ ခု မြင်ရမယ် — ဒါက မင်း retention တွက်ချက်မှုရဲ့ အစပဲ။

## Exam — Think Like Harry

- **Q1.** Company တစ်ခုက log တစ်နေ့ 20 GB ထွက်တယ်၊ Datadog bill က တစ်လ ပေါင် ၃,၀၀၀။ Loki microservice mode နဲ့ ပြောင်းသင့်လား။
- Answer: မလိုဘူး — 100 GB/day အောက်ဆို monolithic လုံလောက်တယ်။ microservice ခွဲတာက operational cost ပဲ တိုးစေမယ်။ အရင် monolithic + object storage နဲ့ စပြီး volume တက်လာမှ ခွဲ။
- **Q2.** Developer က Prometheus metric မှာ `subscription_key` ကို label တပ်ချင်တယ်၊ user အလိုက် usage ကြည့်ချင်လို့တဲ့။ ဘာပြောမလဲ။
- Answer: လုံးဝ မလုပ်နဲ့ — cardinality အကန့်အသတ်မရှိ ဖြစ်ပြီး Prometheus သေမယ်၊ အဲဒီ့အပြင် secret ကို metric ထဲ ထည့်တာ လုံခြုံရေး ပြဿနာ။ user အလိုက် usage ကို database / log field ထဲ သိမ်းပြီး aggregate လုပ်ပါ။
- **Q3.** Loki query က နှေးနေတယ်၊ `{app=~".+"} |= "error"` လို့ ရှာနေတာ။ ဘာမှားနေလဲ။
- Answer: label နဲ့ မကျဉ်းဘဲ stream အကုန် scan လုပ်နေတာ။ `level="error"` လို label တပ်ထားရင် `{app="xray", level="error"}` လို့ ရှာရုံနဲ့ မြန်သွားမယ်။ metadata indexing ရဲ့ trade-off ကို ဒီမှာ ပေးဆပ်နေရတာ။
- **Q4.** Alert က "CPU 80% ကျော်ရင်" လို့ ထားထားတယ်၊ တစ်ပတ်ကို အကြိမ် ၂၀ မြည်တယ်၊ ဘယ်သူမှ မကြည့်တော့ဘူး။ ပြင်နည်းက ဘာလဲ။
- Answer: user-facing signal ပြောင်းပါ — error rate၊ p99 latency၊ success rate ကို SLO အခြေခံ alert လုပ်ပါ။ CPU က dashboard မှာပဲ ထားပါ။ alert တိုင်းမှာ runbook ထည့်ပါ။
- **Q5.** Trace sampling ကို 1% ထားလိုက်တယ်၊ နောက်ပိုင်း error တစ်ခုကို လိုက်ရှာတော့ trace မရှိဘူး။ ဘာဖြစ်သွားတာလဲ။
- Answer: head-based sampling က error trace ကိုပါ sample out လုပ်လိုက်တာ။ tail-based sampling သုံးပြီး error နဲ့ နှေးတဲ့ trace ကို အကုန် သိမ်း၊ ပုံမှန်ကိုပဲ sample လုပ်ပါ။

## Checklist

- [ ] Log system ရဲ့ အပိုင်း ၃ ပိုင်း (agent, server, storage) ကို ရှင်းပြနိုင်တယ်
- [ ] Metadata indexing နဲ့ full-text indexing trade-off ကို ဂဏန်းနဲ့ ပြောနိုင်တယ်
- [ ] Distributor, ingester, compactor, querier တစ်ခုချင်းစီရဲ့ အလုပ်ကို သိတယ်
- [ ] LGTM stack မှာ ဘယ်ဟာက log, metric, trace, visualization လဲ ခွဲနိုင်တယ်
- [ ] Prometheus Operator CRD ၅ မျိုးရဲ့ ရည်ရွယ်ချက်ကို သိတယ်
- [ ] Label မှာ ဘာတပ်ရမယ်၊ ဘာမတပ်ရဘူး ဆိုတာ cardinality နဲ့ ရှင်းပြနိုင်တယ်
- [ ] ကိုယ့် log volume ကနေ storage cost ကို တွက်နိုင်တယ်
- [ ] Dashboard panel တိုင်းမှာ မေးခွန်းတစ်ခု ရှိရမယ်ဆိုတာ လက်တွေ့ သုံးနိုင်တယ်

## Sources and Further Reading

- [Article 44 — Loki theory and lab](https://harryyan.uk/article44.html)
- [Article 29 — The LGTM stack](https://harryyan.uk/article29.html)
- [Article 49 — Prometheus on Kubernetes](https://harryyan.uk/article49.html)
- [Harry Yan's book — The Journey to DevOps](https://leanpub.com/thejourneytodevops)
- Extension: Grafana Loki documentation — LogQL and label best practices
- Extension: OpenTelemetry documentation — traces, sampling, collector
- Extension: Prometheus documentation — recording rules and cardinality management
