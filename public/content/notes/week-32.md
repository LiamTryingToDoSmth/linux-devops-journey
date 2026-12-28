# Week 32 Notes — Observability — Prometheus, Grafana, Logs
2–8 Aug 2027 · CI/CD & Observability

## Goal
စနစ်ထဲမှာ ဘာဖြစ်နေလဲ မြင်ရအောင် လုပ်မယ်။ အပတ်ကုန်ရင် — ✅ dashboard ဆွဲတတ်၊ ✅ alert rule ရေးတတ်၊ ✅ log တစ်နေရာမှာ ရှာတတ်ရမယ်။

> ⚠️ Safety rule — Lab က **$1 lab VPS** ပေါ်မှာပဲ။ Grafana default password ကို ချက်ချင်း ပြောင်းပါ၊ lab ပြီးရင် stack ကို ရပ်ထားပါ။ RAM နည်းရင် retention တိုတို ထားပါ။

---

## Lesson 1 — Metrics: Prometheus Basics

**Observability ဆိုတာ** စနစ်ထဲမှာ ဘာဖြစ်နေလဲ အပြင်ကနေ ကြည့်ပြီး နားလည်နိုင်တာပဲ။ တိုင်သုံးတိုင် ရှိတယ် — **metrics** (နံပါတ်တွေ: CPU%, request အရေအတွက်)၊ **logs** (ဖြစ်ရပ် မှတ်တမ်း စာကြောင်းတွေ)၊ **traces** (request တစ်ခု ဖြတ်သွားတဲ့ လမ်းကြောင်း)။ ဒီအပတ်မှာ metrics နဲ့ logs ကို အဓိက သင်မယ်။ Week 5 မှာ `top` နဲ့ အခုလက်ရှိ ကြည့်ခဲ့တယ် — observability က အဲဒါကို **အချိန်နဲ့အမျှ မှတ်ထားပြီး** ပြန်ကြည့်လို့ရအောင် လုပ်တာပဲ။ "မနေ့ညက ဘာဖြစ်ခဲ့လဲ" ဆိုတဲ့ မေးခွန်းကို ဖြေလို့ရလာတယ်။

**Prometheus** က metrics စုတဲ့ tool ပဲ။ အလုပ်လုပ်ပုံက **pull model** — Prometheus က သတ်မှတ်ထားတဲ့ target တွေဆီကို ၁၅ စက္ကန့်တစ်ခါ သွားပြီး "နင် နံပါတ်တွေ ပေး" လို့ တောင်းတယ် (scrape လုပ်တယ်)။ Target တွေက `/metrics` endpoint မှာ စာသား ပုံစံနဲ့ နံပါတ်တွေ ပြန်ပေးတယ်။ Server ရဲ့ CPU/RAM/disk ကို ကြည့်ဖို့ **node_exporter** ဆိုတဲ့ program အသေးလေးကို server ပေါ် တင်ထားရတယ် — သူက OS နံပါတ်တွေကို /metrics အဖြစ် ထုတ်ပေးတယ်။

**Metric အမျိုးအစား အခြေခံ** — **Counter** က တက်ပဲ တက်တယ်၊ ဘယ်တော့မှ မကျဘူး (ဥပမာ request စုစုပေါင်း အရေအတွက်)။ **Gauge** က တက်လိုက် ကျလိုက် ဖြစ်တယ် (ဥပမာ လက်ရှိ RAM သုံးစွဲမှု၊ temperature)။ Counter ကို တိုက်ရိုက် ကြည့်တာ အဓိပ္ပာယ် မရှိဘူး — **rate** (တစ်စက္ကန့်ကို ဘယ်လောက် တက်လဲ) ကို တွက်ကြည့်ရတယ်။ ဒါက PromQL query မှာ `rate()` သုံးရတဲ့ အကြောင်းပဲ။

**Label တွေ** — metric တစ်ခုမှာ label တွေ တွဲထားလို့ရတယ်၊ ဥပမာ `http_requests_total{method="GET",status="200"}`။ Label နဲ့ ခွဲပြီး ကြည့်လို့ရတယ် (status 500 တွေပဲ ရေတွက်)။ ဒါပေမယ့် သတိ — label တန်ဖိုး အများကြီး ဖြစ်နိုင်တာမျိုး (user ID၊ email) ကို label အဖြစ် မသုံးရ၊ **cardinality** ပေါက်ကွဲပြီး Prometheus က RAM ကုန်သွားမယ်။ Label က အမျိုးအစား နည်းနည်းပဲ ရှိရမယ် (method၊ status၊ server နာမည် လိုမျိုး)။

**ကုန်ကျစရိတ်နဲ့ နေရာ သတိ** — Prometheus + Grafana က RAM စားတယ်။ $1 lab VPS (512MB–1GB) မှာ နှစ်ခုလုံး တင်ရင် နှေးနိုင်တယ် ဒါမှမဟုတ် OOM ဖြစ်နိုင်တယ်။ Lab အတွက် retention (data သိမ်းတဲ့ ကာလ) ကို တိုတို ထားပါ (၇ ရက်)၊ scrape interval ကို 30s ထားပါ။ Production မှာဆိုရင် monitoring ကို သီးခြား server မှာ ထားတာ ပုံမှန်ပဲ — production server ပျက်ရင် monitoring ကပါ ပျက်သွားရင် ဘာမှ မမြင်ရတော့ဘူး။

