# Week 39 Notes — Autoscaling + Reliability
20–26 Sep 2027 · Kubernetes Advanced

## Goal
ဒီအပတ်မှာ traffic တက်ရင် အလိုအလျောက် တိုး၊ ကျရင် လျှော့တဲ့ စနစ်နဲ့ update ချိန်မှာ service မကျအောင် ထိန်းတဲ့ နည်းလမ်းတွေ သင်မယ် — resource requests/limits အခြေခံ၊ HPA autoscaling၊ readiness/liveness/startup probe တွေ၊ rolling update နဲ့ PodDisruptionBudget။ အပတ်ကုန်ရင် ✅ HPA ထားတတ်၊ ✅ probe ရေးတတ်၊ ✅ safe update လုပ်တတ် ရမယ်။ Lab က HPA တင်ပြီး load စမ်းကာ pod တိုးတာ ကြည့်တာပဲ။

> ⚠️ Safety rule — load test ကို lab cluster (k3s/kind) မှာပဲ လုပ်ပါ၊ production မှာ load မပေးပါနဲ့။ Lab node က CPU နည်းလို့ load ပေးချိန်မှာ lab က နှေးသွားမယ် — ပုံမှန်ပဲ၊ ဒါပေမယ့် load generator ကို lab ပြီးရင် မဖြစ်မနေ ရပ်ပါ။ HPA max replicas ကို အမြဲ သတ်မှတ်ပါ။

---

## Lesson 1 — Resource Requests and Limits: The Foundation
### Theory
**Autoscaling မသင်ခင် requests/limits ကို အရင် နားလည်ရမယ်** — HPA က ဒီအပေါ်မှာ တည်ဆောက်ထားတာ။ Container တိုင်းအတွက် တန်ဖိုး နှစ်မျိုး သတ်မှတ်လို့ရတယ်။ **Request** = "ငါ့ကို အနည်းဆုံး ဒီလောက် အာမခံပေးပါ" — scheduler က pod ကို node ပေါ် တင်တဲ့အခါ request ကို ကြည့်ပြီး နေရာရှိလား ဆုံးဖြတ်တယ်။ **Limit** = "ဒီထက် ပိုမသုံးရ" — အများဆုံး ကန့်သတ်ချက်။ ဥပမာ `requests: {cpu: 100m, memory: 64Mi}`၊ `limits: {cpu: 200m, memory: 128Mi}`။ CPU ကို **millicore** နဲ့ တိုင်းတယ် — 1000m = core ၁ ခု၊ 100m = core ရဲ့ ဆယ်ပုံတစ်ပုံ။ Memory ကို Mi/Gi နဲ့ တိုင်းတယ်။

**CPU limit နဲ့ memory limit က အလုပ်လုပ်ပုံ မတူဘူး — ဒါက အရေးကြီးတယ်။** CPU limit ကျော်ရင် container ကို **throttle** လုပ်တယ် (နှေးသွားတယ်၊ ဒါပေမယ့် မသေဘူး) — CPU က ခွဲဝေသုံးလို့ရတဲ့ ပစ္စည်းမို့။ Memory limit ကျော်ရင် container ကို **OOMKill** လုပ်တယ် (ချက်ချင်း သတ်ပစ်တယ်၊ pod restart ဖြစ်တယ်) — memory က ခွဲလို့မရဘူး၊ ကျော်ရင် သတ်ရတယ်။ Week 5 မှာ သင်ခဲ့တဲ့ OOM killer ကို မှတ်မိလား — အဲဒါက node တစ်ခုလုံး RAM ကုန်တဲ့အခါ၊ ဒါက container ကိုယ်ပိုင် limit ကျော်တဲ့အခါ။ `kubectl describe pod` မှာ `OOMKilled` ဆိုတဲ့ စာသား မြင်ရင် memory limit နည်းနေတာ ဒါမှမဟုတ် app က memory leak ဖြစ်နေတာ။

**Request မသတ်မှတ်ရင် ဘာဖြစ်လဲ။** Scheduler က pod ကို ဘယ်လောက်ကြီးလဲ မသိလို့ node ပေါ် အလွန်အကျွံ တင်မိနိုင်တယ် — node RAM ကုန်သွားရင် pod တွေ OOMKill ခံရကုန်တယ်။ HPA လည်း အလုပ်မလုပ်ဘူး — HPA က CPU သုံးစွဲမှုကို **request ရဲ့ ရာခိုင်နှုန်း** နဲ့ တိုင်းတာမို့ request မရှိရင် ရာခိုင်နှုန်း တွက်လို့ မရဘူး။ Week 36 မှာ ResourceQuota ချထားတဲ့ namespace မှာ request မပါတဲ့ pod ကို လက်မခံတာ မှတ်မိလား — အကြောင်းက ဒါပဲ။ **စည်းကမ်း — production pod တိုင်းမှာ requests နဲ့ limits ပါရမယ်။**

**တန်ဖိုး ဘယ်လောက် ထားရမလဲ။** မှန်းပြီး မထားပါနဲ့ — တိုင်းပြီး ထားပါ။ `kubectl top pod` နဲ့ လက်ရှိ CPU/memory သုံးစွဲမှု ကြည့်လို့ရတယ် (metrics-server လိုတယ် — k3s မှာ ပါပြီးသား)။ ပုံမှန် သုံးစွဲမှုထက် နည်းနည်း ပိုပြီး request ထား၊ limit ကို request ရဲ့ ၂ ဆ ဝန်းကျင် ထားတာ စတင်ဖို့ ကောင်းတဲ့ အချိုးပဲ။ Request အရမ်းကြီးထားရင် node မှာ နေရာ အလကား ကုန်တယ် (pod တွေ Pending ဖြစ်မယ်)၊ အရမ်းနည်းထားရင် node က အလွန်အကျွံ ပြည့်ပြီး app တွေ နှေးကုန်တယ်။ ဒါကို **right-sizing** လို့ ခေါ်တယ် — Week 40 cost အပိုင်းမှာ ပြန်လာမယ်။

**QoS class သုံးမျိုး** (သိထားရုံ) — **Guaranteed** (requests = limits၊ အကာအကွယ် အများဆုံး)၊ **Burstable** (requests < limits၊ အသုံးအများဆုံး)၊ **BestEffort** (ဘာမှ မသတ်မှတ်ထား၊ node RAM ကုန်ရင် အရင်ဆုံး သတ်ခံရတယ်)။ Database လို အရေးကြီး app ကို Guaranteed နီးပါး ထားပြီး batch job လို အရေးမကြီးတာကို BestEffort ထားတဲ့ ပုံစံမျိုး သုံးတတ်ကြတယ်။

