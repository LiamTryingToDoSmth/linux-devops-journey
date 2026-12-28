# Week 34 Notes — Pods, Deployments, Services
16–22 Aug 2027 · Kubernetes

## Goal
K8s ရဲ့ အဓိက အရာသုံးခု သင်မယ်။ အပတ်ကုန်ရင် — ✅ Pod/Deployment ခွဲတတ်၊ ✅ Service အမျိုးအစား ရွေးတတ်၊ ✅ self-healing မြင်ဖူးရမယ်။

> ⚠️ Safety rule — Week 33 က **lab cluster** မှာပဲ လုပ်ပါ။ LoadBalancer Service က cloud မှာ **ပိုက်ဆံ ကုန်တယ်** — lab မှာ NodePort/port-forward ပဲ သုံးပါ။

---

## Lesson 1 — Pods: The Smallest Running Unit

**Pod ဆိုတာ** Kubernetes မှာ run တဲ့ အသေးဆုံး ယူနစ်ပဲ။ Container တစ်ခုတည်း မဟုတ်ဘူး — container တစ်ခု ဒါမှမဟုတ် အများကြီး စုထားပြီး network နဲ့ storage ကို မျှသုံးတဲ့ အုပ်စုပဲ။ Pod တစ်ခုမှာ IP လိပ်စာ တစ်ခုပဲ ရှိတယ်၊ အထဲက container တွေက localhost နဲ့ အချင်းချင်း စကားပြောလို့ရတယ်။ အများအားဖြင့် pod တစ်ခုမှာ app container တစ်ခုပဲ ရှိတယ် — sidecar လို အထူး အခြေအနေမှာမှ နှစ်ခု ထည့်တယ်။

**Pod က သေနိုင်တယ်၊ အစားထိုးခံရတယ်။** ဒါက အရေးကြီးဆုံး သဘောပဲ — pod ကို မွေးမြူထားတဲ့ တိရစ္ဆာန် (pet) လို မဆက်ဆံရ၊ နံပါတ်တပ် ထားတဲ့ ကျွဲနွား (cattle) လို ဆက်ဆံရတယ်။ Pod သေရင် IP အသစ်၊ နာမည် အသစ်နဲ့ အစားထိုး ပေါ်လာတယ်။ ဒါကြောင့် pod IP ကို တိုက်ရိုက် မသုံးရ (Service ကို သုံးရတယ် — Module 3)၊ pod ထဲမှာ data မသိမ်းရ (Volume ကို သုံးရတယ် — Week 35)။

**Pod lifecycle အခြေအနေတွေ** — Pending (နေရာ/image စောင့်နေ)၊ Running (run နေ)၊ Succeeded (အလုပ် ပြီးပြီး ရပ် — job တွေအတွက်)၊ Failed (ပျက်)၊ Unknown။ Running ဖြစ်နေပေမယ့် container က crash ဖြစ်နေရင် STATUS မှာ CrashLoopBackOff လို့ ပြတယ်။ **Restart policy** — pod ထဲက container သေရင် kubelet က ပြန်စပေးတယ်၊ ဒါပေမယ့် pod ကိုယ်တိုင် သေရင် (node ပျက်ရင်) ပြန်စပေးမယ့်သူက Deployment ပဲ (Module 2)။

**Probe တွေ — health check ရဲ့ K8s version။** **Liveness probe** က "container အသက်ရှင်သေးလား" စစ်တယ် — fail ရင် container ကို restart လုပ်တယ်။ **Readiness probe** က "traffic လက်ခံနိုင်ပြီလား" စစ်တယ် — fail ရင် Service က traffic မပို့တော့ဘူး၊ ဒါပေမယ့် restart မလုပ်ဘူး။ Week 31 က health check သင်ခန်းစာက ဒီနေရာမှာ probe အဖြစ် ပြန်လာတယ်။ Probe မထားရင် K8s က app အဆင်သင့်လား မသိဘဲ traffic ပို့ပြီး error ဖြစ်တယ်။

**Pod ကို တိုက်ရိုက် မဆောက်ရ (production မှာ)** — Week 33 မှာ pod တစ်ခုတည်း ဆောက်ခဲ့တာ သင်ယူဖို့ပဲ။ တကယ့် app ကို Deployment ကနေ ဆောက်ရတယ် — ဒါမှ self-healing၊ scaling၊ rolling update ရတယ်။ Pod YAML ကို နားလည်တာက အခြေခံပဲ၊ ဒါပေမယ့် အလုပ်မှာတော့ Deployment YAML ကို ရေးရတယ်။

