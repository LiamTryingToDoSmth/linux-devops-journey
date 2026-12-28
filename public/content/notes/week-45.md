# Week 45 Notes — Build Your Portfolio
1–7 Nov 2027 · Job-Ready

## Goal
သင်ထားတာကို သက်သေအဖြစ် ပြနိုင်အောင် — VPN project document၊ architecture diagram၊ GitHub profile၊ capstone demo၊ portfolio page။

> Intro — ဒီအပတ်မှာ သင်ထားတာတွေကို **သက်သေအဖြစ် ပြနိုင်အောင်** portfolio ဆောက်မယ်။ အလုပ်ရှင်က 'Linux သိပါတယ်' ဆိုတဲ့ စကားကို မယုံဘူး — project document၊ GitHub repo၊ demo ကို ကြည့်တယ်။ William မှာ ပြစရာ အများကြီး ရှိပြီးသား — VPN project (production user တွေ ရှိနေတယ်!)၊ linux-notes repo (အပတ်တိုင်း commit လုပ်ထားတာ)၊ runbook တွေ၊ certificate (ရှိရင်)။ ဒီအပတ်မှာ VPN project ကို document လုပ်မယ် (architecture diagram ပါပြီး)၊ GitHub profile ကို သပ်ရပ်အောင် လုပ်မယ်၊ capstone demo ပြင်မယ်။ **အရေးကြီးဆုံး စည်းကမ်း — portfolio မှာ secret၊ real IP၊ real domain၊ user data လုံးဝ မထည့်ရ။** Sanitized example ပဲ သုံးပါ (example.com၊ 203.0.113.10)။

---

## Lesson 1 — Document the VPN Project

### Theory
**Project document ရဲ့ ရည်ရွယ်ချက်**က ဖတ်တဲ့လူ (အလုပ်ရှင်/interviewer) က ၅ မိနစ်အတွင်း 'ဒီလူ ဘာဆောက်ထားလဲ၊ ဘာတွေ သိလဲ' နားလည်သွားဖို့ပဲ။ ပုံစံက — (၁) **Problem**: ဘာပြဿနာကို ဖြေရှင်းတာလဲ၊ (၂) **Solution/Architecture**: ဘယ်လို ဆောက်ထားလဲ (diagram နဲ့)၊ (၃) **Tech stack**: ဘာတွေ သုံးထားလဲ၊ (၄) **Challenges**: ဘာပြဿနာတွေ ကြုံပြီး ဘယ်လို ဖြေရှင်းခဲ့လဲ၊ (၅) **Results**: နံပါတ်နဲ့ ရလဒ် (user ဘယ်နှစ်ယောက်၊ uptime ဘယ်လောက်)၊ (၆) **What I learned**: ဘာသင်ယူခဲ့လဲ။ ဒီပုံစံက interview မှာလည်း အတူတူ သုံးလို့ရတယ် (Week 46)။

**Sanitize လုပ်ပါ — အရေးကြီးဆုံး အဆင့်** — Portfolio က public ဖြစ်မယ်။ ဒါတွေ လုံးဝ မထည့်ရ — real server IP၊ real domain (production domain)၊ API key/secret/password၊ user တွေရဲ့ အချက်အလက်၊ subscription link ပုံစံအတိအကျ။ အစားထိုးသုံးပါ — example.com၊ 203.0.113.10၊ 'Singapore region server' လို ယေဘုယျ ဖော်ပြချက်။ Diagram မှာလည်း အတူတူပဲ။ Publish မလုပ်ခင် တစ်ကြောင်းချင်း ပြန်စစ်ပါ — တစ်ခါ public ဖြစ်သွားရင် ပြန်ဖျက်လည်း cache မှာ ကျန်နိုင်တယ်။

**Challenges အပိုင်းက အတန်ဖိုးအရှိဆုံး** — အလုပ်ရှင်က 'အကုန်ချောချောမွေ့မွေ့ ဖြစ်ခဲ့တယ်' ဆိုတာကို မယုံဘူး။ တကယ့် ပြဿနာနဲ့ ဖြေရှင်းခဲ့တာကို ရေးပါ — ဥပမာ server ပြောင်းတဲ့အခါ user တွေ မပြတ်အောင် traffic ကြိုရွှေ့ခဲ့တာ၊ disk ပြည့်လို့ log rotation ထည့်ခဲ့တာ၊ certificate သက်တမ်းကုန်လို့ auto-renew စီစဉ်ခဲ့တာ။ ပြဿနာ → စစ်ဆေးပုံ → ဖြေရှင်းပုံ → သင်ခန်းစာ ပုံစံနဲ့ ရေးပါ။ ဒါက Week 43 postmortem ပုံစံနဲ့ အတူတူပဲ — postmortem တွေကို portfolio အတွက် ပြန်သုံးလို့ရတယ် (sanitize လုပ်ပြီးမှ)။

**နံပါတ်နဲ့ ပြပါ** — 'User များတယ်' ဆိုတာထက် 'active user ၂၀၀ ကျော်' (ကိုယ့်တကယ့်နံပါတ် ထည့်ပါ၊ မဖောင်းပါနဲ့) က ပိုယုံကြည်ရတယ်။ Uptime၊ server အရေအတွက်၊ လည်ပတ်နေတဲ့ လ အရေအတွက် စတဲ့ နံပါတ်တွေ ထည့်ပါ။ မဖောင်းပါနဲ့ — interview မှာ အသေးစိတ် မေးရင် ဖြေနိုင်ရမယ်။ ရိုးသားတဲ့ နံပါတ်အသေးက ဖောင်းထားတဲ့ နံပါတ်အကြီးထက် သာတယ်။

