# Week 38 Notes — Helm + GitOps
13–19 Sep 2027 · Kubernetes Advanced

## Goal
ဒီအပတ်မှာ Kubernetes app ကို package လုပ်ပြီး Git ကနေ deploy လုပ်တဲ့ နည်းလမ်းကို သင်မယ် — Helm chart ရေးတာ၊ values နဲ့ environment ခွဲတာ၊ release ပြန်ချတာ၊ GitOps သဘောတရားနဲ့ Argo CD က Git အတိုင်း cluster ကို အလိုအလျောက် ညှိပေးတာ။ အပတ်ကုန်ရင် ✅ Helm chart ရေးတတ်၊ ✅ GitOps ရှင်းပြတတ်၊ ✅ release ပြန်ချတတ် ရမယ်။ Lab က ကိုယ့် capstone app အတွက် chart ရေးပြီး Argo CD နဲ့ deploy လုပ်တာပဲ။

> ⚠️ Cost + safety rule — Helm နဲ့ Argo CD က အခမဲ့ပဲ။ Argo CD က RAM တော်တော် စားလို့ lab ကို ကိုယ့် computer က kind cluster မှာ လုပ်တာ အကြံပြုတယ် ($1 lab VPS မှာ RAM မလောက်နိုင်ဘူး)။ Secret/password ကို values file နဲ့ Git repo ထဲ လုံးဝ မထည့်ပါနဲ့ — lab repo က public ဖြစ်နိုင်တယ်။

---

## Lesson 1 — Helm Concepts: Charts, Values, Releases
### Theory
**ပြဿနာကနေ စမယ်။** App တစ်ခုကို Kubernetes ပေါ် တင်ဖို့ YAML file တွေ အများကြီး လိုတယ် — Deployment, Service, Ingress, ConfigMap, Secret...။ Environment သုံးခု (dev/staging/production) ဆိုရင် file တွေကို သုံးစုံ copy ကူးပြီး replica အရေအတွက်၊ domain၊ image tag တွေ လိုက်ပြင်ရတယ်။ Copy ကူးတာ များလာရင် တစ်ခုပြင်ဖို့ မေ့တာမျိုး ဖြစ်လာတယ်။ **Helm** က Kubernetes အတွက် **package manager** ပဲ (apt/yum လိုမျိုး) — app ရဲ့ YAML အကုန်လုံးကို **chart** ဆိုတဲ့ ပုံစံခွက်တစ်ခုအဖြစ် ထုပ်ပိုးပြီး environment အလိုက် ကွဲပြားတာတွေကို **values** ဆိုတဲ့ သတ်မှတ်ချက်တွေနဲ့ ခွဲထားတယ်။

**စကားလုံး သုံးလုံးကို အရင် ရှင်းမယ်။** **Chart** = app ရဲ့ ပုံစံခွက် (template YAML တွေ + default values)။ **Values** = ပုံစံခွက်ထဲ ထည့်မယ့် တန်ဖိုးတွေ (replica ဘယ်နှစ်ခု၊ image tag ဘာလဲ၊ domain ဘာလဲ)။ **Release** = chart ကို values တစ်ခုခုနဲ့ cluster မှာ တကယ် တင်ထားတဲ့ အရာ — chart တစ်ခုတည်းကို values မတူဘဲ release နှစ်ခု (dev နဲ့ staging) တင်လို့ရတယ်။ ဥပမာ — ကိတ်မုန့် ပုံစံခွက်က chart၊ သကြား ဘယ်လောက်ထည့်မလဲက values၊ တကယ် ဖုတ်ထားတဲ့ ကိတ်က release ပဲ။

**Chart folder ရဲ့ ဖွဲ့စည်းပုံ** — `Chart.yaml` (chart နာမည်၊ version၊ ဖော်ပြချက်)၊ `values.yaml` (default တန်ဖိုးတွေ)၊ `templates/` folder (YAML template တွေ — Deployment, Service စတာ)၊ `templates/_helpers.tpl` (ထပ်ခါထပ်ခါ သုံးတဲ့ အပိုင်းအစတွေ)၊ `templates/NOTES.txt` (install ပြီးရင် ပြမယ့် မှတ်ချက်)။ Template တွေထဲမှာ `{{ .Values.replicaCount }}` လို နေရာလွတ်တွေ ပါတယ် — Helm က values တွေကို အဲဒီနေရာတွေမှာ အစားထိုးပြီး တကယ့် YAML ထုတ်ပေးတယ်။ ဒါကို **templating** လို့ ခေါ်တယ်၊ Go template language ကို သုံးတယ်။

**Prerequisite — Helm တင်ပုံ အဆင့်ဆင့် (ကိုယ့် computer မှာ၊ cluster ပေါ်မှာ မဟုတ်ဘူး)။** Helm က ကိုယ့် computer ကနေ run တဲ့ command-line tool ပဲ၊ kubeconfig ကို သုံးပြီး cluster နဲ့ စကားပြောတယ်။ Linux ဆိုရင် — `curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash` (official install script)။ Windows ဆိုရင် — `winget install Helm.Helm` ဒါမှမဟုတ် helm.sh ကနေ `.zip` download လုပ်ပြီး PATH ထဲ ထည့်ပါ။ တင်ပြီးရင် `helm version` နဲ့ စစ်ပါ။ **သတိ** — internet က script ကို တိုက်ရိုက် pipe လုပ်ပြီး run တာ အဆင်ပြေပေမယ့် ဘယ် script ကိုမဆို မဖတ်ဘဲ run တဲ့ အလေ့အကျင့် မလုပ်ပါနဲ့၊ official site ကနေ ရတာလား အမြဲ စစ်ပါ။

**Helm က cluster ထဲမှာ ဘာတွေ သိမ်းထားလဲ။** Release တစ်ခုချင်းစီရဲ့ အချက်အလက် (chart, values, YAML အပြည့်) ကို Kubernetes Secret တွေအဖြစ် သိမ်းထားတယ် — ဒါကြောင့် `helm history` နဲ့ အရင် version တွေ ကြည့်လို့ရပြီး `helm rollback` နဲ့ ပြန်ချနိုင်တာ။ Helm 3 မှာ cluster ထဲ သီးသန့် server component (Tiller) မလိုတော့ဘူး — ကိုယ့် computer က helm command က Kubernetes API ကို တိုက်ရိုက် ခေါ်တယ်၊ ကိုယ့် kubeconfig permission အတိုင်းပဲ လုပ်လို့ရတယ်။