Real life case — app တစ်ခုက တစ်ပတ်တစ်ခါ လောက် restart ဖြစ်နေတယ်၊ ဘယ်သူမှ အကြောင်း မသိဘူး။ `kubectl describe pod` ကြည့်တော့ Last State မှာ `OOMKilled`၊ memory limit က 128Mi ပဲ ထားထားပြီး app က ပုံမှန် 200Mi လောက် သုံးနေတယ် — traffic တက်တဲ့အခါ limit ကျော်ပြီး သတ်ခံရတာ။ Limit ကို 256Mi တိုးလိုက်တာနဲ့ restart ပျောက်သွားတယ်။ နောက်တစ်မျိုး — CPU limit ကို request နဲ့ အတူတူ အရမ်းနည်းနည်း ထားမိလို့ app က throttle ခံရပြီး နှေးနေတာ၊ CPU က အားနေရက်နဲ့။ **Limit ထားတာက ကာကွယ်ဖို့၊ app ကို ညှဉ်းဖို့ မဟုတ်ဘူး** — တိုင်းပြီး ထားပါ။
### Commands to Try
```bash
kubectl top pod -n capstone
```
Pod တွေရဲ့ လက်ရှိ CPU/memory သုံးစွဲမှု ပြတယ် (metrics-server လိုတယ် — k3s မှာ ပါပြီးသား)။ Expected output: NAME, CPU(cores), MEMORY(bytes) ကော်လံတွေ။ Common failure: `Metrics API not available` ဆိုရင် metrics-server မတက်သေးတာ — `kubectl get pods -n kube-system` မှာ metrics-server pod စစ်ပါ၊ တစ်မိနစ်လောက် စောင့်ပါ။
```bash
kubectl top node
```
Node ရဲ့ CPU/memory သုံးစွဲမှု ရာခိုင်နှုန်း ပြတယ်။ Expected output: CPU% နဲ့ MEMORY% ကော်လံတွေ။ Common failure: metrics-server မရှိရင် အပေါ်က အတိုင်းပဲ error ပြမယ်။ Node % က 80% ကျော်နေရင် pod အသစ် တင်ဖို့ နေရာ နည်းနေပြီ။
```bash
kubectl describe node <node-name> | grep -A 5 "Allocated resources"
```
Node ပေါ်မှာ request တွေ စုစုပေါင်း ဘယ်လောက် နေရာယူထားပြီလဲ ကြည့်တယ် (<node-name> နေရာမှာ တကယ့် node နာမည် — `kubectl get nodes` မှာ ကြည့်ပါ)။ Expected output: cpu/memory အတွက် Requests နဲ့ Limits ရာခိုင်နှုန်းတွေ။ Common failure: Requests က 100% နီးနေရင် pod အသစ်တွေ Pending ဖြစ်မယ် — request တွေ လျှော့တာ ဒါမှမဟုတ် node တိုးတာ လုပ်ရမယ်။
```bash
kubectl get pods -n capstone -o custom-columns=NAME:.metadata.name,QOS:.status.qosClass
```
Pod တွေရဲ့ QoS class ပြတယ်။ Expected output: Burstable ဒါမှမဟုတ် Guaranteed/BestEffort။ Common failure: BestEffort ပေါ်နေရင် requests/limits မသတ်မှတ်ထားတာ — production app ဆိုရင် ထည့်ပါ။
---

## Lesson 2 — Horizontal Pod Autoscaler: Scale with Traffic
### Theory
**HPA ဆိုတာ traffic အလိုက် pod အရေအတွက် အလိုအလျောက် တိုး/လျှော့ပေးသူ။** **Horizontal** ဆိုတာ pod အရေအတွက် တိုးတာ (pod ကို ပိုကြီးအောင် လုပ်တာ vertical)။ နေ့လည်မှာ user များရင် pod ၁၀ ခု၊ ညသန်းခေါင်မှာ user နည်းရင် pod ၂ ခု — ဒါကို လူက စောင့်ကြည့်ပြီး လက်နဲ့ လုပ်စရာ မလိုဘဲ HPA က လုပ်ပေးတယ်။ အကျိုးက နှစ်ခု — traffic တက်ရင် app က မကျဘူး၊ traffic ကျရင် resource အလကား မကုန်ဘူး (cloud မှာ ပိုက်ဆံ သက်သာတယ်)။

**HPA ရဲ့ တွက်ပုံ** — HPA က ၁၅ စက္ကန့်တစ်ခါ pod တွေရဲ့ CPU သုံးစွဲမှုကို metrics-server ကနေ ယူပြီး ပျမ်းမျှ တွက်တယ်။ Target က 50% ထားထားပြီး လက်ရှိ ပျမ်းမျှက 100% ဖြစ်နေရင် pod အရေအတွက်ကို ၂ ဆ တိုးဖို့ တွက်တယ် — ပုံသေနည်းက `လိုချင်တဲ့ pod = ceil(လက်ရှိ pod × လက်ရှိ % / target %)`။ **Min/max replicas** ကို သတ်မှတ်ထားရတယ် — min က အောက်ဆုံး (ဥပမာ 2၊ တစ်ခုကျရင်တောင် တစ်ခုကျန်အောင်)၊ max က အများဆုံး (ဥပမာ 10၊ ကုန်ကျစရိတ် မပေါက်ကွဲအောင်)။ Max ကို သတ်မှတ်ဖို့ မေ့ရင် bug တစ်ခုကြောင့် pod ရာချီ တက်လာပြီး bill ပေါက်ကွဲနိုင်တယ်။

**Scale down က ဖြည်းဖြည်းချင်း လုပ်တယ် — တမင် လုပ်ထားတာ။** Traffic ခဏ ကျသွားတိုင်း pod တွေ ချက်ချင်း လျှော့ပစ်ရင် traffic ပြန်တက်လာတဲ့အခါ pod ပြန်တက်ဖို့ အချိန်ယူရပြီး app က error ပေးမယ်။ ဒါကြောင့် HPA မှာ **stabilization window** ရှိတယ် — scale down မလုပ်ခင် ၅ မိနစ်လောက် စောင့်ကြည့်တယ်။ Scale up ကတော့ မြန်မြန် လုပ်တယ် — traffic တက်နေချိန်မှာ နှေးလို့ မရဘူး။ ဒီ "အတက်မြန်၊ အကျဖြည်း" ပုံစံက တည်ငြိမ်မှုအတွက် တမင် ဒီဇိုင်းလုပ်ထားတာ။

