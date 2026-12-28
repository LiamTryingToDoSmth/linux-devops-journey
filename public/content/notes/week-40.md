# Week 40 Notes — Managed Kubernetes + Cluster Operations
27 Sep – 3 Oct 2027 · Kubernetes Advanced

## Goal
ဒီအပတ်မှာ EKS/GKE လို managed Kubernetes သုံးမလား၊ ကိုယ်တိုင် k3s run မလား ဆိုတဲ့ ဆုံးဖြတ်ချက်ကို data နဲ့ ချတတ်အောင် သင်မယ် — trade-off နှိုင်းယှဉ်တာ၊ တကယ့် ကုန်ကျစရိတ် တွက်တာ၊ cluster upgrade အဆင့်ဆင့်၊ Velero နဲ့ backup/restore။ အပတ်ကုန်ရင် ✅ trade-off ရှင်းပြတတ်၊ ✅ upgrade plan ရေးတတ်၊ ✅ cost တွက်တတ် ရမယ်။ Lab က managed cluster တစ်ခု စမ်းပြီး app တင်ကြည့်တာ (အစားထိုး အခမဲ့ နည်းလမ်းလည်း ပါတယ်)။

> ⚠️ Cost rule — ဒီအပတ် lab က ပိုက်ဆံ ကုန်နိုင်တယ်။ Managed cluster မဆောက်ခင် budget/billing alert ကို အရင် ချပါ။ Card မရှိရင် ဒါမှမဟုတ် မထည့်ချင်ရင် lab ကို ကျော်ပြီး kind/k3s မှာပဲ လုပ်ပါ — သင်ခန်းစာ အတူတူပဲ။ စမ်းပြီးရင် app → cluster အစဉ်နဲ့ အကုန် ဖျက်ပြီး console မှာ LB/volume ကျန်မကျန် စစ်ပါ။

---

## Lesson 1 — Managed vs Self-Hosted: The Real Trade-Off
### Theory
**အရင် အခြေခံကို ရှင်းမယ်။** Kubernetes cluster မှာ အပိုင်းနှစ်ပိုင်း ရှိတယ် — **control plane** (API server, etcd, scheduler, controller manager — cluster ရဲ့ ဦးနှောက်) နဲ့ **worker node** တွေ (pod တွေ တကယ် run တဲ့နေရာ)။ **Self-hosted** ဆိုတာ နှစ်ပိုင်းလုံးကို ကိုယ်တိုင် run တာ — Week 33 က k3s က ဒီပုံစံပဲ (VPS တစ်လုံးတည်းမှာ နှစ်ပိုင်းလုံး ပါတယ်)။ **Managed Kubernetes** (AWS EKS, Google GKE, Azure AKS, DigitalOcean DOKS) ဆိုတာ cloud provider က control plane ကို run ပေးပြီး ကိုယ်က worker node တွေနဲ့ app တွေပဲ စီမံရတာ။

**Managed က ဘာတွေ လုပ်ပေးလဲ။** Control plane ကို highly available ဖြစ်အောင် ထိန်းပေးတယ် (etcd backup အပါအဝင်)၊ control plane upgrade ကို ခလုတ်တစ်ချက် နှိပ်ရုံနဲ့ လုပ်လို့ရတယ်၊ node တွေ ပျက်ရင် အလိုအလျောက် အစားထိုးပေးတယ်၊ cloud ရဲ့ load balancer/storage/IAM နဲ့ ချိတ်ဆက်မှု အဆင်သင့် ပါတယ်။ **မလုပ်ပေးတာတွေက** — ကိုယ့် app ရဲ့ ပြဿနာ၊ ကိုယ့် YAML အမှား၊ ကုန်ကျစရိတ် ထိန်းချုပ်မှု။ Managed ဆိုတာ "ဘာမှ စဉ်းစားစရာ မလိုဘူး" မဟုတ်ဘူး၊ "control plane ထိန်းသိမ်းရတဲ့ အလုပ်ကို လွှဲပေးတာ" ပဲ။

**Self-hosted (k3s on VPS) ရဲ့ အားသာချက်** — ကုန်ကျစရိတ် အရမ်းနည်းတယ် ($5-10/month VPS တစ်လုံးနဲ့ cluster တစ်ခု ရတယ်)၊ အကုန်လုံး ကိုယ့်ထိန်းချုပ်မှုအောက်မှာ ရှိတယ်၊ သင်ယူဖို့ အကောင်းဆုံး (အထဲက အလုပ်လုပ်ပုံ မြင်ရတယ်)။ **အားနည်းချက်** — control plane က node တစ်ခုတည်းမှာ ရှိရင် အဲဒီ node ပျက်တာနဲ့ cluster တစ်ခုလုံး ကျတယ်၊ upgrade/backup/security patch က ကိုယ့်တာဝန်၊ ညသန်းခေါင် ပျက်ရင် ကိုယ်ပဲ ထပြင်ရတယ်။ William ရဲ့ VPN service လို user ရှိတဲ့ production အတွက် ဒီ trade-off ကို သေချာ စဉ်းစားရတယ်။

**ဘယ်သူက ဘာကို ရွေးသင့်လဲ။** အဖွဲ့သေးပြီး Kubernetes ကျွမ်းကျင်သူ မရှိရင် managed က ပိုလုံခြုံတယ် — control plane ပျက်တဲ့ ညကို ကိုယ်တိုင် မခံရဘူး။ Budget အရမ်းနည်းပြီး app က သေးရင် k3s on VPS က လုံလောက်တယ် (startup အများစု ဒီလိုပဲ စတယ်)။ အဖွဲ့ကြီးပြီး compliance လိုအပ်ချက် ရှိရင်၊ ဒါမှမဟုတ် cloud service တွေနဲ့ နက်နက်ရှိုင်းရှိုင်း ချိတ်ရရင် managed က စံနှုန်းပဲ။ **အရေးကြီးတာ** — Kubernetes ကိုယ်တိုင်က လိုအပ်လား အရင် မေးပါ။ App တစ်ခုတည်း၊ server တစ်လုံးတည်းဆိုရင် Docker Compose ဒါမှမဟုတ် systemd service က ပိုရိုးရှင်းပြီး ပိုသက်သာတယ် — Kubernetes က app များလာမှ၊ team ကြီးလာမှ တန်ဖိုး ရှိလာတာ။