Real life case — အဖွဲ့တစ်ခုမှာ dev/staging/production YAML တွေ သုံးစုံ ရှိနေပြီး production မှာ resource limit ထည့်ဖို့ မေ့သွားလို့ pod က node တစ်ခုလုံးရဲ့ memory စားပစ်ပြီး တခြား app တွေ ကျသွားတယ်။ Chart တစ်ခုတည်းနဲ့ values ဖိုင် သုံးဖိုင် (values-dev.yaml, values-staging.yaml, values-prod.yaml) သုံးခဲ့ရင် limit က template ထဲမှာ တစ်နေရာတည်း ရှိပြီး environment တိုင်းမှာ ပါပြီးသား ဖြစ်နေမှာ။ **Copy ကူးထားတဲ့ YAML က အချိန်ကြာလာရင် အချင်းချင်း ကွဲသွားတယ်** — Helm က ဒါကို ဖြေရှင်းပေးတယ်။
### Commands to Try
```bash
helm version
```
Helm တင်ထားပြီးလား၊ version ဘာလဲ စစ်တယ် (ကိုယ့် computer terminal မှာ)။ Expected output: `version.BuildInfo{Version:"v3.x.x", ...}`။ Common failure: `command not found` ဆိုရင် Helm မတင်ရသေးတာ ဒါမှမဟုတ် PATH ထဲ မရောက်သေးတာ — Module theory က install အဆင့်တွေ ပြန်လုပ်ပြီး terminal အသစ် ဖွင့်ပါ။
```bash
helm create capstone-chart
```
Chart အသစ် တစ်ခု ပုံစံခွက်အတိုင်း ဆောက်ပေးတယ် — folder ထဲမှာ Chart.yaml, values.yaml, templates/ အကုန် ပါပြီးသား။ Expected output: `Creating capstone-chart`။ Common failure: folder ရှိပြီးသားဆိုရင် error ပြမယ် — နာမည်ပြောင်းပါ ဒါမှမဟုတ် အဟောင်းကို ရှင်းပါ။ ဆောက်ပြီးရင် `ls capstone-chart` နဲ့ ဖွဲ့စည်းပုံ ကြည့်ပါ။
```bash
helm template capstone ./capstone-chart
```
Chart ကို values တွေနဲ့ ပေါင်းပြီး တကယ့် YAML တွေ ထုတ်ပြတယ် — cluster ထဲ ဘာမှ မထည့်ဘူး၊ screen မှာပဲ ပြတယ်။ Expected output: Deployment, Service စတဲ့ YAML အပြည့်အစုံ။ Common failure: template syntax မှားရင် error မှာ file နဲ့ line နံပါတ် ပြမယ် — အဲဒီနေရာကို ပြင်ပါ။ **Install မလုပ်ခင် template ထုတ်ကြည့်တာ အလေ့အကျင့်ကောင်းပဲ။**
```bash
helm lint ./capstone-chart
```
Chart မှာ အမှားရှိလား စစ်ပေးတယ် — Chart.yaml မှန်လား၊ template တွေ render ရလား။ Expected output: `1 chart(s) linted, 0 chart(s) failed`။ Common failure: warning တွေ ပေါ်လာရင် ဖတ်ပြီး ပြင်ပါ — icon မရှိတာ လို အသေးအဖွဲကနေ template error ထိ ပါနိုင်တယ်။
---

## Lesson 2 — Writing Your First Chart: Values and Upgrades
### Theory
**Chart ကို ကိုယ့် app နဲ့ ကိုက်အောင် ပြင်ပုံ။** `helm create` က nginx ဥပမာ chart ဆောက်ပေးတယ်။ ကိုယ့် capstone app အတွက် ပြင်ရမှာတွေက — `Chart.yaml` မှာ name နဲ့ version၊ `values.yaml` မှာ `image.repository` (ကိုယ့် image နာမည်)၊ `image.tag`၊ `replicaCount`၊ `service.port`၊ `ingress.enabled` နဲ့ host။ Templates ထဲက Deployment က ဒီ values တွေကို `{{ .Values.image.repository }}:{{ .Values.image.tag }}` လို နေရာတွေမှာ သုံးထားတယ်။ **စည်းကမ်း — environment အလိုက် ကွဲမယ့် တန်ဖိုးတိုင်းကို values ထဲ ထုတ်ထားပါ၊ template ထဲမှာ တိုက်ရိုက် မရေးပါနဲ့။**

**Values ပြောင်းပုံ သုံးမျိုး** — (၁) `values.yaml` ထဲက default ကို ပြင်တာ (chart ပိုင်ရှင်က လုပ်တာ)၊ (၂) `-f values-prod.yaml` နဲ့ environment file သီးသန့် ပေးတာ (အသုံးအများဆုံး)၊ (၃) `--set replicaCount=3` နဲ့ command line ကနေ တစ်ခုချင်း ပြောင်းတာ (အမြန်စမ်းဖို့ ကောင်းတယ်၊ ဒါပေမယ့် မှတ်တမ်း မကျန်လို့ production မှာ မသုံးပါနဲ့)။ ဦးစားပေးအစဉ်က --set > -f file > values.yaml default။ Production မှာ သုံးတဲ့ values ကို **Git ထဲမှာ သိမ်းထားပါ** — ဘာတန်ဖိုးနဲ့ တင်ထားလဲ မှတ်တမ်းရှိမှ ပြန်လုပ်လို့ရတယ်။

**Install / upgrade / rollback အစဉ်။** ပထမဆုံး တင်တာ `helm install capstone ./capstone-chart -n capstone --create-namespace`။ ပြင်ပြီးရင် `helm upgrade capstone ./capstone-chart -n capstone -f values-prod.yaml` — Helm က အရင် YAML နဲ့ အသစ်ကို နှိုင်းပြီး ပြောင်းတာပဲ apply လုပ်တယ်။ **အရေးကြီး အလေ့အကျင့်** — upgrade မလုပ်ခင် `helm template` ဒါမှမဟုတ် `helm upgrade --dry-run` နဲ့ ဘာပြောင်းမလဲ အရင် ကြည့်ပါ။ Upgrade မှားသွားရင် `helm history capstone -n capstone` နဲ့ version စာရင်း ကြည့်ပြီး `helm rollback capstone 1 -n capstone` နဲ့ အရင် version ကို ပြန်ချနိုင်တယ် — ဒါက Helm ရဲ့ အားအကောင်းဆုံး အချက်တွေထဲက တစ်ခုပဲ။

