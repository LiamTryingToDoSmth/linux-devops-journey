# Week 35 Notes — Config, Secrets, Storage
23–29 Aug 2027 · Kubernetes

## Goal
App setting နဲ့ data ကို K8s မှာ စီမံတတ်အောင် သင်မယ်။ အပတ်ကုန်ရင် — ✅ config ခွဲထုတ်တတ်၊ ✅ volume သုံးတတ်၊ ✅ limits ထားတတ်ရမယ်။

> ⚠️ Safety rule — Lab cluster မှာပဲ လုပ်ပါ။ Secret က **ဥပမာ တန်ဖိုး** ပဲ သုံးပါ၊ git/notes ထဲ မထည့်ရ။ Cloud volume က **ပိုက်ဆံ ကုန်တယ်** — lab ပြီးရင် PVC အပါအဝင် အကုန် ဖျက်ပါ။

---

## Lesson 1 — ConfigMaps: Config Outside the Image

**Config ကို image ထဲ မထည့်ရ** — Week 30 မှာ သင်ခဲ့တဲ့အတိုင်း image တစ်ခုတည်းကို environment တိုင်းမှာ သုံးပြီး config ပဲ ပြောင်းရတယ်။ Database address၊ feature flag၊ log level စတာတွေကို image ထဲ ရေးထားရင် environment ပြောင်းတိုင်း image ပြန် build ရမယ်။ Kubernetes မှာ ဒီအတွက် **ConfigMap** ရှိတယ် — config တန်ဖိုးတွေကို cluster ထဲမှာ သီးခြား သိမ်းပြီး pod ကို ပေးတာပဲ။

**ConfigMap သုံးနည်း နှစ်မျိုး** — (1) **Environment variable** အဖြစ်: pod spec မှာ `envFrom` ဒါမှမဟုတ် `env.valueFrom.configMapKeyRef` နဲ့ ချိတ်တယ်။ (2) **File** အဖြစ် mount လုပ်တာ: config file (nginx.conf လိုမျိုး) ကို volume အဖြစ် pod ထဲ တပ်ပေးတယ်။ ရိုးရှင်းတဲ့ တန်ဖိုးတွေအတွက် env var၊ file ပုံစံ config အတွက် mount က သင့်တော်တယ်။

**ConfigMap ပြောင်းရင် pod ကို restart လုပ်ရတတ်တယ်** — env var အဖြစ် ပေးထားရင် pod အသစ် မတက်မချင်း တန်ဖိုး အဟောင်းပဲ ရနေမယ်။ File mount ဆိုရင် file က အလိုအလျောက် update ဖြစ်တတ်ပေမယ့် app က ပြန်ဖတ်မှ အကျိုးသက်ရောက်တယ်။ ဒါကြောင့် config ပြောင်းပြီးရင် `kubectl rollout restart deployment/myapp` နဲ့ pod တွေကို ပြန်စတာ ပုံမှန် လုပ်ငန်းစဉ်ပဲ။ **Config ပြောင်းတာက deploy တစ်ခုပဲ** လို့ သဘောထားပါ။

**ConfigMap က လျှို့ဝှက်ချက် မဟုတ်ဘူး** — ConfigMap ထဲက တန်ဖိုးတွေကို cluster ကို ကြည့်ခွင့်ရှိတဲ့သူ အကုန် မြင်လို့ရတယ်။ Password၊ API key တွေကို ConfigMap ထဲ **လုံးဝ မထည့်ရ** — Secret ကို သုံးရတယ် (Module 2)။ ခွဲခြားနည်း — လူမြင်ရင် ပြဿနာ မရှိတဲ့ဟာက ConfigMap၊ မြင်ရင် ပြဿနာ ရှိတဲ့ဟာက Secret။

**Config ကို git ထဲ ထားပါ** — ConfigMap YAML ကို app YAML နဲ့အတူ git repo ထဲ သိမ်းထားရင် ဘယ် config က ဘယ်အချိန် ပြောင်းခဲ့လဲ မှတ်တမ်း ကျန်တယ်။ Environment အလိုက် ConfigMap ခွဲထားပါ (myapp-config-staging၊ myapp-config-prod) ဒါမှမဟုတ် namespace ခွဲပြီး နာမည် အတူတူ ထားပါ။ လက်နဲ့ cluster ထဲမှာ တိုက်ရိုက် ပြင်တာက မှတ်တမ်း မကျန်လို့ မလုပ်ပါနဲ့။

Real life case — Real life case — app က database address ကို image ထဲ ရေးထားတယ်။ Database server ပြောင်းတော့ image ပြန် build၊ test ပြန်လုပ်၊ deploy ပြန်လုပ်ရတယ် — နာရီချီ ကြာတယ်။ ConfigMap သုံးထားရင် တန်ဖိုး ပြောင်းပြီး rollout restart လုပ်ရုံနဲ့ မိနစ်ပိုင်းအတွင်း ပြီးတယ်။ **Config ကို အပြင်ထုတ်ထားတာက ပြောင်းလဲမှုကို မြန်စေတယ်။**