**Provider အလိုက် ကွာခြားချက် အကျဉ်း** (ဈေးနှုန်းတွေ ပြောင်းတတ်လို့ console မှာ အမြဲ ပြန်စစ်ပါ) — **EKS (AWS)**: control plane တစ်နာရီ $0.10 ဝန်းကျင် (တစ်လ $73 လောက်) + node တွေ သီးသန့်၊ AWS ecosystem နဲ့ ချိတ်တာ အားကောင်းတယ်။ **GKE (Google)**: Kubernetes ကို တီထွင်ခဲ့တဲ့ Google ရဲ့ service၊ Autopilot mode မှာ node စီမံစရာ မလိုဘူး။ **AKS (Azure)**: control plane အခမဲ့၊ node ပဲ ပေးရတယ်။ **DOKS (DigitalOcean)**: control plane အခမဲ့၊ ရိုးရှင်းတယ်၊ ဈေးသက်သာတယ် — အဖွဲ့သေးတွေအတွက် လူကြိုက်များတယ်။ Lab အတွက် စမ်းမယ်ဆိုရင် Module 5 မှာ အသက်သာဆုံး နည်းလမ်း ရေးထားတယ်။

Real life case — startup အသေးတစ်ခုက "Kubernetes သုံးမှ professional ဖြစ်မယ်" ဆိုပြီး EKS cluster ဆောက်လိုက်တယ်။ App က တစ်ခုတည်း၊ user က ရာဂဏန်းပဲ ရှိသေးတယ်။ လစဉ် bill က control plane $73 + node ၃ လုံး + load balancer + NAT gateway ပေါင်းပြီး $250 ကျော် ဖြစ်သွားတယ် — VPS တစ်လုံးနဲ့ $10 ပဲ ကုန်မယ့် အလုပ်အတွက်။ တစ်နှစ်ကြာတော့ k3s on VPS ကို ပြန်ဆင်းသွားပြီး ပိုက်ဆံ သက်သာသွားတယ်။ သင်ခန်းစာ — **နည်းပညာကို လိုအပ်ချက်နဲ့ ကိုက်အောင် ရွေးပါ၊ ခေတ်မီချင်ရုံနဲ့ မရွေးပါနဲ့**။ ဒီအပတ် exam case က ဒီဆုံးဖြတ်ချက်ပဲ။
### Commands to Try
```bash
kubectl config get-contexts
```
Kubeconfig ထဲက cluster context တွေ ပြတယ် — ဘယ် cluster တွေကို ချိတ်ထားလဲ၊ လက်ရှိ ဘယ်ဟာကို သုံးနေလဲ (*)။ Expected output: CURRENT, NAME, CLUSTER, AUTHINFO ကော်လံတွေ။ Common failure: context တစ်ခုပဲ ရှိရင် အဲဒါက lab cluster ပဲ။ **Managed cluster စမ်းတဲ့အခါ context ပြောင်းတာ သတိထားပါ** — production context မှာ lab command ရိုက်မိတာ အန္တရာယ်ရှိတယ်။
```bash
kubectl config use-context <context-name>
```
လက်ရှိ cluster ကို ပြောင်းတယ် (<context-name> နေရာမှာ တကယ့် နာမည်)။ Expected output: `Switched to context "...".`။ Common failure: နာမည် မှားရင် error ပြမယ် — get-contexts နဲ့ အရင် ကြည့်ပါ။ **အလေ့အကျင့်** — command မရိုက်ခင် `kubectl config current-context` နဲ့ ဘယ် cluster မှာလဲ အရင် စစ်ပါ၊ အထူးသဖြင့် delete command တွေ မရိုက်ခင်။
```bash
kubectl version
```
kubectl client နဲ့ cluster server version ပြတယ်။ Expected output: Client Version နဲ့ Server Version ကြောင်း နှစ်ကြောင်း။ Common failure: server version မပေါ်ရင် cluster ကို ချိတ်မရတာ — context/kubeconfig စစ်ပါ။ Client နဲ့ server version ကွာတာ တစ်ခုထက် ပိုရင် upgrade စဉ်းစားရမယ် (Module 3)။
```bash
kubectl get nodes -o wide
```
Node တွေရဲ့ version, OS, IP ပြတယ်။ Expected output: VERSION column မှာ kubelet version (ဥပမာ v1.31.x)။ Common failure: node version တွေ မတူရင် upgrade တစ်ဝက်တစ်ပျက် ဖြစ်နေတာ — Module 3 အစဉ်အတိုင်း ပြီးအောင် လုပ်ပါ။
---

## Lesson 2 — What Managed Kubernetes Actually Costs
### Theory
**Bill က အပိုင်းများများ ပေါင်းထားတာ — တစ်ခုချင်း ကြည့်ပါ။** Managed cluster ရဲ့ လစဉ် ကုန်ကျစရိတ်က — (၁) **Control plane** (EKS/GKE ဆိုရင် တစ်လ $73 ဝန်းကျင်၊ AKS/DOKS ဆိုရင် အခမဲ့)၊ (၂) **Worker node** တွေ (VM ဈေးအတိုင်း — ဥပမာ 2 CPU/4GB node တစ်လုံး တစ်လ $30-50 ဝန်းကျင်၊ provider အလိုက် ကွဲတယ်)၊ (၃) **Load balancer** (Ingress/Service type LoadBalancer တိုင်းအတွက် တစ်လ $15-25 ဝန်းကျင် — Week 36 မှာ Ingress တစ်ခုတည်း သုံးဖို့ ပြောခဲ့တာ ဒါကြောင့်ပဲ)၊ (၄) **Storage** (persistent volume တွေ GB အလိုက်)၊ (၅) **Network** (NAT gateway တစ်လ $32 ဝန်းကျင် + data transfer)။ ဈေးနှုန်းတွေ ပြောင်းတတ်လို့ **မဆောက်ခင် provider ရဲ့ pricing calculator မှာ အမြဲ တွက်ကြည့်ပါ**။

**ဥပမာ တွက်ပြမယ် — EKS မှာ app သေးသေးတစ်ခု။** Control plane $73 + node ၂ လုံး (တစ်လုံး $40) $80 + load balancer $20 + NAT gateway $32 + storage $5 = **တစ်လ $210 ဝန်းကျင်**။ တူညီတဲ့ app ကို VPS ပေါ်က k3s နဲ့ run ရင် $10-20 ပဲ။ DOKS ဆိုရင် control plane အခမဲ့ + node ၂ လုံး (တစ်လုံး $24) + LB $12 = **တစ်လ $60 ဝန်းကျင်**။ ဒီကွာခြားချက်က startup အသေးအတွက် ကြီးမားတယ်။ ဒါပေမယ့် အဖွဲ့ကြီးအတွက် engineer တစ်ယောက်ရဲ့ အချိန် တစ်နာရီက $50+ တန်တယ် — control plane ထိန်းသိမ်းရတဲ့ အချိန်ကို ပိုက်ဆံနဲ့ လဲတာက တန်တယ်။ **ကုန်ကျစရိတ်ကို ပိုက်ဆံတစ်ခုတည်းနဲ့ မတွက်ပါနဲ့၊ အချိန်ပါ ထည့်တွက်ပါ။**

