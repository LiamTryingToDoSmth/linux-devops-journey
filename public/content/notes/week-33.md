# Week 33 Notes — Why Kubernetes + k3s
9–15 Aug 2027 · Kubernetes

## Goal
Container အများကြီးကို စနစ်တကျ စီမံခြင်း အစ သင်မယ်။ အပတ်ကုန်ရင် — ✅ K8s လိုအပ်ချက် ရှင်းပြတတ်၊ ✅ k3s တင်တတ်၊ ✅ kubectl အခြေခံ သုံးတတ်ရမယ်။

> ⚠️ Cost warning — $1 lab VPS က RAM မလောက်နိုင်ဘူး။ ကိုယ့်ကွန်ပျူတာမှာ **kind (အခမဲ့)** ဒါမှမဟုတ် browser lab ကို အရင် စဉ်းစားပါ။ Cloud VPS ဆောက်ရင် ကုန်ကျစရိတ် အရင် စစ်ပြီး lab ပြီးရင် **ဖျက်ဖို့ မမေ့ပါနဲ့**။

---

## Lesson 1 — The Problem Kubernetes Solves

**Container တွေ များလာတဲ့ ပြဿနာ** — Docker container တစ်ခု၊ နှစ်ခု ဆိုရင် လက်နဲ့ စီမံလို့ရတယ်။ ဒါပေမယ့် app ၂၀ ခု၊ server ၅ လုံး ဖြစ်လာရင် မေးခွန်းတွေ ပေါ်လာတယ် — container တစ်ခု သေသွားရင် ဘယ်သူ ပြန်စမလဲ၊ ဘယ် server မှာ RAM လွတ်သေးလဲ၊ version အသစ်ကို ဘယ်လို rolling တင်မလဲ၊ container တွေ အချင်းချင်း ဘယ်လို ရှာတွေ့မလဲ။ လက်နဲ့ လုပ်ရင် ညသန်းခေါင် server ပျက်တိုင်း လူက ထပြီး ပြင်ရမယ်။ **Kubernetes (K8s) က ဒါတွေကို အလိုအလျောက် လုပ်ပေးတဲ့ စနစ်ပဲ။**

**K8s က ဘာတွေ လုပ်ပေးလဲ** — (1) **Scheduling**: container ကို RAM/CPU လွတ်တဲ့ server ပေါ် တင်ပေးတယ်၊ (2) **Self-healing**: container သေရင် အလိုအလျောက် ပြန်စတယ်၊ server ပျက်ရင် တခြား server ပေါ် ရွှေ့တယ်၊ (3) **Scaling**: container အရေအတွက်ကို တိုး/လျှော့ လုပ်ပေးတယ်၊ (4) **Rolling update**: version အသစ်ကို တစ်လုံးချင်း အစားထိုးတယ် (Week 31)၊ (5) **Service discovery**: container တွေ IP ပြောင်းသွားလည်း နာမည်နဲ့ ရှာတွေ့တယ်။

**Declarative ဆိုတဲ့ အယူအဆ** — K8s မှာ "container ကို စ လိုက်" လို့ အမိန့် မပေးဘူး။ "App container ၃ လုံး အမြဲ run နေရမယ်" လို့ **လိုချင်တဲ့ အခြေအနေ (desired state)** ကို ကြေညာထားတယ်။ K8s က လက်ရှိ အခြေအနေနဲ့ နှိုင်းပြီး ကွာနေရင် ပြင်ပေးတယ် — တစ်လုံး သေသွားရင် အသစ် တစ်လုံး စပေးတယ်။ ဒီ ဆက်တိုက် နှိုင်းပြီး ပြင်တဲ့ လုပ်ငန်းစဉ်ကို **reconciliation loop** လို့ ခေါ်တယ်။ ဒါက K8s ရဲ့ အဓိက အတွေးအခေါ်ပဲ။

**K8s က အမြဲ လိုတာ မဟုတ်ဘူး။** Container ၅ လုံးပဲ ရှိတဲ့ site အသေးမှာ K8s တင်ရင် စီမံရတဲ့ ဝန်က အကျိုးထက် ကြီးတယ် — Docker Compose နဲ့ server တစ်လုံးက ပိုရိုးရှင်းပြီး ပိုယုံကြည်ရတယ်။ K8s ကို သင်တာက အလုပ်ဈေးကွက်မှာ လိုအပ်လို့နဲ့ scale ကြီးလာရင် သုံးဖို့ပဲ — **tool က ပြဿနာနဲ့ ကိုက်မှ သုံးရတယ်** ဆိုတာ မမေ့ပါနဲ့။ ဒီအပတ်တွေမှာ k3s (K8s အသေးစား version) နဲ့ လေ့ကျင့်မယ်။

