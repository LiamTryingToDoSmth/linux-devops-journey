# Week 37 Notes — Kubernetes Networking
6–12 Sep 2027 · Kubernetes Advanced

## Goal
ဒီအပတ်မှာ pod တွေ အချင်းချင်း ဘယ်လို စကားပြောလဲ ဆိုတာ အထဲကနေ ကြည့်မယ် — pod တိုင်း IP ရတဲ့ flat network နဲ့ CNI plugin၊ Service နောက်ကွယ်က kube-proxy နဲ့ endpoints၊ CoreDNS နဲ့ နာမည်ရှာတာ၊ NetworkPolicy နဲ့ ဘယ်သူ ဘယ်သူ့ကို ခေါ်လို့ရလဲ ကန့်သတ်တာ။ အပတ်ကုန်ရင် ✅ K8s networking ရှင်းပြတတ်၊ ✅ DNS discovery သိ၊ ✅ NetworkPolicy ရေးပြီး စမ်းသပ်တတ် ရမယ်။ Lab က database ကို app ကပဲ ခေါ်လို့ရအောင် policy နဲ့ ကာကွယ်ပြတာပဲ။

> ⚠️ Cost + safety rule — ဒီအပတ် lab က အခမဲ့ပဲ: ကိုယ့် computer မှာ kind + Calico cluster (Docker လိုတယ်) ဒါမှမဟုတ် k3s lab cluster။ Production cluster/server မှာ NetworkPolicy စမ်းမချပါနဲ့ — default deny မှားချမိရင် app တစ်ခုလုံး ကျသွားမယ်။ k3s default CNI (Flannel) က policy ကို အကောင်အထည် မဖော်ဘူးဆိုတာ မှတ်ထားပါ။

---

## Lesson 1 — Pod Network and CNI: Every Pod Gets an IP
### Theory
**Kubernetes networking ရဲ့ အခြေခံ စည်းမျဉ်း သုံးခု** — (၁) pod တိုင်းမှာ ကိုယ်ပိုင် IP တစ်ခု ရှိတယ်၊ (၂) pod တိုင်းက တခြား pod တိုင်းကို NAT မပါဘဲ တိုက်ရိုက် ခေါ်လို့ရတယ် (ဘယ် node ပေါ်မှာ ရှိရှိ)၊ (၃) pod က ကိုယ့်ကိုယ်ကို မြင်တဲ့ IP နဲ့ သူများ မြင်တဲ့ IP က အတူတူပဲ။ ဒါကို **flat network** လို့ ခေါ်တယ်။ Docker မှာ container တွေက port mapping နဲ့ ရှုပ်ခဲ့တာ မှတ်မိလား — Kubernetes မှာ pod တစ်ခုက VM တစ်လုံးလို ကိုယ်ပိုင် IP နဲ့ နေတယ်၊ app က port 80 မှာ နားထောင်ရင် တခြား pod က `<pod-ip>:80` နဲ့ တိုက်ရိုက် ခေါ်လို့ရတယ်။

**ဒီ flat network ကို ဆောက်ပေးတာ CNI plugin ပဲ။** CNI (Container Network Interface) ဆိုတာ Kubernetes က network plugin တွေနဲ့ စကားပြောတဲ့ စံနှုန်း။ Pod အသစ် ဆောက်တိုင်း kubelet က CNI plugin ကို ခေါ်ပြီး "ဒီ pod အတွက် IP တစ်ခု ပေး၊ network ချိတ်ပေး" လို့ ခိုင်းတယ်။ Plugin အမျိုးမျိုးရှိတယ် — **Flannel** (ရိုးရှင်းတယ်၊ k3s default), **Calico** (NetworkPolicy ကောင်းကောင်း ထောက်ပံ့တယ်), **Cilium** (eBPF နည်းပညာ၊ အဆင့်မြင့်)။ Node တစ်ခုချင်းစီကို pod IP အကွက်တစ်ကွက် (pod CIDR, ဥပမာ 10.42.1.0/24) ခွဲပေးထားပြီး အဲဒီ node ပေါ်က pod တွေက အဲဒီအကွက်ထဲက IP ရတယ်။

**Node မတူတဲ့ pod တွေ ဘယ်လို စကားပြောလဲ — overlay network။** Node A ပေါ်က pod က Node B ပေါ်က pod ကို packet ပို့ရင် CNI plugin က packet ကို နောက် packet တစ်ခုထဲ ထည့်ထုပ်ပြီး (encapsulation, ဥပမာ VXLAN) node အချင်းချင်း ပို့တယ်၊ ဟိုဘက်ရောက်မှ အထုပ်ဖြေပြီး pod ဆီ ပေးတယ်။ စာအိတ်ထဲ စာအိတ်ထည့်ပို့သလိုပဲ။ တချို့ plugin (Calico BGP mode) က ထုပ်မပိုးဘဲ routing table နဲ့ တိုက်ရိုက် လမ်းညွှန်းတယ် — ပိုမြန်ပေမယ့် network စီစဉ်မှု ပိုလိုတယ်။ Beginner အနေနဲ့ အသေးစိတ် မလိုဘူး၊ **"CNI plugin က pod IP ပေးပြီး node အချင်းချင်း packet ရောက်အောင် လုပ်ပေးတယ်"** ဆိုတာ သိရင် လုံလောက်တယ်။

**Pod IP က ယာယီပဲ — ဒါကြောင့် Service လိုတာ။** Pod သေပြီး အသစ်ပြန်တက်ရင် IP အသစ် ရတယ်။ ဒါကြောင့် app တွေက pod IP ကို တိုက်ရိုက် မမှတ်ထားရဘူး — Week 34 က **Service** က တည်ငြိမ်တဲ့ IP နဲ့ နာမည် ပေးထားပြီး နောက်ကွယ်မှာ ကျန်းမာတဲ့ pod တွေဆီ လမ်းခွဲပေးတယ်။ Pod IP တိုက်ရိုက် ခေါ်တာ debug လုပ်တဲ့အခါပဲ သုံးပါ။ Pod IP ကို `kubectl get pods -o wide` နဲ့ ကြည့်လို့ရတယ် — IP က 10.42.x.x လို အတွင်း IP ဖြစ်နေတာ မြင်ရမယ် (k3s default pod network က 10.42.0.0/16)။