**Chart version နဲ့ app version က မတူဘူး။** `Chart.yaml` မှာ `version` (chart ကိုယ်တိုင်ရဲ့ version — template/values ပြောင်းတိုင်း တိုးရတယ်) နဲ့ `appVersion` (app ရဲ့ version — image tag နဲ့ ကိုက်အောင် ထားတတ်တယ်) နှစ်ခု ပါတယ်။ Chart ကို သူများနဲ့ မျှဝေတဲ့အခါ version က အရေးကြီးတယ် — ဘယ် chart version နဲ့ တင်ထားလဲ သိမှ ပြဿနာ လိုက်လို့ရတယ်။ Semantic versioning (1.2.3) သုံးပါ — အသေးအဖွဲ ပြင်ရင် နောက်ဆုံး နံပါတ်၊ feature ထပ်ထည့်ရင် အလယ် နံပါတ်၊ ကြီးကြီးမားမား ပြောင်းရင် ပထမ နံပါတ် တိုးပါ။

**Secret တွေကို values ထဲ မထည့်ပါနဲ့။** Values file ကို Git ထဲ သိမ်းရမှာမို့ password/API key တွေကို values ထဲ တိုက်ရိုက် ရေးရင် Git ထဲ ပါသွားမယ် — ဒါက အန္တရာယ်အကြီးဆုံး အမှားတွေထဲက တစ်ခုပဲ။ မှန်တဲ့ နည်းက — Secret ကို cluster ထဲမှာ သီးသန့် ဆောက်ထားပြီး (ဒါမှမဟုတ် external secrets tool သုံးပြီး) chart က `existingSecret` ဆိုတဲ့ နာမည်နဲ့ပဲ ညွှန်းတာ။ Week 35 မှာ သင်ခဲ့တဲ့ Secret စည်းကမ်းအတိုင်းပဲ — **လျှို့ဝှက်ချက်က Git ထဲ လုံးဝ မရောက်ရ**။

Real life case — developer တစ်ယောက်က production upgrade လုပ်ရင်း `--set image.tag=latest` လို့ ရိုက်မိတယ်။ `latest` က ဘယ် version အတိအကျလဲ မသိရလို့ ပြဿနာ ဖြစ်လာတဲ့အခါ ဘယ် code run နေလဲ လိုက်လို့ မရဘူး၊ rollback လုပ်တော့လည်း `latest` က အသစ်ကိုပဲ ညွှန်းနေတုန်းပဲ။ သင်ခန်းစာ — image tag ကို အတိအကျ version (ဥပမာ v1.4.2) သုံးပါ၊ production values ကို Git ထဲ သိမ်းပါ၊ `--set` ကို စမ်းသပ်ဖို့ပဲ သုံးပါ။ Helm history နဲ့ rollback က ကောင်းပေမယ့် tag မတိကျရင် အဲဒါလည်း မကယ်နိုင်ဘူး။
### Commands to Try
```bash
helm install capstone ./capstone-chart -n capstone --create-namespace
```
Chart ကို ပထမဆုံး တင်တယ် (lab cluster မှာ၊ ကိုယ့် computer ကနေ)။ Expected output: `STATUS: deployed` နဲ့ NOTES.txt က မှတ်ချက်တွေ။ Common failure: `cannot re-use a name that is still in use` ဆိုရင် release ရှိပြီးသား — `helm upgrade` သုံးပါ ဒါမှမဟုတ် နာမည်ပြောင်းပါ။ Pod မတက်ရင် Week 36 debugging အစဉ်နဲ့ စစ်ပါ။
```bash
helm upgrade capstone ./capstone-chart -n capstone --set replicaCount=3
```
Release ကို ပြင်တယ် — ဒီဥပမာမှာ replica ၃ ခု ပြောင်းတာ။ Expected output: `Release "capstone" has been upgraded` နဲ့ revision နံပါတ် တိုးသွားမယ်။ `kubectl get pods -n capstone` နဲ့ pod ၃ ခု ဖြစ်သွားလား စစ်ပါ။ Common failure: values နာမည် မှားရင် (replicaCount vs replicas) ဘာမှ မပြောင်းဘဲ တိတ်နေမယ် — values.yaml က နာမည်အတိုင်း ရေးပါ။
```bash
helm history capstone -n capstone
```
Release ရဲ့ version မှတ်တမ်း ပြတယ်။ Expected output: REVISION, STATUS (deployed/superseded), CHART, APP VERSION ကော်လံတွေ။ Common failure: namespace မှားရင် `release: not found` ပြမယ် — `-n` ကို စစ်ပါ။
```bash
helm rollback capstone 1 -n capstone
```
Release ကို revision 1 ကို ပြန်ချတယ်။ Expected output: `Rollback was a success`။ Pod တွေ အရင် အခြေအနေ ပြန်ဖြစ်သွားလား စစ်ပါ။ Common failure: revision နံပါတ် မရှိရင် error ပြမယ် — `helm history` နဲ့ အရင် ကြည့်ပါ။ သတိ — rollback က YAML ကိုပဲ ပြန်ချတာ၊ database data ကို ပြန်မချဘူး။
---

## Lesson 3 — Using Public Charts Safely
### Theory
**အကုန်လုံး ကိုယ်တိုင် ရေးစရာ မလိုဘူး။** Prometheus, Grafana, cert-manager, ingress-nginx လို နာမည်ကြီး software တွေအတွက် official Helm chart တွေ ရှိပြီးသား။ Week 32 မှာ Prometheus/Grafana တင်ခဲ့တာ မှတ်မိလား — အဲဒါတွေကို Helm chart နဲ့ တင်တာက ပုံမှန် နည်းလမ်းပဲ။ Chart တွေကို **Helm repository** (chart တွေ စုထားတဲ့ နေရာ) ကနေ ရတယ် — `helm repo add` နဲ့ repo ထည့်၊ `helm search repo` နဲ့ ရှာ၊ `helm install` နဲ့ တင်။ OCI registry ကနေလည်း chart ဆွဲလို့ရတယ် (အခုခေတ် နည်းလမ်း)။