### Commands and Tasks

```bash
apiVersion: v1
kind: ConfigMap
metadata:
  name: myapp-config
data:
  APP_ENV: "staging"
  LOG_LEVEL: "info"
  FEATURE_X: "false"
```
ConfigMap YAML — လျှို့ဝှက်စရာ မလိုတဲ့ config တန်ဖိုးတွေ။ `configmap.yaml` အဖြစ် သိမ်းပါ။ Common failure: တန်ဖိုးတွေကို quote မထည့်ရင် (ဥပမာ false က boolean ဖြစ်သွားရင်) error ဖြစ်တတ်တယ် — string အဖြစ် quote ထည့်ပါ။

- `kind: ConfigMap` — resource အမျိုးအစား
- `data:` — config key=value တွေ

```bash
kubectl apply -f configmap.yaml && kubectl get configmap myapp-config -o yaml
```
ConfigMap ကို တင်ပြီး အကြောင်းအရာ ပြန်ကြည့်တယ်။ Expected: data ထဲက တန်ဖိုးတွေ ပေါ်လာတယ်။ Common failure: တန်ဖိုးတွေ မြင်ရတာ သတိထားပါ — ဒါကြောင့် password ကို ဒီထဲ မထည့်ရတာ။

- `apply -f` — ConfigMap တင်
- `get configmap -o yaml` — အကြောင်းအရာ ပြ

```bash
envFrom:
  - configMapRef:
      name: myapp-config
```
Deployment ရဲ့ container spec ထဲ ထည့်ရတဲ့ အပိုင်း — ConfigMap က တန်ဖိုးအကုန်ကို env var အဖြစ် ပေးတယ်။ Common failure: ဒါကို container အောက်မှာ မဟုတ်ဘဲ မှားတဲ့နေရာမှာ ထည့်ရင် apply fail တယ် — indentation ကို သတိထားပါ။

- `envFrom` — env var အဖြစ် ယူ
- `configMapRef.name` — ဘယ် ConfigMap လဲ

```bash
kubectl rollout restart deployment/myapp
```
Config ပြောင်းပြီးရင် pod တွေကို ပြန်စတယ် — တန်ဖိုး အသစ် ရအောင်။ Expected: pod တွေ တစ်လုံးချင်း အစားထိုးသွားတယ်။ Common failure: ဒါ မလုပ်ရင် pod အဟောင်းတွေက config အဟောင်းနဲ့ ဆက် run နေမယ်။

- `rollout restart` — pod တွေ ပြန်စ

---

## Lesson 2 — Secrets: Handling Sensitive Values

**Secret ဆိုတာ** password၊ API key၊ token လို လျှို့ဝှက်တန်ဖိုးတွေအတွက် K8s resource ပဲ။ ConfigMap နဲ့ သုံးပုံ တူတယ် (env var ဒါမှမဟုတ် file mount) ဒါပေမယ့် တန်ဖိုးတွေကို **base64** နဲ့ သိမ်းထားတယ်။ အရေးကြီးတဲ့ သတိ — **base64 က encryption မဟုတ်ဘူး**၊ ဘယ်သူမဆို decode လုပ်ပြီး ပြန်ဖတ်လို့ရတယ်။ Secret က ConfigMap ထက် လုံခြုံတာက access control (RBAC) နဲ့ ကန့်သတ်လို့ရလို့နဲ့ etcd မှာ encryption ဖွင့်ထားလို့ရလို့ပဲ — အလိုအလျောက် လုံခြုံတာ မဟုတ်ဘူး။

**Secret ဆောက်နည်း** — YAML မှာ `stringData` သုံးရင် plain text ရေးလို့ရပြီး K8s က base64 ပြောင်းပေးတယ်။ ဒါပေမယ့် **Secret YAML ကို git ထဲ plain text နဲ့ မထည့်ရ** — repo မြင်တဲ့သူ အကုန် password မြင်သွားမယ် (Week 30 သင်ခန်းစာ အတိုင်းပဲ)။ နည်းလမ်းတွေ — (1) `kubectl create secret` နဲ့ တိုက်ရိုက် ဆောက် (git ထဲ မပါဘူး)၊ (2) Sealed Secrets / External Secrets လို tool တွေ (အဆင့်မြင့်)၊ (3) Cloud secret manager ကနေ ဆွဲတာ။ Lab အတွက် kubectl create က လုံလောက်တယ်။

