# Week 36 Notes — Ingress + Deploy a Real App
30 Aug – 5 Sep 2027 · Kubernetes

## Goal
ဒီအပတ်မှာ domain ကနေ Kubernetes app ထိ လမ်းကြောင်း အပြည့်အစုံကို ဆောက်မယ် — Ingress နဲ့ host/path လမ်းခွဲတာ၊ TLS certificate ချိတ်ပြီး HTTPS လုပ်တာ၊ namespace ခွဲပြီး resource quota ချတာ၊ pod မတက်ရင် အစဉ်လိုက် debug လုပ်တာ။ အပတ်ကုန်ရင် ✅ Ingress YAML ရေးတတ်၊ ✅ namespace + quota သုံးတတ်၊ ✅ CrashLoopBackOff ကို describe/logs နဲ့ ရှာဖွေ ပြင်တတ် ရမယ်။ Lab က Week 33 က k3s lab cluster ပေါ်မှာ capstone app ကို Ingress + HTTPS နဲ့ တင်တာပဲ။

> ⚠️ Safety + cost rule — lab ကို k3s lab cluster မှာပဲ လုပ်ပါ၊ production VPN server မှာ မလုပ်ပါနဲ့။ Let's Encrypt HTTPS အတွက် ကိုယ်ပိုင် domain လိုတယ် (တစ်နှစ် $10 ဝန်းကျင်) — domain မရှိသေးရင် self-signed certificate နဲ့ အရင် စမ်းပါ၊ ပိုက်ဆံ မကုန်ဘူး။ Production domain ကို lab server ဆီ လုံးဝ မညွှန်းပါနဲ့၊ lab subdomain သီးသန့် သုံးပါ။

---

## Lesson 1 — Ingress Concepts: How Traffic Enters the Cluster
### Theory
**အရင် ပြန်သတိရပါ။** Week 34 မှာ Service အမျိုးအစားတွေ သင်ခဲ့တယ် — ClusterIP က cluster အတွင်းမှာပဲ သုံးလို့ရတယ်၊ NodePort က node ရဲ့ port မြင့်တစ်ခုကို ဖွင့်ပေးတယ်၊ LoadBalancer က cloud မှာ တကယ့် load balancer တစ်ခု တောင်းပေးတယ်။ ဒါပေမယ့် app ဆယ်ခုရှိရင် NodePort ဆယ်ခု၊ LoadBalancer ဆယ်ခု ဖြစ်လာမယ် — port နံပါတ်တွေ မှတ်ရတာ ရှုပ်တယ်၊ LoadBalancer တိုင်းက ပိုက်ဆံကုန်တယ်၊ domain နာမည်နဲ့ ခွဲလို့လည်း မရဘူး။ **Ingress** က ဒီပြဿနာကို ဖြေရှင်းတယ် — အဝင်တံခါး **တစ်ခုတည်း** ထားပြီး domain နာမည် (host) နဲ့ လမ်းကြောင်း (path) ကြည့်ပြီး အထဲက Service တွေဆီ လမ်းခွဲပို့ပေးတယ်။

**Ingress object နဲ့ Ingress Controller က မတူဘူး — ဒါက အရေးအကြီးဆုံး အချက်ပဲ။** Ingress ဆိုတာ YAML နဲ့ ရေးထားတဲ့ **စည်းမျဉ်း စာရွက်** သက်သက်ပဲ — "app.example.com လာရင် app Service ဆီ ပို့" ဆိုတဲ့ ဆန္ဒပဲ ရှိတယ်၊ သူကိုယ်တိုင် traffic မသယ်ဘူး။ တကယ် traffic သယ်ပေးတာက **Ingress Controller** ဆိုတဲ့ program (pod အဖြစ် run နေတယ်) — သူက Ingress YAML တွေကို စောင့်ကြည့်ပြီး ကိုယ့်ရဲ့ reverse proxy config ကို အလိုအလျောက် ပြင်ပေးတယ်။ Week 33 မှာ တင်ခဲ့တဲ့ **k3s မှာ Traefik ဆိုတဲ့ Ingress Controller က default ပါပြီးသား** — ဒါကြောင့် ဒီအပတ် lab မှာ controller ထပ်တင်စရာ မလိုဘူး။ Controller မရှိတဲ့ cluster မှာ Ingress YAML apply လုပ်ရင် error မပြဘဲ ဘာမှ မဖြစ်ဘူး — beginner တွေ အများဆုံး လည်တဲ့နေရာပဲ။

**လမ်းခွဲပုံ နှစ်မျိုး** — (၁) **Host-based**: `app.example.com` → app Service၊ `api.example.com` → api Service။ Domain တစ်ခုတည်းအောက်မှာ subdomain ခွဲသုံးတာ။ (၂) **Path-based**: `example.com/` → frontend၊ `example.com/api` → backend။ Domain တစ်ခုတည်းကို လမ်းကြောင်းနဲ့ ခွဲတာ။ နှစ်မျိုးလုံး တွဲသုံးလို့ရတယ်။ ဘယ် rule နဲ့မှ မကိုက်တဲ့ request လာရင် controller က **404** ပြန်ပေးတယ် (ဒါမှမဟုတ် default backend ထားထားရင် အဲဒီကို ပို့တယ်)။

**Traffic လမ်းကြောင်း အပြည့်အစုံ** ကို မြင်အောင် ကြည့်ပါ — user က browser မှာ `https://app.example.com` ရိုက်တယ် → DNS က domain ကို lab server ရဲ့ IP (ဥပမာ 203.0.113.10) ဆီ ညွှန်းတယ် → request က server ရဲ့ port 443 ကို ရောက်တယ် → Traefik pod က လက်ခံပြီး Host header က `app.example.com` ဆိုတာ ကြည့်တယ် → Ingress rule အရ app Service ဆီ ပို့တယ် → Service က ကျန်းမာတဲ့ pod တစ်ခုကို ရွေးပို့တယ် → pod ထဲက container က response ပြန်တယ်။ ဒီအပတ်ရဲ့ goal က ဒီလမ်းကြောင်းတစ်ခုလုံးကို ကိုယ်တိုင် ဆောက်တတ်ဖို့ပဲ။