**ဘယ်မှာ ထားမလဲ** — GitHub repo တစ်ခုရဲ့ README အဖြစ် ထားတာ အလွယ်ဆုံးနဲ့ အထိရောက်ဆုံးပဲ။ Repo နာမည်ကို ရှင်းရှင်းပေးပါ (ဥပမာ `vpn-project-overview`)။ Code ကိုယ်တိုင်ကို public လုပ်စရာ မလိုဘူး — document ပဲ public လုပ်လို့ရတယ်။ Code မှာ secret ပါတတ်လို့ code repo ကို private ထားပြီး document repo ကို public လုပ်တာ လုံခြုံတယ်။

### Real Life Case
Real life case — Interviewer က CV နှစ်ခုကို ကြည့်တယ်။ ပထမတစ်ခုမှာ 'Linux, Docker, Kubernetes' လို့ skill စာရင်းပဲ ပါတယ်။ ဒုတိယတစ်ခုမှာ 'Production VPN service — user ၂၀၀ ကျော်၊ Singapore server၊ architecture diagram နဲ့ incident postmortem တွေ GitHub မှာ' လို့ ပါတယ်။ ဒုတိယလူကို interview ခေါ်တယ်။ Skill စာရင်းက claim ပဲ၊ project document က သက်သေပဲ။

### Commands and Tasks
```bash
Task: draft the project document outline
grep -rn "203.0.113" portfolio/
Task: sanitize check before publishing
```
- `Task: draft the project document outline` — Task card — ကိုယ့် computer မှာ document အပိုင်းခေါင်းစဉ်တွေ (Problem, Architecture, Tech Stack, Challenges, Results, What I Learned) ကို အရင် ရေးပါ။ ပြီးမှ တစ်ပိုင်းချင်း ဖြည့်ပါ။ Expected result: အပိုင်းစုံတဲ့ outline။ Common failure: တစ်ခါတည်း အပြည့်ရေးဖို့ ကြိုးစားပြီး မပြီးတာ — outline အရင်၊ အသေးစိတ် နောက်။
  - `Task: draft the outline` = အကြမ်းပုံစံ အရင် ရေးပါ
- `grep -rn "203.0.113" portfolio/` — Document ထဲမှာ sanitized IP သုံးထားလား စစ်တယ် (ကိုယ့် computer မှာ)။ Expected output: 203.0.113.10 ပါတဲ့ စာကြောင်းတွေ။ Real IP ပါမပါကိုလည်း ကိုယ့် real IP စာလုံးနဲ့ ရှာပြီး စစ်ပါ — တွေ့ရင် ချက်ချင်း ဖျက်ပါ။ Common failure: publish လုပ်ပြီးမှ secret ပါတာ သိရတာ — publish မလုပ်ခင် စစ်ပါ။
  - `grep -rn` = folder တစ်ခုလုံး ရှာ
  - `"203.0.113"` = sanitized IP အစပိုင်း
  - `portfolio/` = portfolio folder
- `Task: sanitize check before publishing` — Task card — Publish မလုပ်ခင် document တစ်ခုလုံးကို ဖတ်ပြီး real IP/domain/secret/user data ပါမပါ စစ်ပါ။ သံသယရှိရင် ဖျက်ပါ ဒါမှမဟုတ် example နဲ့ အစားထိုးပါ။ Expected result: public လုပ်လို့ လုံခြုံတဲ့ document။ Common failure: diagram ထဲမှာ real domain ပါသွားတာ — ပုံတွေကိုပါ စစ်ပါ။
  - `Task: sanitize check` = လုံခြုံရေး စစ်ဆေးပါ
  - `before publishing` = publish မလုပ်ခင်

### Quiz Review
- Portfolio မှာ လုံးဝ မထည့်ရမှာက? — **Real server IP၊ domain၊ secret၊ user data** (Public document မှာ sanitized example ပဲ သုံးပါ — example.com၊ 203.0.113.10။)
- Project document မှာ အတန်ဖိုးအရှိဆုံး အပိုင်းက? — **Challenges — ပြဿနာနဲ့ ဖြေရှင်းခဲ့ပုံ** (အလုပ်ရှင်က တကယ့် ပြဿနာဖြေရှင်းနိုင်တာကို ကြည့်တယ်။ Postmortem ပုံစံနဲ့ ရေးပါ။)
- Code repo ကို ဘယ်လို ထားသင့်လဲ? — **Private ထားပြီး document repo ကိုပဲ public လုပ်** (Code မှာ secret ပါတတ်တယ်။ Document ပဲ public လုပ်တာ လုံခြုံတယ်။)

---

## Lesson 2 — Drawing an Architecture Diagram

### Theory
**Architecture diagram ဆိုတာ** စနစ်ရဲ့ အပိုင်းတွေနဲ့ ဆက်သွယ်ပုံကို ပုံအဖြစ် ပြတာပဲ။ စာနဲ့ တစ်မျက်နှာ ရှင်းရတာကို diagram က စက္ကန့်ပိုင်းနဲ့ ပြနိုင်တယ်။ Interview မှာ whiteboard ပေါ် diagram ဆွဲပြနိုင်တာက အမှတ်အများကြီး ရတယ်။ Diagram က လှဖို့ မလိုဘူး — ရှင်းဖို့ပဲ လိုတယ်။ Box တွေ၊ မြားတွေ၊ label တွေပဲ။

**ဆွဲနည်း အဆင့်ဆင့်** — (၁) အဓိက အပိုင်းတွေကို စာရင်းလုပ်ပါ (user/app၊ server၊ database၊ cache၊ CDN စသဖြင့် ကိုယ့်စနစ်မှာ ရှိတာတွေ)၊ (၂) User ကို ဘယ်ဘက်မှာ၊ backend ကို ညာဘက်မှာ ထားပါ (ဘယ်ကနေ ညာ ဖတ်ရအောင်)၊ (၃) Box တစ်ခုချင်းမှာ နာမည်နဲ့ tech ကို ရေးပါ (ဥပမာ 'Reverse Proxy — Nginx')၊ (၄) မြားတွေမှာ ဘာစီးဆင်းလဲ ရေးပါ (HTTPS request၊ subscription update စသဖြင့်)၊ (၅) Sanitized label ပဲ သုံးပါ (example.com)။