**မမြင်ရတဲ့ ကုန်ကျစရိတ်တွေ (hidden costs)။** အများဆုံး မေ့တတ်တာတွေက — cluster ဖျက်လိုက်ပေမယ့် **load balancer နဲ့ volume တွေ ကျန်ခဲ့တာ** (Kubernetes က ဆောက်ခဲ့တဲ့ cloud resource တွေက cluster ဖျက်ရုံနဲ့ အလိုအလျောက် မပျောက်ဘူး၊ bill ဆက်တက်နေတယ်)၊ **NAT gateway** (private subnet က node တွေ internet ထွက်ဖို့ လိုတယ်၊ တစ်လ $32+)၊ **data transfer out** (user များရင် တက်လာတယ်)၊ **log/metrics သိမ်းတာ**။ Lab စမ်းပြီးရင် cluster တင်မကဘဲ LB, volume, IP အကုန် ဖျက်ပြီးလား console မှာ စစ်ပါ — Module 5 မှာ အဆင့်ဆင့် ရေးထားတယ်။

**ကုန်ကျစရိတ် ထိန်းချုပ်ပုံ။** (၁) **Budget alert** ကို cluster မဆောက်ခင် အရင် ချပါ — ဥပမာ $20 ကျော်ရင် email ပို့ခိုင်းပါ (AWS Budgets, GCP billing alert — အခမဲ့)။ (၂) Node အရေအတွက်နဲ့ အရွယ်ကို လိုသလောက်ပဲ ထားပါ — right-sizing (Week 39)။ (၃) **Spot/preemptible node** တွေ သုံးရင် 60-90% သက်သာတယ် (ဒါပေမယ့် အချိန်မရွေး ပြန်သိမ်းခံရနိုင်လို့ stateless app အတွက်ပဲ)။ (၄) Dev/staging cluster ကို ညဘက်/ပိတ်ရက်မှာ ပိတ်ထားပါ။ (၅) LoadBalancer Service အများကြီး အစား Ingress တစ်ခုတည်း သုံးပါ။

**Free tier နဲ့ credit တွေ။** Cloud provider အသစ် account ဖွင့်ရင် credit ရတတ်တယ် — AWS က free tier၊ GCP က $300 credit (ရက် ၉၀)၊ DigitalOcean က referral credit စသဖြင့် (အခြေအနေတွေ ပြောင်းတတ်လို့ account ဖွင့်ချိန်မှာ စစ်ပါ)။ **သတိ** — credit ကုန်သွားရင် card ကနေ အလိုအလျောက် ဖြတ်မယ်။ Card ထည့်ရတဲ့ account ဆိုရင် budget alert က မဖြစ်မနေပဲ။ Card မရှိရင် ဒါမှမဟုတ် မထည့်ချင်ရင် kind/k3s lab က အခမဲ့ အစားထိုးပဲ — သင်ခန်းစာက အတူတူပဲ ရတယ်။

Real life case — developer တစ်ယောက်က EKS ကို စမ်းသပ်ဖို့ ဆောက်ပြီး တစ်ပတ်အကြာမှာ cluster ကို ဖျက်လိုက်တယ်၊ ပြီးပြီလို့ ထင်ခဲ့တယ်။ နှစ်လကြာမှ bill ကြည့်တော့ load balancer နဲ့ EBS volume တွေ ကျန်ခဲ့လို့ လတိုင်း $40 လောက် ဆက်ကုန်နေတာ တွေ့တယ်။ နောက်တစ်မျိုး — budget alert မချထားလို့ load test တစ်ခုက NAT gateway data transfer ကို ပေါက်ကွဲစေပြီး တစ်ရက်တည်းနဲ့ $300 bill တက်သွားတယ်။ **Budget alert အရင် ချ၊ ပြီးမှ resource ဆောက်၊ စမ်းပြီးရင် အကုန် ဖျက်ပြီး console မှာ ပြန်စစ်** — ဒီသုံးချက်က cloud စမ်းသပ်မှုရဲ့ ရွှေစည်းမျဉ်းပဲ။
### Commands to Try
```bash
kubectl get svc -A | grep LoadBalancer
```
Cluster ထဲမှာ LoadBalancer type Service ဘယ်နှစ်ခု ရှိလဲ စစ်တယ် — တစ်ခုချင်းစီက cloud LB တစ်ခု၊ ပိုက်ဆံကုန်တယ်။ Expected output: LoadBalancer ကြောင်းတွေ (Ingress controller ရဲ့ တစ်ခုပဲ ရှိသင့်တယ်)။ Common failure: grep က ဘာမှ မပြရင် LB မရှိတာ — k3s lab မှာ ပုံမှန်ပဲ။
```bash
kubectl get pv
```
PersistentVolume စာရင်း ပြတယ် — တစ်ခုချင်းစီက cloud storage၊ cluster ဖျက်ရင် ကျန်ခဲ့နိုင်တယ်။ Expected output: PV နာမည်၊ capacity၊ status။ Common failure: PV မရှိရင် ဘာမှ မပြဘူး။ Lab ပြီးရင် ဒီစာရင်းကို မှတ်ထားပြီး console မှာ volume တွေ ဖျက်ပြီးလား တိုက်စစ်ပါ။
```bash
kubectl top node
```
Node သုံးစွဲမှု ကြည့်ပြီး right-sizing လုပ်ဖို့ ဆုံးဖြတ်တယ်။ Expected output: CPU%/MEMORY% — 20% အောက်ပဲ သုံးနေရင် node က ကြီးလွန်းနေတာ ဒါမှမဟုတ် node များလွန်းနေတာ။ Common failure: metrics-server မရှိရင် error ပြမယ် (Week 39)။
```bash
kubectl describe node <node-name> | grep -A 5 "Allocated resources"
```
Request တွေ node နေရာ ဘယ်လောက် ယူထားပြီလဲ ကြည့်တယ် — request တွေ အရမ်းကြီးထားရင် node အသစ် ထပ်လိုပြီး ပိုက်ဆံ ပိုကုန်တယ်။ Expected output: Requests ရာခိုင်နှုန်းတွေ။ Common failure: node နာမည် မှားရင် error — `kubectl get nodes` နဲ့ အရင် ကြည့်ပါ။
---

## Lesson 3 — Cluster Upgrades Without Downtime
### Theory
**Kubernetes version က တစ်နှစ် သုံးကြိမ်လောက် အသစ်ထွက်တယ်၊ version တစ်ခုကို တစ်နှစ်ဝန်းကျင်ပဲ ထောက်ပံ့တယ်။** ဒါကြောင့် upgrade က တစ်ခါလုပ်ပြီး ပြီးတာ မဟုတ်ဘူး — ပုံမှန် လုပ်ရတဲ့ အလုပ်ပဲ။ Version နောက်ကျလွန်းရင် security patch မရတော့ဘူး၊ managed provider က အတင်း upgrade လုပ်ခိုင်းလာမယ်။ **Version skew policy** — control plane နဲ့ node တွေရဲ့ version ကွာခြားချက်က အများဆုံး တစ်ခုပဲ ရှိရတယ် (ဥပမာ control plane 1.31 ဆိုရင် node က 1.30 ထက် နောက်မကျရ)။ kubectl client ကလည်း server နဲ့ တစ်ခုထက် ပိုမကွာရ။