**Secret ကို pod ကို ပေးနည်း** — env var အဖြစ် (`envFrom.secretRef`) ဒါမှမဟုတ် file mount အဖြစ်။ File mount က ပိုလုံခြုံတတ်တယ် — env var က process စာရင်းမှာ ပေါ်နိုင်ပြီး log ထဲ မတော်တဆ ပါသွားနိုင်တယ်။ ဘယ်နည်းသုံးသုံး **secret တန်ဖိုးကို log ထဲ မထုတ်ရ၊ echo မလုပ်ရ** ဆိုတဲ့ စည်းကမ်းက အတူတူပဲ။

**Secret လဲလှယ်ခြင်း (rotation)** — password ပေါက်သွားရင် ဒါမှမဟုတ် ပုံမှန် အချိန်ရောက်ရင် secret အသစ် ထုတ်ပြီး pod တွေကို restart လုပ်ရတယ်။ Secret ကို ပြောင်းရုံနဲ့ pod အဟောင်းတွေက တန်ဖိုး အဟောင်းကို ဆက်သုံးနေမယ် — rollout restart လိုတယ်။ ပေါက်သွားတဲ့ secret ကို **revoke လုပ်ပြီး အသစ် ထုတ်တာက** တစ်ခုတည်းသော အဖြေပဲ — ဖျက်ရုံနဲ့ မလုံလောက်ဘူး (Week 30)။

**အနည်းဆုံး အခွင့်အရေး (least privilege)** — app တစ်ခုကို သူ လိုတဲ့ secret ပဲ ပေးပါ၊ အကုန်လုံး မပေးပါနဲ့။ Namespace ခွဲထားရင် secret က namespace အတွင်းမှာပဲ ရှိတယ် — staging app က production secret ကို မမြင်ရဘူး။ ဒါက namespace ခွဲရတဲ့ အကြောင်းတွေထဲက တစ်ခုပဲ (Week 36)။

Real life case — Real life case — developer က Secret YAML ကို git repo ထဲ တင်မိတယ်။ Base64 ဖြစ်နေလို့ လုံခြုံတယ် ထင်တယ်၊ ဒါပေမယ့် bot က decode လုပ်ပြီး database password ကို မိနစ်ပိုင်းအတွင်း ရသွားတယ်။ **Base64 က ဖုံးကွယ်တာ မဟုတ်ဘူး၊ ပုံစံ ပြောင်းတာပဲ။** Secret ကို git ထဲ plain/base64 ဘယ်ပုံစံနဲ့မှ မထည့်ရ။

### Commands and Tasks

```bash
kubectl create secret generic myapp-secret --from-literal=DB_PASSWORD='example-password'
```
Secret ကို တိုက်ရိုက် ဆောက်တယ် (example-password က ဥပမာ — တကယ့် password ကို command history ထဲ မကျန်အောင် သတိထားပါ၊ lab မှာပဲ ဒီနည်း သုံးပါ)။ Expected: `secret/myapp-secret created`။ Common failure: secret ရှိနေပြီးသားဆိုရင် error — အရင် ဖျက်ပါ ဒါမှမဟုတ် နာမည် ပြောင်းပါ။ တကယ့် password ကို chat/notes ထဲ မရေးရ။

- `create secret generic` — Secret ဆောက်
- `--from-literal=KEY=value` — တန်ဖိုး တိုက်ရိုက် ပေး

```bash
kubectl get secret myapp-secret
```
Secret အချက်အလက် ပြတယ် — တန်ဖိုးကို မပြဘူး၊ အရွယ်အစားပဲ ပြတယ်။ Expected: NAME, TYPE, DATA, AGE ပေါ်တယ်။ Common failure: `-o yaml` နဲ့ ကြည့်ရင် base64 တန်ဖိုး ပေါ်လာမယ် — အဲဒါကို မျှဝေတာ/ screenshot ရိုက်တာ မလုပ်ပါနဲ့။

- `get secret` — Secret စာရင်း/အချက်အလက်

```bash
envFrom:
  - secretRef:
      name: myapp-secret
```
Deployment container spec ထဲ ထည့်ရတဲ့ အပိုင်း — Secret က တန်ဖိုးတွေကို env var အဖြစ် ပေးတယ်။ Common failure: secret နာမည် မှားရင် pod က CreateContainerConfigError ဖြစ်နေမယ် — describe pod နဲ့ စစ်ပါ။

- `secretRef.name` — ဘယ် Secret လဲ

```bash
kubectl delete secret myapp-secret
```
Secret ကို ဖျက်တယ် — lab ပြီးရင် ဒါမှမဟုတ် rotation လုပ်ရင် သုံးတယ်။ Expected: `secret "myapp-secret" deleted`။ Common failure: pod တွေက ဆက်သုံးနေရင် restart လုပ်တဲ့အခါ fail မယ် — အသစ် အရင် ဆောက်ပြီးမှ အဟောင်း ဖျက်ပါ။

- `delete secret` — Secret ဖျက်

---

## Lesson 3 — Persistent Volumes: Data That Survives Pods

