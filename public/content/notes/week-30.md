# Week 30 Notes — The Full CI/CD Pipeline
19–25 Jul 2027 · CI/CD & Observability

## Goal
Code push လိုက်တာနဲ့ test → deploy အလိုအလျောက် ဖြစ်အောင် လုပ်မယ်။ အပတ်ကုန်ရင် — ✅ pipeline အဆင့်တွေ ရှင်းပြတတ်၊ ✅ GitHub Actions workflow ရေးတတ်၊ ✅ environment ခွဲပြီး production approval ခံတတ်၊ ✅ rollback လုပ်တတ်ရမယ်။

> ⚠️ Safety rule — Lab က ကိုယ့်ကွန်ပျူတာ + GitHub + **$1 lab VPS** (deploy target) မှာပဲ လုပ်ပါ။ Production ကို ဒီအပတ် မထိရ။ Secret တွေကို file/notes ထဲ လုံးဝ မရေးရ — GitHub Secrets ပဲ သုံးပါ။

---

## Lesson 1 — Pipeline Design: Build, Test, Deploy

**CI/CD ဆိုတာ ဘာလဲ။** CI (Continuous Integration) ဆိုတာ code အသစ် push တိုင်း အလိုအလျောက် build လုပ်ပြီး test run တာပဲ။ CD (Continuous Delivery/Deployment) ဆိုတာ test အောင်တဲ့ version ကို server ပေါ် အလိုအလျောက် (ဒါမှမဟုတ် ခလုတ်တစ်ချက်နှိပ်ရုံနဲ့) တင်တာပဲ။ အရင်အပတ်တွေမှာ GitHub Actions ရဲ့ အခြေခံကို ထိခဲ့တယ် — ဒီအပတ်မှာ အဲဒါကို **pipeline အပြည့်** အဖြစ် ဆက်စပ်မယ်။

**Pipeline အဆင့်တွေ အစဉ်လိုက်** — (1) Checkout: code ကို runner ပေါ် ယူ၊ (2) Build: Docker image ဆောက် ဒါမှမဟုတ် app compile လုပ်၊ (3) Test: unit test + lint run၊ (4) Push: image ကို registry တင် (tag = git commit SHA)၊ (5) Deploy: server က image အသစ်ကို ဆွဲပြီး restart လုပ်၊ (6) Verify: health check နဲ့ အသက်ရှင်လား စစ်။ အဆင့်တစ်ခု fail ရင် နောက်အဆင့်တွေ **မဆက်ဘူး** — ဒါက pipeline ရဲ့ အရေးကြီးဆုံး စည်းကမ်းပဲ။ Test fail တဲ့ code က production ကို ဘယ်တော့မှ မရောက်ဘူး။

**Fail fast ဆိုတဲ့ သဘော** — မြန်ပြီး စျေးသက်သာတဲ့ စစ်ဆေးမှုတွေကို အရင်ထား (lint စက္ကန့်ပိုင်း)၊ နှေးတာတွေကို နောက်မှ (integration test မိနစ်များ)။ ဒါမှ အမှားရှိရင် မြန်မြန်သိပြီး runner မိနစ် မကုန်ဘူး။ GitHub Actions free tier က public repo ဆိုရင် အကန့်အသတ်မရှိနီးပါး၊ private repo ဆိုရင် လစဉ် free minutes ရှိတယ် — မလိုအပ်ဘဲ နှေးတဲ့ job တွေ မထည့်ပါနဲ့။

**Artifact ဆိုတာ** pipeline က ထုတ်တဲ့ ပစ္စည်း — Docker image၊ zip file၊ binary စသဖြင့်။ အရေးကြီးတာ — **build တစ်ခါပဲ လုပ်၊ အဲဒီ artifact တစ်ခုတည်းကိုပဲ environment တိုင်းမှာ သုံး။** Staging မှာ test အောင်တဲ့ image အတိအကျကိုပဲ production တင်ရမယ်၊ production အတွက် ပြန် build လုပ်ရင် test မစစ်ရသေးတဲ့ ပစ္စည်း ဖြစ်သွားတယ်။ Tag ကို `latest` တစ်ခုတည်း မသုံးဘဲ commit SHA ပါ ထည့်ပါ (ဥပမာ `myapp:abc1234`) — ဘယ် code က ဘယ် image လဲ အတိအကျ ပြန်ရှာလို့ရတယ်။

**Pipeline က code ပဲ** — workflow file (`.github/workflows/ci.yml`) က repo ထဲမှာ ရှိပြီး version control အောက်မှာ ရှိတယ်။ Pipeline ပြောင်းချင်ရင် pull request နဲ့ review လုပ်လို့ရတယ်။ ဒါကို **pipeline as code** လို့ ခေါ်တယ်။ ကိုယ်က Workers Builds auto-deploy ကို သုံးဖူးတယ် — သဘောတရား အတူတူပဲ၊ ဒါပေမယ့် GitHub Actions မှာ အဆင့်တိုင်းကို ကိုယ်တိုင် ထိန်းချုပ်လို့ရတယ်။