Real life case — Real life case — developer က pod တစ်ခုတည်းနဲ့ app ကို production တင်ထားတယ်။ Node ကို maintenance လုပ်လို့ restart ဖြစ်သွားတဲ့အခါ pod က ပျောက်သွားပြီး ပြန်မတက်တော့ဘူး — site က နာရီချီ ပျက်နေတယ်။ Deployment ရှိခဲ့ရင် K8s က တခြား node ပေါ်မှာ pod အသစ် အလိုအလျောက် စပေးခဲ့မှာ။ **Pod တစ်ခုတည်းက production အတွက် မဟုတ်ဘူး။**

### Commands and Tasks

```bash
kubectl get pods -o wide
```
Pod တွေရဲ့ IP နဲ့ node ကြည့်တယ်။ Expected: pod တစ်ခုချင်းမှာ IP တစ်ခုစီ ရှိတယ်။ Common failure: pod ကို ဖျက်ပြီး ပြန်ဆောက်ရင် IP ပြောင်းသွားတာ သတိထားကြည့်ပါ — ဒါကြောင့် IP ကို တိုက်ရိုက် မသုံးရတာ။

- `get pods -o wide` — pod IP/node ပါ ပြ

```bash
kubectl describe pod <pod-name> | grep -A5 -i probe
```
Pod ရဲ့ probe အခြေအနေ ကြည့်တယ် (<pod-name> ကို တကယ့် နာမည်နဲ့ အစားထိုးပါ)။ Expected: liveness/readiness probe အချက်အလက်။ Common failure: probe မရှိရင် ဘာမှ မထွက်ဘူး — Deployment YAML မှာ probe ထည့်ဖို့ လိုတယ် ဆိုတဲ့ အဓိပ္ပာယ်ပဲ။

- `describe pod` — pod အသေးစိတ်
- `grep -i probe` — probe အပိုင်းပဲ ရှာ

```bash
kubectl exec -it <pod-name> -- sh -c 'hostname; ip addr | head'
```
Pod ထဲက hostname နဲ့ IP ကြည့်တယ်။ Expected: hostname က pod နာမည်နဲ့ တူတယ်။ Common failure: image ထဲမှာ sh မရှိရင် (distroless image) exec မရဘူး — အဲဒါက လုံခြုံရေးအတွက် ကောင်းတဲ့ အရာပဲ၊ log နဲ့ describe ကို သုံးပါ။

- `exec -it` — pod ထဲမှာ command run
- `hostname` — pod နာမည် စစ်

```bash
kubectl delete pod <pod-name>
```
Pod ကို ဖျက်တယ် — Deployment အောက်က pod ဆိုရင် အသစ် ချက်ချင်း ပြန်တက်လာတာ မြင်ရမယ် (Module 5 lab)။ Expected: `pod "..." deleted`။ Common failure: pod တစ်ခုတည်း (Deployment မရှိ) ဆိုရင် ပြန်မတက်ဘူး — ဖျက်ခင် ဘယ်သူ စီမံနေလဲ စစ်ပါ။

- `delete pod` — pod ဖျက်

---

## Lesson 2 — Deployments and ReplicaSets

**Deployment ဆိုတာ** pod တွေရဲ့ စီမံသူပဲ။ "ဒီ app pod ၃ လုံး အမြဲ run နေရမယ်၊ image က myapp:v2" လို့ ကြေညာထားရင် Deployment က အဲဒီအတိုင်း ဖြစ်အောင် ထိန်းထားတယ်။ Pod တစ်လုံး သေရင် အသစ် စပေးတယ် (self-healing)၊ replica အရေအတွက် ပြောင်းရင် တိုး/လျှော့ လုပ်ပေးတယ် (scaling)၊ image ပြောင်းရင် rolling update လုပ်ပေးတယ်။ **App တိုင်းကို Deployment နဲ့ တင်ရတယ်။**

**ReplicaSet က အလယ်က အလုပ်သမား** — Deployment က ReplicaSet ကို ဆောက်တယ်၊ ReplicaSet က pod တွေကို ဆောက်တယ်။ Version ပြောင်းတိုင်း ReplicaSet အသစ် ပေါ်လာပြီး အဟောင်းက replica 0 ဖြစ်သွားတယ် (မပျောက်ဘူး — rollback အတွက် ကျန်နေတယ်)။ `kubectl get rs` နဲ့ မြင်ရတယ်။ တိုက်ရိုက် ReplicaSet ကို မဆောက်ရ — Deployment ကနေ အလိုအလျောက် ဖြစ်လာတာပဲ။