**k3s ဆိုတာ** Kubernetes ရဲ့ ပေါ့ပါးတဲ့ version ပဲ — server တစ်လုံး (RAM 2GB လောက်) မှာတောင် run လို့ရတယ်၊ install လုပ်ရတာ command တစ်ကြောင်းပဲ။ တကယ့် K8s (kubeadm နဲ့ တင်တာ) က RAM အများကြီး လိုပြီး ရှုပ်တယ် — သင်ယူဖို့အတွက် k3s က အကောင်းဆုံးပဲ၊ command တွေက အတူတူပဲ (kubectl)။ **ကုန်ကျစရိတ် သတိ** — $1 lab VPS က RAM 512MB–1GB ပဲ ရှိတတ်လို့ k3s အတွက် မလောက်နိုင်ဘူး။ ရွေးချယ်စရာတွေ — (1) ကိုယ့်ကွန်ပျူတာမှာ kind/minikube (အခမဲ့)၊ (2) RAM 2GB+ VPS ကို lab ကာလအတွက်ပဲ ငှားပြီး ပြီးရင် ဖျက် (လစဉ် ကုန်ကျစရိတ် စစ်ပြီးမှ)၊ (3) browser ထဲက အခမဲ့ lab (Killercoda လိုမျိုး)။

Real life case — Real life case — startup တစ်ခုက user ၁၀၀ ပဲ ရှိသေးဘဲ Kubernetes cluster အကြီးကြီး ဆောက်တယ်။ အဖွဲ့က အချိန် အများစုကို K8s ပြင်ရင်းနဲ့ ကုန်ပြီး feature မထွက်တော့ဘူး။ နောက်တစ်ခုက user သန်းချီ ရှိပြီး server ၅၀ လုံးကို လက်နဲ့ စီမံနေရလို့ ညတိုင်း လူက ထပြင်နေရတယ် — ဒီအဖွဲ့အတွက်တော့ K8s က တကယ် လိုတယ်။ **ပြဿနာ အရွယ်အစားက tool ကို ဆုံးဖြတ်တယ်။**

### Commands and Tasks

```bash
docker ps --format "{{.Names}} {{.Status}}"
```
လက်ရှိ container တွေ အခြေအနေ ကြည့်တယ် — K8s မရှိရင် သေနေတဲ့ container ကို လူက ပြန်စရတယ် ဆိုတာ သတိရပါ။ Expected: container စာရင်း status နဲ့တကွ။ Common failure: Docker မ run ရင် error — `sudo systemctl start docker` လုပ်ပါ။

- `docker ps` — container စာရင်း
- `{{.Status}}` — အခြေအနေ ပြ

```bash
free -h && nproc
```
Lab server ရဲ့ RAM နဲ့ CPU core စစ်တယ် — k3s တင်လို့ ရမရ ဆုံးဖြတ်ဖို့။ Expected: RAM စုစုပေါင်း နဲ့ core အရေအတွက်။ RAM 2GB အောက်ဆိုရင် k3s က နှေးနိုင်တယ် — ကိုယ့်ကွန်ပျူတာမှာ kind သုံးတာ ဒါမှမဟုတ် browser lab ကို စဉ်းစားပါ။ Common failure: မရှိသလောက်ပဲ။

- `free -h` — RAM အခြေအနေ
- `nproc` — CPU core အရေအတွက်

```bash
kubectl version --client
```
kubectl (K8s ကို အမိန့်ပေးတဲ့ tool) တင်ထားလား စစ်တယ်။ Expected: Client Version ပေါ်လာတယ်။ Common failure: command not found ဆိုရင် Module 3 မှာ တင်မယ် — k3s တင်လိုက်ရင် kubectl က အလိုအလျောက် ပါလာတယ်။

- `kubectl` — K8s command tool
- `version --client` — client version ပဲ ပြ

```bash
kind create cluster --name lab
```
ကိုယ့်ကွန်ပျူတာမှာ kind (Kubernetes in Docker) နဲ့ cluster အသေး ဆောက်တယ် — အခမဲ့၊ VPS မလိုဘူး။ Prerequisite: Docker Desktop ဒါမှမဟုတ် Docker Engine တင်ထားပြီး kind install လုပ်ထားရမယ်။ Expected: မိနစ်အနည်းငယ်အတွင်း cluster တက်လာတယ်။ Common failure: Docker မ run ရင် fail တယ် — Docker ကို အရင် စပါ။ Lab ပြီးရင် `kind delete cluster --name lab` နဲ့ ဖျက်ပါ။

- `kind create cluster` — local cluster ဆောက်
- `--name lab` — cluster နာမည်

---

## Lesson 2 — Kubernetes Architecture: Control Plane and Nodes