**Tool ရွေးချယ်မှု** — အလွယ်ဆုံးက စာသားနဲ့ ဆွဲတာ (ASCII diagram) ဒါမှမဟုတ် Mermaid (Markdown ထဲမှာ code နဲ့ diagram ဆွဲတဲ့နည်း၊ GitHub က render လုပ်ပေးတယ်)။ Mermaid ဥပမာ — `graph LR; User-->Proxy; Proxy-->Server` လို ရေးရင် GitHub README မှာ ပုံအဖြစ် ပေါ်တယ်။ တခြား free tool တွေ — draw.io (diagrams.net) က browser မှာ အခမဲ့ သုံးလို့ရတယ်။ ဘယ် tool ပဲသုံးသုံး ရှင်းလင်းမှုက အဓိကပဲ။ အသစ် tool သင်ဖို့ အချိန်အများကြီး မကုန်ပါနဲ့။

**Diagram မှာ ဘာတွေ ပြရမလဲ** — Request တစ်ခု ဘယ်လို စီးဆင်းလဲ (user ကနေ server အထိ လမ်းကြောင်း)၊ data ဘယ်မှာ သိမ်းလဲ၊ ဘယ်အပိုင်းက ဘာအလုပ် လုပ်လဲ။ အသေးစိတ် အကုန် ထည့်စရာ မလိုဘူး — အဓိက လမ်းကြောင်းကို ပြပါ။ Interviewer က အသေးစိတ် မေးရင် ပါးစပ်နဲ့ ရှင်းပြပါ။ Diagram က စကားပြောဖို့ အထောက်အကူပဲ၊ အကုန်လုံး မဟုတ်ဘူး။

**VPN project diagram ဥပမာ** — User App → (HTTPS) → Subscription Service → (config) → User App → (VPN tunnel) → VPN Server (Singapore region) → Internet။ ဒီလို လမ်းကြောင်းကို box နဲ့ မြားနဲ့ ပြပါ။ Real domain/IP မထည့်ဘဲ 'example.com'၊ '203.0.113.10' သုံးပါ။ ကိုယ့်စနစ်အမှန်နဲ့ ကိုက်အောင် ညှိပါ — မရှိတဲ့ အပိုင်းကို ရှိသလို မဆွဲပါနဲ့၊ interview မှာ မေးရင် ဖြေနိုင်ရမယ်။

### Real Life Case
Real life case — Interview မှာ 'မင်း project ကို ရှင်းပြပါ' လို့ မေးတယ်။ ကျောင်းသားတစ်ယောက်က စကားနဲ့ပဲ ပြောတော့ interviewer က လမ်းကြောင်း ပျောက်သွားတယ်။ နောက်တစ်ယောက်က 'diagram ဆွဲပြမယ်' ဆိုပြီး box တွေ ဆွဲပြတယ် — interviewer က ချက်ချင်း နားလည်ပြီး နက်နက်နဲနဲ မေးခွန်းတွေ မေးလာတယ်။ Diagram က စကားဝိုင်းကို ပြောင်းလဲပစ်တယ်။

### Commands and Tasks
```bash
Task: list the components first
Task: draw it with Mermaid in the README
git add README.md && git commit -m "add architecture diagram"
```
- `Task: list the components first` — Task card — Diagram မဆွဲခင် စနစ်ရဲ့ အဓိက အပိုင်းတွေကို စာရင်းလုပ်ပါ (user app၊ proxy၊ server၊ database စသဖြင့် ကိုယ့်စနစ်မှာ တကယ်ရှိတာတွေ)။ Expected result: အပိုင်း ၄-၇ ခု စာရင်း။ Common failure: မရှိတဲ့ အပိုင်းကို ထည့်ဆွဲတာ — interview မှာ ဖြေမနိုင်ဖြစ်မယ်။
  - `Task: list the components` = အပိုင်းတွေ စာရင်းလုပ်ပါ
  - `first` = အရင်ဆုံး
- `Task: draw it with Mermaid in the README` — Task card — README.md ထဲမှာ Mermaid code block ထည့်ပါ။ ဥပမာ: ```mermaid graph LR; User-->Proxy; Proxy-->Server ``` ပုံစံ။ GitHub မှာ push လုပ်ပြီး render ဖြစ်လား စစ်ပါ။ Expected result: README မှာ diagram ပုံ ပေါ်တယ်။ Common failure: Mermaid syntax မှားရင် code အတိုင်းပဲ ပေါ်နေမယ် — GitHub မှာ စစ်ပြီး ပြင်ပါ။
  - `Task: draw with Mermaid` = Mermaid နဲ့ diagram ဆွဲပါ
  - `in the README` = README ထဲမှာ
- `git add README.md && git commit -m "add architecture diagram"` — Diagram ပါတဲ့ README ကို commit လုပ်တယ်။ Expected output: commit အကျဉ်းချုပ်။ Push လုပ်ပြီး GitHub မှာ diagram ပေါ်မပေါ် စစ်ပါ။ Common failure: local မှာပဲ ကြည့်ပြီး GitHub render ကို မစစ်တာ။
  - `git add README.md` = README ကို stage လုပ်
  - `git commit -m "..."` = commit လုပ်

### Quiz Review
- Architecture diagram ရဲ့ အဓိက ရည်ရွယ်ချက်က? — **စနစ်ရဲ့ အပိုင်းတွေနဲ့ request စီးဆင်းပုံကို ရှင်းရှင်း ပြဖို့** (ရှင်းလင်းမှုက အဓိက။ အသေးစိတ်ကို ပါးစပ်နဲ့ ရှင်းပြပါ။)
- Mermaid diagram ကို ဘယ်မှာ ထားရင် GitHub က ပုံအဖြစ် ပြပေးလဲ? — **README.md ထဲက mermaid code block** (GitHub က Markdown ထဲက Mermaid code ကို diagram အဖြစ် render လုပ်ပေးတယ်။)