**အရေးကြီး သတိပေးချက် — Flannel က NetworkPolicy ကို အကောင်အထည် မဖော်ဘူး။** k3s ရဲ့ default CNI ဖြစ်တဲ့ Flannel က pod တွေ ဆက်သွယ်လို့ရအောင်ပဲ လုပ်ပေးတယ်၊ Module 4 မှာ သင်မယ့် NetworkPolicy (ဘယ်သူ ဘယ်သူ့ကို ခေါ်လို့ရလဲ ကန့်သတ်တာ) ကို **လျစ်လျူရှုထားတယ်** — policy apply လုပ်ရင် error မပြပေမယ့် ဘာမှ ပိတ်မှာ မဟုတ်ဘူး။ Policy တကယ် အလုပ်လုပ်ချင်ရင် Calico/Cilium လို plugin လိုတယ်။ ဒီအပတ် lab အတွက် ရွေးချယ်စရာ နှစ်ခု notes Lab Files မှာ ရေးထားတယ် — (က) ကိုယ့် computer မှာ **kind** နဲ့ Calico ပါတဲ့ cluster အသစ် ဆောက်တာ (အခမဲ့၊ အကြံပြုတယ်)၊ (ခ) k3s lab မှာ policy ရေးပြီး apply လုပ်ကြည့်ပြီး မပိတ်တာကို ကိုယ်တိုင် သက်သေပြတာ (ဒါလည်း သင်ခန်းစာကောင်းပဲ)။

Real life case — team တစ်ခုက security audit အတွက် NetworkPolicy တွေ ရေးပြီး "database ကို app ကပဲ ခေါ်လို့ရတယ်" လို့ report တင်တယ်။ နောက်မှ စစ်ကြည့်တော့ cluster ရဲ့ CNI က Flannel ဖြစ်နေလို့ policy တွေက စာရွက်ပေါ်မှာပဲ ရှိပြီး တကယ် ဘာမှ မပိတ်ထားဘူး — frontend pod က database ကို တိုက်ရိုက် ခေါ်လို့ ရနေတုန်းပဲ။ သင်ခန်းစာ — **policy ရေးပြီးတိုင်း တကယ် ပိတ်မပိတ် စမ်းသပ်ပါ**၊ CNI က policy ထောက်ပံ့လား အရင် စစ်ပါ။ ဒီအပတ် exam case က ဒီအဖြစ်နဲ့ တိုက်ရိုက် ဆိုင်တယ်။
### Commands to Try
```bash
kubectl get pods -o wide
```
Pod တွေရဲ့ IP နဲ့ ဘယ် node ပေါ်မှာ ရှိလဲ ပြတယ်။ Expected output: IP column မှာ 10.42.x.x လို pod IP တွေ၊ NODE column မှာ node နာမည်။ Common failure: pod မရှိရင် အရင် Week 36 capstone app ကို တင်ထားပါ။
```bash
kubectl get nodes -o wide
```
Node တွေရဲ့ IP ကို ပြတယ် — pod IP (10.42.x.x) နဲ့ node IP (ဥပမာ 203.0.113.10) မတူတာ သတိထားကြည့်ပါ။ Expected output: INTERNAL-IP နဲ့ EXTERNAL-IP column တွေ။ Common failure: EXTERNAL-IP က <none> ဖြစ်နေတာ lab မှာ ပုံမှန်ပဲ။
```bash
kubectl get pods -n kube-system
```
CNI plugin pod တွေ run နေလား စစ်တယ်။ Expected output: k3s ဆိုရင် coredns, traefik, local-path-provisioner တို့ မြင်ရမယ် (Flannel က k3s ထဲမှာ built-in ပါလို့ သီးသန့် pod မပေါ်ဘူး)။ Calico သုံးတဲ့ cluster ဆိုရင် calico-node pod တွေ node တိုင်းမှာ ပေါ်မယ်။ Common failure: CNI pod က CrashLoopBackOff ဆိုရင် pod အသစ်တွေ network မရဘဲ ContainerCreating မှာ ပိတ်နေမယ်။
```bash
kubectl exec -it <pod-name> -- ip addr
```
Pod အတွင်းက network interface ကို ကြည့်တယ် (<pod-name> နေရာမှာ တကယ့် pod နာမည်)။ Expected output: eth0 interface မှာ pod IP (10.42.x.x) ပေါ်နေရမယ် — get pods -o wide က IP နဲ့ တူရမယ်။ Common failure: image မှာ `ip` command မပါရင် error ပြမယ် — `cat /etc/hosts` ဒါမှမဟုတ် busybox pod နဲ့ စမ်းပါ (Module 3 မှာ သုံးမယ်)။
---

## Lesson 2 — Services and kube-proxy: The Stable Front Door
### Theory
**Service IP က တကယ့် machine တစ်လုံးရဲ့ IP မဟုတ်ဘူး။** Week 34 မှာ Service ဆောက်ခဲ့တယ်၊ အခု အထဲက အလုပ်လုပ်ပုံကို ကြည့်မယ်။ ClusterIP (ဥပမာ 10.43.0.50) ဆိုတာ **virtual IP** — ဘယ် network card မှာမှ တကယ် မရှိဘူး။ Pod တစ်ခုက အဲဒီ IP ကို packet ပို့လိုက်ရင် node ပေါ်က **kube-proxy** က ကြိုစီစဉ်ထားတဲ့ စည်းမျဉ်းတွေက packet ကို ကျန်းမာတဲ့ backend pod တစ်ခုရဲ့ IP ဆီ လမ်းလွှဲပေးတယ် (DNAT)။ ဒါကြောင့် Service ကို ping လုပ်လို့ မရတတ်ဘူး — ping (ICMP) ကို လမ်းလွှဲပေးမယ့် စည်းမျဉ်း မရှိလို့၊ ဒါပေမယ့် TCP port ကိုတော့ ခေါ်လို့ရတယ်။

**kube-proxy က ဘယ်လို လမ်းလွှဲလဲ။** Node တိုင်းမှာ kube-proxy run နေပြီး Service နဲ့ endpoints ပြောင်းလဲမှုတွေကို စောင့်ကြည့်ကာ Linux kernel ရဲ့ **iptables** (ဒါမှမဟုတ် IPVS) စည်းမျဉ်းတွေ ရေးပေးတယ်။ Packet ရောက်လာရင် kernel ကိုယ်တိုင်က စည်းမျဉ်းအတိုင်း လမ်းလွှဲပေးတယ် — kube-proxy က packet လမ်းမှာ မပါဘူး၊ စည်းမျဉ်းရေးပေးသူပဲ။ Backend pod ရွေးတာက random နီးပါး ခွဲပေးတယ် (တစ်ခါခေါ် တစ်လုံး)။ Cilium လို plugin တွေက ဒီအလုပ်ကို eBPF နဲ့ အစားထိုးလုပ်တယ် — ပိုမြန်တယ်၊ ဒါပေမယ့် အခြေခံသဘောက အတူတူပဲ။