**ingressClassName ဆိုတာ ဘာလဲ။** Cluster တစ်ခုမှာ controller တစ်ခုထက်ပို ရှိနိုင်တယ် (ဥပမာ Traefik ရော nginx ရော)။ Ingress YAML ထဲမှာ `ingressClassName: traefik` လို့ ရေးထားရင် "ဒီ rule ကို Traefik က ကိုင်တွယ်ပါ" လို့ ပြောတာ။ k3s မှာ Traefik က default class ဖြစ်လို့ မရေးလည်း ရတတ်ပေမယ့် **အမြဲ ရေးတဲ့ အလေ့အကျင့် လုပ်ပါ** — တခြား cluster (EKS/GKE) ရောက်ရင် class နာမည် မတူတော့ဘူး၊ မရေးထားရင် rule က ဘယ်သူမှ မကိုင်ဘဲ တိတ်တိတ်လေး ပျောက်နေမယ်။ ရှိတဲ့ class တွေကို `kubectl get ingressclass` နဲ့ စစ်လို့ရတယ်။

Real life case — VPN subscription page၊ admin panel၊ status page သုံးခုကို server တစ်ခုတည်းမှာ run ထားတယ်။ NodePort နဲ့ဆို user ကို `203.0.113.10:30080` လို link ပေးရမယ် — မှတ်ရခက်၊ ယုံကြည်မှုလည်း နည်းတယ်။ Ingress နဲ့ဆို `sub.example.com`၊ `admin.example.com`၊ `status.example.com` ဆိုပြီး သပ်သပ်ရပ်ရပ် ခွဲလို့ရတယ်၊ HTTPS certificate လည်း တံခါးတစ်ခုတည်းမှာ စီမံလို့ရတယ်။ Production မှာ app တိုင်းအတွက် LoadBalancer တစ်ခုစီ ယူတဲ့ အဖွဲ့တွေက cloud bill မှာ လတိုင်း ပိုက်ဆံ အလကား ကုန်နေတာ တွေ့ရတတ်တယ် — Ingress တစ်ခုတည်းက အဲဒါကို ဖြေရှင်းပေးတယ်။
### Commands to Try
```bash
kubectl get ingressclass
```
Cluster မှာ ဘယ် Ingress Controller class တွေ ရှိလဲ စစ်တယ်။ ကိုယ့် computer ကနေ (kubeconfig ချိတ်ပြီးသား) ဒါမှမဟုတ် lab server ပေါ်ကနေ run ပါ။ Expected output: k3s ဆိုရင် `traefik` ဆိုတဲ့ ကြောင်းတစ်ကြောင်း (default)။ Common failure: ဘာမှ မထွက်ရင် controller မရှိသေးဘူး — Ingress YAML ရေးလည်း အလုပ်လုပ်မှာ မဟုတ်ဘူး၊ အရင် controller တင်ရမယ် (k3s ဆိုရင် ပါပြီးသား ဖြစ်သင့်တယ်)။
```bash
kubectl get pods -n kube-system
```
Controller pod တကယ် run နေလား စစ်တယ်။ Expected output: `traefik-xxxxx` pod က Running ဖြစ်နေရမယ် (k3s မှာ Traefik က kube-system namespace ထဲမှာ နေတယ်)။ Common failure: traefik pod က CrashLoopBackOff ဆိုရင် Ingress အကုန် အလုပ်မလုပ်ဘူး — Module 5 debugging နည်းနဲ့ အရင် ပြင်ပါ။
```bash
kubectl get svc -n kube-system
```
Traefik ရဲ့ Service ကို ကြည့်တယ်။ Expected output: `traefik` Service က LoadBalancer type နဲ့ EXTERNAL-IP မှာ lab server IP (ဥပမာ 203.0.113.10) ပေါ်နေရမယ် — k3s ရဲ့ ServiceLB က node IP ကို သုံးပေးတာ။ Port 80 နဲ့ 443 ဖွင့်ထားတာ မြင်ရမယ်။ Common failure: EXTERNAL-IP က `<pending>` ပဲ ဖြစ်နေရင် cloud မဟုတ်တဲ့ cluster မှာ LB ပေးမယ့်သူ မရှိတာ — k3s မှာတော့ ဒါမျိုး မဖြစ်သင့်ဘူး။
```bash
curl -I http://203.0.113.10/
```
ကိုယ့် computer ကနေ lab server IP ကို တိုက်ရိုက် ခေါ်ကြည့်တယ် (203.0.113.10 က ဥပမာ IP — ကိုယ့် lab IP နဲ့ အစားထိုးပါ)။ Expected output: Traefik က ပြန်တဲ့ `HTTP/1.1 404 Not Found` — ဒါက ကောင်းတဲ့ လက္ခဏာပဲ၊ တံခါးစောင့် ရှိနေပြီး rule မရှိသေးလို့ 404 ပြန်တာ။ Common failure: connection timeout ဆိုရင် firewall က port 80 ပိတ်ထားတာ ဖြစ်နိုင်တယ် — lab VPS provider ရဲ့ firewall/security group မှာ 80/443 ဖွင့်ထားလား စစ်ပါ။
---

## Lesson 2 — Writing an Ingress: Host and Path Rules
### Theory
**Ingress YAML ရဲ့ အရိုးစု** ကို အပိုင်းလိုက် ဖတ်ပါ (အပြည့် YAML က notes ရဲ့ Lab Files section မှာ ရှိတယ်) — `apiVersion: networking.k8s.io/v1`၊ `kind: Ingress`၊ `metadata.name`၊ ပြီးရင် `spec` အောက်မှာ `ingressClassName: traefik` နဲ့ `rules` စာရင်း။ Rule တစ်ခုချင်းမှာ `host:` (domain) နဲ့ `http.paths` စာရင်း ပါတယ်။ Path တစ်ခုချင်းမှာ `path: /`၊ `pathType: Prefix`၊ `backend.service.name` နဲ့ `backend.service.port.number` ပါတယ်။ ဆိုလိုတာက — "ဒီ host၊ ဒီ path နဲ့ လာရင် ဒီ Service ရဲ့ ဒီ port ဆီ ပို့ပါ"။

**pathType သုံးမျိုး** — `Prefix` က အသုံးအများဆုံး: `/api` ဆိုရင် `/api`၊ `/api/users`၊ `/api/orders/5` အကုန် ကိုက်တယ်။ `Exact` က အတိအကျ တူမှ ကိုက်တယ် (`/api` ပဲ၊ `/api/users` မကိုက်)။ `ImplementationSpecific` က controller အလိုက် အဓိပ္ပာယ် ကွဲလို့ beginner အနေနဲ့ မသုံးပါနဲ့။ သတိထားရမှာက Prefix `/` က အကုန်လုံးနဲ့ ကိုက်တယ် — ဒါကြောင့် `/` rule ကို frontend ဆီ၊ `/api` rule ကို backend ဆီ ပို့ထားရင် controller က **ပိုရှည်တဲ့ path ကို အရင် ဦးစားပေး**တယ် (`/api/users` က `/api` နဲ့ ကိုက်လို့ backend ဆီ သွားတယ်)။

