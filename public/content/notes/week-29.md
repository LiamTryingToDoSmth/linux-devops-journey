# Week 29 Notes — Docker in Depth: Good Dockerfiles
12–18 Jul 2027 · CI/CD & Observability

## Goal
ကိုယ်ပိုင် image ကို **သေးသေး, လုံခြုံ, မြန်မြန် build** ဖြစ်အောင် ဆောက်တတ်အောင် သင်မယ်။ အပတ်ကုန်ရင် — ✅ Dockerfile ကောင်းကောင်း ရေးတတ်, ✅ multi-stage သုံးတတ်, ✅ registry သုံးတတ်, ✅ scan လုပ်တတ်ရမယ်။

> ⚠️ Secret ကို image ထဲ bake မလုပ်ရ — runtime မှာ env/secret store ကနေ ပေးရတယ်။

---

## Lesson 1 — Dockerfile and Layers

### Theory: Dockerfile Instructions
| Instruction | အလုပ် |
|---|---|
| `FROM` | အခြေခံ image |
| `WORKDIR` | အလုပ်လုပ်မယ့် folder |
| `COPY` | file ကူးထည့် |
| `RUN` | build အချိန်မှာ command run |
| `CMD` | container စတဲ့အခါ run မယ့် command |
| `EXPOSE` | port ကြေညာ |
| `USER` | ဘယ် user အဖြစ် run မလဲ |
| `ENV` | environment variable |

Dockerfile က code ပဲ — Git ထဲထား, review လုပ်, အချိန်မရွေး ပြန်ဆောက်လို့ရ။

### Theory: Layers and Cache
Instruction တစ်ခုချင်းက **layer** တစ်ခု။ Layer ပြောင်းရင် သူ့နောက်က layer အကုန် ပြန် build, အရင်ကဟာတွေက **cache** ကနေ ပြန်သုံး။

> **မပြောင်းတာ အရင်, ခဏခဏ ပြောင်းတာ နောက်။**

### Theory: Cache-Friendly Order
```dockerfile
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
```
Code ပဲ ပြင်ရင် npm ci layer က cache ကနေ ရပြီး build က စက္ကန့်ပိုင်း။ အစဉ်ပြောင်းပြန်ဆိုရင် code ပြင်တိုင်း dependency အကုန် ပြန်တင်ရတယ်။

### Theory: .dockerignore
`COPY . .` က .git, node_modules, **.env secret** အထိ ပါသွားနိုင်တယ်။ `.dockerignore` မှာ မထည့်ချင်တာ ရေးထား (.gitignore လိုပဲ)။

```bash
docker build -t lab-app:1.0 .
docker images                    # size ကြည့်
docker history lab-app:1.0       # layer တစ်ခုချင်း size
docker run --rm -p 8080:8080 lab-app:1.0
```
Port သုံးနေပြီးသားဆိုရင် တခြား port ပြောင်းသုံး (8081:8080)။

Real life case — အစဉ်မှားလို့ build ၅ မိနစ် ကြာတာ အစဉ်ပြောင်းလိုက်တော့ ၁၀ စက္ကန့် ဖြစ်သွားတယ်။ နောက်တစ်ယောက် .env ပါသွားလို့ DB password ပေါက်သွားတယ်။

---

## Lesson 2 — Multi-Stage Builds: Small and Safe Images

### Theory: The Problem
Build လုပ်ဖို့ compiler/tool အစုံ လိုတယ်, run ဖို့ ရလဒ်နဲ့ runtime ပဲ လိုတယ်။ တစ်ခုတည်း image မှာ အကုန်ထည့်ရင် ကြီး (GB နဲ့ချီ), deploy နှေး, attack surface ကြီး။

### Theory: Multi-Stage Pattern
```dockerfile
FROM golang:1.22 AS builder
WORKDIR /src
COPY . .
RUN go build -o /app .

FROM alpine:3.20
COPY --from=builder /app /app
USER nobody
CMD ["/app"]
```
Builder stage မှာ build လုပ်, final stage မှာ ရလဒ်ပဲ ကူးယူ။ Build tool တွေ final image မှာ မပါ။

### Theory: Base Image Choice
| Base | အရွယ် | မှတ်ချက် |
|---|---|---|
| ubuntu/debian | ကြီး | tool စုံ |
| alpine | သေး (~5MB) | တချို့ library မကိုက်တတ် |
| distroless | အသေးဆုံး | shell မပါ, debug ခက်, အလုံခြုံဆုံး |
| scratch | အလွတ် | static binary အတွက် |

**လိုသလောက် အသေးဆုံး** ရွေး, version **pin** လုပ် (`node:20-alpine`, `latest` မသုံးရ)။