**Deployment YAML ဖွဲ့စည်းပုံ** — `replicas` (pod ဘယ်နှစ်လုံး)၊ `selector.matchLabels` (ဘယ် pod တွေကို စီမံမလဲ — label နဲ့ ရွေးတယ်)၊ `template` (pod ပုံစံ — label၊ container၊ image၊ port၊ probe)။ အရေးကြီးတာ — **selector label နဲ့ template label က ကိုက်ရမယ်**၊ မကိုက်ရင် apply fail တယ်။ Label ဆိုတာ pod ပေါ် ကပ်ထားတဲ့ တံဆိပ်ပဲ — `app: myapp` လိုမျိုး။ Service ကလည်း label နဲ့ pod တွေကို ရှာတယ် (Module 3)။

**Rolling update နဲ့ rollback** — Deployment မှာ image ကို v2 ကနေ v3 ပြောင်းပြီး apply လိုက်ရင် pod တွေကို တစ်လုံးချင်း အစားထိုးတယ် (Week 31 rolling)။ `kubectl rollout status` နဲ့ ပြီးလား ကြည့်တယ်၊ ပြဿနာရှိရင် `kubectl rollout undo` နဲ့ အရင် version ကို ပြန်လှည့်တယ်။ **MaxSurge/maxUnavailable** setting က တစ်ချိန်တည်း ဘယ်နှစ်လုံး အပို/လျော့ ဖြစ်လို့ရလဲ ထိန်းတယ်။ Rollout history ကို `kubectl rollout history` နဲ့ ကြည့်လို့ရတယ်။

**Scaling** — `kubectl scale deployment myapp --replicas=5` နဲ့ pod အရေအတွက်ကို ပြောင်းလို့ရတယ်၊ ဒါမှမဟုတ် YAML မှာ replicas ပြောင်းပြီး apply လုပ်တယ် (YAML နည်းက ပိုကောင်းတယ် — git ထဲမှာ မှတ်တမ်း ကျန်တယ်)။ Traffic တက်လာရင် replica တိုး၊ ကျသွားရင် လျှော့။ အလိုအလျောက် scale လုပ်တဲ့ HPA (Horizontal Pod Autoscaler) လည်း ရှိတယ် — CPU% ကြည့်ပြီး တိုး/လျှော့ လုပ်ပေးတယ်၊ နောက်ပိုင်းမှာ သင်မယ်။

Real life case — Real life case — app ကို Deployment replica ၃ လုံးနဲ့ တင်ထားတယ်။ Node တစ်လုံး ပျက်သွားပြီး pod တစ်လုံး သေသွားတယ်၊ ဒါပေမယ့် K8s က တခြား node ပေါ်မှာ pod အသစ် ချက်ချင်း စပေးပြီး user တွေက ဘာမှ မသိလိုက်ဘူး။ ဒါက self-healing ပဲ — **ညသန်းခေါင် လူက ထပြင်စရာ မလိုတော့ဘူး။**

### Commands and Tasks

```bash
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  replicas: 3
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      labels:
        app: myapp
    spec:
      containers:
        - name: myapp
          image: nginx:alpine
          ports:
            - containerPort: 80
```
Deployment YAML — pod ၃ လုံး အမြဲ run နေရမယ် လို့ ကြေညာထားတာ။ `deployment.yaml` အဖြစ် သိမ်းပါ။ Common failure: selector label နဲ့ template label မကိုက်ရင် apply fail တယ်။ Indentation ကို သတိထားပါ။

- `kind: Deployment` — resource အမျိုးအစား
- `replicas: 3` — pod ၃ လုံး
- `selector/template labels` — label ကိုက်ရမယ်

```bash
kubectl apply -f deployment.yaml && kubectl get deployments
```
Deployment ကို တင်ပြီး အခြေအနေ ကြည့်တယ်။ Expected: READY က 3/3 ဖြစ်လာတယ် (စက္ကန့်အနည်းငယ် ကြာနိုင်တယ်)။ Common failure: READY က 0/3 မှာ ကြာနေရင် `kubectl get pods` နဲ့ pod STATUS ကြည့်ပါ။

- `apply -f` — YAML အတိုင်း တင်
- `get deployments` — Deployment အခြေအနေ

```bash
kubectl scale deployment myapp --replicas=5
```
Pod အရေအတွက်ကို ၅ လုံး တိုးတယ်။ Expected: pod အသစ် ၂ လုံး တက်လာတယ်။ Common failure: node RAM မလောက်ရင် pod တွေ Pending ဖြစ်နေမယ် — `kubectl describe pod` ရဲ့ Events ကြည့်ပါ။ YAML မှာ replicas ကိုလည်း ပြင်ထားပါ၊ မဟုတ်ရင် နောက် apply မှာ ၃ လုံး ပြန်ဖြစ်သွားမယ်။

- `scale deployment` — replica အရေအတွက် ပြောင်း
- `--replicas=5` — ၅ လုံး ဖြစ်အောင် လုပ်