**Upgrade အစဉ်မှန် — control plane အရင်၊ ပြီးမှ node တွေ တစ်ခုချင်း။** (၁) **Backup အရင် ယူပါ** (Module 4 — etcd snapshot / Velero)။ (၂) Release notes ဖတ်ပါ — **deprecated API** တွေ ပါလား စစ်ပါ (version အသစ်မှာ ဖယ်ရှားလိုက်တဲ့ API ကို သုံးထားရင် app က deploy လုပ်မရတော့ဘူး)။ (၃) Control plane ကို upgrade လုပ်ပါ (managed ဆိုရင် console/CLI ကနေ တစ်ချက်၊ k3s ဆိုရင် install script ပြန် run)။ (၄) Node တွေကို တစ်ခုချင်း — `kubectl drain` နဲ့ pod ရွှေ့၊ node upgrade/replace၊ `kubectl uncordon` နဲ့ ပြန်ဖွင့်။ Managed မှာ node pool upgrade က node အသစ် ဆောက်ပြီး အဟောင်း ဖယ်တဲ့ ပုံစံနဲ့ အလိုအလျောက် လုပ်ပေးတယ်။

**Staging မှာ အရင် စမ်းပါ — မဖြစ်မနေ စည်းကမ်း။** Production cluster ကို တိုက်ရိုက် upgrade လုပ်တာက အန္တရာယ်အကြီးဆုံး အမှားတွေထဲက တစ်ခုပဲ။ Staging cluster (သေးသေးလေးပဲ ဖြစ်ဖြစ်) မှာ အရင် upgrade လုပ်ပြီး app အကုန် အလုပ်လုပ်လား၊ Ingress/cert-manager/Argo CD လို add-on တွေ အဆင်ပြေလား စစ်ပါ။ Add-on တွေကလည်း version ကိုက်ညီမှု ရှိတယ် — Kubernetes အသစ်နဲ့ cert-manager အဟောင်း မကိုက်တာမျိုး ဖြစ်တတ်တယ်။ **Upgrade checklist** ရေးထားပါ — backup, release notes, deprecated API စစ်, staging စမ်း, maintenance window ကြေညာ, production upgrade, verify, rollback plan။

**Deprecated API က တိတ်တိတ်လေး သတ်တတ်တယ်။** Kubernetes က API version တွေကို အဆင့်ဆင့် ဖယ်ရှားတယ် — ဥပမာ Ingress ရဲ့ `extensions/v1beta1` က 1.22 မှာ ဖယ်ရှားခံရပြီး `networking.k8s.io/v1` ပဲ ကျန်တယ်။ Git ထဲက YAML အဟောင်းတွေ၊ Helm chart အဟောင်းတွေမှာ deprecated API ပါနေရင် upgrade ပြီးတာနဲ့ အဲဒီ resource တွေ apply လုပ်မရတော့ဘူး (Argo CD sync fail ဖြစ်မယ်)။ `kubectl get --raw /metrics | grep apiserver_requested_deprecated_apis` လို နည်းနဲ့ စစ်လို့ရတယ်၊ ဒါမှမဟုတ် Pluto/kubent လို tool တွေ သုံးတတ်ကြတယ်။ Beginner အနေနဲ့ **upgrade မလုပ်ခင် release notes မှာ "removed APIs" အပိုင်းကို ဖတ်တဲ့ အလေ့အကျင့်** က အရေးအကြီးဆုံးပဲ။

**k3s lab upgrade လုပ်ပုံ** (လေ့ကျင့်ဖို့) — lab server မှာ `curl -sfL https://get.k3s.io | sh -` ကို ပြန် run ရင် နောက်ဆုံး version ကို upgrade လုပ်ပေးတယ် (ဒါပေမယ့် version ကို အတိအကျ သတ်မှတ်ချင်ရင် `INSTALL_K3S_VERSION` env var သုံးပါ)။ **သတိ** — production k3s ကို ဒီလို တန်းမလုပ်ပါနဲ့၊ backup အရင် ယူပါ၊ staging မှာ စမ်းပါ။ Lab မှာ upgrade လုပ်ကြည့်ပြီး pod တွေ ပြန်တက်လာလား၊ version ပြောင်းသွားလား စစ်တာက ကောင်းတဲ့ လေ့ကျင့်ခန်းပဲ။

Real life case — အဖွဲ့တစ်ခုက Kubernetes ကို 1.21 ကနေ 1.25 ကို တစ်ခါတည်း တင်လိုက်တယ် (version သုံးခု ကျော်တာ)။ Ingress YAML အဟောင်းတွေက deprecated API သုံးထားလို့ Argo CD sync အကုန် fail ဖြစ်ပြီး deploy လုပ်မရတော့ဘူး၊ ပြင်ဖို့ နှစ်ရက် ကြာသွားတယ်။ မှန်တဲ့ နည်းက version တစ်ခုချင်း တက်တာ၊ အဆင့်တိုင်းမှာ deprecated API စစ်တာ။ နောက်တစ်မျိုး — backup မယူဘဲ upgrade လုပ်ရင်း etcd ပြဿနာ ဖြစ်ပြီး cluster ကို အစက ပြန်ဆောက်ရတဲ့ အဖြစ်။ **Backup မရှိရင် upgrade မလုပ်ပါနဲ့။**
### Commands to Try
```bash
kubectl cordon <node-name>
```
Node ကို pod အသစ် လက်မခံအောင် ပိတ်တယ် — upgrade/maintenance မလုပ်ခင် ပထမအဆင့်။ Expected output: `node/<name> cordoned`။ လက်ရှိ pod တွေက ဆက်ရှိနေသေးတယ်။ Common failure: node နာမည် မှားရင် error — `kubectl get nodes` နဲ့ စစ်ပါ။
```bash
kubectl drain <node-name> --ignore-daemonsets --delete-emptydir-data
```
Node ပေါ်က pod တွေကို တခြား node ဆီ ရွှေ့တယ် — PDB ကို လေးစားတယ် (Week 39)။ Expected output: pod တွေ evict ဖြစ်သွားတာ တစ်ခုချင်း ပြမယ်။ Common failure: PDB ပိတ်ထားရင် စောင့်နေမယ်၊ node တစ်ခုတည်းရှိရင် pod တွေ သွားစရာ မရှိလို့ Pending ဖြစ်မယ် — lab တစ်ခုတည်းမှာ မလုပ်ပါနဲ့။
```bash
kubectl uncordon <node-name>
```
Upgrade ပြီးတဲ့ node ကို pod ပြန်လက်ခံအောင် ဖွင့်တယ်။ Expected output: `node/<name> uncordoned`။ Common failure: မေ့သွားရင် node က SchedulingDisabled အဖြစ် ကျန်နေပြီး capacity လျော့နေမယ် — `kubectl get nodes` မှာ STATUS စစ်ပါ။
```bash
kubectl get nodes
```
Node version တွေ အကုန် တူသွားပြီလား၊ Ready ဖြစ်လား စစ်တယ် — upgrade ပြီးတိုင်း လုပ်ရမယ့် စစ်ဆေးမှု။ Expected output: node တိုင်း Ready၊ VERSION အတူတူ။ Common failure: SchedulingDisabled ပေါ်နေရင် uncordon မေ့နေတာ။
---

