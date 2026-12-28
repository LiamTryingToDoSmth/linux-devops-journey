# Week 52 Notes — Final Capstone: Build End to End
20–26 Dec 2027 · Big Production

## Goal
စနစ်အပြည့် ဆောက်တတ်၊ HA စမ်းပြီး၊ demo အသင့် ဖြစ်ရမယ်။ ✅ စနစ်အပြည့် ဆောက်တတ် ✅ HA စမ်းပြီး ✅ Demo အသင့်။ Lab: final capstone ကို ဆောက်ပြီး demo ပြနိုင်။

> ⚠️ Safety rule — ⚠️ Cloud cost — resource မဆောက်ခင် budget alert ထားပါ (Week 21), အသေးဆုံး size ပဲ သုံးပါ, lab ပြီးတာနဲ့ terraform destroy လုပ်ပြီး console မှာ ကျန်တာ မရှိတာ စစ်ပါ။ မေ့ထားတဲ့ resource က လတိုင်း ပိုက်ဆံ စားတယ်။ Secret ကို Git ထဲ မထည့်ရ — env/vault သုံးပါ။ Production ကို capstone နဲ့ မရောရ — သီးသန့် account/project/namespace သုံးပါ။

---

## Lesson 1 — Design: Architecture, Diagram and Cost Estimate

**Capstone က ဆောက်တာထက် design က အရင်။** ဘာဆောက်မလဲ အရင် ဆုံးဖြတ်ပါ — ရိုးရှင်းတဲ့ web app တစ်ခု (ဥပမာ notes app / status page) ကို production ပုံစံနဲ့ ဆောက်တာ အကောင်းဆုံးပဲ။ App က ရိုးရှင်းလေ infrastructure ကို အာရုံစိုက်လို့ ရလေပဲ။ Requirement ရေးပါ — user က ဘာလုပ်နိုင်ရမလဲ, data က ဘာလဲ, တစ်နေ့ user ဘယ်နှစ်ယောက် ခန့်မှန်းလဲ။ ဒီ requirement က design ဆုံးဖြတ်ချက်တွေကို ချပေးတယ်။

**Architecture ပုံစံ** — ဒီ course မှာ သင်ထားတာတွေ ပေါင်းထားတဲ့ ပုံစံ: Cloudflare (DNS + HTTPS + DDoS ကာကွယ်) → Load Balancer → Kubernetes cluster (app pod အများကြီး, AZ နှစ်ခုမှာ ခွဲ) → Database (managed, private subnet) + Redis cache + Queue/worker (background အလုပ်) → Monitoring (Prometheus/Grafana + alert) + Backup (DB snapshot + offsite)။ ဒါက 3-tier (Week 24) + K8s + queue + observability ပေါင်းထားတာပဲ။ အပိုင်းတိုင်းအတွက် "ဘာကြောင့် ဒါကို ထည့်တာလဲ" လို့ ဖြေနိုင်ရမယ် — အကြောင်း မရှိရင် မထည့်ရ (complexity က ရန်သူ — Week 49/50 က သင်ခန်းစာ)။

**Diagram ဆွဲပါ** — box နဲ့ မြှားတွေနဲ့ စနစ်တစ်ခုလုံး ဆွဲပါ: user ကနေ request က ဘယ်လမ်းသွားလဲ, data က ဘယ်မှာ သိမ်းလဲ, ဘယ်နေရာက SPOF (single point of failure) လဲ။ Diagram ကို README ထဲ ထည့်ပါ — interview/demo မှာ ဒါကို ပြပြီး ရှင်းပြရမယ်။ Diagram ဆွဲရင်း SPOF တွေ့ရင် design မှာ ပြင်ပါ (ဥပမာ DB တစ်လုံးတည်းဆိုရင် managed Multi-AZ သုံး, app pod တစ်ခုတည်းဆိုရင် replica တိုး)။

**Cost တွက်ပါ — မဆောက်ခင်။** Resource တိုင်းရဲ့ တစ်နာရီ/တစ်လ ကုန်ကျစရိတ်ကို စာရင်းချပါ: cluster node, load balancer, database, storage, data transfer။ Lab အရွယ်အစားနဲ့ တစ်ပတ် run ရင် ဘယ်လောက် ကုန်မလဲ တွက်ပါ။ **Budget alert ကို ပထမဆုံး ထားပါ** (ဥပမာ $10 ကျော်ရင် email ပို့)။ Free tier ရှိရင် သုံးပါ။ ပိုက်ဆံ လုံးဝ မသုံးချင်ရင် **local alternative** — kind/minikube cluster ကိုယ့် computer/lab server မှာ + Docker Compose DB/Redis နဲ့ architecture အတူတူ ဆောက်လို့ရတယ်။ Cloud အပိုင်းကို diagram နဲ့ ရှင်းပြပြီး local မှာ သက်သေပြတာ လက်ခံနိုင်တဲ့ capstone ပဲ။