**HPA ရဲ့ ကန့်သတ်ချက်တွေ** — (၁) Pod အသစ် တက်ဖို့ အချိန်ယူရတယ် (image ဆွဲ၊ app စတက်၊ readiness probe အောင်) — traffic က ရုတ်တရက် ဆယ်ဆ တက်လာရင် HPA က မမှီဘူး၊ ဒါကြောင့် min replicas ကို လုံလောက်အောင် ထားပြီး target % ကို မမြင့်လွန်းအောင် ထားရတယ်။ (၂) Node မှာ နေရာ မရှိရင် pod အသစ်တွေ Pending ဖြစ်နေမယ် — HPA က pod တိုးပေးပေမယ့် node တိုးမပေးဘူး (cloud မှာ Cluster Autoscaler က node တိုးပေးတယ်၊ Week 40)။ (၃) Database လို stateful app ကို HPA နဲ့ တိုးလို့ မရဘူး — stateless app (frontend/api) အတွက်ပဲ။

**CPU အပြင် တခြား metric တွေ** — Memory နဲ့လည်း scale လုပ်လို့ရတယ် (ဒါပေမယ့် memory က traffic ကျလည်း ပြန်မကျတတ်လို့ သိပ်မကောင်းဘူး)။ အဆင့်မြင့် အဖွဲ့တွေက request နှုန်း (requests per second)၊ queue အရှည် လို custom metric တွေနဲ့ scale လုပ်ကြတယ် (Prometheus adapter လိုတယ် — Week 32 က Prometheus နဲ့ ချိတ်တာ)။ Beginner အဆင့်မှာ CPU target 50-70% က စတင်ဖို့ ကောင်းတဲ့ တန်ဖိုးပဲ။

Real life case — e-commerce site တစ်ခုက sale ပွဲနေ့မှာ traffic ၁၀ ဆ တက်လာတယ်။ HPA မရှိတုန်းက pod ၃ ခုတည်းနဲ့ ခံရလို့ site က ကျသွားပြီး ရောင်းအား ဆုံးရှုံးခဲ့တယ်။ HPA တပ်ပြီးနောက် sale နေ့မှာ pod က ၃ ခုကနေ ၂၅ ခုထိ အလိုအလျောက် တိုးသွားပြီး site က တည်ငြိမ်နေတယ်၊ ပွဲပြီးတော့ ပြန်ကျသွားတယ်။ နောက်တစ်မျိုး — max replicas မသတ်မှတ်ထားတဲ့ အဖွဲ့မှာ bug ကြောင့် CPU တက်ပြီး pod ၂၀၀ လောက် တက်လာကာ cloud bill က တစ်ညတည်းနဲ့ ပေါက်ကွဲသွားတယ်။ **Min/max နှစ်ခုလုံး အမြဲ သတ်မှတ်ပါ။**
### Commands to Try
```bash
kubectl autoscale deployment capstone -n capstone --min=2 --max=10 --cpu-percent=50
```
HPA ကို အမြန်ဆုံး နည်းနဲ့ ဆောက်တယ် (YAML မရေးဘဲ command နဲ့)။ Expected output: `horizontalpodautoscaler.autoscaling/capstone autoscaled`။ Common failure: pod မှာ CPU request မရှိရင် HPA က `<unknown>` ပြနေမယ် — Module 1 အတိုင်း request အရင် ထည့်ပါ။ တကယ့် production မှာတော့ HPA YAML ကို Git ထဲ သိမ်းပါ (notes Lab Files မှာ ရှိတယ်)။
```bash
kubectl get hpa -n capstone -w
```
HPA အခြေအနေကို live စောင့်ကြည့်တယ်။ Expected output: TARGETS column မှာ `20%/50%` လို လက်ရှိ/target၊ REPLICAS column မှာ လက်ရှိ pod အရေအတွက်။ Ctrl+C နဲ့ ရပ်ပါ။ Common failure: TARGETS မှာ `<unknown>/50%` ပြနေရင် metrics-server မရတာ ဒါမှမဟုတ် CPU request မရှိတာ။
```bash
kubectl describe hpa capstone -n capstone
```
HPA အသေးစိတ်နဲ့ Events ပြတယ် — ဘာကြောင့် scale လုပ်/မလုပ် ဆိုတာ Events မှာ ရေးထားတယ်။ Expected output: Metrics, Min/Max replicas, Events မှာ SuccessfulRescale လို ကြောင်းတွေ။ Common failure: Events မှာ `failed to get cpu utilization` ဆိုရင် metrics/request ပြဿနာ။
```bash
kubectl delete hpa capstone -n capstone
```
HPA ကို ဖြုတ်တယ် — deployment က လက်ရှိ replica အရေအတွက်အတိုင်း ကျန်နေမယ်။ Expected output: `horizontalpodautoscaler... "capstone" deleted`။ Common failure: GitOps (Argo CD) က စီမံနေရင် ဖျက်လိုက်လည်း ပြန်ပေါ်လာမယ် — Git ကနေ ဖျက်ရမယ် (Week 38)။
---

## Lesson 3 — Probes: Readiness, Liveness, Startup
### Theory
**Probe ဆိုတာ Kubernetes က container ကို ပုံမှန် စစ်ဆေးတဲ့ ကျန်းမာရေး စစ်ဆေးမှု။** Pod က Running ဖြစ်နေတိုင်းလည်း app က request လက်ခံဖို့ အဆင်သင့် ဖြစ်နေတာ မဟုတ်ဘူး — app က စတက်နေဆဲ ဖြစ်နိုင်တယ်၊ database ချိတ်နေဆဲ ဖြစ်နိုင်တယ်၊ ဒါမှမဟုတ် ပိတ်မိနေတာ (deadlock) ဖြစ်နိုင်တယ်။ Probe သုံးမျိုး ရှိပြီး တစ်ခုချင်းစီက မေးခွန်း မတူဘူး — **readiness** က "traffic လက်ခံနိုင်ပြီလား"၊ **liveness** က "အသက်ရှင်သေးလား၊ restart လုပ်ရမလား"၊ **startup** က "စတက်တာ ပြီးပြီလား"။ ဒီသုံးခုကို ရောမိတာ beginner အမှား အများဆုံးပဲ။