```bash
kubectl rollout status deployment/myapp
```
Rolling update ပြီးလား ကြည့်တယ်။ Expected: `successfully rolled out`။ Common failure: ကြာနေရင် pod အသစ် health check fail နေတာ ဖြစ်နိုင်တယ် — `kubectl get pods` ကြည့်ပါ။ ပြဿနာရှိရင် `kubectl rollout undo deployment/myapp` နဲ့ ပြန်လှည့်ပါ။

- `rollout status` — update အခြေအနေ
- `deployment/myapp` — ဘယ် Deployment လဲ

---

## Lesson 3 — Services: Stable Doors to Changing Pods

**Service ဆိုတာ** pod တွေဆီ တည်ငြိမ်တဲ့ လမ်းကြောင်း ပေးတာပဲ။ Pod IP တွေက ပြောင်းနေတယ်၊ ဒါပေမယ့် Service က နာမည် တစ်ခုနဲ့ IP တစ်ခု အမြဲ တည်ငြိမ်နေပြီး traffic ကို အသက်ရှင်နေတဲ့ pod တွေဆီ ခွဲပို့ပေးတယ် (load balancing)။ App တစ်ခုက နောက် app ကို ခေါ်ရင် pod IP မဟုတ်ဘဲ **Service နာမည်** နဲ့ ခေါ်ရတယ် — ဥပမာ `http://myapp-service`။ Cluster ထဲက DNS က နာမည်ကို Service IP အဖြစ် ပြောင်းပေးတယ်။

**Service က label နဲ့ pod ရှာတယ်** — Service YAML မှာ `selector: app: myapp` လို့ ရေးထားရင် အဲဒီ label ရှိတဲ့ pod အကုန်လုံးဆီ traffic ပို့တယ်။ Pod အသစ် တက်လာရင် အလိုအလျောက် စာရင်းထဲ ဝင်တယ်၊ သေသွားရင် ထွက်သွားတယ်။ Readiness probe fail တဲ့ pod ကို traffic မပို့ဘူး။ **Label မှားရင် Service က pod တစ်လုံးမှ မတွေ့ဘဲ traffic က ပျောက်သွားတယ်** — ဒါက အဖြစ်များတဲ့ အမှားပဲ၊ `kubectl get endpoints` နဲ့ စစ်ရတယ်။

**Service အမျိုးအစား သုံးမျိုး** — **ClusterIP** (default): cluster ထဲမှာပဲ ရတယ်၊ အပြင်က ဝင်လို့ မရဘူး — app အချင်းချင်း ခေါ်ဖို့။ **NodePort**: node တိုင်းမှာ port တစ်ခု (30000–32767) ဖွင့်ပေးတယ်၊ အပြင်က `nodeIP:port` နဲ့ ဝင်လို့ရတယ် — lab/testing အတွက် ကောင်းတယ်။ **LoadBalancer**: cloud provider က တကယ့် load balancer ဆောက်ပေးတယ် — production အတွက် ဒါပေမယ့် **cloud မှာ ပိုက်ဆံ ကုန်တယ်** (load balancer တစ်ခုချင်း လစဉ် ကုန်ကျစရိတ် ရှိတယ်)။ Lab (k3s/kind) မှာ LoadBalancer က အလုပ်မလုပ်တတ်ဘူး — NodePort ဒါမှမဟုတ် port-forward သုံးပါ။

**Port တွေ ရှင်းလင်းချက်** — Service YAML မှာ `port` (Service က နားထောင်တဲ့ port)၊ `targetPort` (pod/container က နားထောင်တဲ့ port)၊ `nodePort` (NodePort ဆိုရင် node ပေါ်က port)။ ဥပမာ port 80 → targetPort 8080 ဆိုရင် user က Service port 80 ကို ခေါ်ပြီး traffic က container port 8080 ကို ရောက်တယ်။ ဒီ သုံးခု ရှုပ်ထွေးတာက အဖြစ်များတဲ့ အမှားပဲ — တစ်ခုချင်း ဘာလဲ မှတ်ထားပါ။

**Port-forward က lab အတွက် အလွယ်ဆုံး** — `kubectl port-forward svc/myapp 8080:80` ဆိုရင် ကိုယ့်စက်ရဲ့ port 8080 ကနေ Service ကို ဝင်လို့ရတယ်၊ အပြင်ကို ဖွင့်စရာ မလိုဘူး။ Debug လုပ်ဖို့နဲ့ lab အတွက် အကောင်းဆုံးပဲ။ Production မှာတော့ Ingress ကို သုံးတယ် (Week 36) — domain name နဲ့ လမ်းခွဲပေးတယ်။