---

## Lesson 3 — GitHub Profile and README Cleanup

### Theory
**GitHub profile က ကိုယ့် CV ရဲ့ တစ်စိတ်တစ်ပိုင်း** ပဲ။ အလုပ်ရှင်က profile ကို ဖွင့်ကြည့်တဲ့အခါ ပထမမြင်ရတာက — profile README (ရှိရင်)၊ pinned repo တွေ၊ contribution graph (commit မှတ်တမ်း)။ William ရဲ့ linux-notes repo က အပတ်တိုင်း commit လုပ်ထားတာမို့ contribution graph က သင်ယူမှု သက်သေပဲ။ ဒီအပတ်မှာ profile ကို သပ်ရပ်အောင် လုပ်မယ်။

**Profile README ဆောက်နည်း** — GitHub မှာ ကိုယ့် username နဲ့ အတိအကျတူတဲ့ repo ဆောက်ပါ (ဥပမာ username က `exampleuser` ဆိုရင် repo နာမည်လည်း `exampleuser`)။ အဲဒီ repo ရဲ့ README.md က profile စာမျက်နှာမှာ ပေါ်တယ်။ ပါရမှာတွေ — ကိုယ်ဘယ်သူလဲ တစ်ကြောင်း၊ skill တွေ၊ အဓိက project link တွေ၊ ဆက်သွယ်ရန် (email/LinkedIn ရှိရင်)။ ရှည်စရာ မလိုဘူး — ရှင်းရှင်းနဲ့ link တွေ မှန်ဖို့ပဲ လိုတယ်။ Prerequisite — GitHub account ရှိပြီးသား ဖြစ်ရမယ် (Week 1 မှာ ဆောက်ထားတယ်)၊ ကိုယ့် computer ကနေ git push လုပ်လို့ရရမယ်။

**Repo တွေ သပ်ရပ်အောင် လုပ်ပါ** — Repo တိုင်းမှာ README ရှိရမယ် (ဘာလုပ်တဲ့ repo လဲ တစ်ပိုဒ်)။ မလိုတော့တဲ့ စမ်းသပ်� repo တွေကို private လုပ်ပါ ဒါမှမဟုတ် archive လုပ်ပါ။ အကောင်းဆုံး repo ၃-၆ ခုကို pin လုပ်ပါ (profile မှာ အရင်ပေါ်အောင်) — VPN project document၊ linux-notes၊ runbook တွေ။ Repo နာမည်တွေက ရှင်းရှင်းဖြစ်ရမယ် — `test123` လို နာမည်က မကောင်းဘူး။

**Secret စစ်ဆေးချက် — publish မလုပ်ခင်** — Repo တစ်ခုကို public မလုပ်ခင် history တစ်ခုလုံးမှာ secret ပါမပါ စစ်ပါ။ Secret က နောက်ဆုံး commit မှာ မပါပေမယ့် အရင် commit မှာ ပါနေနိုင်တယ်။ သံသယရှိရင် အဲဒီ repo ကို public မလုပ်ပါနဲ့ — document အသစ်ကို repo အသစ်မှာ သန့်သန့်ရှင်းရှင်း ဆောက်ပါ။ Secret ပေါက်သွားရင် အဲဒီ secret ကို ချက်ချင်း ပြောင်းပါ (rotate) — ဖျက်ရုံနဲ့ မလုံလောက်ဘူး၊ တစ်ယောက်ယောက် ကူးထားနိုင်တယ်။

**linux-notes repo က သက်သေပဲ** — အပတ်တိုင်း commit လုပ်ထားတဲ့ notes repo က 'ဒီလူက ပုံမှန် သင်ယူနေတယ်၊ document လုပ်တတ်တယ်' ဆိုတာကို ပြတယ်။ README မှာ 'Linux/Cloud/DevOps သင်ယူမှု မှတ်တမ်း — အပတ်စဉ် notes နဲ့ lab တွေ' လို့ ရှင်းပြထားပါ။ ဒါက certificate ထက်တောင် တချို့ အလုပ်ရှင်အတွက် ပိုယုံကြည်ရတယ် — လုပ်ထားတာကို မြင်ရလို့ပဲ။

### Real Life Case
Real life case — Hiring manager တစ်ယောက်က candidate ရဲ့ GitHub ကို ဖွင့်ကြည့်တယ်။ Repo တွေမှာ README မရှိ၊ နာမည်တွေက test1, test2၊ နောက်ဆုံး commit က လွန်ခဲ့တဲ့ တစ်နှစ်။ နောက် candidate ရဲ့ profile မှာ ရှင်းတဲ့ README၊ pinned project တွေ၊ အပတ်တိုင်း commit တွေ ရှိတယ်။ ဒုတိယလူကို interview ခေါ်တယ်။ GitHub profile က အလုပ်ရဖို့ အခွင့်အရေးကို တိုက်ရိုက် ထိခိုက်တယ်။

### Commands and Tasks
```bash
Task: create the profile README repo
git clone git@github.com:exampleuser/exampleuser.git
Task: pin your best repositories
Task: check for secrets before going public
```
- `Task: create the profile README repo` — Task card — GitHub website မှာ ကိုယ့် username နဲ့ အတိအကျတူတဲ့ repo အသစ် ဆောက်ပါ (public)။ README.md မှာ ကိုယ်ဘယ်သူလဲ၊ skill၊ project link တွေ ရေးပါ။ Expected result: profile စာမျက်နှာမှာ README ပေါ်တယ်။ Common failure: repo နာမည် username နဲ့ မတူတာ — အတိအကျ တူရမယ်။
  - `Task: create the profile README repo` = profile README repo ဆောက်ပါ