**Backend Service က မှန်နေဖို့ လိုတယ်။** Ingress က Service နာမည်နဲ့ port ကို ညွှန်းတာပဲ — Service မရှိရင်၊ port နံပါတ် မှားရင်၊ Service ရဲ့ selector က pod တွေနဲ့ မကိုက်ရင် user က **502/503 error** ရမယ်။ ဒါကြောင့် Ingress ပြဿနာ စစ်ရင် အစဉ်လိုက် သွားပါ — (၁) Ingress rule မှန်လား (`kubectl describe ingress`)၊ (၂) Service ရှိလား၊ endpoints မှာ pod IP ပါလား (`kubectl get endpoints`)၊ (၃) pod တွေ Running နဲ့ Ready ဖြစ်လား။ Endpoints ဗလာ ဖြစ်နေရင် ပြဿနာက Ingress မဟုတ်ဘူး၊ Service selector ဒါမှမဟုတ် pod readiness ပဲ။

**Host မရေးထားတဲ့ rule** ဆိုရင် ဘယ် domain နဲ့ လာလာ ကိုက်တယ် — lab မှာ domain မရှိသေးရင် ဒါက အဆင်ပြေတယ်၊ IP နဲ့ တိုက်ရိုက် ခေါ်လို့ရတယ်။ ဒါပေမယ့် production မှာ host အမြဲ ရေးပါ — မရေးရင် မဆိုင်တဲ့ domain နဲ့ လာတဲ့ request တွေပါ ကိုယ့် app ဆီ ရောက်လာမယ်။ စမ်းသပ်ဖို့ domain မရှိသေးရင် `curl -H "Host: app.example.com" http://203.0.113.10/` လို Host header ကို လက်နဲ့ ထည့်ပြီး စမ်းလို့ရတယ် — DNS မလိုဘဲ rule အလုပ်လုပ်လား စစ်တဲ့ နည်းလမ်းကောင်းပဲ။

**Annotation တွေ** — controller အလိုက် အထူးညွှန်ကြားချက်တွေကို `metadata.annotations` မှာ ရေးတယ်။ ဥပမာ Traefik မှာ HTTP ကနေ HTTPS ကို အလိုအလျောက် redirect လုပ်တာ၊ request size limit တိုးတာမျိုး။ Annotation က controller တစ်ခုနဲ့တစ်ခု မတူဘူး — nginx အတွက် ရေးထားတဲ့ annotation က Traefik မှာ အလုပ်မလုပ်ဘူး၊ error လည်း မပြဘူး။ ဒါကြောင့် annotation သုံးတိုင်း ကိုယ့် controller ရဲ့ docs မှာ အရင် စစ်ပါ။

Real life case — team တစ်ခုက `/api` path ကို backend ဆီ ပို့ဖို့ Ingress ရေးတယ်၊ ဒါပေမယ့် API call တိုင်းက frontend ရဲ့ HTML page ပဲ ပြန်လာတယ်။ အကြောင်းက pathType ကို `Exact` ထားမိလို့ `/api/users` က မကိုက်ဘဲ `/` rule (frontend) ဆီ ကျသွားတာ။ `Prefix` ပြောင်းလိုက်တာနဲ့ ပြီးသွားတယ်။ နောက်တစ်မျိုး — Ingress က 503 ပြန်နေတယ်၊ စစ်ကြည့်တော့ Service port ကို 8080 လို့ ရေးထားပေမယ့် Service က တကယ် ဖွင့်ထားတာ 80 ပဲ။ Ingress ပြဿနာ လို့ ထင်ရတာ တော်တော်များများက backend Service/port မှားတာပဲ — အစဉ်လိုက် စစ်တဲ့ အလေ့အကျင့်က အချိန် အများကြီး သက်သာစေတယ်။
### Commands to Try
```bash
kubectl apply -f ingress.yaml
```
Ingress rule ကို cluster ထဲ ထည့်တယ် (ingress.yaml က notes Lab Files section က file — ကိုယ့် computer မှာ ဆောက်ပြီး kubeconfig ချိတ်ထားတဲ့ terminal ကနေ run ပါ)။ Expected output: `ingress.networking.k8s.io/capstone created`။ Common failure: `no matches for kind "Ingress"` ဆိုရင် apiVersion မှားနေတာ — `networking.k8s.io/v1` ဖြစ်ရမယ်။
```bash
kubectl get ingress
```
Ingress စာရင်းနဲ့ host/address ကို ပြတယ်။ Expected output: NAME, CLASS (traefik), HOSTS (app.example.com), ADDRESS (lab server IP), PORTS (80)။ Common failure: ADDRESS က ဗလာ ဖြစ်နေရင် controller က rule ကို မကိုင်သေးတာ — ingressClassName မှန်လား၊ controller pod run နေလား ပြန်စစ်ပါ။
```bash
kubectl describe ingress capstone
```
Rule အသေးစိတ်နဲ့ Events ကို ပြတယ် — backend Service/port မှန်လား ဒီမှာ စစ်ပါ။ Expected output: Rules အောက်မှာ host နဲ့ path → service:port mapping ပေါ်မယ်။ Common failure: Events မှာ error ပေါ်နေရင် (ဥပမာ Service မတွေ့ဘူး) အဲဒါက စစ်ရမယ့် ပထမနေရာ။
```bash
curl -H "Host: app.example.com" http://203.0.113.10/
```
DNS မလိုဘဲ Ingress rule ကို စမ်းတယ် — Host header ကို လက်နဲ့ ထည့်ပို့တာ (IP က ဥပမာ၊ ကိုယ့် lab IP သုံးပါ)။ Expected output: ကိုယ့် app ရဲ့ HTML/response ပြန်လာရမယ်။ Common failure: 404 ပြန်လာရင် host/path rule မကိုက်တာ၊ 502/503 ဆိုရင် backend Service/pod ပြဿနာ — `kubectl get endpoints` နဲ့ ဆက်စစ်ပါ။
---