**Repo ထည့်ပုံ အဆင့်ဆင့်** — (၁) software ရဲ့ **official docs** မှာ Helm install ညွှန်ကြားချက် ရှာပါ (Google က တွေ့တဲ့ random blog က repo URL ကို မယုံပါနဲ့)၊ (၂) `helm repo add <name> <url>` နဲ့ ထည့်ပါ၊ (၃) `helm repo update` နဲ့ စာရင်း အသစ်ယူပါ၊ (၄) `helm search repo <name>` နဲ့ chart version တွေ ကြည့်ပါ၊ (၅) `helm show values <repo>/<chart>` နဲ့ default values တွေ ဖတ်ပါ — **မတင်ခင် values ကို ဖတ်တာ အရေးကြီးတယ်**၊ default က production အတွက် မသင့်တော်တာ များတယ် (password default ထားတာ၊ resource limit မပါတာ)။

**Version ကို အတိအကျ သတ်မှတ်ပါ (pin လုပ်ပါ)။** `helm install` မှာ `--version 1.2.3` မထည့်ရင် နောက်ဆုံး version ကို ယူတယ် — ဒီနေ့ တင်တာ အဆင်ပြေပေမယ့် နောက်လ ပြန်တင်ရင် version အသစ် ရောက်လာပြီး values ပုံစံ ပြောင်းသွားလို့ ပျက်သွားနိုင်တယ်။ Production မှာ chart version ကို အတိအကျ ရေးပြီး Git ထဲ မှတ်ထားပါ၊ upgrade လုပ်ချင်ရင် version နံပါတ် ပြောင်းပြီး တမင် လုပ်ပါ။ ဒါက image tag pin လုပ်တာနဲ့ သဘောတရား အတူတူပဲ — **ပြန်လုပ်လို့ရတဲ့ (reproducible) deploy က ကောင်းတဲ့ deploy ပဲ**။

**Supply chain လုံခြုံရေး** — Chart ဆိုတာ သူများရေးထားတဲ့ YAML template တွေ၊ install လုပ်လိုက်ရင် ကိုယ့် cluster ထဲမှာ pod တွေ run မယ်၊ RBAC permission တွေ တောင်းနိုင်တယ်။ မသိတဲ့ chart ကို မတင်ခင် — (၁) official repo ကလား စစ်ပါ၊ (၂) `helm template` နဲ့ ဘာ YAML ထွက်မလဲ ကြည့်ပါ (ClusterRoleBinding လို ကြီးတဲ့ permission တောင်းထားလား)၊ (၃) image တွေက official image လား ကြည့်ပါ။ Week 28 မှာ သင်ခဲ့တဲ့ policy/review သဘောတရားအတိုင်းပဲ — **cluster ထဲ ဝင်မယ့် ပစ္စည်းတိုင်းကို စစ်ပြီးမှ ထည့်ပါ**။

**Chart ကို ကိုယ့် values နဲ့ တင်ပုံ** — default values ကို မပြင်ဘဲ ကိုယ့် values file သီးသန့် ဆောက်ပြီး `-f my-values.yaml` နဲ့ ပေးပါ။ ကိုယ့် file ထဲမှာ ပြောင်းချင်တာပဲ ရေးရတယ်၊ ကျန်တာ default အတိုင်း နေတယ်။ ဒီ file ကို Git ထဲ သိမ်းထားရင် "ငါတို့ Prometheus ကို ဘယ်လို တင်ထားလဲ" ဆိုတဲ့ မေးခွန်းကို အမြဲ ဖြေနိုင်တယ်။ Chart upgrade လုပ်တိုင်း `helm show values` အသစ်နဲ့ ကိုယ့် file ကို တိုက်စစ်ပါ — values နာမည် ပြောင်းသွားတတ်တယ်။

Real life case — အဖွဲ့တစ်ခုက Grafana chart ကို default values နဲ့ တင်ပြီး admin password ကို မပြောင်းဘဲ ထားခဲ့တယ်။ Default password က chart docs မှာ လူတိုင်း သိနေတဲ့ `admin` ပဲ ဖြစ်နေလို့ အပြင်လူက dashboard ထဲ ဝင်ကြည့်လို့ရသွားတယ်။ နောက်တစ်မျိုး — chart version pin မလုပ်ထားလို့ CI က ပြန် deploy လုပ်တဲ့အခါ chart အသစ် ရောက်လာပြီး Ingress values ပုံစံ ပြောင်းသွားလို့ site ကျသွားတယ်။ **Default values ကို ဖတ်ပါ၊ password ပြောင်းပါ၊ version pin လုပ်ပါ** — သုံးချက်လုံး လွယ်ပေမယ့် မေ့တတ်တယ်။
### Commands to Try
```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
```
Prometheus community ရဲ့ official Helm repo ကို ထည့်တယ် (ကိုယ့် computer မှာ)။ Expected output: `"prometheus-community" has been added to your repositories`။ Common failure: URL မှားရင် error ပြမယ် — official docs က URL ကို copy ကူးပါ၊ လက်နဲ့ မရိုက်ပါနဲ့။
```bash
helm repo update
```
Repo တွေက chart စာရင်း အသစ် ယူတယ်။ Expected output: repo တိုင်းအတွက် `Successfully got an update`။ Common failure: internet မရရင် fail ဖြစ်မယ် — chart ရှာမတွေ့ရင် ဒါကို အရင် run ပါ။
```bash
helm search repo prometheus-community/kube-prometheus-stack --versions | head
```
Chart ရဲ့ ရနိုင်တဲ့ version တွေ ပြတယ်။ Expected output: CHART VERSION နဲ့ APP VERSION ကော်လံတွေ။ Common failure: repo update မလုပ်ရသေးရင် version အဟောင်းပဲ ပေါ်မယ်။ Pin လုပ်မယ့် version ကို ဒီကနေ ရွေးပါ။
```bash
helm show values prometheus-community/kube-prometheus-stack | head -50
```
Chart ရဲ့ default values တွေကို ကြည့်တယ် — တင်ခင် မဖြစ်မနေ ဖတ်ရမယ့် အဆင့်။ Expected output: values.yaml အပြည့်အစုံ (comment တွေနဲ့)။ Common failure: output အရမ်းရှည်တယ် — `| grep -i password` လို စစ်ထုတ်ကြည့်ပါ၊ default password ရှိလား အရင် ရှာပါ။
---