**Readiness probe — traffic တံခါး။** Readiness မအောင်တဲ့ pod ကို Service endpoints ကနေ ဖယ်ထားတယ် — traffic မရောက်ဘူး၊ ဒါပေမယ့် pod ကို restart မလုပ်ဘူး။ App က စတက်နေဆဲ အချိန်မှာ traffic မရောက်အောင် ကာကွယ်တာ၊ database ခဏ ပြတ်သွားရင် traffic ကို တခြား pod တွေဆီ လွှဲပေးတာ ဒီ probe ရဲ့ အလုပ်ပဲ။ Readiness ပြန်အောင်ရင် endpoints ထဲ ပြန်ဝင်လာတယ်။ **App တိုင်းမှာ readiness probe ပါသင့်တယ်** — မပါရင် pod စတက်တာနဲ့ traffic ရောက်လာပြီး app မအဆင်သင့်သေးလို့ error တွေ ရမယ် (deploy တိုင်းမှာ error ခဏ တက်တာ ဒါကြောင့် ဖြစ်တတ်တယ်)။

**Liveness probe — restart ခလုတ်။** Liveness မအောင်ရင် Kubernetes က container ကို **restart လုပ်ပစ်တယ်**။ App က ပိတ်မိနေတာ (deadlock, infinite loop) ကနေ ပြန်ထွက်လာအောင် လုပ်တာ။ ဒါပေမယ့် အန္တရာယ်ရှိတယ် — liveness ကို အရမ်း တင်းကျပ်ထားရင် (စစ်တာ မြန်လွန်း၊ timeout တိုလွန်း) app က ခဏ နှေးသွားတာနဲ့ restart ခံရပြီး restart loop ထဲ ဝင်သွားနိုင်တယ်။ **အဆိုးဆုံး အမှား** — liveness probe က database ချိတ်ဆက်မှုကို စစ်ထားတာ။ Database ခဏ ကျသွားရင် pod အကုန်လုံး liveness fail ဖြစ်ပြီး restart loop ဝင်ကုန်တယ်၊ database ပြန်တက်လာတောင် app က restart loop ထဲမှာ ပိတ်နေတုန်းပဲ။ **Liveness က app ကိုယ်တိုင် အသက်ရှင်လားပဲ စစ်ရမယ်၊ ပြင်ပ dependency ကို မစစ်ရ။** Dependency စစ်တာက readiness ရဲ့ အလုပ်။

**Startup probe — နှေးနှေး စတက်တဲ့ app အတွက်။** တချို့ app တွေက စတက်ဖို့ မိနစ်များစွာ ကြာတယ် (Java app တွေ၊ cache အပူပေးရတဲ့ app တွေ)။ Startup probe ရှိရင် အဲဒါ အောင်တဲ့အထိ readiness/liveness ကို မစစ်ဘူး — စတက်နေဆဲ app ကို liveness က restart လုပ်ပစ်တာ ကာကွယ်တယ်။ Startup probe မရှိဘဲ liveness ကို ဖြည်းဖြည်းစစ်အောင် ထားရင် တကယ် ပိတ်မိတဲ့အခါ ရှာတွေ့တာ နှေးသွားတယ်။ သုံးခုလုံး တွဲသုံးတဲ့ ပုံစံက — startup က စတက်တာ စောင့်၊ readiness က traffic ထိန်း၊ liveness က ပိတ်မိရင် restart။

**Probe အမျိုးအစားတွေ** — **httpGet** (HTTP GET ပို့ပြီး 200-399 ပြန်လာရင် အောင် — အသုံးအများဆုံး၊ app မှာ `/healthz` ဒါမှမဟုတ် `/ready` endpoint ဆောက်ထားပါ)၊ **tcpSocket** (port ဖွင့်လား စစ် — HTTP မဟုတ်တဲ့ app အတွက်)၊ **exec** (container ထဲ command run ပြီး exit code 0 ဆိုရင် အောင်)။ Timing သတ်မှတ်ချက်တွေ — `initialDelaySeconds` (စမစစ်ခင် စောင့်ချိန်)၊ `periodSeconds` (ဘယ်လောက်ကြာတိုင်း စစ်မလဲ)၊ `failureThreshold` (ဘယ်နှစ်ခါ ဆက်တိုက် fail ရင် အရေးယူမလဲ)။ ဥပမာ YAML အပြည့် notes Lab Files မှာ ရှိတယ်။

Real life case — deploy လုပ်တိုင်း user တွေ error ခဏ ရနေတယ်။ အကြောင်းက readiness probe မရှိလို့ pod အသစ် စတက်တာနဲ့ traffic ရောက်လာပြီး app က database ချိတ်နေဆဲ ဖြစ်နေတာ။ Readiness probe ထည့်လိုက်တာနဲ့ deploy က ချောမွေ့သွားတယ်။ နောက်တစ်မျိုး ပိုဆိုးတာ — database maintenance လုပ်နေချိန် app pod အကုန်လုံး restart loop ဝင်သွားတယ်။ Liveness probe က database ကို စစ်ထားလို့ database ကျတာနဲ့ pod အကုန် restart ခံရပြီး ပြန်တက်လာတော့လည်း database မရသေးလို့ ထပ် restart — cascade failure ပဲ။ **Liveness က ကိုယ့်အသက်ပဲ စစ်၊ readiness က dependency စစ်** — ဒီစည်းမျဉ်းကို မှတ်ထားပါ။
### Commands to Try
```bash
kubectl get pods -n capstone
```
READY column ကို ကြည့်တယ် — `1/1` ဆိုရင် readiness အောင်ပြီ၊ `0/1` ဆိုရင် traffic မရသေးဘူး။ Expected output: pod တိုင်း READY 1/1, STATUS Running။ Common failure: Running ဖြစ်ပေမယ့် READY 0/1 ပဲ ဖြစ်နေရင် readiness probe fail နေတာ — describe နဲ့ Events ကြည့်ပါ။
```bash
kubectl describe pod <pod-name> -n capstone | grep -A 3 -i probe
```
Pod မှာ probe တွေ ဘယ်လို သတ်မှတ်ထားလဲ ကြည့်တယ်။ Expected output: Liveness/Readiness ကြောင်းတွေမှာ http-get URL နဲ့ timing တွေ။ Common failure: ဘာမှ မပေါ်ရင် probe မသတ်မှတ်ထားတာ — production app ဆိုရင် ထည့်ပါ။
```bash
kubectl get events -n capstone --field-selector reason=Unhealthy
```
Probe fail ဖြစ်တဲ့ event တွေ ပြတယ်။ Expected output: `Readiness probe failed` ဒါမှမဟုတ် `Liveness probe failed` ကြောင်းတွေ။ Common failure: event မရှိရင် probe တွေ အောင်နေတာ ဒါမှမဟုတ် probe မရှိတာ။
```bash
kubectl rollout status deployment/capstone -n capstone
```
Deployment update က ပြီးပြီလား စောင့်ကြည့်တယ် — pod အသစ်တွေ Ready ဖြစ်မှ ပြီးတယ်။ Expected output: `deployment "capstone" successfully rolled out`။ Common failure: ကြာနေရင် pod အသစ်တွေ Ready မဖြစ်တာ — readiness probe ဒါမှမဟုတ် image ပြဿနာ စစ်ပါ။
---