### Theory: Non-Root User
Container default က root။ `USER appuser` ထည့်ပြီး non-root run ပါ — app အပေါက်ကနေ ဝင်လာရင် ထိခိုက်မှု ကန့်သတ်ထားနိုင်တယ်။ COPY မှာ `--chown` သုံးလို့ရ။

### Theory: Size Checklist
Multi-stage, သေးတဲ့ base, .dockerignore, apt cache ဖျက် (တစ် layer တည်းမှာ), မလိုတဲ့ file မကူး။

```bash
docker build -t lab-app:2.0 .
docker run --rm lab-app:2.0 id     # uid=0(root) မဖြစ်ရ
docker image inspect lab-app:2.0 --format '{{.Size}}'
```

Real life case — 2GB image ကို multi-stage + alpine ပြောင်းလိုက်တော့ 80MB, deploy က မိနစ်ကနေ စက္ကန့်ပိုင်း ဖြစ်သွားတယ်။

---

## Lesson 3 — Registry and Tagging

### Theory: What a Registry Is
Image သိမ်း/မျှဝေတဲ့နေရာ — Docker Hub (public), ECR, ghcr.io (private)။ Workflow: build → tag → push → server က pull → run။ Week 30 CI/CD ရဲ့ အခြေခံ။

### Theory: Tagging Rules
နာမည်ပုံစံ: `registry/username/image:tag` (ဥပမာ `ghcr.io/example/lab-app:2.0`)။
- Tag က version ကို ညွှန်း: `1.0.0`, commit hash `a1b2c3d`
- **Production မှာ `latest` မသုံးရ** — ဘယ် version လဲ မသေချာ, rollback ခက်
- Tag တိုင်းက မပြောင်းတဲ့ version တစ်ခုကို ညွှန်းရမယ်

### Theory: Digest vs Tag
Tag က ရွှေ့လို့ရတဲ့ နာမည်, **digest** (`sha256:...`) က content လက်ဗွေရာ မပြောင်းဘူး။ အတိအကျ version ညွှန်းချင်ရင် digest သုံး။

### Theory: Private vs Public
Public registry ကို push ရင် လူတိုင်း ယူကြည့်လို့ရ — **secret/private code ပါတဲ့ image ကို public မတင်ရ**။

```bash
docker tag lab-app:2.0 ghcr.io/example/lab-app:2.0
docker login ghcr.io
docker push ghcr.io/example/lab-app:2.0
docker pull ghcr.io/example/lab-app:2.0
```
နာမည်မှာ lowercase ပဲ သုံးပါ။ GitHub ဆိုရင် token လိုတတ်တယ် (account password မဟုတ်)။ ရှိပြီးသား layer တွေ push/pull မှာ skip လုပ်လို့ update မြန်တယ်။

Real life case — latest ပဲ သုံးတဲ့ team က ပြဿနာဖြစ်တော့ ဘယ် version run နေလဲ မသိ, rollback လည်း မရ။ Version tag သုံးပြီးနောက် rollback က tag ပြောင်းရုံ ဖြစ်သွားတယ်။

---

## Lesson 4 — Vulnerability Scanning and Image Security

### Theory: Why Scan
Image ထဲက package/library တွေမှာ သိပြီးသား **CVE** ရှိနိုင်တယ်။ Scanner (Trivy, Docker Scout, Grype) က severity အလိုက် report ထုတ်ပေးတယ်။ Base image ဟောင်းလေ CVE များလေ။

### Theory: Reading the Report
CRITICAL/HIGH ကနေ စ, ကိုယ့် app တကယ်သုံးတဲ့ package ဟုတ်လား, fix ရှိလား ကြည့်။ Fix ရှိရင် update + rebuild။ Panic လည်း မဖြစ်, လျစ်လျူလည်း မရှု — ဦးစားပေး စီ။

### Theory: Image Security Checklist
- သေးတဲ့ base + version pin
- Non-root user
- Secret မပါ (.dockerignore + runtime env)
- မလိုတဲ့ package/tool မထည့်
- ပုံမှန် scan + base image update
- Private code ဆိုရင် private registry
- Version/commit tag

### Theory: ARG and ENV Are Not for Secrets
`ARG` က image history ထဲ ကျန်တယ်, `ENV` က image ထဲ မြင်ရတယ် — **နှစ်ခုလုံးနဲ့ secret မပေးရ**။ Secret က runtime မှာ `-e`/secret store ကနေ ပေး။

```bash
trivy image lab-app:2.0
docker scout cves lab-app:2.0
docker run --rm -e APP_ENV=lab lab-app:2.0
```
တကယ့် secret ကို command မှာ တိုက်ရိုက်ရိုက်ရင် shell history ထဲ ကျန်တယ် — env file (Git မထည့်) ဒါမှမဟုတ် secret store သုံး။