## Lesson 4 — GitOps with Argo CD: Git Is the Source of Truth
### Theory
**GitOps ဆိုတာ ဘာလဲ။** အခုထိ deploy လုပ်ပုံက — ကိုယ့် computer ကနေ `kubectl apply` ဒါမှမဟုတ် `helm upgrade` ရိုက်ပြီး cluster ကို ပြောင်းတာ (**push model**)။ ပြဿနာက — ဘယ်သူ ဘာပြောင်းခဲ့လဲ မှတ်တမ်း မရှိဘူး၊ cluster အခြေအနေက Git ထဲက YAML နဲ့ တူသေးလား မသိဘူး၊ လူတစ်ယောက်က လက်နဲ့ ပြင်လိုက်ရင် ဘယ်သူမှ မသိဘူး။ **GitOps** က ဒါကို ပြောင်းပြန်လှန်တယ် — **Git repo က အမှန်တရား (source of truth)**၊ cluster က Git ထဲက အတိုင်း ဖြစ်နေရမယ်။ **Argo CD** ဆိုတဲ့ tool က cluster ထဲမှာ run နေပြီး Git repo ကို အမြဲ စောင့်ကြည့်ကာ ကွာခြားချက် ရှိရင် cluster ကို Git အတိုင်း ပြန်ညှိပေးတယ် (**pull model / reconciliation**)။

**Reconciliation loop ကို နားလည်ပါ။** Argo CD က မိနစ်အနည်းငယ်တိုင်း (ဒါမှမဟုတ် webhook နဲ့ ချက်ချင်း) Git ထဲက YAML နဲ့ cluster ထဲက တကယ့် အခြေအနေကို နှိုင်းယှဉ်တယ်။ ကွာနေရင် **OutOfSync** လို့ ပြတယ်။ Auto-sync ဖွင့်ထားရင် သူကိုယ်တိုင် apply လုပ်ပြီး ညှိပေးတယ်။ **Self-heal** ဖွင့်ထားရင် တစ်ယောက်ယောက်က `kubectl` နဲ့ လက်နဲ့ ပြင်လိုက်တာကိုတောင် Git အတိုင်း ပြန်ပြင်ပေးတယ်။ **Prune** ဖွင့်ထားရင် Git ကနေ ဖျက်လိုက်တဲ့ resource ကို cluster ကနေလည်း ဖျက်ပေးတယ်။ ဒီသုံးခုက GitOps ရဲ့ အဓိက ခလုတ်တွေပဲ — production မှာ ဖွင့်သင့်ပေမယ့် prune ကို သတိထားပါ၊ Git ကနေ file မှားဖျက်မိရင် cluster ကပါ ပျောက်သွားမယ်။

**Argo CD တင်ပုံ အဆင့်ဆင့် (lab cluster မှာ၊ အခမဲ့)။** (၁) `kubectl create namespace argocd`၊ (၂) `kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml` (official install YAML)၊ (၃) `kubectl get pods -n argocd -w` နဲ့ pod တွေ Running ဖြစ်အောင် စောင့်ပါ (၂-၃ မိနစ် ကြာတတ်တယ်၊ lab cluster က RAM နည်းရင် ပိုကြာမယ်)၊ (၄) admin password ကို `kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d` နဲ့ ယူပါ၊ (၅) UI ကို `kubectl port-forward svc/argocd-server -n argocd 8080:443` နဲ့ ဖွင့်ပြီး browser မှာ https://localhost:8080 ဝင်ပါ (self-signed cert warning ကို lab မှာ လက်ခံပါ)။ **သတိ** — Argo CD က resource တော်တော် စားတယ်၊ $1 lab VPS က RAM အရမ်းနည်းရင် kind cluster (ကိုယ့် computer) မှာ စမ်းတာ ပိုအဆင်ပြေတယ်။

**Application ဆိုတာ Argo CD ရဲ့ အဓိက object ပဲ။** Application YAML မှာ — ဘယ် Git repo၊ ဘယ် path (ဒါမှမဟုတ် Helm chart)၊ ဘယ် cluster/namespace ကို deploy မလဲ၊ sync policy ဘာလဲ ဆိုတာ ရေးထားတယ် (အပြည့် notes Lab Files မှာ)။ Argo CD က အဲဒီ repo ကို ဆွဲယူ၊ YAML/Helm ကို render လုပ်၊ cluster နဲ့ နှိုင်း၊ sync လုပ်ပေးတယ်။ Helm chart ကိုလည်း GitOps နဲ့ deploy လို့ရတယ် — chart ကို Git ထဲ ထည့်ထားပြီး values file ကို Git ထဲကနေ ပေးတာ ပုံမှန် ပုံစံပဲ။ **Deploy လုပ်ချင်ရင် Git မှာ commit လုပ်ရုံပဲ** — kubectl ရိုက်စရာ မလိုတော့ဘူး။

**GitOps ရဲ့ အကျိုးကျေးဇူးနဲ့ ကန့်သတ်ချက်။** ကောင်းတာက — ပြောင်းလဲမှုတိုင်းက Git commit အဖြစ် မှတ်တမ်းရှိတယ် (ဘယ်သူ၊ ဘယ်တော့၊ ဘာလို့)၊ rollback က `git revert` ပဲ၊ cluster ပျက်သွားရင် Git ကနေ အကုန် ပြန်ဆောက်လို့ရတယ်၊ လက်နဲ့ ပြင်တာတွေ အလိုအလျောက် ပြန်ညှိခံရတယ်။ ကန့်သတ်ချက်က — Git repo ဖွဲ့စည်းပုံကို စည်းကမ်းရှိရှိ ထားရတယ်၊ Secret တွေကို Git ထဲ တိုက်ရိုက် ထည့်လို့မရလို့ sealed-secrets/external-secrets လို tool ထပ်လိုတယ်၊ အရေးပေါ် ပြင်ချင်ရင်တောင် Git ကနေပဲ သွားရလို့ အစပိုင်းမှာ နှေးသလို ခံစားရတယ်။ ဒါပေမယ့် production အဖွဲ့အများစုက ဒီလမ်းကို သွားနေကြပြီ။