**Endpoints ဆိုတာ Service နောက်ကွယ်က တကယ့် pod စာရင်း။** Service ရဲ့ selector (ဥပမာ `app: capstone`) နဲ့ ကိုက်ပြီး **Ready** ဖြစ်တဲ့ pod တွေရဲ့ IP:port ကို endpoints အဖြစ် စုထားတယ်။ `kubectl get endpoints <service>` နဲ့ ကြည့်လို့ရတယ်။ **Endpoints ဗလာ ဖြစ်နေရင် Service က ဘယ်ကိုမှ ပို့စရာ မရှိဘူး** — connection refused/timeout ရမယ်။ အကြောင်းရင်း သုံးခု — selector label မှားနေတာ (အများဆုံး)၊ pod တွေ Ready မဖြစ်သေးတာ၊ Service port/targetPort မှားနေတာ။ Service ပြဿနာ စစ်ရင် endpoints ကို အရင် ကြည့်ပါ။

**Port သုံးမျိုးကို မရောပါနဲ့။** Service YAML မှာ — `port` = Service က နားထောင်တဲ့ port (ခေါ်သူက သုံးတာ)၊ `targetPort` = container က တကယ် နားထောင်တဲ့ port (pod ဆီ ပို့တာ)၊ `nodePort` = NodePort type ဆိုရင် node ပေါ်မှာ ဖွင့်တဲ့ port (30000-32767)။ ဥပမာ app က container ထဲမှာ 8080 နားထောင်တယ်၊ Service port က 80 ထားရင် ခေါ်သူက `http://capstone/` (80) နဲ့ ခေါ်ပြီး packet က pod ရဲ့ 8080 ဆီ ရောက်သွားတယ်။ targetPort မှားရင် endpoints ရှိပေမယ့် connection refused ရမယ် — container က အဲဒီ port မှာ နားမထောင်လို့။

**Headless Service** ဆိုတာ ClusterIP မရှိတဲ့ Service (`clusterIP: None`) — DNS က Service IP အစား pod IP တွေကို တိုက်ရိုက် ပြန်ပေးတယ်။ Database cluster လို pod တစ်ခုချင်းစီကို သီးသန့် ခေါ်ချင်တဲ့အခါ သုံးတယ် (StatefulSet နဲ့ တွဲသုံးတတ်တယ်)။ Beginner အဆင့်မှာ နာမည်နဲ့ သဘောတရား သိထားရင် လုံလောက်တယ်၊ နေ့တိုင်းသုံးတာက ပုံမှန် ClusterIP Service ပဲ။

Real life case — deployment အသစ် တင်ပြီးနောက် app က database ချိတ်မရတော့ဘူး။ စစ်ကြည့်တော့ database Service ရဲ့ endpoints က ဗလာ ဖြစ်နေတယ်။ အကြောင်းက deployment YAML မှာ label ကို `app: db` ကနေ `app: database` လို့ ပြောင်းလိုက်ပေမယ့် Service selector က `app: db` အဟောင်းပဲ ဖြစ်နေတာ — selector နဲ့ ကိုက်တဲ့ pod မရှိတော့ဘူး။ Label တစ်လုံး မှားတာနဲ့ Service တစ်ခုလုံး အလုပ်မလုပ်တော့ဘူး။ ဒါကြောင့် Service ပြဿနာဆိုရင် **endpoints → selector → pod label** ဒီအစဉ်နဲ့ စစ်ပါ။
### Commands to Try
```bash
kubectl get svc
```
Service တွေရဲ့ ClusterIP နဲ့ port ကို ပြတယ်။ Expected output: capstone Service က 10.43.x.x IP နဲ့ 80/TCP port။ Common failure: Service မပေါ်ရင် namespace မှားနေတာ ဖြစ်နိုင်တယ် — `-A` ထည့်ပြီး အကုန် ကြည့်ပါ။
```bash
kubectl get endpoints capstone
```
Service နောက်ကွယ်က တကယ့် pod IP:port စာရင်းကို ပြတယ်။ Expected output: ENDPOINTS column မှာ pod IP တွေ (ဥပမာ 10.42.0.15:8080)။ Common failure: `<none>` ပြနေရင် selector မကိုက်တာ ဒါမှမဟုတ် pod Ready မဖြစ်တာ — Service ပြဿနာရဲ့ ပထမဆုံး စစ်ရမယ့်နေရာ။
```bash
kubectl describe svc capstone
```
Service အသေးစိတ် — selector, port, targetPort, endpoints အကုန် တစ်နေရာတည်း မြင်ရတယ်။ Expected output: Selector ကြောင်း၊ Port/TargetPort ကြောင်းတွေ၊ Endpoints ကြောင်း။ Common failure: TargetPort က container တကယ် နားထောင်တဲ့ port နဲ့ မတူရင် connection refused ရမယ်။
```bash
kubectl get pods --show-labels
```
Pod တွေရဲ့ label တွေကို ပြတယ် — Service selector နဲ့ ကိုက်လား နှိုင်းစစ်ဖို့။ Expected output: LABELS column မှာ app=capstone လို label တွေ။ Common failure: label စာလုံးပေါင်း မှားနေတာ (capstone vs capstnoe) က endpoints ဗလာ ဖြစ်စေတဲ့ အများဆုံး အကြောင်းပဲ။
---

## Lesson 3 — Cluster DNS and Service Discovery
### Theory
**App တွေက IP နဲ့ မဟုတ်ဘဲ နာမည်နဲ့ ချိတ်တယ်။** Capstone app က database ကို ချိတ်ချင်ရင် config မှာ `db` ဆိုတဲ့ နာမည်ပဲ ရေးထားတယ် — IP မရေးထားဘူး။ ဒီနာမည်ကို IP ပြောင်းပေးတာ **CoreDNS** ဆိုတဲ့ cluster DNS server ပဲ (kube-system namespace မှာ pod အဖြစ် run နေတယ်)။ Pod တိုင်းရဲ့ `/etc/resolv.conf` မှာ CoreDNS ရဲ့ IP ကို nameserver အဖြစ် ရေးထားပေးတယ် — pod က နာမည်တစ်ခု ရှာတိုင်း CoreDNS ကို မေးတယ်။