**Cluster ဆိုတာ** server တွေ စုထားတဲ့ အုပ်စုပဲ။ Server တစ်လုံးချင်းကို **node** လို့ ခေါ်တယ်။ Node နှစ်မျိုး ရှိတယ် — **control plane** (ဦးနှောက် — ဆုံးဖြတ်ချက်တွေ ချတယ်) နဲ့ **worker node** (လက်တွေ — container တွေ တကယ် run တယ်)။ Lab မှာတော့ server တစ်လုံးတည်းက နှစ်မျိုးလုံး လုပ်တယ် (k3s single-node)။ Production မှာတော့ control plane ကို သီးခြား ထားပြီး အနည်းဆုံး ၃ လုံး ထားကြတယ် (တစ်လုံး ပျက်ရင် ကျန်တာ ဆက်လုပ်နိုင်အောင်)။

**Control plane အစိတ်အပိုင်းတွေ** — **API server** က တံခါးပေါက်၊ kubectl အမိန့်တွေ အကုန် သူ့ဆီ ရောက်တယ်။ **etcd** က database — cluster ရဲ့ အခြေအနေ အကုန် သိမ်းထားတယ် (ဒါ ပျက်ရင် cluster ပျက်တယ်၊ backup အရေးကြီးတယ်)။ **Scheduler** က container အသစ်ကို ဘယ် node ပေါ် တင်မလဲ ဆုံးဖြတ်တယ်။ **Controller manager** က reconciliation loop တွေကို run တယ် — desired state နဲ့ လက်ရှိ ကွာရင် ပြင်ခိုင်းတယ်။

**Worker node အစိတ်အပိုင်းတွေ** — **kubelet** က node ပေါ်က agent၊ API server က ပြောတဲ့အတိုင်း container တွေ စ/ရပ် လုပ်တယ်၊ health စစ်တယ်။ **kube-proxy** က network လမ်းကြောင်း စီမံတယ်။ **Container runtime** (containerd) က container ကို တကယ် run တယ် — Docker ရဲ့ အောက်ခြေ အစိတ်အပိုင်းနဲ့ အတူတူပဲ။ K8s က Docker ကို တိုက်ရိုက် မသုံးတော့ဘဲ containerd ကို သုံးတယ် ဆိုတာ သိထားပါ — ဒါပေမယ့် image format က အတူတူပဲ၊ Week 29 က image တွေ အလုပ်လုပ်တယ်။

**kubectl နဲ့ kubeconfig** — kubectl က API server နဲ့ စကားပြောတဲ့ tool ပဲ။ ဘယ် cluster ကို ချိတ်မလဲ၊ ဘယ် user အဖြစ် ဝင်မလဲ ဆိုတာ **kubeconfig** file (`~/.kube/config`) ထဲမှာ ရှိတယ်။ ဒီ file ထဲမှာ cluster ကို ဝင်ခွင့် သော့တွေ ပါလို့ **secret လို ကိုင်တွယ်ရမယ်** — git ထဲ မထည့်ရ၊ သူများကို မပို့ရ။ Cluster အများကြီး ရှိရင် context ပြောင်းပြီး ချိတ်တယ် — **production context မှာ ရှိနေတာ သတိမထားဘဲ command ရိုက်မိတာက အန္တရာယ် ကြီးတယ်**၊ `kubectl config current-context` နဲ့ အမြဲ စစ်ပါ။

**Namespace** ဆိုတာ cluster ထဲက အခန်းခွဲထားတာပဲ — project/environment အလိုက် ခွဲထားလို့ရတယ် (ဥပမာ `staging` namespace၊ `production` namespace)။ Default namespace က `default` ပဲ။ System အစိတ်အပိုင်းတွေက `kube-system` namespace ထဲမှာ ရှိတယ် — အဲဒီထဲက ပစ္စည်းတွေကို မဖျက်ပါနဲ့။ Week 36 မှာ namespace အသေးစိတ် လာမယ်။

Real life case — Real life case — admin က staging cluster မှာ စမ်းနေတယ် ထင်ပြီး `kubectl delete` ရိုက်လိုက်တယ်၊ ဒါပေမယ့် context က production ဖြစ်နေလို့ production app ပျက်သွားတယ်။ ဒါက တကယ် ဖြစ်တတ်တဲ့ အမှားပဲ။ ကာကွယ်နည်း — command မရိုက်ခင် `kubectl config current-context` စစ်၊ production context ကို နာမည်မှာ PROD လို့ ရှင်းရှင်း ရေးထား၊ ဖျက်တဲ့ command တွေမှာ namespace ကို အတိအကျ ရေးပါ။

### Commands and Tasks

```bash
kubectl config current-context
```
လက်ရှိ ဘယ် cluster ကို ချိတ်ထားလဲ စစ်တယ် — ဖျက်တဲ့ command မရိုက်ခင် အမြဲ ဒါအရင်။ Expected: cluster/context နာမည် တစ်ခု။ Common failure: error ပြရင် kubeconfig မရှိသေးတာ — k3s တင်ပြီးမှ ပေါ်လာမယ် (Module 3)။

- `kubectl config` — config စီမံ
- `current-context` — လက်ရှိ context ပြ

```bash
kubectl cluster-info
```
Cluster ရဲ့ API server လိပ်စာ ပြတယ်။ Expected: `Kubernetes control plane is running at https://...`။ Common failure: connection refused ဆိုရင် cluster မ run တာ ဒါမှမဟုတ် kubeconfig မှားနေတာ။