**ဆောက်မယ့် အစဉ် စီစဉ်ပါ** — (၁) Terraform နဲ့ network + cluster (ဒါမှမဟုတ် local kind)။ (၂) App ကို container ဆောက်ပြီး registry တင်။ (၃) Kubernetes manifest / Helm နဲ့ deploy။ (၄) CI/CD pipeline ချိတ် (push → test → build → deploy)။ (၅) Monitoring + alert။ (၆) Backup + restore စမ်း။ (၇) Failure စမ်းသပ်မှု (pod သတ်, node ပိတ်, load စမ်း)။ (၈) Demo + teardown (destroy)။ တစ်ဆင့်ချင်း စစ်ပြီးမှ နောက်တစ်ဆင့် သွားပါ — အကုန် တစ်ပြိုင်တည်း ဆောက်ပြီး ဘယ်နေရာ ပျက်လဲ မသိတာ အဖြစ်အများဆုံး အမှားပဲ။

### Capstone Architecture (example)
- Cloudflare: DNS, HTTPS, DDoS protection
- Load balancer → Kubernetes (app replicas across 2 AZs)
- Managed DB in private subnet + Redis cache
- Queue + worker for background jobs
- Prometheus/Grafana + alerts, DB backups offsite
- Terraform for infra, GitHub Actions + GitOps for deploy

### Commands and Task Cards
```bash
Task: Write the capstone design doc (requirements, diagram, SPOF list, cost estimate)
Task: Set a cloud budget alert BEFORE creating any resource
kind create cluster --name capstone
kubectl get nodes
```
- `Task: Write the capstone design doc (requirements, diagram, SPOF list, cost estimate)` — ကိုယ့် computer မှာ design doc ရေးပါ — app က ဘာလဲ, architecture diagram (box + မြှား), အပိုင်းတိုင်းရဲ့ အကြောင်း, SPOF စာရင်းနဲ့ ကာကွယ်နည်း, cost ခန့်မှန်း။ Expected result: တစ်မျက်နှာ doc, demo မှာ ဒါကို ပြပြီး ရှင်းပြနိုင်ရမယ်။ Common failure: diagram မဆွဲဘဲ တန်းဆောက်တာ — SPOF ကို နောက်မှ တွေ့ရင် ပြန်ပြင်ရတာ ကြာတယ်။
- `Task: Set a cloud budget alert BEFORE creating any resource` — Cloud console မှာ budget alert ထားပါ (ဥပမာ $10 — ကိုယ် ခံနိုင်တဲ့ ပမာဏ)။ AWS ဆိုရင် Billing → Budgets, တခြား cloud လည်း ဆင်တူပဲ။ Expected result: ကုန်ကျစရိတ် ကျော်ရင် email ရမယ်။ Common failure: ဆောက်ပြီးမှ alert ထားတာ — အဲဒီအချိန်မှာ bill က တက်ပြီးသား ဖြစ်နိုင်တယ်။ Local kind ပဲ သုံးမယ်ဆိုရင် ဒီအဆင့် ကျော်လို့ရတယ်။
- `kind create cluster --name capstone` — Local alternative — kind (Kubernetes in Docker) cluster ကို ကိုယ့် computer/lab server မှာ ဆောက်တယ်။ Prerequisite: Docker တင်ထားပြီး kind တင်ထားရမယ် (kind.sigs.k8s.io ကနေ binary download လုပ်ပြီး PATH ထဲ ထည့်ပါ — ကိုယ့် OS အလိုက် နည်းလမ်းကို site မှာ ကြည့်ပါ)။ Expected output: cluster ဆောက်ပြီးတဲ့ စာကြောင်းတွေ, `kubectl cluster-info` နဲ့ စစ်လို့ရတယ်။ Common failure: Docker မရှိရင် kind အလုပ်မလုပ်ဘူး — Docker အရင် တင်ပါ။ Cloud cluster သုံးမယ်ဆိုရင် ဒီအစား Terraform နဲ့ ဆောက်ပါ (Module 2)။
- `kubectl get nodes` — Cluster node တွေ ပြတယ်။ Expected output: node စာရင်း STATUS `Ready`။ Common failure: `connection refused` ဆိုရင် cluster မတက်သေးဘူး ဒါမှမဟုတ် kubeconfig မှားနေတာ — `kind get clusters` နဲ့ စစ်ပါ။ Cloud cluster ဆိုရင်လည်း command က အတူတူပဲ။

Real life case — Capstone demo မှာ interviewer က "ဒီ diagram မှာ SPOF ဘယ်နေရာလဲ" လို့ မေးတယ်။ Design အဆင့်မှာ SPOF ကို ကိုယ်တိုင် ရှာပြီး ပြင်ထားတဲ့သူက တန်းဖြေနိုင်တယ်။ ဆောက်ပြီးမှ စဉ်းစားတဲ့သူက တုံ့ဆိုင်းသွားတယ်။ Design က demo ရဲ့ တစ်ဝက်ပဲ။

---

## Lesson 2 — Build the Foundation: Terraform and the Network

**Infrastructure ကို code နဲ့ ဆောက်ပါ (Week 25–26)။** Terraform file တွေမှာ network (VPC, subnet public/private, route), cluster, database ကို ကြေညာထားပါ။ `terraform plan` နဲ့ ဘာဖြစ်မလဲ ကြိုကြည့်ပြီး `terraform apply` နဲ့ ဆောက်ပါ။ ဒီလိုဆောက်ထားရင် capstone ပြီးရင် `terraform destroy` နဲ့ သန့်သန့် ဖျက်လို့ရတယ် — cost ကာကွယ်မှုလည်း ဖြစ်တယ်, ပြန်ဆောက်ချင်ရင်လည်း အတူတူ ပြန်ရတယ်။ လက်နဲ့ console မှာ နှိပ်ဆောက်ရင် ဘာတွေ ဆောက်ထားမှန်း မေ့ပြီး ဖျက်ဖို့ ကျန်ခဲ့တတ်တယ်။