- `git clone git@github.com:exampleuser/exampleuser.git` — Profile repo ကို ကိုယ့် computer ကို clone လုပ်တယ် (exampleuser က ဥပမာ — ကိုယ့် username နဲ့ အစားထိုးပါ)။ Expected output: folder အသစ် ဖြစ်လာတယ်။ Common failure: SSH key မချိတ်ထားရင် permission denied ပြမယ် — Week 1 က SSH setup ကို ပြန်စစ်ပါ။
  - `git clone` = repo ကို local ကို ချပါ
  - `git@github.com:exampleuser/exampleuser.git` = repo လိပ်စာ (ဥပမာ)
- `Task: pin your best repositories` — Task card — GitHub profile မှာ 'Customize your pins' ကနေ အကောင်းဆုံး repo ၃-၆ ခုကို pin လုပ်ပါ (VPN project document၊ linux-notes စသဖြင့်)။ Expected result: profile မှာ အဲဒီ repo တွေ အရင်ပေါ်တယ်။ Common failure: စမ်းသပ် repo တွေကို pin လုပ်မိတာ — အကောင်းဆုံးတွေကိုပဲ ရွေးပါ။
  - `Task: pin your best repositories` = အကောင်းဆုံး repo တွေ pin လုပ်ပါ
- `Task: check for secrets before going public` — Task card — Repo ကို public မလုပ်ခင် secret ပါမပါ စစ်ပါ။ သံသယရှိရင် public မလုပ်ဘဲ document အသစ်ကို repo အသစ်မှာ ဆောက်ပါ။ Expected result: လုံခြုံတဲ့ public repo တွေ။ Common failure: နောက်ဆုံး commit ကိုပဲ စစ်ပြီး history ကို မစစ်တာ။
  - `Task: check for secrets` = secret ပါမပါ စစ်ပါ
  - `before going public` = public မလုပ်ခင်

### Quiz Review
- Profile README repo ရဲ့ နာမည်က ဘာဖြစ်ရမလဲ? — **ကိုယ့် username နဲ့ အတိအကျတူရမယ်** (Username နဲ့ တူတဲ့ repo ရဲ့ README က profile မှာ ပေါ်တယ်။)
- Repo တစ်ခုမှာ secret ပါနေတာ တွေ့တယ်။ ဘာလုပ်မလဲ? — **Public မလုပ်ဘဲ secret ကို rotate လုပ်၊ document အသစ်ကို repo အသစ်မှာ ဆောက်** (History မှာ secret ကျန်နိုင်တယ်။ Rotate လုပ်ပြီး သန့်တဲ့ repo အသစ် ဆောက်ပါ။)

---

## Lesson 4 — Capstone Demo: Show, Do Not Just Tell

### Theory
**Capstone demo ဆိုတာ** ကိုယ်လုပ်ထားတာကို လက်တွေ့ ပြတာပဲ။ Document က ဖတ်ရတာ၊ demo က မြင်ရတာ။ Interview မှာ 'demo ပြနိုင်လား' လို့ မေးတတ်တယ်။ Demo ပုံစံ သုံးမျိုး — (၁) **Live demo**: တကယ် run ပြတာ (အန္တရာယ်ရှိတယ် — internet/server ပြဿနာ ဖြစ်နိုင်တယ်)၊ (၂) **Recorded video**: ကြိုရိုက်ထားတဲ့ video အတို (လုံခြုံတယ်၊ ပြန်ကြည့်လို့ရတယ်)၊ (၃) **Screenshot/doc walkthrough**: ပုံတွေနဲ့ ရှင်းပြတာ (အလုံခြုံဆုံး)။ အကောင်းဆုံးက video + doc နှစ်ခုလုံး ရှိတာ။

**Demo video အတို လုပ်နည်း** — ၃-၅ မိနစ်ထက် မရှည်ပါနဲ့။ ပုံစံ — (၁) ပြဿနာက ဘာလဲ (၃၀ စက္ကန့်)၊ (၂) Architecture diagram ပြပြီး ရှင်းပြ (၁ မိနစ်)၊ (၃) တကယ် အလုပ်လုပ်တာ ပြပါ (၂ မိနစ် — ဥပမာ app ကနေ ချိတ်ပြတာ၊ dashboard ပြတာ)၊ (၄) သင်ယူခဲ့တာ တစ်ကြောင်း။ Screen recording tool က ကိုယ့် computer/phone မှာ ရှိပြီးသား ဖြစ်တတ်တယ်။ **သတိ — video မှာ real IP/domain/secret/user data မပေါ်အောင် စစ်ပါ။** Lab/demo environment ကို သုံးပါ၊ production ကို မပြပါနဲ့။

**Demo script ရေးပါ** — မရိုက်ခင် ဘာပြောမလဲ အကြမ်းရေးပါ။ အလွတ်ကျက်စရာ မလိုဘူး — အချက်တွေ စီထားရုံပဲ။ ပထမအကြိမ် ရိုက်တာ မကောင်းရင် ပြန်ရိုက်ပါ — ဒါက video ရဲ့ အားသာချက်ပဲ။ အသံက ရှင်းဖို့ လိုတယ်၊ တိတ်ဆိတ်တဲ့နေရာမှာ ရိုက်ပါ။ English လို ပြောနိုင်ရင် ပိုကောင်းတယ် (အလုပ်ရှင် ပိုများများ ကြည့်နိုင်တယ်) ဒါပေမယ့် မဖြစ်မနေ မဟုတ်ဘူး — ရှင်းလင်းမှုက အဓိက။

**Portfolio page ဆောက်ပါ** — Roadmap lab အတိုင်း portfolio page တစ်ခု ဆောက်ရမယ်။ အလွယ်ဆုံးက GitHub Pages (အခမဲ့) — repo ထဲက HTML/Markdown ကို website အဖြစ် ပြပေးတယ်။ Page မှာ ပါရမှာတွေ — ကိုယ်ဘယ်သူလဲ၊ project တွေ (diagram + link)၊ skill တွေ၊ certificate (ရှိရင်)၊ ဆက်သွယ်ရန်။ အလှအပထက် ရှင်းလင်းမှုနဲ့ link မှန်မှုက အရေးကြီးတယ်။ Custom domain ဝယ်စရာ မလိုဘူး — GitHub Pages ရဲ့ အခမဲ့ လိပ်စာနဲ့ လုံလောက်တယ်။ ပိုက်ဆံကုန်မယ့် service ကို မဝယ်ခင် အခမဲ့နဲ့ လုံလောက်လား အရင် စဉ်းစားပါ။