Real life case — Real life case — app က database pod IP ကို config ထဲ တိုက်ရိုက် ရေးထားတယ်။ Database pod restart ဖြစ်ပြီး IP ပြောင်းသွားတော့ app က ချိတ်လို့ မရတော့ဘူး။ Service နာမည် (`db-service`) သုံးခဲ့ရင် IP ပြောင်းလည်း နာမည်က အတူတူပဲ ဖြစ်နေမှာ။ **Pod IP ကို ဘယ်တော့မှ တိုက်ရိုက် မသုံးရ — Service နာမည်ပဲ သုံးပါ။**

### Commands and Tasks

```bash
apiVersion: v1
kind: Service
metadata:
  name: myapp-service
spec:
  type: NodePort
  selector:
    app: myapp
  ports:
    - port: 80
      targetPort: 80
      nodePort: 30080
```
Service YAML — app:myapp label ရှိတဲ့ pod တွေဆီ traffic ပို့တယ်၊ node port 30080 ကနေ အပြင်က ဝင်လို့ရတယ်။ `service.yaml` အဖြစ် သိမ်းပါ။ Common failure: selector label က pod label နဲ့ မကိုက်ရင် traffic က ဘယ်မှ မရောက်ဘူး။

- `kind: Service` — resource အမျိုးအစား
- `type: NodePort` — node port ဖွင့်ပေး
- `selector: app: myapp` — ဘယ် pod တွေဆီ ပို့မလဲ

```bash
kubectl apply -f service.yaml && kubectl get services
```
Service ကို တင်ပြီး စာရင်း ကြည့်တယ်။ Expected: myapp-service ပေါ်လာပြီး PORT(S) မှာ 80:30080/TCP ပြတယ်။ Common failure: nodePort က သုံးနေပြီးသားဆိုရင် error — တခြား နံပါတ် (30000–32767 အတွင်း) ရွေးပါ။

- `apply -f service.yaml` — Service တင်
- `get services` — Service စာရင်း

```bash
kubectl get endpoints myapp-service
```
Service က pod တွေ တွေ့လား စစ်တယ်။ Expected: pod IP တွေ စာရင်း ပေါ်တယ်။ Common failure: `<none>` ဖြစ်နေရင် selector label မှားနေတာ ဒါမှမဟုတ် pod တွေ readiness fail နေတာ — label တွေကို အရင် စစ်ပါ။ ဒါက Service debug ရဲ့ ပထမဆုံး အဆင့်ပဲ။

- `get endpoints` — Service နောက်က pod IP တွေ

```bash
kubectl port-forward svc/myapp-service 8080:80
```
ကိုယ့်စက် port 8080 ကနေ Service ကို ဝင်လို့ရအောင် လမ်းဖွင့်တယ် — lab/debug အတွက်။ Expected: `Forwarding from 127.0.0.1:8080` ပေါ်ပြီး တခြား terminal မှာ `curl localhost:8080` က အဖြေ ပြန်တယ်။ Ctrl+C နဲ့ ရပ်ပါ။ Common failure: port 8080 သုံးနေပြီးသားဆိုရင် တခြား port ရွေးပါ။

- `port-forward` — local port ကနေ လမ်းဖွင့်
- `svc/myapp-service 8080:80` — local 8080 → Service 80

---

## Lesson 4 — Labels, Selectors and Scaling in Practice

**Label ဆိုတာ** resource ပေါ် ကပ်ထားတဲ့ တံဆိပ် key=value ပဲ — `app: myapp`၊ `env: production`၊ `version: v2` စသဖြင့်။ **Selector** က label နဲ့ စစ်ထုတ်တာ — Deployment က selector နဲ့ သူ့ pod တွေကို ရှာတယ်၊ Service က selector နဲ့ traffic ပို့မယ့် pod တွေကို ရှာတယ်၊ kubectl က `-l app=myapp` နဲ့ စစ်ထုတ်ပြတယ်။ Label စနစ်က K8s ရဲ့ ကော်ပဲ — အစိတ်အပိုင်းတွေကို ချိတ်ဆက်ပေးတယ်။

**Label အလေ့အကျင့်ကောင်းတွေ** — app တိုင်းမှာ `app: <နာမည်>` label ထားပါ။ Environment label (`env: staging/production`) ထားရင် မှားပြီး production ကို ထိတာ ကာကွယ်နိုင်တယ်။ Version label က canary လုပ်တဲ့အခါ အသုံးဝင်တယ် (v1 pod နဲ့ v2 pod ခွဲပြီး Service ကို ညွှန်းတာ)။ **Selector ကို နောက်မှ ပြောင်းလို့ မရတတ်ဘူး** (Deployment selector က immutable) — အစမှာကတည်းက မှန်အောင် ရွေးပါ။