## Lesson 3 — TLS and HTTPS on Ingress
### Theory
**HTTPS က ဘာလို့ လိုတာလဲ။** HTTP က စာသားအတိုင်း (plain text) ပို့တာ — လမ်းမှာ ဘယ်သူမဆို password၊ subscription key တွေ ဖတ်လို့ရတယ်။ HTTPS က TLS နဲ့ encrypt လုပ်ပေးတယ်၊ certificate က "ဒီ server က တကယ် app.example.com ဟုတ်တယ်" လို့ သက်သေပြတယ်။ Browser တွေက HTTP site တွေကို "Not secure" လို့ ပြနေပြီ — production app ဆိုရင် HTTPS က မဖြစ်မနေ လိုတယ်။ Ingress မှာ TLS ချိတ်တာက **တံခါးတစ်ခုတည်းမှာ** certificate စီမံရတာ ဖြစ်လို့ pod တိုင်းမှာ cert ထည့်စရာ မလိုဘူး — controller က HTTPS ကို ဖြေပြီး (TLS termination) အထဲက pod တွေဆီ HTTP နဲ့ ဆက်ပို့တယ်။

**Certificate က Secret တစ်ခုအဖြစ် နေတယ်။** Ingress YAML ရဲ့ `spec.tls` အောက်မှာ `hosts: [app.example.com]` နဲ့ `secretName: app-tls` လို့ ရေးတယ်။ `app-tls` ဆိုတဲ့ Secret (type: kubernetes.io/tls) ထဲမှာ certificate (tls.crt) နဲ့ private key (tls.key) ပါတယ်။ Private key က လျှို့ဝှက်ချက် — Git ထဲ လုံးဝ မထည့်ရ၊ ဘယ်သူ့ကိုမှ မပို့ရ။ Secret မရှိရင် ဒါမှမဟုတ် host နဲ့ cert မကိုက်ရင် controller က ကိုယ်ပိုင် self-signed cert နဲ့ ပြန်ဖြေတတ်တယ် — browser က warning ပြမယ်။

**cert-manager က certificate ကို အလိုအလျောက် ယူပြီး သက်တမ်းတိုးပေးတယ်။** လက်နဲ့ cert ယူပြီး Secret ဆောက်တာက သက်တမ်းကုန်တိုင်း (Let's Encrypt ဆိုရင် ရက် ၉၀) လက်နဲ့ ပြန်လုပ်ရတယ် — မေ့သွားရင် site က warning ပြပြီး user တွေ ထွက်သွားမယ်။ **cert-manager** ဆိုတဲ့ tool ကို cluster ထဲ တင်ထားရင် Ingress မှာ annotation တစ်ကြောင်း (`cert-manager.io/cluster-issuer: letsencrypt-prod`) ထည့်ရုံနဲ့ သူက Let's Encrypt ကနေ cert တောင်းပြီး Secret ဆောက်၊ သက်တမ်းမကုန်ခင် အလိုအလျောက် တိုးပေးတယ်။ ဒါက production ရဲ့ ပုံမှန်နည်းလမ်းပဲ။

**Prerequisite တွေ အတိအကျ ပြောမယ်။** Let's Encrypt cert ရဖို့ (၁) **ကိုယ်ပိုင် domain** ရှိရမယ် (ဥပမာ example.com လို — တကယ့် domain ဝယ်ထားရမယ်၊ တစ်နှစ်ကို $10 ဝန်းကျင် ကုန်တတ်တယ်)၊ (၂) DNS မှာ `app` ဆိုတဲ့ **A record** က lab server IP ကို ညွှန်းနေရမယ်၊ (၃) server ရဲ့ port **80 နဲ့ 443** က internet ကနေ ရောက်လို့ရရမယ် (Let's Encrypt က HTTP-01 challenge နဲ့ domain ပိုင်ဆိုင်မှုကို port 80 ကနေ စစ်တယ်)။ Domain မရှိသေးရင် lab အတွက် **self-signed certificate** နဲ့ စမ်းလို့ရတယ် — browser warning ပြပေမယ့် TLS အလုပ်လုပ်ပုံကို သင်လို့ရတယ်၊ ပိုက်ဆံမကုန်ဘူး။ **သတိ — production domain ကို lab server ဆီ မညွှန်းပါနဲ့**၊ စမ်းသပ်ဖို့ subdomain သီးသန့် (ဥပမာ lab.example.com) သုံးပါ။

**cert-manager တင်ပုံ အဆင့်ဆင့်** (lab cluster မှာ၊ ကိုယ့် computer terminal ကနေ) — (၁) `kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.16.2/cert-manager.yaml` (version နံပါတ်က ဥပမာ — တင်ခါနီး official docs မှာ နောက်ဆုံး version စစ်ပါ)၊ (၂) pod တွေ Running ဖြစ်အောင် စောင့်ပါ (`kubectl get pods -n cert-manager`)၊ (၃) ClusterIssuer YAML ဆောက်ပါ (notes Lab Files မှာ အပြည့်ရှိတယ် — email နေရာမှာ ကိုယ့် email ထည့်ပါ)၊ (၄) Ingress မှာ annotation + tls section ထည့်ပြီး apply လုပ်ပါ၊ (၅) `kubectl get certificate` နဲ့ READY True ဖြစ်လား စောင့်ကြည့်ပါ။ ပထမဆုံး စမ်းရင် Let's Encrypt **staging** issuer နဲ့ အရင် စမ်းပါ — production issuer မှာ rate limit ရှိတယ်၊ အမှားများရင် တစ်ပတ်လောက် ပိတ်ခံရတတ်တယ်။