**Pod သေရင် data ပျောက်တယ်** — pod ရဲ့ file system က ယာယီပဲ။ Database pod က data ကို ကိုယ့်ထဲမှာ သိမ်းထားရင် pod restart ဖြစ်တာနဲ့ data အကုန် ပျောက်သွားမယ်။ ဒီပြဿနာကို ဖြေရှင်းတာက **Persistent Volume (PV)** ပဲ — pod အပြင်မှာ ရှိတဲ့ storage ကို pod ထဲ mount လုပ်ပေးတယ်၊ pod သေသွားလည်း data က ကျန်နေတယ်၊ pod အသစ်က အဲဒီ volume ကိုပဲ ပြန် mount လုပ်တယ်။

**PV နဲ့ PVC ကွာခြားချက်** — **PV (PersistentVolume)** က တကယ့် storage ပစ္စည်း (disk အပိုင်း)။ **PVC (PersistentVolumeClaim)** က app ရဲ့ တောင်းဆိုမှု — "ငါ့ကို 1Gi storage ပေး" လို့ တောင်းတာ။ K8s က PVC နဲ့ ကိုက်တဲ့ PV ကို ရှာပြီး ချိတ်ပေးတယ် (bind လုပ်တယ်)။ App က PV ကို တိုက်ရိုက် မသိဘူး၊ PVC ကိုပဲ သိတယ် — ဒါကြောင့် storage အမျိုးအစား ပြောင်းလည်း app YAML က မပြောင်းဘူး။

**StorageClass** ဆိုတာ storage အမျိုးအစား သတ်မှတ်ချက်ပဲ — မြန်တဲ့ SSD လား၊ နှေးတဲ့ HDD လား၊ cloud disk လား။ PVC မှာ storageClassName ရေးထားရင် K8s က အဲဒီ အမျိုးအစား PV ကို အလိုအလျောက် ဆောက်ပေးတယ် (**dynamic provisioning**)။ k3s မှာ local-path storage class က ပါလာတယ် — node ရဲ့ disk ပေါ်မှာ folder ဆောက်ပေးတယ်။ Cloud မှာတော့ cloud disk ကို ဆောက်ပေးပြီး **ပိုက်ဆံ ကုန်တယ်** — volume အရွယ်အစားနဲ့ အမျိုးအစားအလိုက် လစဉ် ကုန်ကျစရိတ် ရှိတယ်၊ lab ပြီးရင် ဖျက်ဖို့ မမေ့ပါနဲ့။

**Access mode တွေ** — **ReadWriteOnce (RWO)**: node တစ်လုံးတည်းက ဖတ်/ရေး လို့ရတယ် (database အများစု ဒါပဲ)။ **ReadWriteMany (RWX)**: node အများကြီးက တစ်ပြိုင်တည်း ဖတ်/ရေး လို့ရတယ် (shared file အတွက်၊ storage အထူး လိုတယ်)။ Replica ၃ လုံးရှိတဲ့ app က RWO volume တစ်ခုတည်းကို မျှသုံးလို့ မရဘူး — ဒါက အဖြစ်များတဲ့ ဒီဇိုင်း အမှားပဲ။ Database ကို K8s မှာ run တာ ခက်တဲ့ အကြောင်းက ဒါပဲ — အသေးစား app အတွက် database ကို cluster အပြင်မှာ ထားတာ များသောအားဖြင့် ပိုရိုးရှင်းတယ်။

**Volume က backup မဟုတ်ဘူး** — PV ရှိတိုင်း data လုံခြုံတာ မဟုတ်ဘူး။ Disk ပျက်ရင်၊ PVC ကို မတော်တဆ ဖျက်မိရင် data ပျောက်နိုင်တယ်။ **Backup က သီးခြား လုပ်ရတယ်** — database dump ကို တခြားနေရာမှာ ပုံမှန် သိမ်းတာ။ Reclaim policy ကိုလည်း သိထားပါ — PVC ဖျက်ရင် PV/data ကို ဖျက်မလား (Delete) ဆက်ထားမလား (Retain) ဆိုတာ သတ်မှတ်ထားတယ်။

Real life case — Real life case — app က upload လုပ်တဲ့ ပုံတွေကို pod ထဲမှာ သိမ်းထားတယ်။ Deploy အသစ် တင်လို့ pod အစားထိုးခံရတဲ့အခါ ပုံတွေ အကုန် ပျောက်သွားတယ်။ ဖြေရှင်းနည်း နှစ်ခု — PVC volume mount လုပ်တာ ဒါမှမဟုတ် object storage (S3 လိုမျိုး) သုံးတာ။ **Pod ထဲက file က ယာယီပဲ ဆိုတာ အမြဲ မှတ်ထားပါ။**

### Commands and Tasks