**Demo ကို စမ်းပါ** — Portfolio page link ကို ဖွင့်ကြည့်ပါ၊ video ကို ကြည့်ပါ၊ link တွေ အကုန် အလုပ်လုပ်လား စစ်ပါ။ သူငယ်ချင်းတစ်ယောက်ကို ပြပြီး '၅ မိနစ်အတွင်း ငါ ဘာလုပ်ထားလဲ နားလည်လား' မေးပါ။ နားမလည်ရင် ရှင်းလင်းမှု လိုနေသေးတယ်။ Portfolio က ကိုယ့်အတွက် မဟုတ်ဘူး — ဖတ်တဲ့လူအတွက် ဖြစ်တယ်။

### Real Life Case
Real life case — Candidate တစ်ယောက်က interview မှာ live demo ပြဖို့ ကြိုးစားတယ်၊ internet ပြတ်သွားလို့ demo ပျက်သွားတယ်။ နောက် candidate က ကြိုရိုက်ထားတဲ့ ၄ မိနစ် video ကို ပြတယ် — ချောချောမွေ့မွေ့ ပြီးသွားတယ်။ သင်ခန်းစာ — live demo က အန္တရာယ်ရှိတယ်၊ recorded demo က လုံခြုံတယ်။ နှစ်ခုလုံး ပြင်ထားရင် အကောင်းဆုံးပဲ။

### Commands and Tasks
```bash
Task: write the demo script outline
Task: record a short demo video
Task: build the portfolio page
curl -I https://example.com
```
- `Task: write the demo script outline` — Task card — Demo video အတွက် အချက်တွေ ရေးပါ — ပြဿနာ၊ architecture၊ လက်တွေ့ပြ၊ သင်ယူခဲ့တာ။ ၃-၅ မိနစ် စာလောက်။ Expected result: ရိုက်ဖို့ အသင့် outline။ Common failure: script မရှိဘဲ ရိုက်ပြီး လမ်းကြောင်း ပျောက်တာ။
  - `Task: write the demo script` = demo script ရေးပါ
  - `outline` = အကြမ်းပုံစံ
- `Task: record a short demo video` — Task card — Screen recording နဲ့ ၃-၅ မိနစ် demo video ရိုက်ပါ။ Lab/demo environment သုံးပါ၊ real IP/secret မပေါ်အောင် စစ်ပါ။ Expected result: ရှင်းလင်းတဲ့ video file။ Common failure: production ကို ပြမိပြီး user data ပေါ်သွားတာ — မရိုက်ခင် စစ်ပါ။
  - `Task: record a demo video` = demo video ရိုက်ပါ
  - `short` = အတို (၃-၅ မိနစ်)
- `Task: build the portfolio page` — Task card — GitHub Pages နဲ့ portfolio page ဆောက်ပါ (အခမဲ့)။ Project၊ skill၊ certificate၊ ဆက်သွယ်ရန် ထည့်ပါ။ Expected result: ဖွင့်လို့ရတဲ့ portfolio link။ Common failure: link တွေ မစစ်ဘဲ publish လုပ်တာ — တစ်ခုချင်း ဖွင့်စစ်ပါ။
  - `Task: build the portfolio page` = portfolio page ဆောက်ပါ
- `curl -I https://example.com` — Portfolio page တုံ့ပြန်လား စစ်တဲ့နည်း (example.com က ဥပမာ — ကိုယ့် portfolio link နဲ့ အစားထိုးပါ)။ Expected output: `HTTP/2 200`။ Common failure: 404 ဆိုရင် page မတက်သေးတာ ဒါမှမဟုတ် link မှားတာ။
  - `curl -I` = header ပဲ ယူပါ
  - `https://example.com` = portfolio link (ဥပမာ)

### Quiz Review
- Demo video က live demo ထက် ဘာကြောင့် လုံခြုံလဲ? — **Internet/server ပြဿနာကြောင့် ပျက်စရာ မရှိဘူး၊ ပြန်ရိုက်လို့ရတယ်** (Live demo က ပတ်ဝန်းကျင်အပေါ် မူတည်တယ်။ Recorded က ထိန်းချုပ်လို့ရတယ်။)
- Portfolio page အတွက် အကောင်းဆုံး စတင်နည်းက? — **GitHub Pages အခမဲ့နဲ့ စပြီး ရှင်းလင်းမှုကို အာရုံစိုက်** (အခမဲ့နဲ့ လုံလောက်တယ်။ ပိုက်ဆံကုန်မယ့်ဟာကို မဝယ်ခင် စဉ်းစားပါ။)

---

## Lesson 5 — Guided Lab: Build the Portfolio Page

### Theory
ဒီ lab မှာ **portfolio page တစ်ခု အပြည့်အစုံ** ဆောက်ရမယ် — roadmap lab အတိုင်းပဲ။ အဆင့်တွေက Module 1-4 ကို စုထားတာ — project document ရေး၊ diagram ဆွဲ၊ GitHub profile သပ်ရပ်အောင်လုပ်၊ demo ပြင်၊ portfolio page publish လုပ်။ တစ်ရက်တည်းနဲ့ အကုန်ပြီးဖို့ မလိုဘူး — အပတ်အတွင်း တစ်ဆင့်ချင်း လုပ်ပါ။

**Prerequisite တွေ** — ကိုယ့် computer၊ GitHub account (Week 1 က)၊ git push လုပ်လို့ရတဲ့ အခြေအနေ၊ linux-notes repo၊ VPN project အချက်အလက်တွေ (sanitized လုပ်ဖို့)။ အကုန်လုံး အခမဲ့ tool တွေပဲ သုံးမယ် — GitHub၊ GitHub Pages၊ Mermaid။ ပိုက်ဆံကုန်စရာ မရှိဘူး။