Real life case — တစ်နှစ် update မလုပ်တဲ့ image ကို scan လုပ်တော့ CRITICAL CVE ဒါဇင်နဲ့ချီ တွေ့တယ်, base image update + rebuild နဲ့ အများစု ပျောက်သွားတယ်။

---

## Lesson 5 — Guided Lab: Shrink an Image and Prove It

လိုအပ်ချက် — Docker တင်ထားတဲ့ စက်, ရိုးရှင်းတဲ့ app တစ်ခု။ Push က optional, private code ဆိုရင် private registry ပဲ။

### Step 1 — Naive Dockerfile
Full base image, `COPY . .` အရင်, install နောက်။ Build ပြီး size မှတ်။
```bash
docker build -t lab-app:naive . && docker images lab-app
```

### Step 2 — Fix Cache Order and .dockerignore
Dependency file အရင် copy + install, code နောက်မှ copy။ `.dockerignore` ဆောက် (.git, node_modules, .env)။ Code ပြင်ပြီး build time နှိုင်းကြည့်။
```bash
time docker build -t lab-app:cached .
```

### Step 3 — Multi-Stage, Alpine, Non-Root
Builder/final stage ခွဲ, alpine final, USER ထည့်, version pin။ App အလုပ်လုပ်လား, `id` နဲ့ non-root စစ်။
```bash
docker build -t lab-app:final . && docker images lab-app
docker run --rm lab-app:final id
```

### Step 4 — Scan and Tag
```bash
trivy image lab-app:final
docker tag lab-app:final ghcr.io/example/lab-app:2.0
```
Naive နဲ့ CVE အရေအတွက် နှိုင်း။ Push လုပ်ချင်ရင် secret မပါတာ အရင်စစ်။

### Step 5 — Report and Commit
Size (naive vs final), build time, CVE အရေအတွက် မှတ်စုရေး, commit လုပ်။
```bash
git add . && git commit -m "week 29 dockerfile lab" && git push
```

---

## Exam Cases
> Case 1: Docker image က 2GB ဖြစ်နေပြီး deploy နှေးတယ်။ ဘယ်လို လျှော့မလဲ?

`docker history` နဲ့ အကြီးဆုံး layer ရှာ, multi-stage, alpine/distroless, .dockerignore, မလိုတဲ့ package ဖယ်, cache အစဉ် ပြင်။ Size သေးရင် deploy/pull/rollback မြန်တာ ထည့်ပြော။

> Case 2: image ထဲမှာ .env secret ပါသွားတာ တွေ့တယ်, push လည်း လုပ်ပြီးပြီ။ ဘာလုပ်မလဲ?

Secret rotate, image registry က ဖျက်, .dockerignore ပြင်, rebuild + scan, secret ကို runtime မှာ ပေးတဲ့ ပုံစံ ပြောင်း။

> Case 3: code တစ်ကြောင်း ပြင်တိုင်း build ၅ မိနစ် ကြာတယ်။ ဘာကြောင့်လဲ, ဘယ်လို ပြင်မလဲ?

Layer cache အစဉ် — dependency file အရင် copy + install, code နောက်မှ copy။

---

## Cheat Sheet
```bash
docker build -t lab-app:1.0 .                  # image ဆောက်
docker images                                  # size ကြည့်
docker history lab-app:1.0                     # layer တစ်ခုချင်း size
docker run --rm -p 8080:8080 lab-app:1.0       # run + port ထုတ်
docker run --rm lab-app:2.0 id                 # non-root စစ်
docker tag lab-app:2.0 ghcr.io/example/lab-app:2.0
docker login ghcr.io && docker push ghcr.io/example/lab-app:2.0
docker pull ghcr.io/example/lab-app:2.0
trivy image lab-app:2.0                        # CVE scan
```
- မပြောင်းတာ အရင်, ခဏခဏ ပြောင်းတာ နောက် (layer cache)
- Multi-stage = build tool က builder မှာပဲ ကျန်, final သေးပြီး လုံခြုံ
- Non-root USER, version pin, latest မသုံးရ (production)
- Secret က runtime ပဲ — ARG/ENV/image ထဲ မထည့်ရ
- Tag = version, digest = content လက်ဗွေရာ

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Containers and Kubernetes — There Is No Magic](#/deep/containers-kubernetes)** — Container ဆိုတာ process တစ်ခုကို namespace/cgroup နဲ့ ခြံခတ်ထားတာပါ၊ VM အသေးစားမဟုတ်ဘူး။ Kubernetes ကလည်း reconciliation loop တစ်ခုပဲ — desired state နဲ့ actual state ကွာဟချက်ကို အမြဲပိတ်နေတာ။