**Network design ကို Week 22 အတိုင်း** — public subnet မှာ load balancer ပဲ, app/database က private subnet မှာ။ Security group တွေကို least privilege နဲ့ (Week 51) — DB က app ကပဲ လက်ခံ, SSH က ကိုယ့် IP ကပဲ (ဒါမှမဟုတ် bastion ကနေ)။ Local kind ဆိုရင် network အပိုင်းက ရိုးရှင်းသွားပေမယ့် concept ကို design doc မှာ ရှင်းပြပါ — cloud မှာ ဘယ်လို ဖြစ်မလဲ ဆိုတာ။

**State ကို လုံခြုံအောင် ထားပါ** — Terraform state file ထဲမှာ resource အချက်အလက် (တခါတလေ secret) ပါတတ်တယ်။ Git ထဲ မတင်ရ (.gitignore ထဲ ထည့်ပါ), remote state (S3 + lock) သုံးရင် ပိုကောင်းတယ် (Week 26)။ Capstone အသေးအတွက်တော့ local state နဲ့ ရပေမယ့် .gitignore ကို မမေ့ရ။

**တစ်ဆင့်ချင်း စစ်ပါ** — network ဆောက်ပြီးရင် subnet/route မှန်လား စစ်, cluster တက်လာရင် `kubectl get nodes` နဲ့ စစ်, DB ဆောက်ပြီးရင် app က ချိတ်လို့ရလား စမ်း။ အကုန် ဆောက်ပြီးမှ စစ်ရင် ဘယ်အဆင့်မှာ ပျက်လဲ ရှာရခက်တယ်။ Terraform output တွေကို မှတ်ထားပါ (cluster endpoint, DB address) — နောက်အဆင့်တွေမှာ လိုမယ်။

**Cost ကို ဆောက်နေတုန်း စောင့်ကြည့်ပါ** — billing dashboard ကို နေ့တိုင်း ကြည့်ပါ, budget alert က အလုပ်လုပ်လား စစ်ပါ။ မလိုတဲ့ resource (ကြီးတဲ့ node, NAT gateway လို ဈေးကြီးတာ) ကို သတိထားပါ — NAT gateway က တစ်နာရီကို ကုန်ကျစရိတ် ရှိပြီး lab မှာ မေ့ထားတတ်တဲ့ အရာပဲ။ Local kind ဆိုရင် ဒီစိုးရိမ်မှု မရှိဘူး။

### Build Order
1. Network (VPC, subnets, routes, security groups)
2. Cluster (or local kind)
3. Database (private) + cache
4. Verify each layer before the next
5. Note outputs for the deploy step

### Commands and Task Cards
```bash
terraform init && terraform plan
terraform apply
kubectl get pods -A
terraform output
```
- `terraform init && terraform plan` — Terraform ကို စပြီး ဘာတွေ ဆောက်မလဲ ကြိုကြည့်တယ် (ကိုယ့် computer က capstone folder ထဲမှာ — Terraform တင်ထားရမယ်, Week 25)။ Expected output: ဆောက်မယ့် resource စာရင်းနဲ့ `Plan: X to add`။ Plan ကို သေချာ ဖတ်ပါ — မမျှော်လင့်တဲ့ resource (ဈေးကြီးတာ) ပါရင် မဆောက်ခင် ပြင်ပါ။ Common failure: cloud credential မရှိရင် error ပြမယ် — provider အလိုက် login/key ပြင်ပါ (key ကို code ထဲ မထည့်ရ, env variable သုံးပါ)။
- `terraform apply` — Plan အတိုင်း တကယ် ဆောက်တယ်။ Expected output: `yes` လို့ အတည်ပြုပြီးရင် resource တွေ ဆောက်သွားပြီး `Apply complete!` ပြမယ်။ ကြာချိန် မိနစ်အနည်းငယ် (cluster ဆိုရင် ပိုကြာ)။ Common failure: quota limit / permission error ဆိုရင် cloud account ရဲ့ limit စစ်ပါ — အသေးဆုံး size သုံးတာ ဒီပြဿနာကို လျှော့ပေးတယ်။ ⚠️ ဒီ command က ပိုက်ဆံ စသုံးတာ — budget alert ထားပြီးမှ run ပါ။
- `kubectl get pods -A` — Cluster ထဲက pod အကုန် ပြတယ် (system pod တွေ အပါအဝင်)။ Expected output: kube-system pod တွေ `Running` ဖြစ်နေရမယ်။ Common failure: pod တွေ `Pending` ဖြစ်နေရင် node resource မလောက်တာ ဒါမှမဟုတ် node မတက်သေးတာ — `kubectl describe pod` နဲ့ စစ်ပါ။
- `terraform output` — Terraform က ထုတ်ပေးတဲ့ တန်ဖိုးတွေ (endpoint, address) ပြတယ်။ Expected output: ကိုယ် သတ်မှတ်ထားတဲ့ output တွေ။ ဒါတွေကို နောက် deploy အဆင့်မှာ သုံးရမယ်။ Common failure: output မသတ်မှတ်ထားရင် ဘာမှ မပြဘူး — outputs.tf မှာ ထည့်ပါ။ Secret output ကို screen မှာ မပြအောင် sensitive = true ထားပါ။