Real life case — admin တစ်ယောက်က လက်နဲ့ ယူထားတဲ့ certificate သက်တမ်းကုန်သွားတာကို မသိလိုက်ဘူး။ တနင်္လာနေ့ မနက်မှာ user အကုန်လုံး browser warning တွေ့ပြီး site ကို မဝင်ရဲကြတော့ဘူး၊ support message တွေ ပြည့်သွားတယ်။ cert-manager သုံးထားရင် သက်တမ်းမကုန်ခင် အလိုအလျောက် တိုးပြီးသား ဖြစ်နေမှာ။ နောက်တစ်မျိုး — staging မှာ မစမ်းဘဲ production issuer နဲ့ တိုက်ရိုက် စမ်းရင်း config မှားလို့ Let's Encrypt rate limit ထိပြီး တကယ့် domain အတွက် cert ယူလို့မရဘဲ ရက်အတော်ကြာ စောင့်ရတဲ့ အဖြစ်မျိုး beginner တွေ ခဏခဏ ကြုံရတယ်။
### Commands to Try
```bash
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.16.2/cert-manager.yaml
```
cert-manager ကို lab cluster ထဲ တင်တယ် (ကိုယ့် computer terminal ကနေ၊ kubeconfig ချိတ်ပြီးသား)။ Version နံပါတ်က ဥပမာ — တင်ခါနီး cert-manager official docs မှာ နောက်ဆုံး version ကို စစ်ပါ။ Expected output: namespace, CRD, deployment တွေ created ဆိုပြီး ကြောင်းများများ ထွက်မယ်။ Common failure: internet မရရင် download မရဘူး။ တင်ပြီးရင် `kubectl get pods -n cert-manager` နဲ့ pod ၃ ခု Running ဖြစ်မှ ဆက်လုပ်ပါ။
```bash
kubectl apply -f cluster-issuer.yaml
```
Let's Encrypt ကို ဆက်သွယ်မယ့် ClusterIssuer ကို ဆောက်တယ် (YAML အပြည့် notes Lab Files မှာ — email နေရာမှာ ကိုယ့် email အစစ် ထည့်ပါ၊ သက်တမ်းကုန်ခါနီး သတိပေးစာ ပို့ဖို့)။ Expected output: `clusterissuer.cert-manager.io/letsencrypt-staging created`။ Common failure: `no matches for kind "ClusterIssuer"` ဆိုရင် cert-manager CRD တွေ မတက်သေးတာ — တစ်မိနစ်လောက် စောင့်ပြီး ပြန် apply လုပ်ပါ။
```bash
kubectl get certificate
```
Certificate တောင်းထားတာ အဆင်ပြေလား စစ်တယ်။ Expected output: READY column မှာ `True` ဖြစ်ရမယ် (ပထမဆုံး ဆိုရင် ၁-၂ မိနစ် ကြာတတ်တယ်)။ Common failure: READY False ပဲ ဖြစ်နေရင် `kubectl describe certificate <name>` နဲ့ Events ကြည့်ပါ — DNS မညွှန်းရသေးတာ၊ port 80 ပိတ်နေတာ အများဆုံးပဲ။
```bash
curl -I https://app.example.com/
```
HTTPS အလုပ်လုပ်လား စစ်တယ် (app.example.com က ဥပမာ — ကိုယ့် lab subdomain သုံးပါ)။ Expected output: `HTTP/2 200` လို response။ Common failure: `SSL certificate problem` ဆိုရင် cert က self-signed ဒါမှမဟုတ် host နဲ့ မကိုက်တာ — staging cert ဆိုရင် ဒီ error က ပုံမှန်ပဲ (staging cert ကို browser က မယုံဘူး၊ စမ်းသပ်ဖို့ပဲ)။
---

## Lesson 4 — Namespaces and Resource Quotas
### Theory
**Namespace ဆိုတာ cluster တစ်ခုတည်းထဲမှာ အခန်းခွဲထားတာ။** အိမ်တစ်လုံးထဲမှာ အခန်းတွေ ခွဲထားသလိုပဲ — `dev` namespace မှာ စမ်းသပ်တဲ့ app၊ `staging` မှာ စစ်ဆေးမယ့် app၊ `production` မှာ တကယ့် app။ နာမည်တူတဲ့ resource တွေ namespace မတူရင် တွဲရှိနိုင်တယ် (dev မှာလည်း `app` Service၊ production မှာလည်း `app` Service)။ Team အလိုက်၊ project အလိုက်၊ environment အလိုက် ခွဲဖို့ သုံးတယ်။ `default` namespace က ဘာမှ မသတ်မှတ်ရင် ကျတဲ့နေရာ၊ `kube-system` က cluster ကိုယ်တိုင် သုံးတဲ့နေရာ (Traefik, CoreDNS တို့ နေတယ်) — **kube-system ထဲက ပစ္စည်းတွေကို လက်နဲ့ သွားမပြင်ပါနဲ့**။

**Namespace က security နံရံ အပြည့်အစုံ မဟုတ်ဘူး။** ဒါကို beginner တွေ မှားတတ်တယ်။ Namespace ခွဲထားရုံနဲ့ dev pod က production pod ကို network ကနေ ခေါ်လို့ မရတော့တာ မဟုတ်ဘူး — default အနေနဲ့ pod အကုန်လုံး အချင်းချင်း ခေါ်လို့ရနေသေးတယ် (Week 37 မှာ NetworkPolicy နဲ့ ပိတ်နည်း သင်မယ်)။ Namespace က အဓိကအားဖြင့် **စီစဉ်ခွဲခြားမှု (organization)** နဲ့ **quota/RBAC ချိတ်ဖို့ နယ်နိမိတ်** ပဲ။ RBAC permission ကို namespace အလိုက် ပေးလို့ရတယ် — "ဒီ developer က dev namespace မှာပဲ deploy လုပ်ခွင့်ရှိတယ်" ဆိုတာမျိုး။

**ResourceQuota က namespace တစ်ခုလုံး သုံးခွင့်ရှိတဲ့ ပမာဏကို ကန့်သတ်တယ်။** ဥပမာ dev namespace ကို CPU စုစုပေါင်း 2 core၊ memory 2Gi၊ pod အရေအတွက် 20 လို့ ကန့်ထားရင် dev က အဲဒီထက် ပိုတောင်းလို့ မရတော့ဘူး — production အတွက် resource ကျန်အောင် ကာကွယ်တာ။ Quota ထားတဲ့ namespace မှာ pod တိုင်းက **requests/limits သတ်မှတ်ထားမှ** လက်ခံတယ် (မသတ်မှတ်ရင် pod ဆောက်လို့မရဘူး) — ဒါက ကောင်းတဲ့ အလေ့အကျင့်ကို အတင်းလုပ်ခိုင်းတာပဲ။ **LimitRange** ကတော့ pod/container တစ်ခုချင်းစီရဲ့ default နဲ့ အများဆုံး ပမာဏကို သတ်မှတ်တယ်။

**နေ့တိုင်း သုံးတဲ့ အလေ့အကျင့်တွေ** — command တိုင်းမှာ `-n <namespace>` ထည့်တာ အကျင့်လုပ်ပါ၊ မထည့်ရင် default namespace ကို ကြည့်နေမိပြီး "pod ပျောက်သွားတယ်" လို့ လန့်တတ်တယ် (တကယ်က တခြား namespace မှာ ရှိနေတာ)။ `kubectl get pods -A` က namespace အကုန်လုံးကို ကြည့်တာ။ အလုပ်လုပ်နေတဲ့ namespace ကို default ပြောင်းချင်ရင် `kubectl config set-context --current --namespace=staging` သုံးပါ — ဒါပေမယ့် production namespace ကို default ထားပြီး မေ့သွားရင် အန္တရာယ်ရှိတယ်၊ terminal prompt မှာ namespace ပြထားတဲ့ tool (kubectx/kubens) သုံးတဲ့ အဖွဲ့တွေ များတယ်။