Real life case — Real life case — user တွေက ည ၈ နာရီတိုင်း လိုင်းကျတယ်လို့ ပြောတယ်။ `top` နဲ့ ကြည့်တဲ့ အချိန်မှာ ပုံမှန်ပဲ ဖြစ်နေတယ်။ Prometheus graph ကို ပြန်ကြည့်မှ ည ၈ နာရီတိုင်း CPU က 100% တက်ပြီး ၁၀ မိနစ် ကြာတာ တွေ့တယ် — cron job တစ်ခုက အဲဒီအချိန်မှာ run နေတာ။ **Metrics မှတ်တမ်း မရှိရင် ဒီလို ပုံစံ (pattern) ကို ဘယ်တော့မှ မတွေ့ဘူး။**

### Commands and Tasks

```bash
curl -s http://localhost:9100/metrics | head -20
```
node_exporter ရဲ့ metrics ကို ကြည့်တယ် (port 9100 က သူ့ default)။ Expected: `# HELP` / `# TYPE` မှတ်ချက်တွေနဲ့ နံပါတ် ကြောင်းတွေ အများကြီး။ Common failure: connection refused ဆိုရင် node_exporter မတင်ရသေးတာ ဒါမှမဟုတ် မ run တာ — Module 5 lab မှာ တင်မယ်။

- `curl -s` — တိတ်တိတ်လေး တောင်း
- `:9100/metrics` — node_exporter endpoint
- `| head -20` — အပေါ် ၂၀ ကြောင်းပဲ

```bash
curl -s http://localhost:9090/-/healthy
```
Prometheus ကိုယ်တိုင် အသက်ရှင်လား စစ်တယ် (port 9090)။ Expected: `Prometheus Server is Healthy.` Common failure: အဖြေ မလာရင် Prometheus container မ run တာ — `docker ps` နဲ့ `docker logs` စစ်ပါ။

- `:9090` — Prometheus port
- `/-/healthy` — health endpoint