Real life case — Capstone ဆောက်ပြီး နှစ်ပတ် ကြာတော့ bill မှာ $80 တွေ့တယ် — NAT gateway နဲ့ load balancer ကို ဖျက်ဖို့ မေ့သွားတာ။ Terraform နဲ့ ဆောက်ထားပြီး destroy လုပ်ခဲ့ရင် ဒါမျိုး မဖြစ်ဘူး။ IaC က cost ကာကွယ်မှုလည်း ဖြစ်တယ်။

---

## Lesson 3 — Deploy: Containers, CI/CD and GitOps

**App ကို container အဖြစ် ဆောက်ပါ (Week 29)။** Multi-stage Dockerfile နဲ့ image သေးသေး လုံခြုံအောင် ဆောက်, registry ကို တင် (Docker Hub / GHCR / cloud registry), tag ကို version နဲ့ ပေးပါ (`app:v1.2.3` ဒါမှမဟုတ် commit hash — `latest` သက်သက် မသုံးရ, ဘယ် version run နေလဲ မသိဖြစ်သွားမယ်)။ Image ကို non-root user နဲ့ run ပါ (Week 51 least privilege)။

**Kubernetes manifest တွေ** — Deployment (replica ၃ ခု, resource limit, readiness/liveness probe), Service, Ingress (HTTPS), ConfigMap/Secret (secret ကို Git ထဲ အလွတ် မထည့်ရ — sealed/external secret ဒါမှမဟုတ် CI ကနေ ထည့်), HPA (load တက်ရင် pod တိုး)။ Probe တွေက အရေးကြီးတယ် — readiness probe မရှိရင် မပြင်ဆင်ရသေးတဲ့ pod ကို traffic ပို့မိပြီး error ရမယ်။ Resource limit မထားရင် pod တစ်ခုက node တစ်ခုလုံး စားပစ်နိုင်တယ်။

**CI/CD pipeline (Week 30)** — GitHub Actions: push → test → image build → registry တင် → deploy။ Test fail ရင် deploy မလုပ်ရ။ Production deploy ကို approval ခံတာ ဒါမှမဟုတ် main branch ကနေပဲ deploy တာမျိုး စည်းကမ်း ထားပါ။ **GitOps (Argo CD လို)** — Git repo ထဲက manifest က အမှန်တရား, cluster က အဲဒါနဲ့ ကိုက်အောင် အလိုအလျောက် ပြင်တယ်။ Git မှာ ပြင်လိုက်ရင် cluster မှာ ပြောင်းသွားတယ်, cluster မှာ လက်နဲ့ ပြင်ရင် GitOps က ပြန်ပြင်ပစ်တယ် (drift ကာကွယ် — Week 26)။ Capstone အတွက် GitOps က အမှတ်ပိုရစေပေမယ့် CI ကနေ kubectl apply တိုက်ရိုက်လုပ်တာလည်း လက်ခံနိုင်တယ် — ဘာကြောင့် ရွေးလဲ ရှင်းပြနိုင်ဖို့ အရေးကြီးတယ်။

**Database migration ကို သတိထားပါ** — app version အသစ်က DB schema အသစ် လိုရင် migration ကို deploy အစဉ်မှာ ထည့်ပါ။ Rolling update အတွင်း app အဟောင်းရော အသစ်ရော တစ်ပြိုင်တည်း run နေတာမို့ schema က နှစ်မျိုးလုံးနဲ့ ကိုက်ရမယ် (backward compatible migration)။ ဒါက production deploy ရဲ့ အခက်ဆုံး အပိုင်းတွေထဲက တစ်ခုပဲ — capstone မှာ ရှင်းပြနိုင်ရင် အမှတ် ရတယ်။

**Rollback လမ်း ထားပါ (Week 30–31)** — deploy အသစ် ပျက်ရင် အရင် version ကို ပြန်ချတဲ့ နည်း ကြိုစမ်းထားပါ (`kubectl rollout undo` ဒါမှမဟုတ် Git revert + GitOps sync)။ Demo မှာ rollback ပြနိုင်ရင် အားကောင်းတယ်။ Deploy strategy ကို ရွေးပါ — rolling (ပုံမှန်), blue-green, canary (Week 31) — capstone အတွက် rolling + probe က လုံလောက်ပြီး အကြောင်းကို ရှင်းပြပါ။

### Deploy Checklist
- Image: multi-stage, non-root, version tag (not only latest)
- Deployment: 3 replicas, resource limits, probes
- Secret: not in Git as plain text
- CI: test → build → push → deploy; fail stops deploy
- Rollback: tested before demo day