**Service နာမည် အပြည့်အစုံ (FQDN)** က `<service>.<namespace>.svc.cluster.local` ပုံစံ — ဥပမာ `db.production.svc.cluster.local`။ ဒါပေမယ့် နေ့တိုင်းသုံးမှာ အတိုပဲ ရေးလို့ရတယ် — တူညီတဲ့ namespace အတွင်းမှာဆိုရင် `db` လို့ ရေးရုံနဲ့ ရတယ်၊ namespace မတူရင် `db.production` လို့ ရေးရတယ်။ ဒါက `/etc/resolv.conf` ထဲက **search domain** တွေကြောင့် — `db` လို့ ရှာရင် system က `db.<namespace>.svc.cluster.local`၊ `db.svc.cluster.local` စသဖြင့် အလိုအလျောက် ဖြည့်ပြီး စမ်းပေးတယ်။ **သတိ** — namespace မတူတဲ့ Service ကို နာမည်အတိုနဲ့ ခေါ်မိရင် မတွေ့ဘူး၊ ဒါက beginner တွေ ခဏခဏ ကြုံရတယ်။

**DNS debug လုပ်ပုံ** — busybox pod တစ်ခုကို ယာယီ တင်ပြီး အထဲကနေ `nslookup db` နဲ့ `wget` စမ်းတာက ပုံမှန် နည်းလမ်းပဲ။ `kubectl run debug --image=busybox:1.36 --rm -it -- sh` ဆိုရင် shell ဝင်သွားမယ်၊ ထွက်လိုက်ရင် pod က အလိုအလျောက် ပျောက်သွားတယ် (--rm)။ အထဲမှာ `nslookup capstone` ရိုက်ရင် Service ClusterIP ပြန်လာရမယ်၊ `wget -qO- http://capstone/` ရိုက်ရင် app response ပြန်လာရမယ်။ **ဒီ debug pod နည်းက production cluster မှာတော့ သတိထားပါ** — debug pod က network အတွင်းမှာ နေရာရသွားတာ ဖြစ်လို့ အဖွဲ့အများစုက production မှာ ဒါကို ကန့်သတ်ထားတယ်။ Lab မှာတော့ လွတ်လွတ်လပ်လပ် သုံးပါ။

**DNS ပြဿနာ ခွဲခြားပုံ** — error message ကို သေချာ ဖတ်ပါ။ `nslookup: can't resolve 'db'` ဆိုရင် DNS ပြဿနာ — Service နာမည်/namespace မှားတာ၊ Service မရှိတာ၊ CoreDNS pod ကျတာ။ နာမည်တော့ တွေ့ပြီး `Connection refused` ဆိုရင် DNS ကောင်းတယ်၊ backend pod/port ပြဿနာ (endpoints စစ်ပါ)။ `Connection timed out` ဆိုရင် packet က လမ်းမှာ ပိတ်နေတာ — NetworkPolicy ပိတ်ထားတာ ဖြစ်နိုင်တယ် (Module 4)။ **Error အမျိုးအစားက ဘယ်အလွှာမှာ ပြဿနာရှိလဲ ပြောပြတယ်** — ဒါကို ဖတ်တတ်ရင် debug မြန်တယ်။

**External name နဲ့ ပြင်ပ DNS** — Pod က `example.com` လို ပြင်ပ domain ရှာရင် CoreDNS က အပြင် DNS server တွေဆီ ဆက်မေးပေးတယ် (forwarding)။ ဒါကြောင့် pod တွေက internet domain တွေလည်း ရှာလို့ရတယ်။ CoreDNS config က ConfigMap တစ်ခုမှာ နေတယ် (`kubectl get configmap coredns -n kube-system`) — beginner အနေနဲ့ ကြည့်ရုံပဲ ကြည့်ပါ၊ လက်နဲ့ မပြင်ပါနဲ့၊ မှားသွားရင် cluster တစ်ခုလုံး နာမည်ရှာမရတော့ဘူး။

Real life case — app ကို namespace အသစ် (production) ကို ရွှေ့လိုက်ပြီးနောက် database ချိတ်မရတော့ဘူး။ Config မှာ `db` လို့ ရေးထားတာ — အရင်က app နဲ့ db က namespace တစ်ခုတည်းမှာ ရှိလို့ အလုပ်လုပ်ခဲ့တယ်၊ အခု db က `data` namespace မှာ ကျန်ခဲ့ပြီး app က production မှာ ဖြစ်နေလို့ `db` ဆိုတာ `db.production.svc.cluster.local` ကို ရှာနေပြီး မတွေ့ဘူး။ `db.data` လို့ ပြောင်းရေးလိုက်တာနဲ့ ပြီးသွားတယ်။ Namespace ရွှေ့တိုင်း Service နာမည် အတိုသုံးထားတာတွေ ပြန်စစ်ပါ။
### Commands to Try
```bash
kubectl run debug --image=busybox:1.36 --rm -it -- sh
```
ယာယီ debug pod တစ်ခု တင်ပြီး shell ဝင်တယ် (lab မှာပဲ လုပ်ပါ)။ Expected output: `/ #` prompt ပေါ်လာမယ်။ `exit` ရိုက်ရင် pod က အလိုအလျောက် ပျောက်သွားတယ် (--rm ကြောင့်)။ Common failure: image ဆွဲမရရင် internet စစ်ပါ။ Pod က Pending မှာရပ်နေရင် quota/resource စစ်ပါ။
```bash
nslookup capstone
```
Debug pod အထဲကနေ Service နာမည်ကို IP ပြောင်းကြည့်တယ်။ Expected output: Name: capstone... Address: 10.43.x.x (Service ClusterIP)။ Common failure: `can't resolve` ဆိုရင် Service နာမည်/namespace မှားတာ — namespace မတူရင် `nslookup capstone.capstone` လို namespace ပါ ထည့်ပါ။
```bash
wget -qO- http://capstone/
```
Debug pod အထဲကနေ Service ကို HTTP ခေါ်ကြည့်တယ်။ Expected output: app ရဲ့ HTML/response စာသား။ Common failure: Connection refused ဆိုရင် endpoints/port စစ်ပါ၊ timeout ဆိုရင် NetworkPolicy ပိတ်ထားတာ ဖြစ်နိုင်တယ်။
```bash
kubectl get pods -n kube-system -l k8s-app=kube-dns
```
CoreDNS pod တွေ run နေလား စစ်တယ်။ Expected output: coredns pod တွေ Running ဖြစ်နေရမယ်။ Common failure: CoreDNS ကျနေရင် cluster တစ်ခုလုံး နာမည်ရှာမရတော့ဘူး — app အကုန် database ချိတ်မရ ဖြစ်သွားမယ်။
---