Real life case — ညသန်းခေါင်မှာ production ပြဿနာ ဖြစ်လို့ engineer တစ်ယောက်က `kubectl edit deployment` နဲ့ replica ကို လက်နဲ့ တိုးလိုက်တယ်၊ ပြဿနာ ပြေသွားတယ်။ ဒါပေမယ့် Git ထဲက YAML က အဟောင်းပဲ ဖြစ်နေလို့ နောက်တစ်ပတ် ပုံမှန် deploy လုပ်တဲ့အခါ replica က အဟောင်းအတိုင်း ပြန်ကျသွားပြီး ပြဿနာ ပြန်ဖြစ်လာတယ် — ဘယ်သူမှ ဘာကြောင့်လဲ မသိဘူး။ GitOps ရှိခဲ့ရင် လက်နဲ့ ပြင်တာက မိနစ်ပိုင်းအတွင်း Git အတိုင်း ပြန်ညှိခံရပြီး engineer က Git မှာ commit လုပ်ဖို့ အတင်း ဖြစ်သွားမှာ — မှတ်တမ်းလည်း ကျန်မယ်။ ဒီအပတ် exam case က ဒီအဖြစ်ပဲ။
### Commands to Try
```bash
kubectl create namespace argocd
```
Argo CD အတွက် namespace ဆောက်တယ် (lab cluster မှာ)။ Expected output: `namespace/argocd created`။ Common failure: ရှိပြီးသားဆိုရင် error ပြမယ် — ဆက်လုပ်လို့ရတယ်။
```bash
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml
```
Argo CD ကို official install YAML နဲ့ တင်တယ်။ Expected output: CRD, deployment, service တွေ created ဆိုပြီး ကြောင်းများများ။ Common failure: internet မရရင် download မရဘူး။ တင်ပြီးရင် `kubectl get pods -n argocd -w` နဲ့ Running ဖြစ်အောင် စောင့်ပါ — lab RAM နည်းရင် pod တွေ Pending ဖြစ်နေတတ်တယ်။
```bash
kubectl port-forward svc/argocd-server -n argocd 8080:443
```
Argo CD UI ကို ကိုယ့် computer ရဲ့ port 8080 ကနေ ဖွင့်တယ် — browser မှာ https://localhost:8080 ဝင်ပါ (lab self-signed warning ကို လက်ခံပါ)။ Expected output: `Forwarding from 127.0.0.1:8080 -> 8080`။ Ctrl+C နဲ့ ရပ်ပါ။ Common failure: port 8080 သုံးနေပြီးသားဆိုရင် တခြား port (8081) ပြောင်းပါ။
```bash
kubectl apply -f argocd-app.yaml
```
Argo CD Application ကို ဆောက်တယ် — Git repo နဲ့ deploy မယ့် namespace ကို ညွှန်းထားတဲ့ file (အပြည့် notes Lab Files မှာ၊ repo URL ကို ကိုယ့် repo နဲ့ အစားထိုးပါ)။ Expected output: `application.argoproj.io/capstone created`။ Common failure: repo က private ဆိုရင် Argo CD က ဝင်လို့မရဘူး — lab အတွက် public repo သုံးပါ ဒါမှမဟုတ် repo credential ချိတ်ပါ (UI Settings မှာ)။
---

## Lesson 5 — Guided Lab: Chart Your App and Deploy It with GitOps
### Theory
**Lab ရည်မှန်းချက်** — capstone app အတွက် Helm chart ရေးပြီး Git repo ထဲ တင်၊ Argo CD နဲ့ deploy လုပ်ပြီး Git မှာ values ပြောင်းရုံနဲ့ cluster ပြောင်းသွားတာကို ကိုယ်တိုင် မြင်ရမယ်။ အဆင့်အပြည့်အစုံနဲ့ file တွေက notes Lab Files မှာ ရှိတယ်။ Prerequisite — Helm တင်ထားပြီး (Module 1)၊ GitHub account ရှိပြီး (Week 1 ကနေ ရှိပြီးသား)၊ lab cluster (kind ဒါမှမဟုတ် k3s) run နေရမယ်။ **Argo CD က RAM စားလို့ kind cluster (ကိုယ့် computer) ကို အကြံပြုတယ်** — $1 lab VPS မှာ RAM မလောက်ရင် pod တွေ Pending ဖြစ်နေမယ်။

**အဆင့် ၁-၂: Chart ဆောက်ပြီး စမ်းတင်။** `helm create capstone-chart` နဲ့ စပြီး values.yaml မှာ ကိုယ့် image/replica/port ပြင်ပါ။ `helm template` နဲ့ YAML စစ်၊ `helm lint` နဲ့ အမှားစစ်၊ ပြီးရင် lab cluster မှာ `helm install` နဲ့ တိုက်ရိုက် တင်ကြည့်ပါ — အလုပ်လုပ်မှ GitOps ဘက် ဆက်သွားပါ။ **အဆင့် ၃: Git ထဲ တင်။** Chart folder ကို repo အသစ် (ဥပမာ capstone-gitops) ထဲ ထည့်ပြီး push လုပ်ပါ — `git init`၊ `git add .`၊ `git commit -m "capstone chart v1"`၊ GitHub မှာ repo ဆောက်၊ `git remote add origin <repo-url>`၊ `git push -u origin main`။ Lab အတွက် public repo က လွယ်တယ် (Secret မပါတာ သေချာပါစေ)။

**အဆင့် ၄-၅: Argo CD ချိတ်ပြီး sync လုပ်။** Argo CD တင် (Module 4 အဆင့်တွေ)၊ Application YAML မှာ ကိုယ့် repo URL ထည့်ပြီး apply လုပ်ပါ။ UI မှာ app က OutOfSync ပြနေမယ် — Sync နှိပ်လိုက်ရင် Argo CD က chart ကို render လုပ်ပြီး deploy လုပ်ပေးမယ်၊ app က Healthy + Synced ဖြစ်သွားရမယ်။ Auto-sync + self-heal ဖွင့်ထားရင် နောက်ပိုင်း Git commit တိုင်းက အလိုအလျောက် deploy ဖြစ်မယ်။ **အဆင့် ၆: Git ကနေ ပြောင်းကြည့်။** values.yaml မှာ replicaCount ကို 1 ကနေ 3 ပြောင်း၊ commit + push လုပ်ပြီး Argo CD UI မှာ sync ဖြစ်သွားတာ၊ pod ၃ ခု ဖြစ်လာတာ စောင့်ကြည့်ပါ — kubectl လုံးဝ မရိုက်ဘဲ deploy ဖြစ်သွားတာကို မြင်ရမယ်။