Real life case — Real life case — developer တစ်ယောက်က Friday ညနေ code push လိုက်တယ်၊ test မရှိဘဲ တိုက်ရိုက် production ရောက်သွားပြီး site ပျက်တယ်၊ weekend တစ်ခုလုံး ပြင်ရတယ်။ Pipeline ရှိခဲ့ရင် test fail တာနဲ့ deploy ရပ်သွားပြီး production က အဟောင်းအတိုင်း ဆက်ရှိနေမှာ။ Pipeline ဆိုတာ မြန်အောင်လုပ်တာတင် မဟုတ်ဘူး — **အမှားကို production မရောက်ခင် ဖမ်းတာ** ပဲ။

### Commands and Tasks

```bash
mkdir -p .github/workflows
```
ကိုယ့်ကွန်ပျူတာမှာ (lab server မဟုတ်ဘူး) repo folder ထဲမှာ workflow folder ဆောက်တယ်။ Expected: error မရှိ၊ folder ပေါ်လာတယ်။ Common failure: repo root မဟုတ်တဲ့နေရာမှာ ဆောက်မိရင် GitHub က workflow ကို မမြင်ဘူး — `.github` က repo အပေါ်ဆုံးမှာ ရှိရမယ်။

- `mkdir -p` — folder ဆောက်၊ ရှိပြီးသားဆိုလည်း error မပြ
- `.github/workflows` — GitHub Actions workflow file တွေ ထားတဲ့နေရာ

```bash
git switch -c feature/pipeline
```
Pipeline ကို branch အသစ်မှာ အရင်စမ်းတယ်၊ main ကို တိုက်ရိုက် မထိဘူး။ Expected: `Switched to a new branch 'feature/pipeline'`။ Common failure: branch ရှိနေပြီးသားဆိုရင် `git switch feature/pipeline` လို့ ရိုက်ပါ။

- `git switch -c` — branch အသစ် ဆောက်ပြီး ပြောင်း
- `feature/pipeline` — branch နာမည် (ဥပမာ)

```bash
git add .github/workflows/ci.yml && git commit -m "add CI pipeline"
```
Workflow file ကို commit လုပ်တယ်။ Expected: commit hash ထွက်လာတယ်။ Common failure: file နာမည် `.yml` ဒါမှမဟုတ် `.yaml` မဟုတ်ရင် GitHub က လျစ်လျူရှုတယ်။

- `git add ...` — file ကို staging တင်
- `git commit -m` — message နဲ့ commit လုပ်

```bash
git push -u origin feature/pipeline
```
Branch ကို GitHub တင်တယ် — push လိုက်တာနဲ့ Actions tab မှာ workflow run စနေတာ မြင်ရမယ်။ Expected: remote ကနေ PR link ပါတဲ့ message ပြန်လာတယ်။ Common failure: SSH key မချိတ်ထားရင် permission denied — Week 1 က SSH setup ကို ပြန်စစ်ပါ။

- `git push` — GitHub ပေါ် တင်
- `-u origin feature/pipeline` — ဒီ branch ကို origin နဲ့ ချိတ်ထား

---

## Lesson 2 — GitHub Actions: Jobs, Steps, Secrets

**Prerequisite အရင် စစ်ပါ** — (1) GitHub account ရှိရမယ်၊ (2) ကိုယ့်ကွန်ပျူတာမှာ Git install လုပ်ထားပြီး SSH key ကို GitHub နဲ့ ချိတ်ထားရမယ် (Week 1)၊ (3) စမ်းဖို့ repo တစ်ခု (ဥပမာ `pipeline-lab`) ဆောက်ထားရမယ်။ ဒါတွေ မရှိသေးရင် ဒီ module မစခင် အရင် လုပ်ပါ။ Workflow က GitHub ရဲ့ runner (cloud VM အသေး) ပေါ်မှာ run တယ် — ကိုယ့် lab server ပေါ် မဟုတ်ဘူး၊ ဒါကြောင့် lab server ကို မထိခိုက်ဘူး။

**Workflow file ဖွဲ့စည်းပုံ** — `name` (နာမည်)၊ `on` (ဘယ်အချိန် run မလဲ — push၊ pull_request စသဖြင့်)၊ `jobs` (အလုပ်အုပ်စုတွေ)။ Job တစ်ခုက runner တစ်ခုပေါ်မှာ run ပြီး `steps` အများကြီး ပါတယ်။ Step တစ်ခုက `uses:` (သူများရေးထားတဲ့ action သုံး) ဒါမှမဟုတ် `run:` (shell command run) ဖြစ်တယ်။ Job တွေက default အနေနဲ့ parallel run တယ် — အစဉ်လိုချင်ရင် `needs:` နဲ့ ချိတ်ရတယ် (deploy job က test job ကို needs လုပ်ထားမှ test အောင်မှ deploy လုပ်တယ်)။

**Secrets ကိုင်တွယ်နည်း** — deploy လုပ်ဖို့ server SSH key ဒါမှမဟုတ် registry password လိုတယ်။ ဒါတွေကို workflow file ထဲ **လုံးဝ မရေးရ** (repo ကို မြင်တဲ့သူ အကုန် မြင်သွားမယ်)။ GitHub repo → Settings → Secrets and variables → Actions → New repository secret မှာ ထည့်ပြီး workflow ထဲမှာ `${{ secrets.DEPLOY_KEY }}` လို့ ခေါ်သုံးတယ်။ Log ထဲမှာ secret တန်ဖိုး ပေါ်လာရင် GitHub က အလိုအလျောက် `***` နဲ့ ဖုံးပေးတယ်။ စည်းကမ်း — **secret ကို echo မလုပ်ရ၊ file ထဲ commit မလုပ်ရ။**

