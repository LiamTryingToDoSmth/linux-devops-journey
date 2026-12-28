# Module 11 — CI/CD and Reliable Releases

> Harry Yan Track · Module 11 of 18 · Sources: Harry Yan blog articles [17](https://harryyan.uk/article17.html), [42](https://harryyan.uk/article42.html), [61](https://harryyan.uk/article61.html), [26](https://harryyan.uk/article26.html), [28](https://harryyan.uk/article28.html) + book chapter on GitHub Actions (workflows, jobs, steps, runners, events, secrets, one push to production) from *The Journey to DevOps* · Extension material marked where the blog doesn't cover.

## Why This Module Exists

Code ရေးပြီးတာက ပထမအဆင့်ပဲ ရှိသေးတယ်လို့ Harry က article 26 မှာ ပြောတယ်။ Compile လုပ်ရမယ်၊ CPU/memory လိုမယ်၊ OS လိုမယ်၊ dependency တွေ လိုမယ်၊ middleware (database, queue) လိုမယ်၊ firewall ဆင်ရမယ်၊ reverse proxy လိုမယ်၊ load balancer ပါသင့်တယ်။ Deployment ဆိုတာ ဒီအရာတွေ အကုန်လုံး မှန်ကန်စွာ ဖြစ်သွားအောင် လုပ်တာပဲ။

မင်းရဲ့ အခြေအနေကို ကြည့်ပါ။ Safe Route VPN app ကို update ထုတ်တိုင်း Android Studio ကနေ build လုပ်၊ လက်နဲ့ test လုပ်၊ Play Store တင် — ဒါမှမဟုတ် server config ပြောင်းတိုင်း SSH ဝင်၊ file ပြင်၊ service restart၊ user တွေ ပြတ်မပြတ် ကိုယ့်ဘာသာ စမ်းကြည့်။ ဒီ လက်နဲ့လုပ်တဲ့ အဆင့်တိုင်းက အမှားပါနိုင်တဲ့ နေရာပဲ၊ ပြီးတော့ မင်းတစ်ယောက်တည်းပဲ လုပ်တတ်တယ်။ CI/CD ဆိုတာ ဒီအဆင့်တွေကို machine က စနစ်တကျ၊ အကြိမ်တိုင်း အတူတူ လုပ်ပေးတဲ့ စနစ်ပါ။ Release reliability ဆိုတာ အဲဒီ စနစ်က user ကို မထိခိုက်အောင် ဘယ်လို ထုတ်ပေးမလဲ ဆိုတာပါ။

## How Harry Sees It

**သမိုင်းက design ကို ရှင်းပြတယ်။** Harry က CI/CD ကို waterfall ခေတ်ကနေ စပြောတယ်။ အရင်က software ကို စက်ရုံ assembly line လို မြင်ခဲ့ကြတယ် — requirement ကောက်၊ blueprint ထုတ်၊ code ရေး၊ test စစ်၊ production ပို့။ အဆင့်တစ်ခုချင်းစီက လနဲ့ချီ ကြာတယ်။ Developer တွေက ကိုယ့် module ကိုယ် ခွဲရေးပြီး လနဲ့ချီကြာမှ central VCS မှာ merge လုပ်တဲ့အခါ merge conflict တွေ တောင်လိုပုံလာတယ်၊ integration test fail ရင် ဘယ်နားက မှားမှန်း မသိတော့ဘူး — code ရေးခဲ့တာ ၃ လ၊ ၄ လ ကြာသွားပြီကိုး။ Harry ရဲ့ စကားနဲ့ပြောရရင် အရင်က ဘုရားနဲ့ကိုယ်ပဲ သိခဲ့တဲ့ code က အခုကျ ဘုရားပဲ သိတော့တယ်။

အဖြေက ရိုးရှင်းပြီး တကယ် အလုပ်ဖြစ်တယ် — **လနဲ့ချီ စောင့်မယ့်အစား နေ့တိုင်း merge လုပ်ပါ၊ တစ်ရက်နှစ်ခါ ဆိုရင် ပိုကောင်းတယ်။** Conflict က အကြောင်း ၁၀၀၀ စာ မဟုတ်တော့ဘဲ အများဆုံး ၅၀ လောက်ပဲ ရှိတော့တယ်။ Push တိုင်းမှာ test suite အကုန် run ခိုင်းထားပါ။ Error တွေ့ရင် အရင်ပြင်ပါ — ဒါကို stop-the-line လို့ ခေါ်တယ်၊ pipeline ပျက်နေရင် feature အသစ် ဆက်မရေးရဘူး။

**Failure က မလွဲမသွေ ဖြစ်မယ်၊ ပုံသွင်းထားပါ။** Article 61 ရဲ့ အဓိက အတွေးပဲ။ Software က ခြောက်ပြစ်ကင်း မဖြစ်နိုင်ဘူး။ Traffic spike မှာ scaling မလိုက်နိုင်ခင် queue ရှည်ပြီး tail latency တက်မယ်။ Node နှစ်လုံး ဆက်တိုက် fail ရင် downstream service အကုန် ကျနိုင်တယ်။ Regression test က မဖမ်းမိတဲ့ bug က production မှာ 500 error ထုတ်နိုင်တယ်။ မေးခွန်းက "failure ဖြစ်မလား" မဟုတ်ဘူး၊ "failure ဖြစ်ရင် ဘယ်လောက် ကြီးမလဲ၊ ဘယ်လောက် ကြာမလဲ" ပဲ။

**Environment တွေ ဘယ်တော့မှ အတိအကျ မတူဘူး။** Article 42 ရဲ့ အချက်။ Terraform/Chef/Puppet နဲ့ တူအောင် ဆောက်ထားတယ်ပြောပြော staging နဲ့ production က လုံးဝ ထပ်တူ မကျနိုင်ဘူး။ Dev မှာ app ကို အဖြစ်လောက် တင်ထားတာ၊ production မှာ HA mode နဲ့ တင်ထားတာ ကွာတယ်။ Staging database က အလွတ်က စတာ၊ production က data အဟောင်းပေါ် ဆက်လုပ်ရတာ။ ဒါကြောင့် "staging မှာ အဆင်ပြေတယ်" ဆိုတာ production မှာ အဆင်ပြေမယ်လို့ အာမမခံဘူး — traffic ကို 100% တစ်ခါတည်း လွှဲလိုက်တာမျိုး မလုပ်ရဘူး။

## Theory in Depth

### From Waterfall to Continuous Integration

CI (Continuous Integration) ဆိုတာ integrate လုပ်တာ — code merge လုပ်တာကို ခဏခဏ၊ ဆက်တိုက် လုပ်တာပဲ။ ဒါကို လူက စောင့်ကြည့်ပြီး လုပ်လို့ မရဘူး — GitHub repo ကို တနေကုန် ထိုင်ကြည့်ပြီး commit အသစ်တွေ့ရင် pull လုပ်၊ test run၊ error ပါရင် developer ကို သွားပြောဖို့ position သီးသန့် ထားလို့ မရဘူး၊ ပိုက်ဆံ မပေါဘူး။ Repetitive task တွေကို computer က လူထက် အများကြီး ပိုကောင်းအောင် လုပ်နိုင်တယ်။ ဒါကြောင့် CI software တွေ ပေါ်လာတယ် — Jenkins, Travis, CircleCI, GitHub Actions။

ဘယ် CI software ပဲဖြစ်ဖြစ် အနည်းဆုံး နှစ်ခု လိုတယ်။ (၁) Pipeline စဖို့ trigger — webhook ဒါမှမဟုတ် internal mechanism တစ်ခု။ (၂) Pipeline ထဲ ဘာ task တွေ run မလဲ သတ်မှတ်လို့ရတဲ့ setting။ ဒါပဲ။ ကျန်တာက အဲဒီ အခြေခံပေါ်မှာ တည်ဆောက်ထားတဲ့ အဆင်ပြေမှုတွေပဲ။

ဒီနေ့ခေတ် pipeline တွေက ပိုရှုပ်လာပြီ — code build တာ၊ container image ဆောက်တာ၊ image/JAR/Gem/Wheel တွေကို registry ပို့သိမ်းတာ၊ linter run တာ၊ security analyzer run တာ၊ integration test နဲ့ BDD test တွေ run တာ။ ဒါပေမယ့် အခြေခံ အတွေးက မပြောင်းဘူး — **အစောဆုံး၊ အကြိမ်အများဆုံး၊ အလိုအလျောက် စစ်ပါ။** Bug ကို ရေးပြီး ၁၀ မိနစ်အတွင်း တွေ့တာနဲ့ ၃ လကြာမှ တွေ့တာ ကုန်ကျစရိတ် အဆ ၁၀၀ လောက် ကွာနိုင်တယ်။

### The Deployment Checklist Underneath Every Pipeline

Article 26 ရဲ့ checklist ကို pipeline အဆင့်တွေနဲ့ တွဲကြည့်ပါ။

- **Build** — CPU က binary ပဲ နားလည်တယ်။ C/Rust ဆို compile လုပ်ရတယ်၊ Python/JS ဆို bytecode/transpile အဆင့် ရှိတယ်၊ React JSX ဆို Babel/Webpack နဲ့ JavaScript ပြောင်းရတယ်။ ဘာနေနေ build အဆင့်တစ်ခု ရှိတယ်။ Pipeline ရဲ့ ပထမအလုပ်။
- **Dependencies** — ကိုယ်ရေးတုန်းက library version နဲ့ server ပေါ် တင်မိတဲ့ version မတူရင် အလုပ်မလုပ်ဘူး။ Container က ဒါကို ဖြေရှင်းတယ် — source code နဲ့အတူ library တွေပါ filesystem တစ်ခုလုံး ထုပ်ပေးလိုက်တာ။
- **Middleware** — database, message queue လို networked dependency တွေ။ တစ်စက်တည်းမှာ ထားရင် localhost၊ တခြားစက်ဆို network ကနေတဆင့်။
- **Firewall** — public က သုံးဖို့မဟုတ်တဲ့ အစိတ်အပိုင်းအားလုံး lock ချထားရမယ်။ အပွင့်လွန်ရင် အကုန် အခိုးခံရမယ်၊ အပိတ်လွန်ရင် ကိုယ့် app ကိုယ်တိုင် ချိတ်မရဖြစ်မယ်။
- **Reverse proxy** — Nginx/Apache က request လက်ခံပြီး app ဆီ forward လုပ်ပေးတယ်။ Node/Go လို runtime တွေမှာ web serving ပါပြီးသားမို့ သီးသန့် မလိုတတ်ဘူး။
- **Load balancer** — traffic ကို server တွေဆီ အချိုးကျ ခွဲပေးတယ်၊ horizontal scaling ရတယ်၊ နောက်က server တွေကို firewall နဲ့ ပိတ်ထားလို့ရလို့ ပိုလုံခြုံတယ်။

Pipeline ကောင်းတစ်ခုက ဒီ checklist ကို အကြိမ်တိုင်း အလိုအလျောက် လုပ်ပေးတယ်။ လူက လုပ်ရင် တစ်ခါတလေ မေ့မယ်၊ machine က မမေ့ဘူး။

### Package Managers: Packaging, Versioning, Distribution

Article 28 — project ရေးပြီဆိုတာနဲ့ package manager ကို လေ့လာပါ။ IDE က အကုန် အလိုအလျောက် လုပ်ပေးနေလို့ package manager ကို မထိဖြစ်ကြဘူး၊ ဒါပေမယ့် pipeline ရေးတဲ့အခါ ဒါက အဓိက ကျလာတယ်။ Package manager က အလုပ်သုံးခု လုပ်တယ်။

1. **Packaging** — source file တွေနဲ့ dependency တွေကို standard format တစ်ခုတည်းနဲ့ ထုပ်တာ။ Java ရဲ့ JAR, Python ရဲ့ wheel, Rust ရဲ့ crate, PHP ရဲ့ phar။ Library တစ်ခုမှာ file ၂၀ ပါလို့ လိုတိုင်းမှာ file ၂၀ လိုက်ရှာထည့်ရရင် မဟုတ်တော့ဘူး။
2. **Versioning** — dependency version ကို အတိအကျ မှတ်ထားပြီး ဘယ်စက်ပေါ် ရောက်ရောက် အဲဒီ version အတိအကျ ပြန် fetch ပေးတာ။ အိမ်မှာ 1.0.8 သုံးပြီး အလုပ်မှာ 2.0.2 ဖြစ်သွားရင် breaking change ပါလာမှာ သေချာတယ်။ Lock file (`package-lock.json`, `go.sum`, `Cargo.lock`) က ဒါကို အာမခံတယ် — pipeline မှာ lock file ကို commit လုပ်ထားပြီး `npm ci` လို exact install သုံးရမယ်။
3. **Distributing** — registry တွေဆီက package ရှာပြီး fetch တာ၊ ကိုယ့် package ကို registry ဆီ push တာ။ npm, Maven Central, PyPI, Packagist, Go proxy။

Pipeline အတွက် အဓိပ္ပါယ်က — **repeatable build**။ တူညီတဲ့ commit ကို ဒီနေ့ build လုပ်တာနဲ့ နောက်လ build လုပ်တာ တူညီတဲ့ artifact ထွက်ရမယ်။ မတူရင် "ငါ့စက်မှာ အလုပ်လုပ်တယ်" ဆိုတဲ့ ပြဿနာ ပြန်ပေါ်လာမယ်။

### GitHub Actions Building Blocks from the Book Chapter

Harry ရဲ့ စာအုပ် GitHub Actions chapter က "one push to production" — push တစ်ခုကနေ production အထိ ရောက်တဲ့ pipeline တစ်ခုလုံးကို လက်တွေ့ ဆောက်ပြတယ်။ အစိတ်အပိုင်းတွေက —

| အစိတ်အပိုင်း | အဓိပ္ပါယ် |
|---|---|
| Workflow | `.github/workflows/*.yml` file တစ်ခု၊ pipeline တစ်ခုလုံး |
| Event | workflow ကို စစေတဲ့ အရာ — `push`, `pull_request`, `schedule`, `workflow_dispatch` (လက်နဲ့ နှိပ်တာ) |
| Job | runner တစ်ခုပေါ်မှာ run မယ့် အလုပ်အစု၊ job တွေ parallel run နိုင်တယ်၊ `needs` နဲ့ အစီအစဉ် သတ်မှတ်နိုင်တယ် |
| Step | job ထဲက အဆင့်တစ်ခု — shell command (`run:`) ဒါမှမဟုတ် action (`uses:`) |
| Runner | job run တဲ့ machine — GitHub-hosted (Ubuntu/Windows/macOS) ဒါမှမဟုတ် self-hosted (ကိုယ့် server) |
| Secret | encrypted တန်ဖိုး — SSH key, API token တွေ၊ log မှာ mask လုပ်ထားတယ် |
| Artifact | job တစ်ခုက ထုတ်ပြီး နောက် job က သုံးမယ့် file — build output, test report |
| Environment | production လို deployment target၊ protection rule (manual approval) ထားလို့ရတယ် |

အရေးကြီးတဲ့ အတွေးက — workflow file ကိုယ်တိုင်က code ပဲ။ Git ထဲမှာ ရှိတယ်၊ review လုပ်လို့ရတယ်၊ history ရှိတယ်။ Module 10 ရဲ့ IaC အတွေးနဲ့ အတူတူပဲ — pipeline ကို dashboard မှာ click နှိပ်ပြီး မဆောက်ဘဲ code နဲ့ ဆောက်တာ။

### Canary Rollouts Judged by SLO

Article 42 ရဲ့ နည်းလမ်းက ဒီလိုပါ။ Version အဟောင်းနဲ့ အသစ်ကို အပြိုင်ထုတ်ထားပြီး traffic ကို ခွဲပေးတယ် — အဟောင်း 90%, အသစ် 10% ကနေ စပြီး ဖြေးဖြေးချင်း တိုးသွားတယ်။ 100% ရောက်ရင် rollout အောင်မြင်ပြီ။

မေးခွန်းက — ဘယ်အချိန်မှာ တိုးပေးမလဲ။ အဖြေက company ရဲ့ SLA/SLO ပေါ် အခြေခံရမယ်။ ဥပမာ "request success rate 95% ရှိရမယ်၊ 95% သော request တွေက latency 200ms အောက် ဖြစ်ရမယ်" ဆိုတဲ့ SLO ရှိရင် rollout က error budget ကို ဘယ်လောက် သုံးသွားလဲ စောင့်ကြည့်ရမယ်။ Error budget ဆိုတာ SLO က ခွင့်ပြုထားတဲ့ failure ပမာဏပဲ — 99.9% SLO ဆိုရင် တစ်လကို 43 မိနစ်စာ downtime ခွင့်ပြုထားတယ်။ Rollout အသစ်က error budget ကို မြန်မြန် စားနေရင် တိုးမပေးဘဲ rollback လုပ်ရမယ်။

ဒါ အလုပ်ဖြစ်ဖို့ အခြေအနေ လေးခု လိုတယ်။ (၁) Application တွေကို mesh လုပ်ထားရမယ် (traffic ခွဲပေးနိုင်အောင်)။ (၂) Success rate, latency metric တွေ ထုတ်ပေးနိုင်အောင် instrument လုပ်ထားရမယ်။ (၃) Metric တွေကို သွားယူမယ့် software — Prometheus က စံပဲ (Module 12)။ (၄) Metric ကြည့်ပြီး traffic ratio ကို တိုးလျှော့ ညှိပေးမယ့် controller/script။ နောက်ပြီး version အသစ်နဲ့ အဟောင်းကို သီးသန့် scale ပေးနိုင်တဲ့ controller ရှိရင် ပိုကောင်းတယ် — long-running task တွေချည်း version အသစ်မှာ ကျရင် တန်းတူ scale လုပ်လို့ မရဘူး။

မင်းအဆင့်အတွက် mesh အပြည့်အစုံ မလိုဘူး။ Nginx upstream weight နဲ့ 90/10 ခွဲတာမျိုး၊ ဒါမှမဟုတ် user အနည်းငယ်ကိုပဲ အရင် update ပေးပြီး စောင့်ကြည့်တာမျိုးက canary အတွေးအခေါ်ကို အသေးစား ကျင့်သုံးတာပဲ။ အဓိကက **တစ်ခါတည်း 100% မလွှဲဘဲ ဖြေးဖြေးချင်း validate လုပ်တာ**။

### Lean Releases and the Shape of Failure

Article 61 — Big Bang release ဆိုတာ feature အများကြီး၊ hotfix အများကြီးကို တစ်ပြိုင်တည်း ထုတ်တာပဲ။ မလုပ်သင့်ဘူး။ အကြောင်းက risk ပုံသဏ္ဍာန်နဲ့ ဆိုင်တယ်။

99.99% uptime ရည်မှန်းတဲ့ system က ရက် ၃၀ window မှာ 4.32 မိနစ် downtime ဖြစ်လို့ရတယ်။ ဒါပေမယ့် အဲဒီ 4.32 မိနစ်က ဆက်တိုက် တစ်ခါတည်း unavailable ဖြစ်သွားရင် အဆင်ပြေမလား။ System အများစုအတွက် အဖြေက မပြေဘူး။ လက်ခံနိုင်တဲ့ downtime ဆိုတာ spread ဖြစ်နေရမယ် — ဥပမာ scale out လုပ်တုန်း ၆ စက္ကန့် glitch မျိုး တစ်ပတ် ၁၀ ကြိမ် ဖြစ်ခွင့်ရှိတာမျိုး။

Lean release ဆိုတာ change သေးသေးလေးတွေကို အကြိမ်ရေ စိပ်စိပ် ထုတ်တာပဲ။ အားသာချက် သုံးခု — (၁) Rollout တစ်ခုချင်းစီရဲ့ impact ကို ရှင်းရှင်းလင်းလင်း တိုင်းလို့ရတယ်။ Feature အများကြီး တစ်ပြိုင်တည်း ထုတ်ရင် ဘယ်ဟာက error တက်စေမှန်း မသိဘူး။ (၂) Failure အကြီးကြီး ဖြစ်လာနိုင်တဲ့ အခွင့်အလမ်း သိသိသာသာ နည်းသွားတယ်။ (၃) Change တွေကို isolate လုပ်ထားလို့ debug လုပ်ရ လွယ်တယ်။

ဒါပေမယ့် lean release က ပြဿနာအားလုံး မဖြေရှင်းဘူး။ အရေးအကြီးဆုံးက testing ပဲ — upstream/downstream service တွေ၊ platform service တွေအကုန်ပါတဲ့ integration test နဲ့ regression test ကို အသေးစိတ် cover ဖြစ်အောင် စစ်ရမယ်။ Load (traffic overload) နဲ့ stress (crash and recovery) အောက်မှာလည်း functional ဖြစ်မဖြစ် စစ်ရမယ်။ Production မပို့ခင် staging မှာ chaos engineering ကို healthy ပမာဏ ထည့်ထားသင့်တယ်။

### Testing Pyramid, Artifact Promotion, Flags, Rollback, DORA (Extension — beyond Harry's blog)

Blog မှာ အသေးစိတ် မပါတဲ့ ဖြည့်စွက်ချက်တွေပါ။

**Testing pyramid in pipelines** — အောက်ခြေမှာ unit test အများကြီး (မြန်တယ်၊ စက္ကန့်ပိုင်း)၊ အလယ်မှာ integration test အသင့်အတင့် (database အစစ်နဲ့ ချိတ်စမ်းတာ)၊ ထိပ်မှာ end-to-end test အနည်းငယ် (နှေးတယ်၊ ပျက်လွယ်တယ်)။ Pipeline မှာ မြန်တာတွေ အရင် run ပါ — unit test fail ရင် ၃၀ စက္ကန့်အတွင်း သိရမယ်၊ E2E က ၂၀ မိနစ် စောင့်ပြီးမှ သိရတာမျိုး မဖြစ်ရ။ ပြောင်းပြန် pyramid (E2E ချည်း) ဆိုရင် pipeline နှေးပြီး flaky ဖြစ်လာမယ်၊ လူတွေက pipeline ကို လျစ်လျူရှုလာမယ်။

**Artifact promotion** — staging မှာ စမ်းပြီးသား artifact အတိအကျကိုပဲ production ပို့ပါ။ Production အတွက် ပြန် build မလုပ်ရ — ပြန် build ရင် dependency version ကွဲတာ၊ timestamp ကွဲတာတွေနဲ့ စမ်းထားတာနဲ့ မတူတဲ့ အရာ ရောက်သွားနိုင်တယ်။ "Build once, promote everywhere" လို့ မှတ်ပါ။ Container image ဆိုရင် tag နဲ့မဟုတ်ဘဲ digest (sha256) နဲ့ pin လုပ်ပါ။

**Feature flags** — code ကို deploy လုပ်တာနဲ့ feature ကို user မြင်ရအောင် ဖွင့်တာကို ခွဲထားတာ။ Code က production မှာ ရှိနေပေမယ့် flag ပိတ်ထားရင် user မမြင်ရဘူး။ ပြဿနာဖြစ်ရင် rollback လုပ်စရာမလိုဘဲ flag ပိတ်လိုက်ရုံပဲ — စက္ကန့်ပိုင်းအတွင်း ပြန်ပိတ်လို့ရတယ်။ Canary နဲ့ တွဲသုံးရင် user 1% ကိုပဲ flag ဖွင့်ပေးတာမျိုး လုပ်လို့ရတယ်။ သတိထားရမှာက flag အဟောင်းတွေကို ရှင်းရမယ်၊ မဟုတ်ရင် code ထဲ flag အမှိုက်ပုံ ဖြစ်လာမယ်။

**Rollback strategies** — (၁) Redeploy previous artifact — အရင် version ကို ပြန်တင်တာ၊ ရိုးရှင်းတယ် ဒါပေမယ့် database migration ပါရင် ခက်တယ်။ (၂) Blue-green switch — အဟောင်း environment ကို အသင့်ထားပြီး traffic ပြန်လွှဲတာ၊ စက္ကန့်ပိုင်း။ (၃) Flag off — အမြန်ဆုံး။ (၄) Roll forward — ပြင်ပြီး version အသစ် ထပ်ထုတ်တာ၊ migration ပြန်လှည့်လို့မရတဲ့ အခြေအနေမှာ သုံးတယ်။ စည်းကမ်း — **rollback ကို လိုအပ်မှ ပထမဆုံး စမ်းတာမျိုး မဖြစ်ရ**၊ ပုံမှန် လေ့ကျင့်ထားရမယ်။ Database migration ကို backward-compatible ဖြစ်အောင် ရေးပါ (column အသစ် အရင်ထည့်၊ code ပြောင်း၊ နောက်မှ column အဟောင်း ဖျက်)။

**DORA metrics** — pipeline ကောင်းမကောင်း တိုင်းတဲ့ စံလေးခု။ Deployment frequency (ဘယ်လောက် မကြာခဏ ထုတ်လဲ)၊ lead time for changes (commit ကနေ production အထိ ဘယ်လောက် ကြာလဲ)၊ change failure rate (deploy ဘယ်နှရာခိုင်နှုန်း ပြဿနာ ဖြစ်လဲ)၊ time to restore (ပျက်ရင် ဘယ်လောက် မြန်မြန် ပြန်ကောင်းလဲ)။ မြန်တာနဲ့ တည်ငြိမ်တာက ဆန့်ကျင်ဘက် မဟုတ်ဘူး — အကောင်းဆုံး team တွေက နှစ်ခုလုံး ကောင်းတယ်၊ lean release ကြောင့်ပဲ။

## Real-Life Cases

**Harry ရဲ့ အမာရွတ်များ** — Rollout controller ကိုယ်တိုင် ရေးခဲ့ပေမယ့် Argo maintainer တွေနဲ့ ညှိမရလို့ archive လုပ်လိုက်ရတယ်။ သင်ခန်းစာ — canary logic ကို ကိုယ့်ဘာသာ အစအဆုံး ရေးမယ့်အစား Argo Rollouts/Flagger လို ရှိပြီးသား tool ကို အရင် ကြည့်ပါ။ နောက်ပြီး waterfall ခေတ်ရဲ့ merge ငရဲက သူ့ခေတ်က လူတိုင်း ခံခဲ့ရတာပဲ — CI က အဲဒီ နာကျင်မှုကနေ ပေါ်လာတဲ့ အဖြေ။

**William ရဲ့ VPN mapping** — Server config ပြောင်းတိုင်း user အားလုံး တစ်ပြိုင်နက် ထိတာက Big Bang release ပဲ။ Lean ဖြစ်အောင် ပြောင်းရင် — config အသစ်ကို lab node မှာ အရင် စမ်း (staging)၊ ပြီးရင် production မှာ user အနည်းငယ် (ဥပမာ ကိုယ့် account ပဲ) ကို အရင် လွှဲ၊ error/latency ကြည့်၊ ပြီးမှ အားလုံးကို လွှဲ။ App update ဆိုရင်လည်း Play Store staged rollout (10% → 50% → 100%) က canary ပဲ။ Crash rate တက်လာရင် rollout ရပ်ပြီး ပြင်လို့ရတယ်။

**School mapping** — ကျောင်း admin system မှာ exam result တွက်တဲ့ formula ပြောင်းတာကို Big Bang ထုတ်ရင် result တွေ မှားကုန်နိုင်တယ်။ Lean နည်းက — class တစ်ခုစာ data နဲ့ အရင် စမ်း၊ ဆရာတစ်ယောက်ကို အရင် သုံးခိုင်း၊ ပြီးမှ အားလုံးကို ဖွင့်ပေး။ Feature flag အတွေးကို Sheet ထဲက config cell တစ်ခုနဲ့တောင် လုပ်လို့ရတယ် — အတွေးအခေါ်က tool ထက် အရင်လာတယ်။

## What Would Harry Ask Here?

1. နောက်ဆုံး merge လုပ်တာ ဘယ်တုန်းကလဲ။ Conflict က အကြောင်း ၅၀ လား ၁၀၀၀ လား။
2. Pipeline ပျက်နေရင် feature အသစ် ဆက်ရေးနေလား၊ အရင် ပြင်လား။ Stop-the-line စည်းကမ်း ရှိလား။
3. Staging မှာ အဆင်ပြေတယ်ဆိုတာ production အာမခံချက် ဖြစ်တယ်လို့ ထင်နေလား။ ဘာတွေ ကွာနေလဲ စာရင်းလုပ်နိုင်လား။
4. Traffic 100% တစ်ခါတည်း လွှဲနေလား။ 10% ကနေ စပြီး SLO ကြည့်ပြီး တိုးဖို့ အစီအစဉ် ရှိလား။
5. ဒီ release မှာ change ဘယ်နှခု ပါလဲ။ ပြဿနာဖြစ်ရင် ဘယ်ဟာကြောင့်မှန်း ချက်ချင်း ပြောနိုင်လား။
6. Production ပို့တဲ့ artifact က staging မှာ စမ်းထားတဲ့ အတိအကျလား၊ ပြန် build လုပ်ထားတာလား။
7. Rollback ကို နောက်ဆုံး ဘယ်တုန်းက စမ်းခဲ့လဲ။ Database migration က ပြန်လှည့်လို့ရလား။

## Lab — Do It on Your Lab VPS

ရည်ရွယ်ချက် — GitHub Actions pipeline တစ်ခုကို အစအဆုံး ဆောက်မယ်။ Push လုပ်တိုင်း test run မယ်၊ artifact ထုတ်မယ်၊ manual approval ပြီးမှ lab VPS ကို deploy လုပ်မယ်၊ health check fail ရင် rollback လုပ်မယ်။ Production ကို မထိရ၊ lab VPS ပဲ သုံးပါ။

**Prerequisites** — GitHub account ရှိရမယ်၊ lab VPS ကို SSH ဝင်လို့ရရမယ်၊ local machine မှာ git install လုပ်ထားရမယ်။ မရှိသေးရင် အရင် ပြင်ဆင်ပါ။

**Step 1 — Repo နဲ့ app အသေးလေး ဆောက်ပါ။**

```bash
mkdir -p ~/ci-lab && cd ~/ci-lab
cat > app.py <<'EOF'
def greeting(name):
    return f"hello {name}"

if __name__ == "__main__":
    print(greeting("example.com"))
EOF
cat > test_app.py <<'EOF'
from app import greeting

def test_greeting():
    assert greeting("world") == "hello world"
EOF
python3 -m pytest -q
```

Expected — `1 passed` ပြမယ်။ pytest မရှိရင် `pip install pytest` အရင် လုပ်ပါ။

**Step 2 — Workflow file ရေးပါ။**

```bash
mkdir -p .github/workflows
cat > .github/workflows/ci.yml <<'EOF'
name: ci
on:
  push:
  workflow_dispatch:
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install pytest
      - run: python -m pytest -q
      - run: tar czf app.tar.gz app.py
      - uses: actions/upload-artifact@v4
        with:
          name: app
          path: app.tar.gz
EOF
```

ဒီနေရာမှာ event က `push`၊ job က `test`၊ runner က GitHub-hosted Ubuntu၊ step တွေက checkout → setup → test → package → artifact upload။

**Step 3 — GitHub ပေါ် push လုပ်ပြီး pipeline ကြည့်ပါ။**

```bash
git init && git add . && git commit -m "ci lab"
gh repo create ci-lab --private --source=. --push
```

`gh` CLI မရှိရင် GitHub website မှာ repo ဆောက်ပြီး remote add + push လုပ်ပါ။ Expected — GitHub repo ရဲ့ Actions tab မှာ workflow run တစ်ခု စိမ်းနေမယ်။ Test ကို တမင် ပျက်အောင် ပြောင်းပြီး push လုပ်ကြည့်ပါ — pipeline နီသွားပြီး ဘယ် step မှာ fail လဲ မြင်ရမယ်။ ပြီးရင် ပြန်ပြင်ပါ။ ဒါ stop-the-line ကို လက်တွေ့ မြင်တာပဲ။

**Step 4 — Deploy key နဲ့ secret ပြင်ဆင်ပါ။**

```bash
ssh-keygen -t ed25519 -f ~/ci-lab-deploy -N ""
ssh-copy-id -i ~/ci-lab-deploy.pub lab
cat ~/ci-lab-deploy
```

Private key ကို GitHub repo Settings → Secrets and variables → Actions မှာ `LAB_SSH_KEY` နာမည်နဲ့ ထည့်ပါ။ Lab VPS ရဲ့ host/IP ကို `LAB_HOST` secret အဖြစ် ထည့်ပါ (ဥပမာ တန်ဖိုးအနေနဲ့ 203.0.113.10 လို ပုံစံ၊ အစစ်က မင်းရဲ့ lab IP)။ Secret ကို code ထဲ၊ chat ထဲ လုံးဝ မထည့်ရ။

**Step 5 — Deploy job ထည့်ပါ။**

Workflow file အောက်မှာ ဒီ job ကို ထပ်ထည့်ပါ။ `needs: test` က test pass မှ deploy လုပ်မယ်လို့ ဆိုတယ်။ `environment: lab` က manual approval ထားလို့ရတဲ့ နေရာ။

```yaml
  deploy:
    needs: test
    if: github.event_name == 'workflow_dispatch'
    runs-on: ubuntu-latest
    environment: lab
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: app
      - name: Deploy to lab VPS
        env:
          LAB_SSH_KEY: ${{ secrets.LAB_SSH_KEY }}
          LAB_HOST: ${{ secrets.LAB_HOST }}
        run: |
          mkdir -p ~/.ssh
          echo "$LAB_SSH_KEY" > ~/.ssh/id_ed25519
          chmod 600 ~/.ssh/id_ed25519
          ssh-keyscan -H "$LAB_HOST" >> ~/.ssh/known_hosts
          scp app.tar.gz "deploy@$LAB_HOST:/tmp/app.tar.gz"
          ssh "deploy@$LAB_HOST" 'mkdir -p ~/releases/$(date +%s) && tar xzf /tmp/app.tar.gz -C ~/releases/$(date +%s) && ln -sfn $(ls -dt ~/releases/*/ | head -1) ~/current && python3 ~/current/app.py'
```

Lab VPS မှာ `deploy` user မရှိရင် ကိုယ့် user နာမည်နဲ့ အစားထိုးပါ။ Release folder + `current` symlink ပုံစံက rollback ကို လွယ်စေတယ် — symlink ကို အဟောင်း folder ဆီ ပြန်ညွှန်းရုံပဲ။

**Step 6 — Run ပြီး စစ်ပါ။**

GitHub Actions tab မှာ "Run workflow" နှိပ်ပါ။ Expected — test job စိမ်း၊ deploy job က approval စောင့်နေမယ် (environment protection ဖွင့်ထားရင်)၊ approve လုပ်ရင် deploy ဖြစ်ပြီး log မှာ `hello example.com` ပြမယ်။

```bash
ssh lab 'ls -la ~/current && python3 ~/current/app.py'
```

Expected — symlink က release folder တစ်ခုကို ညွှန်းနေပြီး greeting print ထွက်မယ်။

**Step 7 — Rollback လေ့ကျင့်ပါ။**

App ကို ပြောင်းပြီး deploy တစ်ခါ ထပ်လုပ်ပါ။ ပြီးရင် lab မှာ —

```bash
ssh lab 'ls -dt ~/releases/*/ && ln -sfn $(ls -dt ~/releases/*/ | sed -n 2p) ~/current && python3 ~/current/app.py'
```

Expected — အဟောင်း version ပြန်ရောက်သွားမယ်။ ဒီ rollback ကို အခုလို အေးအေးဆေးဆေး လေ့ကျင့်ထားတာက incident အချိန်မှာ ကယ်မှာပဲ။ Production read-only variant — production အတွက် deploy job မရေးရ၊ ဒီ lab ကို lab VPS မှာပဲ အပြည့်အဝ ကျွမ်းကျင်အောင် လုပ်ပါ။

## Exam — Think Like Harry

**Q1.** Team တစ်ခုက feature branch တွေကို ၂ လကြာမှ main ထဲ merge လုပ်တယ်။ Merge နေ့မှာ conflict တွေ တောင်လိုပုံပြီး integration test တွေ fail တယ်။ Harry ရဲ့ အဖြေက ဘာလဲ၊ ဘာကြောင့်လဲ။

<details><summary>Answer guidance</summary>
နေ့တိုင်း (ဖြစ်နိုင်ရင် တစ်ရက်နှစ်ခါ) merge လုပ်ပါ၊ push တိုင်း test suite run ပါ။ Conflict က သေးသွားတယ်၊ bug က ရေးထားတာ မကြာသေးတုန်း တွေ့လို့ ပြင်ရ လွယ်တယ်။ ပြဿနာက merge technique မဟုတ်ဘူး၊ merge ကြားကာလ ရှည်လွန်းတာပဲ။ Waterfall အတွေးကို branch နဲ့ ပြန်လုပ်နေတာ ဖြစ်တယ်။
</details>

**Q2.** Version အသစ်က staging မှာ test အားလုံး pass တယ်။ Manager က traffic 100% ချက်ချင်း လွှဲခိုင်းတယ်။ ဘာလို့ ငြင်းသင့်လဲ၊ အစား ဘာအဆိုပြုမလဲ။

<details><summary>Answer guidance</summary>
Staging နဲ့ production က ဘယ်တော့မှ အတိအကျ မတူဘူး — HA setup, real data, real traffic pattern တွေ ကွာတယ်။ Canary အဆိုပြုပါ — 10% ကနေ စပြီး success rate နဲ့ latency ကို SLO/error budget နဲ့ ယှဉ်ကြည့်၊ ကောင်းမှ 25% → 50% → 100% တိုးသွား။ ပြဿနာဖြစ်ရင် ထိခိုက်တဲ့ user က 10% ပဲ ရှိပြီး rollback လည်း မြန်တယ်။
</details>

**Q3.** တစ်လတစ်ခါ feature ၄၀ ပါတဲ့ Big Bang release ထုတ်တဲ့ team က release နေ့တိုင်း incident ဖြစ်နေတယ်။ Lean release ကို ပြောင်းရင် ဘာတွေ ကောင်းလာမလဲ၊ ဘာတွေ မကောင်းသေးဘဲ ကျန်မလဲ။

<details><summary>Answer guidance</summary>
ကောင်းလာမှာ — change တစ်ခုချင်းစီရဲ့ impact ကို တိုင်းလို့ရမယ်၊ failure အကြီးကြီး ဖြစ်နိုင်ခြေ နည်းမယ်၊ debug လွယ်မယ်။ ကျန်နေမှာ — testing အားနည်းရင် lean release ကလည်း bug ကို မြန်မြန် ထုတ်ပေးရုံပဲ ဖြစ်မယ်။ Integration/regression test coverage နဲ့ load/stress test ကို အတူ တိုးရမယ်။ Release အရွယ်အစားက risk ကို ပုံသွင်းတာပဲ၊ quality ကို အစားမထိုးဘူး။
</details>

**Q4.** Pipeline က production အတွက် artifact ကို ပြန် build လုပ်တယ်။ Staging မှာ pass ထားတဲ့ code က production မှာ library version ကွဲလို့ ပျက်သွားတယ်။ ဘယ် စည်းမျဉ်း ချိုးဖောက်မိတာလဲ။

<details><summary>Answer guidance</summary>
Build once, promote everywhere ကို ချိုးဖောက်တာ။ စမ်းထားတဲ့ artifact အတိအကျကိုပဲ promote လုပ်ရမယ်၊ digest နဲ့ pin လုပ်ရမယ်။ Lock file ကို commit လုပ်ပြီး exact install သုံးတာကလည်း repeatable build ရဲ့ အစိတ်အပိုင်းပဲ — package manager ရဲ့ versioning အလုပ်ကို pipeline က လေးစားရမယ်။
</details>

**Q5.** 99.99% SLO ရှိတဲ့ system မှာ တစ်လကို 4.32 မိနစ် downtime ခွင့်ပြုထားတယ်။ ပြီးခဲ့တဲ့လက downtime က တစ်ခါတည်း 4 မိနစ် ဆက်တိုက် ဖြစ်သွားတယ်။ SLO pass ဖြစ်ပေမယ့် Harry က ဘာလို့ စိတ်မချမ်းသာဘူးလဲ။

<details><summary>Answer guidance</summary>
Failure ရဲ့ ပုံသဏ္ဍာန်ကြောင့်ပဲ။ 4 မိနစ် ဆက်တိုက် down တာက user အားလုံးကို တစ်ပြိုင်နက် ထိပြီး ယုံကြည်မှု ပျက်စေတယ်။ ၆ စက္ကန့် glitch ၄၀ ကြိမ် spread ဖြစ်တာနဲ့ အတွေ့အကြုံ လုံးဝ ကွာတယ်။ Lean release + canary က failure ကို သေးသေးလေးတွေ ခွဲပြီး spread ဖြစ်အောင် ပုံသွင်းပေးတယ် — error budget ကို တစ်ခါတည်း မသုံးဘဲ နည်းနည်းချင်း သုံးတာ။
</details>

## Checklist

- [ ] Waterfall ကနေ CI ပေါ်လာပုံနဲ့ "နေ့တိုင်း merge" အဖြေကို ရှင်းပြနိုင်တယ်
- [ ] Deployment checklist (build, dependencies, middleware, firewall, proxy, load balancer) ကို pipeline အဆင့်တွေနဲ့ တွဲပြနိုင်တယ်
- [ ] Package manager ရဲ့ အလုပ်သုံးခု (packaging, versioning, distribution) နဲ့ lock file အရေးပါပုံ သိတယ်
- [ ] GitHub Actions ရဲ့ workflow/event/job/step/runner/secret/artifact ကို ခွဲခြားနိုင်တယ်
- [ ] Canary rollout ကို SLO/error budget နဲ့ ဆုံးဖြတ်ပုံ ရှင်းပြနိုင်တယ်
- [ ] Lean release vs Big Bang ကို failure ပုံသဏ္ဍာန် (spread vs ဆက်တိုက်) နဲ့ ရှင်းနိုင်တယ်
- [ ] Build once, promote everywhere နဲ့ rollback နည်းလမ်းတွေ သိတယ်
- [ ] Lab မှာ pipeline ဆောက်ပြီး deploy + rollback ကိုယ်တိုင် လုပ်ပြီးပြီ

## Sources and Further Reading

- Harry Yan, [Article 17 — What CI/CD pipelines really are](https://harryyan.uk/article17.html) — waterfall pain, merge daily, CI servers.
- Harry Yan, [Article 42 — Reliable rollout](https://harryyan.uk/article42.html) — canary by SLO/error budget, environments never identical.
- Harry Yan, [Article 61 — Why lean releases](https://harryyan.uk/article61.html) — small frequent changes, spread failures thin, testing still matters most.
- Harry Yan, [Article 26 — After writing software, what next](https://harryyan.uk/article26.html) — the deployment checklist.
- Harry Yan, [Article 28 — Learn your package manager](https://harryyan.uk/article28.html) — packaging, versioning, distribution.
- Harry Yan, *The Journey to DevOps* (book), GitHub Actions chapter — workflows, jobs, steps, runners, events, secrets, one push to production: https://leanpub.com/thejourneytodevops
- Extension reading: DORA research (dora.dev), Argo Rollouts and Flagger documentation, GitHub Actions documentation.