## Lesson 4 — Backup and Restore with Velero
### Theory
**Backup မရှိတဲ့ cluster က အချိန်ကိုက်ဗုံးပဲ။** Cluster ပျက်နိုင်တဲ့ နည်းလမ်းတွေ — node disk ပျက်တာ၊ လူမှားပြီး namespace ဖျက်မိတာ၊ upgrade မှားတာ၊ ransomware။ GitOps (Week 38) ရှိရင် app YAML တွေက Git မှာ ရှိလို့ ပြန်ဆောက်လို့ရတယ် — ဒါပေမယ့် **data** (database volume တွေ) နဲ့ Git မှာ မရှိတဲ့ ပစ္စည်းတွေ (Secret တွေ၊ လက်နဲ့ ဆောက်ထားတာတွေ) က ပျောက်သွားမယ်။ Backup က ဒီကွက်လပ်ကို ဖြည့်ပေးတယ်။ **စည်းကမ်း — backup ယူထားရုံနဲ့ မလုံလောက်ဘူး၊ restore လုပ်ကြည့်မှ backup က တကယ် အလုပ်လုပ်ကြောင်း သိရတယ်။** Restore မစမ်းထားတဲ့ backup က backup မဟုတ်ဘူး၊ မျှော်လင့်ချက်ပဲ။

**Backup အလွှာ နှစ်ခု** — (၁) **etcd snapshot**: cluster ရဲ့ ဦးနှောက် (resource အကုန်လုံးရဲ့ အခြေအနေ) ကို သိမ်းတာ။ k3s မှာ `k3s etcd-snapshot save` နဲ့ ယူလို့ရတယ် (lab server မှာ root အဖြစ်)။ Control plane ပျက်ရင် ဒီ snapshot ကနေ ပြန်ထူထောင်လို့ရတယ်။ Managed cluster မှာ etcd က provider တာဝန်မို့ ဒါကို ကိုယ် လုပ်စရာ မလိုဘူး။ (၂) **Velero**: namespace/resource တွေနဲ့ persistent volume တွေကို backup ယူပြီး တခြား cluster မှာတောင် restore လုပ်လို့ရတဲ့ tool — disaster recovery နဲ့ cluster ရွှေ့ပြောင်းဖို့ သုံးတယ်။

**Velero အလုပ်လုပ်ပုံ** — Velero က cluster ထဲမှာ run ပြီး backup ယူတဲ့အခါ Kubernetes API ကနေ resource YAML တွေကို စုပြီး **object storage** (S3, GCS, Azure Blob, ဒါမှမဟုတ် S3-compatible storage) ထဲ သိမ်းတယ်။ Volume data အတွက် cloud snapshot ဒါမှမဟုတ် file-level backup (Kopia) သုံးတယ်။ Restore လုပ်ရင် အဲဒီ YAML တွေကို ပြန် apply လုပ်ပြီး volume တွေ ပြန်ဆောက်ပေးတယ်။ **Prerequisite** — object storage bucket တစ်ခု လိုတယ်။ Cloud account ရှိရင် S3 bucket (တစ်လ ပိုက်ဆံ အနည်းငယ်)၊ မရှိရင် lab မှာ **MinIO** (S3-compatible၊ အခမဲ့၊ ကိုယ့် computer/lab မှာ run လို့ရတယ်) နဲ့ စမ်းလို့ရတယ်။

**Velero တင်ပုံ အဆင့်ဆင့် (lab)** — (၁) Velero CLI ကို ကိုယ့် computer မှာ တင်ပါ (velero.io ကနေ download၊ OS အလိုက်)၊ (၂) object storage ပြင်ပါ (MinIO ဆိုရင် Docker နဲ့ run ပြီး bucket ဆောက်၊ access key ယူ — key ကို Git ထဲ မထည့်ပါနဲ့)၊ (၃) `velero install` command နဲ့ cluster ထဲ တင်ပါ (provider plugin ရွေးရတယ် — S3-compatible ဆိုရင် aws plugin)၊ (၄) `velero backup create test-backup --include-namespaces capstone` နဲ့ backup ယူပါ၊ (၅) namespace ကို ဖျက်ကြည့်ပြီး `velero restore create --from-backup test-backup` နဲ့ ပြန်ယူကြည့်ပါ။ **အဆင့် ၅ က အရေးအကြီးဆုံး** — restore အလုပ်လုပ်တာ ကိုယ်တိုင် မြင်မှ ယုံပါ။ အသေးစိတ် command တွေ notes Lab Files မှာ ရှိတယ်။

**RPO နဲ့ RTO — backup စီစဉ်တဲ့ စကားလုံးနှစ်လုံး။** **RPO (Recovery Point Objective)** = data ဘယ်လောက် ဆုံးရှုံးခံနိုင်လဲ (နေ့တိုင်း backup ဆိုရင် အများဆုံး တစ်ရက်စာ data ဆုံးနိုင်တယ်)။ **RTO (Recovery Time Objective)** = ပြန်ထူထောင်ဖို့ ဘယ်လောက် ကြာခံနိုင်လဲ (တစ်နာရီ? တစ်ရက်?)။ ဒီနှစ်ခုက backup အကြိမ်နှုန်းနဲ့ နည်းလမ်းကို ဆုံးဖြတ်ပေးတယ်။ VPN subscription data လို အရေးကြီး data ဆိုရင် RPO က တိုရမယ် (နာရီတိုင်း backup)၊ lab app ဆိုရင် နေ့တိုင်းက လုံလောက်တယ်။ **3-2-1 စည်းမျဉ်း** — backup မိတ္တူ ၃ ခု၊ media ၂ မျိုး၊ တစ်ခုက တခြားနေရာမှာ (offsite)။