**Scaling လက်တွေ့** — replica တိုးတာက pod အသစ် တက်လာတာပဲ၊ ဒါပေမယ့် node RAM/CPU လောက်မှ ရတယ်။ Replica ၁၀ လုံး တောင်းပြီး node က ၃ လုံးပဲ ဆန့်ရင် ကျန်တာက Pending ဖြစ်နေမယ်။ ဒါကြောင့် resource request (Week 35) နဲ့ node capacity ကို နားလည်ရတယ်။ Scaling က app က **stateless** ဖြစ်မှ အလုပ်လုပ်တယ် — session ကို pod memory ထဲ သိမ်းထားရင် user က pod ပြောင်းတိုင်း logout ဖြစ်သွားမယ်။ State ကို database/Redis လို အပြင်မှာ ထားရတယ်။

**HPA (Horizontal Pod Autoscaler) concept** — CPU% ကို ကြည့်ပြီး replica အလိုအလျောက် တိုး/လျှော့ လုပ်ပေးတယ်။ ဥပမာ CPU 70% ကျော်ရင် replica တိုး၊ ကျသွားရင် လျှော့။ ဒါအတွက် metrics-server လိုတယ် (k3s မှာ ပါလာတတ်တယ်) နဲ့ resource request သတ်မှတ်ထားရတယ်။ HPA က အဆင့်မြင့် အကြောင်းအရာမို့ concept အနေနဲ့ သိထားရင် လုံလောက်တယ် — အရင် manual scaling ကို ကျွမ်းအောင် လုပ်ပါ။

**Update strategy setting တွေ** — Deployment မှာ `strategy.rollingUpdate.maxSurge` (အပို ဘယ်နှစ်လုံး တင်လို့ရလဲ) နဲ့ `maxUnavailable` (ဘယ်နှစ်လုံး ရပ်လို့ရလဲ) ထားလို့ရတယ်။ Replica ၃ လုံးမှာ maxUnavailable 0 ထားရင် update လုပ်နေတုန်း capacity မလျော့ဘူး (အပို pod အရင် တက်မှ အဟောင်း ရပ်တယ်) — ဒါပေမယ့် RAM အပို လိုတယ်။ Week 31 က capacity သင်ခန်းစာက ဒီ setting တွေအဖြစ် ပြန်လာတယ်။

Real life case — Real life case — app က session ကို pod memory ထဲ သိမ်းထားတယ်။ Replica ကို ၁ လုံးကနေ ၃ လုံး တိုးလိုက်တော့ user တွေက ခဏခဏ logout ဖြစ်ကုန်တယ် — request က pod ပြောင်းတိုင်း session ပျောက်သွားလို့။ ဖြေရှင်းနည်း — session ကို Redis/database မှာ ထားပြီး app ကို stateless လုပ်တာ။ **Scaling မလုပ်ခင် app က stateless ဖြစ်လား အရင် စစ်ပါ။**

### Commands and Tasks

```bash
kubectl get pods -l app=myapp
```
Label နဲ့ စစ်ထုတ်ပြီး myapp pod တွေပဲ ပြတယ်။ Expected: myapp pod တွေပဲ ပေါ်တယ်။ Common failure: ဘာမှ မထွက်ရင် label နာမည်/တန်ဖိုး မှားနေတာ — `kubectl get pods --show-labels` နဲ့ label အစစ်တွေ ကြည့်ပါ။

- `-l app=myapp` — label နဲ့ စစ်ထုတ်

```bash
kubectl get pods --show-labels
```
Pod တွေရဲ့ label အကုန် ပြတယ်။ Expected: LABELS column မှာ app=myapp စသဖြင့် ပေါ်တယ်။ Common failure: မရှိသလောက်ပဲ — Service/Deployment selector နဲ့ နှိုင်းစစ်ဖို့ သုံးပါ။

- `--show-labels` — label column ပြ

```bash
kubectl set image deployment/myapp myapp=nginx:1.27
```
Deployment ရဲ့ image ကို ပြောင်းပြီး rolling update စတယ် (nginx:1.27 က ဥပမာ version)။ Expected: pod တွေ တစ်လုံးချင်း အစားထိုးသွားတယ်။ Common failure: container နာမည် မှားရင် error — YAML ထဲက container နာမည်ကို သုံးပါ။ YAML file ကိုလည်း ပြင်ထားပါ၊ မဟုတ်ရင် နောက် apply မှာ version အဟောင်း ပြန်ဖြစ်သွားမယ်။

- `set image deployment/myapp` — Deployment image ပြောင်း
- `myapp=nginx:1.27` — container= image အသစ်