- `cluster-info` — cluster အချက်အလက် ပြ

```bash
kubectl get nodes
```
Node စာရင်း ပြတယ်။ Expected: node နာမည်၊ STATUS က Ready၊ version။ Lab မှာတော့ node တစ်လုံးတည်း ပေါ်မယ်။ Common failure: STATUS က NotReady ဆိုရင် node အဆင်သင့် မဖြစ်သေးတာ — မိနစ်အနည်းငယ် စောင့်ပြီး `kubectl describe node` ကြည့်ပါ။

- `get nodes` — node စာရင်း ပြ

```bash
kubectl get namespaces
```
Namespace စာရင်း ပြတယ်။ Expected: default၊ kube-system၊ kube-public၊ kube-node-lease တို့ ပေါ်တယ်။ Common failure: မရှိသလောက်ပဲ — ဒါပေမယ့် kube-system ထဲက ပစ္စည်းတွေကို မဖျက်ပါနဲ့။

- `get namespaces` — namespace စာရင်း ပြ

---

## Lesson 3 — Install k3s Step by Step

**ဘယ်စက်မှာ တင်မလဲ အရင် ဆုံးဖြတ်ပါ။** ရွေးချယ်စရာ သုံးခု — (1) **ကိုယ့်ကွန်ပျူတာ + kind** (အခမဲ့၊ Docker လိုတယ်) — အကောင်းဆုံး စတင်နည်း၊ (2) **RAM 2GB+ VPS** မှာ k3s — တကယ့် server အတွေ့အကြုံ ရတယ် ဒါပေမယ့် လစဉ် ကုန်ကျစရိတ် ရှိတယ်၊ lab ပြီးရင် ဖျက်ဖို့ မမေ့ပါနဲ့၊ (3) **Browser lab** (Killercoda) — ဘာမှ တင်စရာ မလိုဘူး ဒါပေမယ့် session ပြတ်ရင် ပျောက်တယ်။ $1 lab VPS က RAM နည်းလို့ k3s အတွက် မသင့်တော်နိုင်ဘူး — `free -h` နဲ့ အရင် စစ်ပါ။ **ပိုက်ဆံ ကုန်မယ့် resource မဆောက်ခင် ကုန်ကျစရိတ်ကို အရင် စစ်ပါ။**

**k3s install လုပ်နည်း** — VPS မှာ ဆိုရင် SSH ဝင်ပြီး install script ကို run ရုံပဲ။ Script က k3s binary ကို download လုပ်ပြီး systemd service အဖြစ် တင်ပေးတယ်။ Install ပြီးရင် kubeconfig က `/etc/rancher/k3s/k3s.yaml` မှာ ရှိတယ်။ kubectl က အလိုအလျောက် ပါလာတယ်။ **သတိ** — install script ကို internet ကနေ တိုက်ရိုက် run တာမို့ တရားဝင် လိပ်စာ (get.k3s.io) ကနေပဲ ယူပါ၊ မသိတဲ့ site က script ကို မ� run ပါနဲ့။

**Install ပြီးရင် စစ်ရမယ့်အရာတွေ** — (1) `kubectl get nodes` မှာ node က Ready ဖြစ်လား၊ (2) `kubectl get pods -A` မှာ system pod တွေ Running ဖြစ်လား (CoreDNS စသဖြင့်)၊ (3) မိနစ်အနည်းငယ် စောင့်ရတတ်တယ် — pod တွေ တက်လာဖို့ အချိန် ပေးပါ။ Pod တစ်ခုက CrashLoopBackOff ဖြစ်နေရင် RAM မလောက်တာ ဖြစ်နိုင်တယ် — `free -h` နဲ့ `kubectl describe pod` စစ်ပါ။

**ကိုယ့်ကွန်ပျူတာကနေ cluster ကို ထိန်းချုပ်ချင်ရင်** — kubeconfig file ကို server ကနေ ကိုယ့်ကွန်ပျူတာကို copy ကူးပြီး server လိပ်စာကို ပြင်ရတယ် (127.0.0.1 ကနေ server IP ကို)။ ဒါပေမယ့် ဒါက API port (6443) ကို internet ပေါ် ဖွင့်ထားရတာ ဖြစ်လို့ firewall နဲ့ ကိုယ့် IP ကိုပဲ ခွင့်ပြုထားပါ။ Lab အတွက်တော့ server ပေါ်မှာပဲ kubectl ရိုက်တာက ပိုရိုးရှင်းပြီး ပိုလုံခြုံတယ် — အရင် အဲဒီလိုပဲ လုပ်ပါ။