```bash
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: myapp-data
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
```
PVC YAML — 1Gi storage တောင်းတယ်။ `pvc.yaml` အဖြစ် သိမ်းပါ။ Lab မှာ 1Gi က လုံလောက်တယ် — ကြီးကြီး မတောင်းပါနဲ့ (disk ကုန်မယ်၊ cloud မှာဆိုရင် ပိုက်ဆံ ကုန်မယ်)။ Common failure: storage class မရှိရင် PVC က Pending ဖြစ်နေမယ်။

- `kind: PersistentVolumeClaim` — storage တောင်းဆိုမှု
- `storage: 1Gi` — 1 gigabyte တောင်း

```bash
kubectl apply -f pvc.yaml && kubectl get pvc
```
PVC ကို တင်ပြီး အခြေအနေ ကြည့်တယ်။ Expected: STATUS က Bound (PV နဲ့ ချိတ်မိပြီ)။ Common failure: Pending မှာ ကြာနေရင် storage class စစ်ပါ — `kubectl get storageclass` နဲ့ ကြည့်ပြီး PVC မှာ storageClassName ထည့်ပါ။

- `apply -f pvc.yaml` — PVC တင်
- `get pvc` — PVC အခြေအနေ

```bash
volumes:
  - name: data
    persistentVolumeClaim:
      claimName: myapp-data
# inside the container spec:
volumeMounts:
  - name: data
    mountPath: /data
```
Deployment spec ထဲ ထည့်ရတဲ့ အပိုင်း — PVC ကို volume အဖြစ် ကြေညာပြီး container ရဲ့ /data folder မှာ mount လုပ်တယ်။ App က /data ထဲ ရေးတဲ့ file တွေက pod သေလည်း ကျန်နေမယ်။ Common failure: mountPath က app ရေးတဲ့နေရာနဲ့ မကိုက်ရင် data က pod ထဲမှာပဲ ရှိနေပြီး ပျောက်သွားမယ်။

- `persistentVolumeClaim.claimName` — ဘယ် PVC လဲ
- `mountPath: /data` — container ထဲက နေရာ

```bash
kubectl get storageclass
```
ရနိုင်တဲ့ storage class တွေ ပြတယ်။ Expected: k3s မှာဆိုရင် local-path ပေါ်တယ်။ Common failure: ဘာမှ မပေါ်ရင် dynamic provisioning မရှိဘူး — PV ကို လက်နဲ့ ဆောက်ရမယ် ဒါမှမဟုတ် kind/k3s ရဲ့ default ကို စစ်ပါ။

- `get storageclass` — storage အမျိုးအစား စာရင်း

---

## Lesson 4 — Resource Requests and Limits

**Request နဲ့ limit ကွာခြားချက်** — **Request** က "ဒီ container ကို အနည်းဆုံး ဒီလောက် CPU/RAM အာမခံပေး" ဆိုတာ — scheduler က node ရွေးတဲ့အခါ request ကို ကြည့်တယ်။ **Limit** က "ဒီထက် ပိုမသုံးရ" ဆိုတဲ့ အပေါ်ကန့်သတ်ချက်။ ဥပမာ request 256Mi၊ limit 512Mi ဆိုရင် ပုံမှန်အားဖြင့် 256Mi လောက် ရပြီး အများဆုံး 512Mi ထိ သုံးလို့ရတယ်။ နှစ်ခုလုံး သတ်မှတ်ထားတာ အလေ့အကျင့်ကောင်းပဲ။

**Limit မထားရင် ဘာဖြစ်လဲ** — container တစ်ခုက RAM အကုန် စားသွားပြီး node ပေါ်က တခြား pod တွေ အကုန် နှေးသွားတာ ဒါမှမဟုတ် သေသွားတာ ဖြစ်နိုင်တယ်။ Week 5 က OOM killer က ဒီနေရာမှာ ပြန်လာတယ် — RAM ကုန်ရင် kernel က process တွေ သတ်ပစ်တယ်။ **Limit က အိမ်နီးချင်းကောင်းဖြစ်ဖို့ စည်းကမ်းပဲ** — ကိုယ့် app က တခြားသူတွေကို မထိခိုက်အောင် ကာကွယ်တယ်။

**OOMKilled ဆိုတာ** — container က သူ့ memory limit ကို ကျော်သုံးလို့ K8s/kernel က သတ်ပစ်လိုက်တာ။ Pod STATUS မှာ OOMKilled လို့ ပြပြီး restart ဖြစ်တယ်။ အကြောင်းရင်းတွေ — limit က အရမ်းနည်းနေတာ၊ app မှာ memory leak ရှိတာ၊ traffic တက်လာလို့ RAM ပိုလိုတာ။ ဖြေရှင်းနည်း — အရင် `kubectl top pod` နဲ့ တကယ် သုံးနေတာ ကြည့်၊ ပြီးမှ limit ကို သင့်တော်သလောက် တိုး ဒါမှမဟုတ် leak ကို ပြင်။ **မျက်စိမှိတ်ပြီး limit တိုးတာက ပြဿနာကို ဖုံးကွယ်တာပဲ** ဖြစ်နိုင်တယ်။