### Commands and Task Cards
```bash
docker build -t ghcr.io/example/capstone-app:v1 .
kubectl apply -f k8s/
kubectl rollout status deployment/capstone
kubectl rollout undo deployment/capstone
```
- `docker build -t ghcr.io/example/capstone-app:v1 .` — App image ဆောက်တယ် (ကိုယ့် computer က app folder ထဲမှာ, Dockerfile ရှိရမယ်)။ `example` က ဥပမာ — ကိုယ့် registry username နဲ့ အစားထိုးပါ။ Expected output: build အဆင့်တွေနဲ့ `naming to ...` စာကြောင်း။ Common failure: Dockerfile မရှိရင် error — Week 29 နည်းအတိုင်း အရင် ရေးပါ။
- `kubectl apply -f k8s/` — Kubernetes manifest တွေကို cluster ထဲ apply လုပ်တယ်။ Expected output: `deployment.apps/capstone created`, `service/capstone created` လိုမျိုး။ Common failure: manifest syntax မှားရင် error မှာ ဘယ်ဖိုင် ဘယ်ကြောင်း ဆိုတာ ပြမယ် — ပြင်ပြီး ပြန် apply လုပ်ပါ (apply က idempotent — ထပ်လုပ်လည်း ရတယ်)။
- `kubectl rollout status deployment/capstone` — Deploy ပြီးစီးလား စောင့်ကြည့်တယ်။ Expected output: `deployment "capstone" successfully rolled out`။ Common failure: ကြာနေရင် pod တွေ မတက်တာ — `kubectl get pods` နဲ့ `kubectl describe pod` စစ်ပါ (image pull error, probe fail က အဖြစ်များတယ်)။
- `kubectl rollout undo deployment/capstone` — အရင် version ကို ပြန်ချတယ် (rollback)။ Expected output: `deployment.apps/capstone rolled back`။ Demo မတိုင်ခင် ဒါကို စမ်းထားပါ။ Common failure: အရင် version မရှိရင် (ပထမဆုံး deploy ဆိုရင်) undo လုပ်စရာ မရှိဘူး — version နှစ်ခု deploy လုပ်ပြီးမှ စမ်းပါ။

Real life case — Demo မှာ app version အသစ် deploy လုပ်ပြပြီး တမင် ပျက်တဲ့ version တင်ပြတယ်။ Readiness probe က ပျက်တဲ့ pod ကို traffic မပို့လို့ user မထိခိုက်ဘူး, ပြီးတော့ rollout undo နဲ့ ပြန်ချပြတယ်။ ဒီမြင်ကွင်းက slide အများကြီးထက် ပိုပြောတယ်။

---

## Lesson 4 — Operate: Load Balancer, Cache, Database, Backup, Monitoring

**Operate အပိုင်းက capstone ကို "ဆောက်ထားတာ" ကနေ "run နေတဲ့ စနစ်" ဖြစ်စေတာ။** Load balancer က traffic ကို pod တွေဆီ ခွဲပို့ပြီး health check နဲ့ ပျက်တဲ့ pod ကို ဖယ်တယ် (Week 17)။ Cache (Redis) က ထပ်ခါထပ်ခါ ဖတ်တာကို မြန်စေပြီး DB ဝန် လျှော့တယ် (Week 19/50)။ Database က private subnet မှာ, backup အလိုအလျောက်, restore စမ်းထားပြီး။ Queue/worker က background အလုပ် (email လို) ကို ကိုင်တွယ်တယ် (Week 49)။ အပိုင်းတိုင်းက သင်ထားတဲ့ အပတ်တွေနဲ့ ဆက်စပ်နေတာ သတိထားပါ — capstone က အကုန် ပေါင်းပြတာ။

**Monitoring + alert (Week 32)** — Prometheus က metric စု, Grafana က graph ပြ, alert က ပြဿနာ ရှိရင် အသိပေး။ Capstone အတွက် အနည်းဆုံး — app ရဲ့ request rate/error rate/latency (RED metric), pod CPU/memory, DB connection, queue depth။ Dashboard တစ်ခုကို demo မှာ ပြနိုင်အောင် လုပ်ထားပါ။ Alert ကို စမ်းပါ — pod တစ်ခု သတ်ကြည့်ပြီး alert လာလား ကြည့်ပါ။ **Alert မလာတဲ့ monitoring က အလှဆင်ရုံပဲ။**

**Backup + restore စမ်းသပ်ချက်** — DB backup ကို အလိုအလျောက် ယူအောင် လုပ်ပြီး restore ကို တကယ် စမ်းပါ (Week 13)။ Demo မှာ "backup ရှိတယ်" လို့ ပြောတာထက် "မနေ့က restore စမ်းထားတယ်, ဒီလောက် ကြာတယ်" လို့ ပြောတာက ပိုအားကောင်းတယ်။ Backup ကို offsite (တခြား region/account) ထားပါ (Week 51)။

**Security အပိုင်း** — HTTPS (Cloudflare/Ingress cert), secret management, least-privilege service account, network policy (pod အချင်းချင်း လိုတာပဲ ချိတ်လို့ရ), image scan (Week 29)။ Capstone demo မှာ security ဆုံးဖြတ်ချက်တွေကို ရှင်းပြပါ — "DB က private subnet မှာ, app ကပဲ ချိတ်လို့ရတယ်, secret က Git ထဲ မရှိဘူး" လိုမျိုး။ ဒါတွေက Week 51 audit checklist ကနေ လာတာ။

**Runbook ရေးပါ** — ပြဿနာ ဖြစ်ရင် ဘာလုပ်မလဲ ဆိုတဲ့ တိုတို လမ်းညွှန်: site ကျရင် ဘယ်မှာ အရင် ကြည့်မလဲ (dashboard → log → pod status), rollback ဘယ်လို လုပ်မလဲ, DB ပြဿနာဆိုရင် ဘယ်သူ့ကို ခေါ်မလဲ။ Runbook ရှိတာက production စနစ်ရဲ့ လက္ခဏာပဲ — demo မှာ ပြနိုင်တယ်။