## Lesson 4 — Safe Updates: Rolling Updates and PodDisruptionBudgets
### Theory
**Rolling update ဆိုတာ pod တွေကို တစ်ခုချင်း အစားထိုးတာ။** Deployment ရဲ့ image tag ပြောင်းလိုက်ရင် Kubernetes က pod အသစ်တွေ တဖြည်းဖြည်း တင်ပြီး အဟောင်းတွေ တဖြည်းဖြည်း ဖယ်တယ် — တစ်ချိန်လုံး app က အလုပ်လုပ်နေတယ်၊ downtime မရှိဘူး။ ဒါက Week 31 မှာ သင်ခဲ့တဲ့ deployment strategy ရဲ့ Kubernetes version ပဲ။ ဒါပေမယ့် မှန်မှန် အလုပ်လုပ်ဖို့ readiness probe လိုတယ် — pod အသစ် Ready မဖြစ်ခင် အဟောင်းကို ဖယ်ပစ်ရင် traffic က မအဆင်သင့်သေးတဲ့ pod ဆီ ရောက်ပြီး error ရမယ်။

**maxSurge နဲ့ maxUnavailable က update အမြန်နှုန်းကို ထိန်းတယ်။** **maxSurge** = update ချိန်မှာ ပိုတင်ခွင့်ရှိတဲ့ pod အရေအတွက် (ဥပမာ 25% — replica 4 ခုဆိုရင် ၁ ခု ပိုတင်လို့ရတယ်)။ **maxUnavailable** = update ချိန်မှာ မရှိဘဲ နေခွင့်ရှိတဲ့ pod အရေအတွက် (ဥပမာ 25% — ၁ ခု လျော့နေလို့ရတယ်)။ **လုံခြုံဆုံး setting** က `maxUnavailable: 0` — pod အသစ် Ready ဖြစ်မှ အဟောင်းကို ဖယ်တယ်၊ capacity လုံးဝ မကျဘူး (ဒါပေမယ့် node မှာ ပိုတင်ဖို့ နေရာ လိုတယ်)။ Replica ၁ ခုတည်း ရှိတဲ့ app ကို update လုပ်ရင် downtime ဖြစ်နိုင်တာ သတိထားပါ — production မှာ replica အနည်းဆုံး ၂ ခု ထားပါ။

**PodDisruptionBudget (PDB) က တမင် ဖျက်တာတွေကနေ ကာကွယ်တယ်။** Node maintenance လုပ်ဖို့ `kubectl drain` လုပ်တဲ့အခါ၊ cluster upgrade လုပ်တဲ့အခါ pod တွေကို တခြား node ဆီ ရွှေ့ရတယ်။ PDB က "ဒီ app ရဲ့ pod အနည်းဆုံး ဒီလောက်တော့ အမြဲ ရှိနေရမယ်" လို့ သတ်မှတ်ပေးတယ် — ဥပမာ `minAvailable: 2` ဆိုရင် pod ၂ ခုအောက် ကျအောင် drain က ဖျက်လို့ မရဘူး၊ အစားထိုး pod တက်လာမှ ဆက်ဖျက်လို့ရတယ်။ **သတိ** — PDB ကို အရမ်း တင်းကျပ်ထားရင် (replica 2 ခုမှာ minAvailable 2) node drain က လုံးဝ မပြီးတော့ဘူး၊ upgrade ပိတ်မိသွားတယ်။ PDB က **တမင် လုပ်တဲ့ disruption** (drain, upgrade) ကိုပဲ ကာကွယ်တာ — node ရုတ်တရက် ပျက်တာကို မကာကွယ်နိုင်ဘူး။

**Graceful shutdown — pod သေခါနီး သန့်သန့် ရပ်ပုံ။** Pod ကို ဖျက်တဲ့အခါ Kubernetes က SIGTERM ပို့ပြီး **terminationGracePeriodSeconds** (default 30 စက္ကန့်) စောင့်တယ်၊ ပြီးမှ SIGKILL နဲ့ အတင်း သတ်တယ်။ Week 5 မှာ သင်ခဲ့တဲ့ SIGTERM သဘောတရားအတိုင်းပဲ — app က SIGTERM ရရင် လက်ရှိ request တွေ ပြီးအောင် လုပ်ပြီး သန့်သန့် ရပ်သင့်တယ်။ **preStop hook** နဲ့ ခဏ စောင့်ခိုင်းတာမျိုး လုပ်တတ်ကြတယ် — endpoints ကနေ ဖယ်ခံရတာ traffic လမ်းကြောင်းတွေဆီ ပျံ့နှံ့ဖို့ အချိန်ပေးတာ။ App က SIGTERM ကို လျစ်လျူရှုထားရင် update တိုင်းမှာ request တွေ ပြတ်တောက်မယ်။

**Pod တွေ ခွဲထားပုံ — anti-affinity နဲ့ topology spread။** Replica ၃ ခု ရှိပေမယ့် အကုန်လုံး node တစ်ခုတည်းပေါ်မှာ ရှိနေရင် အဲဒီ node ပျက်တာနဲ့ app တစ်ခုလုံး ကျတယ်။ **Topology spread constraints** နဲ့ pod တွေကို node/zone အလိုက် ညီညီ ခွဲထားခိုင်းလို့ရတယ်။ Lab cluster က node တစ်ခုတည်းမို့ ဒါကို စမ်းလို့မရပေမယ့် production (node များများ၊ zone များများ) မှာ အရေးကြီးတဲ့ သဘောတရားမို့ သိထားပါ။ Week 40 managed Kubernetes မှာ zone တွေ ပြန်လာမယ်။