```bash
kubectl rollout history deployment/myapp
```
Deployment ရဲ့ version မှတ်တမ်း ပြတယ်။ Expected: revision စာရင်း ပေါ်တယ်။ Common failure: မှတ်တမ်း တိုနေရင် history limit ကြောင့်ပဲ — rollback က နောက်ဆုံး version ကိုပဲ ရတယ် ဆိုတာ မှတ်ထားပါ။

- `rollout history` — version မှတ်တမ်း ပြ

---

## Lesson 5 — Guided Lab: Deploy, Break, Heal

ဒီ lab မှာ app ကို **Deployment + Service** နဲ့ တင်ပြီး pod ဖျက်ပြီး self-healing ကို ကိုယ်တိုင် မြင်မယ်။ လိုအပ်တာ — Week 33 က cluster (k3s/kind) တက်နေတာ။ **ကုန်ကျစရိတ် သတိ** — cloud VPS သုံးနေရင် lab ပြီးရင် ဖျက်ဖို့/ရပ်ဖို့ မမေ့ပါနဲ့။ Context က lab cluster ဟုတ်လား အရင် စစ်ပါ။

**Step 1 — Deployment တင်။** Module 2 က deployment.yaml (replica 3) ကို apply လုပ်ပြီး `kubectl get pods -w` နဲ့ pod ၃ လုံး Running ဖြစ်လာတာ ကြည့်ပါ။ `kubectl get deployments` မှာ READY 3/3 ဖြစ်ရမယ်။

**Step 2 — Service တင်။** Module 3 က service.yaml ကို apply လုပ်ပြီး `kubectl get endpoints myapp-service` မှာ pod IP ၃ ခု ပေါ်တာ အတည်ပြုပါ။ NodePort (30080) ဒါမှမဟုတ် port-forward နဲ့ `curl` လုပ်ပြီး nginx page ပြန်လာတာ စစ်ပါ။

**Step 3 — Pod ဖျက်ပြီး heal ကြည့်။** Pod တစ်လုံးကို `kubectl delete pod <name>` နဲ့ ဖျက်ပါ။ `kubectl get pods -w` နဲ့ ကြည့်နေပါ — pod အသစ် တစ်လုံး ချက်ချင်း တက်လာပြီး နာမည် အသစ်နဲ့ Running ဖြစ်သွားမယ်။ Replica က အမြဲ ၃ လုံး ပြန်ဖြစ်နေတာ သတိထားကြည့်ပါ — **ဒါက self-healing ပဲ၊ desired state ကို K8s က ထိန်းထားတာ။** Service က ဆက်ပြီး အလုပ်လုပ်နေတာလည်း curl နဲ့ အတည်ပြုပါ။

**Step 4 — Scale နဲ့ update စမ်း။** Replica ကို ၅ လုံး တိုးကြည့်ပါ၊ ပြီးရင် ၃ လုံး ပြန်လျှော့ပါ။ Image ကို version အသစ် ပြောင်းပြီး rolling update ကြည့်ပါ၊ `kubectl rollout undo` နဲ့ ပြန်လှည့်ကြည့်ပါ။ နောက်ဆုံးမှာ resource တွေကို ဖျက်ပြီး (`kubectl delete -f deployment.yaml -f service.yaml`) YAML file တွေနဲ့ lab ရလဒ်ကို linux-notes repo ထဲ commit လုပ်ပါ။

Real life case — Real life case — ဒီ lab က exam case ရဲ့ အဖြေကို လက်တွေ့ ပြတာပဲ — pod သေရင် user ထိခိုက်လား ဆိုတာ replica အရေအတွက်နဲ့ Service ပေါ် မူတည်တယ်။ Replica ၃ လုံးမှာ တစ်လုံး သေရင် ကျန် ၂ လုံးက ဆက်ပြီး ဝန်ဆောင်ပြီး အသစ် တက်လာတယ် — user က မသိလိုက်ဘူး။ Replica ၁ လုံးတည်းဆိုရင်တော့ အသစ် တက်လာတဲ့အထိ downtime ရှိတယ်။

### Commands and Tasks

```bash
kubectl apply -f deployment.yaml -f service.yaml
```
Deployment နဲ့ Service ကို တစ်ခါတည်း တင်တယ်။ Expected: deployment.apps/myapp created နဲ့ service/myapp-service created။ Common failure: file လမ်းကြောင်း မှားရင် error — YAML file ရှိတဲ့ folder ထဲမှာ run ပါ။

- `apply -f ... -f ...` — file နှစ်ခု တစ်ခါတည်း တင်

