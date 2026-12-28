# Module 9 — Kubernetes in Depth: The Reconciliation Machine

> Harry Yan Track · Module 9 of 18 · Sources: Harry Yan blog articles [18](https://harryyan.uk/article18.html), [63](https://harryyan.uk/article63.html), [49](https://harryyan.uk/article49.html) (operator part) + book Kubernetes chapter (table of contents) · Extension material marked where blog doesn't cover.

## Why This Module Exists

Article 18 မှာ Harry က မေးခွန်း တစ်ခုနဲ့ စပါတယ် — developer တွေ Kubernetes လေ့လာဖို့ အချိန်တန်ပြီလား။
အဖြေကို နားလည်ဖို့ သူက Google ရဲ့ ဇာတ်လမ်းကနေ စရှင်းပါတယ်။
Google က Search, Gmail, Maps တွေကို Docker ခေတ် မတိုင်ခင်ကတည်းက container တွေနဲ့ run ခဲ့တယ်။
Container တစ်လုံး နှစ်လုံးက ပြဿနာ မဟုတ်ပေမယ့် ထောင်ချီ ဖြစ်လာရင် management software လိုလာတယ်။
Traffic တက်ရင် container ၁၀၀၀ လိုချင်တယ်၊ ည ရောက်ရင် ၅၀၀ ကို လျှော့ချချင်တယ်၊
VM အများကြီးထဲက သင့်တော်တဲ့နေရာမှာ နေရာချရမယ်၊ container တစ်ခု hung ဖြစ်ရင် အလိုအလျောက် အစားထိုးရမယ်။
ဒီအလုပ်တွေကို လူ manual လုပ်ရင် မဖြစ်နိုင်ပါဘူး။
Google က Borg နဲ့ Omega ဆိုတဲ့ internal system တွေ ဆောက်ခဲ့ပြီး နောက်ပိုင်းမှာ အဲဒီအတွေ့အကြုံကို အခြေခံပြီး Kubernetes ကို open source ထုတ်ခဲ့တယ်။
ဒီ module ရဲ့ အဓိက idea က တစ်ခုတည်းပါ —
Kubernetes ဆိုတာ desired state နဲ့ actual state ကို အမြဲ နှိုင်းပြီး ကွာဟချက်ကို ပြင်ပေးနေတဲ့ control loop (reconciliation) တွေရဲ့ စုစည်းမှုပါ။
"Container ၁၀ လုံး ရှိရမယ်" လို့ ကြေညာထားရင် တစ်လုံး သေသွားတာနဲ့ အသစ် ပြန်ပေါ်လာတယ်။
ဒီ declarative thinking က Harry ရဲ့ blog တစ်လျှောက်လုံး ပြန်ပြန် ပေါ်လာတဲ့ အတွေးပါ —
Kubernetes မှာရော၊ Terraform မှာရော၊ GitOps မှာပါ။
William အတွက် သတိထားစရာက — ဒီ module က Kubernetes ကို သုံးဖို့ တိုက်တွန်းတာ မဟုတ်ပါဘူး။
နောက်ဆုံးမှာ "ဘယ်အချိန် မသုံးရဘူးလဲ" ဆိုတာကို သီးခြား ပြောပါမယ်။
Safe Route VPN လို single VPS workload အတွက် Kubernetes က overkill ဖြစ်နိုင်တယ်။
ဒါပေမယ့် mechanism ကို နားလည်ထားရင် DevOps job တွေမှာ မေးတဲ့ မေးခွန်းတွေကို ဖြေနိုင်မယ်၊
ပြီးတော့ ကိုယ့် system ကြီးလာတဲ့အခါ ဘယ်အချိန် လိုလာမလဲ ဆုံးဖြတ်နိုင်မယ်။

## How Harry Sees It

- **Orchestration is a management problem, not a container problem** — container run တတ်တာနဲ့ container ထောင်ချီကို စီမံတတ်တာ မတူဘူး။ Scheduling, networking, self-healing က သီးခြား ပြဿနာတွေပါ။
- **Declarative over imperative** — "ဒီ command ကို run ပါ" အစား "ဒီအခြေအနေ ဖြစ်ရမယ်" လို့ ကြေညာပါ။ System က ကွာဟချက်ကို ကိုယ်တိုင် ပြင်လိမ့်မယ်။ လူ တစ်ယောက်က တစ်လုံး ဖျက်ချလိုက်လည်း ပြန်ပေါ်လာတာက ဒါကြောင့်ပါ။
- **History explains design** — Borg/Omega ကနေ Kubernetes ဖြစ်လာတာ သိရင် ဘာလို့ ဒီလို design လုပ်ထားလဲ နားလည်တယ်၊ ဘယ်အချိန် မသုံးရဘူးလဲ ဆိုတာပါ မြင်လာတယ်။
- **Built-in is not always optimal** — article 63 မှာ Kubernetes ရဲ့ built-in Layer 4 load balancing က HTTP/2/gRPC အတွက် မလုံလောက်ကြောင်း၊ client-side load balancing လိုကြောင်း အသေးစိတ် ပြထားတယ်။ Default ကို မျက်စိမှိတ် မယုံပါနဲ့။
- **Operators encode human toil** — article 49 မှာ Prometheus Operator က configuration ကို CRD နဲ့ စီမံပုံ ပြထားတယ်။ လူ operator လုပ်နေတဲ့ အလုပ်ကို software operator အဖြစ် ပြောင်းတာက Kubernetes ရဲ့ အနှစ်သာရပါ။

## Theory in Depth

### Control Plane Architecture

Book Kubernetes chapter ရဲ့ architecture topic အတိုင်း အစိတ်အပိုင်းတွေကို ခွဲကြည့်ပါမယ်။

- **API server (kube-apiserver)** — cluster ရဲ့ တံခါးပေါက်တစ်ခုတည်းပါ။ `kubectl` ဖြစ်ဖြစ်၊ controller ဖြစ်ဖြစ်၊ kubelet ဖြစ်ဖြစ် အားလုံးက API server နဲ့ပဲ စကားပြောတယ်။ Authentication, authorization (RBAC), admission control တွေ ဒီမှာ ဖြစ်တယ်။
- **etcd** — cluster state အားလုံးကို သိမ်းတဲ့ distributed key-value store ပါ။ Raft consensus နဲ့ အလုပ်လုပ်တယ်။ etcd ပျက်ရင် cluster က မှတ်ဉာဏ် ပျောက်သွားသလို ဖြစ်လို့ backup က အလွန် အရေးကြီးတယ်။
- **Scheduler (kube-scheduler)** — Pod အသစ်ကို ဘယ် node ပေါ် ထားမလဲ ဆုံးဖြတ်တယ်။ Resource request, affinity, taint/toleration တွေကို ကြည့်ပြီး filter + score လုပ်တယ်။
- **Controller manager** — reconciliation loop တွေ အများကြီး run နေတဲ့ နေရာပါ။ Deployment controller, ReplicaSet controller, node controller စသဖြင့်။
- **Kubelet** — node တိုင်းမှာ run ပြီး API server က ပေးတဲ့ Pod spec အတိုင်း container တွေ တကယ် run ပေးတယ်။ Probe တွေကိုလည်း kubelet ကပဲ စစ်တယ်။
- **Kube-proxy** — node တိုင်းမှာ Service networking အတွက် iptables/IPVS rule တွေ ရေးပေးတယ်။ Article 63 ရဲ့ အဓိက ဇာတ်ကောင်ပါ။ Data path ထဲမှာ kube-proxy ကိုယ်တိုင် မပါဘဲ kernel rule တွေကပဲ packet ကို DNAT လုပ်ပေးတယ်။

မှတ်ရမယ့် ပုံစံက — API server + etcd က "ဖြစ်ရမယ့် အခြေအနေ" ကို သိမ်းတယ်၊
controller တွေက ကွာဟချက် ရှာတယ်၊ scheduler က နေရာချတယ်၊ kubelet က တကယ် လုပ်တယ်။
ဒီ loop က အမြဲ လည်နေလို့ self-healing ဖြစ်တာပါ။

### Pods, Deployments, and ReplicaSets

- **Pod** — Kubernetes ရဲ့ အသေးဆုံး deploy unit ပါ။ Container တစ်ခု ဒါမှမဟုတ် အများကြီး ပါဝင်နိုင်ပြီး network namespace နဲ့ volume တွေ မျှသုံးတယ်။ Pod ထဲက container တွေက localhost နဲ့ အချင်းချင်း စကားပြောလို့ရတယ်။ Sidecar pattern (ဥပမာ log agent, mesh proxy) က ဒီကနေ လာတာပါ။
- **ReplicaSet** — Pod မိတ္တူ အရေအတွက် အတိအကျ ထိန်းပေးတဲ့ controller ပါ။ တစ်လုံး သေရင် အသစ် ဆောက်တယ်။
- **Deployment** — ReplicaSet တွေကို စီမံပြီး rolling update/rollback လုပ်ပေးတဲ့ အလွှာပါ။ Version အသစ် တင်ရင် Pod အသစ်တွေ တဖြည်းဖြည်း တက်လာပြီး အဟောင်းတွေ တဖြည်းဖြည်း ကျသွားတယ်။

Pod က disposable ပါ — IP ပြောင်းနိုင်တယ်၊ သေနိုင်တယ်၊ ပြန်ပေါ်လာရင် နာမည်လည်း ပြောင်းနိုင်တယ်။
ဒါကြောင့် Pod IP ကို တိုက်ရိုက် မသုံးဘဲ Service ကို သုံးရတာပါ။

### Services and the Load Balancing Problem

Service ဆိုတာ Pod အုပ်စုတစ်ခုအတွက် တည်ငြိမ်တဲ့ virtual IP (ClusterIP) နဲ့ DNS နာမည် ပေးတာပါ။
Client က virtual IP ကို ပို့လိုက်တဲ့ packet ကို kernel က iptables rule အတိုင်း backend Pod တစ်ခုရဲ့ IP ဆီ DNAT လုပ်ပေးတယ်။
ဒီ rule တွေကို kube-proxy က ရေးတာပါ။
ဒါက Layer 4 (connection level) load balancing ဖြစ်ပါတယ်။

Article 63 က ဒီ design ရဲ့ အားနည်းချက်ကို နက်နက်နဲနဲ ပြထားပါတယ်။
HTTP/1.1 keep-alive မှာ connection တစ်ခုပေါ်က request တွေက sequential ဖြစ်တယ်။
HTTP/2 မှာတော့ stream multiplexing ကြောင့် connection တစ်ခုတည်းပေါ်မှာ request အများကြီး parallel သွားတယ်။
ပြဿနာက Kubernetes က connection level မှာ balance လုပ်တာမို့
gRPC client နှစ်ခုက backend နှစ်ခုကို connection တစ်ခုစီ ဖွင့်ထားရင်
demand ပိုများတဲ့ client ကို serve နေတဲ့ backend က overload ဖြစ်နေမယ် — balance မဖြစ်တော့ဘူး။
ဖြေရှင်းနည်းက load balancing ကို client နဲ့ နီးနိုင်သမျှ နီးအောင် push လုပ်တာပါ။
Headless Service သုံးရင် DNS က backend IP အားလုံးကို A record အဖြစ် ပြန်ပေးပြီး client ကိုယ်တိုင် ရွေးလို့ရတယ်။
Harry ရဲ့ streaming service အတွေ့အကြုံမှာ ဒီပုံစံက အကျိုး သုံးခု ပေးခဲ့တယ် —
deterministic connection, readiness မဖြစ်ခင် warm-up/handshake ကြိုလုပ်နိုင်တာ၊
graceful shutdown မှာ fine-grained control ရတာပါ။
သင်ခန်းစာက — "Service သုံးရင် load balance ဖြစ်တယ်" ဆိုတာ တစ်ဝက်ပဲ မှန်တယ်။ Protocol ကို ကြည့်ရမယ်။

### ConfigMaps, Secrets, Volumes, PV/PVC/StorageClass

Book chapter ရဲ့ topic တွေ အတိုင်းပါ။

- **ConfigMap** — config data ကို image ထဲ မထည့်ဘဲ သီးခြား ပေးဖို့ပါ။ Environment variable ဒါမှမဟုတ် file အဖြစ် mount လုပ်လို့ရတယ်။ Article 55 ရဲ့ "secret/config ကို image ထဲ မထည့်နဲ့" ဆိုတဲ့ စည်းမျဉ်းရဲ့ Kubernetes version ပါ။
- **Secret** — password/token လို sensitive data အတွက်ပါ။ Base64 encode လုပ်ထားတာပဲ ဖြစ်ပြီး encryption မဟုတ်ဘူးဆိုတာ သိထားရမယ်။ etcd encryption at rest ဖွင့်ထားမှ တကယ် ကာကွယ်မှု ရတယ်။ RBAC နဲ့ ဘယ်သူ ဖတ်ခွင့်ရှိလဲ ကန့်သတ်ရမယ်။
- **Volume** — Pod ထဲက container တွေ မျှသုံးတဲ့ storage ပါ။ emptyDir က Pod သေရင် ပျောက်တယ်။
- **PersistentVolume (PV)** — cluster ထဲက တကယ့် storage အပိုင်းပါ။
- **PersistentVolumeClaim (PVC)** — "10 GB storage လိုတယ်" ဆိုတဲ့ တောင်းဆိုမှုပါ။ PV နဲ့ bind ဖြစ်သွားရင် Pod က သုံးလို့ရတယ်။
- **StorageClass** — PVC တောင်းတာနဲ့ PV ကို အလိုအလျောက် ဆောက်ပေးတဲ့ template ပါ။ Cloud မှာ EBS volume အလိုအလျောက် ပေါ်လာတာက ဒါကြောင့်ပါ။

Database လို stateful workload အတွက် StatefulSet ဆိုတာ ရှိပါတယ် —
Pod နာမည် တည်ငြိမ်တယ်၊ storage ကိုယ်စီ ရှိတယ်၊ အစဉ်လိုက် start/stop လုပ်တယ်။
Article 49 မှာ Prometheus နဲ့ Alertmanager ကို StatefulSet အဖြစ် run ထားတာ မြင်ရတယ်၊
Node Exporter ကိုတော့ node တိုင်းမှာ တစ်လုံးစီ ရှိရမယ့် DaemonSet အဖြစ် run ထားတယ်။
Workload ပုံစံအလိုက် controller ရွေးတာက Kubernetes ကျွမ်းကျင်မှုရဲ့ အစိတ်အပိုင်းပါ။

### Scheduling, Probes, Resources, and QoS (Extension — beyond Harry's blog)

- **Requests vs limits** — request က scheduler က နေရာချဖို့ သုံးတဲ့ အာမခံချက် ပမာဏပါ။ Limit က cgroup နဲ့ ကန့်သတ်တဲ့ အမြင့်ဆုံး ပမာဏပါ (Module 8 က cgroup mechanism ပါ)။ Request မပေးထားရင် scheduler က မျက်စိမှိတ် နေရာချရတယ်။
- **QoS class** — Guaranteed (request = limit), Burstable (request < limit), BestEffort (ဘာမှ မပေး) ဆိုပြီး သုံးမျိုး ရှိတယ်။ Node memory ဖိအား များလာရင် BestEffort က အရင် evict ခံရတယ်။
- **Liveness probe** — "အသက်ရှင်သေးလား" စစ်တာ။ Fail ရင် container restart လုပ်တယ်။ သတိထားရမှာက liveness ကို အရမ်း aggressive ထားရင် ကျန်းမာတဲ့ app ကို သတ်မိနိုင်တယ်။
- **Readiness probe** — "traffic လက်ခံဖို့ အဆင်သင့်ဖြစ်ပြီလား" စစ်တာ။ Fail ရင် Service endpoint ကနေ ဖယ်တယ်၊ restart မလုပ်ဘူး။ Warm-up လိုတဲ့ app (JVM လိုမျိုး) အတွက် အရေးကြီးတယ် — article 63 ရဲ့ warm-up ဇာတ်လမ်းနဲ့ ဆက်စပ်ပါတယ်။
- **Startup probe** — နှေးနှေး start တဲ့ app အတွက် liveness ကို စောင့်ခိုင်းတာပါ။
- **Taints/tolerations, affinity** — "ဒီ node ပေါ် ဒီ Pod ပဲ လာရမယ် / မလာရဘူး" ဆိုတဲ့ စည်းမျဉ်းတွေပါ။

### Ingress and Helm Basics (Extension — beyond Harry's blog)

- **Ingress** — cluster အပြင်က HTTP traffic ကို host/path အလိုက် Service တွေဆီ လမ်းညွှန်ပေးတဲ့ စည်းမျဉ်းပါ။ တကယ် အလုပ်လုပ်တာက Ingress Controller (nginx, Traefik စသည်) ပါ။ Cloud မှာ ALB နဲ့ ချိတ်ဆက်တာ များတယ်။ William ရဲ့ Cloudflare က edge မှာ လုပ်ပေးတဲ့ routing ရဲ့ cluster-side version လို့ မြင်လို့ရတယ်။
- **Helm** — Kubernetes manifest တွေအတွက် package manager ပါ။ Chart ဆိုတာ template + values ပါ။ Article 49 မှာ kube-prometheus-stack chart ကို Terraform နဲ့ install လုပ်ပြထားတယ်။ Values ပြောင်းရင် config ပြောင်းတယ်၊ chart version pin လုပ်ထားရမယ်။

### Operators and CRDs: The Prometheus Example

Article 49 ရဲ့ operator အပိုင်းက ဒီ module အတွက် အရေးကြီးပါတယ်။
Prometheus ကို Kubernetes ပေါ် တင်တဲ့အခါ config file တွေ လိုက်ပြင်စရာ မလိုပါဘူး။
Prometheus Operator က CRD (Custom Resource Definition) တွေနဲ့ စီမံပေးတယ်။

- **Prometheus CRD** — Prometheus server ရဲ့ config (target discovery, rule file, TSDB) ကို ကြေညာတယ်။
- **Alertmanager CRD** — Alertmanager ရဲ့ config ကို ကြေညာတယ်။
- **ServiceMonitor/PodMonitor** — ဘယ် Service/Pod ကို scrape လုပ်ရမလဲ ကြေညာတယ်။ prometheus.yml ထဲက scrape job ရဲ့ declarative version ပါ။
- **AlertmanagerConfig** — alert routing/receiver ကို ကြေညာတယ်။ Token/webhook ကို Secret ကနေ reference လုပ်ရတယ်၊ hardcode မလုပ်ရဘူး။
- **kube-state-metrics** — API server ကနေ cluster state ကို query လုပ်ပြီး Prometheus format နဲ့ ပြန်ပြပေးတယ်။ Pod crash နေလား၊ Pending ဘယ်နှစ်လုံးလဲ သိဖို့ပါ။

Operator pattern ရဲ့ အနှစ်သာရက — လူ operator တစ်ယောက် လုပ်နေတဲ့ အလုပ်ကို
(reconcile loop နဲ့) software အဖြစ် ပြောင်းလိုက်တာပါ။
Harry ကိုယ်တိုင် secret rotation အတွက် MCSO operator ရေးခဲ့ဖူးတာလည်း ဒီ pattern ပါပဲ။

### When NOT to Use Kubernetes (Extension — beyond Harry's blog)

ဒါက အရေးအကြီးဆုံး အပိုင်းဖြစ်နိုင်ပါတယ်။

- **Workload နည်းရင်** — VPS တစ်လုံး၊ app တစ်ခု၊ user အနည်းငယ် ဆိုရင် Docker Compose ဒါမှမဟုတ် systemd service က လုံလောက်တယ်။ Kubernetes က control plane, etcd, networking layer တွေ ထပ်ထည့်တာမို့ failure mode အသစ်တွေ ပါလာတယ်။
- **Team က မစီမံနိုင်ရင်** — cluster upgrade, certificate rotation, etcd backup တွေက toil အစစ်ပါ။ Managed Kubernetes (EKS/GKE) က လျော့ပေးပေမယ့် ကုန်ကျစရိတ် ထပ်ရှိတယ် (control plane ခ တစ်လ $၇၀ ဝန်းကျင် EKS မှာ)။
- **Stateful/networking အထူး လိုရင်** — VPN node လို kernel networking, long-lived connection workload က Kubernetes မှာ ရှုပ်ထွေးနိုင်တယ်။
- **ကိန်းဂဏန်းနဲ့ မပြနိုင်ရင်** — "scale လုပ်ဖို့ လိုမယ်" ဆိုတဲ့ မှန်းဆချက်နဲ့ မစပါနဲ့။ လက်ရှိ load နဲ့ နောက် ၁၂ လ ခန့်မှန်းချက်ကို ကိန်းဂဏန်းနဲ့ ပြနိုင်မှ စဉ်းစားပါ။

William ရဲ့ Safe Route VPN အတွက် လက်ရှိ အဖြေက — Vultr VPS + container/systemd က မှန်ပါတယ်။
Kubernetes ကို lab မှာ သင်ထားပြီး production ကို ရိုးရိုးရှင်းရှင်း ထားတာက Harry ရဲ့ "smallest solution that fits the scale" အတွေးနဲ့ ကိုက်ပါတယ်။

## Real-Life Cases

**Google ရဲ့ scale ပြဿနာ။** Container ထောင်ချီကို လူ manual စီမံလို့ မရတဲ့ အဆင့်က Kubernetes မွေးဖွားရာ နေရာပါ။
မင်းရဲ့ scale က အဲဒီအဆင့် မရောက်သေးရင် Kubernetes က အဖြေ မဟုတ်သေးဘူး — ဒါကို သိတာကလည်း senior thinking ပါ။

**Harry ရဲ့ streaming service။** Headless Service + client-side load balancing နဲ့
warm-up, graceful shutdown ပြဿနာတွေကို ဖြေရှင်းခဲ့တယ်။
Built-in default ကို နားလည်ပြီး ကျော်လွန်နိုင်တာက ကျွမ်းကျင်မှု အစစ်ပါ။

**William ရဲ့ school system။** Student records app တစ်ခုတည်းကို Kubernetes တင်ရင်
etcd backup, ingress, certificate စတဲ့ အလုပ်တွေ ထပ်လာပြီး ကျောင်းအတွက် အကျိုး မရှိပါဘူး။
Docker Compose နဲ့ backup script ကောင်းကောင်းက ပိုမှန်တဲ့ အဖြေပါ။
ဒါပေမယ့် နောင်မှာ school system တွေ အများကြီး ဖြစ်လာပြီး multi-tenant ဖြစ်လာရင် အခြေအနေ ပြောင်းနိုင်တယ်။

## What Would Harry Ask Here?

1. Container ဘယ်နှစ်လုံး၊ node ဘယ်နှစ်လုံး ရှိလို့ orchestration လိုတာလဲ — ကိန်းဂဏန်းနဲ့ ပြနိုင်လား?
2. Pod တစ်လုံး သေသွားရင် ဘာဖြစ်မလဲ — လူ မပါဘဲ ပြန်ပေါ်လာမလား?
3. Readiness probe မရှိဘဲ traffic ဝင်လာရင် user က ဘာမြင်ရမလဲ?
4. Resource request မပေးထားတဲ့ Pod တွေက node ကို ဘယ်လို ဒုက္ခပေးနိုင်လဲ?
5. ဒီ workload က gRPC/HTTP2 သုံးလား — Layer 4 balancing က လုံလောက်လား?
6. etcd backup ရှိလား — cluster state ပျောက်ရင် ဘယ်လို ပြန်ဆောက်မလဲ?
7. Compose နဲ့ လုံလောက်တဲ့ အလုပ်ကို Kubernetes နဲ့ လုပ်နေတာလား?

## Lab — Do It on Your Lab VPS

Prerequisite: lab VPS မှာ RAM အနည်းဆုံး 2 GB ခန့် ရှိရင် အကောင်းဆုံးပါ။
$1 VPS က RAM နည်းရင် k3s က နှေးနိုင်တယ် — `free -h` နဲ့ အရင် စစ်ပါ။
RAM 1 GB အောက် ဆိုရင် local computer မှာ k3d/kind နဲ့ လေ့ကျင့်တာက ပိုအဆင်ပြေပါတယ်။
Production VPS မှာ လုံးဝ မလုပ်ပါနဲ့။

1. Resource စစ်ပါ။
   `free -h && nproc`
   Expected: RAM နဲ့ CPU core အရေအတွက် ထွက်လာတယ်။
2. k3s (lightweight Kubernetes) သွင်းပါ။
   `curl -sfL https://get.k3s.io | sh -`
   Expected: install ပြီးပြီး k3s service စတင်တယ်။ (Script ကို run မလုပ်ခင် ဘာလုပ်လဲ ဖတ်တဲ့ အကျင့် ထားပါ။)
3. Node အခြေအနေ စစ်ပါ။
   `sudo k3s kubectl get nodes`
   Expected: node တစ်လုံး `Ready` status နဲ့ ပေါ်လာတယ်။
4. Deployment တစ်ခု ဆောက်ပါ။
   `sudo k3s kubectl create deployment web --image=nginx:alpine --replicas=3`
   Expected: `deployment.apps/web created` ထွက်လာတယ်။
5. Pod တွေ ကြည့်ပါ။
   `sudo k3s kubectl get pods -o wide`
   Expected: Pod ၃ လုံး `Running` ဖြစ်ပြီး IP တစ်ခုစီ ရထားတယ်။
6. Self-healing ကို စမ်းပါ — Pod တစ်လုံး ဖျက်လိုက်ပါ။
   `sudo k3s kubectl delete pod <pod-name>`
   Expected: Pod အဟောင်း ပျောက်ပြီး နာမည်အသစ်နဲ့ Pod တစ်လုံး ပြန်ပေါ်လာတယ်။ ဒါက reconciliation loop ပါ။
7. Service တစ်ခု ဖော်ပါ။
   `sudo k3s kubectl expose deployment web --port=80 --type=ClusterIP`
   Expected: `service/web exposed` ထွက်လာပြီး `kubectl get svc` မှာ ClusterIP မြင်ရတယ်။
8. ConfigMap စမ်းပါ။
   `sudo k3s kubectl create configmap app-config --from-literal=APP_ENV=lab`
   Expected: `configmap/app-config created` ထွက်လာတယ်။
9. သန့်ရှင်းရေး — lab ပြီးရင် k3s ကို ဖယ်ပါ (VPS ကို ပေါ့ပါးအောင်)။
   `sudo /usr/local/bin/k3s-uninstall.sh`
   Expected: k3s နဲ့ data တွေ ဖယ်ရှားပြီးကြောင်း message ထွက်လာတယ်။

**Production read-only variant:** Production မှာ Kubernetes မရှိပါ။
အစားထိုး လေ့ကျင့်မှုအနေနဲ့ "VPN panel Pod တစ်လုံး သေရင် ဘာဖြစ်မလဲ" ဆိုတဲ့ မေးခွန်းကို စာနဲ့ ဖြေကြည့်ပါ —
လက်ရှိ setup မှာ အလိုအလျောက် ပြန်ပေါ်လာလား၊ လူ ဝင်လုပ်ရလား ဆိုတာပါ။

## Exam — Think Like Harry

1. **Scenario:** Deployment replicas=3 ထားတယ်၊ Pod တစ်လုံးကို လက်နဲ့ ဖျက်လိုက်တယ်။ ဘာဖြစ်မလဲ၊ ဘာလို့လဲ?
   Answer: ReplicaSet controller က actual (2) နဲ့ desired (3) ကွာနေတာ မြင်ပြီး Pod အသစ် ဆောက်တယ်။ ဒါက reconciliation loop ပါ။ Imperative command မဟုတ်ဘဲ declarative state ကြောင့် ဖြစ်တာပါ။

2. **Scenario:** Pod က `Running` ဖြစ်နေပေမယ့် user တွေက error ရနေတယ်။ App က start ပြီး ၆၀ စက္ကန့်ကြာမှ ready ဖြစ်တယ်။
   Answer: Readiness probe မရှိလို့ traffic က ready မဖြစ်သေးတဲ့ Pod ဆီ ရောက်နေတာပါ။ Readiness probe ထည့်ပါ၊ လိုရင် startup probe ပါ ထည့်ပါ။ Liveness နဲ့ မရောပါနဲ့။

3. **Scenario:** gRPC backend ၂ လုံး ရှိတယ်၊ တစ်လုံးက CPU 90%၊ နောက်တစ်လုံးက 10% ဖြစ်နေတယ်။ Service သုံးထားတယ်။
   Answer: Layer 4 connection-level balancing က HTTP/2 multiplexed connection ကို မခွဲနိုင်လို့ပါ။ Client-side load balancing (headless Service) ဒါမှမဟုတ် mesh (L7) စဉ်းစားပါ — article 63 ရဲ့ အဓိက သင်ခန်းစာပါ။

4. **Scenario:** Pod တွေ `Pending` ဖြစ်နေပြီး schedule မဖြစ်ဘူး။
   Answer: Resource request က node capacity ထက် ကြီးနေတာ၊ taint ကို tolerate မလုပ်တာ၊ ဒါမှမဟုတ် PVC bind မဖြစ်တာမျိုး ဖြစ်နိုင်တယ်။ `kubectl describe pod` ရဲ့ Events ကို အရင် ဖတ်ပါ။

5. **Scenario:** Team က VPN node တစ်ခုတည်းကို Kubernetes တင်ချင်တယ် "modern ဖြစ်အောင်" တဲ့။
   Answer: ကိန်းဂဏန်းနဲ့ မေးပါ — node ဘယ်နှစ်လုံး၊ Pod ဘယ်နှစ်လုံး၊ ဘယ် ပြဿနာကို ဖြေရှင်းမှာလဲ။ Single node ဆိုရင် control plane toil က အကျိုးထက် ကြီးတယ်။ Compose/systemd က smallest solution ပါ။

## Checklist

- [ ] API server/etcd/scheduler/controller/kubelet/kube-proxy အခန်းကဏ္ဍတွေကို ရှင်းပြနိုင်တယ်
- [ ] Declarative reconciliation loop က self-healing ဖြစ်စေပုံကို သိတယ်
- [ ] Pod/Deployment/ReplicaSet/Service ကွာခြားချက်ကို သိတယ်
- [ ] Layer 4 balancing က HTTP/2/gRPC မှာ ဘာလို့ မလုံလောက်လဲ ရှင်းပြနိုင်တယ်
- [ ] ConfigMap/Secret/PV/PVC/StorageClass အသုံးကို သိတယ်
- [ ] Requests/limits/QoS နဲ့ probe သုံးမျိုး ကွာခြားချက်ကို သိတယ်
- [ ] Operator/CRD pattern ကို Prometheus ဥပမာနဲ့ ရှင်းပြနိုင်တယ်
- [ ] Kubernetes မသုံးသင့်တဲ့ အခြေအနေတွေကို ကိန်းဂဏန်းနဲ့ ဆုံးဖြတ်နိုင်တယ်

## Sources and Further Reading

- Harry Yan — [Time for developers to learn Kubernetes? (article 18)](https://harryyan.uk/article18.html)
- Harry Yan — [Why client-side load balancing is needed (article 63)](https://harryyan.uk/article63.html)
- Harry Yan — [Prometheus on Kubernetes (article 49, operator part)](https://harryyan.uk/article49.html)
- Harry Yan — *The Journey to DevOps*, Kubernetes chapter (architecture/pods/services/deployments/volumes/ConfigMaps/Secrets/PV/PVC/StorageClass, table of contents) — https://leanpub.com/thejourneytodevops
- Extension reading: Kubernetes official documentation (concepts/architecture), k3s documentation (official docs).