**Environment variable နဲ့ secret ကွာခြားချက်** — variable က လျှို့ဝှက်စရာ မလိုတဲ့ တန်ဖိုး (ဥပမာ `APP_ENV=staging`)၊ secret က လျှို့ဝှက်ရမယ့်ဟာ (password၊ key)။ နှစ်ခုလုံး Settings ထဲမှာ ထားလို့ရတယ်။ Workflow ထဲမှာ `env:` အောက်မှာ ထားတဲ့ တန်ဖိုးတွေက log မှာ မြင်ရတယ် — အဲဒီထဲ secret မထည့်ပါနဲ့။

**Runner က တစ်ခါသုံး** — job ပြီးတာနဲ့ runner VM က ပျက်သွားတယ်၊ file တွေ မကျန်ဘူး။ ဒါကြောင့် job တစ်ခုက ဆောက်တဲ့ artifact ကို နောက် job သုံးချင်ရင် registry တင်တာ ဒါမှမဟုတ် `actions/upload-artifact` နဲ့ သိမ်းတာ လုပ်ရတယ်။ Cache (`actions/cache`) သုံးရင် dependency တွေ ပြန် download မလုပ်ရဘဲ build မြန်တယ် — ဒါပေမယ့် cache ကြောင့် ထူးဆန်းတဲ့ bug ဖြစ်တတ်လို့ အရင် cache မပါဘဲ အလုပ်လုပ်အောင် လုပ်ပါ။

Real life case — Real life case — developer က deploy SSH key ကို workflow file ထဲ တိုက်ရိုက် ရေးပြီး public repo တင်မိတယ်။ Bot တွေက မိနစ်ပိုင်းအတွင်း key ကို တွေ့ပြီး server ထဲ ဝင်သွားတယ်။ Secret ကို file ထဲ ရေးတာက အိမ်သော့ကို တံခါးပေါ် ကပ်ထားတာနဲ့ အတူတူပဲ။ GitHub Secrets သုံးပါ၊ key ပေါက်သွားရင် ချက်ချင်း revoke လုပ်ပြီး အသစ် ထုတ်ပါ — history ထဲက ဖျက်ရုံနဲ့ မလုံလောက်ဘူး။

### Commands and Tasks

```bash
name: CI
on:
  push:
    branches: [main]
  pull_request:
```
Workflow file ရဲ့ အပေါ်ပိုင်း — main ကို push လုပ်ရင် ဒါမှမဟုတ် PR ဖွင့်ရင် run မယ်။ ဒါက terminal command မဟုတ်ဘူး၊ `.github/workflows/ci.yml` file ထဲ ရေးရတဲ့ YAML ပဲ။ Common failure: YAML indentation (space အရေအတွက်) မှားရင် workflow က လုံးဝ မစ ဘဲ Actions tab မှာ error ပြတယ် — tab မသုံးရ၊ space ပဲ သုံးပါ။

- `name: CI` — workflow နာမည်
- `on:` — ဘယ်အချိန် run မလဲ (trigger)
- `push / pull_request` — trigger အမျိုးအစား

```bash
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: echo "running tests"
```
Test job — Ubuntu runner ပေါ်မှာ code ယူပြီး command run တယ်။ Expected: Actions tab မှာ job အစိမ်းရောင် အောင်တယ်။ Common failure: `uses:` action version မရှိရင် job fail တယ် — version ကို အတိအကျ ရေးပါ။

- `runs-on:` — ဘယ် runner ပေါ် run မလဲ
- `uses: actions/checkout@v4` — code ကို runner ပေါ် ယူတဲ့ action
- `run:` — shell command

```bash
  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - run: echo "deploying ${{ secrets.DEPLOY_HOST }}"
```
Deploy job က test job အောင်မှ run တယ် (`needs: test`)။ Secret ကို ဒီလို ခေါ်သုံးတယ် — တကယ့် secret တန်ဖိုးကို echo လုပ်တာ မလုပ်ပါနဲ့၊ ဒါက ဥပမာ ပုံစံပြတာပဲ။ Common failure: `needs` မထည့်ရင် deploy က test မပြီးခင် parallel run သွားနိုင်တယ်။

- `needs: test` — test အောင်မှ ဒီ job စ
- `${{ secrets.X }}` — GitHub Secrets ကနေ တန်ဖိုးယူ

```bash
gh run list --limit 5
```
GitHub CLI (`gh`) နဲ့ နောက်ဆုံး workflow run တွေ ကြည့်တယ် — ကိုယ့်ကွန်ပျူတာမှာ run ရတယ်။ Prerequisite: `gh` install လုပ်ပြီး `gh auth login` နဲ့ account ချိတ်ထားရမယ်။ Expected: run စာရင်း status နဲ့တကွ။ Common failure: `gh: command not found` ဆိုရင် browser မှာ Actions tab ကိုပဲ ကြည့်ပါ — လုံလောက်တယ်။