**အဆင့်ဆင့်** — (၁) VPN project document ကို repo အသစ်မှာ ရေးပါ (sanitize စစ်ပြီး)။ (၂) Mermaid diagram ထည့်ပြီး GitHub မှာ render စစ်ပါ။ (၃) Profile README ဆောက်ပြီး repo တွေ pin လုပ်ပါ။ (၄) Demo video အတို ရိုက်ပါ ဒါမှမဟုတ် screenshot walkthrough လုပ်ပါ။ (၅) Portfolio page ကို GitHub Pages နဲ့ publish လုပ်ပြီး link တွေ စစ်ပါ။

**နောက်ဆုံး စစ်ဆေးချက်** — Portfolio link ကို incognito/private window မှာ ဖွင့်ကြည့်ပါ (login မလုပ်ထားတဲ့ အမြင်နဲ့)။ Link တိုင်း အလုပ်လုပ်လား၊ diagram ပေါ်လား၊ secret ပါနေလား စစ်ပါ။ သူငယ်ချင်းတစ်ယောက်ကို ပြပြီး feedback ယူပါ။ ပြီးရင် မှတ်တမ်းကို commit လုပ်ပါ။

**Portfolio က အသက်ရှင်နေတဲ့ အရာ** — Project အသစ် လုပ်တိုင်း၊ certificate ရတိုင်း update လုပ်ပါ။ တစ်ခါဆောက်ပြီး ပစ်ထားရင် တန်ဖိုး ကျသွားတယ်။ လစဉ် တစ်ခါ ပြန်ကြည့်ပြီး update လုပ်တဲ့ အလေ့အကျင့် လုပ်ပါ။

### Real Life Case
Real life case — Portfolio ဆောက်ပြီးတဲ့ ကျောင်းသားက အလုပ်လျှောက်တဲ့အခါ CV နဲ့အတူ portfolio link ကို ထည့်ပို့တယ်။ Interviewer က link ကို ဖွင့်ကြည့်ပြီး project document နဲ့ diagram ကို မြင်တော့ interview မှာ နက်နက်နဲနဲ မေးခွန်းတွေ မေးလာတယ် — အဲဒါက ကောင်းတဲ့လက္ခဏာပဲ၊ စိတ်ဝင်စားလို့ မေးတာ။ Portfolio မရှိတဲ့လူက အဲဒီအခွင့်အရေး မရဘူး။

### Commands and Tasks
```bash
mkdir -p portfolio && cd portfolio
git init
Task: write README with diagram and links
git add . && git commit -m "portfolio v1"
Task: publish and test every link
```
- `mkdir -p portfolio && cd portfolio` — ကိုယ့် computer မှာ portfolio folder ဆောက်ပြီး ဝင်တယ်။ Expected output: ဘာမှ မပြဘူး၊ prompt မှာ folder နာမည် ပြောင်းသွားမယ်။ Common failure: မှားတဲ့နေရာမှာ ဆောက်မိတာ — `pwd` နဲ့ စစ်ပါ။
  - `mkdir -p portfolio` = portfolio folder ဆောက်
  - `&& cd portfolio` = ပြီးရင် အထဲ ဝင်
- `git init` — Folder ကို git repo အဖြစ် စတယ်။ Expected output: `Initialized empty Git repository...`။ Common failure: repo ရှိပြီးသား folder မှာ ထပ် init လုပ်တာ — အန္တရာယ်မရှိပေမယ့် မလိုဘူး။
  - `git init` = git repo စပါ
- `Task: write README with diagram and links` — Task card — README.md မှာ project document၊ Mermaid diagram၊ link တွေ ရေးပါ။ Sanitize စစ်ပြီးမှ ဆက်လုပ်ပါ။ Expected result: အပိုင်းစုံတဲ့ README။ Common failure: real IP/domain ပါသွားတာ — publish မလုပ်ခင် တစ်ကြောင်းချင်း စစ်ပါ။
  - `Task: write README` = README ရေးပါ
  - `with diagram and links` = diagram နဲ့ link ပါပြီး
- `git add . && git commit -m "portfolio v1"` — Portfolio ကို commit လုပ်တယ်။ Expected output: commit အကျဉ်းချုပ်။ Common failure: commit message မပါရင် editor ပွင့်လာမယ်။
  - `git add .` = stage လုပ်
  - `git commit -m "..."` = commit လုပ်
- `Task: publish and test every link` — Task card — GitHub ကို push လုပ်ပြီး portfolio page ကို publish လုပ်ပါ။ Link တိုင်းကို incognito window မှာ ဖွင့်စစ်ပါ။ Expected result: အကုန် အလုပ်လုပ်တယ်။ Common failure: ကိုယ့် browser မှာ login ဝင်ထားလို့ ပေါ်နေပေမယ့် သူများမှာ မပေါ်တာ — incognito နဲ့ စစ်ပါ။
  - `Task: publish` = publish လုပ်ပါ
  - `test every link` = link တိုင်း စစ်ပါ

### Quiz Review
- Portfolio publish လုပ်ပြီးရင် နောက်ဆုံး စစ်ဆေးချက်က? — **Incognito window မှာ link တိုင်း ဖွင့်စစ်၊ secret ပါမပါ ကြည့်** (Login မလုပ်ထားတဲ့ အမြင်နဲ့ စစ်မှ တကယ့်အခြေအနေ သိရမယ်။)
- Portfolio ကို ဘယ်လို ထိန်းသိမ်းရမလဲ? — **Project/certificate အသစ်ရတိုင်း update လုပ်** (အသက်ရှင်နေတဲ့ document ပဲ။ ပုံမှန် update လုပ်ပါ။)
- Portfolio page အတွက် custom domain ဝယ်ဖို့ လိုလား? — **မလိုဘူး — GitHub Pages အခမဲ့ လိပ်စာနဲ့ လုံလောက်တယ်၊ ရှင်းလင်းမှုက အဓိက** (ပိုက်ဆံကုန်မယ့်ဟာကို မဝယ်ခင် အခမဲ့နဲ့ လုံလောက်လား အရင် စဉ်းစားပါ။)