Real life case — cluster upgrade လုပ်နေချိန် node drain က app pod အကုန်လုံးကို တစ်ပြိုင်တည်း ဖယ်ပစ်လို့ site က ၅ မိနစ် ကျသွားတယ်။ PDB ထားခဲ့ရင် pod အနည်းဆုံး ၂ ခု ကျန်အောင် drain က ဖြည်းဖြည်းချင်း လုပ်သွားမှာ။ နောက်တစ်မျိုး — PDB ကို minAvailable 100% ထားမိလို့ node drain က နာရီများစွာ ပိတ်မိနေပြီး upgrade က မပြီးနိုင်ဘူး၊ နောက်ဆုံးမှာ PDB ကို လက်နဲ့ ဖြုတ်ရတယ်။ **PDB က ဓားနှစ်ဖက်သွား** — မရှိရင် downtime၊ တင်းကျပ်လွန်းရင် maintenance ပိတ်မိ။ Replica ၃ ခုမှာ minAvailable ၂ ခုက ကောင်းတဲ့ အချိုးပဲ။
### Commands to Try
```bash
kubectl rollout history deployment/capstone -n capstone
```
Deployment ရဲ့ update မှတ်တမ်း ပြတယ်။ Expected output: REVISION စာရင်း။ Common failure: မှတ်တမ်း နည်းနေရင် update မလုပ်ရသေးတာ။ Helm နဲ့ တင်ထားရင် helm history ကလည်း ကြည့်လို့ရတယ် (Week 38)။
```bash
kubectl rollout undo deployment/capstone -n capstone
```
Deployment ကို အရင် version ပြန်ချတယ်။ Expected output: `deployment.apps/capstone rolled back`။ Common failure: အရင် revision မရှိရင် error ပြမယ်။ GitOps သုံးနေရင် ဒါက ယာယီပဲ — Argo CD က Git အတိုင်း ပြန်ညှိမယ်၊ Git မှာ revert လုပ်ပါ။
```bash
kubectl get pdb -n capstone
```
PodDisruptionBudget စာရင်းနဲ့ အခြေအနေ ပြတယ်။ Expected output: MIN AVAILABLE, ALLOWED DISRUPTIONS ကော်လံတွေ။ ALLOWED DISRUPTIONS က 0 ဆိုရင် drain လုပ်လို့ မရသေးဘူး။ Common failure: PDB မရှိရင် `No resources found` — production app ဆိုရင် ထည့်သင့်တယ်။
```bash
kubectl drain <node-name> --ignore-daemonsets --delete-emptydir-data
```
Node ပေါ်က pod တွေကို တခြားနေရာ ရွှေ့ပြီး node ကို maintenance အတွက် ရှင်းတယ် (node အများကြီးရှိတဲ့ cluster မှာပဲ — lab node တစ်ခုတည်းမှာ မလုပ်ပါနဲ့၊ pod တွေ သွားစရာ မရှိဘူး)။ Expected output: pod တွေ evict ဖြစ်သွားတာ တစ်ခုချင်း ပြမယ်။ Common failure: PDB က ပိတ်ထားရင် drain က စောင့်နေမယ် — ALLOWED DISRUPTIONS စစ်ပါ။ ပြီးရင် `kubectl uncordon <node-name>` နဲ့ ပြန်ဖွင့်ပါ။
---

## Lesson 5 — Guided Lab: Load-Test the HPA
### Theory
**Lab ရည်မှန်းချက်** — HPA တပ်ပြီး load ပေးကြည့်ကာ pod တွေ အလိုအလျောက် တိုးလာတာ၊ load ရပ်ရင် ပြန်ကျသွားတာ ကိုယ်တိုင် မြင်ရမယ်။ YAML file တွေ notes Lab Files မှာ ရှိတယ်။ Prerequisite — lab cluster (k3s ဒါမှမဟုတ် kind) မှာ metrics-server အလုပ်လုပ်နေရမယ် (`kubectl top pod` ရလား အရင် စစ်ပါ)၊ app deployment မှာ CPU request ပါရမယ်။ **Load test ကို lab cluster မှာပဲ လုပ်ပါ** — production မှာ load ပေးတာ user တွေကို ထိခိုက်စေတယ်၊ $1 lab VPS မှာ CPU dummy ပေးရင် lab က နှေးသွားမယ်ဆိုတာ သိထားပြီး lab ပြီးရင် load generator ကို မဖြစ်မနေ ရပ်ပါ။

**အဆင့် ၁-၂: App နဲ့ HPA တင်။** CPU စားတဲ့ ဥပမာ app (php-apache — Kubernetes docs ရဲ့ တရားဝင် ဥပမာ) ကို တင်ပါ — request တိုင်းမှာ CPU တွက်ချက်မှု လုပ်တဲ့ app မို့ load ပေးရင် CPU တက်လာတာ ရှင်းရှင်း မြင်ရတယ်။ Deployment မှာ CPU request 200m ပါတာ စစ်ပါ။ ပြီးရင် HPA YAML apply လုပ်ပါ (min 1, max 10, target 50%)။ `kubectl get hpa -w` နဲ့ TARGETS မှာ ရာခိုင်နှုန်း ပေါ်လာလား စောင့်ကြည့်ပါ — `<unknown>` ပဲ ဖြစ်နေရင် metrics-server/request ပြဿနာ အရင် ရှင်းပါ။

**အဆင့် ၃: Load ပေးပါ။** သီးသန့် terminal တစ်ခုမှာ busybox pod ကနေ အဆုံးမရှိ request ပို့ပါ — `kubectl run load-gen --image=busybox:1.36 --rm -it -- /bin/sh -c "while true; do wget -q -O- http://php-apache; done"`။ နောက် terminal မှာ `kubectl get hpa -w` နဲ့ `kubectl get pods -w` ကို စောင့်ကြည့်ပါ။ ၁-၂ မိနစ်အတွင်း CPU % တက်လာပြီး REPLICAS က 1 ကနေ တိုးလာတာ မြင်ရမယ်။ **သတိ** — lab node က CPU နည်းလို့ pod အများကြီး တက်လာရင် node က နှေးသွားမယ်၊ ဒါက ပုံမှန်ပဲ၊ max 10 က အကာအကွယ်ပဲ။