- `gh run list` — workflow run စာရင်း
- `--limit 5` — နောက်ဆုံး ၅ ခုပဲ

---

## Lesson 3 — Environments: Dev, Staging, Production

**Environment သုံးခု ဘာကြောင့် ခွဲလဲ** — Dev က ကိုယ့်ကွန်ပျူတာ ဒါမှမဟုတ် lab server၊ စမ်းချင်သလို စမ်းလို့ရတယ်။ Staging က production နဲ့ အတတ်နိုင်ဆုံး တူအောင် ဆောက်ထားတဲ့ စမ်းသပ်နေရာ — user အစစ် မရှိဘူး။ Production က user အစစ်တွေ သုံးနေတဲ့နေရာ — ဒီကို ထိရင် သတိအကြီးဆုံး ထားရတယ်။ Staging မှာ အောင်မှ production တင်တာက **အမှားကို user မမြင်ခင် ဖမ်းတာ** ပဲ။

**Config က environment အလိုက် ကွာတယ်၊ code က မကွာဘူး။** Database address၊ API key၊ domain name တွေက environment variable ကနေ ယူရတယ် (Week 35 ConfigMap မှာ ပြန်တွေ့မယ်)။ Code ထဲမှာ `if staging then...` လို့ ခွဲရေးရင် staging မှာ စမ်းတာနဲ့ production မှာ run တာ မတူတော့ဘူး — စမ်းထားတာ အလကား ဖြစ်သွားတယ်။ **Image တစ်ခုတည်း + config မတူတာ** က မှန်တဲ့ ပုံစံပဲ။

**Production deploy ကို approval ခံပါ။** GitHub မှာ repo Settings → Environments → production ဆိုပြီး environment ဆောက်ပြီး Required reviewers ထည့်လို့ရတယ်။ Workflow မှာ `environment: production` လို့ ရေးထားတဲ့ job က လူတစ်ယောက် approve မလုပ်မချင်း စောင့်နေတယ်။ ဒါက Friday ညနေ မတော်တဆ deploy မိတာမျိုး ကာကွယ်တယ်။ တစ်ယောက်တည်း လုပ်နေရင်တောင် approval က "တကယ် တင်မှာလား" ဆိုတဲ့ တစ်ချက် စဉ်းစားချိန် ပေးတယ်။

**Branch နဲ့ environment ဆက်စပ်ပုံ** — ပုံမှန် ပုံစံက PR ဖွင့်ရင် test run၊ main ကို merge ရင် staging အလိုအလျောက် deploy၊ production ကို manual approval နဲ့ deploy။ `workflow_dispatch` trigger ထည့်ရင် Actions tab ကနေ ခလုတ်နှိပ်ပြီး manual run လို့လည်း ရတယ်။ အရေးကြီးတာ — **production deploy က ရည်ရွယ်ချက်ရှိရှိ လုပ်တဲ့ လုပ်ရပ် ဖြစ်ရမယ်၊ မတော်တဆ ဖြစ်တာ မဖြစ်ရ။**

**ကုန်ကျစရိတ် သတိ** — staging server က production လောက် ကြီးစရာ မလိုဘူး။ Lab အတွက်ဆိုရင် $1 lab VPS ပေါ်မှာ Docker container နှစ်ခု (staging port 8081၊ production-simulation port 8082) ခွဲပြီး လေ့ကျင့်လို့ရတယ် — ပိုက်ဆံ အပို မကုန်ဘူး။ Cloud မှာ staging အတွက် သီးခြား VM ဆောက်ရင် လစဉ် ကုန်ကျစရိတ် ရှိတယ် — မလိုရင် မဆောက်ပါနဲ့၊ ဆောက်ပြီးရင် မသုံးတော့ရင် ဖျက်ဖို့ မမေ့ပါနဲ့။

Real life case — Real life case — အဖွဲ့တစ်ခုက staging မရှိဘဲ တိုက်ရိုက် production deploy လုပ်တယ်။ Database migration အသစ်က production data နဲ့ မကိုက်ဘဲ site ပျက်တယ်။ Staging မှာ production နဲ့ တူတဲ့ data ပုံစံနဲ့ အရင် စမ်းခဲ့ရင် ဒီအမှားကို user မထိခင် တွေ့ခဲ့မှာ။ Staging ဆိုတာ အပိုအလုပ် မဟုတ်ဘူး — **insurance** ပဲ။

### Commands and Tasks

```bash
on:
  workflow_dispatch:
```
Manual trigger — Actions tab မှာ Run workflow ခလုတ် ပေါ်လာတယ်။ Production deploy လို ရည်ရွယ်ချက်ရှိရှိ လုပ်ရမယ့် job အတွက် သုံးတယ်။ Common failure: ဒီ trigger က default branch ပေါ်က workflow မှာပဲ ခလုတ် ပေါ်တယ်။

- `workflow_dispatch` — လက်နဲ့ ခလုတ်နှိပ်ပြီး run

```bash
  deploy-prod:
    environment: production
    runs-on: ubuntu-latest
```
Job ကို production environment နဲ့ ချိတ်တယ် — Settings မှာ required reviewer ထားရင် approval စောင့်မယ်။ Expected: Actions tab မှာ job က Waiting အခြေအနေနဲ့ ရပ်နေပြီး approve လုပ်မှ ဆက်သွားတယ်။ Common failure: environment ကို Settings မှာ အရင် မဆောက်ထားရင် approval မစောင့်ဘဲ တန်းသွားနိုင်တယ်။

