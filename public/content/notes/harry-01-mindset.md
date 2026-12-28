# Module 1 — Think Like Harry: The DevOps Mindset

> Harry Yan Track · Module 1 of 18 · Sources: Harry Yan blog [article 59](https://harryyan.uk/article59.html), [article 50](https://harryyan.uk/article50.html), [article 24](https://harryyan.uk/article24.html) + *The Journey to DevOps* preface framing (Leanpub, US$16; free sample is table of contents + preface only) · Extension material marked where blog doesn't cover.

## Why This Module Exists

Tool စာရင်းကနေ စရင် DevOps ကို ဘယ်တော့မှ နားလည်မှာ မဟုတ်ဘူး။ Kubernetes, Terraform, Prometheus, Argo CD — နာမည်တွေ အများကြီး မြင်ပြီး "ဒါတွေ အကုန် တတ်မှ DevOps engineer ဖြစ်မှာလား" လို့ မေးမိတာ သဘာဝကျတယ်။ Harry Yan ရဲ့ အဖြေက ပြောင်းပြန်ပဲ — tool တွေက အကြောင်းရင်း မဟုတ်ဘူး၊ ရလဒ်ပဲ။ အရင်ဆုံး ပြဿနာတစ်ခု ရှိခဲ့တယ်၊ အဲဒီပြဿနာကို ဖြေရှင်းဖို့ စဉ်းစားပုံ ပြောင်းခဲ့တယ်၊ ပြီးမှ အဲဒီစဉ်းစားပုံကို အကောင်အထည်ဖော်ဖို့ tool တွေ ပေါ်လာတာ။

ဒီ module က အဲဒီစဉ်းစားပုံကို အရင် တည်ဆောက်ပေးမယ်။ နောက် module တွေမှာ tool တစ်ခုချင်းစီ လေ့လာတဲ့အခါ "ဒီ tool က ဘာပြဿနာကို ဖြေရှင်းတာလဲ၊ ငါ့မှာ အဲဒီပြဿနာ ရှိလား" လို့ မေးတတ်လာမယ်။ အဲဒီမေးခွန်း မေးတတ်တာကိုက junior နဲ့ engineer ကွာခြားချက်ပဲ။

Harry ရဲ့ စာအုပ် *The Journey to DevOps* ရဲ့ preface မှာ သူ့ခရီးကို လူတွေကနေ စတယ် — technology ကနေ မစဘူး။ အကျဉ်းချုပ် paraphrase လုပ်ရရင် သူ့အမြင်က ဒီလိုပါ — DevOps ဆိုတာ automation, measurability (တိုင်းတာနိုင်မှု), collaboration, culture ဆိုတဲ့ အရာတွေ စုပေါင်းထားတာ ဖြစ်ပြီး အဲဒါတွေ အားလုံးရဲ့ အခြေခံက လူတွေပဲ။ Tool ဝယ်ထည့်ရုံနဲ့ culture မပြောင်းဘူး။

Preface ထဲက ပုံပြင်တစ်ပုဒ်က မှတ်မိလွယ်တယ် — သောကြာနေ့ deploy လုပ်ရမှာကို ကြောက်တဲ့ အဖွဲ့အကြောင်း။ Release တစ်ခါလုပ်ရင် တစ်လလောက် ကြာပြီး deploy နေ့ဆိုရင် လူတိုင်း စိတ်ဖိစီးနေရတဲ့ အခြေအနေကနေ၊ တဖြည်းဖြည်း နေ့တိုင်း release လုပ်နိုင်တဲ့ အခြေအနေအထိ ရောက်သွားတဲ့ ပြောင်းလဲမှုပါ။ အဓိက သင်ခန်းစာက "မြန်မြန် deploy လုပ်ပါ" မဟုတ်ဘူး — deploy လုပ်တာကို ကြောက်စရာ အဖြစ်ကနေ ပုံမှန် အလုပ်တစ်ခု ဖြစ်အောင် system ကို ပြန်ဒီဇိုင်းလုပ်လိုက်တာပဲ။ ကြောက်နေရသေးတယ်ဆိုရင် system က မပြည့်စုံသေးဘူးလို့ အဓိပ္ပာယ်ရတယ်။

William အတွက် ဒါက တိုက်ရိုက် သက်ဆိုင်တယ်။ မင်းက Safe Route VPN ကို Singapore Vultr server ပေါ်မှာ run နေပြီး Cloudflare Workers နဲ့ 3x-ui panel တွေ သုံးနေတယ်။ User တကယ် ရှိနေပြီ။ ဆိုလိုတာက မင်းက "လေ့လာနေတဲ့ ကျောင်းသား" သက်သက် မဟုတ်တော့ဘူး — production service တစ်ခုရဲ့ operator ဖြစ်နေပြီ။ ဒီ module က မင်းလုပ်နေတာတွေကို နာမည်တပ်ပေးပြီး နောက်တစ်ဆင့် ဘယ်လိုတွေးရမလဲ ပြပေးမယ်။

## How Harry Sees It

Harry ရဲ့ decision framework ကို အချက်ငါးချက်နဲ့ ချုပ်လို့ရတယ်။

**1. Principles over tools.** Tool က ပြောင်းလဲနေမယ်၊ principle က ကြာရှည်ခံတယ်။ "Prometheus သုံးရမယ်" ဆိုတာ principle မဟုတ်ဘူး။ "System ရဲ့ အခြေအနေကို အချိန်တိုင်း တိုင်းတာနိုင်ရမယ်" ဆိုတာမှ principle။ Prometheus ပျောက်သွားရင်တောင် principle က ကျန်နေပြီး အစားထိုး tool ကို ရွေးနိုင်မယ်။

**2. Operate software with software.** Harry ရဲ့ အဓိက အယူအဆကို သူ့စကားအတိုင်း တစ်ကြောင်းတည်း ကိုးကားရရင် — "operate software with software" ပဲ။ Software ရေးပြီး အသက်မွေးတဲ့ industry က software ကို run တဲ့ အပိုင်းကိုကျမှ လက်နဲ့ manual လုပ်နေတာ မကိုက်ညီဘူး။ Operation ကိုလည်း software နဲ့ပဲ လုပ်ရမယ်။

**3. Shared goal, not opposing goals.** Developer က feature အသစ် မြန်မြန်ထုတ်ချင်တယ်၊ operator က system မပျက်စေချင်ဘူး။ ဒီရည်မှန်းချက်နှစ်ခု ဆန့်ကျင်နေသရွေ့ အဖွဲ့က နှေးနေမယ်။ နှစ်ဖက်လုံး လက်ခံနိုင်တဲ့ ကိန်းဂဏန်း တစ်ခုတည်း (SLO) ထားပြီး အဲဒီအပေါ်မှာ သဘောတူရမယ်။

**4. People first.** Automation က လူကို အစားထိုးဖို့ မဟုတ်ဘူး၊ လူကို ပျင်းစရာ၊ အမှားများတဲ့ အလုပ်ကနေ လွတ်မြောက်စေဖို့။ Culture မပြောင်းဘဲ tool ထည့်ရင် tool က အသုံးမဝင်ဘူး။

**5. Keep going.** ဒါက article 50 ရဲ့ အနှစ်ချုပ်ပဲ။ Talent ထက် မရပ်လိုက်တာက ပိုအရေးကြီးတယ်။ အောက်မှာ သူ့ပုံပြင်ကို အသေးစိတ် ပြောမယ်။

ဒီငါးချက်ကို မှတ်ထားပါ။ နောက် module တိုင်းမှာ "Harry ဆိုရင် ဒီနေရာမှာ ဘယ်အချက်နဲ့ ဆုံးဖြတ်မလဲ" လို့ ပြန်မေးကြည့်ရမယ်။

## Theory in Depth

### The Old Split: Write It, Throw It Over the Wall

ရှေးက model က ဒီလိုပါ — developer တွေ software ရေးတယ်၊ QA စစ်တယ်၊ ပြီးရင် Linux admin တွေဆီ လွှဲပေးလိုက်တယ်။ Admin တွေက ဆက် run ပေးရတယ်။ Software က "တစ်ခါရေး၊ အကြိမ်ကြိမ်ဖတ်၊ တစ်သက်လုံးသုံး" ဆိုတဲ့ သဘောရှိလို့ ရေးတဲ့ အဆင့်ကိုပဲ အာရုံအစိုက်ဆုံး ဖြစ်ခဲ့တယ်။

VM သုံးခု၊ software နှစ်မျိုး၊ database သုံးလုံး၊ load balancer တစ်ခုပဲ ရှိတဲ့ organization မှာတော့ ဒီ model က ပြဿနာ မရှိဘူး။ ဒါပေမယ့် software ဒါဇင်ချီ၊ user သန်းချီ ဖြစ်လာတဲ့အခါ —

- ရေးတဲ့သူနဲ့ run တဲ့သူ ရည်မှန်းချက် မတူတော့ဘူး။ Developer ကို feature များများ ထုတ်နိုင်လေ တော်လေလို့ ချီးကျူးတယ်။ Operator ကို failure လုံးဝ မရှိလေ တော်လေလို့ ချီးကျူးတယ်။ ဒီနှစ်ခုက တိုက်ရိုက် ဆန့်ကျင်နေတယ် — feature အသစ်တိုင်းက failure ဖြစ်နိုင်ခြေကို တိုးစေတယ်။
- ပြဿနာ ဖြစ်လာရင် တစ်ဖက်က တစ်ဖက်ကို လက်ညှိုးထိုးတယ်။ "Code က ကောင်းတယ်၊ server က နှေးတာ" / "Server က ကောင်းတယ်၊ code က bug ပါတာ"။
- Knowledge က လူတွေဆီမှာပဲ ရှိနေတယ်။ Admin တစ်ယောက် ခွင့်ယူသွားရင် deploy လုပ်လို့ မရတော့ဘူး။

William ရဲ့ အခြေအနေနဲ့ နှိုင်းကြည့်ပါ — မင်းက developer လည်း မင်းပဲ၊ operator လည်း မင်းပဲ။ ဆိုတော့ "wall" က မင်းခေါင်းထဲမှာပဲ ရှိတယ်။ ဒါပေမယ့် ပြဿနာက တူတူပဲ — feature အသစ် ထည့်ချင်တဲ့ စိတ်နဲ့ "user တွေ ပြတ်ကျသွားမလား" ဆိုတဲ့ ကြောက်စိတ် ဆန့်ကျင်နေတာ။ အဲဒီဆန့်ကျင်မှုကို စိတ်ခံစားချက်နဲ့ မဆုံးဖြတ်ဘဲ ကိန်းဂဏန်းနဲ့ ဆုံးဖြတ်ဖို့ လိုတယ်။ အဲဒါက နောက် section ပဲ။

### SLA, SLO, and the Error Budget

ဒီသုံးခုကို တိတိကျကျ ခွဲသိရမယ်။

- **SLA (Service Level Agreement)** — customer ကို ကတိပေးထားတဲ့ ကိန်းဂဏန်း။ ဥပမာ "တစ်လကို uptime 99.9% အာမခံတယ်"။ မပြည့်ရင် ပိုက်ဆံ ပြန်အမ်းရတာ၊ penalty ပေးရတာ ရှိတယ်။ ဒါက စီးပွားရေး ကတိကဝတ်။
- **SLO (Service Level Objective)** — အတွင်းပိုင်း ရည်မှန်းချက်။ SLA ထက် နည်းနည်း ပိုတင်းကျပ်အောင် ထားတယ်။ ဥပမာ SLA က 99.9% ဆိုရင် SLO ကို 99.95% ထားတယ်။ ဒီ buffer ကြောင့် SLO ကို နည်းနည်း ကျော်သွားရင်တောင် SLA မထိသေးဘူး။
- **Error budget** — 100% ထဲက SLO ကို နှုတ်လိုက်ရင် ကျန်တာ။ SLO 99.95% ဆိုရင် error budget က 0.05%။ ဒါက "အမှားလုပ်ခွင့် ရှိတဲ့ ပမာဏ" ပဲ။

ကိန်းဂဏန်းနဲ့ ကြည့်ကြရအောင်။ တစ်လမှာ မိနစ် 43,200 ရှိတယ် (30 ရက် × 24 နာရီ × 60 မိနစ်)။

| SLO | Error budget (တစ်လ) | အဓိပ္ပာယ် |
|---|---|---|
| 99% | 432 မိနစ် (7.2 နာရီ) | အတော်လေး ခွင့်လွှတ်နိုင်တယ် |
| 99.9% | 43.2 မိနစ် | Deploy တစ်ခါ မှားရင် ကုန်သွားနိုင်တယ် |
| 99.95% | 21.6 မိနစ် | သတိထားရမယ် |
| 99.99% | 4.32 မိနစ် | အလွန် တင်းကျပ်တယ်၊ ကုန်ကျစရိတ် အများကြီး တက်တယ် |

အဓိက အယူအဆက ဒီလိုပါ — error budget ကျန်နေသေးရင် feature အသစ် ထုတ်လို့ရတယ်၊ စမ်းသပ်လို့ရတယ်၊ အန္တရာယ် ယူလို့ရတယ်။ Error budget ကုန်သွားရင် feature ရပ်ပြီး reliability ကိုပဲ အာရုံစိုက်ရမယ်။ ဒီဆုံးဖြတ်ချက်ကို လူက စိတ်နဲ့ မချဘူး၊ ကိန်းဂဏန်းက ချပေးတယ်။ Developer နဲ့ operator ကြား အငြင်းပွားစရာ မလိုတော့ဘူး — နှစ်ဖက်လုံးက ကိန်းဂဏန်း တစ်ခုတည်းကို ကြည့်နေလို့ပဲ။

100% uptime ကို ရည်မှန်းတာက ဘာလို့ မှားတာလဲ။ ပထမ — မဖြစ်နိုင်ဘူး။ Network, power, hardware အကုန် ပျက်နိုင်တယ်။ ဒုတိယ — 99.9% ကနေ 99.99% တက်ဖို့ ကုန်ကျစရိတ်က ဆယ်ဆ မကဘူး။ Redundancy, multi-region, on-call team အကုန် လိုတယ်။ တတိယ — user ကိုယ်တိုင်က 100% မလိုဘူး။ VPN user တစ်ယောက်အတွက် တစ်လမှာ 43 မိနစ် ပြတ်တာနဲ့ 4 မိနစ် ပြတ်တာ ကွာခြားချက်ကို သတိတောင် မထားမိနိုင်ဘူး၊ ဒါပေမယ့် မင်းအတွက် ကုန်ကျစရိတ်က အများကြီး ကွာတယ်။ **Reliability ကို ဝယ်ရတာ၊ အလကား မရဘူး။ ဘယ်လောက် ဝယ်မလဲ ဆိုတာကို error budget က ဆုံးဖြတ်ပေးတယ်။**

William အတွက် လက်တွေ့ ဥပမာ — Safe Route VPN အတွက် SLO 99.9% (တစ်လ 43 မိနစ်) က သင့်တော်တဲ့ စမှတ်ပဲ။ အဲဒီထက် တင်းကျပ်ရင် $1 lab VPS နဲ့ Vultr single server နဲ့ မဖြစ်နိုင်ဘူး။ အဲဒီထက် လျော့ရင် user တွေ စိတ်ပျက်မယ်။ ဒီကိန်းဂဏန်း သတ်မှတ်လိုက်တာနဲ့ "သောကြာည config အသစ် တင်ရမလား" ဆိုတဲ့ မေးခွန်းက ဖြေရလွယ်သွားတယ် — ဒီလ error budget ဘယ်လောက် ကျန်သေးလဲ ကြည့်ရုံပဲ။

### Operate Software with Software

ဒုတိယ အပြောင်းအလဲက operation ကို manual မလုပ်ဘဲ software နဲ့ လုပ်ဖို့ပဲ။ ဒါပေမယ့် software ကို သူ့ဘာသူ အလိုအလျောက် အလုပ်လုပ်စေချင်ရင် အရင်ဆုံး **system ကို မြင်နိုင်ရမယ်**။ မမြင်ရတဲ့ အရာကို automate လုပ်လို့ မရဘူး။ ဒါကြောင့် monitoring က အရင်လာတယ်၊ automation က နောက်မှ လာတယ်။

Harry က metric တွေကို အုပ်စု သုံးစု ခွဲပြတယ် —

1. **Traffic metrics** — request timing, downstream latency, error rate။ User က ဘာခံစားနေရလဲ ဆိုတာ ဒီက သိရတယ်။
2. **Resource metrics** — CPU, disk usage, memory usage။ Machine က ဘယ်လောက် ပင်ပန်းနေလဲ။
3. **Network metrics** — TCP receive window, bandwidth, RTT, retransmit။ လမ်းကြောင်းက ကောင်းရဲ့လား။

ဒီသုံးစုလုံး မရှိရင် ပြဿနာ ဖြစ်တဲ့အခါ ဘယ်နေရာက စပျက်တာလဲ မသိဘူး။ ဥပမာ VPN နှေးတယ်လို့ user က ပြောတယ်။ CPU က 100% ဖြစ်နေတာလား (resource)၊ Singapore server နဲ့ Yangon ကြား RTT တက်နေတာလား (network)၊ ဒါမှမဟုတ် xray process ကိုယ်တိုင်က error ထုတ်နေတာလား (traffic)။ Metric မရှိရင် မှန်းရုံပဲ ရှိတယ်။ မှန်းပြီး ပြင်ရင် ပိုပျက်တတ်တယ်။

Cloud native tool တွေက ဒီနေရာကနေ စပေါ်လာတာပဲ။ Harry ရဲ့ မြေပုံကို အကျဉ်းချုပ် ပြန်စီရရင် —

- Metric ကောက်ဖို့ — OpenTelemetry library တွေ၊ Prometheus
- Traffic မြင်ဖို့ — Istio, Linkerd လို service mesh တွေ
- Distributed tracing — Zipkin, Jaeger
- Log စုဖို့ — Promtail, Fluent Bit, Filebeat; သိမ်းပြီး ရှာဖို့ — Loki, Elasticsearch
- Alert ပို့ဖို့ — Alertmanager ကနေ Slack/Discord
- မြင်သာအောင် ပြဖို့ — Grafana
- Code အဆင့်မှာတင် စစ်ဖို့ — Snyk, SonarQube (static analysis), Trivy (config/metadata scanning)
- ဒါတွေကို commit တိုင်းမှာ run ဖို့ — Tekton, GitHub Actions, Jenkins (CI/CD)
- Rollout ကို အဆင့်ဆင့် လုပ်ဖို့ — Flagger, Argo Rollouts (progressive delivery)
- Rollback/roll-forward လွယ်ဖို့ — Argo CD, Flux (GitOps)
- Self-healing, scaling — Docker, Podman, Kubernetes
- Capacity အလိုအလျောက် ချဲ့/ချုံ့ — Cluster Autoscaler, Karpenter
- Infrastructure provisioning — Terraform, OpenTofu, Pulumi

ဒီစာရင်းကို အလွတ်ကျက်ဖို့ မဟုတ်ဘူး။ သတိထားရမှာက tool တစ်ခုချင်းစီက ပြဿနာ တစ်ခုချင်းစီကို ဖြေရှင်းနေတာ။ ပြဿနာကို နားလည်ရင် tool ကို မှတ်မိစရာ မလိုဘူး — လိုတဲ့အခါ ရှာလို့ရတယ်။ ပြဿနာကို နားမလည်ဘဲ tool ကိုပဲ ကျက်ရင် tool ပြောင်းတာနဲ့ အကုန် ပြန်သင်ရမယ်။

နောက်ထပ် principle နှစ်ခု — **immutable systems** နဲ့ **self-healing**။ Immutable ဆိုတာ server ပေါ်မှာ လက်နဲ့ ပြင်မနေဘဲ အသစ် ပြန်ဆောက်တာ။ ဘာလို့လဲဆိုတော့ လက်နဲ့ ပြင်ထားတဲ့ server က ဘာတွေ ပြောင်းထားမှန်း ဘယ်သူမှ မသိတော့ဘူး (configuration drift)။ Self-healing ဆိုတာ process ပျက်ရင် လူမလိုဘဲ သူ့ဘာသူ ပြန်ထတာ။ လူ ဝင်ပါရတဲ့ နေရာတိုင်းက နှေးဖို့နဲ့ မှားဖို့ အခွင့်အလမ်းပဲ။

### Change Management: Spend the Budget Slowly

Error budget ကို ဖြည်းဖြည်းချင်း သုံးရမယ်။ အဲဒီအတွက် change management လိုတယ်။

**Big bang rollout** ဆိုတာ user အားလုံးကို တစ်ပြိုင်တည်း version အသစ် ပြောင်းပေးလိုက်တာ။ Bug ပါလာရင် user အားလုံး တစ်ပြိုင်တည်း ထိတယ်။ **Progressive rollout** ဆိုတာ အရင် 1% ကို ပေးတယ်၊ metric ကြည့်တယ်၊ ကောင်းရင် 10%, 50%, 100% တဖြည်းဖြည်း တိုးတယ်။ Bug ပါရင် 1% ပဲ ထိပြီး rollback လုပ်လိုက်ရုံပဲ။ Error budget ကုန်နှုန်း ကွာခြားချက်က အဆ ၁၀၀ ရှိတယ်။

ဒါက preface ထဲက သောကြာနေ့ ပုံပြင်နဲ့ တိုက်ရိုက် ဆက်စပ်တယ်။ တစ်လ တစ်ခါ release လုပ်ရင် change တွေ အများကြီး စုနေမယ်၊ တစ်ခုခု ပျက်ရင် ဘယ် change ကြောင့်လဲ ရှာရခက်မယ်၊ rollback လုပ်ရင်လည်း feature အများကြီး ပြန်ရုတ်ရမယ်။ နေ့တိုင်း release လုပ်ရင် change တစ်ခုချင်းစီ သေးတယ်၊ ပျက်ရင် အကြောင်းရင်း ရှင်းတယ်၊ rollback လွယ်တယ်။ **မြန်မြန် release လုပ်တာက အန္တရာယ် များတာ မဟုတ်ဘူး — မှန်မှန်ကန်ကန် လုပ်ရင် အန္တရာယ် နည်းတာ။** ဒါပေမယ့် "မှန်မှန်ကန်ကန်" ဆိုတဲ့ အခြေအနေမှာ automated test, monitoring, rollback လွယ်ကူမှုတွေ ပါဝင်တယ်။ အဲဒါတွေ မရှိဘဲ နေ့တိုင်း deploy လုပ်ရင် နေ့တိုင်း ပျက်မယ်။

### The Learning Mindset: Harry's GCP Story

Article 50 မှာ Harry က သူ့ပုံပြင်ကို ပြောတယ်။ Junior ဘဝမှာ ML engineer ကနေ data engineer ပြောင်းတော့ employer က Google cloud training program တစ်ခုထဲ ထည့်ပေးတယ်။ အစပိုင်း lecture တွေ အဆင်ပြေပေမယ့် Networking (VPC) စသင်တော့ လုံးဝ လည်ထွက်သွားတယ် — dynamic route, static route ဘာမှ မသိဘူး။

GCP certificate တွေ ကြည့်တော့ ACE (Associate Cloud Engineer) နဲ့ PCA (Professional Cloud Architect) ကို သဘောကျတယ်။ ဒါပေမယ့် သူ့အခြေအနေနဲ့ ACE တောင် မနည်းကြိုးစားရမယ်၊ PCA က မမှန်းရဲဘူးလို့ တွေးတယ်။ လုပ်ဖော်ကိုင်ဖက် တစ်ယောက်က specialized certificate တွေ ဖြေထားနိုင်ပြီဆိုတော့ အားကျပြီး "နောက် လေးငါးနှစ်ဆို PCA တော့ အောင်လောက်ပါတယ်" လို့ တွေးတယ်။ ဒါပေမယ့် NACL တွေ၊ source NAT တွေ ပါလာတဲ့အခါ ဘယ်လိုမှ နားမလည်တော့ဘဲ program ကနေ drop out လုပ်လိုက်ရတယ်။

အဲဒီတုန်းက Anthos အတွက် Google Cloud Certified Fellow ဆိုတဲ့ certificate တစ်ခု ရှိတယ် — ပိုက်ဆံပေးဖြေလို့ မရဘူး၊ Google က ဖိတ်မှသာ ဖြေခွင့်ရတယ်၊ post-interview လည်း ရှိတယ်။ Harry က အဲဒါကို ဖတ်ပြီး "အသက် ၅၀ ဝန်းကျင် မုတ်ဆိတ်နဲ့ မျက်မှန်နဲ့ professor တွေ ဖြေမယ့် certificate မျိုး၊ ငါတို့တစ်သက် မဖြစ်နိုင်ဘူး" လို့ တွေးခဲ့တယ်။

နှစ်နှစ် ကြာသွားတယ်။ တစ်နေ့ ညီငယ်တစ်ယောက်က GCP လေ့လာချင်လို့ resource တောင်းတော့ website တွေ လျှောက်ရှာရင်း Google Cloud video အတိုလေးတွေ တွေ့တယ်။ ကြည့်ရင်း "ရိုးရိုးလေး ရှင်းထားတာပဲ၊ ကောင်းတယ်" လို့ တွေးနေရင်းက အဲဒါတွေက PCA အတွက် material တွေ ဖြစ်နေတာ သိလိုက်ရတယ်။ ကိုယ့် progress ကို ကိုယ် မေ့နေခဲ့တာ — တကယ်တော့ ကြားထဲမှာ GCP နဲ့ AWS ပေါ်မှာ VM နဲ့ RDBMS ဆောက်ဖို့ portal တောင် ရေးပြီးသွားပြီ။

နောက်ပိုင်း သူ အလုပ်လုပ်တဲ့နေရာမှာ GKE သုံးတဲ့ subsidiary system တွေကို EKS cluster တွေနဲ့ ချိတ်ဖို့၊ multi-cloud failover နဲ့ single unified mesh လိုလာတဲ့အခါ ရွေးလိုက်တာက Google Anthos ပဲ — တစ်ချိန်က "ငါတို့ တစ်သက် မဖြစ်နိုင်ဘူး" လို့ တွေးခဲ့တဲ့ အရာကိုယ်တိုင်။

သင်ခန်းစာက ရှင်းတယ် — **progress ကို နေ့တိုင်း မမြင်ရဘူး၊ ဒါပေမယ့် စုပုံလာတယ်။** 18 နှစ်မှာ North America က ထွက်လာပြီး software engineering ကို ဘာမှ မသိတဲ့ ကောင်လေးကနေ 24 နှစ်မှာ EU enterprise system တွေကို ဦးဆောင် design လုပ်နိုင်တဲ့ level ရောက်လာတာ talent ကြောင့် မဟုတ်ဘူးလို့ သူကိုယ်တိုင် ပြောတယ်။ မရပ်လိုက်တာကြောင့်ပဲ။

William အတွက် ဒါက တိုက်ရိုက် သက်ဆိုင်တယ်။ မင်းက တစ်ပတ်ကို 7 နာရီလောက် လေ့လာနိုင်တယ်။ တစ်နှစ်ဆို 364 နာရီ။ အဲဒီနာရီတွေကို မှန်မှန် စုသွားရင် တစ်နှစ်အကြာမှာ ပြန်လှည့်ကြည့်တဲ့အခါ Harry လိုပဲ အံ့သြရလိမ့်မယ်။ အရေးကြီးတာက တစ်နေ့ အများကြီး လုပ်တာ မဟုတ်ဘူး — မရပ်လိုက်တာပဲ။

### Imposter Syndrome and Dunning-Kruger

Article 24 မှာ Harry က programmer တွေရဲ့ စိတ်ပိုင်းဆိုင်ရာ ပြဿနာနှစ်ခုကို ပြောတယ်။

**Dunning-Kruger effect** — over-confidence။ သိတာ နည်းနည်းလေးကို အကုန်သိတယ်လို့ ထင်တာ။ Beginner ဘဝမှာ အများစု ဖြစ်တယ်။ Harry ကိုယ်တိုင် ငယ်ငယ်က scikit-learn နဲ့ TensorFlow လေး သုံးတတ်တာကို "ငါ Machine Learning လုပ်နေတာ" လို့ ပီတိဖြစ်ခဲ့ဖူးတယ်လို့ ဝန်ခံတယ်။

**Imposter syndrome** — ဆန့်ကျင်ဘက်။ ကိုယ်က လုပ်ဖော်ကိုင်ဖက်တွေလောက် မတော်ဘူး၊ ကံကောင်းလို့သာ ဒီနေရာ ရောက်လာတာ၊ တစ်နေ့ လူတွေ သိသွားမယ်လို့ ခံစားရတာ။ Experience များလာလေ ဒါက ပိုဖြစ်လာတတ်တယ် — ဘာလို့လဲဆိုတော့ မသိတာတွေ ဘယ်လောက် များသေးလဲ ဆိုတာ မြင်လာလို့ပဲ။

Harry ရဲ့ ကိုယ်ပိုင် ဇာတ်လမ်းက စိတ်ဝင်စားဖို့ ကောင်းတယ်။ 17 နှစ်မှာ ML ကို quit လုပ်ခဲ့တာ အကြောင်းပြချက်တွေ အမျိုးမျိုး ပေးခဲ့ပေမယ့် တကယ်က မနာလိုလို့တဲ့ — မိသားစု ဆုံရင် သူပြောတာကို ဘယ်သူမှ နားမလည်၊ အထင်မကြီးပေမယ့် တခြားတစ်ယောက်က HTML/CSS ရေးပြတာကို ဝိုင်းမြှောက်စားကြလို့ "နေဦး၊ ငါ လုပ်ပြမယ်" ဆိုပြီး ဖြစ်လာတာ။ သူများတွေ DSL (domain-specific language) ထုတ်ပြီး ကြွယ်ကြတော့ သူက GPL (general-purpose language) compiler ရေးဖြစ်ခဲ့တယ် — decimal, Unicode, lazy evaluation, lambda တွေ support တဲ့အထိ။ အလုပ်စစလုပ်ချင်းမှာ Rust, ARMv7 assembly, Python နဲ့ ရင်းနှီးပေမယ့် OOP ကို လုံးဝ မကြေဘူး၊ အလုပ်က Spring backend ဖြစ်နေတော့ inheritance tree ပါ အလွတ်ရတဲ့အထိ Java နဲ့ Spring ကို လေ့လာခဲ့တယ်။ အသက်ငယ်ငယ်နဲ့ လူကြီးတွေနဲ့ ယှဉ်ပြီး စိတ်ဓာတ်ကျခဲ့တယ် — သူက code structure လေး ကျကျ ရေးတတ်ရင် ပျော်နေတုန်း သူတို့က scalability, SQL optimization တွေ ပြောနေကြလို့။ 19 နှစ်မှာ SE2 ကနေ SE3 ကျော်ပြီး TPM ဖြစ်လာတဲ့အထိ လူငယ်ဘဝ ပျောက်ဆုံးခဲ့တယ်လို့ သူကိုယ်တိုင် ပြောတယ်၊ တန်လားဆိုတော့ မတန်ဘူးတဲ့။

ဒီနေ့အထိ တစ်ခါတလေ သိမ်ငယ်တတ်တုန်းပဲတဲ့။ HashiCorp, Doppler လို ကုမ္ပဏီကြီးတွေ လူဆယ်ချီနဲ့ ရေးခဲ့တဲ့ project မျိုးကို သူတစ်ယောက်တည်း ရေးလို့ရနေပြီဆိုတာ သိပေမယ့် မသိတာတွေ အများကြီး ကျန်သေးတယ်။ သူ့ကောက်ချက်က — **ဘေးကလူတွေနဲ့ ယှဉ်တာကို လျှော့ရမယ်။ ဖြတ်သန်းလာတဲ့ ခရီးချင်း မတူဘူး၊ နယ်ပယ်တစ်ခုတည်းမှာ ဘယ်သူမှ တစ်သက်လုံး ဆရာကြီး ဖြစ်မနေနိုင်ဘူး။**

William အတွက် လက်တွေ့ အသုံးချပုံ —

- မင်းကိုယ်မင်း "VPN ပဲ သိတာ၊ ကျန်တာ beginner" လို့ ပြောဖူးတယ်။ အဲဒါက ရိုးသားမှုပဲ၊ အားနည်းချက် မဟုတ်ဘူး။ Dunning-Kruger ရဲ့ ဆန့်ကျင်ဘက် ဖြစ်နေတာ ကောင်းတယ်။
- ဒါပေမယ့် တခြား DevOps engineer တွေနဲ့ ယှဉ်ပြီး စိတ်ဓာတ်ကျရင် Harry ရဲ့ GCP ပုံပြင်ကို သတိရပါ။ နှစ်နှစ်အကြာမှာ "မဖြစ်နိုင်ဘူး" လို့ ထင်ခဲ့တာက "ကကြီးခခွေး" ဖြစ်သွားတယ်။
- သိမ်ငယ်စိတ်ကို ကောင်းကောင်း သုံးတတ်ရင် တိုးတက်မှုရဲ့ လောင်စာ ဖြစ်တယ်။ ဒါပေမယ့် လူငယ်ဘဝကို စတေးတဲ့အထိ မဖြစ်စေနဲ့ — Harry ကိုယ်တိုင်က အဲဒါ မတန်ဘူးလို့ ပြောထားတယ်။

## Real-Life Cases

**Case 1 — Harry ရဲ့ Anthos ရွေးချယ်မှု။** တစ်ချိန်က ကြောက်ခဲ့တဲ့ technology ကို နောက်ပိုင်း production ဆုံးဖြတ်ချက်အဖြစ် ကိုယ်တိုင် ရွေးလိုက်ရတယ်။ သင်ခန်းစာ — ဒီနေ့ နားမလည်တာက ထာဝရ နားမလည်မှာ မဟုတ်ဘူး။ အချိန်နဲ့ ဆက်လေ့လာမှုက ပြောင်းပေးတယ်။

**Case 2 — William ရဲ့ VPN deploy။** ဆိုပါစို့ မင်းက 3x-ui panel ကို update လုပ်ချင်တယ်၊ ဒါမှမဟုတ် xray config အသစ် တင်ချင်တယ်။ Mindset မရှိရင် ဆုံးဖြတ်ချက်က စိတ်ခံစားချက်အပေါ် မူတည်တယ် — "လုပ်လိုက်ရမလား၊ ပျက်သွားမလား"။ Mindset ရှိရင် မေးခွန်းတွေ ပြောင်းသွားတယ် — ဒီလ error budget ဘယ်လောက် ကျန်သေးလဲ။ Rollback လုပ်ဖို့ config အဟောင်း backup ရှိလား။ အရင် lab VPS မှာ စမ်းပြီးပြီလား။ User ဘယ်နှစ်ယောက် ထိမှာလဲ၊ ဘယ်အချိန် user အနည်းဆုံးလဲ။ ဒီမေးခွန်းတွေက မင်းကို professional ဖြစ်စေတယ်။

**Case 3 — School admin system။** Shwe Padauk Campus မှာ student records, teacher attendance, timetable system တွေ လုပ်နေတယ်။ ဒီမှာလည်း SLO အယူအဆ အသုံးဝင်တယ် — exam result ထုတ်တဲ့နေ့မှာ system ပျက်ရင် ထိခိုက်မှု ကြီးတယ်၊ ပုံမှန်နေ့မှာ ပျက်ရင် ထိခိုက်မှု နည်းတယ်။ ဆိုလိုတာက reliability လိုအပ်ချက်က အချိန်အလိုက် ပြောင်းတယ်။ Exam ကာလမှာ change မလုပ်ဘူး (change freeze)၊ ပုံမှန်ကာလမှာ စမ်းသပ်လို့ရတယ်။ ဒါက error budget ကို အချိန်အလိုက် ခွဲသုံးတဲ့ ပုံစံပဲ။

**Case 4 — သောကြာနေ့ deploy ကြောက်စိတ်။** Preface ထဲက အဖွဲ့လိုပဲ မင်းလည်း သောကြာည VPN config မတင်ရဲဘူးဆိုရင် အဲဒါ မင်းအားနည်းလို့ မဟုတ်ဘူး — system က မပြည့်စုံသေးလို့။ Monitoring မရှိသေးဘူး၊ rollback လမ်းကြောင်း မရှင်းသေးဘူး၊ lab မှာ စမ်းတဲ့ အလေ့အထ မရှိသေးဘူး။ ကြောက်စိတ်ကို "ငါ မတော်လို့" လို့ မဖတ်ဘဲ "system မှာ ဘာလိုနေသေးလဲ" လို့ ဖတ်ပါ။ အဲဒါက Harry ရဲ့ ဖတ်ပုံပဲ။

## What Would Harry Ask Here?

1. ဒီ tool ကို ဘာလို့ သုံးချင်တာလဲ — ပြဿနာ ရှိလို့လား၊ နာမည်ကြီးလို့လား။ ပြဿနာကို တစ်ကြောင်းတည်းနဲ့ ပြောနိုင်လား။
2. ဒီ service အတွက် SLO က ဘာလဲ။ Error budget ဘယ်လောက် ကျန်သေးလဲ။ အဲဒီကိန်းဂဏန်း မရှိရင် ဆုံးဖြတ်ချက်ကို ဘာနဲ့ ချမှာလဲ။
3. ဒီ change က ပျက်သွားရင် ဘယ်လောက် မြန်မြန် သိနိုင်မလဲ။ Metric ရှိလား၊ user က ဖုန်းဆက်မှ သိမှာလား။
4. Rollback လုပ်ဖို့ အဆင့်တွေ ရေးထားပြီးပြီလား။ ဘယ်လောက် ကြာမလဲ။ စမ်းဖူးလား။
5. ဒီအလုပ်ကို လက်နဲ့ ထပ်ခါထပ်ခါ လုပ်နေရတာ ဘယ်နှစ်ကြိမ် ရှိပြီလဲ။ Software နဲ့ အစားထိုးဖို့ အချိန် တန်ပြီလား။
6. ဒီ server ပေါ်မှာ လက်နဲ့ ပြင်ထားတာတွေ ဘာတွေ ရှိလဲ။ Server ပျက်သွားရင် အသစ် ပြန်ဆောက်ဖို့ ဘာတွေ လိုမလဲ၊ ရေးထားတာ ရှိလား။
7. ငါ ဒါကို နားမလည်တာက talent မရှိလို့လား၊ အချိန် မပေးရသေးလို့လား။ နောက်နှစ်နှစ် ဆက်လေ့လာရင် ဘာဖြစ်လာမလဲ။
8. ဒီဆုံးဖြတ်ချက်က လူတွေကို ပိုလွယ်စေမှာလား၊ ပိုခက်စေမှာလား။ Tool က လူအတွက်၊ လူက tool အတွက် မဟုတ်ဘူး။

## Lab — Do It on Your Lab VPS

ဒီ lab က tool install လုပ်တာ မဟုတ်ဘူး — mindset ကို လက်တွေ့ အလေ့အထ ဖြစ်အောင် လုပ်တာ။ Lab VPS ပေါ်မှာပဲ လုပ်ပါ။ Production Singapore server က read-only ပဲ — ကြည့်ရုံပဲ ကြည့်ရမယ်၊ ဘာမှ မပြောင်းရဘူး။

**အဆင့် 1 — Lab VPS ထဲ ဝင်ပါ။** ကိုယ့် lab server ရဲ့ IP/hostname ကို သုံးပါ (အောက်က `203.0.113.10` က ဥပမာ သက်သက်ပါ)။

```bash
ssh user@203.0.113.10
```

Expected output — password ဒါမှမဟုတ် key နဲ့ ဝင်ပြီးရင် prompt ပေါ်လာမယ်၊ ဥပမာ `user@lab:~$`။

**အဆင့် 2 — Uptime ကို ကြည့်ပါ။** Server ဘယ်လောက် ကြာကြာ ဆက်တိုက် run နေလဲ ဆိုတာ availability ရဲ့ အခြေခံ အချက်အလက်ပဲ။

```bash
uptime
```

Expected output — `up 12 days, 3:14, 1 user, load average: 0.08, 0.03, 0.01` လိုမျိုး ပေါ်မယ်။ Load average သုံးခုက 1 မိနစ်၊ 5 မိနစ်၊ 15 မိနစ် ပျမ်းမျှပါ။

**အဆင့် 3 — Error budget မှတ်တမ်း ဖိုင် ဆောက်ပါ။** ဒါက မင်းရဲ့ ပထမဆုံး SLO document ပဲ။

```bash
mkdir -p ~/ops && nano ~/ops/slo.md
```

Expected output — nano editor ပွင့်လာမယ်။ အောက်ပါ အကြောင်းအရာကို ကိုယ့်ကိန်းဂဏန်းနဲ့ ဖြည့်ပြီး ရိုက်ထည့်ပါ။

```text
Service: Safe Route VPN (example)
SLO: 99.9% availability per month
Error budget: 43.2 minutes per month
Measurement: manual check + uptime robot (to be added)
Change rule: budget remaining > 50% -> normal changes OK
             budget remaining < 50% -> lab-test first, off-peak only
             budget exhausted -> reliability work only, no features
```

`Ctrl+O`, Enter နဲ့ save လုပ်ပြီး `Ctrl+X` နဲ့ ထွက်ပါ။

**အဆင့် 4 — ဖိုင် ရှိမရှိ စစ်ပါ။**

```bash
cat ~/ops/slo.md
```

Expected output — ရိုက်ထည့်ထားတဲ့ အကြောင်းအရာတွေ ပြန်ပေါ်လာမယ်။

**အဆင့် 5 — Manual အလုပ် စာရင်း လုပ်ပါ။** တစ်ပတ်အတွင်း လက်နဲ့ ထပ်ခါထပ်ခါ လုပ်ရတဲ့ အလုပ်တွေကို ချရေးပါ။

```bash
nano ~/ops/manual-tasks.md
```

Expected output — editor ပွင့်လာမယ်။ ဥပမာ "check server disk space", "restart xray after config change", "copy subscription link for new user" စသဖြင့် ရေးပြီး save လုပ်ပါ။ ဒီစာရင်းက နောက် module တွေမှာ automation candidate တွေ ဖြစ်လာမယ်။

**အဆင့် 6 — Production ကို read-only ကြည့်ပါ။** Production server မှာ ဘာမှ မပြောင်းဘဲ uptime ပဲ ကြည့်ပါ။

```bash
ssh user@203.0.113.10 'uptime; df -h /'
```

Expected output — uptime နဲ့ disk usage ပေါ်လာမယ်။ (ဒီ command က ဥပမာ IP နဲ့ ပြထားတာပါ — ကိုယ့် production hostname ကို သုံးပြီး read-only command တွေပဲ run ပါ။) Disk usage 80% ကျော်နေရင် အဲဒါက metric တစ်ခုက သတိပေးနေတာ — မှတ်ထားပါ။

**အဆင့် 7 — မှတ်တမ်းကို Git ထဲ ထည့်ပါ။** Ops မှတ်တမ်းတွေက code လိုပဲ version control ထဲမှာ ရှိသင့်တယ်။

```bash
cd ~/ops && git init && git add . && git commit -m "Add SLO and manual task list"
```

Expected output — `[master (root-commit) abc1234] Add SLO and manual task list` လိုမျိုး ပေါ်မယ်။ Git မရှိသေးရင် `sudo apt update && sudo apt install -y git` ကို အရင် run ပါ။

## Exam — Think Like Harry

**Q1.** User တစ်ယောက်က "VPN က တစ်ခါတလေ နှေးတယ်" လို့ ပြောတယ်။ မင်းမှာ metric ဘာမှ မရှိဘူး။ ပထမဆုံး ဘာလုပ်မလဲ။

<details><summary>Answer guidance</summary>
ချက်ချင်း ပြင်ဖို့ မကြိုးစားနဲ့။ အရင် တိုင်းတာနိုင်အောင် လုပ်ပါ — traffic (error rate, latency), resource (CPU/RAM/disk), network (RTT, retransmit) metric တွေ ကောက်ပါ။ မမြင်ရတဲ့ အရာကို ပြင်ရင် မှန်းပြီး ပြင်တာ ဖြစ်ပြီး ပိုပျက်နိုင်တယ်။ "နှေးတယ်" ဆိုတာကို ကိန်းဂဏန်း ပြောင်းပါ — ဘယ်အချိန်၊ ဘယ်လောက် ms၊ ဘယ် user တွေ။
</details>

**Q2.** မင်းရဲ့ VPN က ဒီလ error budget 43 မိနစ်ထဲက 40 မိနစ် ကုန်သွားပြီ။ Feature အသစ် တစ်ခု ထုတ်ဖို့ အသင့်ဖြစ်နေတယ်။ ဘာလုပ်မလဲ။

<details><summary>Answer guidance</summary>
Feature ကို ရွှေ့ဆိုင်းပြီး reliability ကို အာရုံစိုက်ပါ။ Budget ကျန် 3 မိနစ်ပဲ ရှိတော့တယ် — deploy တစ်ခါ မှားရင် SLO ကျော်မယ်။ ဒီဆုံးဖြတ်ချက်ကို စိတ်ခံစားချက်နဲ့ မချဘဲ ကိန်းဂဏန်းနဲ့ ချတာက အဓိက အချက်ပဲ။ Feature က နောက်လ budget အသစ် ရမှ ထုတ်ပါ၊ ဒါမှမဟုတ် progressive rollout နဲ့ အလွန် သတိထားပြီး ထုတ်ပါ။
</details>

**Q3.** သူငယ်ချင်း တစ်ယောက်က "Kubernetes သင်ရမယ်၊ အဲဒါမှ DevOps engineer ဖြစ်မှာ" လို့ ပြောတယ်။ Harry ရဲ့ framework နဲ့ ပြန်ဖြေပါ။

<details><summary>Answer guidance</summary>
Kubernetes က ပြဿနာ တစ်ခုကို ဖြေရှင်းတဲ့ tool — container များများ ကို self-healing, scaling နဲ့ run ဖို့။ မင်းမှာ အဲဒီပြဿနာ ရှိလား အရင် မေးပါ။ Server တစ်လုံး၊ service နည်းနည်းပဲ ရှိရင် Kubernetes က ပြဿနာထက် ကြီးတဲ့ ဖြေရှင်းချက် ဖြစ်ပြီး operation ဝန်ပိုစေမယ်။ Principle ကို အရင် သင်ပါ — immutable, self-healing, declarative — ပြီးမှ လိုတဲ့ tool ကို ရွေးပါ။
</details>

**Q4.** မင်းက GCP networking ကို လုံးဝ နားမလည်ဘူး၊ သူများတွေ certificate တွေ ရနေကြပြီ။ စိတ်ဓာတ် ကျနေတယ်။ Harry ရဲ့ ပုံပြင်က ဘာပြောလဲ။

<details><summary>Answer guidance</summary>
Harry ကိုယ်တိုင် VPC networking မှာ လည်ထွက်ပြီး GCP training program က drop out လုပ်ခဲ့တယ်၊ Anthos ကို "တစ်သက် မဖြစ်နိုင်ဘူး" လို့ ထင်ခဲ့တယ်။ နှစ်နှစ်အကြာမှာ PCA material ကို ရိုးရိုးလေး ဖတ်နိုင်လာပြီး နောက်ပိုင်း Anthos ကို production မှာ ကိုယ်တိုင် ရွေးခဲ့တယ်။ Progress က နေ့တိုင်း မမြင်ရဘူး၊ ဒါပေမယ့် စုပုံလာတယ်။ ဘေးကလူနဲ့ မယှဉ်နဲ့ — ခရီးချင်း မတူဘူး။ မရပ်လိုက်ဖို့ပဲ လိုတယ်။
</details>

**Q5.** သောကြာည 9 နာရီ။ Config အသစ် တင်ချင်တယ်။ Lab မှာ စမ်းပြီးပြီ၊ rollback အဆင့်တွေ ရေးထားပြီးပြီ၊ monitoring ရှိတယ်၊ error budget 80% ကျန်သေးတယ်။ တင်မလား။

<details><summary>Answer guidance</summary>
တင်လို့ရတယ် — အခြေအနေတွေ ပြည့်စုံနေပြီ။ "သောကြာနေ့ deploy မလုပ်ရ" ဆိုတာ စည်းမျဉ်း မဟုတ်ဘူး၊ system မပြည့်စုံတဲ့ လက္ခဏာပဲ။ Lab စမ်းပြီး၊ rollback ရှင်းပြီး၊ monitoring ရှိပြီး၊ budget ကျန်ရင် deploy က ပုံမှန် အလုပ်ပဲ။ ဒါပေမယ့် user အနည်းဆုံး အချိန်ကို ရွေးတာနဲ့ deploy ပြီးရင် metric 15 မိနစ်လောက် စောင့်ကြည့်တာက ကောင်းတဲ့ အလေ့အထပဲ။
</details>

## Checklist

- [ ] SLA, SLO, error budget သုံးခုရဲ့ ကွာခြားချက်ကို ကိုယ့်စကားနဲ့ ရှင်းပြနိုင်တယ်
- [ ] 99.9% SLO ရဲ့ error budget က တစ်လ 43.2 မိနစ် ဖြစ်တာ တွက်ပြနိုင်တယ်
- [ ] "Operate software with software" ရဲ့ အဓိပ္ပာယ်နဲ့ monitoring က ဘာလို့ အရင်လာရလဲ ရှင်းပြနိုင်တယ်
- [ ] Traffic, resource, network metric အုပ်စု သုံးစုကို ဥပမာနဲ့ ပြောနိုင်တယ်
- [ ] Big bang rollout နဲ့ progressive rollout ရဲ့ အန္တရာယ် ကွာခြားချက်ကို ရှင်းပြနိုင်တယ်
- [ ] ကိုယ့် VPN အတွက် SLO document တစ်ခု ရေးပြီး Git ထဲ ထည့်ပြီးပြီ
- [ ] လက်နဲ့ ထပ်ခါထပ်ခါ လုပ်ရတဲ့ အလုပ် စာရင်း ပြုစုပြီးပြီ
- [ ] Imposter syndrome နဲ့ Dunning-Kruger ကို ခွဲခြားနိုင်ပြီး ကိုယ့်ကိုယ်ကို ဘယ်နေရာမှာ ရှိလဲ ရိုးရိုးသားသား သုံးသပ်နိုင်တယ်

## Sources and Further Reading

- Harry Yan — [Cloud native and DevOps (article 59)](https://harryyan.uk/article59.html) — SLO/error budget, operate software with software, cloud native tool မြေပုံ
- Harry Yan — [Do not give up, do not stop learning (article 50)](https://harryyan.uk/article50.html) — GCP training dropout ကနေ Anthos ရွေးချယ်မှုအထိ ပုံပြင်
- Harry Yan — [Imposter Syndrome and Dunning-Kruger Effect (article 24)](https://harryyan.uk/article24.html) — စိတ်ပိုင်းဆိုင်ရာ အမြင်
- Harry Yan — *The Journey to DevOps* (Leanpub, US$16; free sample = TOC + preface): https://leanpub.com/thejourneytodevops — people first, automation/measurability/collaboration/culture, သောကြာနေ့ deploy ကနေ နေ့တိုင်း release အထိ
- နောက် module — Module 2: Computer Science Foundations the Harry Way