Real life case — အဖွဲ့တစ်ခုက Velero backup နေ့တိုင်း ယူနေတာ တစ်နှစ်ရှိပြီ၊ အဆင်ပြေတယ်လို့ ထင်ခဲ့တယ်။ တကယ် disaster ဖြစ်လို့ restore လုပ်တော့မှ volume snapshot တွေ မပါလာတာ တွေ့တယ် — config မှာ volume backup ဖွင့်မထားမိလို့။ YAML တွေ ပြန်ရပေမယ့် database data က ပျောက်သွားတယ်။ သင်ခန်းစာ — **restore ကို ပုံမှန် စမ်းပါ** (သုံးလတစ်ခါ လောက် staging မှာ restore လုပ်ကြည့်ပါ)၊ backup log မှာ error ရှိလား စောင့်ကြည့်ပါ။ Backup ယူတဲ့ job က အောင်မြင်တယ်လို့ ပြတိုင်းလည်း data အပြည့် ပါတယ်လို့ မဆိုလိုဘူး။
### Commands to Try
```bash
velero backup create capstone-backup --include-namespaces capstone
```
Capstone namespace ကို backup ယူတယ် (Velero တင်ထားပြီး object storage ချိတ်ထားမှ ရမယ် — notes Lab Files)။ Expected output: `Backup request "capstone-backup" submitted successfully`။ Common failure: Velero မတင်ရသေးရင် command မတွေ့ဘူး။ Backup ပြီးပြီလား `velero backup describe capstone-backup` နဲ့ စစ်ပါ — Phase က Completed ဖြစ်ရမယ်။
```bash
velero backup describe capstone-backup
```
Backup အသေးစိတ် — Phase, resource အရေအတွက်, error ရှိလား ပြတယ်။ Expected output: Phase: Completed, Errors: 0။ Common failure: PartiallyFailed ဆိုရင် တချို့ resource မပါလာတာ — error အသေးစိတ် ဖတ်ပါ။
```bash
velero restore create --from-backup capstone-backup
```
Backup ကနေ ပြန်ယူတယ် — lab မှာ namespace ဖျက်ကြည့်ပြီးမှ ဒါကို စမ်းပါ။ Expected output: restore request submitted၊ ပြီးရင် `kubectl get pods -n capstone` နဲ့ pod တွေ ပြန်တက်လာလား စစ်ပါ။ Common failure: resource တွေ ရှိနေပြီးသားဆိုရင် Velero က ကျော်သွားတယ် (overwrite မလုပ်ဘူး) — restore စမ်းချင်ရင် အရင် ဖျက်ထားမှ ရမယ်။
```bash
sudo k3s etcd-snapshot save
```
k3s lab server မှာ etcd snapshot ယူတယ် (lab server ပေါ်မှာ SSH ဝင်ပြီး root/sudo နဲ့ run ပါ)။ Expected output: snapshot file လမ်းကြောင်း ပြမယ်။ Common failure: k3s ကို SQLite mode နဲ့ run ထားရင် (node တစ်ခုတည်း default တချို့) etcd snapshot မရဘူး — အဲဒါဆိုရင် Velero ဒါမှမဟုတ် GitOps + data backup နည်းလမ်းကို အားကိုးရမယ်။ Upgrade မလုပ်ခင် ဒါကို အရင် ယူပါ။
---

## Lesson 5 — Guided Lab: Try a Managed Cluster and Price It Honestly
### Theory
**Lab ရည်မှန်းချက်** — managed Kubernetes cluster တစ်ခုကို စမ်းဆောက်ပြီး capstone app တင်ကြည့်၊ ကုန်ကျစရိတ်ကို ကိုယ်တိုင် တွက်ကြည့်၊ ပြီးရင် **အကုန် ဖျက်ပြီး** bill မကျန်အောင် စစ်တာ။ ဒီ lab က ပိုက်ဆံ ကုန်နိုင်တဲ့ တစ်ခုတည်းသော lab မို့ အဆင့်တွေကို အတိအကျ လိုက်ပါ။ **Card မရှိရင် ဒါမှမဟုတ် မထည့်ချင်ရင်** — ဒီ lab ကို ကျော်ပြီး kind/k3s မှာပဲ ဆက်လုပ်ပါ၊ သင်ခန်းစာက အတူတူပဲ ရတယ်၊ managed console ကို docs/screenshot နဲ့ လေ့လာပါ။ ဘယ်သူမှ ပိုက်ဆံ အတင်း ကုန်စရာ မလိုဘူး။

**Provider ရွေးပုံ** — အသက်သာဆုံးနဲ့ ရိုးရှင်းဆုံးက **DigitalOcean DOKS** (control plane အခမဲ့၊ node အသေးဆုံး တစ်လ $12-24 ဝန်းကျင် — ရက်အနည်းငယ် စမ်းရင် $1-2 ပဲ ကုန်မယ်)။ AWS/GCP account ရှိပြီးသားဆိုရင် EKS/GKE လည်း ရတယ် ဒါပေမယ့် control plane ဖိုး ပါလာမယ်။ **အဆင့် ၀ (အရေးအကြီးဆုံး)** — account ဖွင့်ပြီး **budget/billing alert ကို အရင် ချပါ** ($10 ကျော်ရင် email ပို့ခိုင်းပါ)။ Alert မချရသေးရင် cluster မဆောက်ပါနဲ့။ Account ဖွင့်ပုံ — provider website မှာ email + password နဲ့ sign up၊ email verify၊ card ထည့် (လိုရင်)၊ billing alert ချ — ဒီအစဉ်အတိုင်း လုပ်ပါ။

**Cluster ဆောက်ပုံ** — console မှာ Kubernetes → Create Cluster၊ region က ကိုယ်နဲ့ အနီးဆုံး (Singapore) ရွေးပါ၊ version က နောက်ဆုံးရဲ့ တစ်ခုအရင် (stable)၊ node pool က node **၁ လုံး** အသေးဆုံး အရွယ် (lab အတွက် လုံလောက်တယ်)။ ဆောက်တာ ၃-၅ မိနစ် ကြာမယ်။ ပြီးရင် kubeconfig file ကို download လုပ်ပြီး `kubectl --kubeconfig=<file> get nodes` နဲ့ ချိတ်ကြည့်ပါ — ဒီနည်းက ကိုယ့် lab context ကို မထိဘူး၊ လုံခြုံတယ်။ **သတိ** — kubeconfig file က cluster ရဲ့ သော့ပဲ၊ Git ထဲ မထည့်ပါနဲ့၊ ဘယ်သူ့ကိုမှ မပို့ပါနဲ့။

**App တင်ပြီး နှိုင်းယှဉ်ကြည့်ပါ။** Capstone chart/YAML ကို apply လုပ်ပါ၊ Ingress တင်ကြည့်ပါ (managed မှာ LoadBalancer IP အစစ် ရလာတာ မြင်ရမယ် — ဒါက k3s နဲ့ ကွာတဲ့နေရာ)။ Node ကို console ကနေ ကြည့်ပါ၊ upgrade ခလုတ် ဘယ်မှာလဲ ရှာကြည့်ပါ (နှိပ်စရာ မလိုဘူး)။ ပြီးရင် **ကုန်ကျစရိတ် တွက်ပါ** — ဒီ cluster ကို တစ်လ ဆက်ထားရင် ဘယ်လောက် ကုန်မလဲ console ရဲ့ estimate နဲ့ ကိုယ့် တွက်ချက်မှု တိုက်စစ်ပါ။ k3s VPS နဲ့ နှိုင်းပြီး မှတ်တမ်းတင်ပါ — ဒါက lab ရဲ့ အဓိက သင်ခန်းစာပဲ။