**CPU limit ရဲ့ ထူးခြားချက်** — memory limit ကျော်ရင် container သေတယ် (OOMKilled)၊ ဒါပေမယ့် CPU limit ကျော်ရင် မသေဘူး — **throttle** လုပ်ခံရတယ် (နှေးသွားတယ်)။ ဒါကြောင့် CPU limit ကို အရမ်း နည်းနည်းထားရင် app က ထူးဆန်းစွာ နှေးနေတတ်တယ်၊ error လည်း မပြဘူး။ CPU request ကို မှန်မှန် ထားပြီး limit ကို သတိထားပြီး ထားပါ — တချို့ အဖွဲ့တွေက CPU limit မထားဘဲ request ပဲ ထားကြတယ်။

**တန်ဖိုး ဘယ်လို ရွေးမလဲ** — အရင် app ကို limit မပါဘဲ lab မှာ run ပြီး `kubectl top pod` နဲ့ ပုံမှန် သုံးစွဲမှုကို တိုင်းပါ။ Request ကို ပုံမှန် သုံးစွဲမှုလောက်၊ limit ကို ၂ ဆ လောက် ထားပြီး စပါ။ ပြီးရင် graph ကြည့်ပြီး ညှိပါ။ **ခန့်မှန်းပြီး ထားတာထက် တိုင်းပြီး ထားတာက ကောင်းတယ်** (Week 32 metrics သင်ခန်းစာ)။ Lab VPS က RAM နည်းလို့ request ကြီးကြီး တောင်းရင် pod က Pending ဖြစ်နေမယ် — node capacity ကို သတိရပါ။

Real life case — Real life case — pod တွေ OOMKilled ဖြစ်ပြီး restart ဖြစ်နေတယ်။ စစ်ကြည့်တော့ memory limit က 128Mi ပဲ ထားထားပြီး app က ပုံမှန်အားဖြင့် 300Mi သုံးနေတယ်။ Limit ကို 512Mi တိုးလိုက်မှ တည်ငြိမ်သွားတယ်။ နောက်တစ်မျိုး — app မှာ memory leak ရှိပြီး RAM က တဖြည်းဖြည်း တက်လာတာ — ဒါဆိုရင် limit တိုးတာက အချိန် ဆွဲတာပဲ ဖြစ်ပြီး code ကို ပြင်ရတယ်။ **Graph က ဘယ်ဟာလဲ ပြောပြတယ် — ရုတ်တရက် တက်တာလား၊ တဖြည်းဖြည်း တက်တာလား ကြည့်ပါ။**

### Commands and Tasks

```bash
resources:
  requests:
    cpu: "100m"
    memory: "128Mi"
  limits:
    cpu: "500m"
    memory: "512Mi"
```
Container spec ထဲ ထည့်ရတဲ့ အပိုင်း — request နဲ့ limit သတ်မှတ်တာ။ 100m CPU ဆိုတာ core တစ်ခုရဲ့ 10% ပဲ။ Common failure: limit က request ထက် နည်းနေရင် apply fail တယ်။ Lab မှာ တန်ဖိုး သေးသေးနဲ့ စပါ။

- `requests` — အနည်းဆုံး အာမခံချက်
- `limits` — အပေါ်ကန့်သတ်ချက်
- `100m` — CPU core 10%

```bash
kubectl top pods
```
Pod တွေရဲ့ လက်ရှိ CPU/RAM သုံးစွဲမှု ပြတယ်။ Expected: pod တစ်ခုချင်း CPU/memory ပေါ်တယ်။ Common failure: metrics-server မရှိရင် error ပြတယ် — k3s မှာ ပါလာတတ်တယ်၊ kind မှာတော့ သီးခြား တင်ရတတ်တယ်။ မရရင် `kubectl describe node` မှာ allocated resources ကြည့်ပါ။

- `top pods` — pod resource သုံးစွဲမှု

```bash
kubectl describe pod <pod-name> | grep -A3 -i "last state"
```
Pod ရဲ့ နောက်ဆုံး အခြေအနေ ကြည့်တယ် — OOMKilled ဖြစ်ခဲ့လား စစ်တာ။ Expected: Reason: OOMKilled ဆိုရင် memory limit ကျော်ခဲ့တာ။ Common failure: ဘာမှ မထွက်ရင် restart မဖြစ်ဖူးတာ — `kubectl get pods` မှာ RESTARTS column ကြည့်ပါ။

- `describe pod` — pod အသေးစိတ်
- `Last State` — နောက်ဆုံး သေတဲ့ အကြောင်း