**အဆင့် ၇: Drift စမ်းကြည့်။** `kubectl scale deployment capstone -n capstone --replicas=5` နဲ့ လက်နဲ့ ပြောင်းကြည့်ပါ။ Self-heal ဖွင့်ထားရင် မိနစ်ပိုင်းအတွင်း replica က Git အတိုင်း 3 ကို ပြန်ကျသွားမယ်။ ဒါက GitOps ရဲ့ အနှစ်သာရပဲ — **cluster ကို လက်နဲ့ ပြင်တာ မခံဘူး၊ Git ကပဲ ပြောင်းလို့ရတယ်**။ Rollback စမ်းချင်ရင် `git revert HEAD` + push လုပ်ပါ — Argo CD က အရင် အခြေအနေကို ပြန်ညှိပေးမယ်။

**Lab ပြီးရင် ရှင်းလင်းပါ။** kind cluster ဆိုရင် `kind delete cluster --name <name>`။ k3s lab ဆိုရင် Argo CD namespace နဲ့ capstone namespace ကို ဖျက်ပါ (`kubectl delete namespace argocd capstone`) — Argo CD က resource စားနေလို့ lab ကို နှေးစေတယ်။ Repo ကိုတော့ မဖျက်ပါနဲ့ — နောက်အပတ်တွေမှာ ပြန်သုံးလို့ရတယ်၊ portfolio အဖြစ်လည်း ကောင်းတယ်။ ရလဒ်တွေကို linux-notes မှာ မှတ်တမ်းတင်ပါ — chart structure၊ sync screenshot မှတ်ချက်၊ drift စမ်းသပ်မှု ရလဒ်။

Real life case — အဖွဲ့ငယ်တစ်ခုက GitOps ပြောင်းပြီးနောက် "production မှာ ဘာပြောင်းခဲ့လဲ" ဆိုတဲ့ မေးခွန်းကို Git log ကြည့်ရုံနဲ့ ဖြေနိုင်သွားတယ်။ အရင်က deploy ဆိုတာ လူတစ်ယောက်ရဲ့ terminal ကနေ ရိုက်တာမို့ မှတ်တမ်း မရှိဘူး။ အခု ပြောင်းလဲမှုတိုင်းက pull request အဖြစ် review လုပ်ခံရတယ်၊ rollback က revert commit တစ်ခုပဲ။ စတင်ဖို့ တစ်ရက်လောက် အချိန်ယူရပေမယ့် နောက်ပိုင်း အချိန်ကုန် အများကြီး သက်သာသွားတယ်။
### Commands to Try
```bash
helm install capstone ./capstone-chart -n capstone --create-namespace --dry-run
```
တကယ် မတင်ဘဲ install ကို စမ်းကြည့်တယ် (--dry-run) — YAML မှန်လား၊ cluster က လက်ခံလား စစ်တာ။ Expected output: တကယ့် install လိုပဲ output ထွက်ပေမယ့် cluster မှာ ဘာမှ မဖြစ်ဘူး။ Common failure: dry-run မှာတောင် error ပြရင် values/template ပြင်ရမယ်။ **Production မှာ dry-run အရင် လုပ်တာ အလေ့အကျင့်ကောင်းပဲ။**
```bash
git add . && git commit -m "capstone chart v1" && git push
```
Chart ကို Git repo ထဲ တင်တယ် (chart folder ထဲကနေ run ပါ၊ remote ချိတ်ထားပြီးသား ဖြစ်ရမယ်)။ Expected output: commit ဖြစ်ပြီး push အောင်မြင်ကြောင်း။ Common failure: remote မချိတ်ရသေးရင် `git remote add origin <repo-url>` အရင် လုပ်ပါ။ Push မလုပ်ခင် Secret/password ပါမပါ နှစ်ခါ စစ်ပါ။
```bash
kubectl get application -n argocd
```
Argo CD Application အခြေအနေ ပြတယ် — SYNC STATUS နဲ့ HEALTH STATUS ကော်လံတွေ ကြည့်ပါ။ Expected output: `Synced` နဲ့ `Healthy` ဖြစ်ရမယ်။ Common failure: `OutOfSync` ဆိုရင် Git နဲ့ cluster ကွာနေတာ — auto-sync မဖွင့်ထားရင် UI မှာ Sync နှိပ်ပါ။ `Degraded` ဆိုရင် pod ပြဿနာ — Week 36 debugging နဲ့ စစ်ပါ။
```bash
kubectl scale deployment capstone -n capstone --replicas=5
```
Drift စမ်းသပ်မှု — လက်နဲ့ replica ပြောင်းကြည့်တယ်။ Expected output: `deployment.apps/capstone scaled` ပြီးရင် pod ၅ ခု ဖြစ်လာမယ်၊ ဒါပေမယ့် self-heal ဖွင့်ထားရင် မိနစ်ပိုင်းအတွင်း Git အတိုင်း ပြန်ကျသွားမယ်။ Common failure: ပြန်မကျရင် self-heal မဖွင့်ထားတာ — Application YAML ရဲ့ syncPolicy ကို စစ်ပါ။
---

## Lab Files and Step-by-Step

### File 1 — values.yaml (key parts to edit in your chart)
```yaml
replicaCount: 1
image:
  repository: nginx
  tag: "1.27-alpine"
service:
  type: ClusterIP
  port: 80
ingress:
  enabled: false
resources:
  limits: {cpu: 200m, memory: 128Mi}
  requests: {cpu: 100m, memory: 64Mi}
```
ကိုယ့် capstone image ရှိရင် `image.repository` နဲ့ `tag` ကို အဲဒါနဲ့ အစားထိုးပါ။ Resource limit တွေ ထည့်ထားတာ သတိထားပါ — Week 39 မှာ အသေးစိတ် သင်မယ်။

### File 2 — argocd-app.yaml
```yaml
apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: capstone
  namespace: argocd
spec:
  project: default
  source:
    repoURL: https://github.com/example-user/capstone-gitops.git
    targetRevision: HEAD
    path: capstone-chart
  destination:
    server: https://kubernetes.default.svc
    namespace: capstone
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true
```
- `repoURL` နေရာမှာ ကိုယ့် repo URL အစစ် ထည့်ပါ (example-user က ဥပမာ)။
- `path` က repo ထဲက chart folder လမ်းကြောင်း — chart က repo အရင်းမှာ ရှိရင် `path: .` လို့ ရေးပါ။
- `automated` မှာ prune + selfHeal ဖွင့်ထားတယ် — lab အတွက် ကောင်းတယ်၊ production မှာ prune ကို သတိထားပါ။