- `environment: production` — ဒီ job က production environment သုံး

```bash
docker run -d --name staging -p 8081:80 myapp:abc1234
```
Lab server ပေါ်မှာ staging container ကို port 8081 နဲ့ စတယ် (myapp:abc1234 က ဥပမာ image tag)။ Expected: container ID ထွက်ပြီး `curl localhost:8081` က အဖြေ ပြန်တယ်။ Common failure: port 8081 သုံးနေပြီးသားဆိုရင် `docker ps` နဲ့ စစ်ပြီး တခြား port ရွေးပါ။

- `docker run -d` — background မှာ container စ
- `--name staging` — နာမည် ပေး
- `-p 8081:80` — server port 8081 → container port 80

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:8081/health
```
Health check — staging က အသက်ရှင်လား စစ်တယ်။ Expected: `200`။ Common failure: `000` ထွက်ရင် container မတက်သေးတာ ဒါမှမဟုတ် port မှားနေတာ — `docker logs staging` ကြည့်ပါ။ Deploy ပြီးတိုင်း ဒီ check ကို pipeline ထဲ ထည့်ထားပါ။

- `curl -s` — တိတ်တိတ်လေး တောင်းပါ
- `-w "%{http_code}"` — status code ပဲ ပြပါ
- `/health` — app ရဲ့ health endpoint

---

## Lesson 4 — Rollback: Always Keep a Way Back

**Rollback ဆိုတာ** version အသစ် ပြဿနာရှိရင် အရင် version ကောင်းကို ပြန်ချတာပဲ။ Deploy တိုင်းမှာ မေးရမယ့် မေးခွန်း — **"ဒါ ပျက်သွားရင် ဘယ်လို ပြန်လှည့်မလဲ၊ ဘယ်လောက် ကြာမလဲ?"** အဖြေ မရှိရင် deploy မလုပ်သင့်သေးဘူး။ Image tag ကို SHA နဲ့ ထားတာက ဒီအတွက်ပဲ — rollback ဆိုတာ tag အဟောင်း (`myapp:abc1234`) ကို ပြန်ညွှန်းပြီး restart လုပ်ရုံပဲ၊ မိနစ်ပိုင်းအတွင်း ပြီးတယ်။

**Rollback vs fix forward** — ပြဿနာ တွေ့ရင် ရွေးစရာ နှစ်ခု ရှိတယ်။ Rollback က မြန်တယ်၊ သိပြီးသား ကောင်းတဲ့ အခြေအနေကို ပြန်ရောက်တယ်။ Fix forward (အမှားကို ပြင်ပြီး version အသစ် တင်) က အချိန်ပိုကြာပြီး အသစ်မှာ အမှားအသစ် ပါလာနိုင်တယ်။ စည်းကမ်း — **user ထိခိုက်နေရင် အရင် rollback လုပ်၊ ပြီးမှ အေးအေးဆေးဆေး ပြင်။** Fix က သေးပြီး သေချာရင် fix forward လည်း ရတယ် — ဒါပေမယ့် ဆုံးဖြတ်ချက်က data ပေါ် မူတည်ရမယ် (error rate ဘယ်လောက်၊ user ဘယ်နှစ်ယောက် ထိလဲ)။

**Database migration က rollback ရဲ့ ခက်တဲ့ အပိုင်း။** Code ကို ပြန်ချလို့ရပေမယ့် database schema ပြောင်းထားတာ (column ဖျက်တာ) ကို ပြန်လှည့်ဖို့ ခက်တယ်၊ data ဆုံးနိုင်တယ်။ ဒါကြောင့် migration ကို **backward compatible** ဖြစ်အောင် ရေးရတယ် — column အသစ် ထည့်တာ အရင် (code အဟောင်းလည်း အလုပ်လုပ်တယ်)၊ code အသစ် တင်၊ နောက်မှ column အဟောင်း ဖျက်။ တစ်ဆင့်တည်းမှာ အကုန် ပြောင်းရင် rollback လမ်း ပိတ်သွားတယ်။

**Deploy မလုပ်ခင် checklist** — (1) လက်ရှိ production version tag ကို မှတ်ထား၊ (2) rollback command ကို အဆင်သင့် ရေးထား၊ (3) health check endpoint အလုပ်လုပ်လား စစ်၊ (4) deploy ပြီးရင် ဘာတွေ ကြည့်မလဲ (error log၊ response time) ဆုံးဖြတ်ထား။ ဒါကို pipeline ထဲမှာ အလိုအလျောက် လုပ်လို့ရတယ် — deploy step မတိုင်ခင် လက်ရှိ tag ကို သိမ်း၊ health check fail ရင် အလိုအလျောက် rollback။

**Git revert vs git reset** — main branch ပေါ်က အမှား commit ကို ပြန်လှည့်ချင်ရင် `git revert <commit>` သုံးပါ — အမှားကို ဖျက်တဲ့ commit အသစ် တစ်ခု ဆောက်ပေးပြီး history ကို မဖျက်ဘူး၊ pipeline က အဲဒီ commit ကနေ version ကောင်း ပြန် deploy လုပ်တယ်။ `git reset --hard` + force push က history ကို ပြန်ရေးတာမို့ အဖွဲ့နဲ့ လုပ်နေရင် ပြဿနာ ကြီးတယ် — main ပေါ်မှာ မသုံးပါနဲ့။

Real life case — Real life case — deploy အသစ်တင်ပြီး ၅ မိနစ်မှာ error rate က 0.1% ကနေ 15% တက်သွားတယ်။ အဖွဲ့က ချက်ချင်း rollback လုပ်တယ် (၃ မိနစ် ကြာတယ်)၊ user ထိခိုက်မှု ရပ်သွားတယ်။ ပြီးမှ log ကြည့်ပြီး အမှားကို အေးဆေး ရှာတယ် — config variable နာမည် မှားနေတာ တွေ့တယ်။ Rollback မရှိခဲ့ရင် user တွေ ပျက်နေတဲ့ site ကို နာရီချီ သုံးနေရမှာ။ **အရင် မီးငြှိမ်း၊ ပြီးမှ အကြောင်းရှာ။**

### Commands and Tasks

```bash
docker ps --format "{{.Names}} {{.Image}}"
```
လက်ရှိ run နေတဲ့ container နဲ့ image tag ကို ကြည့်တယ် — deploy မလုပ်ခင် ဒီ tag ကို မှတ်ထားပါ၊ ဒါက rollback target ပဲ။ Expected: `app myapp:abc1234` လိုမျိုး။ Common failure: tag က latest ဖြစ်နေရင် ဘယ် version လဲ မသိတော့ဘူး — SHA tag သုံးတဲ့ အကြောင်း ဒါပဲ။

- `docker ps` — run နေတဲ့ container စာရင်း
- `--format` — နာမည်နဲ့ image ပဲ ပြပါ

```bash
docker pull registry.example.com/myapp:abc1234
```
အရင် version image ကို registry ကနေ ဆွဲတယ် (registry.example.com က ဥပမာ)။ Expected: image layer တွေ download ဖြစ်တယ် ဒါမှမဟုတ် ရှိပြီးသားဆိုရင် မြန်တယ်။ Common failure: tag မှားရိုက်ရင် manifest unknown error — tag ကို deploy မှတ်တမ်းကနေ copy ကူးပါ။

- `docker pull` — registry ကနေ image ဆွဲ
- `myapp:abc1234` — အရင် version tag (ဥပမာ)

```bash
docker stop app && docker rm app && docker run -d --name app -p 8080:80 registry.example.com/myapp:abc1234
```
Rollback လုပ်တာ — လက်ရှိ container ရပ်၊ ဖျက်၊ အရင် image နဲ့ ပြန်စ။ Expected: container အသစ် တက်လာပြီး health check 200 ပြန်တယ်။ Common failure: `docker rm` မလုပ်ဘဲ run ရင် နာမည် ထပ်နေလို့ error — stop → rm → run အစဉ်ကို မှတ်ထားပါ။

- `docker stop app` — လက်ရှိ container ရပ်
- `docker rm app` — container ဖျက် (image မပျက်ဘူး)
- `docker run -d ...:abc1234` — အရင် version နဲ့ ပြန်စ

```bash
git revert HEAD --no-edit
```
နောက်ဆုံး commit ကို ပြန်လှည့်တဲ့ commit အသစ် ဆောက်တယ်။ Expected: revert commit တစ်ခု ပေါ်လာတယ်၊ push လိုက်ရင် pipeline က version ကောင်း ပြန် deploy လုပ်မယ်။ Common failure: conflict ဖြစ်ရင် file ကို လက်နဲ့ ပြင်ပြီး `git revert --continue` လုပ်ပါ။

- `git revert HEAD` — နောက်ဆုံး commit ကို ပြန်လှည့်
- `--no-edit` — message ကို default အတိုင်း ထား

---

## Lesson 5 — Guided Lab: Build the Full Pipeline

ဒီ lab မှာ **pipeline အပြည့်** ဆောက်မယ် — push → test → image build → registry push → lab server deploy → health check။ လိုအပ်တာ — GitHub account၊ ကိုယ့်ကွန်ပျူတာမှာ Git + SSH key ချိတ်ထားတာ၊ $1 lab VPS (deploy target အဖြစ်)၊ Docker က lab server ပေါ်မှာ တင်ထားတာ (အရင်အပတ်တွေ)။ **ကုန်ကျစရိတ် သတိ** — GitHub Actions က private repo ဆိုရင် လစဉ် free minutes ရှိတယ်၊ ဒီ lab က မိနစ်အနည်းငယ်ပဲ ကုန်တယ်။ Registry အတွက် GitHub Container Registry (ghcr.io) ကို သုံးမယ် — GitHub account နဲ့ပဲ ရတယ်၊ အပို account မလိုဘူး။

**Step 1 — Repo ဆောက်။** GitHub မှာ `pipeline-lab` ဆိုတဲ့ repo အသစ် ဆောက်ပါ (private ရတယ်)။ ကိုယ့်ကွန်ပျူတာမှာ clone လုပ်ပြီး Week 29 က multi-stage Dockerfile နဲ့ app အသေးလေး (health endpoint ပါတဲ့) ထည့်ပါ။ Test အဖြစ် `curl` နဲ့ health စစ်တဲ့ script အသေးလေး ရေးထားပါ — တကယ့် unit test မဟုတ်သေးပေမယ့် pipeline အဆင့် အလုပ်လုပ်တာ မြင်ရဖို့ လုံလောက်တယ်။

**Step 2 — Workflow ရေးပြီး secrets ထည့်။** `.github/workflows/ci.yml` မှာ test job နဲ့ build-push job ရေးပါ။ Image tag ကို `${{ github.sha }}` သုံးပါ။ Deploy အတွက် lab server SSH key ကို **deploy-only key အသစ်** ထုတ်ပြီး (ကိုယ့် main key မသုံးရ) public key ကို lab server `authorized_keys` ထဲ ထည့်၊ private key ကို GitHub Secrets ထဲ `DEPLOY_KEY` အဖြစ် ထည့်ပါ။ Server IP ကိုလည်း secret အဖြစ် ထည့်ပါ (ဥပမာ ပုံစံက 203.0.113.10 လိုမျိုး — တကယ့် IP ကို file ထဲ မရေးရ)။

**Step 3 — Push ပြီး ကြည့်။** Main ကို push လိုက်ပြီး Actions tab မှာ job တွေ အစဉ်လိုက် run တာ ကြည့်ပါ။ Fail ရင် log ကို ဖတ်ပါ — error message က ဘယ်အဆင့်မှာ ဘာမှားလဲ ပြောပြတယ်။ **တမင် test ကို fail အောင် လုပ်ကြည့်ပါ** (health script ကို ဖျက်ပြီး push) — deploy job က မစ ဘဲ ရပ်သွားတာ မြင်ရမယ်။ ဒါက pipeline ရဲ့ ကာကွယ်မှု အလုပ်လုပ်တာ သက်သေပဲ။ ပြီးရင် ပြင်ပြီး ပြန် push ပါ။

**Step 4 — Rollback လေ့ကျင့်။** Version အသစ် တစ်ခု deploy လုပ်ပြီး အရင် tag နဲ့ Module 4 က command တွေသုံးပြီး rollback လုပ်ကြည့်ပါ။ Health check 200 ပြန်လာတာ အတည်ပြုပါ။ နောက်ဆုံးမှာ lab ရလဒ်ကို linux-notes repo ထဲ commit လုပ်ပါ — pipeline diagram ကို စာနဲ့ ရေးပါ၊ ဘယ်အဆင့်က ဘာလုပ်လဲ ကိုယ့်စကားနဲ့ ရှင်းပြပါ။ **Secret တန်ဖိုးတွေ notes ထဲ လုံးဝ မထည့်ရ။**

Real life case — Real life case — ဒီ lab က ကိုယ့် VPN subscription service အတွက် တကယ် သုံးလို့ရတဲ့ ပုံစံပဲ။ အခု လက်နဲ့ deploy လုပ်နေရတာကို pipeline က အလိုအလျောက် လုပ်ပေးပြီး test fail ရင် production ကို မထိဘူး။ ဒါပေမယ့် သတိ — **production pipeline ကို lab မှာ အရင် ကျွမ်းမှ တင်ပါ**၊ production server ကို deploy key ပေးတာက အခွင့်အရေး ကြီးတယ်၊ key ကို deploy-only ဖြစ်အောင် ကန့်သတ်ထားပါ။

### Commands and Tasks

```bash
git clone git@github.com:YOURNAME/pipeline-lab.git && cd pipeline-lab
```
Repo ကို ကိုယ့်ကွန်ပျူတာပေါ် ယူတယ် (YOURNAME ကို ကိုယ့် GitHub username နဲ့ အစားထိုးပါ)။ Expected: folder ပေါ်လာပြီး အထဲ ဝင်သွားတယ်။ Common failure: permission denied ဆိုရင် SSH key က GitHub နဲ့ မချိတ်ရသေးဘူး — Week 1 setup ပြန်စစ်ပါ။

- `git clone` — repo ကို download လုပ်
- `cd pipeline-lab` — folder ထဲ ဝင်

```bash
ssh-keygen -t ed25519 -f ~/.ssh/deploy_lab -N ""
```
Deploy-only SSH key အသစ် ထုတ်တယ် — ကိုယ့် main key နဲ့ သီးခြား။ Expected: deploy_lab နဲ့ deploy_lab.pub file နှစ်ခု ပေါ်လာတယ်။ Common failure: file ရှိနေပြီးသားဆိုရင် overwrite မေးမယ် — နာမည် ပြောင်းပါ။ Private key (deploy_lab) ကို GitHub Secrets ထဲပဲ ထည့်ရမယ်၊ ဘယ်သူ့ကိုမှ မပို့ရ။

- `ssh-keygen -t ed25519` — key pair ဆောက်
- `-f ~/.ssh/deploy_lab` — file နာမည် သတ်မှတ်
- `-N ""` — passphrase မထား (pipeline က ရိုက်စရာ လူ မရှိလို့)

```bash
ssh-copy-id -i ~/.ssh/deploy_lab.pub root@203.0.113.10
```
Public key ကို lab server ပေါ် တင်တယ် (203.0.113.10 က ဥပမာ IP — ကိုယ့် lab IP နဲ့ အစားထိုးပါ)။ Expected: password မေးပြီး key ထည့်ပြီးကြောင်း ပြတယ်။ Common failure: connection timeout ဆိုရင် IP မှားနေတာ ဒါမှမဟုတ် server ပိတ်နေတာ။ Production server မှာ ဒီ lab key ကို မထည့်ပါနဲ့။

- `ssh-copy-id` — public key ကို server ပေါ် တင်
- `-i ...pub` — ဘယ် public key လဲ

```bash
git add . && git commit -m "full pipeline" && git push
```
Workflow အပါအဝင် အကုန် push လုပ်တယ် — Actions tab မှာ pipeline run စနေတာ ကြည့်ပါ။ Expected: test → build → deploy အစဉ်လိုက် အစိမ်းရောင် ဖြစ်သွားတယ်။ Common failure: YAML indentation မှားရင် workflow မစဘူး — Actions tab က error ကို ဖတ်ပြီး space တွေ စစ်ပါ။

- `git add .` — ပြောင်းလဲမှု အကုန် staging တင်
- `git push` — GitHub တင် — pipeline စမယ်

---

## Exam Cases

> Case: deploy အသစ်တင်ပြီး ၅ မိနစ်မှာ error တက်လာတယ်။ Rollback လား၊ fix forward လား — ဘာကြည့်ပြီး ဆုံးဖြတ်မလဲ။

Error rate နဲ့ user ထိခိုက်မှု အရင် ကြည့်ပါ။ ထိခိုက်မှု ကြီးရင် rollback အရင် (အရင် tag သိလား၊ command အဆင်သင့်လား စဉ်းစားပါ)။ Fix က သေးပြီး သေချာရင် fix forward ရနိုင်တယ်။ Database migration ပါခဲ့ရင် rollback ရနိုင်သေးလား စဉ်းစားပါ။

> Case: pipeline က အမြဲ အစိမ်းရောင် အောင်နေပေမယ့် production မှာ bug တွေ ထွက်နေတယ်။ Pipeline က ဘာကြောင့် မဖမ်းနိုင်တာလဲ၊ ဘာထည့်ရမလဲ?

Test တွေက တကယ့် အမှားတွေကို စစ်နေလား စဉ်းစားပါ။ Staging နဲ့ production config/data ကွာနေလား၊ health check ရှိလား၊ deploy ပြီးနောက် verify အဆင့် ရှိလား စဉ်းစားပါ။

> Case: developer က production deploy ကို pipeline မသုံးဘဲ server ထဲ SSH ဝင်ပြီး လက်နဲ့ လုပ်လိုက်တယ်။ ဘာပြဿနာတွေ ဖြစ်နိုင်လဲ?

ဘယ် version run နေလဲ မှတ်တမ်း မရှိတော့တာ၊ test မစစ်ရတာ၊ rollback target မသိတာ၊ နောက်လူက ပြန်လုပ်လို့ မရတာ စဉ်းစားပါ။

---

## Cheat Sheet
```bash
mkdir -p .github/workflows   # Workflow folder ဆောက် (repo root မှာ)
git switch -c feature/pipeline   # Branch အသစ်မှာ စမ်း
gh run list --limit 5   # Workflow run စာရင်း ကြည့်
needs: test   # Test အောင်မှ deploy job စ (YAML)
${{ secrets.DEPLOY_KEY }}   # Secret ခေါ်သုံး (file ထဲ တန်ဖိုး မရေးရ)
environment: production   # Production approval gate (YAML)
workflow_dispatch:   # Manual run ခလုတ် (YAML trigger)
docker ps --format "{{.Names}} {{.Image}}"   # လက်ရှိ version tag မှတ် (rollback target)
docker pull registry.example.com/myapp:abc1234   # အရင် version image ဆွဲ (ဥပမာ)
docker stop app && docker rm app   # Container ရပ် + ဖျက် (rollback အဆင့်)
git revert HEAD --no-edit   # အမှား commit ကို ပြန်လှည့်
curl -s -o /dev/null -w "%{http_code}" http://localhost:8081/health   # Health check (200 ဖြစ်ရမယ်)
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[DevOps Philosophy — Operate Software with Software](#/deep/devops-philosophy)** — DevOps ရဲ့ အရင်းခံက software ကို software နဲ့ operate လုပ်တာပါ။ SLO/error budget နဲ့ စဉ်းစားရင် 'လုံးဝ မပျက်စေရ' ဆိုတဲ့ မဖြစ်နိုင်တဲ့ ရည်မှန်းချက်အစား တိုင်းတာလို့ရတဲ့ ယုံကြည်မှု ရလာတယ်။
- **[Programming Mental Models — Beyond Syntax](#/deep/programming-mental-models)** — Syntax တတ်တာက အစပဲ ရှိသေးတယ် — semantics နဲ့ pragmatics ထိ ရောက်မှ language ကို တကယ်ပိုင်တာပါ။ Chauffeur knowledge နဲ့ real knowledge ကွာခြားချက်ကို ဒီမှာ ဖတ်ပါ။