**ဖျက်နည်း (uninstall) ကိုလည်း သိထားပါ** — k3s ကို ဖျက်တဲ့ script က အလိုအလျောက် ပါလာတယ်။ Lab ပြီးရင် VPS ကို ဆက်မသုံးတော့ရင် provider console မှာ server ကို ဖျက်ပါ — မဖျက်ရင် လစဉ် ပိုက်ဆံ ဆက်ကုန်နေမယ်။ **Cloud resource ဆောက်တိုင်း ဖျက်မယ့် အစီအစဉ်ပါ တစ်ခါတည်း စဉ်းစားထားပါ။**

Real life case — Real life case — ကျောင်းသားတစ်ယောက်က cloud မှာ Kubernetes cluster ဆောက်ပြီး လေ့ကျင့်တယ်၊ ပြီးတော့ မေ့သွားတယ်။ သုံးလအကြာမှာ ငွေတောင်းခံလွှာ ကြီးကြီး ရောက်လာမှ သတိရတယ်။ Cloud က သုံးသလောက် ပေးရတာမို့ **မသုံးတော့တဲ့ resource ကို ဖျက်တာက DevOps ရဲ့ အခြေခံ တာဝန်ပဲ**။ Lab စတိုင်း calendar မှာ ဖျက်မယ့်ရက် မှတ်ထားပါ။

### Commands and Tasks

```bash
curl -sfL https://get.k3s.io | sh -
```
k3s ကို VPS ပေါ်မှာ install လုပ်တယ် (SSH ဝင်ထားတဲ့ lab server ပေါ်မှာ run ရမယ်)။ Expected: မိနစ်အနည်းငယ်အတွင်း install ပြီးပြီး service စတယ်။ Common failure: RAM မလောက်ရင် pod တွေ တက်မလာဘူး — `free -h` စစ်ပြီး RAM 2GB+ စက်ကို သုံးပါ ဒါမှမဟုတ် kind ကို ပြောင်းသုံးပါ။ တရားဝင် လိပ်စာကပဲ ယူပါ။

- `curl -sfL https://get.k3s.io` — install script download လုပ်
- `| sh -` — script ကို run

```bash
sudo kubectl get nodes
```
Node အခြေအနေ စစ်တယ် (k3s မှာ kubeconfig က root ပိုင်လို့ sudo လိုတတ်တယ်)။ Expected: node တစ်လုံး STATUS Ready။ Common failure: NotReady ဆိုရင် မိနစ်အနည်းငယ် စောင့်ပါ။ Permission error ဆိုရင် sudo ထည့်ပါ ဒါမှမဟုတ် kubeconfig ကို ကိုယ့် home ကို copy ကူးပါ။

- `kubectl get nodes` — node စာရင်း
- `sudo` — admin အခွင့်အရေး

```bash
sudo kubectl get pods -A
```
Namespace အကုန်လုံးက pod တွေ ပြတယ် — system pod တွေ Running ဖြစ်လား စစ်တာ။ Expected: kube-system ထဲက pod တွေ Running။ Common failure: CrashLoopBackOff ဆိုရင် `kubectl describe pod` နဲ့ log ကြည့်ပါ၊ RAM မလောက်တာ ဖြစ်နိုင်တယ်။

- `get pods` — pod စာရင်း
- `-A` — namespace အကုန်

```bash
sudo /usr/local/bin/k3s-uninstall.sh
```
k3s ကို ဖျက်တယ် — lab ပြီးရင် ဒါမှမဟုတ် ပြန်စချင်ရင် သုံးတယ်။ Expected: k3s service ရပ်ပြီး file တွေ ဖျက်သွားတယ်။ Common failure: ဒါက cluster data အကုန် ဖျက်တာမို့ လိုအပ်မှ run ပါ။ VPS ကိုပါ မသုံးတော့ရင် provider console မှာ server ကို ဖျက်ဖို့ မမေ့ပါနဲ့ (ပိုက်ဆံ ဆက်မကုန်အောင်)။

- `k3s-uninstall.sh` — k3s ဖျက်တဲ့ script

---

## Lesson 4 — kubectl Basics: get, describe, logs

**kubectl က K8s ရဲ့ remote control ပဲ။** ပုံစံက `kubectl <verb> <resource> [name] [flags]` — ဥပမာ `kubectl get pods`၊ `kubectl describe pod myapp-abc123`၊ `kubectl logs myapp-abc123`။ Verb တွေ — get (စာရင်းပြ)၊ describe (အသေးစိတ်)၊ logs (log ကြည့်)၊ apply (config တင်)၊ delete (ဖျက်)။ ဒီ module မှာ ကြည့်တဲ့ verb တွေကို အရင် ကျွမ်းအောင် လုပ်မယ် — **မဖျက်ခင် ကြည့်တတ်တာက အရင် လာရမယ်။**