### Operate Checklist
- LB health checks remove bad pods
- Redis cache with TTL
- DB private + automated backup + tested restore
- Queue + worker for background jobs
- Dashboard (RED metrics) + tested alert
- Runbook: what to check first, how to roll back

### Commands and Task Cards
```bash
kubectl get pods,svc,ingress
kubectl port-forward svc/capstone 8080:80
kubectl logs deployment/capstone --tail=50
kubectl top pods
```
- `kubectl get pods,svc,ingress` — App pod, service, ingress အခြေအနေ တစ်ခါတည်း ပြတယ်။ Expected output: pod တွေ `Running`, service က ClusterIP/LoadBalancer, ingress က address ရှိရမယ်။ Common failure: ingress address မရှိရင် ingress controller မတင်ရသေးတာ — local kind မှာ သီးသန့် တင်ရတတ်တယ်, ဒါမှမဟုတ် port-forward နဲ့ စမ်းပါ (နောက် command)။
- `kubectl port-forward svc/capstone 8080:80` — Service ကို ကိုယ့် computer ရဲ့ port 8080 ကနေ ဝင်လို့ရအောင် ချိတ်တယ် (local စမ်းသပ်ဖို့)။ Expected output: `Forwarding from 127.0.0.1:8080 -> 80`။ တခြား terminal မှာ `curl http://127.0.0.1:8080` ရိုက်ရင် app အဖြေ ရရမယ်။ Ctrl+C နဲ့ ရပ်ပါ။ Common failure: port 8080 ကို တခြားဟာ သုံးနေရင် 18080 လို တခြား port သုံးပါ။
- `kubectl logs deployment/capstone --tail=50` — App log နောက်ဆုံး ၅၀ ကြောင်း ပြတယ်။ Expected output: app စတက်တဲ့ log, request log တွေ။ Error ပါနေရင် ဒီမှာ မြင်ရမယ်။ Common failure: pod အများကြီးရှိရင် တစ်ခုချင်းရဲ့ log ကို `kubectl logs <pod-name>` နဲ့ ကြည့်ပါ။ Production မှာတော့ centralized logging သုံးရတယ် (Week 51)။
- `kubectl top pods` — Pod တစ်ခုချင်းရဲ့ CPU/memory သုံးစွဲမှု ပြတယ်။ Expected output: pod စာရင်းနဲ့ CPU/memory နံပါတ်တွေ။ Common failure: `Metrics API not available` ဆိုရင် metrics-server မတင်ရသေးဘူး — local kind မှာ သီးသန့် တင်ရတယ်, ဒါမှမဟုတ် Grafana dashboard က ကြည့်ပါ။

Real life case — Demo မှာ dashboard ကို ဖွင့်ပြပြီး pod တစ်ခု သတ်လိုက်တယ်။ Graph မှာ pod အရေအတွက် ကျသွားပြီး ပြန်တက်လာတာ, error rate မတက်တာ, alert က အသိပေးတာ မြင်ရတယ်။ ဒါက "HA ရှိတယ်" ဆိုတဲ့ စကားထက် သက်သေ ပိုခိုင်တယ်။

---

## Lesson 5 — Guided Lab: Break It on Purpose, Demo, Then Tear Down

ဒီ module က capstone ရဲ့ အဆုံးသတ် lab ပဲ — **စနစ်ကို တမင် ဖျက်စမ်းပြီး HA ကို သက်သေပြမယ်။** ဆောက်ထားရုံနဲ့ မလုံလောက်ဘူး — ပျက်ရင် ဘာဖြစ်လဲ ကိုယ်တိုင် မြင်ဖူးမှ ယုံကြည်လို့ရတယ်။ ဒါကို chaos testing / incident simulation လို့ ခေါ်တယ်။ Capstone စနစ်မှာပဲ လုပ်ပါ — production မှာ တမင် မဖျက်ရ။

**စမ်းသပ်ချက် ၁ — pod သတ်တာ။** App pod တစ်ခုကို `kubectl delete pod` နဲ့ သတ်လိုက်ပါ။ Kubernetes က replica အရေအတွက် ထိန်းဖို့ pod အသစ် အလိုအလျောက် ဆောက်ပေးရမယ်, load balancer က ပျက်တဲ့ pod ကို traffic မပို့ရဘူး, user က error မမြင်ရဘူး။ စမ်းနေတုန်း `curl` ကို loop နဲ့ ဆက်တိုက် ထိုးထားပြီး အဖြေ ပြတ်တောက်မှု ရှိလား ကြည့်ပါ။

**စမ်းသပ်ချက် ၂ — node/server ပိတ်တာ။** Cloud cluster ဆိုရင် node တစ်လုံးကို ပိတ် (ဒါမှမဟုတ် drain) ကြည့်ပါ — pod တွေ တခြား node မှာ ပြန်တက်လာရမယ် (AZ နှစ်ခု ခွဲထားတဲ့ အကျိုး)။ Local kind ဆိုရင် worker container တစ်ခု ရပ်ကြည့်ပါ။ **စမ်းသပ်ချက် ၃ — load စမ်းတာ။** Request အများကြီး ပို့ကြည့်ပြီး HPA က pod တိုးလား, latency ဘယ်လို ပြောင်းလဲ dashboard မှာ ကြည့်ပါ။ Load tool ကို ကိုယ့် capstone ကိုပဲ ထိုးပါ — သူများ site ကို လုံးဝ မထိုးရ (DDoS ဖြစ်သွားမယ်)။