```bash
up
```
PromQL query — target တွေ scrape အောင်လား ပြတယ် (1 = အောင်၊ 0 = fail)။ ဒါက terminal command မဟုတ်ဘူး၊ Prometheus web UI (http://203.0.113.10:9090 — ဥပမာ IP) ရဲ့ Graph tab မှာ ရိုက်ရတာ။ Expected: target တစ်ခုချင်းအတွက် 1။ Common failure: 0 ဖြစ်နေရင် target ကို ရောက်မရောက် စစ်ပါ (firewall/port)။

- `up` — target အသက်ရှင်လား (1/0)

```bash
rate(node_cpu_seconds_total{mode="idle"}[5m])
```
CPU idle rate ကို PromQL နဲ့ တွက်တယ် — counter ကို rate ပြောင်းတာ။ Expected: 0 နဲ့ 1 ကြား နံပါတ်တွေ (1 နီးရင် CPU အားနေတယ်)။ Common failure: data မရှိရင် scrape မအောင်သေးတာ — `up` query နဲ့ အရင် စစ်ပြီး မိနစ်အနည်းငယ် စောင့်ပါ။

- `rate(...[5m])` — ၅ မိနစ်အတွင်း တက်နှုန်း
- `mode="idle"` — idle CPU ပဲ ရွေး (label)

---

## Lesson 2 — Grafana Dashboards That Answer Questions

**Grafana** က metrics ကို graph/dashboard အဖြစ် ပြတဲ့ tool ပဲ။ Prometheus က data သိမ်းတယ်၊ Grafana က ပြတယ် — နှစ်ခု တွဲသုံးတာ ပုံမှန် ပုံစံပဲ။ Grafana မှာ **data source** အဖြစ် Prometheus ကို ချိတ်ပြီး panel တွေ ဆောက်တယ်။ Panel တစ်ခုက PromQL query တစ်ခုရဲ့ graph ပဲ။ Prerequisite — lab server မှာ Docker ရှိရမယ်၊ browser ကနေ Grafana UI (port 3000) ဖွင့်လို့ရရမယ်။ **သတိ — Grafana ကို internet ပေါ် password မပြောင်းဘဲ မဖွင့်ထားရ**၊ default admin/admin ကို ပထမဆုံး ဝင်တာနဲ့ ချက်ချင်း ပြောင်းပါ။

**Dashboard ကောင်းဆိုတာ မေးခွန်းကို ဖြေတယ်။** Panel အများကြီး ထည့်တာက ကောင်းတာ မဟုတ်ဘူး။ Server dashboard အတွက် အခြေခံ panel လေးခု — CPU%၊ RAM%၊ disk%၊ network traffic။ ဒါတွေက "server ကောင်းလား" ဆိုတဲ့ မေးခွန်းကို တစ်ချက်တည်း ဖြေတယ်။ App dashboard ဆိုရင် request rate၊ error rate၊ response time (RED method — Rate, Errors, Duration)။ **မေးခွန်းကနေ စပါ၊ graph ကနေ မစပါနဲ့။**

**USE method** — resource တိုင်းအတွက် Utilization (ဘယ်လောက် သုံးနေလဲ)၊ Saturation (တန်းစီ စောင့်နေရတာ ရှိလား — load average လိုမျိုး)၊ Errors။ CPU 90% သုံးနေတာ (utilization မြင့်) နဲ့ load average က core ထက် များနေတာ (saturation) က မတူဘူး — နှစ်ခုလုံး ကြည့်ရတယ်။ Week 5 က load average သင်ခန်းစာက ဒီနေရာမှာ ပြန်အသုံးဝင်တယ်။

**အချိန်အပိုင်းအခြား (time range) ရွေးတာ** — Grafana ရဲ့ အားသာချက်က အချိန်ကို နောက်ပြန်ရွှေ့ပြီး ကြည့်လို့ရတာပဲ။ "မနေ့ည ၈ နာရီမှာ ဘာဖြစ်ခဲ့လဲ" ဆိုရင် time range ကို အဲဒီအချိန်ကို ရွှေ့ပြီး panel အကုန်လုံးက အဲဒီအချိန်ကို ပြတယ်။ Incident ဖြစ်ရင် ပထမဆုံး လုပ်ရမှာက dashboard ကို incident အချိန်ကို ရွှေ့ပြီး ဘယ် graph က ထူးဆန်းနေလဲ ရှာတာပဲ။

**Dashboard ကို code အဖြစ် သိမ်းပါ** — Grafana dashboard ကို JSON အဖြစ် export လုပ်ပြီး git repo ထဲ သိမ်းလို့ရတယ်။ Server ပျက်ပြီး Grafana ပြန်တင်ရရင် dashboard တွေ ပြန်ရတယ်။ လက်နဲ့ click ပြီး ဆောက်ထားတာတွေက ပျောက်သွားတတ်တယ် — **အရေးကြီးတဲ့ dashboard ကို export လုပ်ပြီး commit လုပ်ထားပါ။** သူများဆောက်ထားတဲ့ dashboard တွေ (ဥပမာ Node Exporter Full) ကို import လုပ်လို့လည်း ရတယ် — အစကနေ ဆောက်စရာ မလိုဘူး။

Real life case — Real life case — incident ဖြစ်တိုင်း အဖွဲ့က dashboard မှာ panel ၅၀ ကြည့်ပြီး ရှုပ်နေတယ်။ နောက်ပိုင်းမှာ "server ကောင်းလား" dashboard ကို panel ၄ ခုတည်းနဲ့ ပြန်ဆောက်လိုက်တယ် — CPU၊ RAM၊ disk၊ error rate။ Incident မှာ ပထမဆုံး ဒီ dashboard ကို ကြည့်တယ်၊ တစ်ခုခု နီမှ အသေးစိတ် dashboard ကို သွားတယ်။ **နည်းနည်းနဲ့ ရှင်းရှင်းက များများနဲ့ ရှုပ်ရှုပ်ထက် ကောင်းတယ်။**

### Commands and Tasks

```bash
docker run -d --name grafana -p 3000:3000 grafana/grafana
```
Grafana ကို lab server ပေါ်မှာ စတယ်။ Expected: container တက်လာပြီး browser မှာ http://203.0.113.10:3000 (ဥပမာ IP — ကိုယ့် lab IP သုံးပါ) ဖွင့်ရင် login page ပေါ်တယ်။ Common failure: RAM မလောက်ရင် container က restart ဖြစ်နေမယ် — `docker logs grafana` စစ်ပါ။ ပထမဆုံး ဝင်ရင် admin password ကို ချက်ချင်း ပြောင်းပါ။

- `docker run -d --name grafana` — Grafana container စ
- `-p 3000:3000` — port 3000 ကနေ ဝင်

```bash
curl -s http://localhost:3000/api/health
```
Grafana အသက်ရှင်လား စစ်တယ်။ Expected: JSON ထဲမှာ `"database": "ok"` ပါတယ်။ Common failure: အဖြေ မလာရင် container မတက်သေးတာ — စက္ကန့် ၃၀ လောက် စောင့်ပြီး `docker logs grafana` ကြည့်ပါ။

- `:3000/api/health` — Grafana health endpoint

```bash
100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)
```
CPU သုံးစွဲမှု % ကို တွက်တဲ့ PromQL — Grafana panel မှာ ဒီ query ကို ထည့်တယ်။ အဓိပ္ပာယ်က 100% ထဲက idle % ကို နှုတ်တာ။ Expected: 0–100 ကြား နံပါတ်။ Common failure: node_exporter မရှိရင် data မပေါ်ဘူး — Module 5 မှာ အရင် တင်ပါ။

- `avg(rate(...idle...))` — idle ပျမ်းမျှ
- `100 - (... * 100)` — သုံးနေတဲ့ %

```bash
node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"} * 100
```
Disk လွတ်နေတဲ့ % ကို တွက်တဲ့ PromQL။ Expected: လွတ်နေတဲ့ ရာခိုင်နှုန်း — 20% အောက် ရောက်ရင် သတိထားရမယ်။ Common failure: mountpoint နာမည် မတူရင် data မပေါ်ဘူး — `df -h` နဲ့ စစ်ပါ။

- `avail / size * 100` — လွတ်နေတဲ့ %
- `mountpoint="/"` — root disk ပဲ

---

## Lesson 3 — Alerting, SLI and SLO

**Alert ဆိုတာ** metric က သတ်မှတ်ထားတဲ့ အခြေအနေ ရောက်ရင် လူကို အသိပေးတာပဲ။ Prometheus မှာ **alert rule** ရေးပြီး **Alertmanager** က notification ပို့တယ် (email၊ Telegram စသဖြင့်)။ ဒါပေမယ့် alert အများကြီး ထားတာက ကောင်းတာ မဟုတ်ဘူး — **alert fatigue** ဖြစ်တယ်၊ ခဏခဏ မြည်နေရင် လူက လျစ်လျူရှုလာပြီး တကယ့် အရေးကြီးတာကိုပါ လွတ်သွားတယ်။ စည်းကမ်း — **လူက ချက်ချင်း လုပ်စရာ ရှိမှသာ alert ပေး။**

**Cause ပေါ် alert မပေးဘဲ symptom ပေါ် ပေးပါ။** CPU 90% ဆိုတာ cause ဖြစ်နိုင်ပေမယ့် user က အဆင်ပြေနေရင် ချက်ချင်း လုပ်စရာ မရှိဘူး။ Error rate တက်နေတာ၊ site က အဖြေ မပြန်တာ — ဒါတွေက symptom၊ user ထိခိုက်နေတာ သေချာတယ်။ CPU alert ကို dashboard မှာ ကြည့်ဖို့ ထားပြီး၊ page (ချက်ချင်း အသိပေးတာ) ကိုတော့ user ထိခိုက်တဲ့ symptom အတွက်ပဲ ထားပါ။

**SLI / SLO ဆိုတာ** — SLI (Service Level Indicator) က တိုင်းတာတဲ့ နံပါတ် (ဥပမာ request အောင်မြင်နှုန်း %)။ SLO (Service Level Objective) က သတ်မှတ်ထားတဲ့ ပစ်မှတ် (ဥပမာ တစ်လအတွင်း 99.9% အောင်ရမယ်)။ 99.9% ဆိုတာ တစ်လမှာ ၄၃ မိနစ်လောက် ပျက်ခွင့် ရှိတယ် ဆိုတဲ့ အဓိပ္ပာယ်ပဲ — **error budget** လို့ ခေါ်တယ်။ Budget ကျန်သေးရင် feature အသစ် တင်လို့ရတယ်၊ budget ကုန်သွားရင် တည်ငြိမ်မှုကို အရင် ပြင်ရတယ်။ 100% ပစ်မှတ်က လက်တွေ့ မကျဘူး — ကုန်ကျစရိတ် အရမ်းများတယ်။

**Alert rule ရေးနည်း အခြေခံ** — expression (PromQL)၊ `for` (ဘယ်လောက်ကြာ ဆက်ဖြစ်နေမှ alert ပေးမလဲ)၊ severity label၊ annotation (လူဖတ်ဖို့ ရှင်းပြချက်)။ `for: 5m` ထားတာက ခဏတာ တက်သွားတဲ့ spike ကြောင့် alert မမြည်အောင် ကာကွယ်တယ်။ Annotation မှာ "ဘာဖြစ်နေလဲ၊ ဘာလုပ်ရမလဲ" ကို ရေးထားပါ — ညသန်းခေါင် alert ရတဲ့သူက စဉ်းစားစရာ မလိုဘဲ လုပ်လို့ရအောင်။

**Alert ကို စမ်းပါ** — alert rule ရေးပြီးရင် တမင် အခြေအနေ ဖန်တီးပြီး notification တကယ် ရောက်လား စမ်းပါ (ဥပမာ lab မှာ disk ပြည့်အောင် လုပ်တာ မဟုတ်ဘဲ threshold ကို ခဏ လျှော့ပြီး စမ်းတာ)။ မစမ်းထားတဲ့ alert က တကယ် လိုတဲ့အချိန်မှာ အလုပ်မလုပ်တာ ဖြစ်တတ်တယ်။ Notification channel (Telegram bot စသဖြင့်) ဆောက်ရင် token ကို secret အဖြစ် ထားပါ — file ထဲ မရေးရ (Week 30 သင်ခန်းစာ)။

Real life case — Real life case — အဖွဲ့တစ်ခုမှာ alert ၂၀၀ ရှိပြီး တစ်နေ့ကို ၅၀ ကြိမ်လောက် မြည်နေတယ်။ လူတွေက အကုန် လျစ်လျူရှုထားတယ်။ တကယ့် outage ဖြစ်တဲ့အခါ alert က မြည်ပေမယ့် ဘယ်သူမှ မကြည့်ဘူး — user တွေက အရင် ပြောမှ သိတယ်။ နောက်ပိုင်းမှာ alert ကို user ထိခိုက်တဲ့ symptom ၅ ခုတည်းကို လျှော့လိုက်မှ alert မြည်ရင် လူတွေ တကယ် ကြည့်လာတယ်။ **Alert နည်းနည်းနဲ့ အဓိပ္ပာယ်ရှိရှိက အများကြီးထက် ကောင်းတယ်။**

### Commands and Tasks

```bash
- alert: HighErrorRate
  expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
  for: 5m
```
Alert rule ဥပမာ — 5xx error rate က ၅ မိနစ် ဆက်တိုက် မြင့်နေရင် alert ပေးတယ်။ ဒါက Prometheus rule file (YAML) ထဲ ရေးရတာ။ Common failure: indentation မှားရင် Prometheus က rule ကို မဖတ်ဘူး — log မှာ error ပြတယ်။

- `alert: HighErrorRate` — alert နာမည်
- `expr:` — PromQL အခြေအနေ
- `for: 5m` — ၅ မိနစ် ဆက်ဖြစ်မှ မြည်

```bash
curl -s http://localhost:9090/api/v1/alerts | head -c 500
```
လက်ရှိ alert အခြေအနေကို Prometheus API ကနေ ကြည့်တယ်။ Expected: JSON ထဲမှာ alert စာရင်း (မရှိရင် အလွတ်)။ Common failure: rule file ကို Prometheus config မှာ မညွှန်းထားရင် alert တွေ ဘယ်တော့မှ မပေါ်ဘူး — `rule_files:` ကို စစ်ပါ။

- `/api/v1/alerts` — alert API
- `head -c 500` — အစ ၅၀၀ လုံးပဲ

```bash
curl -s http://localhost:9093/-/healthy
```
Alertmanager အသက်ရှင်လား စစ်တယ် (port 9093)။ Expected: `OK`။ Common failure: Alertmanager မတင်ရသေးရင် alert က Prometheus ထဲမှာပဲ ပေါ်ပြီး notification မရောက်ဘူး — lab မှာ အရင် Prometheus UI မှာ alert ပေါ်တာကို အတည်ပြုပါ၊ notification က နောက်မှ ချိတ်လို့ရတယ်။

- `:9093` — Alertmanager port
- `/-/healthy` — health endpoint

```bash
sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m])) * 100
```
Error rate % ကို တွက်တဲ့ PromQL — SLI အဖြစ် သုံးလို့ရတယ်။ Expected: error ရာခိုင်နှုန်း။ Common failure: http_requests_total metric မရှိရင် (app က မထုတ်ရင်) data မပေါ်ဘူး — အဲဒါဆိုရင် nginx exporter ဒါမှမဟုတ် blackbox exporter (site အသက်ရှင်လား အပြင်က စစ်တာ) သုံးပါ။

- `5.. error rate / စုစုပေါင်း rate` — error အချိုး
- `* 100` — ရာခိုင်နှုန်း ပြောင်း

---

## Lesson 4 — Centralised Logs: Loki and ELK Concepts

**Log ပြဿနာ** — server တစ်လုံးတည်းဆိုရင် `journalctl` နဲ့ log file တွေ ကြည့်လို့ရတယ် (အရင်အပတ်တွေ)။ ဒါပေမယ့် server ၁၀ လုံး ဖြစ်လာရင် တစ်ခုချင်း SSH ဝင်ပြီး ရှာရတာ မဖြစ်နိုင်တော့ဘူး။ Server ပျက်သွားရင် သူ့ log တွေပါ ပျောက်သွားတယ် — အကြောင်းရင်း ရှာစရာ မရှိတော့ဘူး။ **Centralised logging** ဆိုတာ server အကုန်လုံးရဲ့ log ကို တစ်နေရာတည်းမှာ စုပြီး ရှာလို့ရအောင် လုပ်တာပဲ။

**Loki** က Grafana အဖွဲ့က ထုတ်တဲ့ log စနစ်ပဲ — Prometheus နဲ့ တွဲသုံးဖို့ ဒီဇိုင်းလုပ်ထားတယ်။ အထူးခြားဆုံးက log စာသားအပြည့်ကို index မလုပ်ဘဲ **label တွေကိုပဲ index လုပ်တယ်** (server နာမည်၊ app နာမည် လိုမျိုး) — ဒါကြောင့် ပေါ့ပြီး စျေးသက်သာတယ်၊ lab VPS မှာတောင် run လို့ရတယ်။ Log ပို့ဖို့ **Promtail** (ဒါမှမဟုတ် Grafana Alloy) ဆိုတဲ့ agent အသေးလေးကို server တိုင်းမှာ တင်ထားရတယ်။ Grafana ထဲမှာပဲ metric graph နဲ့ log ကို တစ်နေရာတည်း ကြည့်လို့ရတယ် — error rate တက်တဲ့ အချိန်ကို click လုပ်ပြီး အဲဒီအချိန်က log တွေကို တန်းကြည့်လို့ရတယ်။

**ELK stack** (Elasticsearch + Logstash + Kibana) က နောက်တစ်မျိုး — log စာသားအပြည့်ကို index လုပ်လို့ ရှာရတာ အားကောင်းတယ်၊ ဒါပေမယ့် RAM/disk အများကြီး စားတယ်။ Lab VPS အသေးမှာ ELK တင်ရင် RAM ကုန်သွားမယ် — **lab အတွက် Loki က သင့်တော်တယ်**၊ ELK က concept အနေနဲ့ သိထားရင် လုံလောက်တယ်။ ရွေးချယ်မှုက scale နဲ့ ကုန်ကျစရိတ်ပေါ် မူတည်တယ် — log နည်းရင် Loki၊ log အများကြီးနဲ့ ရှာဖွေမှု အားကောင်းဖို့ လိုရင် ELK။

**Structured logging** — log ကို လူဖတ်ဖို့ စာကြောင်းအနေနဲ့ မဟုတ်ဘဲ JSON ပုံစံနဲ့ ထုတ်တာပဲ၊ ဥပမာ `{"level":"error","msg":"db timeout","user_id":123}`။ ဒါဆိုရင် level=error တွေပဲ စစ်ထုတ်တာ၊ user တစ်ယောက်ရဲ့ log တွေ ရှာတာ လွယ်တယ်။ Log level တွေ — DEBUG (အသေးစိတ်)၊ INFO (ပုံမှန်)၊ WARN (သတိထား)၊ ERROR (ပျက်)။ Production မှာ DEBUG ကို အမြဲ မဖွင့်ထားရ — log များပြီး disk ပြည့်တယ်၊ performance ကျတယ်။

**Log ထဲ secret မထည့်ရ** — password၊ token၊ user ရဲ့ ကိုယ်ရေးအချက်အလက်တွေကို log ထဲ ရေးမိရင် log ကို မြင်တဲ့သူ အကုန် မြင်သွားတယ်။ Centralised log ဆိုရင် ပိုတောင် အန္တရာယ်ရှိတယ် — တစ်နေရာတည်းမှာ အကုန် စုနေလို့။ Log retention (ဘယ်လောက်ကြာ သိမ်းမလဲ) ကိုလည်း သတ်မှတ်ထားပါ — မသတ်မှတ်ရင် disk ပြည့်ပြီး server ပျက်တယ်။ Lab မှာ ၇ ရက် လုံလောက်တယ်။

Real life case — Real life case — server ၅ လုံးမှာ app run နေပြီး error က တစ်လုံးတည်းမှာ ဖြစ်နေတယ်။ Centralised log မရှိတုန်းက အဖွဲ့က server တစ်ခုချင်း SSH ဝင်ပြီး ရှာရတာ ၁ နာရီ ကြာတယ်။ Loki တင်ပြီးနောက်မှာ Grafana မှာ `{app="myapp"} |= "error"` လို့ ရှာလိုက်ရုံနဲ့ ဘယ် server မှာ ဘာဖြစ်နေလဲ စက္ကန့်ပိုင်းအတွင်း တွေ့တယ်။ **Log ကို တစ်နေရာမှာ ရှာလို့ရတာက incident အချိန်ကို အများကြီး လျှော့ပေးတယ်။**

### Commands and Tasks

```bash
journalctl -u nginx --since "1 hour ago" --no-pager | tail -20
```
ဒီ server တစ်ခုတည်းရဲ့ nginx log ကို ပြီးခဲ့တဲ့ ၁ နာရီ ကြည့်တယ် — centralised မရှိခင် နည်းလမ်း။ Expected: log ကြောင်းတွေ။ Common failure: unit နာမည် မှားရင် ဘာမှ မထွက်ဘူး — `systemctl list-units` နဲ့ စစ်ပါ။

- `journalctl -u nginx` — nginx service log
- `--since "1 hour ago"` — အချိန် ကန့်သတ်

```bash
{app="myapp"} |= "error"
```
Loki query (LogQL) — myapp ရဲ့ log ထဲက error ပါတဲ့ ကြောင်းတွေ ရှာတယ်။ Grafana Explore tab မှာ Loki data source ရွေးပြီး ရိုက်ရတာ။ Expected: error log ကြောင်းတွေ အချိန်နဲ့တကွ။ Common failure: label နာမည် (app) က Promtail config နဲ့ မကိုက်ရင် ဘာမှ မထွက်ဘူး — label စာရင်းကို Grafana မှာ အရင် ကြည့်ပါ။

- `{app="myapp"}` — label နဲ့ ရွေး
- `|= "error"` — error စာသား ပါတာ ရှာ

```bash
curl -s http://localhost:3100/ready
```
Loki အသက်ရှင်လား စစ်တယ် (port 3100)။ Expected: `ready`။ Common failure: အဖြေ မလာရင် Loki container မ run တာ — `docker logs loki` စစ်ပါ။

- `:3100/ready` — Loki ready endpoint

```bash
du -sh /var/log/* | sort -h | tail -5
```
Log folder တွေ ဘယ်လောက် ကြီးနေလဲ ကြည့်တယ် — disk ပြည့်တဲ့ အကြောင်း ရှာတာ။ Expected: အကြီးဆုံး log တွေ အောက်ဆုံးမှာ။ Common failure: permission error ထွက်ရင် `sudo` ထည့်ပါ။ Log ကြီးနေရင် retention/logrotate ကို စစ်ပါ။

- `du -sh` — folder အရွယ်အစား
- `sort -h | tail -5` — အကြီးဆုံး ၅ ခု

---

## Lesson 5 — Guided Lab: Prometheus and Grafana Stack

ဒီ lab မှာ **Prometheus + node_exporter + Grafana** ကို $1 lab VPS ပေါ်မှာ Docker Compose နဲ့ တင်ပြီး dashboard တစ်ခုနဲ့ alert တစ်ခု ဆောက်မယ်။ လိုအပ်တာ — lab server မှာ Docker + Compose (အရင်အပတ်တွေ)၊ browser ကနေ lab server port 3000/9090 ဖွင့်လို့ရတာ။ **RAM သတိ** — lab VPS က 512MB ပဲ ရှိရင် သုံးခုလုံး တစ်ပြိုင်တည်း run ရင် နှေးနိုင်တယ်။ Retention ကို ၇ ရက်၊ scrape interval 30s ထားပါ။ မရရင် Grafana ကို ကိုယ့်ကွန်ပျူတာမှာ run ပြီး Prometheus ကိုပဲ lab မှာ ထားတဲ့ နည်းလည်း ရတယ်။ **Grafana/Prometheus ကို internet ပေါ် password မပြောင်းဘဲ၊ firewall မကန့်သတ်ဘဲ မဖွင့်ထားရ** — lab ပြီးရင် stack ကို ရပ်ထားပါ။

**Step 1 — Compose file ရေး။** Service သုံးခု — prometheus (port 9090)၊ node-exporter (port 9100)၊ grafana (port 3000)။ Prometheus config file (`prometheus.yml`) မှာ scrape target အဖြစ် node-exporter:9100 ကို ညွှန်းပါ (container နာမည်နဲ့ ချိတ်တာ — Compose network ထဲမှာ နာမည်နဲ့ ရှာလို့ရတယ်)။ Data ကို volume ထဲ သိမ်းပါ — container restart လုပ်ရင် graph မပျောက်အောင်။

**Step 2 — Stack ကို စ ပြီး စစ်။** `docker compose up -d` လုပ်ပြီး Prometheus UI မှာ Status → Targets ကြည့်ပါ — node-exporter က UP (အစိမ်း) ဖြစ်ရမယ်။ DOWN ဖြစ်နေရင် config ထဲက target နာမည်/port မှားနေတာ — `docker logs` ကြည့်ပါ။ Grafana မှာ ပထမဆုံး ဝင်ပြီး admin password ပြောင်းပါ၊ data source အဖြစ် Prometheus (http://prometheus:9090) ချိတ်ပါ။

**Step 3 — Dashboard ဆောက်။** Panel လေးခု ဆောက်ပါ — CPU% (Module 2 query)၊ RAM%၊ disk လွတ် %၊ network traffic။ ဒါမှမဟုတ် Node Exporter Full dashboard ကို import လုပ်ပြီး panel တွေ ဘယ်လို ဆောက်ထားလဲ လေ့လာပါ။ ပြီးရင် lab server မှာ `yes > /dev/null &` နဲ့ CPU dummy စပြီး (Week 5 lab — **lab မှာပဲ**) dashboard မှာ CPU graph တက်လာတာ ကြည့်ပါ၊ ပြီးရင် dummy ကို kill လုပ်ပါ။ Graph က တကယ့် အဖြစ်အပျက်ကို ပြတာ ကိုယ်တိုင် မြင်ရမယ်။

**Step 4 — Alert တစ်ခု ဆောက်ပြီး စမ်း။** Disk လွတ် % က 20% အောက် ရောက်ရင် alert ပေးတဲ့ rule ရေးပါ။ စမ်းဖို့ threshold ကို ခဏ မြှင့်ပြီး (ဥပမာ 99% အောက်) alert က Prometheus UI မှာ firing ဖြစ်လာတာ ကြည့်ပါ၊ ပြီးရင် threshold ကို ပြန်ချပါ။ Dashboard ကို JSON export လုပ်ပြီး linux-notes repo ထဲ commit လုပ်ပါ — password/token တွေ မပါတာ သေချာစစ်ပါ။ Lab ပြီးရင် `docker compose down` နဲ့ stack ကို ရပ်ထားပါ (RAM ပြန်လွတ်အောင်)။

Real life case — Real life case — ဒီ stack က ကိုယ့် VPN server အတွက် တကယ် သုံးလို့ရတယ် — CPU/RAM/disk graph နဲ့ disk ပြည့်ခါနီး alert က server ပျက်ခင် ကြိုသိစေတယ်။ ဒါပေမယ့် production server ပေါ်မှာပဲ monitoring တင်ရင် server ပျက်တဲ့အခါ monitoring ကပါ ပျက်တယ် — အကောင်းဆုံးက သီးခြား နေရာမှာ ထားတာ။ အရင် lab မှာ ကျွမ်းအောင် လေ့ကျင့်ပါ။

### Commands and Tasks

```bash
docker compose up -d
```
Prometheus + node-exporter + Grafana stack ကို lab server မှာ စတယ် (compose file ရှိတဲ့ folder ထဲမှာ run ရမယ်)။ Expected: container သုံးခု တက်လာတယ်။ Common failure: port သုံးနေပြီးသားဆိုရင် error ပြတယ် — `docker ps` နဲ့ စစ်ပြီး port ပြောင်းပါ။ RAM မလောက်ရင် container restart ဖြစ်နေမယ်။

- `docker compose up` — stack စ
- `-d` — background မှာ

```bash
docker compose ps
```
Stack ရဲ့ container တွေ အခြေအနေ ကြည့်တယ်။ Expected: သုံးခုလုံး Up ဖြစ်နေတယ်။ Common failure: တစ်ခုက Restarting ဖြစ်နေရင် `docker compose logs <service>` နဲ့ အကြောင်း ကြည့်ပါ။

- `docker compose ps` — stack အခြေအနေ

```bash
curl -s http://localhost:9090/api/v1/targets | grep -o '"health":"[^"]*"'
```
Prometheus target တွေ UP လား စစ်တယ်။ Expected: `"health":"up"`။ Common failure: down ဖြစ်နေရင် prometheus.yml ထဲက target နာမည်/port စစ်ပါ — container နာမည်က compose service နာမည်နဲ့ တူရမယ်။

- `/api/v1/targets` — target စာရင်း API
- `grep -o health` — health တန်ဖိုးပဲ ထုတ်

```bash
docker compose down
```
Lab ပြီးရင် stack ကို ရပ်တယ် — RAM ပြန်လွတ်ပြီး port တွေ ပိတ်သွားတယ်။ Expected: container တွေ ရပ်ပြီး ဖျက်သွားတယ်၊ volume ထဲက data က ကျန်တယ်။ Common failure: data ပါ ဖျက်ချင်ရင် `down -v` — ဒါပေမယ့် graph history အကုန် ပျောက်မယ် ဆိုတာ သိထားပါ။

- `docker compose down` — stack ရပ် + container ဖျက်

---

## Exam Cases

> Case: site နှေးနေတယ်လို့ user ပြောတယ်၊ server တွေက ပုံမှန်ပြနေတယ်။ ဘာတွေ ကြည့်မလဲ။

Server metric ပုံမှန်ဆိုရင် ပြဿနာက တခြားနေရာမှာ ဖြစ်နိုင်တယ် — network/DNS၊ database၊ တခြား region က user တွေ၊ response time ကို user ဘက်က တိုင်းထားတာ ရှိလား စဉ်းစားပါ။ အချိန်ပုံစံ (ဘယ်အချိန်တွေ နှေးလဲ) နဲ့ error rate ကို ကြည့်ပါ။

> Case: alert တွေ တစ်နေ့ကို ၅၀ ကြိမ် မြည်နေပြီး အဖွဲ့က လျစ်လျူရှုထားတယ်။ ဘာပြင်ရမလဲ?

Alert fatigue အကြောင်း စဉ်းစားပါ။ Cause alert တွေကို symptom alert ပြောင်းတာ၊ for duration ထည့်တာ၊ လူ လုပ်စရာ မရှိတဲ့ alert တွေ ဖျက်တာ စဉ်းစားပါ။

> Case: disk ပြည့်ပြီး server ပျက်သွားတယ်၊ ဘာမှ ကြိုမသိလိုက်ဘူး။ ဘယ် metric/alert က ကာကွယ်ပေးခဲ့မလဲ?

Disk လွတ် % metric နဲ့ threshold alert စဉ်းစားပါ။ Log retention မရှိတာ၊ dashboard မှာ disk panel မရှိတာ စဉ်းစားပါ။

---

## Cheat Sheet
```bash
curl -s http://localhost:9100/metrics | head -20   # node_exporter metrics ကြည့်
curl -s http://localhost:9090/-/healthy   # Prometheus အသက်ရှင်လား
curl -s http://localhost:3000/api/health   # Grafana အသက်ရှင်လား
curl -s http://localhost:3100/ready   # Loki အသက်ရှင်လား
up   # PromQL: target UP လား (1/0)
rate(node_cpu_seconds_total{mode="idle"}[5m])   # PromQL: CPU idle rate
docker compose up -d   # Monitoring stack စ
docker compose ps   # Stack အခြေအနေ
docker compose down   # Stack ရပ် (lab ပြီးရင်)
journalctl -u nginx --since "1 hour ago" --no-pager | tail -20   # Service log ကြည့်
{app="myapp"} |= "error"   # LogQL: error log ရှာ (Grafana)
du -sh /var/log/* | sort -h | tail -5   # Log အရွယ်အစား စစ်
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Observability in Depth — Metrics, Logs, Traces](#/deep/observability)** — Average က လိမ်တတ်တယ်၊ percentile က အမှန်ပြောတယ်။ Monitoring ကို အရင်မရှိဘဲ automation လုပ်တာက မျက်စိမှိတ် မောင်းတာနဲ့ တူတယ်။