```bash
kubectl get pods -l app=myapp -w
```
Myapp pod တွေကို live ကြည့်တယ် — pod ဖျက်တဲ့ အချိန်မှာ ဒါကို ဖွင့်ထားပါ။ Expected: pod ၃ လုံး Running၊ ဖျက်လိုက်ရင် အသစ် တစ်လုံး တက်လာတာ မြင်ရတယ်။ Ctrl+C နဲ့ ရပ်ပါ။ Common failure: label မှားရင် ဘာမှ မပေါ်ဘူး — --show-labels နဲ့ စစ်ပါ။

- `-l app=myapp` — label နဲ့ စစ်ထုတ်
- `-w` — live ကြည့်

```bash
curl -s http://localhost:30080 | head -5
```
NodePort ကနေ app ကို တောင်းကြည့်တယ် (lab server ပေါ်မှာ run ရင်)။ Expected: nginx welcome page HTML အစ။ Common failure: connection refused ဆိုရင် Service/endpoints စစ်ပါ။ ကိုယ့်ကွန်ပျူတာကနေ ဆိုရင် server IP ကို သုံးပါ ဒါမှမဟုတ် port-forward သုံးပါ။

- `curl -s` — တိတ်တိတ်လေး တောင်း
- `:30080` — NodePort

```bash
kubectl delete -f deployment.yaml -f service.yaml
```
Lab resource တွေ ဖျက်တယ်။ Expected: deployment နဲ့ service deleted ပေါ်ပြီး pod တွေ ပျောက်သွားတယ်။ Common failure: namespace မှားနေရင် ဖျက်စရာ မတွေ့ဘူး — context/namespace စစ်ပါ။ Cloud VPS ဆိုရင် server ကိုပါ ဖျက်ဖို့/ရပ်ဖို့ မမေ့ပါနဲ့။

- `delete -f` — YAML အတိုင်း ဖျက်

---

## Exam Cases

> Case: pod တစ်ခု သေသွားတယ်၊ user တွေ ထိခိုက်လား။ K8s က ဘာလုပ်ပေးမလဲ။

Replica အရေအတွက်ပေါ် မူတည်တာ စဉ်းစားပါ။ Deployment က pod အသစ် စပေးတာ၊ Service က ကျန်တဲ့ pod တွေဆီ traffic ပို့တာ၊ replica ၁ လုံးတည်းဆိုရင် downtime ရှိတာ စဉ်းစားပါ။

> Case: Service ကို curl လုပ်တာ အဖြေ မပြန်ဘူး၊ pod တွေကတော့ Running ဖြစ်နေတယ်။ ဘာတွေ စစ်မလဲ?

Endpoints အလွတ်လား၊ selector label ကိုက်လား၊ readiness probe fail နေလား၊ port/targetPort မှန်လား အစဉ်လိုက် စဉ်းစားပါ။

> Case: version အသစ် တင်လိုက်တာ pod တွေ CrashLoopBackOff ဖြစ်ကုန်တယ်၊ ဒါပေမယ့် site က ဆက်ပြီး အလုပ်လုပ်နေတယ်။ ဘာကြောင့်လဲ၊ ဘာလုပ်ရမလဲ?

Rolling update က pod အဟောင်းတွေကို ဆက်ထားတာ၊ readiness fail တဲ့ pod အသစ်ဆီ traffic မပို့တာ စဉ်းစားပါ။ Rollout undo လုပ်သင့်လား စဉ်းစားပါ။

---

## Cheat Sheet
```bash
kubectl get pods -o wide   # Pod IP/node ပါ ပြ
kubectl get deployments   # Deployment အခြေအနေ (READY)
kubectl get services   # Service စာရင်း
kubectl get endpoints myapp-service   # Service နောက်က pod IP စစ်
kubectl apply -f deployment.yaml   # Deployment တင်
kubectl scale deployment myapp --replicas=5   # Replica တိုး/လျှော့
kubectl set image deployment/myapp myapp=nginx:1.27   # Image ပြောင်း (rolling update)
kubectl rollout status deployment/myapp   # Update ပြီးလား ကြည့်
kubectl rollout undo deployment/myapp   # အရင် version ပြန်လှည့်
kubectl get pods -l app=myapp   # Label နဲ့ စစ်ထုတ်
kubectl port-forward svc/myapp-service 8080:80   # Local ကနေ Service ဝင် (lab)
kubectl delete pod <name>   # Pod ဖျက် (self-healing စမ်း)
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Containers and Kubernetes — There Is No Magic](#/deep/containers-kubernetes)** — Container ဆိုတာ process တစ်ခုကို namespace/cgroup နဲ့ ခြံခတ်ထားတာပါ၊ VM အသေးစားမဟုတ်ဘူး။ Kubernetes ကလည်း reconciliation loop တစ်ခုပဲ — desired state နဲ့ actual state ကွာဟချက်ကို အမြဲပိတ်နေတာ။