```bash
kubectl describe node | grep -A10 "Allocated resources"
```
Node မှာ request တွေ ဘယ်လောက် နေရာ ယူထားလဲ ကြည့်တယ်။ Expected: CPU/memory request ရာခိုင်နှုန်း ပေါ်တယ်။ Common failure: 100% နီးနေရင် pod အသစ် တက်လို့ မရတော့ဘူး (Pending) — request တွေ လျှော့ပါ ဒါမှမဟုတ် node တိုးပါ (ပိုက်ဆံ ကုန်တယ် ဆိုတာ သတိရပါ)။

- `describe node` — node အသေးစိတ်
- `Allocated resources` — နေရာ ယူထားမှု

---

## Lesson 5 — Guided Lab: Config, Volume and Limits Together

ဒီ lab မှာ **ConfigMap + Secret + PVC + resource limits** ကို app တစ်ခုတည်းမှာ တွဲသုံးမယ်။ လိုအပ်တာ — Week 33–34 က lab cluster နဲ့ Deployment/Service YAML တွေ။ **ကုန်ကျစရိတ် သတိ** — cloud မှာ volume ဆောက်ရင် ပိုက်ဆံ ကုန်တယ်၊ lab ပြီးရင် PVC အပါအဝင် အကုန် ဖျက်ပါ။ Secret တန်ဖိုးက ဥပမာ တန်ဖိုးပဲ သုံးပါ — တကယ့် password မသုံးရ။

**Step 1 — ConfigMap နဲ့ Secret ဆောက်။** Module 1 က configmap.yaml ကို apply လုပ်ပါ။ Secret ကို `kubectl create secret` နဲ့ ဆောက်ပါ (ဥပမာ တန်ဖိုး)။ `kubectl get configmap` နဲ့ `kubectl get secret` နဲ့ အတည်ပြုပါ။

**Step 2 — PVC ဆောက်။** Module 3 က pvc.yaml (1Gi) ကို apply လုပ်ပြီး Bound ဖြစ်တာ စောင့်ပါ။ Pending ဖြစ်နေရင် storage class စစ်ပါ။

**Step 3 — Deployment ကို ပြင်။** Deployment YAML မှာ envFrom (ConfigMap + Secret)၊ volume mount (/data)၊ resource request/limit ထည့်ပြီး apply လုပ်ပါ။ Pod တက်လာရင် `kubectl exec` နဲ့ env var တွေ ရှိလား စစ်ပါ (**secret တန်ဖိုးကို screen မှာ မပြပါနဲ့** — ရှိတယ်ဆိုတာ အတည်ပြုရုံပဲ၊ ဥပမာ `printenv | cut -d= -f1` နဲ့ နာမည်တွေပဲ ကြည့်ပါ)။ /data ထဲ file တစ်ခု ရေးပါ။

**Step 4 — Pod ဖျက်ပြီး data ကျန်လား စစ်။** Pod ကို ဖျက်ပြီး အသစ် တက်လာရင် /data ထဲက file ကျန်နေတာ အတည်ပြုပါ — **ဒါက persistent volume အလုပ်လုပ်တာ သက်သေပဲ။** ConfigMap တန်ဖိုး ပြောင်းပြီး rollout restart လုပ်ကြည့်ပါ။ နောက်ဆုံးမှာ resource အကုန် ဖျက်ပြီး (PVC အပါအဝင်) YAML တွေနဲ့ lab ရလဒ်ကို linux-notes repo ထဲ commit လုပ်ပါ — **secret တန်ဖိုး မပါတာ သေချာစစ်ပါ။**

Real life case — Real life case — ဒီ lab က production app တစ်ခုရဲ့ အခြေခံ ပုံစံ အပြည့်အစုံပဲ — config က ConfigMap၊ password က Secret၊ data က PVC၊ resource က limit နဲ့။ ဒီလေးခု မှန်မှန်ကန်ကန် တွဲသုံးတတ်ရင် K8s app အများစုကို တင်လို့ရပြီ။ Week 36 မှာ Ingress နဲ့ domain ကနေ ဝင်လို့ရအောင် လုပ်ပြီး capstone app ကို တင်မယ်။

### Commands and Tasks

```bash
kubectl apply -f configmap.yaml -f pvc.yaml && kubectl get pvc
```
ConfigMap နဲ့ PVC ကို တင်ပြီး PVC Bound ဖြစ်လား စစ်တယ်။ Expected: STATUS Bound။ Common failure: Pending ဆိုရင် `kubectl get storageclass` စစ်ပြီး PVC မှာ storageClassName ထည့်ပါ။

- `apply -f ... -f ...` — file နှစ်ခု တင်
- `get pvc` — PVC အခြေအနေ