## Lesson 4 — Network Policies: Who May Talk to Whom
### Theory
**Default အနေနဲ့ pod အကုန်လုံး အချင်းချင်း ခေါ်လို့ရတယ်။** ဒါက အဆင်ပြေပေမယ့် အန္တရာယ်ရှိတယ် — frontend pod တစ်ခုကို hacker က ထိန်းချုပ်မိရင် အဲဒီကနေ database ကို တိုက်ရိုက် ခေါ်လို့ရနေတယ်။ **NetworkPolicy** က firewall စည်းမျဉ်းလိုပဲ — "ဘယ် pod က ဘယ် pod ကို ဘယ် port နဲ့ ခေါ်လို့ရလဲ" သတ်မှတ်ပေးတယ်။ ရည်မှန်းချက်က **least privilege** — လိုအပ်တဲ့ ဆက်သွယ်မှုပဲ ဖွင့်ထား၊ ကျန်တာ အကုန် ပိတ်။ Database ကို app ကပဲ ခေါ်လို့ရအောင်၊ frontend က database ကို တိုက်ရိုက် မခေါ်နိုင်အောင် လုပ်တာ ပုံမှန် ဥပမာပဲ။

**Policy ရဲ့ အလုပ်လုပ်ပုံ — ရွေးချယ်ခံရတဲ့ pod ပဲ ကန့်သတ်ခံရတယ်။** NetworkPolicy တစ်ခုမှာ `podSelector` နဲ့ ဘယ် pod တွေကို ကာကွယ်မလဲ ရွေးတယ်။ **အရေးကြီးတဲ့ စည်းမျဉ်း** — pod တစ်ခုကို policy တစ်ခုခုက ရွေးထားလိုက်တာနဲ့ အဲဒီ pod ဆီ ဝင်လာတဲ့ traffic က policy မှာ ခွင့်ပြုထားတာပဲ ရတော့တယ်၊ ကျန်တာ အကုန် ပိတ်သွားတယ် (ingress အတွက်)။ ဘယ် policy ကမှ မရွေးထားတဲ့ pod ကတော့ အကုန် လက်ခံတယ်။ Policy တွေ **ပေါင်းစည်းတယ် (additive)** — policy နှစ်ခုရှိရင် ခွင့်ပြုချက်က နှစ်ခုလုံးရဲ့ ပေါင်းလဒ်၊ "ပိတ်တဲ့" policy သီးသန့် မရှိဘူး။

**Default deny က စတင်ရမယ့်နေရာ။** Namespace တစ်ခုလုံးအတွက် `podSelector: {}` (pod အကုန် ရွေး) နဲ့ ingress/egress ဘာမှ ခွင့်မပြုတဲ့ policy ချလိုက်ရင် အဲဒီ namespace က pod အကုန် အဝင်အထွက် ပိတ်သွားတယ်။ ပြီးမှ လိုအပ်တဲ့ လမ်းကြောင်းတွေကို တစ်ခုချင်း ပြန်ဖွင့်တယ် — app → db port 5432၊ Ingress controller → frontend port 80၊ pod အကုန် → CoreDNS port 53 (UDP+TCP)။ **DNS egress ကို မေ့တာ အများဆုံး အမှားပဲ** — DNS ပိတ်မိရင် app က နာမည်ရှာမရတော့ဘဲ အကုန် ပျက်သွားသလို ထင်ရတယ်။

**Policy YAML အပိုင်းတွေ** (အပြည့် notes Lab Files မှာ) — `podSelector.matchLabels` က ကာကွယ်မယ့် pod ကို ရွေးတယ်၊ `policyTypes: [Ingress]` က အဝင်ကို ကန့်သတ်မယ် ပြောတာ၊ `ingress.from` မှာ ဘယ်သူ ခေါ်လို့ရလဲ (`podSelector` = တူညီတဲ့ namespace က pod၊ `namespaceSelector` = တခြား namespace က pod)၊ `ports` မှာ ဘယ် port ခွင့်ပြုလဲ။ ဥပမာ db ကို ကာကွယ်တဲ့ policy — podSelector `app: db`၊ from podSelector `app: api`၊ port 5432။ ဆိုလိုတာက api label ပါတဲ့ pod ကပဲ db ရဲ့ 5432 ကို ခေါ်လို့ရတယ်၊ frontend က ခေါ်ရင် timeout ရမယ်။

**မမေ့ပါနဲ့ — CNI က policy ကို ထောက်ပံ့မှ အလုပ်လုပ်တယ်။** Module 1 မှာ ပြောခဲ့သလို Flannel (k3s default) က policy ကို လျစ်လျူရှုတယ်။ Calico/Cilium ပါတဲ့ cluster မှာပဲ တကယ် ပိတ်တယ်။ ဒါကြောင့် policy ချပြီးတိုင်း **စမ်းသပ်မှု မဖြစ်မနေ လုပ်ပါ** — ခွင့်ပြုထားတဲ့ လမ်းကြောင်း အလုပ်လုပ်လား၊ ပိတ်ထားတဲ့ လမ်းကြောင်း တကယ် ပိတ်လား နှစ်ခုလုံး စမ်းပါ။ စမ်းမကြည့်ဘဲ "လုံခြုံပြီ" လို့ မပြောပါနဲ့။

Real life case — security စစ်ဆေးမှုမှာ frontend pod ကနေ database ကို တိုက်ရိုက် ခေါ်လို့ရနေတာ တွေ့တယ်။ Frontend က internet နဲ့ အနီးဆုံးအလွှာ၊ အဲဒီကနေ DB ကို တိုက်ရိုက် ရနေတာက hacker အတွက် လမ်းတိုပဲ။ မှန်တဲ့ ပုံစံက frontend → api → db ဆိုတဲ့ အဆင့်ဆင့် လမ်းကြောင်းပဲ ဖွင့်ထားပြီး frontend → db ကို ပိတ်ထားတာ။ NetworkPolicy နဲ့ ဒါကို အကောင်အထည် ဖော်ပြီး debug pod နှစ်ခုနဲ့ (api label ပါတာနဲ့ မပါတာ) စမ်းသပ် သက်သေပြခဲ့တယ်။ ဒီအပတ် exam case က ဒီအဖြစ်ပဲ။
### Commands to Try
```bash
kubectl apply -f default-deny.yaml -n capstone
```
Namespace တစ်ခုလုံးကို default deny ချတယ် (YAML notes Lab Files မှာ)။ Expected output: `networkpolicy.networking.k8s.io/default-deny created`။ Common failure: Calico/Cilium မရှိတဲ့ cluster မှာ apply ရပေမယ့် ဘာမှ မပိတ်ဘူး — စမ်းသပ်ပြီး အတည်ပြုပါ။ သတိ — ဒါ ချလိုက်ရင် DNS အပါအဝင် အကုန် ပိတ်သွားမယ်၊ နောက်အဆင့် allow policy တွေ ဆက်ချဖို့ ပြင်ထားပါ။
```bash
kubectl apply -f allow-api-to-db.yaml -n capstone
```
api pod က db ရဲ့ port 5432 ကို ခေါ်ခွင့် ပေးတယ်။ Expected output: `networkpolicy.../allow-api-to-db created`။ Common failure: label စာလုံးပေါင်း မှားရင် policy က ဘယ် pod ကိုမှ မရွေးမိဘဲ အလုပ်မလုပ်ဘူး — `kubectl get pods --show-labels` နဲ့ တိုက်စစ်ပါ။
```bash
kubectl get networkpolicy -n capstone
```
Policy စာရင်း ပြတယ်။ Expected output: default-deny နဲ့ allow-api-to-db နှစ်ခု ပေါ်ရမယ်။ Common failure: policy ပေါ်နေပေမယ့် CNI က မထောက်ပံ့ရင် တကယ် မပိတ်ဘူး — စာရင်းရှိတာနဲ့ လုံခြုံတာ မတူဘူး။
```bash
kubectl describe networkpolicy allow-api-to-db -n capstone
```
Policy အသေးစိတ် — ဘယ် pod ကို ရွေးထားလဲ၊ ဘယ်သူ့ကို ခွင့်ပြုထားလဲ ပြတယ်။ Expected output: PodSelector, Allowing ingress traffic မှာ from နဲ့ port ပေါ်မယ်။ Common failure: selector က pod label နဲ့ မကိုက်ရင် ဒီမှာ မြင်ရမယ် — label တွေ ပြန်တိုက်ပါ။
---