**အဆင့် ၄: Load ရပ်ပြီး scale down စောင့်ကြည့်ပါ။** Load generator terminal မှာ Ctrl+C နှိပ်ပါ။ CPU % ကျသွားပေမယ့် pod အရေအတွက်က **ချက်ချင်း မကျဘူး** — stabilization window (၅ မိနစ်) ကြောင့် စောင့်နေတာ ကိုယ်တိုင် မြင်ရမယ်။ ဒါက Module 2 မှာ သင်ခဲ့တဲ့ "အတက်မြန်၊ အကျဖြည်း" ကို လက်တွေ့ မြင်တာပဲ။ စောင့်နေချိန်မှာ `kubectl describe hpa` ရဲ့ Events ကို ဖတ်ကြည့်ပါ — scale ဆုံးဖြတ်ချက်တွေ မှတ်တမ်းရှိတယ်။

**အဆင့် ၅: Probe ထည့်ပြီး update စမ်းပါ။** Deployment မှာ readiness/liveness probe ထည့်ပြီး (notes Lab Files YAML) apply လုပ်ပါ၊ `kubectl rollout status` နဲ့ update က ချောမွေ့လား ကြည့်ပါ။ PDB လည်း ထည့်ကြည့်ပါ (`kubectl get pdb`)။ ရလဒ်တွေ — HPA တက်သွားတဲ့ replica အရေအတွက်၊ ကြာချိန်၊ scale down စောင့်ချိန် — ကို linux-notes မှာ မှတ်တမ်းတင် commit လုပ်ပါ။ Lab ပြီးရင် load-gen pod ကျန်မကျန် စစ်ပြီး HPA/deployment ကို ရှင်းပါ ဒါမှမဟုတ် မှတ်တမ်းမှာ ရေးထားပါ။

Real life case — အဖွဲ့တစ်ခုက HPA တပ်ထားပေမယ့် sale နေ့မှာ app က error ပေးနေတုန်းပဲ။ စစ်ကြည့်တော့ pod အသစ်တွေ တက်လာပေမယ့် readiness probe မရှိလို့ မအဆင်သင့်ခင် traffic ရောက်ပြီး error ပေးတာ၊ ပြီးတော့ min replicas က 1 ပဲ ထားလို့ traffic ရုတ်တရက် တက်လာချိန်မှာ အခြေခံ capacity က မလောက်တာ။ HPA တစ်ခုတည်းနဲ့ မလုံလောက်ဘူး — **readiness probe + လုံလောက်တဲ့ min replicas + သင့်တော်တဲ့ target %** သုံးခုလုံး လိုတယ်။ ဒီအပတ် exam case က ဒီအဖြစ်ပဲ။
### Commands to Try
```bash
kubectl apply -f php-apache.yaml
```
CPU စားတဲ့ ဥပမာ app ကို တင်တယ် (YAML notes Lab Files မှာ — Deployment + Service၊ CPU request 200m ပါတယ်)။ Expected output: deployment နဲ့ service created။ Common failure: image ဆွဲမရရင် internet စစ်ပါ။ Pod Ready ဖြစ်အောင် `kubectl get pods -w` နဲ့ စောင့်ပါ။
```bash
kubectl apply -f hpa.yaml
```
HPA ကို YAML နဲ့ တင်တယ် (min 1, max 10, CPU target 50% — notes Lab Files မှာ)။ Expected output: `horizontalpodautoscaler.autoscaling/php-apache created`။ Common failure: apiVersion မှားရင် error ပြမယ် — `autoscaling/v2` သုံးပါ။
```bash
kubectl run load-gen --image=busybox:1.36 --rm -it -- /bin/sh -c "while true; do wget -q -O- http://php-apache; done"
```
Load generator pod ကနေ အဆုံးမရှိ request ပို့တယ် (သီးသန့် terminal မှာ run ပါ၊ lab မှာပဲ)။ Expected output: HTML response တွေ ဆက်တိုက် ထွက်နေမယ်။ Ctrl+C နဲ့ ရပ်ပါ — pod က --rm ကြောင့် ပျောက်သွားမယ်။ Common failure: Service နာမည် မှားရင် wget error တွေ ထွက်နေမယ် — `kubectl get svc` နဲ့ နာမည် စစ်ပါ။
```bash
kubectl get hpa -w
```
HPA ကို live စောင့်ကြည့်တယ် — load ပေးနေချိန်မှာ TARGETS % တက်လာပြီး REPLICAS တိုးလာတာ မြင်ရမယ်။ Expected output: မိနစ်အနည်းငယ်အတွင်း replicas က 1 ကနေ တိုးသွားမယ်။ Ctrl+C နဲ့ ရပ်ပါ။ Common failure: % မတက်ရင် load က app ဆီ မရောက်တာ — load-gen terminal က output စစ်ပါ။
---

## Lab Files and Step-by-Step

### File 1 — php-apache.yaml (CPU-burning example app)
```yaml
apiVersion: apps/v1
kind: Deployment
metadata: {name: php-apache}
spec:
  replicas: 1
  selector: {matchLabels: {app: php-apache}}
  template:
    metadata: {labels: {app: php-apache}}
    spec:
      containers:
        - name: php-apache
          image: registry.k8s.io/hpa-example
          ports: [{containerPort: 80}]
          resources:
            requests: {cpu: 200m, memory: 64Mi}
            limits: {cpu: 500m, memory: 128Mi}
          readinessProbe:
            httpGet: {path: /, port: 80}
            initialDelaySeconds: 5
            periodSeconds: 5
          livenessProbe:
            httpGet: {path: /, port: 80}
            initialDelaySeconds: 15
            periodSeconds: 10
---
apiVersion: v1
kind: Service
metadata: {name: php-apache}
spec:
  selector: {app: php-apache}
  ports: [{port: 80, targetPort: 80}]
```
Probe နှစ်ခုလုံး ပါတာ သတိထားပါ — readiness က 5 စက္ကန့်ကနေ စစစ်တယ်၊ liveness က 15 စက္ကန့်မှ စတယ် (စတက်ချိန် ပေးတာ)။

### File 2 — hpa.yaml
```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: {name: php-apache}
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: php-apache
  minReplicas: 1
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: {type: Utilization, averageUtilization: 50}
```

### File 3 — pdb.yaml (for your capstone app)
```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: {name: capstone-pdb, namespace: capstone}
spec:
  minAvailable: 2
  selector: {matchLabels: {app: capstone}}
```
Replica က အနည်းဆုံး 3 ခု ရှိမှ minAvailable 2 က အဓိပ္ပာယ် ရှိတယ် — replica 2 ခုပဲ ရှိရင် drain ပိတ်မိမယ်။