**Namespace ဖျက်တာကို သတိထားပါ။** `kubectl delete namespace dev` က အထဲက resource **အကုန်လုံး** (pod, Service, Secret, PVC အပါအဝင်) ကို ဖျက်ပစ်တယ် — ပြန်ယူလို့ မရဘူး။ Namespace ဖျက်ခါနီး `kubectl get all -n dev` နဲ့ အထဲမှာ ဘာရှိလဲ အရင် ကြည့်ပါ။ Production namespace ကို ဖျက်မိတဲ့ အဖြစ်က တကယ်ရှိတယ် — ဒါကြောင့် namespace နာမည်ကို command ရိုက်တိုင်း နှစ်ခါ ပြန်ဖတ်ပါ။

Real life case — developer တစ်ယောက်က dev namespace မှာ load test လုပ်ရင်း pod ၁၀၀ လောက် တင်လိုက်တယ်၊ node ရဲ့ CPU/RAM အကုန် ကုန်သွားပြီး production app က နှေးသွားတယ်၊ user တွေ error ရကုန်တယ်။ ResourceQuota ထားခဲ့ရင် dev က သူ့အကန့်အသတ်နဲ့သူ ရပ်သွားပြီး production က မထိခိုက်ဘူး။ နောက်တစ်မျိုး — "pod တွေ ပျောက်သွားတယ်" ဆိုပြီး အရေးပေါ် ဖုန်းဆက်တယ်၊ စစ်ကြည့်တော့ `kubectl get pods` က default namespace ကို ကြည့်နေတာ၊ app က production namespace မှာ အေးအေးဆေးဆေး run နေတယ်။ `-n` မေ့တာက beginner တိုင်း ကြုံရတဲ့ အဖြစ်ပဲ။
### Commands to Try
```bash
kubectl create namespace staging
```
Namespace အသစ် ဆောက်တယ်။ Expected output: `namespace/staging created`။ Common failure: `already exists` ဆိုရင် ရှိပြီးသား — ပြဿနာ မဟုတ်ဘူး။ YAML နဲ့ ဆောက်ချင်ရင်လည်း ရတယ် (notes Lab Files မှာ ရှိတယ်)။
```bash
kubectl get pods -n staging
```
Staging namespace ထဲက pod တွေကို ကြည့်တယ်။ Expected output: pod စာရင်း ဒါမှမဟုတ် `No resources found in staging namespace.` (အသစ်ဆိုရင် ဒါပဲ ထွက်မယ် — error မဟုတ်ဘူး)။ Common failure: `-n` မေ့ရင် default namespace ကို ကြည့်နေမိမယ်။
```bash
kubectl apply -f quota.yaml -n staging
```
ResourceQuota ကို staging namespace မှာ ချတယ် (quota.yaml က notes Lab Files က file — CPU/memory/pod အရေအတွက် ကန့်သတ်ချက်)။ Expected output: `resourcequota/staging-quota created`။ Common failure: quota ချပြီးနောက် requests မပါတဲ့ pod ဆောက်ရင် `must specify limits.cpu` လို error ပြမယ် — pod YAML မှာ resources ထည့်ရမယ် (Week 39 မှာ အသေးစိတ် သင်မယ်)။
```bash
kubectl describe quota -n staging
```
Quota သုံးထားတာ ဘယ်လောက်ရှိပြီလဲ ကြည့်တယ်။ Expected output: Resource တိုင်းအတွက် Used နဲ့ Hard (အများဆုံး) ကော်လံ နှစ်ခု။ Common failure: quota မချထားရင် `No resources found` ပြမယ်။
---

## Lesson 5 — Debugging Pods + Guided Lab: Deploy the Capstone App with HTTPS
### Theory
**Pod မတက်ရင် အစဉ်လိုက် စစ်ပါ — မှန်းပြီး မပြင်ပါနဲ့။** ပထမဆုံး `kubectl get pods` နဲ့ **STATUS** ကို ကြည့်ပါ၊ status က ပြဿနာ အမျိုးအစားကို ပြောပြတယ် — `Pending` = schedule လုပ်လို့ မရဘူး (resource မလောက်၊ quota ပြည့်၊ PVC မရ)၊ `ImagePullBackOff` = image ဆွဲလို့ မရဘူး (နာမည်/tag မှား၊ registry login လို)၊ `CrashLoopBackOff` = container စတယ်၊ သေတယ်၊ ပြန်စတယ်၊ ထပ်သေတယ် (app ကိုယ်တိုင် crash ဖြစ်နေတာ)၊ `Running` ဒါပေမယ့် READY 0/1 = readiness probe မအောင်သေးဘူး။ Status ကို ဖတ်တတ်ရင် ဘယ်ကို ဆက်စစ်ရမလဲ တန်းသိတယ်။

**ဒုတိယ — `kubectl describe pod <name>` ရဲ့ Events section။** ဒီမှာ Kubernetes က ဘာလုပ်ခဲ့တယ်၊ ဘာမှာ ပိတ်နေတယ်ဆိုတာ အချိန်စဉ်နဲ့ ရေးထားတယ် — image ဆွဲမရတဲ့ အကြောင်း၊ probe fail ဖြစ်တာ၊ quota ပြည့်တာ အကုန် ဒီမှာ ပေါ်တယ်။ Beginner တွေ describe ကို ကျော်ပြီး တန်းပြင်ဖို့ ကြိုးစားတတ်တယ် — **Events ကို အရင် ဖတ်ပါ**၊ အဖြေက တော်တော်များများ အဲဒီမှာပဲ ရှိတယ်။ Cluster တစ်ခုလုံးရဲ့ event တွေကို အချိန်စဉ်နဲ့ ကြည့်ချင်ရင် `kubectl get events --sort-by=.lastTimestamp` သုံးပါ။

**တတိယ — logs ကြည့်ပါ။** `kubectl logs <pod>` က container ရဲ့ output (stdout/stderr) ကို ပြတယ် — app က ဘာကြောင့် crash ဖြစ်လဲ (config မှား၊ database ချိတ်မရ၊ port ထပ်နေ) ဆိုတာ log မှာ ရေးထားတတ်တယ်။ Pod က restart ဖြစ်ပြီးသားဆိုရင် လက်ရှိ container log က အသစ်ဖြစ်နေမယ် — **သေသွားတဲ့ အရင် container ရဲ့ log ကို `kubectl logs <pod> --previous` နဲ့ ကြည့်ပါ**၊ CrashLoopBackOff မှာ ဒါက အရေးအကြီးဆုံး command ပဲ။ Container ထဲ ဝင်ကြည့်ချင်ရင် `kubectl exec -it <pod> -- sh` သုံးပါ (image မှာ shell ပါမှ ရမယ် — distroless image တွေမှာ မပါဘူး)။