**Demo ပြင်ဆင်မှု** — ၁၀ မိနစ် demo အစဉ် ရေးပါ: (၁) Diagram နဲ့ design ဆုံးဖြတ်ချက်တွေ။ (၂) Live site/app ပြတာ။ (၃) Code push လုပ်ပြီး CI/CD deploy ဖြစ်သွားတာ ပြတာ။ (၄) Pod သတ်ပြီး HA ပြတာ + dashboard။ (၅) Rollback ပြတာ။ (၆) Cost နဲ့ teardown အစီအစဉ်။ Demo ကို အရင် လေ့ကျင့်ပါ — live demo မှာ ပျက်တတ်လို့ screenshot/video backup ထားပါ။

**Teardown — အရေးအကြီးဆုံး နောက်ဆုံး အဆင့်။** Demo ပြီးရင် `terraform destroy` နဲ့ cloud resource အကုန် ဖျက်ပါ, console မှာ ကျန်တာ မရှိတာ စစ်ပါ (load balancer, disk, snapshot တွေ ကျန်တတ်တယ်), billing ကို နောက်ရက်မှာ ပြန်စစ်ပါ။ Local kind ဆိုရင် `kind delete cluster --name capstone`။ ပြီးရင် capstone မှတ်တမ်း (diagram, ဆုံးဖြတ်ချက်တွေ, စမ်းသပ်ချက် ရလဒ်, သင်ခန်းစာ) ကို linux-notes repo + GitHub README ထဲ commit လုပ်ပါ — ဒါက portfolio ဖြစ်လာမယ်။

### Failure Tests
1. Kill a pod → new pod starts, no user errors
2. Stop a node → pods reschedule on other nodes/AZ
3. Load test (own system only) → HPA scales, watch latency
4. Rollback → previous version serves traffic
5. Restore backup → data comes back

### Commands and Task Cards
```bash
kubectl delete pod -l app=capstone --wait=false
for i in $(seq 1 20); do curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/; sleep 1; done
kubectl get hpa
terraform destroy
```
- `kubectl delete pod -l app=capstone --wait=false` — App pod တစ်ခုကို သတ်တယ် (label နဲ့ ရွေးတာ — pod နာမည် အတိအကျ သိရင် အဲဒါကို သုံးပါ)။ Expected output: `pod "capstone-..." deleted`။ `kubectl get pods -w` နဲ့ pod အသစ် တက်လာတာ ကြည့်ပါ (Ctrl+C နဲ့ ထွက်)။ Common failure: label မှားရင် `No resources found` — `kubectl get pods --show-labels` နဲ့ စစ်ပါ။ Capstone မှာပဲ လုပ်ပါ။
- `for i in $(seq 1 20); do curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8080/; sleep 1; done` — App ကို စက္ကန့်တိုင်း request ပို့ပြီး status code ကြည့်တယ် (port-forward ဖွင့်ထားရမယ်)။ Expected output: `200` ကြောင်း ၂၀ ကြောင်း — pod သတ်နေတုန်းမှာတောင် 200 ပဲ ဖြစ်ရမယ် (HA သက်သေ)။ 502/503 ပေါ်ရင် readiness probe / LB health check ကို စစ်ပါ။ Common failure: port-forward မဖွင့်ထားရင် connection error — Module 4 က command အရင် run ပါ။ ကိုယ့် capstone ကိုပဲ ထိုးပါ။
- `kubectl get hpa` — Horizontal Pod Autoscaler အခြေအနေ ပြတယ်။ Expected output: HPA စာရင်းနဲ့ လက်ရှိ/desired replica အရေအတွက်။ Load စမ်းနေတုန်း replica တိုးလာတာ မြင်ရမယ်။ Common failure: HPA မရှိရင် `No resources found` — manifest မှာ HPA ထည့်ပြီး metrics-server ရှိတာ သေချာပါစေ။
- `terraform destroy` — Cloud resource အကုန် ဖျက်တယ် (demo ပြီးမှ!)။ Expected output: ဖျက်မယ့် စာရင်း ပြပြီး `yes` အတည်ပြုပြီးရင် `Destroy complete!`။ ပြီးရင် cloud console မှာ ကျန်တာ (disk, snapshot, load balancer) မရှိတာ စစ်ပါ, billing ကို နောက်ရက် ပြန်ကြည့်ပါ။ Common failure: state နဲ့ မကိုက်တဲ့ resource ကျန်ခဲ့တတ်တယ် — console စစ်ဆေးမှုက မရှိမဖြစ်ပဲ။ Local kind ဆိုရင် `kind delete cluster --name capstone` သုံးပါ။

Real life case — Demo မှာ "server တစ်လုံး ပိတ်ပြပါ" လို့ ခိုင်းတယ်။ Pod တွေ တခြား node မှာ ပြန်တက်လာပြီး site က ဆက် run နေတာ မြင်ရတော့ မေးခွန်းတွေ ရပ်သွားတယ်။ HA ကို စကားနဲ့ ရှင်းပြတာထက် လက်တွေ့ ပြတာက အနိုင်ရတယ် — exam case 1 က ဒါပဲ။

---

## Exam Cases
> Case: capstone demo မှာ server တစ်လုံး တမင် ပိတ်ပြခိုင်းတယ်။ ဘာဖြစ်သင့်ပြီး ဘာကြောင့်လဲ။