**get ကို အသေးစိတ်** — `kubectl get pods` က လက်ရှိ namespace က pod တွေ ပြတယ်။ `-A` က namespace အကုန်၊ `-o wide` က IP/node အပို ပြတယ်၊ `-w` က live စောင့်ကြည့်တယ် (Ctrl+C နဲ့ ရပ်)။ STATUS column က အရေးကြီးတယ် — Running (ကောင်း)၊ Pending (နေရာ စောင့်နေ)၊ CrashLoopBackOff (ပျက်လိုက် ပြန်စလိုက်)၊ ImagePullBackOff (image ဆွဲလို့ မရ)။ STATUS ကို ဖတ်တတ်ရင် ပြဿနာ တစ်ဝက် သိပြီ။

**describe က စုံစမ်းစစ်ဆေးတဲ့ tool ပဲ** — pod တစ်ခုရဲ့ အသေးစိတ် အကုန် ပြတယ်၊ အထူးသဖြင့် အောက်ဆုံးက **Events** အပိုင်းက ဘာဖြစ်ခဲ့လဲ ပြောပြတယ် (image ဆွဲတာ fail၊ RAM မလောက် စသဖြင့်)။ Pod မတက်ရင် ပထမဆုံး လုပ်ရမှာက describe ကြည့်တာပဲ။ Output ရှည်လို့ Events ကို အရင် ကြည့်ပါ — အကြောင်းရင်းက အဲဒီမှာ ရှိတတ်တယ်။

**logs က app ရဲ့ အသံပဲ** — `kubectl logs <pod>` က container ရဲ့ stdout/stderr ကို ပြတယ်။ `-f` က live လိုက်ကြည့်တယ်၊ `--tail=50` က နောက်ဆုံး ၅၀ ကြောင်း၊ `--previous` က သေသွားတဲ့ container အဟောင်းရဲ့ log (crash ဖြစ်တဲ့ အကြောင်း ရှာဖို့ အရေးကြီး)။ Pod ထဲက container အများကြီး ရှိရင် `-c <container>` နဲ့ ရွေးရတယ်။ **Debug အစဉ် — get (STATUS ကြည့်) → describe (Events ကြည့်) → logs (app ဘာပြောလဲ ကြည့်)** — ဒီအစဉ်ကို မှတ်ထားပါ၊ Week 36 မှာ အသေးစိတ် ပြန်လာမယ်။

**YAML file နဲ့ apply လုပ်တာ** — K8s resource တွေကို YAML file မှာ ရေးပြီး `kubectl apply -f file.yaml` နဲ့ တင်တယ်။ ဒါက declarative ပုံစံပဲ — file က desired state၊ K8s က အဲဒီအတိုင်း ဖြစ်အောင် လုပ်တယ်။ File ကို git ထဲ သိမ်းထားရင် cluster ကို ပြန်ဆောက်လို့ ရတယ်။ Command line ကနေ တိုက်ရိုက် ဆောက်တာက စမ်းဖို့ပဲ ကောင်းတယ် — **တကယ့် အလုပ်မှာ YAML file + git က စံနှုန်းပဲ။**

Real life case — Real life case — pod က CrashLoopBackOff ဖြစ်နေတယ်။ အဖွဲ့က ချက်ချင်း delete လုပ်ပြီး ပြန်ဆောက်တယ်၊ ဒါပေမယ့် ပြန်ဖြစ်တယ်။ နောက်မှ `kubectl logs --previous` ကြည့်မှ app က database password မှားနေလို့ crash ဖြစ်နေတာ တွေ့တယ်။ **မကြည့်ဘဲ ဖျက်တာက သက်သေ ဖျက်တာနဲ့ အတူတူပဲ** — get/describe/logs အစဉ်နဲ့ အရင် စုံစမ်းပါ။

### Commands and Tasks

```bash
kubectl get pods -A
```
Namespace အကုန်က pod တွေ ပြတယ်။ Expected: kube-system pod တွေ Running၊ ကိုယ့် app pod တွေ ပေါ်တယ်။ Common failure: pod မပေါ်ရင် namespace မှားနေတာ — `-A` နဲ့ အကုန် ကြည့်ပြီး ဘယ် namespace မှာလဲ ရှာပါ။

- `get pods` — pod စာရင်း
- `-A` — namespace အကုန်

```bash
kubectl get pods -o wide
```
Pod တွေရဲ့ IP နဲ့ ဘယ် node ပေါ်မှာလဲ အပို ပြတယ်။ Expected: IP နဲ့ NODE column ပါတယ်။ Common failure: IP က `<none>` ဆိုရင် pod မတက်သေးတာ — STATUS ကို ကြည့်ပါ။

- `-o wide` — အသေးစိတ် column အပို ပြ

```bash
kubectl describe pod myapp-abc123
```
Pod တစ်ခုရဲ့ အသေးစိတ် ပြတယ် (myapp-abc123 က ဥပမာ နာမည် — `kubectl get pods` က နာမည် အစစ်ကို သုံးပါ)။ Expected: အသေးစိတ် အများကြီး၊ အောက်ဆုံးမှာ Events။ Common failure: pod နာမည် မှားရင် NotFound error — နာမည်ကို copy ကူးပါ၊ လက်နဲ့ မရိုက်ပါနဲ့။