---

## Terminal and Task Practice
- Folder တစ်ခုလုံးမှာ စာသား ရှာတဲ့ command (စာကြောင်းနံပါတ်ပါ) → `grep -rn` (hint: grep -r -n)
- Git repo အသစ် စတဲ့ command → `git init` (hint: git init)
- Repo ကို local ကို clone လုပ်တဲ့ command ပုံစံ → `git clone` (hint: git clone + လိပ်စာ)
- အပြောင်းအလဲ အကုန် stage လုပ်တဲ့ command → `git add .` (hint: git add + dot)
- GitHub ကို push လုပ်တဲ့ command → `git push` (hint: git push)
- Website header စစ်တဲ့ command (site: example.com) → `curl -I https://example.com` (hint: curl -I + URL)
- လက်ရှိ folder ကြည့်တဲ့ command → `pwd` (hint: pwd)

## Checklist
- [ ] VPN project document ရေးပြီးပြီ (Problem/Architecture/Challenges/Results ပါပြီး)
- [ ] Document/diagram/video မှာ real IP/domain/secret/user data မပါဘူး
- [ ] Architecture diagram ဆွဲပြီး GitHub မှာ render ဖြစ်တာ စစ်ပြီးပြီ
- [ ] GitHub profile README ဆောက်ပြီးပြီ
- [ ] အကောင်းဆုံး repo တွေ pin လုပ်ပြီး README တွေ သပ်ရပ်ပြီ
- [ ] Demo video အတို ဒါမှမဟုတ် screenshot walkthrough အသင့်ရှိပြီ
- [ ] Portfolio page publish လုပ်ပြီး link တိုင်း စစ်ပြီးပြီ
- [ ] Portfolio မှတ်တမ်းကို commit + push ပြီးပြီ

## Exam Cases
> Case: interviewer က 'မင်းရဲ့ အကောင်းဆုံး project ကို ရှင်းပြပါ' ဆိုရင် ဘယ်လို ဖြေမလဲ။

Project document ပုံစံနဲ့ စဉ်းစားပါ — Problem က ဘာလဲ၊ Architecture ကို diagram နဲ့ ဘယ်လို ပြမလဲ၊ Challenges မှာ ဘာပြဿနာ ဖြေရှင်းခဲ့လဲ၊ Results ကို နံပါတ်နဲ့ ဘယ်လို ပြောမလဲ။ ၂-၃ မိနစ် အတွင်း ပြောနိုင်အောင် စီပါ။ Secret/real IP မပြောမိဖို့ မှတ်ပါ။

> Case: portfolio မှာ VPN project ကို ပြချင်တယ် ဒါပေမယ့် code မှာ secret တွေ ပါနေတယ်။ ဘယ်လို လုပ်မလဲ?

Code repo ကို private ထားပြီး document repo ကို public လုပ်ပုံ စဉ်းစားပါ။ Sanitize လုပ်ပုံ (example.com၊ 203.0.113.10)၊ history မှာ secret ပါမပါ စစ်ပုံ၊ secret ပေါက်ရင် rotate လုပ်ပုံ စဉ်းစားပါ။

> Case: GitHub profile မှာ repo တွေ ရှုပ်နေတယ်၊ README မရှိဘူး။ အလုပ်လျှောက်ခါနီး ဘာတွေ အရင် ပြင်ရမလဲ?

Profile README ဆောက်ပုံ၊ အကောင်းဆုံး repo pin လုပ်ပုံ၊ repo တိုင်းမှာ README တစ်ပိုဒ် ထည့်ပုံ၊ စမ်းသပ် repo တွေ private/archive လုပ်ပုံ စဉ်းစားပါ။ linux-notes repo က သင်ယူမှု သက်သေ ဖြစ်ပုံ ပြောပါ။

## Cheat Sheet
```bash
Task: sanitize first   # Real IP/domain/secret/user data မထည့်ရ
example.com / 203.0.113.10   # Sanitized example တွေ သုံး
Task: project document   # Problem/Architecture/Challenges/Results
Task: Mermaid diagram   # README ထဲမှာ diagram ဆွဲ
grep -rn "203.0.113" portfolio/   # Sanitized IP သုံးထားလား စစ်
Task: profile README   # Username နဲ့ တူတဲ့ repo ဆောက်
Task: pin repositories   # အကောင်းဆုံး repo ၃-၆ ခု pin လုပ်
Task: demo video   # ၃-၅ မိနစ် recorded demo
Task: GitHub Pages   # အခမဲ့ portfolio page publish
curl -I https://example.com   # Page တုံ့ပြန်လား စစ် (ဥပမာ)
git add . && git commit -m "..."   # Commit လုပ်
git push   # GitHub ကို တင်
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Programming Mental Models — Beyond Syntax](#/deep/programming-mental-models)** — Syntax တတ်တာက အစပဲ ရှိသေးတယ် — semantics နဲ့ pragmatics ထိ ရောက်မှ language ကို တကယ်ပိုင်တာပါ။ Chauffeur knowledge နဲ့ real knowledge ကွာခြားချက်ကို ဒီမှာ ဖတ်ပါ။
- **[Learning How to Learn — From Shallow to Deep](#/deep/learning-how-to-learn)** — 'ငါ မသိသေးဘူး' လို့ သိလာတာက ဆုတ်ယုတ်တာ မဟုတ်ဘူး — competence stage တက်လာတာပါ။ Cognitive load ကို စီမံပြီး deliberate practice လုပ်ရင် နက်ရှိုင်းမှုက စုပုံလာတယ်။