HA design ကို ရှင်းပြပါ — app replica အများကြီး AZ/node အများကြီးမှာ ခွဲထားတာ, load balancer health check က ပျက်တဲ့နေရာကို traffic မပို့တာ, Kubernetes က pod တွေကို တခြား node မှာ ပြန်ဆောက်တာ။ User က error မမြင်ရသင့်ဘူး (ခဏ latency တက်နိုင်တယ်)။ DB က managed Multi-AZ ဖြစ်လို့ data မပျောက်တာ, SPOF ကျန်သေးရင် ဘယ်နေရာလဲ ဆိုတာပါ ရိုးသားစွာ ပြောပါ။

> Case: capstone ကို ဆောက်ပြီး တစ်လ ကြာတော့ cloud bill အကြီးကြီး ရောက်လာတယ်။ ဘာဖြစ်ခဲ့ပြီး နောက်မဖြစ်အောင် ဘယ်လို လုပ်မလဲ။

ဖျက်ဖို့ မေ့တဲ့ resource (NAT gateway, load balancer, disk, snapshot) ကို စဉ်းစားပါ။ Budget alert မထားခဲ့တာ, Terraform destroy မလုပ်ခဲ့တာ, console မစစ်ခဲ့တာ ဖြစ်နိုင်တယ်။ နောက်အတွက် — budget alert အရင်ထား, IaC နဲ့ ဆောက်/ဖျက်, teardown checklist, billing ပုံမှန် စစ် ဆိုတာတွေ ပါပါစေ။

> Case: demo နေ့မှာ live deploy က ပျက်သွားတယ်။ ဘာလုပ်မလဲ။

ထိတ်မလန့်ရ — rollback လုပ်ပြီး အရင် version က ဆက် run နေတာ ပြပါ, ဒါကိုက ကောင်းတဲ့ demo ဖြစ်တယ် (failure handling ပြတာ)။ Log/dashboard ကနေ အကြောင်း ရှာပြပါ။ Screenshot/video backup ရှိရင် သုံးပါ။ ပြဿနာကို ရိုးသားစွာ ရှင်းပြပြီး သင်ခန်းစာကို ပြောပါ — interviewer က ပြဿနာ ကိုင်တွယ်ပုံကို ကြည့်နေတာ။

---

## Practice Tasks
- Local K8s cluster ဆောက်တဲ့ tool (hint: Kubernetes in Docker)
- Node တွေ Ready ဖြစ်လား စစ်တဲ့ command (hint: kubectl get ...)
- Deploy အခြေအနေ စောင့်ကြည့်တဲ့ command (hint: rollout status)
- အရင် version ပြန်ချတဲ့ command (hint: rollout undo)
- Pod တွေ resource သုံးစွဲမှု ပြတဲ့ command (hint: top)
- Cloud resource အကုန် ဖျက်တဲ့ Terraform command (hint: destroy)
- တစ်ခုတည်းရှိပြီး ကျရင် အကုန်ကျတဲ့ နေရာကို ခေါ်တဲ့ စကားလုံး (အတို) (hint: single point of failure)

## Review Questions
- Capstone မှာ ပထမဆုံး လုပ်ရမှာက?
- Cloud resource မဆောက်ခင် အရင် လုပ်ရမှာက?
- ပိုက်ဆံ မသုံးဘဲ capstone လုပ်လို့ရလား?
- Capstone infra ကို Terraform နဲ့ ဆောက်တဲ့ အကျိုးက?
- Terraform state file ကို Git ထဲ တင်သင့်လား?
- Image tag ကို latest သက်သက် မသုံးသင့်တဲ့ အကြောင်းက?
- Readiness probe ရဲ့ အလုပ်က?
- GitOps ဆိုတာ?
- Monitoring မှာ အရေးအကြီးဆုံးက?
- Runbook ဆိုတာ?
- Pod သတ်လိုက်ရင် ဘာဖြစ်သင့်လဲ?
- Capstone ပြီးရင် နောက်ဆုံး အဆင့်က?

---

## Cheat Sheet
```bash
kind create cluster --name capstone   # local K8s (အခမဲ့)
terraform plan / apply / destroy   # ဆောက်/ဖျက် (cost သတိ)
kubectl get pods,svc,ingress   # အခြေအနေ တစ်ခါတည်း ပြ
kubectl rollout status deployment/capstone   # deploy စောင့်ကြည့်
kubectl rollout undo deployment/capstone   # rollback
kubectl delete pod -l app=capstone   # HA စမ်းသပ်ချက် (capstone ပဲ)
kubectl logs deployment/capstone --tail=50   # app log
kubectl top pods   # resource သုံးစွဲမှု
```
- Design အရင် — diagram, SPOF, cost, budget alert
- တစ်ဆင့်ချင်း ဆောက်, တစ်ဆင့်ချင်း စစ်
- HA ကို စကားနဲ့ မပြောရ — pod သတ်ပြီး သက်သေပြ
- Demo ပြီးရင် destroy + console စစ် + billing ပြန်ကြည့်

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Software Design — Coupling, Layers and Quality](#/deep/software-design)** — Advanced ဆိုတာ framework အသစ်မဟုတ်ဘူး — coupling နည်းအောင်၊ cohesion မြင့်အောင် design လုပ်နိုင်တာပါ။ ဒီအပတ် ဆောက်တာတွေကို အဲဒီမျက်လုံးနဲ့ ပြန်ကြည့်ပါ။