**CrashLoopBackOff ကို နားလည်ပါ။** Container သေတိုင်း Kubernetes က ချက်ချင်း ပြန်မစဘဲ စောင့်ချိန်ကို တဖြည်းဖြည်း တိုးသွားတယ် (10s, 20s, 40s ... အများဆုံး 5 မိနစ်) — ဒါက BackOff ဆိုတဲ့ အပိုင်းပဲ၊ system ကို crash loop ကနေ ကာကွယ်တာ။ RESTARTS column က ဘယ်နှစ်ခါ သေပြီးပြီလဲ ပြတယ်။ အကြောင်းရင်း အများဆုံးတွေက — config/env var မှားတာ၊ Secret/ConfigMap မရှိတာ၊ database ချိတ်မရတာ၊ app က စစချင်း exit လုပ်တာ (ဥပမာ command မှား)။ **Pod ကို delete လုပ်ရုံနဲ့ မပျောက်ဘူး** — Deployment က pod အသစ် ပြန်ဆောက်ပြီး အဲဒါလည်း crash ဖြစ်ဦးမှာပဲ၊ အရင်းအမြစ်ကို ပြင်ရတယ်။

**ဒီအပတ် Guided Lab** — capstone app ကို namespace သီးသန့်မှာ Ingress + HTTPS နဲ့ တင်မယ်။ အဆင့်အပြည့်အစုံနဲ့ YAML file တွေက notes ရဲ့ Lab Files and Step-by-Step section မှာ ရှိတယ်။ အကျဉ်းချုပ် — (၁) `capstone` namespace ဆောက်၊ (၂) app Deployment + Service apply လုပ်၊ pod Ready ဖြစ်အောင် စောင့်၊ (၃) Ingress apply လုပ်၊ Host header နဲ့ စမ်း၊ (၄) domain ရှိရင် DNS A record ညွှန်းပြီး cert-manager နဲ့ HTTPS ချိတ် (မရှိရင် self-signed နဲ့ စမ်း)၊ (၅) တမင် pod တစ်ခုကို config မှားအောင် လုပ်ပြီး CrashLoopBackOff ကို describe + logs --previous နဲ့ ရှာဖွေ ပြင်ကြည့်။ Lab ကို **lab cluster (k3s) မှာပဲ** လုပ်ပါ၊ production server မှာ မလုပ်ပါနဲ့။

Real life case — ညသန်းခေါင်မှာ app က CrashLoopBackOff ဖြစ်နေတယ်လို့ alert တက်လာတယ်။ Admin က pod ကို delete လုပ်တယ်၊ အသစ်ပြန်တက်ပြီး ထပ်ကျ၊ ထပ် delete လုပ်တယ် — တစ်နာရီကြာလည်း မကောင်းဘူး။ တကယ့်အကြောင်းက နေ့လည်က ပြောင်းလိုက်တဲ့ Secret ထဲမှာ database password အမှား ပါသွားတာ၊ `kubectl logs --previous` မှာ "password authentication failed" လို့ ရှင်းရှင်း ရေးထားတယ်။ Logs ကို အရင် ကြည့်ခဲ့ရင် ၂ မိနစ်နဲ့ ပြီးမယ့် ကိစ္စ။ စည်းကမ်း — **status → describe Events → logs (previous အပါအဝင်)** ဒီအစဉ်ကို အမြဲ လိုက်ပါ။
### Commands to Try
```bash
kubectl get pods -n capstone -w
```
Pod တွေ တက်လာတာ live စောင့်ကြည့်တယ် (-w = watch)။ Expected output: STATUS က ContainerCreating → Running ပြောင်းသွားပြီး READY 1/1 ဖြစ်လာရမယ်။ Ctrl+C နဲ့ ရပ်ပါ။ Common failure: Pending မှာပဲ ရပ်နေရင် resource/quota ပြဿနာ — describe နဲ့ Events ကြည့်ပါ။
```bash
kubectl describe pod <pod-name> -n capstone
```
Pod အသေးစိတ်နဲ့ Events ကို ပြတယ် (<pod-name> နေရာမှာ တကယ့် pod နာမည် ထည့်ပါ — get pods မှာ မြင်ရတဲ့ နာမည်)။ Expected output: အောက်ဆုံးမှာ Events section — image ဆွဲတာ၊ probe fail၊ schedule မရတာ အကုန် ဒီမှာ။ Common failure: pod နာမည် မှားရင် NotFound ပြမယ် — နာမည်ကို copy ကူးထည့်ပါ။
```bash
kubectl logs <pod-name> -n capstone --previous
```
သေသွားတဲ့ အရင် container ရဲ့ log ကို ကြည့်တယ် — CrashLoopBackOff မှာ အရေးအကြီးဆုံး command။ Expected output: app crash ဖြစ်ခါနီး ရေးခဲ့တဲ့ error message တွေ။ Common failure: `previous terminated container not found` ဆိုရင် pod က တစ်ခါမှ restart မဖြစ်သေးတာ — --previous မပါဘဲ ကြည့်ပါ။
```bash
kubectl get events -n capstone --sort-by=.lastTimestamp
```
Namespace ထဲက event အကုန်ကို အချိန်စဉ်နဲ့ ပြတယ် — ဘာတွေ ဖြစ်ခဲ့လဲ ဇာတ်လမ်း တစ်ပုဒ်လုံး မြင်ရတယ်။ Expected output: Normal/Warning event တွေ အချိန်နဲ့တကွ။ Common failure: event တွေက တစ်နာရီလောက်ပဲ သိမ်းထားတယ် — ကြာမှ ကြည့်ရင် ပျောက်သွားတတ်တယ်။
---

## Lab Files and Step-by-Step

### File 1 — ingress.yaml
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: capstone
  namespace: capstone
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt-staging
spec:
  ingressClassName: traefik
  tls:
    - hosts:
        - app.example.com
      secretName: app-tls
  rules:
    - host: app.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: capstone
                port:
                  number: 80