```bash
kubectl exec -it <pod-name> -- sh -c 'printenv | cut -d= -f1 | sort'
```
Pod ထဲက env var နာမည်တွေပဲ ကြည့်တယ် — တန်ဖိုးတွေ မပြဘူး (secret လုံခြုံဖို့)။ Expected: APP_ENV၊ LOG_LEVEL၊ DB_PASSWORD နာမည်တွေ ပေါ်တယ်။ Common failure: နာမည်တွေ မပေါ်ရင် envFrom ချိတ်တာ မှားနေတာ — Deployment YAML စစ်ပြီး rollout restart လုပ်ပါ။

- `printenv | cut -d= -f1` — env var နာမည်ပဲ ထုတ်
- `sort` — အက္ခရာစဉ် စီ

```bash
kubectl exec -it <pod-name> -- sh -c 'echo hello > /data/test.txt && cat /data/test.txt'
```
Volume mount လုပ်ထားတဲ့ /data ထဲ file ရေးပြီး ပြန်ဖတ်တယ်။ Expected: `hello` ပြန်ထွက်တယ်။ Common failure: permission denied ဆိုရင် volume permission ပြဿနာ — lab မှာတော့ image က root အဖြစ် run ရင် ရတတ်တယ်။ Pod ဖျက်ပြီး အသစ်မှာ ဒီ file ကျန်နေလား ထပ်စစ်ပါ။

- `echo hello > /data/test.txt` — volume ထဲ file ရေး
- `cat /data/test.txt` — ပြန်ဖတ်

```bash
kubectl delete -f deployment.yaml -f service.yaml -f pvc.yaml -f configmap.yaml && kubectl delete secret myapp-secret
```
Lab resource အကုန် ဖျက်တယ် — PVC အပါအဝင် (cloud မှာ volume က ပိုက်ဆံ ကုန်လို့)။ Expected: resource တွေ deleted ပေါ်တယ်။ Common failure: PVC က Terminating မှာ ကြာနေရင် pod က ဆက်သုံးနေတာ — pod အရင် ပျောက်တာ စောင့်ပါ။

- `delete -f ...` — YAML resource တွေ ဖျက်
- `delete secret` — Secret ဖျက်

---

## Exam Cases

> Case: pod တွေ OOMKilled ဖြစ်နေတယ်။ ဘာကြောင့်လဲ၊ ဘယ်လို ပြင်မလဲ။

Memory limit နဲ့ တကယ် သုံးစွဲမှု နှိုင်းပါ။ kubectl top/describe နဲ့ စစ်တာ၊ graph မှာ ရုတ်တရက် တက်တာလား တဖြည်းဖြည်း တက်တာလား (leak) ကြည့်တာ၊ limit တိုးသင့်လား code ပြင်သင့်လား စဉ်းစားပါ။

> Case: developer က database password ကို ConfigMap ထဲ ထည့်ထားတယ်။ ဘာပြဿနာ ရှိပြီး ဘယ်လို ပြင်ရမလဲ?

ConfigMap ကို မြင်ခွင့်ရှိသူ အကုန် မြင်ရတာ စဉ်းစားပါ။ Secret ကို ပြောင်းတာ၊ password ကို rotate လုပ်သင့်လား (မြင်ပြီးသား ဖြစ်နိုင်လို့) စဉ်းစားပါ။

> Case: app က upload ပုံတွေကို pod ထဲမှာ သိမ်းထားပြီး deploy တိုင်း ပုံတွေ ပျောက်နေတယ်။ ဖြေရှင်းနည်းတွေ ဘာရှိလဲ?

PVC volume mount နဲ့ object storage နှိုင်းပါ။ Replica များရင် RWO ပြဿနာ၊ backup လိုအပ်ချက် စဉ်းစားပါ။

---

## Cheat Sheet
```bash
kubectl apply -f configmap.yaml   # ConfigMap တင်
kubectl get configmap myapp-config -o yaml   # ConfigMap အကြောင်းအရာ ကြည့်
kubectl create secret generic myapp-secret --from-literal=DB_PASSWORD='example-password'   # Secret ဆောက် (ဥပမာ တန်ဖိုး)
kubectl get secret myapp-secret   # Secret အချက်အလက် (တန်ဖိုး မပြ)
kubectl apply -f pvc.yaml && kubectl get pvc   # PVC တင် + Bound စစ်
kubectl get storageclass   # Storage class စာရင်း
kubectl top pods   # Pod CPU/RAM သုံးစွဲမှု
kubectl rollout restart deployment/myapp   # Config ပြောင်းပြီးရင် pod ပြန်စ
kubectl describe pod <name> | grep -A3 -i "last state"   # OOMKilled စစ်
kubectl describe node | grep -A10 "Allocated resources"   # Node နေရာ ယူထားမှု
kubectl delete secret myapp-secret   # Secret ဖျက်
kubectl delete -f pvc.yaml   # PVC ဖျက် (cloud မှာ ပိုက်ဆံ ရပ်)
```