### Step-by-Step Lab
1. `kubectl top pod` ရလား အရင် စစ်ပါ (metrics-server)။ မရရင် တစ်မိနစ် စောင့်ပြီး ပြန်စမ်းပါ။
2. `kubectl apply -f php-apache.yaml` ပြီးရင် pod Ready ဖြစ်အောင် စောင့်ပါ။
3. `kubectl apply -f hpa.yaml` ပြီးရင် `kubectl get hpa -w` မှာ TARGETS % ပေါ်လာလား ကြည့်ပါ။
4. သီးသန့် terminal မှာ load-gen run ပါ (Module 5 command)။ HPA terminal မှာ % တက်ပြီး REPLICAS တိုးလာတာ စောင့်ကြည့်ပါ (၁-၃ မိနစ်)။
5. `kubectl get pods -w` နဲ့ pod အသစ်တွေ တက်လာတာ ကြည့်ပါ။ အများဆုံး replica ဘယ်လောက် ရောက်လဲ မှတ်ပါ။
6. Load-gen ကို Ctrl+C နဲ့ ရပ်ပါ။ Scale down က ၅ မိနစ်လောက် စောင့်ပြီးမှ ဖြစ်တာ ကြည့်ပါ။
7. `kubectl describe hpa php-apache` ရဲ့ Events ဖတ်ပါ။ ရလဒ်တွေ linux-notes မှာ မှတ်တမ်းတင် commit လုပ်ပါ။
8. ရှင်းလင်းပါ — `kubectl delete hpa php-apache` နဲ့ `kubectl delete -f php-apache.yaml`။

---

## Exam Cases
> Case: traffic တက်ချိန် app က error ပေးတယ်၊ pod အသစ်တွေ တက်လာပေမယ့် မမှီဘူး။ ဘာတွေ ပြင်မလဲ။

အလွှာလိုက် စဉ်းစားပါ — (၁) Readiness probe ရှိလား၊ မရှိရင် pod မအဆင်သင့်ခင် traffic ရောက်ပြီး error ပေးမယ်။ (၂) Min replicas က အခြေခံ traffic အတွက် လုံလောက်လား၊ target % မြင့်လွန်းနေလား (50% လောက်က စပါ)။ (၃) Pod အသစ် တက်တာ နှေးနေလား — image ကြီးတာ၊ app စတက်တာ ကြာတာ (startup probe) စစ်ပါ။ (၄) Node မှာ နေရာ ရှိလား — pod တွေ Pending ဖြစ်နေရင် node တိုးဖို့ လိုတယ် (Cluster Autoscaler)။ (၅) CPU request က တကယ့် သုံးစွဲမှုနဲ့ ကိုက်လား — request မှားရင် HPA တွက်တာ မှားမယ်။

> Case: database maintenance လုပ်နေချိန် app pod အကုန်လုံး restart loop ဝင်သွားတယ်။ ဘာဖြစ်ခဲ့တာလဲ၊ ဘယ်လို ပြင်မလဲ။

Liveness probe က database ချိတ်ဆက်မှုကို စစ်ထားတာ ဖြစ်နိုင်တယ် — database ကျတာနဲ့ liveness fail ဖြစ်ပြီး pod အကုန် restart ခံရတယ်၊ ပြန်တက်လာတော့လည်း database မရသေးလို့ ထပ် restart — cascade failure။ ပြင်ပုံ — liveness က app ကိုယ်တိုင် အသက်ရှင်လားပဲ စစ်ပါ (ဥပမာ /healthz က database မစစ်ဘဲ 200 ပြန်တာ)၊ database စစ်တာကို readiness probe ဆီ ရွှေ့ပါ — database ကျရင် traffic ပဲ ရပ်မယ်၊ pod restart မဖြစ်ဘူး။

> Case: node drain လုပ်တာ နာရီများစွာ ပိတ်မိနေတယ်၊ upgrade က မပြီးနိုင်ဘူး။ ဘာတွေ စစ်မလဲ။

`kubectl get pdb -A` နဲ့ ALLOWED DISRUPTIONS က 0 ဖြစ်နေတဲ့ PDB တွေ ရှာပါ။ Replica အရေအတွက်နဲ့ minAvailable ကို နှိုင်းပါ — replica 2 ခုမှာ minAvailable 2 ဆိုရင် drain က ဘယ်တော့မှ မပြီးဘူး။ ဖြေရှင်းပုံ — replica ခဏ တိုးတာ၊ PDB ကို သင့်တော်အောင် ပြင်တာ (replica 3 မှာ minAvailable 2 လို)။ PDB ကို လက်နဲ့ ဖျက်ပြီး drain အတင်း လုပ်တာက နောက်ဆုံးနည်းလမ်း — downtime ဖြစ်နိုင်တာ သိထားပါ။

---

## Cheat Sheet
```bash
kubectl top pod -n capstone   # Pod CPU/memory သုံးစွဲမှု (metrics-server လို)
kubectl top node   # Node သုံးစွဲမှု % ကြည့်
kubectl autoscale deployment capstone -n capstone --min=2 --max=10 --cpu-percent=50   # HPA အမြန် ဆောက်
kubectl get hpa -n capstone -w   # HPA live ကြည့် (TARGETS %, REPLICAS)
kubectl describe hpa capstone -n capstone   # HPA Events — scale ဆုံးဖြတ်ချက် မှတ်တမ်း
kubectl get pods -n capstone   # READY column ကြည့် (0/1 = readiness fail)
kubectl get events -n capstone --field-selector reason=Unhealthy   # Probe fail event တွေ
kubectl rollout status deployment/capstone -n capstone   # Update ပြီးပြီလား စောင့်ကြည့်
kubectl rollout undo deployment/capstone -n capstone   # အရင် version ပြန်ချ
kubectl get pdb -n capstone   # PDB + ALLOWED DISRUPTIONS ကြည့်
kubectl drain <node> --ignore-daemonsets --delete-emptydir-data   # Node ရှင်း (node များမှ၊ lab တစ်ခုတည်းမှာ မလုပ်ရ)
kubectl uncordon <node>   # Drain ပြီးရင် node ပြန်ဖွင့်
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Observability in Depth — Metrics, Logs, Traces](#/deep/observability)** — Average က လိမ်တတ်တယ်၊ percentile က အမှန်ပြောတယ်။ Monitoring ကို အရင်မရှိဘဲ automation လုပ်တာက မျက်စိမှိတ် မောင်းတာနဲ့ တူတယ်။