- `describe pod` — pod အသေးစိတ် ပြ
- `myapp-abc123` — pod နာမည် (ဥပမာ)

```bash
kubectl logs myapp-abc123 --tail=50
```
Pod ရဲ့ နောက်ဆုံး log ၅၀ ကြောင်း ပြတယ်။ Expected: app log ကြောင်းတွေ။ Common failure: container အများကြီး ရှိရင် `-c` နဲ့ ရွေးခိုင်းမယ်။ Crash ဖြစ်တဲ့ အကြောင်း ရှာရင် `--previous` ထည့်ပါ။

- `logs` — log ကြည့်
- `--tail=50` — နောက်ဆုံး ၅၀ ကြောင်း

---

## Lesson 5 — Guided Lab: Your First Pod

ဒီ lab မှာ **ပထမဆုံး pod** ကို run ပြီး kubectl အခြေခံကို လက်တွေ့ လေ့ကျင့်မယ်။ လိုအပ်တာ — k3s ဒါမှမဟုတ် kind cluster တက်နေတာ (Module 3)၊ kubectl အလုပ်လုပ်တာ။ **ကုန်ကျစရိတ် သတိ** — cloud VPS သုံးနေရင် lab ပြီးရင် server ကို ဖျက်ဖို့/ရပ်ဖို့ မမေ့ပါနဲ့။ Kind သုံးရင် lab ပြီးရင် cluster ကို ဖျက်ပါ (RAM ပြန်လွတ်အောင်)။

**Step 1 — Cluster ကောင်းလား စစ်။** `kubectl get nodes` မှာ Ready၊ `kubectl get pods -A` မှာ system pod တွေ Running ဖြစ်ရမယ်။ မဖြစ်သေးရင် မိနစ်အနည်းငယ် စောင့်ပါ။ Context က lab cluster ဟုတ်လား `kubectl config current-context` နဲ့ အတည်ပြုပါ — **ဒီ အလေ့အကျင့်ကို အခုကတည်းက မွေးပါ။**

**Step 2 — Pod ကို YAML နဲ့ ဆောက်။** `first-pod.yaml` file ရေးပါ — nginx image သုံးတဲ့ pod တစ်ခု။ `kubectl apply -f first-pod.yaml` နဲ့ တင်ပြီး `kubectl get pods -w` နဲ့ Pending → ContainerCreating → Running ပြောင်းသွားတာ ကြည့်ပါ။ Image က ပထမဆုံး အကြိမ်မှာ download လုပ်ရလို့ စက္ကန့် ၃၀ လောက် ကြာနိုင်တယ်။

**Step 3 — Pod ကို စုံစမ်း။** `kubectl describe pod first-pod` နဲ့ Events ကြည့်ပါ (image ဆွဲတာ၊ container စတာ မှတ်တမ်းတွေ မြင်ရမယ်)။ `kubectl logs first-pod` နဲ့ nginx log ကြည့်ပါ။ `kubectl exec -it first-pod -- sh` နဲ့ pod ထဲ ဝင်ပြီး `hostname` ရိုက်ကြည့်ပါ — container ထဲမှာ ရှိနေတာ ခံစားရမယ်၊ `exit` နဲ့ ပြန်ထွက်ပါ။ **သတိ** — pod ထဲမှာ လက်နဲ့ ပြင်တာတွေက pod သေရင် ပျောက်တယ်၊ စမ်းဖို့ပဲ လုပ်ပါ။

**Step 4 — ဖျက်ပြီး မှတ်တမ်း။** `kubectl delete -f first-pod.yaml` နဲ့ pod ကို ဖျက်ပါ။ `kubectl get pods` မှာ ပျောက်သွားတာ အတည်ပြုပါ။ YAML file နဲ့ lab ရလဒ်ကို linux-notes repo ထဲ commit လုပ်ပါ — K8s က ဘာကြောင့် လိုတယ်/မလိုဘူး ကိုယ့်စကားနဲ့ ရေးပါ။ Cloud VPS သုံးခဲ့ရင် server ကို ဖျက်ပါ/ရပ်ပါ။

Real life case — Real life case — ဒီ pod တစ်ခုတည်းက production အတွက် မလုံလောက်ဘူး — သေသွားရင် ပြန်မတက်ဘူး (Deployment မရှိလို့)။ နောက်အပတ် (Week 34) မှာ Deployment နဲ့ pod တွေကို စီမံပြီး self-healing ကို မြင်ရမယ်။ ဒီအပတ်ကတော့ အခြေခံ အုတ်မြစ်ပဲ — cluster ကြည့်တတ်၊ pod ဆောက်တတ်၊ debug အစဉ် သိတတ်ရင် လုံလောက်ပြီ။

### Commands and Tasks