### Step-by-Step Lab
1. `helm create capstone-chart` ဆောက်၊ values.yaml ပြင်၊ `helm template` + `helm lint` နဲ့ စစ်ပါ။
2. Lab cluster မှာ `helm install` နဲ့ တိုက်ရိုက် တင်ကြည့် — pod Running ဖြစ်မှ ဆက်သွားပါ။ ပြီးရင် `helm uninstall capstone -n capstone` နဲ့ ပြန်ဖြုတ်ပါ (Argo CD က ပြန်တင်ပေးမယ်)။
3. Chart ကို GitHub repo အသစ် (capstone-gitops) ထဲ push လုပ်ပါ။ Secret မပါတာ စစ်ပါ။
4. Argo CD တင်ပါ (Module 4 အဆင့်တွေ) — pod တွေ Running ဖြစ်အောင် စောင့်ပါ။
5. `kubectl apply -f argocd-app.yaml` ပြီးရင် UI (port-forward) မှာ Synced + Healthy ဖြစ်လား ကြည့်ပါ။
6. values.yaml မှာ replicaCount ကို 3 ပြောင်း၊ commit + push လုပ်ပြီး pod ၃ ခု ဖြစ်လာတာ စောင့်ကြည့်ပါ (kubectl မရိုက်ဘဲ)။
7. Drift စမ်းပါ — `kubectl scale` နဲ့ 5 ပြောင်းကြည့်၊ self-heal က 3 ကို ပြန်ချတာ ကြည့်ပါ။
8. `git revert HEAD` + push နဲ့ rollback စမ်းပါ။ ရလဒ်တွေ linux-notes မှာ မှတ်တမ်းတင်ပါ။

---

## Exam Cases
> Case: တစ်ယောက်က kubectl နဲ့ လက်နဲ့ ပြင်လိုက်တယ်။ GitOps စနစ်မှာ ဘာဖြစ်မလဲ။

Argo CD က Git နဲ့ cluster ကွာနေတာ (OutOfSync/drift) ကို တွေ့မယ်။ Self-heal ဖွင့်ထားရင် လက်နဲ့ ပြင်ထားတာကို Git အတိုင်း ပြန်ညှိပစ်မယ် — ပြင်ထားတာ ပျောက်သွားမယ်။ ဒါက bug မဟုတ်ဘူး၊ GitOps ရဲ့ ရည်ရွယ်ချက်ပဲ — ပြောင်းချင်ရင် Git မှာ commit လုပ်ရမယ်၊ ဒါမှ မှတ်တမ်းကျန်ပြီး review လုပ်လို့ရတယ်။ Self-heal မဖွင့်ထားရင် OutOfSync အဖြစ်ပဲ ပြနေပြီး နောက် sync မှာ ပြန်ညှိခံရမယ် ဆိုတာပါ ရှင်းပြပါ။

> Case: helm upgrade လုပ်ပြီးနောက် app က error ပေးနေတယ်။ အမြန်ဆုံး ဘာလုပ်မလဲ၊ ပြီးရင် ဘာဆက်လုပ်မလဲ။

အမြန်ဆုံးက `helm history` ကြည့်ပြီး `helm rollback` နဲ့ အရင် revision ကို ပြန်ချတာ — user impact ကို အရင် ရပ်ပါ။ ပြီးမှ ဘာကြောင့် ပျက်လဲ လိုက်ပါ — values ပြောင်းတာ မှားလား၊ image tag မှားလား၊ template အသစ်က ပြဿနာလား။ `helm template` နဲ့ နှစ်ခု version ရဲ့ YAML နှိုင်းကြည့်ပါ။ Rollback က database data ကို ပြန်မချဘူးဆိုတာလည်း သတိထားပါ။

> Case: Argo CD မှာ app က OutOfSync + Degraded ပြနေတယ်။ ဘာတွေ အစဉ်လိုက် စစ်မလဲ။

OutOfSync က Git နဲ့ cluster ကွာနေတာ၊ Degraded က pod/resource ကျန်းမာရေး မကောင်းတာ — နှစ်ခု သီးသန့် ပြဿနာ ဖြစ်နိုင်တယ်။ UI မှာ diff ကြည့်ပြီး ဘာကွာလဲ စစ်ပါ၊ sync error ရှိလား ကြည့်ပါ (repo ဝင်မရ၊ YAML မှား)။ Degraded အတွက် pod status/describe/logs (Week 36 အစဉ်) နဲ့ စစ်ပါ။ Auto-sync ဖွင့်ထားလား၊ self-heal က လက်နဲ့ ပြင်တာကို ပြန်ညှိနေတာလား ဆိုတာပါ စဉ်းစားပါ။

---

## Cheat Sheet
```bash
helm version   # Helm တင်ထားလား စစ်
helm create capstone-chart   # Chart ပုံစံခွက် ဆောက်
helm template capstone ./capstone-chart   # YAML ထုတ်ကြည့် (cluster မထိ)
helm lint ./capstone-chart   # Chart အမှား စစ်
helm install capstone ./capstone-chart -n capstone --create-namespace   # ပထမဆုံး တင်
helm upgrade capstone ./capstone-chart -n capstone -f values-prod.yaml   # Values file နဲ့ upgrade
helm history capstone -n capstone   # Version မှတ်တမ်း ကြည့်
helm rollback capstone 1 -n capstone   # Revision 1 ကို ပြန်ချ
helm repo add <name> <url>   # Chart repo ထည့် (official URL သုံးပါ)
helm show values <repo>/<chart>   # Default values ဖတ် (တင်ခင် မဖြစ်မနေ)
kubectl get application -n argocd   # Argo CD sync/health ကြည့်
kubectl port-forward svc/argocd-server -n argocd 8080:443   # Argo CD UI ဖွင့် (localhost:8080)
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[DevOps Philosophy — Operate Software with Software](#/deep/devops-philosophy)** — DevOps ရဲ့ အရင်းခံက software ကို software နဲ့ operate လုပ်တာပါ။ SLO/error budget နဲ့ စဉ်းစားရင် 'လုံးဝ မပျက်စေရ' ဆိုတဲ့ မဖြစ်နိုင်တဲ့ ရည်မှန်းချက်အစား တိုင်းတာလို့ရတဲ့ ယုံကြည်မှု ရလာတယ်။