## Lesson 5 — Guided Lab: Protect the Database with a Network Policy
### Theory
**Lab ရည်မှန်းချက်** — frontend → api → db ဆိုတဲ့ သုံးလွှာ app မှာ db ကို api ကပဲ ခေါ်လို့ရအောင် NetworkPolicy နဲ့ ကာကွယ်ပြီး စမ်းသပ် သက်သေပြမယ်။ YAML file အကုန်လုံး notes Lab Files မှာ ရှိတယ်။ **ပထမဆုံး ဆုံးဖြတ်ရမှာက ဘယ် cluster မှာ လုပ်မလဲ** — policy တကယ် အလုပ်လုပ်ဖို့ Calico/Cilium လိုတယ်။ အကြံပြုတာက ကိုယ့် computer မှာ **kind** နဲ့ cluster အသစ် ဆောက်တာ (အခမဲ့) — prerequisite အဆင့်ဆင့် အောက်မှာ ရေးထားတယ်။ Computer က အားနည်းရင် k3s lab မှာပဲ လုပ်ပြီး policy မပိတ်တာကို သက်သေပြတဲ့ version ကို လုပ်ပါ — အဲဒါလည်း သင်ခန်းစာ အပြည့်ရတယ်။

**kind prerequisite အဆင့်ဆင့် (ကိုယ့် computer မှာ)** — (၁) Docker တင်ထားရမယ် (Week 29 မှာ တင်ခဲ့ပြီးသား ဖြစ်သင့်တယ်၊ `docker version` နဲ့ စစ်ပါ)၊ (၂) kind တင်ပါ — Linux ဆိုရင် `curl -Lo ./kind https://kind.sigs.k8s.io/dl/v0.24.0/kind-linux-amd64 && chmod +x ./kind && sudo mv ./kind /usr/local/bin/kind` (version က ဥပမာ၊ kind official site မှာ နောက်ဆုံး စစ်ပါ)၊ Windows ဆိုရင် kind site က `.exe` download လုပ်ပြီး PATH ထဲ ထည့်ပါ၊ (၃) `kind create cluster --name netlab --config kind-calico.yaml` (config file notes မှာ ရှိတယ် — default CNI ပိတ်ထားတယ်)၊ (၄) Calico တင်ပါ — `kubectl apply -f https://raw.githubusercontent.com/projectcalico/calico/v3.28.2/manifests/calico.yaml` (version ဥပမာ)၊ (၅) `kubectl get pods -n kube-system -w` နဲ့ calico-node တွေ Running ဖြစ်အောင် စောင့်ပါ။ အကုန် အခမဲ့ပဲ၊ ပြီးရင် `kind delete cluster --name netlab` နဲ့ ရှင်းလို့ရတယ်။

**Lab အဆင့်တွေ အကျဉ်းချုပ်** — (၁) `netlab` namespace ဆောက်၊ frontend/api/db Deployment + Service တွေ apply လုပ် (db အဖြစ် redis image သုံးထားတယ်၊ port 6379)၊ (၂) policy မချခင် frontend label ပါတဲ့ debug pod ကနေ db ကို ခေါ်ကြည့် — **ရနေရမယ်** (ဒါက ပြဿနာပဲ)၊ (၃) default deny + allow-api-to-db + allow-dns policy တွေ ချ၊ (၄) api label ပါတဲ့ debug pod ကနေ ခေါ်ကြည့် — ရရမယ်၊ (၅) frontend label ပါတဲ့ debug pod ကနေ ခေါ်ကြည့် — **timeout ဖြစ်ရမယ်** (ပိတ်ထားပြီ)၊ (၆) ရလဒ် သုံးခုလုံးကို မှတ်တမ်းတင်ပြီး commit လုပ်ပါ။ Debug pod ကို label နဲ့ တင်ဖို့ `kubectl run` မှာ `--labels="app=api"` ထည့်ရတယ်။

**Timeout က ပိတ်ထားတဲ့ လက္ခဏာ** ဆိုတာ နားလည်ပါ။ NetworkPolicy က packet ကို တိတ်တိတ်လေး ပစ်ချတယ် (drop) — "ငြင်းတယ်" လို့ ပြန်မပြောဘူး။ ဒါကြောင့် ပိတ်ခံရတဲ့ connection က **timeout** ဖြစ်တယ်၊ connection refused မဟုတ်ဘူး။ Debug လုပ်တဲ့အခါ ဒီကွာခြားချက်က အရေးကြီးတယ် — refused ဆိုရင် ဟိုဘက်မှာ နားထောင်သူ မရှိတာ၊ timeout ဆိုရင် လမ်းမှာ ပိတ်ခံရတာ (policy/firewall)။ စမ်းသပ်တဲ့အခါ `timeout 5` ထည့်သုံးရင် အကြာကြီး စောင့်စရာ မလိုဘူး။

**Lab ပြီးရင် ရှင်းလင်းပါ။** kind cluster ဆိုရင် `kind delete cluster --name netlab`။ k3s lab မှာ လုပ်ခဲ့ရင် policy တွေကို `kubectl delete networkpolicy --all -n netlab` နဲ့ ဖြုတ်ပြီး namespace ကိုပါ ဖျက်ပါ — default deny ကျန်ခဲ့ရင် နောက်အပတ် lab တွေမှာ ဘာမှ အလုပ်မလုပ်ဘဲ လည်နေမယ်။ **စည်းကမ်း — lab မှာ ချခဲ့တဲ့ policy ကို lab ပြီးရင် ပြန်ဖြုတ်၊ မဟုတ်ရင် မှတ်တမ်းမှာ ရှင်းရှင်း ရေးထား။**