```bash
apiVersion: v1
kind: Pod
metadata:
  name: first-pod
spec:
  containers:
    - name: nginx
      image: nginx:alpine
      ports:
        - containerPort: 80
```
Pod YAML file ရဲ့ အကြောင်းအရာ — `first-pod.yaml` အဖြစ် သိမ်းပါ။ nginx:alpine က သေးတဲ့ image မို့ lab အတွက် ကောင်းတယ်။ Common failure: YAML indentation မှားရင် apply fail တယ် — space ပဲ သုံးပါ၊ tab မသုံးရ။

- `kind: Pod` — resource အမျိုးအစား
- `metadata.name` — pod နာမည်
- `image: nginx:alpine` — သုံးမယ့် image

```bash
kubectl apply -f first-pod.yaml
```
YAML file အတိုင်း pod ကို ဆောက်တယ်။ Expected: `pod/first-pod created`။ Common failure: YAML မှားရင် error က ဘယ် line လဲ ပြောပြတယ်။ Image ဆွဲလို့ မရရင် internet/DNS စစ်ပါ။

- `apply -f` — file အတိုင်း တင်
- `first-pod.yaml` — YAML file နာမည်

```bash
kubectl get pods -w
```
Pod အခြေအနေ ပြောင်းတာကို live ကြည့်တယ်။ Expected: Pending → ContainerCreating → Running။ Ctrl+C နဲ့ ရပ်ပါ။ Common failure: ImagePullBackOff မှာ ကြာနေရင် image နာမည်/internet စစ်ပါ။

- `get pods` — pod စာရင်း
- `-w` — live စောင့်ကြည့်

```bash
kubectl exec -it first-pod -- sh
```
Pod ထဲ ဝင်ပြီး shell ဖွင့်တယ်။ Expected: prompt ပြောင်းသွားပြီး container ထဲ ရောက်နေတယ်၊ `hostname` ရိုက်ကြည့်ပြီး `exit` နဲ့ ထွက်ပါ။ Common failure: pod Running မဖြစ်သေးရင် exec မရဘူး — အရင် get နဲ့ စစ်ပါ။

- `exec -it` — pod ထဲမှာ command run
- `-- sh` — shell ဖွင့်

---

## Exam Cases

> Case: container ၅ လုံးပဲ ရှိတဲ့ site အသေးကို K8s တင်သင့်လား။ ဘာကြည့်ပြီး ဆုံးဖြတ်မလဲ။

Container/server အရေအတွက်၊ အဖွဲ့ အရွယ်အစား၊ စီမံဝန် နဲ့ အကျိုး နှိုင်းပါ။ Docker Compose နဲ့ လုံလောက်လား၊ scale တက်လာရင် ဘယ်အချိန် ပြောင်းမလဲ စဉ်းစားပါ။

> Case: pod က Pending အခြေအနေမှာ ကြာနေတယ်။ ဘာတွေ စစ်မလဲ?

Scheduler က နေရာ မတွေ့တာ ဖြစ်နိုင်တယ် — node RAM/CPU လောက်လား၊ describe pod ရဲ့ Events မှာ ဘာပြောလဲ စဉ်းစားပါ။

> Case: admin က staging ထင်ပြီး delete command ရိုက်လိုက်တာ production ဖြစ်နေတယ်။ ဘယ်လို ကာကွယ်မလဲ?

Context စစ်တဲ့ အလေ့အကျင့်၊ context နာမည်မှာ PROD ရှင်းရှင်း ရေးတာ၊ namespace အတိအကျ ရေးတာ စဉ်းစားပါ။

---

## Cheat Sheet
```bash
kubectl config current-context   # ဘယ် cluster မှာလဲ စစ် (အရင်ဆုံး)
kubectl cluster-info   # Cluster လိပ်စာ ပြ
kubectl get nodes   # Node စာရင်း (Ready ဖြစ်ရမယ်)
kubectl get pods -A   # Pod အကုန် စာရင်း
kubectl get pods -o wide   # Pod IP/node ပါ ပြ
kubectl get pods -w   # Pod အခြေအနေ live ကြည့်
kubectl describe pod <name>   # Pod အသေးစိတ် + Events
kubectl logs <pod> --tail=50   # Pod log ကြည့်
kubectl logs <pod> --previous   # Crash ဖြစ်တဲ့ container အဟောင်း log
kubectl apply -f file.yaml   # YAML အတိုင်း တင်
kubectl delete -f file.yaml   # YAML အတိုင်း ဖျက်
kubectl exec -it <pod> -- sh   # Pod ထဲ ဝင် (စမ်းဖို့ပဲ)
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Containers and Kubernetes — There Is No Magic](#/deep/containers-kubernetes)** — Container ဆိုတာ process တစ်ခုကို namespace/cgroup နဲ့ ခြံခတ်ထားတာပါ၊ VM အသေးစားမဟုတ်ဘူး။ Kubernetes ကလည်း reconciliation loop တစ်ခုပဲ — desired state နဲ့ actual state ကွာဟချက်ကို အမြဲပိတ်နေတာ။