**အကုန် ဖျက်ပြီး စစ်ပါ — lab ရဲ့ အရေးအကြီးဆုံး အပိုင်း။** (၁) App resource တွေ အရင် ဖျက်ပါ (LoadBalancer Service အပါအဝင် — ဒါမှ cloud LB က ပျောက်မယ်)၊ (၂) Cluster ကို console ကနေ ဖျက်ပါ၊ (၃) Console ရဲ့ Load Balancers / Volumes / Floating IPs စာရင်းတွေ စစ်ပြီး ကျန်ခဲ့တာ ရှိရင် ဖျက်ပါ၊ (၄) နောက်တစ်ရက်မှာ billing page ကို ပြန်စစ်ပါ — ကုန်ကျစရိတ် ရပ်သွားပြီလား။ ဒီအဆင့်တွေကို မှတ်တမ်းတင်ပြီး linux-notes မှာ commit လုပ်ပါ။ **စမ်းပြီးရင် ဖျက်တာ၊ ဖျက်ပြီးရင် စစ်တာ** — cloud lab ရဲ့ ရွှေစည်းမျဉ်းပဲ။

Real life case — ကျောင်းသားတစ်ယောက်က cloud credit နဲ့ GKE cluster ဆောက်ပြီး စမ်းသပ်တယ်၊ credit ကုန်သွားတော့ card ကနေ ဆက်ဖြတ်နေတာ မသိလိုက်ဘဲ သုံးလကြာမှ $180 bill တွေ့တယ်။ Budget alert ချထားခဲ့ရင် ပထမလမှာတင် သိမှာ။ နောက်တစ်မျိုး ကောင်းတာက — အဖွဲ့တစ်ခုက managed cluster ကို တစ်ပတ် စမ်းပြီး ကုန်ကျစရိတ် အတိအကျ တွက်ကာ "ငါတို့အရွယ်နဲ့ k3s က လုံလောက်တယ်" လို့ data နဲ့ ဆုံးဖြတ်နိုင်ခဲ့တယ်။ **စမ်းသပ်မှုက ဆုံးဖြတ်ချက်အတွက် data ပေးတယ်** — ဒီ lab ရဲ့ ရည်ရွယ်ချက်က အဲဒါပဲ။
### Commands to Try
```bash
kubectl --kubeconfig=./managed-kubeconfig.yaml get nodes
```
Managed cluster ကို သီးသန့် kubeconfig file နဲ့ ချိတ်ကြည့်တယ် — ကိုယ့် lab context ကို မထိဘူး။ Expected output: managed node ၁ လုံး Ready ဖြစ်နေရမယ်။ Common failure: file လမ်းကြောင်း မှားရင် error ပြမယ် — download လုပ်ထားတဲ့ file နာမည် အတိအကျ သုံးပါ။ Kubeconfig file ကို Git ထဲ မထည့်ပါနဲ့။
```bash
kubectl --kubeconfig=./managed-kubeconfig.yaml apply -f capstone.yaml
```
Capstone app ကို managed cluster ပေါ် တင်တယ်။ Expected output: deployment/service created။ ပြီးရင် `kubectl --kubeconfig=... get pods -w` နဲ့ Ready စောင့်ပါ။ Common failure: image က private registry ကဆိုရင် ဆွဲမရဘူး — public image သုံးပါ ဒါမှမဟုတ် imagePullSecret ချိတ်ပါ။
```bash
kubectl --kubeconfig=./managed-kubeconfig.yaml get svc
```
Service တွေကြည့်ပြီး LoadBalancer က EXTERNAL-IP အစစ် ရလာလား စစ်တယ် — managed နဲ့ k3s ကွာတဲ့နေရာ။ Expected output: LoadBalancer Service မှာ public IP ပေါ်နေရမယ် (၁-၂ မိနစ် ကြာတတ်တယ်)။ Common failure: `<pending>` ပဲ ဖြစ်နေရင် cloud LB ဆောက်နေဆဲ — စောင့်ပါ၊ ကြာနေရင် console မှာ error စစ်ပါ။ **ဒီ LB က ပိုက်ဆံကုန်တယ် — lab ပြီးရင် ဖျက်ဖို့ မှတ်ထားပါ။**
```bash
kubectl --kubeconfig=./managed-kubeconfig.yaml delete -f capstone.yaml
```
Lab ပြီးရင် app resource တွေ အရင် ဖျက်တယ် — LoadBalancer Service ပါရင် cloud LB ပါ ပျောက်သွားအောင်။ Expected output: resource တွေ deleted။ ပြီးမှ console ကနေ cluster ကို ဖျက်ပြီး LB/volume ကျန်မကျန် စစ်ပါ။ Common failure: cluster ကို အရင် ဖျက်မိရင် LB က ကျန်ခဲ့ပြီး bill ဆက်တက်မယ် — **app အရင်၊ cluster နောက်** အစဉ်ကို လိုက်ပါ။
---

## Lab Files and Step-by-Step

### Cost Worksheet (fill this in during the lab)
| Item | Managed (per month) | k3s on VPS (per month) |
|---|---|---|
| Control plane | EKS/GKE ~$73, AKS/DOKS $0 | included in VPS |
| Worker nodes | node price × count | VPS price (e.g. $10) |
| Load balancer | ~$15-25 each | $0 (Traefik on node) |
| NAT gateway | ~$32 (AWS) | $0 |
| Storage | per GB | included in VPS |
| Your time (ops hours) | low | higher — count it honestly |
ဈေးနှုန်းတွေက ဥပမာ ခန့်မှန်းချက်ပဲ — provider pricing page မှာ လက်ရှိ ဈေး စစ်ပြီး ဖြည့်ပါ။

### Velero Lab Commands (MinIO as free S3-compatible storage)
```bash
# 1. Start MinIO locally (own computer, Docker)
docker run -d --name minio -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin -e MINIO_ROOT_PASSWORD=minioadmin \
  quay.io/minio/minio server /data --console-address ":9001"
# 2. Open http://localhost:9001, log in, create bucket "velero"
# 3. Create credentials file (NEVER commit this to Git)
cat > credentials-velero <<EOF
[default]
aws_access_key_id=minioadmin
aws_secret_access_key=minioadmin
EOF
# 4. Install Velero into the lab cluster (endpoint = your computer IP reachable from cluster)
velero install --provider aws --plugins velero/velero-plugin-for-aws:v1.10.0 \
  --bucket velero --secret-file ./credentials-velero --use-volume-snapshots=false \
  --backup-location-config region=minio,s3ForcePathStyle=true,s3Url=http://<your-ip>:9000
```
Version နံပါတ်တွေက ဥပမာ — velero.io docs မှာ နောက်ဆုံး စစ်ပါ။ MinIO password က lab အတွက်ပဲ၊ production မှာ ဒီလို အားနည်းတဲ့ password မသုံးပါနဲ့။ Cluster က MinIO ကို ရောက်နိုင်ဖို့ IP/firewall စီစဉ်ရတာ ရှုပ်နိုင်တယ် — မရရင် Velero သဘောတရားကို notes နဲ့ လေ့လာပြီး etcd snapshot lab ကို လုပ်ပါ။