Real life case — အဖွဲ့တစ်ခုက production မှာ default deny ချလိုက်တာ app တစ်ခုလုံး ကျသွားတယ်။ အကြောင်းက DNS egress ခွင့်ပြုဖို့ မေ့တာရယ်၊ Ingress controller ကနေ frontend ဆီ ဝင်ခွင့် ခွင့်ပြုဖို့ မေ့တာရယ်။ မှန်တဲ့ နည်းက staging မှာ အရင် ချပြီး traffic လမ်းကြောင်း အကုန်လုံးကို စမ်းသပ်ပြီးမှ production ကို ရွှေ့တာ။ Policy ပြောင်းတာက firewall ပြောင်းတာနဲ့ အတူတူပဲ — **staging အရင်၊ စမ်းသပ်မှု အပြည့်၊ ပြီးမှ production**။
### Commands to Try
```bash
kind create cluster --name netlab --config kind-calico.yaml
```
ကိုယ့် computer မှာ Calico သုံးမယ့် kind cluster ဆောက်တယ် (Docker run နေရမယ်၊ config file notes Lab Files မှာ — default CNI ပိတ်ထားတယ်)။ Expected output: `Creating cluster "netlab" ...` ပြီးရင် node တွေ NotReady ဖြစ်နေဦးမယ် (Calico မတင်ရသေးလို့ ပုံမှန်ပဲ)။ Common failure: Docker မ� run ရင် error ပြမယ် — Docker Desktop/service ကို အရင် စပါ။
```bash
kubectl run test-api --image=busybox:1.36 --labels="app=api" --rm -it -n netlab -- sh
```
api label ပါတဲ့ debug pod တင်ပြီး shell ဝင်တယ်။ အထဲမှာ `timeout 5 wget -qO- http://db:6379/` လို စမ်းပါ (redis က HTTP မဟုတ်လို့ response က error ဖြစ်နိုင်ပေမယ့် connection ရမရ ကြည့်တာပဲ) — ဒါမှမဟုတ် `nc -zv db 6379` သုံးပါ။ Expected: api label ဆိုရင် connection ရရမယ်။ Common failure: label မှားထည့်ရင် policy က မခွင့်ပြုဘူး။
```bash
kubectl run test-front --image=busybox:1.36 --labels="app=frontend" --rm -it -n netlab -- sh
```
frontend label ပါတဲ့ debug pod — policy ချပြီးနောက် ဒီကနေ db ကို ခေါ်ရင် timeout ဖြစ်ရမယ်။ Expected output: `nc -zv db 6379` က timeout ဖြစ်သွားမယ် (ပိတ်ထားပြီ ဆိုတဲ့ သက်သေ)။ Common failure: connection ရနေသေးရင် CNI က policy မထောက်ပံ့တာ (Flannel) ဒါမှမဟုတ် label/policy selector မှားနေတာ။
```bash
kind delete cluster --name netlab
```
Lab ပြီးရင် kind cluster ကို ဖျက်ပြီး ရှင်းတယ်။ Expected output: `Deleted nodes: ["netlab-control-plane"]`။ Common failure: cluster နာမည် မှားရင် error ပြမယ် — `kind get clusters` နဲ့ စာရင်း အရင် ကြည့်ပါ။
---

## Lab Files and Step-by-Step

### File 1 — kind-calico.yaml (kind config, default CNI off)
```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
networking: {disableDefaultCNI: true, podSubnet: 192.168.0.0/16}
```
Cluster ဆောက်ပြီးရင် Calico တင်ပါ — `kubectl apply -f https://raw.githubusercontent.com/projectcalico/calico/v3.28.2/manifests/calico.yaml` (version က ဥပမာ — Calico official docs မှာ နောက်ဆုံး စစ်ပါ)။ Node က Calico တက်မှ Ready ဖြစ်မယ်။

### File 2 — three-tier.yaml (frontend / api / db, namespace: netlab)
```yaml
apiVersion: apps/v1
kind: Deployment
metadata: {name: db, namespace: netlab}
spec:
  replicas: 1
  selector: {matchLabels: {app: db}}
  template:
    metadata: {labels: {app: db}}
    spec: {containers: [{name: redis, image: redis:7-alpine, ports: [{containerPort: 6379}]}]}
---
apiVersion: v1
kind: Service
metadata: {name: db, namespace: netlab}
spec: {selector: {app: db}, ports: [{port: 6379, targetPort: 6379}]}
---
apiVersion: apps/v1
kind: Deployment
metadata: {name: api, namespace: netlab}
spec:
  replicas: 1
  selector: {matchLabels: {app: api}}
  template:
    metadata: {labels: {app: api}}
    spec: {containers: [{name: nginx, image: nginx:1.27-alpine, ports: [{containerPort: 80}]}]}
---
apiVersion: v1
kind: Service
metadata: {name: api, namespace: netlab}
spec: {selector: {app: api}, ports: [{port: 80, targetPort: 80}]}
---
apiVersion: apps/v1
kind: Deployment
metadata: {name: frontend, namespace: netlab}
spec:
  replicas: 1
  selector: {matchLabels: {app: frontend}}
  template:
    metadata: {labels: {app: frontend}}
    spec: {containers: [{name: nginx, image: nginx:1.27-alpine, ports: [{containerPort: 80}]}]}
```

### File 3 — policies.yaml (default deny + allow api to db + allow DNS)
```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: default-deny, namespace: netlab}
spec: {podSelector: {}, policyTypes: [Ingress, Egress]}
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: allow-api-to-db, namespace: netlab}
spec:
  podSelector: {matchLabels: {app: db}}
  policyTypes: [Ingress]
  ingress: [{from: [{podSelector: {matchLabels: {app: api}}}], ports: [{protocol: TCP, port: 6379}]}]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: allow-api-egress-to-db, namespace: netlab}
spec:
  podSelector: {matchLabels: {app: api}}
  policyTypes: [Egress]
  egress: [{to: [{podSelector: {matchLabels: {app: db}}}], ports: [{protocol: TCP, port: 6379}]}]
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: allow-dns, namespace: netlab}
spec:
  podSelector: {}
  policyTypes: [Egress]
  egress:
    - to: [{namespaceSelector: {matchLabels: {kubernetes.io/metadata.name: kube-system}}}]
      ports: [{protocol: UDP, port: 53}, {protocol: TCP, port: 53}]
```
သတိ — default deny က egress ကိုပါ ပိတ်ထားလို့ api က db ဆီ ထွက်ခွင့်လည်း သီးသန့် ဖွင့်ပေးရတယ် (allow-api-egress-to-db)။ အဝင်ခွင့်ပဲ ဖွင့်ပြီး အထွက်ခွင့် မေ့တာ အများဆုံး အမှားပဲ။