```
- `app.example.com` နေရာမှာ ကိုယ့် lab subdomain ထည့်ပါ (domain မရှိရင် host/tls ဖြုတ်ပြီး IP နဲ့ စမ်းပါ)။ Service နာမည်/port က capstone Service နဲ့ ကိုက်ရမယ် — မကိုက်ရင် 503 ရမယ်။

### File 2 — quota.yaml
```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: staging-quota
spec:
  hard:
    requests.cpu: "2"
    requests.memory: 2Gi
    limits.cpu: "4"
    limits.memory: 4Gi
    pods: "20"
```

### File 3 — cluster-issuer.yaml
```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-staging
spec:
  acme:
    server: https://acme-staging-v02.api.letsencrypt.org/directory
    email: you@example.com
    privateKeySecretRef:
      name: letsencrypt-staging-key
    solvers:
      - http01:
          ingress:
            class: traefik
```
- `email` နေရာမှာ ကိုယ့် email အစစ် ထည့်ပါ။ Staging အဆင်ပြေမှ server URL ကို production (`https://acme-v02.api.letsencrypt.org/directory`) ပြောင်းပြီး issuer နာမည်လည်း `letsencrypt-prod` ပြောင်းပါ။

### Step-by-Step Lab
1. `kubectl create namespace capstone` — namespace ဆောက်ပါ။
2. Capstone Deployment + Service ကို capstone namespace မှာ apply လုပ်ပါ (Week 34/35 YAML တွေ၊ namespace: capstone ထည့်ပါ)။ `kubectl get pods -n capstone -w` နဲ့ Ready ဖြစ်အောင် စောင့်ပါ။
3. `kubectl apply -f ingress.yaml` ပြီးရင် `kubectl get ingress -n capstone` မှာ ADDRESS ပေါ်လား စစ်ပါ။
4. `curl -H "Host: app.example.com" http://203.0.113.10/` နဲ့ စမ်းပါ (IP က ဥပမာ — ကိုယ့် lab IP သုံးပါ)။ App response ပြန်လာရမယ်။
5. Domain ရှိရင် — DNS မှာ A record ကို lab IP ညွှန်းပါ၊ cert-manager တင်ပါ၊ ClusterIssuer apply လုပ်ပါ၊ `kubectl get certificate -n capstone` မှာ READY True စောင့်ပါ၊ `curl -I https://app.example.com/` နဲ့ စစ်ပါ။
6. Debug လေ့ကျင့်ခန်း — Deployment ရဲ့ env var တစ်ခုကို တမင် မှားအောင် ပြင်ပြီး apply လုပ်ပါ။ Pod CrashLoopBackOff ဖြစ်လာရင် status → describe Events → logs --previous အစဉ်နဲ့ ရှာပြီး ပြန်ပြင်ပါ။
7. ရလဒ်တွေကို linux-notes repo မှာ commit + push လုပ်ပါ — Ingress YAML၊ curl output၊ debug လုပ်ခဲ့တဲ့ အဆင့်တွေ။

---

## Exam Cases
> Case: pod က CrashLoopBackOff ဖြစ်နေတယ်။ ဘာတွေ အစဉ်လိုက် စစ်မလဲ။

အရင် `kubectl get pods` နဲ့ STATUS နဲ့ RESTARTS အရေအတွက် ကြည့်ပါ။ ပြီးရင် `kubectl describe pod` ရဲ့ Events မှာ Kubernetes ဘက်က အကြောင်း (image, probe, quota) ရှာပါ။ နောက်ဆုံး `kubectl logs --previous` နဲ့ app ကိုယ်တိုင် ရေးခဲ့တဲ့ error ကို ဖတ်ပါ — config မှား၊ Secret မရှိ၊ database ချိတ်မရ စတာတွေ စဉ်းစားပါ။ Pod delete လုပ်ရုံနဲ့ ဘာလို့ မပျောက်လဲ ဆိုတာပါ ရှင်းပြပါ။

> Case: Ingress apply လုပ်ပြီးပြီ၊ curl ခေါ်ရင် 404 ပဲ ပြန်လာတယ်။ Pod တွေက Running ဖြစ်နေတယ်။ ဘာတွေ စစ်မလဲ။

404 ဆိုတာ controller က rule နဲ့ မကိုက်တဲ့ request လို့ ပြောတာ။ Host header/domain မှန်လား၊ path နဲ့ pathType မှန်လား၊ ingressClassName က traefik ဟုတ်လား စစ်ပါ။ `kubectl get ingress` မှာ ADDRESS ပေါ်လား၊ `kubectl describe ingress` မှာ rule mapping မှန်လား ကြည့်ပါ။ 404 နဲ့ 503 ကွာခြားချက် (rule မကိုက် vs backend မရှိ) ကိုပါ စဉ်းစားပါ။

> Case: staging namespace မှာ pod အသစ် တင်တာ Pending မှာပဲ ရပ်နေတယ်။ တခြား namespace က pod တွေက အဆင်ပြေတယ်။ ဘာဖြစ်နိုင်လဲ။

Namespace တစ်ခုတည်းမှာပဲ ဖြစ်တာဆိုတော့ ResourceQuota ပြည့်နေတာ ဖြစ်နိုင်တယ် — `kubectl describe quota -n staging` နဲ့ Used/Hard ကြည့်ပါ၊ `kubectl describe pod` Events မှာ quota error ပေါ်လား စစ်ပါ။ Pod မှာ requests သတ်မှတ်ထားလား၊ quota တိုးသင့်လား ဒါမှမဟုတ် မလိုတဲ့ pod တွေ ရှင်းသင့်လား စဉ်းစားပါ။

---

## Cheat Sheet
```bash
kubectl get ingressclass   # Controller class ဘာရှိလဲ စစ် (k3s = traefik)
kubectl get pods -n kube-system   # Traefik controller pod run နေလား စစ်
kubectl apply -f ingress.yaml   # Ingress rule ထည့်
kubectl get ingress   # Ingress host/address ကြည့်
kubectl describe ingress capstone   # Rule mapping + Events ကြည့်
curl -H "Host: app.example.com" http://203.0.113.10/   # DNS မလိုဘဲ host rule စမ်း (IP က ဥပမာ)
kubectl get certificate   # Certificate READY ဖြစ်လား စစ်
kubectl create namespace staging   # Namespace ဆောက်
kubectl get pods -n staging   # Namespace ထဲက pod ကြည့် (-n မမေ့ပါနဲ့)
kubectl get pods -A   # Namespace အကုန်လုံးက pod ကြည့်
kubectl describe quota -n staging   # Quota Used/Hard ကြည့်
kubectl logs <pod> --previous   # CrashLoopBackOff — အရင် container log
kubectl get events --sort-by=.lastTimestamp   # Event တွေ အချိန်စဉ်နဲ့ ကြည့်
```