### Step-by-Step Lab (managed cluster)
1. Provider ရွေးပါ (DOKS အသက်သာဆုံး)။ Account ဖွင့်၊ **budget alert အရင် ချပါ** ($10)။
2. Cluster ဆောက်ပါ — region Singapore, node ၁ လုံး အသေးဆုံး။ Kubeconfig download လုပ်ပါ။
3. `kubectl --kubeconfig=./managed-kubeconfig.yaml get nodes` နဲ့ ချိတ်စစ်ပါ။
4. Capstone app တင်ပါ၊ LoadBalancer EXTERNAL-IP ရလာတာ ကြည့်ပါ၊ browser မှာ ဖွင့်ကြည့်ပါ။
5. Cost worksheet ဖြည့်ပါ — တစ်လ ဆက်ထားရင် ဘယ်လောက် ကုန်မလဲ တွက်ပြီး k3s နဲ့ နှိုင်းပါ။
6. App resource တွေ ဖျက်ပါ (`delete -f`)၊ ပြီးမှ cluster ကို console ကနေ ဖျက်ပါ။
7. Console မှာ Load Balancers / Volumes / IPs ကျန်မကျန် စစ်ပြီး ဖျက်ပါ။
8. နောက်တစ်ရက် billing page ပြန်စစ်ပါ။ မှတ်တမ်းကို linux-notes မှာ commit လုပ်ပါ။

---

## Exam Cases
> Case: startup အသေးက EKS သုံးသင့်လား၊ VPS မှာ k3s ပဲ ကောင်းလား။ ဘယ်လို အကြံပေးမလဲ။

အရင် မေးခွန်းတွေ မေးပါ — app ဘယ်နှစ်ခု၊ user ဘယ်လောက်၊ team မှာ Kubernetes ကျွမ်းကျင်သူ ရှိလား၊ budget ဘယ်လောက်၊ downtime ဘယ်လောက် ခံနိုင်လဲ။ ကုန်ကျစရိတ် နှိုင်းပြပါ — EKS ဆိုရင် control plane $73 + node + LB + NAT ပေါင်း တစ်လ $200 ဝန်းကျင်၊ k3s VPS ဆိုရင် $10-20။ App သေးပြီး team သေးရင် k3s (ဒါမှမဟုတ် Docker Compose တောင်) က လုံလောက်တတ်တယ်၊ ကြီးလာမှ managed ကို ရွှေ့လို့ရတယ် (YAML တွေ အတူတူပဲ)။ Kubernetes ကိုယ်တိုင် လိုအပ်လားဆိုတဲ့ မေးခွန်းပါ ထည့်မေးပါ။

> Case: cluster upgrade လုပ်ပြီးနောက် Ingress တွေ အလုပ်မလုပ်တော့ဘူး၊ Argo CD sync fail ဖြစ်နေတယ်။ ဘာဖြစ်ခဲ့တာလဲ။

Deprecated API ဖယ်ရှားခံရတာ ဖြစ်နိုင်တယ် — Ingress YAML/chart အဟောင်းက `extensions/v1beta1` လို API သုံးထားရင် version အသစ်မှာ apply လုပ်မရတော့ဘူး။ Git ထဲက YAML တွေမှာ apiVersion စစ်ပြီး `networking.k8s.io/v1` ကို ပြင်ပါ၊ Helm chart တွေ update လုပ်ပါ။ သင်ခန်းစာ — upgrade မလုပ်ခင် release notes ရဲ့ removed APIs အပိုင်း ဖတ်၊ staging မှာ အရင် စမ်း၊ version တစ်ခုချင်း တက်ပါ။

> Case: managed cluster စမ်းပြီး ဖျက်လိုက်ပေမယ့် နောက်လမှာ bill $40 တက်လာတယ်။ ဘာတွေ စစ်မလဲ၊ နောက်တစ်ခါ ဘယ်လို ကာကွယ်မလဲ။

Console မှာ load balancer, volume, floating IP, NAT gateway ကျန်ခဲ့လား စစ်ပြီး ဖျက်ပါ — Kubernetes ဆောက်ခဲ့တဲ့ cloud resource တွေက cluster ဖျက်ရုံနဲ့ မပျောက်ဘူး။ နောက်တစ်ခါ ကာကွယ်ပုံ — budget alert အရင် ချ၊ lab ပြီးရင် app resource (LB အပါအဝင်) အရင် ဖျက်၊ ပြီးမှ cluster ဖျက်၊ console စာရင်းတွေ ပြန်စစ်၊ နောက်တစ်ရက် billing page ပြန်ကြည့်ပါ။

---

## Cheat Sheet
```bash
kubectl config get-contexts   # Cluster context စာရင်း ကြည့်
kubectl config current-context   # လက်ရှိ cluster စစ် (delete မရိုက်ခင်)
kubectl version   # Client/server version ကြည့်
kubectl get nodes -o wide   # Node version/OS/IP ကြည့်
kubectl get svc -A | grep LoadBalancer   # ပိုက်ဆံကုန်တဲ့ LB တွေ ရှာ
kubectl get pv   # PersistentVolume စာရင်း (ကျန်ခဲ့နိုင်တယ်)
kubectl cordon <node>   # Node ကို pod အသစ် ပိတ်
kubectl drain <node> --ignore-daemonsets --delete-emptydir-data   # Node ရှင်း (PDB လေးစားတယ်)
kubectl uncordon <node>   # Node ပြန်ဖွင့် (မေ့ရင် capacity လျော့မယ်)
velero backup create capstone-backup --include-namespaces capstone   # Namespace backup ယူ
velero restore create --from-backup capstone-backup   # Backup ကနေ ပြန်ယူ
sudo k3s etcd-snapshot save   # k3s etcd snapshot (lab server မှာ)
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Containers and Kubernetes — There Is No Magic](#/deep/containers-kubernetes)** — Container ဆိုတာ process တစ်ခုကို namespace/cgroup နဲ့ ခြံခတ်ထားတာပါ၊ VM အသေးစားမဟုတ်ဘူး။ Kubernetes ကလည်း reconciliation loop တစ်ခုပဲ — desired state နဲ့ actual state ကွာဟချက်ကို အမြဲပိတ်နေတာ။