### Step-by-Step Lab
1. kind cluster ဆောက် + Calico တင် (Module 5 prerequisite)။ k3s lab မှာ လုပ်ရင် policy မပိတ်တာကို သက်သေပြရမယ်။
2. `kubectl create namespace netlab` ပြီးရင် `kubectl apply -f three-tier.yaml`။ Pod တွေ Ready ဖြစ်အောင် စောင့်ပါ။
3. Policy မချခင် စမ်းပါ — frontend label debug pod ကနေ `nc -zv db 6379` (ရနေရမယ် — ဒါက ပြဿနာ)။
4. `kubectl apply -f policies.yaml`။
5. api label debug pod ကနေ `nc -zv db 6379` နဲ့ `nslookup db` — နှစ်ခုလုံး ရရမယ်။
6. frontend label debug pod ကနေ `nc -zv -w 5 db 6379` — timeout ဖြစ်ရမယ် (ပိတ်ထားပြီ)။
7. ရလဒ် သုံးခုလုံး မှတ်တမ်းတင်၊ commit + push လုပ်ပါ။ ပြီးရင် `kind delete cluster --name netlab` နဲ့ ရှင်းပါ.

---

## Exam Cases
> Case: frontend pod က database ကို တိုက်ရိုက် ခေါ်လို့ရနေတယ်။ ဘာပြဿနာလဲ၊ ဘယ်လို ပိတ်မလဲ။

Frontend က internet နဲ့ အနီးဆုံးအလွှာ — အဲဒီကနေ DB တိုက်ရိုက် ရနေရင် hacker က frontend ကို ထိန်းမိတာနဲ့ DB ဆီ လမ်းတို ရသွားတယ်။ မှန်တဲ့ လမ်းကြောင်းက frontend → api → db ပဲ။ NetworkPolicy နဲ့ db ကို api label ပါတဲ့ pod ကပဲ သတ်မှတ် port နဲ့ ခေါ်လို့ရအောင် ကန့်သတ်ပါ၊ default deny က စပါ၊ DNS egress မမေ့ပါနဲ့။ CNI က policy ထောက်ပံ့လား (Flannel ဆိုရင် မပိတ်ဘူး) စစ်ပြီး debug pod နှစ်မျိုးနဲ့ စမ်းသပ် သက်သေပြပါ။

> Case: app က `db` နာမည်ကို ရှာတွေ့တယ် (DNS အဆင်ပြေတယ်) ဒါပေမယ့် connection refused ရနေတယ်။ ဘာတွေ စစ်မလဲ။

DNS ကောင်းပြီဆိုရင် ပြဿနာက backend အလွှာမှာ။ `kubectl get endpoints db` နဲ့ endpoints ရှိလား အရင် ကြည့်ပါ — ဗလာဆိုရင် selector label မှား ဒါမှမဟုတ် pod Ready မဖြစ်။ Endpoints ရှိရင် targetPort က container တကယ် နားထောင်တဲ့ port နဲ့ ကိုက်လား၊ pod log မှာ app က စတက်နေလား စစ်ပါ။ Refused နဲ့ timeout ကွာခြားချက်ကိုပါ ရှင်းပြပါ။

> Case: NetworkPolicy ချပြီးပြီ၊ ဒါပေမယ့် ပိတ်ထားတဲ့ လမ်းကြောင်းက ဆက်ပြီး အလုပ်လုပ်နေတုန်းပဲ။ ဘာတွေ စစ်မလဲ။

အရင်ဆုံး CNI plugin က policy ထောက်ပံ့လား စစ်ပါ — Flannel (k3s default) ဆိုရင် policy ကို လျစ်လျူရှုတယ်၊ Calico/Cilium လိုတယ်။ ထောက်ပံ့တယ်ဆိုရင် policy ရဲ့ podSelector က ကာကွယ်မယ့် pod label နဲ့ ကိုက်လား၊ namespace မှန်တဲ့နေရာမှာ ချထားလား၊ စမ်းတဲ့ pod ရဲ့ label မှန်လား စစ်ပါ။ `kubectl describe networkpolicy` နဲ့ selector တွေ တိုက်စစ်ပါ။

---

## Cheat Sheet
```bash
kubectl get pods -o wide   # Pod IP + node ကြည့်
kubectl get svc   # Service ClusterIP + port ကြည့်
kubectl get endpoints capstone   # Backend pod IP စာရင်း (ဗလာ = selector/probe ပြဿနာ)
kubectl describe svc capstone   # Selector/port/targetPort/endpoints တစ်နေရာတည်း
kubectl get pods --show-labels   # Pod label တွေ (selector တိုက်စစ်ဖို့)
kubectl run debug --image=busybox:1.36 --rm -it -- sh   # ယာယီ debug pod (lab မှာပဲ)
nslookup db   # Service နာမည် ရှာ (namespace မတူရင် db.data)
wget -qO- http://capstone/   # Service ကို HTTP စမ်းခေါ်
kubectl get networkpolicy -n capstone   # Policy စာရင်း ကြည့်
kubectl describe networkpolicy allow-api-to-db -n capstone   # Policy selector/allow အသေးစိတ်
kind create cluster --name netlab --config kind-calico.yaml   # Calico kind cluster ဆောက် (အခမဲ့)
kind delete cluster --name netlab   # Lab cluster ရှင်း
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Networking Internals — Bytes, Latency and Failure](#/deep/networking-internals)** — Network ဆိုတာ byte တွေ အချိန်နဲ့ ပြိုင်ရွေ့နေတာပါ — latency ကို ဂဏန်းနဲ့ တွက်တတ်ရင် 'နှေးတယ်' ဆိုတာ ခံစားချက်မဟုတ်တော့ဘဲ တိုင်းတာလို့ရတဲ့ budget ဖြစ်သွားတယ်။
- **[Containers and Kubernetes — There Is No Magic](#/deep/containers-kubernetes)** — Container ဆိုတာ process တစ်ခုကို namespace/cgroup နဲ့ ခြံခတ်ထားတာပါ၊ VM အသေးစားမဟုတ်ဘူး။ Kubernetes ကလည်း reconciliation loop တစ်ခုပဲ — desired state နဲ့ actual state ကွာဟချက်ကို အမြဲပိတ်နေတာ။
