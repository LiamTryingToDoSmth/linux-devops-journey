# Week 41 Notes — Choose a Certification + Find Gaps
4–10 Oct 2027 · Certification & SRE

## Goal
ဒီအပတ်မှာ LFCS လား AWS လား CKA လား — certificate တစ်ခုကို ရွေးပြီး စီစဉ်မယ်။ စာမေးပွဲ အမျိုးအစားတွေ နှိုင်းယှဉ်တာ၊ အလုပ်ဈေးကွက် data နဲ့ ရွေးတာ၊ blueprint ဖတ်ပြီး domain အလိုက် ကိုယ့် အားနည်းချက် မှတ်တာ၊ mock test ဖြေပြီး gap စာရင်း ထုတ်တာ၊ study plan ဆောက်တာ။ အပတ်ကုန်ရင် ✅ cert ရွေးပြီး၊ ✅ gap သိပြီး၊ ✅ study plan ရှိ ရမယ်။ ဒီအပတ်က command အပတ် မဟုတ်ဘူး — ဆုံးဖြတ်ချက်နဲ့ အစီအစဉ် အပတ်ပဲ။

> ⚠️ Cost rule — ဒီအပတ်မှာ ဘာမှ မဝယ်ပါနဲ့။ ရွေးချယ်၊ blueprint ဖတ်၊ mock ဖြေ၊ plan ချ — ဒါပဲ လုပ်ပါ။ Exam ကို mock မှာ passing ထက် 10% ပိုရမှ ဝယ်ပါ။ ဈေးနှုန်းတွေက ပြောင်းတတ်လို့ official site မှာ အမြဲ ပြန်စစ်ပါ၊ sale အချိန်ကို စောင့်ရင် အများကြီး သက်သာနိုင်တယ်။

---

## Lesson 1 — The Certification Landscape: LFCS, CKA, AWS, and Friends
### Theory
**အရင် မြေပုံကို ကြည့်မယ်။** ဒီသင်ရိုးက Linux → Cloud → DevOps → Kubernetes အထိ သွားခဲ့ပြီ။ Certificate ရွေးချယ်စရာတွေက ဒီလမ်းကြောင်းအတိုင်းပဲ ရှိတယ် — **LFCS** (Linux Foundation Certified System Administrator) က Linux လက်တွေ့၊ **CKA** (Certified Kubernetes Administrator) က Kubernetes လက်တွေ့၊ **AWS Certified Solutions Architect – Associate (SAA)** က AWS cloud ဒီဇိုင်း၊ **AWS Certified Cloud Practitioner** က cloud အခြေခံ၊ **Terraform Associate** က Infrastructure as Code။ တစ်ခုချင်းစီက မတူတဲ့ အရည်အချင်းကို သက်သေပြတယ် — "အကောင်းဆုံး certificate" ဆိုတာ မရှိဘူး၊ "ကိုယ့်ရည်မှန်းချက်နဲ့ ကိုက်တဲ့ certificate" ပဲ ရှိတယ်။

**LFCS — Linux လက်တွေ့ စာမေးပွဲ။** Multiple choice မဟုတ်ဘူး — တကယ့် Linux machine ပေါ်မှာ အချိန် ၂ နာရီအတွင်း လက်တွေ့ အလုပ် ၁၇-၂၀ ခုလောက် လုပ်ပြရတယ် (user ဆောက်၊ permission ပြင်၊ service စီမံ၊ network config၊ storage စသဖြင့်)။ ဒီသင်ရိုးရဲ့ Week 1-20 လောက်က LFCS အတွက် တိုက်ရိုက် အခြေခံပဲ။ ဈေးနှုန်း တစ်ခု $445 ဝန်းကျင် (2026 အကုန် ဈေး — ဝယ်ခါနီး official site မှာ ပြန်စစ်ပါ)၊ **retake တစ်ကြိမ် ပါပြီးသား**၊ killer.sh simulator လေ့ကျင့်ခန်း ၂ ကြိမ် ပါတယ်၊ ဝယ်ပြီး ၁၂ လအတွင်း ဖြေလို့ရတယ်၊ certificate က ၂ နှစ် သက်တမ်းရှိတယ်။

**CKA — Kubernetes လက်တွေ့ စာမေးပွဲ။** LFCS လိုပဲ performance-based — တကယ့် cluster တွေပေါ်မှာ အချိန် ၂ နာရီ၊ အလုပ် ၁၅-၂၀ ခုလောက် (deployment ဆောက်၊ service ချိတ်၊ pod debug၊ network policy၊ upgrade စသဖြင့်)။ Week 33-40 က CKA အတွက် အခြေခံပဲ။ ဈေးနှုန်း $445 ဝန်းကျင်၊ retake တစ်ကြိမ်နဲ့ simulator ၂ ကြိမ် ပါတယ်၊ ၂ နှစ် သက်တမ်း။ CKA က Kubernetes အလုပ်တွေမှာ အသိအမှတ်ပြုမှု မြင့်တယ်၊ ဒါပေမယ့် Linux အခြေခံ အားနည်းရင် CKA က ခက်မယ် — cluster ပြဿနာ တော်တော်များများက Linux ပြဿနာပဲ။

**AWS certificate တွေ — multiple choice စာမေးပွဲ။** **Cloud Practitioner** ($100 ဝန်းကျင်၊ ၆၅ မေးခွန်း၊ ၉၀ မိနစ်) က cloud သဘောတရားနဲ့ AWS service အမည်တွေ သိလား စစ်တာ — beginner အတွက် ဝင်ပေါက်။ **Solutions Architect – Associate** ($150 ဝန်းကျင်၊ ၆၅ မေးခွန်း၊ ၁၃၀ မိနစ်) က AWS ပေါ်မှာ system ဒီဇိုင်း ဆွဲတတ်လား စစ်တာ — အလုပ်ဈေးကွက်မှာ တောင်းဆိုမှု အများဆုံး cloud certificate တွေထဲက တစ်ခု။ နှစ်ခုလုံး ၃ နှစ် သက်တမ်း၊ **retake မပါဘူး** (ကျရင် ထပ်ဝယ်ရတယ်)။ လက်တွေ့ မဟုတ်လို့ စာဖတ်ပြီး အလွတ်ကျက်ရုံနဲ့ အောင်နိုင်ပေမယ့် အလုပ်ရှင်တွေက ဒါကို သိတယ် — လက်တွေ့ project နဲ့ တွဲပြမှ တန်ဖိုး ရှိတယ်။

**ဈေးနှုန်းနဲ့ စည်းကမ်းတွေ ပြောင်းတတ်တယ် — official site က အမှန်ပဲ။** အပေါ်က ဈေးတွေက 2026 အကုန်ပိုင်း ဈေးနှုန်းတွေ။ ဝယ်ခါနီး Linux Foundation / AWS official page မှာ လက်ရှိ ဈေး၊ retake စည်းကမ်း၊ သက်တမ်း ကို ပြန်စစ်ပါ။ Linux Foundation က တစ်နှစ်မှာ အကြိမ်များများ sale လုပ်တတ်တယ် (Cyber Week လိုမျိုး 40-65% လျှော့တာ ရှိတတ်တယ်) — အလျင်မလိုရင် sale စောင့်တာ ပိုက်ဆံ အများကြီး သက်သာတယ်။ **ဒီအပတ်မှာ ဘာမှ မဝယ်ပါနဲ့** — ရွေးချယ်ပြီး plan ချတဲ့ အပတ်ပဲ၊ ဝယ်တာက mock test အောင်မှ။

Real life case — လူငယ်တစ်ယောက်က certificate သုံးခု တစ်ပြိုင်တည်း လိုက်လုပ်တယ် — LFCS တစ်ဝက်၊ AWS တစ်ဝက်၊ CKA တစ်ဝက်။ တစ်နှစ်ကြာတော့ တစ်ခုမှ မပြီးဘူး၊ ပိုက်ဆံလည်း ကုန်သွားတယ်။ နောက်တစ်ယောက်က တစ်ခုတည်း ရွေးပြီး ၃ လ အာရုံစိုက် လုပ်လိုက်တာ အောင်သွားပြီး အလုပ်လျှောက်တဲ့အခါ ပြစရာ တစ်ခုခု ရှိသွားတယ်။ **Certificate က တစ်ခုပြီးမှ နောက်တစ်ခု** — ဒီအပတ်ရဲ့ အဓိက ဆုံးဖြတ်ချက်က "ဘယ်ဟာကို အရင်လဲ" ဆိုတာပဲ။
### Tasks to Do
```bash
Task: Open the official LFCS page and note the price, retake rule, and validity
```
Linux Foundation ရဲ့ LFCS official page ကို ဖွင့်ပြီး ဈေးနှုန်း၊ retake ပါမပါ၊ သက်တမ်း၊ စာမေးပွဲ အချိန်ကို မှတ်စုထဲ ရေးပါ။ Expected result: ကိုယ့်မှတ်စုမှာ ဂဏန်း အတိအကျ ရှိရမယ် (ခန့်မှန်းချက် မဟုတ်ဘူး)။ Common failure: blog တွေက ဈေးအဟောင်းကို ယုံမိတာ — official page ကပဲ ယူပါ။ Sale ရှိလားလည်း ကြည့်ပါ။
```bash
Task: Open the official CKA page and note the price, retake rule, and validity
```
CKA official page ကို ဖွင့်ပြီး LFCS နဲ့ အတူတူ အချက်တွေ မှတ်ပါ။ Expected result: နှစ်ခု နှိုင်းယှဉ်လို့ရတဲ့ မှတ်စု။ Common failure: CKA နဲ့ CKAD (developer အတွက်) ရောမိတာ — admin အလုပ်အတွက်က CKA ပဲ။
```bash
Task: Open the AWS certification page and note Cloud Practitioner and SAA fees
```
AWS certification official page မှာ Cloud Practitioner နဲ့ Solutions Architect – Associate ရဲ့ ဈေး၊ မေးခွန်း အရေအတွက်၊ သက်တမ်းကို မှတ်ပါ။ Expected result: LF/CKA နဲ့ နှိုင်းယှဉ်လို့ရတဲ့ မှတ်စု — AWS က ဈေးသက်သာပေမယ့် retake မပါတာ သတိထားပါ။ Common failure: training course ဈေးနဲ့ exam ဈေး ရောမိတာ — exam only ဈေးကို ယူပါ။
```bash
Task: Make a comparison table in your notes (exam, format, price, retake, validity)
```
စုဆောင်းထားတဲ့ အချက်တွေကို ဇယားတစ်ခု လုပ်ပါ — စာမေးပွဲ၊ ပုံစံ (လက်တွေ့/multiple choice)၊ ဈေး၊ retake၊ သက်တမ်း။ Expected result: linux-notes repo ထဲမှာ ဇယား ရှိရမယ်။ Common failure: ဇယားမလုပ်ဘဲ ခေါင်းထဲမှာပဲ နှိုင်းတာ — ရေးချမှ ဆုံးဖြတ်ချက် ရှင်းတယ်။
---

## Lesson 2 — Choosing by Goal and Job Market
### Theory
**ရွေးချယ်မှု စံနှုန်း သုံးခု** — (၁) **ကိုယ့် ရည်မှန်းချက်**: ဘယ်လို အလုပ် လိုချင်တာလဲ (Linux sysadmin? DevOps/SRE? Cloud engineer?)၊ (၂) **အလုပ်ဈေးကွက်**: ကိုယ် လျှောက်မယ့် အလုပ်တွေက ဘာတောင်းနေလဲ၊ (၃) **ကိုယ့် လက်ရှိ အခြေခံ**: ဘယ်အပိုင်းက အခိုင်ဆုံးလဲ၊ ဘယ်ဟာက အမြန်ဆုံး ပြီးနိုင်လဲ။ ဒီသုံးခု ကိုက်တဲ့ certificate က အမှန်ပဲ။ သူများ လုပ်နေလို့ လိုက်လုပ်တာ၊ ဈေးအသက်သာဆုံးမို့ ရွေးတာ — ဒါတွေက အကြောင်းပြချက် မကောင်းဘူး။

**အလုပ်ဈေးကွက်ကို ကိုယ်တိုင် စစ်ပုံ** — job site တွေမှာ (LinkedIn, remote job board တွေ) ကိုယ် လိုချင်တဲ့ ရာထူးနာမည်နဲ့ ရှာပြီး job post ၂၀ လောက် ဖတ်ပါ။ Certificate နာမည်တွေ ဘယ်နှစ်ခါ ပါလာလဲ မှတ်ပါ — LFCS လား၊ CKA လား၊ AWS SAA လား။ **Data က ခန့်မှန်းချက်ထက် ကောင်းတယ်။** Myanmar အတွင်း အလုပ်နဲ့ remote အလုပ် ဈေးကွက် မတူနိုင်ဘူး — ကိုယ် တကယ် လျှောက်မယ့် ဈေးကွက်ကိုပဲ စစ်ပါ။ Job post တွေမှာ certificate ထက် **လက်တွေ့ အတွေ့အကြုံ** ကို ပိုတောင်းတာ တွေ့ရမယ် — certificate က တံခါးဖွင့်ပေးတာ၊ project က အထဲဝင်စေတာ။

**ကိုယ့် အခြေခံနဲ့ ချိတ်ကြည့်ပါ။** ဒီသင်ရိုး ပြီးတဲ့အချိန်မှာ William ရဲ့ အခြေအနေက — Linux အခြေခံ အပြည့်အစုံ (Week 1-20)၊ production VPN server run နေတဲ့ လက်တွေ့ အတွေ့အကြုံ၊ Docker/CI/CD/Kubernetes အခြေခံ (Week 29-40)။ LFCS က ဒီအခြေခံနဲ့ အနီးဆုံးပဲ — Linux က နေ့တိုင်း သုံးနေတာမို့ ပြင်ဆင်ချိန် တိုမယ်။ CKA က Kubernetes အတွေ့အကြုံ ထပ်လိုမယ် (lab အတွေ့အကြုံပဲ ရှိသေးတယ်)။ AWS SAA က AWS service အမည်တွေ အလွတ်ကျက်ရတာ များပြီး လက်တွေ့ AWS အတွေ့အကြုံ နည်းရင် စာမေးပွဲအောင်ပေမယ့် အင်တာဗျူးမှာ အားနည်းမယ်။ **အမြန်ဆုံး အောင်နိုင်တဲ့ တစ်ခုက ပထမဆုံး certificate အတွက် ကောင်းတယ်** — အောင်မြင်မှု တစ်ခုက နောက်တစ်ခုအတွက် ယုံကြည်မှု ပေးတယ်။

**ကုန်ကျစရိတ် တစ်ခုလုံးကို တွက်ပါ။** Exam ဈေးတင် မဟုတ်ဘူး — ပြင်ဆင် course/practice test ဈေး၊ retake ဖြစ်နိုင်ခြေ၊ သက်တမ်း ကုန်ရင် ပြန်ဖြေရမယ့် ဈေး။ LFCS/CKA က $445 မှာ retake ပါလို့ တကယ် ကုန်ကျစရိတ်က ခန့်မှန်းရလွယ်တယ်။ AWS SAA က $150 ပဲ ဆိုပေမယ့် ကျရင် နောက် $150 ထပ်ကုန်မယ်။ Sale စောင့်ရင် LF က 40%+ သက်သာနိုင်တယ်။ **Budget က ကန့်သတ်ချက် ဖြစ်နေရင်** — အရင် အခမဲ့/သက်သာတဲ့ practice နဲ့ ပြင်ဆင်ပြီး mock အောင်မှ exam ဝယ်ပါ၊ ဒါဆို ပိုက်ဆံ ဆုံးရှုံးမှု အနည်းဆုံးပဲ။

**ဆုံးဖြတ်ချက်ကို ရေးချပါ။** "ငါက ___ certificate ကို အရင် လုပ်မယ်၊ အကြောင်းက ___၊ target date က ___" လို့ မှတ်စုထဲ ရေးပြီး commit လုပ်ပါ။ ရေးချထားတဲ့ ဆုံးဖြတ်ချက်က စိတ်ကူးထဲက ဆုံးဖြတ်ချက်ထက် လိုက်နာရ လွယ်တယ်။ နောက်မှ စိတ်ပြောင်းရင်လည်း အကြောင်းပြချက်နဲ့ ပြင်ရေးပါ — ဒါက အားနည်းတာ မဟုတ်ဘူး၊ data အသစ်နဲ့ ပြန်ဆုံးဖြတ်တာပဲ။ ဒါပေမယ့် **အပတ်တိုင်း စိတ်ပြောင်းနေရင်တော့ တစ်ခုမှ မပြီးဘူး** — ဆုံးဖြတ်ပြီးရင် အနည်းဆုံး mock test တစ်ခု ဖြေပြီးမှ ပြန်စဉ်းစားပါ။

Real life case — DevOps အလုပ်လျှောက်သူ နှစ်ယောက်။ ပထမတစ်ယောက်မှာ certificate သုံးခု ရှိတယ် ဒါပေမယ့် လက်တွေ့ project ပြစရာ မရှိဘူး၊ အင်တာဗျူးမှာ "server ကျရင် ဘာလုပ်မလဲ" ဆိုတဲ့ မေးခွန်းကို စာအုပ်ထဲက အတိုင်းပဲ ဖြေနိုင်တယ်။ ဒုတိယတစ်ယောက်မှာ LFCS တစ်ခုပဲ ရှိတယ် ဒါပေမယ့် production VPN service ကို ကိုယ်တိုင် run နေတဲ့ အတွေ့အကြုံနဲ့ GitHub project တွေ ပြနိုင်တယ်။ အလုပ်ရတာက ဒုတိယတစ်ယောက်။ **Certificate + လက်တွေ့ project + ရှင်းပြနိုင်တဲ့ အတွေ့အကြုံ** — ဒီသုံးခု ပေါင်းမှ အားကောင်းတာ။ William မှာ project နဲ့ အတွေ့အကြုံ ရှိပြီးသား၊ certificate က အဲဒါကို တရားဝင် အသိအမှတ်ပြုပေးမယ့် အပိုင်းပဲ။
### Tasks to Do
```bash
Task: Read 20 job posts for your target role and count which certificates they mention
```
ကိုယ် လိုချင်တဲ့ ရာထူး (ဥပမာ DevOps Engineer, Linux System Administrator) နဲ့ job site မှာ ရှာပြီး post ၂၀ ဖတ်ပါ။ Certificate နာမည်တွေ ဘယ်နှစ်ခါ ပါလဲ ရေတွက်ပြီး မှတ်စုထဲ ရေးပါ။ Expected result: "LFCS x3, CKA x5, AWS SAA x8" လို data။ Common failure: post ၂-၃ ခုပဲ ဖတ်ပြီး ဆုံးဖြတ်တာ — နမူနာ နည်းရင် data က လွဲတယ်။
```bash
Task: Write your decision — certificate, reason, target date — and commit it
```
ဆုံးဖြတ်ချက်ကို မှတ်စုထဲ ရေးပြီး linux-notes repo မှာ commit လုပ်ပါ။ Expected result: "I will do LFCS first because..., target date..." လို ရှင်းတဲ့ စာကြောင်း။ Common failure: "နှစ်ခုလုံး လုပ်မယ်" လို့ ရေးတာ — တစ်ခုပဲ ရွေးပါ၊ နောက်တစ်ခုက ပြီးမှ စဉ်းစားပါ။
```bash
Task: Calculate the total cost (exam + practice material + possible retake)
```
ရွေးထားတဲ့ certificate ရဲ့ ကုန်ကျစရိတ် အကုန်လုံး တွက်ပါ — exam ဈေး၊ practice test/course ဈေး၊ retake ဖြစ်ရင် ထပ်ကုန်မယ့်ဈေး၊ sale စောင့်ရင် သက်သာမယ့်ပမာဏ။ Expected result: ဂဏန်း အတိအကျနဲ့ budget plan။ Common failure: exam ဈေးပဲ တွက်ပြီး practice material မေ့တာ။
```bash
Task: Check when the next sale usually happens and decide buy-now or wait
```
Linux Foundation sale အချိန်တွေ (Cyber Week စသဖြင့်) ရှာကြည့်ပြီး အခု ဝယ်မလား၊ sale စောင့်မလား ဆုံးဖြတ်ပါ။ Expected result: ဆုံးဖြတ်ချက်နဲ့ အကြောင်းပြချက် မှတ်စုထဲမှာ။ Common failure: sale စောင့်ရင်း ပြင်ဆင်မှုပါ ရပ်သွားတာ — ဝယ်တာကို စောင့်လို့ရတယ်၊ ပြင်ဆင်တာကို မစောင့်ပါနဲ့။
---

## Lesson 3 — Reading the Blueprint: Domains and Weights
### Theory
**Blueprint (exam objectives) က စာမေးပွဲရဲ့ မြေပုံပဲ။** စာမေးပွဲ တိုင်းမှာ official objectives စာရင်း ရှိတယ် — ဘယ် domain (အပိုင်း) က ဘယ်လောက် ရာခိုင်နှုန်း ပါမလဲ ဆိုတာ ရေးထားတယ်။ ဥပမာ LFCS မှာ Essential Commands, Operation of Running Systems, User and Group Management, Networking, Service Configuration, Storage Management လို domain တွေ ရှိပြီး တစ်ခုချင်းစီမှာ weight ပါတယ်။ **Blueprint မဖတ်ဘဲ ပြင်ဆင်တာက မြေပုံမပါဘဲ ခရီးသွားတာပဲ** — မမေးမယ့် အပိုင်းကို အချိန်ကုန်ခံ လေ့လာမိနိုင်တယ်၊ မေးမယ့် အပိုင်းကို ကျော်သွားနိုင်တယ်။

**Blueprint ကို ဒီသင်ရိုးနဲ့ ချိတ်ကြည့်ပါ။** Domain တစ်ခုချင်းစီကို ဖတ်ပြီး "ဒါကို ဘယ် week မှာ သင်ခဲ့လဲ" လို့ မှတ်ပါ။ ဥပမာ LFCS ရဲ့ User and Group Management က Week 4 (permissions/users)၊ Networking က Week 6-8 လောက်၊ Service Configuration က systemd အပတ်တွေ။ **ချိတ်လို့မရတဲ့ domain ရှိရင် အဲဒါက gap ပဲ** — သင်ရိုးမှာ မပါခဲ့တဲ့ ဒါမှမဟုတ် မေ့သွားတဲ့ အပိုင်း။ ဒီ mapping ကို ဇယားတစ်ခု လုပ်ထားရင် ပြင်ဆင်မှု plan က အလိုအလျောက် ပေါ်လာတယ်။

**ကိုယ့်ကိုယ်ကို အမှတ်ပေးပါ — ရိုးရိုးသားသား။** Domain တစ်ခုချင်းစီကို 1-5 အဆင့် သတ်မှတ်ပါ — 1 = လုံးဝ မသိဘူး၊ 3 = အခြေခံ သိတယ် ဒါပေမယ့် လက်တွေ့ နှေးတယ်၊ 5 = မျက်စိမှိတ်ပြီး လုပ်နိုင်တယ်။ **အရေးကြီးတာ ရိုးသားမှုပဲ** — ကိုယ့်ကိုယ်ကို အမှတ်ပိုပေးရင် plan က မှားသွားပြီး စာမေးပွဲမှာ ကျမယ်။ စစ်ဆေးနည်း — domain ထဲက အလုပ် တစ်ခုကို ရွေးပြီး မှတ်စုမကြည့်ဘဲ လုပ်ကြည့်ပါ၊ လုပ်နိုင်မှ အမှတ် ပေးပါ။ "ဖတ်ဖူးတယ်" နဲ့ "လုပ်နိုင်တယ်" က မတူဘူး — performance-based စာမေးပွဲမှာ လုပ်နိုင်မှ အမှတ်ရတယ်။

**Weight ကို အချိန်ခွဲဝေမှုမှာ သုံးပါ။** Weight 25% ရှိတဲ့ domain က weight 10% domain ထက် အချိန် ပိုပေးသင့်တယ် — ဒါပေမယ့် ကိုယ့် အားနည်းချက်နဲ့ ပေါင်းစဉ်းစားရတယ်။ အမှတ်အများဆုံး ရနိုင်တဲ့ နေရာက **weight မြင့်ပြီး ကိုယ် အားနည်းတဲ့ domain** ပဲ — အဲဒီမှာ အချိန်ထည့်ရင် အမှတ် အတက်ဆုံး။ Weight နိမ့်ပြီး ကိုယ် ကျွမ်းပြီးသား domain ကို ထပ်လေ့လာတာက အချိန် ဖြုန်းတာ။ ဒါကို **အမှတ်ထိရောက်မှု (score efficiency)** လို့ ခေါ်တယ် — အချိန် ကန့်သတ်ချက် ရှိတဲ့အခါ ဒီလိုပဲ စဉ်းစားရတယ်။

**Blueprint က ပြောင်းတတ်တယ်။** စာမေးပွဲ version အသစ် ထွက်ရင် domain နဲ့ weight တွေ ပြောင်းနိုင်တယ်။ ပြင်ဆင်မှု စတဲ့အခါ official page က လက်ရှိ blueprint ကို download လုပ်ပြီး ရက်စွဲ မှတ်ထားပါ။ Blog/course အဟောင်းတွေက blueprint အဟောင်းကို အခြေခံထားနိုင်တယ် — official က အမှန်ပဲ။

Real life case — ကျောင်းသားတစ်ယောက်က LFCS အတွက် သုံးလ ပြင်ဆင်တယ်၊ ကိုယ် စိတ်ဝင်စားတဲ့ networking အပိုင်းကိုပဲ အဓိက လေ့လာတယ်။ စာမေးပွဲမှာ storage management (LVM, partition) အပိုင်းက အမှတ် အများကြီး ပါလာပြီး သူက အဲဒါကို ကျော်ထားခဲ့လို့ ကျသွားတယ်။ Blueprint ကို အရင် ဖတ်ခဲ့ရင် storage က weight မြင့်တာ မြင်ပြီး အချိန် ခွဲပေးခဲ့မှာ။ **စိတ်ဝင်စားမှုနဲ့ မဟုတ်ဘဲ blueprint weight နဲ့ အချိန် ခွဲပါ** — စာမေးပွဲက ကိုယ် စိတ်ဝင်စားတာကို မေးတာ မဟုတ်ဘူး၊ blueprint ထဲကဟာကို မေးတာ။
### Tasks to Do
```bash
Task: Download the official exam objectives (blueprint) for your chosen exam
```
ရွေးထားတဲ့ စာမေးပွဲရဲ့ official objectives ကို download လုပ်ပြီး domain နဲ့ weight တွေ မှတ်စုထဲ ကူးရေးပါ။ Expected result: domain စာရင်းနဲ့ weight % ဇယား။ Common failure: course/blog က အကျဉ်းချုပ်ကို သုံးမိတာ — official ကို သုံးပါ၊ ရက်စွဲပါ မှတ်ထားပါ။
```bash
Task: Map each domain to the week(s) where you learned it
```
Domain တစ်ခုချင်းစီကို ဒီသင်ရိုးရဲ့ week နံပါတ်နဲ့ ချိတ်ပါ။ ချိတ်လို့မရတဲ့ domain ကို gap အဖြစ် မှတ်ပါ။ Expected result: domain → week mapping ဇယား၊ gap တွေ အမှတ်အသားနဲ့။ Common failure: အကုန်လုံး သိတယ်လို့ ထင်ပြီး gap မမှတ်တာ — ရိုးရိုးသားသား မှတ်ပါ။
```bash
Task: Rate yourself 1-5 on each domain by actually doing one task without notes
```
Domain တစ်ခုချင်းစီက အလုပ် တစ်ခုကို မှတ်စုမကြည့်ဘဲ လုပ်ကြည့်ပြီး 1-5 အမှတ်ပေးပါ။ Expected result: domain တိုင်းမှာ အမှတ်နဲ့ အကြောင်းပြချက်။ Common failure: "ဖတ်ဖူးတယ်" ဆိုပြီး အမှတ်မြင့် ပေးမိတာ — လုပ်နိုင်မှ အမှတ်ပေးပါ။
```bash
Task: Rank domains by weight × weakness to find where study time pays off most
```
Weight မြင့်ပြီး ကိုယ် အားနည်းတဲ့ domain ကို အပေါ်ဆုံးမှာ ထားပြီး အစဉ်စီပါ။ Expected result: ဦးစားပေး အစဉ်စာရင်း — ဒါက Module 5 study plan ရဲ့ အခြေခံပဲ။ Common failure: ကိုယ် ကျွမ်းပြီးသား အပိုင်းကို အရင် လေ့လာချင်တာ — အမှတ်မတက်ဘူး။
---

## Lesson 4 — Finding Gaps with a Mock Test
### Theory
**Mock test က အမှန်တရားကို ပြောပြတယ်။** ကိုယ့်ကိုယ်ကို အမှတ်ပေးတာက ခန့်မှန်းချက်ပဲ — mock test (စာမေးပွဲ အတုအယောင်) ဖြေကြည့်မှ တကယ့် အခြေအနေ သိရတယ်။ အထူးသဖြင့် performance-based စာမေးပွဲ (LFCS/CKA) မှာ — သိတာနဲ့ အချိန်အတွင်း လုပ်နိုင်တာက မတူဘူး။ Command တွေ သိပေမယ့် ရိုက်တာ နှေးရင်၊ typo များရင်၊ documentation ရှာတာ မကျွမ်းရင် အချိန်ကုန်ပြီး ကျမယ်။ **Mock test က အသိပညာတင် မဟုတ်ဘူး၊ အမြန်နှုန်းနဲ့ စိတ်ဖိစီးမှုအောက်က စွမ်းဆောင်ရည်ကိုပါ တိုင်းတယ်။**

**Mock test ရွေးပုံ** — LFCS/CKA ဆိုရင် exam ဝယ်ရင် ပါလာတဲ့ **killer.sh simulator** က အကောင်းဆုံးပဲ (တကယ့် စာမေးပွဲထက် ခက်အောင် လုပ်ထားတတ်တယ်)။ မဝယ်ရသေးရင် KodeKloud, killer.sh သီးသန့် ဝယ်တာ, ဒါမှမဟုတ် အခမဲ့ practice lab တွေ ရှိတယ်။ AWS ဆိုရင် Tutorials Dojo လို practice exam တွေက နာမည်ကြီးတယ်။ **သတိ** — မေးခွန်း အတိအကျ ခိုးထားတဲ့ "exam dump" တွေကို မသုံးပါနဲ့ — စည်းကမ်း ချိုးဖောက်တာ ဖြစ်ပြီး certificate ပယ်ဖျက်ခံရနိုင်တယ်၊ ပြီးတော့ အလွတ်ကျက်ထားတဲ့ အဖြေက အင်တာဗျူးမှာ အသုံးမဝင်ဘူး။ တရားဝင် practice material ပဲ သုံးပါ။

**Mock ဖြေပုံ စည်းကမ်း** — (၁) **အချိန် အတိအကျ** ထားပါ (LFCS/CKA ဆိုရင် ၂ နာရီ timer)၊ (၂) မှတ်စု/Google မကြည့်ပါနဲ့ (စာမေးပွဲမှာ documentation တချို့ ခွင့်ပြုထားရင် အဲဒါပဲ သုံးပါ — LFCS/CKA မှာ official docs ကြည့်ခွင့် ရှိတယ်၊ ဒါကို လေ့ကျင့်ထားပါ)၊ (၃) တစ်ထိုင်တည်း ဖြေပါ၊ အနှောင့်အယှက် မရှိအောင် လုပ်ပါ၊ (၄) မသိတဲ့ မေးခွန်းမှာ အချိန် အကြာကြီး မကုန်ပါနဲ့ — ကျော်ပြီး နောက်မှ ပြန်လာပါ (စာမေးပွဲ နည်းဗျူဟာ)။ ပထမဆုံး mock က အမှတ် နည်းတာ ပုံမှန်ပဲ — ရည်ရွယ်ချက်က အမှတ်ကောင်းဖို့ မဟုတ်ဘူး၊ **gap ရှာဖို့** ပဲ။

**ရလဒ်ကို domain အလိုက် ခွဲခြမ်းပါ။** စုစုပေါင်း အမှတ်ပဲ မကြည့်ပါနဲ့ — ဘယ် domain မှာ အမှတ် ဆုံးရှုံးခဲ့လဲ၊ အကြောင်းက ဘာလဲ (မသိတာ? နှေးတာ? typo? မေးခွန်း နားမလည်တာ?) ဆိုတာ မှတ်ပါ။ **Error log** တစ်ခု ဆောက်ပါ — မှားတဲ့ အလုပ်၊ မှန်တဲ့ နည်းလမ်း၊ ဘာလို့ မှားလဲ။ ဒီ log က နောက် လေ့လာမှုရဲ့ လမ်းညွှန်ပဲ။ အမှား အမျိုးအစား ခွဲတတ်ရင် ပြင်ပုံက ရှင်းတယ် — မသိတာဆိုရင် သင်ယူရမယ်၊ နှေးတာဆိုရင် လေ့ကျင့်ရမယ်၊ typo ဆိုရင် tab completion နဲ့ စစ်ဆေးတဲ့ အလေ့အကျင့် လိုတယ်။

**Mock အမှတ်ကို ဘယ်လို အဓိပ္ပာယ် ဖော်မလဲ။** Passing score က စာမေးပွဲအလိုက် ကွဲတယ် (LFCS က 67% ဝန်းကျင်၊ CKA က 66% ဝန်းကျင် — official မှာ စစ်ပါ)။ Mock မှာ passing ထက် **10% လောက် ပိုရမှ** တကယ့် စာမေးပွဲ ဖြေဖို့ အဆင်သင့် ဖြစ်တယ်လို့ ယူဆပါ — တကယ့် စာမေးပွဲမှာ စိတ်ဖိစီးမှု ပိုများပြီး ပတ်ဝန်းကျင် အသစ် ဖြစ်နေမယ်။ Killer.sh simulator က တကယ့် စာမေးပွဲထက် ခက်တယ်လို့ နာမည်ကြီးတယ် — အဲဒီမှာ 60% ရရင် တကယ့်မှာ အောင်နိုင်ခြေ ရှိတယ်လို့ ပြောကြတယ်။ **Mock တစ်ခု အမှတ်ကောင်းရုံနဲ့ မလုံလောက်ဘူး** — နှစ်ခု သုံးခု ဆက်တိုက် ကောင်းမှ တည်ငြိမ်တာ။

Real life case — ကျောင်းသားတစ်ယောက်က "ငါ အကုန် သိတယ်" လို့ ထင်ပြီး mock မဖြေဘဲ တကယ့် စာမေးပွဲ ဖြေလိုက်တယ်။ အလုပ်တွေက သိတဲ့ အလုပ်တွေပဲ ဖြစ်ပေမယ့် အချိန် စီမံမှု မှားပြီး နောက်ဆုံး အလုပ် သုံးခုကို မထိလိုက်ရဘူး၊ ကျသွားတယ်။ နောက်တစ်ခါ mock သုံးခု ဖြေပြီး အချိန်စီမံမှု လေ့ကျင့်ပြီးမှ ဖြေတော့ အောင်သွားတယ်။ **အသိပညာက လိုအပ်ချက် တစ်ဝက်ပဲ၊ အချိန်အတွင်း လုပ်နိုင်မှုက နောက်တစ်ဝက်။** Mock test က နှစ်ခုလုံးကို တိုင်းပေးတယ်။
### Tasks to Do
```bash
Task: Choose a mock test source (killer.sh / KodeKloud / Tutorials Dojo / free labs)
```
ကိုယ့် စာမေးပွဲအတွက် mock test source တစ်ခု ရွေးပါ — တရားဝင် practice material ပဲ သုံးပါ၊ exam dump လုံးဝ မသုံးပါနဲ့။ Expected result: ရွေးထားတဲ့ source နဲ့ ဈေး (အခမဲ့လား/ပိုက်ဆံကုန်လား) မှတ်စုထဲမှာ။ Common failure: mock ကို ရွေးရင်း အချိန်ကုန်နေတာ — တစ်ခုရွေးပြီး စဖြေပါ၊ ပြီးပြည့်စုံတဲ့ mock ဆိုတာ မရှိဘူး။
```bash
Task: Take the mock under real exam conditions (timer, no notes, one sitting)
```
Timer ၂ နာရီ (ဒါမှမဟုတ် စာမေးပွဲ အချိန်အတိုင်း) ထားပြီး မှတ်စုမကြည့်ဘဲ တစ်ထိုင်တည်း ဖြေပါ။ Official docs ကြည့်ခွင့် ရှိရင် အဲဒါပဲ သုံးပါ။ Expected result: အမှတ်နဲ့ domain အလိုက် ရလဒ်။ Common failure: အချိန်ကျော်ပြီး ဆက်ဖြေတာ — timer ကုန်ရင် ရပ်ပါ၊ အဲဒါက တကယ့် အခြေအနေပဲ။
```bash
Task: Build an error log — each mistake, correct method, and why it happened
```
မှားတဲ့ အလုပ်တိုင်းကို error log ထဲ ရေးပါ — ဘာမှားလဲ၊ မှန်တဲ့ နည်းလမ်း၊ အကြောင်းရင်း (မသိ/နှေး/typo/နားမလည်)။ Expected result: linux-notes ထဲမှာ error log file။ Common failure: အမှတ်ပဲ မှတ်ပြီး အမှားတွေ မခွဲခြမ်းတာ — log က နောက် လေ့လာမှုရဲ့ လမ်းညွှန်ပဲ။
```bash
Task: Update your domain ratings (1-5) using mock results, not feelings
```
Mock ရလဒ်အပေါ် အခြေခံပြီး Module 3 က domain အမှတ်တွေကို ပြင်ပါ။ Expected result: အချက်အလက်အပေါ် အခြေခံတဲ့ အမှတ်အသစ်တွေ။ Common failure: mock အမှတ် နည်းလို့ စိတ်ဓာတ်ကျတာ — ပထမ mock က gap ရှာဖို့ပဲ၊ အမှတ်ကောင်းဖို့ မဟုတ်ဘူး။
---

## Lesson 5 — Guided Lab: Build Your Study Plan
### Theory
**Lab ရည်မှန်းချက်** — ဒီအပတ်မှာ စုဆောင်းခဲ့တဲ့ အချက်တွေ (ရွေးထားတဲ့ certificate၊ blueprint mapping၊ domain အမှတ်၊ mock ရလဒ်) ကို သုံးပြီး **လက်တွေ့ကျတဲ့ study plan** တစ်ခု ဆောက်မယ်။ Plan က စာရွက်ပေါ်မှာ လှဖို့ မဟုတ်ဘူး — အပတ်တိုင်း ဘာလုပ်ရမလဲ ရှင်းရှင်း ပြောနိုင်ဖို့ပဲ။ William ရဲ့ အချိန်က တစ်ပတ် ၇ နာရီ ဝန်းကျင် — ဒီ ကန့်သတ်ချက်အတွင်းမှာ အမှတ် အတက်ဆုံး ဖြစ်အောင် စီစဉ်ရမယ်။

**Plan ဆောက်ပုံ အဆင့်ဆင့်** — (၁) **Target date သတ်မှတ်ပါ** — mock အမှတ်အပေါ် မူတည်ပြီး ၆-၁၀ ပတ် ဝန်းကျင် ထားပါ (အရမ်းနီးရင် ဖိစီးမှု များမယ်၊ အရမ်းဝေးရင် အာရုံပျံ့မယ်)။ (၂) **Domain တွေကို ဦးစားပေး အစဉ်အတိုင်း** အပတ်တွေထဲ ထည့်ပါ — weight မြင့် + အားနည်းတာ အရင်။ (၃) **အပတ်တိုင်းမှာ timed practice ထည့်ပါ** — အသိပညာ လေ့လာတာချည်း မဟုတ်ဘူး၊ အချိန်ထားပြီး လက်တွေ့ လုပ်တာ ပါရမယ်။ (၄) **Mock test ရက်တွေ သတ်မှတ်ပါ** — အနည်းဆုံး သုံးကြိမ် (အစ၊ အလယ်၊ စာမေးပွဲ မတိုင်ခင် တစ်ပတ်)။ (၅) **Buffer အပတ် ထားပါ** — အလုပ်ရှုပ်တဲ့ အပတ်၊ နေမကောင်းတဲ့ ရက် ရှိလာမှာပဲ၊ plan က အဲဒါကို ခံနိုင်ရမယ်။

**တစ်ပတ် ၇ နာရီကို ဘယ်လို ခွဲမလဲ။** ဥပမာ ပုံစံ — အားနည်းတဲ့ domain လေ့လာတာ ၃ နာရီ (ဖတ် + lab လက်တွေ့)၊ timed practice အလုပ် ၂ နာရီ (အချိန်ထားပြီး အလုပ်တွေ လုပ်တာ)၊ error log ပြန်ကြည့်ပြီး မှားခဲ့တာတွေ ပြန်လုပ်တာ ၁ နာရီ၊ အရင် domain တွေ ပြန်နွှေးတာ ၁ နာရီ (မေ့သွားတာ ကာကွယ်ဖို့ — spaced repetition)။ **နေ့တိုင်း နည်းနည်း လုပ်တာက ပိတ်ရက်မှာ အများကြီး လုပ်တာထက် ကောင်းတယ်** — တစ်ရက် ၁ နာရီ ပုံမှန် လုပ်တာက မှတ်ဉာဏ်အတွက် ပိုကောင်းတယ်။ ကိုယ့် အလုပ်အချိန်နဲ့ ကိုက်အောင် ပြင်ပါ၊ ဒါပေမယ့် ပုံမှန်ဖြစ်မှုကို မဖျက်ပါနဲ့။

**Exam booking စည်းကမ်း** — mock မှာ passing ထက် 10% ပိုရမှ exam ဝယ်/book လုပ်ပါ။ LFCS/CKA ဆိုရင် ဝယ်ပြီး ၁၂ လ အတွင်း ဖြေလို့ရလို့ sale အချိန်မှာ ဝယ်ထားပြီး ပြင်ဆင်ပြီးမှ book လုပ်တာလည်း ရတယ် — ဒါပေမယ့် mock မဖြေရသေးဘဲ ဝယ်တာက ပိုက်ဆံ အန္တရာယ် ရှိတယ်။ **ID လိုအပ်ချက်** — online proctored စာမေးပွဲမှာ government ID (passport/မှတ်ပုံတင်) ပြရတယ်၊ နာမည်က account နာမည်နဲ့ ကိုက်ရမယ်၊ တိတ်ဆိတ်တဲ့ အခန်း၊ တည်ငြိမ်တဲ့ internet လိုတယ်။ ဒါတွေကို စာမေးပွဲနေ့မှ မစစ်ပါနဲ့ — plan ထဲမှာ ကြိုစစ်ဖို့ ထည့်ထားပါ။ Internet မတည်ငြိမ်ရင် စာမေးပွဲနေ့ ရွေးတဲ့အခါ သတိထားပါ။

**Plan ကို အသက်ရှင်အောင် ထားပါ။** အပတ်တိုင်း အဆုံးမှာ ၁၀ မိနစ် ပြန်ကြည့်ပါ — plan အတိုင်း လုပ်ဖြစ်လား၊ ဘယ် domain က ထင်တာထက် ခက်နေလဲ၊ နောက်အပတ် ဘာပြင်မလဲ။ Plan ကနေ လွဲသွားရင် ကိုယ့်ကိုယ်ကို အပြစ်မတင်ပါနဲ့ — plan ကို ပြင်ပါ။ **ရည်မှန်းချက်က plan ကို အတိအကျ လိုက်နာဖို့ မဟုတ်ဘူး၊ စာမေးပွဲနေ့မှာ အဆင်သင့် ဖြစ်ဖို့ပဲ။** ဒီ plan ကို linux-notes မှာ commit လုပ်ထားရင် တိုးတက်မှုကို မြင်ရပြီး စိတ်ဓာတ် တက်တယ်။ Week 42 ကနေ timed lab practice တွေ စမယ် — ဒီ plan က အဲဒီအပတ်တွေရဲ့ လမ်းညွှန်ပဲ။

Real life case — ကျောင်းသားတစ်ယောက်က "နေ့တိုင်း ၅ နာရီ လေ့လာမယ်" ဆိုပြီး plan ချတယ်၊ အလုပ်က တစ်ပတ် ၇ နာရီပဲ ရတဲ့သူ။ ပထမအပတ်မှာတင် plan ပျက်ပြီး စိတ်ဓာတ်ကျပြီး လုံးဝ ရပ်သွားတယ်။ နောက်တစ်ယောက်က တစ်ပတ် ၇ နာရီ အတိအကျ plan ချပြီး buffer ပါ ထည့်ထားတယ် — နှေးပေမယ့် ပုံမှန် တိုးတက်ပြီး ၈ ပတ်အကြာမှာ mock အောင်သွားတယ်။ **လက်တွေ့ကျတဲ့ plan က စိတ်ကူးယဉ် plan ထက် အမြဲ နိုင်တယ်။** ကိုယ့် တကယ့် အချိန်ကို အခြေခံပါ။
### Tasks to Do
```bash
Task: Write your week-by-week study plan (domains in priority order, mock dates, buffer week)
```
အပတ်အလိုက် plan ရေးပါ — domain တွေ ဦးစားပေး အစဉ်အတိုင်း၊ mock test ရက်တွေ၊ buffer အပတ် ပါရမယ်။ Expected result: linux-notes ထဲမှာ plan file၊ အပတ်တိုင်း ဘာလုပ်ရမလဲ ရှင်းတယ်။ Common failure: buffer မထည့်တာ — အလုပ်ရှုပ်တဲ့ အပတ် ရောက်လာရင် plan တစ်ခုလုံး ပျက်သွားမယ်။
```bash
Task: Schedule your weekly 7 hours into specific days and times
```
တစ်ပတ် ၇ နာရီကို ဘယ်ရက် ဘယ်အချိန် လုပ်မလဲ အတိအကျ သတ်မှတ်ပြီး calendar မှာ ထည့်ပါ။ Expected result: calendar မှာ study block တွေ ရှိရမယ်။ Common failure: "အားတဲ့အခါ လုပ်မယ်" ဆိုတာ — အားတဲ့အခါ ဆိုတာ ဘယ်တော့မှ မရောက်ဘူး၊ အချိန် သတ်မှတ်ထားမှ ဖြစ်တယ်။
```bash
Task: Check exam-day requirements (ID, quiet room, stable internet) and note them
```
စာမေးပွဲနေ့ လိုအပ်ချက်တွေ စစ်ပါ — government ID နာမည် ကိုက်လား၊ တိတ်ဆိတ်တဲ့ အခန်း ရှိလား၊ internet တည်ငြိမ်လား၊ webcam/microphone အလုပ်လုပ်လား။ Expected result: စစ်ဆေးပြီး မှတ်စုထဲမှာ ရှိရမယ်။ Common failure: စာမေးပွဲနေ့မှ ID ပြဿနာ တွေ့တာ — ကြိုစစ်ပါ။
```bash
Task: Commit the full plan (decision, blueprint map, mock results, schedule) to linux-notes
```
ဒီအပတ် အလုပ်အကုန်လုံး — ဆုံးဖြတ်ချက်၊ blueprint mapping၊ mock ရလဒ်၊ error log၊ study plan — ကို linux-notes repo မှာ commit + push လုပ်ပါ။ Expected result: repo ထဲမှာ cert-plan folder/file ရှိရမယ်။ Common failure: မှတ်စုတွေ နေရာအနှံ့ ပြန့်ကျဲနေတာ — တစ်နေရာတည်း စုထားပါ။
---

## Lab Files and Step-by-Step

### Comparison Table Template (fill in from official sites)
| Exam | Format | Price | Retake | Validity | My fit (1-5) |
|---|---|---|---|---|---|
| LFCS | Performance, 2h | ~$445 | 1 included | 2 years | |
| CKA | Performance, 2h | ~$445 | 1 included | 2 years | |
| AWS Cloud Practitioner | Multiple choice, 90m | ~$100 | No | 3 years | |
| AWS SAA | Multiple choice, 130m | ~$150 | No | 3 years | |
| Terraform Associate | Multiple choice | ~$70 | No | 2 years | |
ဈေးတွေက 2026 အကုန် ခန့်မှန်းချက်ပဲ — official site မှာ လက်ရှိ ဈေး စစ်ပြီး ပြင်ဖြည့်ပါ။

### Blueprint Mapping Template
| Domain | Weight % | Learned in week | My rating 1-5 | Priority (weight × weakness) |
|---|---|---|---|---|
| (example) User and Group Management | | Week 4 | | |
| (example) Networking | | Week 6-8 | | |
| (example) Storage Management | | | | |

### Study Plan Template (8 weeks, 7 hours/week)
| Week | Focus domain | Timed practice | Mock / review |
|---|---|---|---|
| 1 | Weakest high-weight domain | 2h timed tasks | Error log start |
| 2 | Second domain | 2h timed tasks | Review week 1 errors |
| 3 | Third domain | 2h timed tasks | Mock #1 (full, timed) |
| 4 | Fix mock #1 gaps | 2h timed tasks | Error log review |
| 5 | Fourth domain | 2h timed tasks | Review weak spots |
| 6 | Mixed practice | 3h timed tasks | Mock #2 (full, timed) |
| 7 | Fix mock #2 gaps | 2h timed tasks | Error log review |
| 8 | Buffer + light review | 1h timed tasks | Mock #3 if needed, rest before exam |

### Step-by-Step Lab
1. Official site သုံးခုက ဈေး/retake/သက်တမ်း စုပြီး comparison table ဖြည့်ပါ။
2. Job post ၂၀ ဖတ်ပြီး certificate တောင်းဆိုမှု ရေတွက်ပါ။
3. Certificate တစ်ခု ရွေးပြီး အကြောင်းပြချက် + target date ရေးချပါ။
4. Blueprint download လုပ်ပြီး domain → week mapping + 1-5 အမှတ် ပေးပါ။
5. Mock test တစ်ခု တကယ့် အခြေအနေနဲ့ ဖြေပါ (timer, မှတ်စုမကြည့်ရ)။
6. Error log ဆောက်ပြီး domain အမှတ်တွေ ပြင်ပါ။
7. Study plan ဆောက်ပြီး calendar မှာ အချိန် သတ်မှတ်ထည့်ပါ။
8. အကုန်လုံးကို linux-notes မှာ commit + push လုပ်ပါ။

---

## Exam Cases
> Case: exam က နောက် ၄ ပတ်မှာ၊ အချိန် တစ်ပတ် ၇ နာရီပဲ ရတယ်။ ဘယ်လို စီစဉ်မလဲ။

စုစုပေါင်း ၂၈ နာရီပဲ ရှိတယ် — အကုန် လေ့လာလို့ မရဘူး၊ ဦးစားပေး ရွေးရမယ်။ Blueprint weight × အားနည်းချက် အစဉ်အတိုင်း domain တွေ စီပါ။ အပတ် ၁-၂: weight အမြင့်ဆုံး အားနည်းတဲ့ domain နှစ်ခု (လေ့လာ + timed practice)။ အပတ် ၃: mock test ဖြေ၊ error log ကြည့်ပြီး အမှား အများဆုံး အပိုင်း ပြင်။ အပတ် ၄: mock တစ်ခု ထပ်ဖြေ၊ error log ပြန်လုပ်၊ အသစ် မသင်တော့ဘူး။ နေ့တိုင်း ၁ နာရီ ပုံမှန်၊ buffer တစ်ရက် ထားပါ။ Mock က passing အောက် ဖြစ်နေရင် exam ရက်ကို ရွှေ့ဖို့ စဉ်းစားပါ — ကျပြီး retake သုံးတာထက် ရွှေ့တာ ကောင်းတယ်။

> Case: ပိုက်ဆံ ကန့်သတ်ချက် ရှိတယ် — LFCS ($445) လား AWS SAA ($150) လား ရွေးရခက်နေတယ်။ ဘယ်လို ဆုံးဖြတ်မလဲ။

ဈေးတစ်ခုတည်းနဲ့ မဆုံးဖြတ်ပါနဲ့။ Job post data ကြည့်ပါ — ကိုယ် လျှောက်မယ့် အလုပ်တွေက ဘာတောင်းနေလဲ။ ကိုယ့် အခြေခံ ကြည့်ပါ — Linux လက်တွေ့ အားကောင်းရင် LFCS က အောင်နိုင်ခြေ မြင့်ပြီး retake ပါလို့ အန္တရာယ် နည်းတယ်။ AWS SAA က ဈေးသက်သာပေမယ့် retake မပါဘူး၊ AWS လက်တွေ့ မရှိရင် အောင်ပေမယ့် အင်တာဗျူး အားနည်းမယ်။ Sale စောင့်ရင် LF က 40%+ သက်သာနိုင်တာလည်း ထည့်တွက်ပါ။ ဆုံးဖြတ်ချက်ကို အကြောင်းပြချက်နဲ့ ရေးချပါ။

> Case: exam က နောက် ၂ ပတ်မှာ၊ mock မှာ domain တစ်ခုက အမှတ် အရမ်း နည်းနေတယ်။ ဘာလုပ်မလဲ — ရွှေ့မလား၊ အဲဒီ domain ကို အပြင်း လေ့လာမလား။

Domain ရဲ့ weight ကို ကြည့်ပါ — weight နိမ့်ရင် (10% အောက်) ကျန်တဲ့ domain တွေမှာ အမှတ် သေချာအောင် လုပ်ပြီး အဲဒါကို အခြေခံလောက်ပဲ ပြင်ပါ။ Weight မြင့်ရင် (20%+) အဲဒီ domain ကို အချိန် အများဆုံး ပေးပြီး timed practice လုပ်ပါ၊ error log က အမှား အမျိုးအစား ကြည့်ပါ (မသိတာလား နှေးတာလား)။ Mock စုစုပေါင်းက passing အောက် အများကြီး နည်းနေရင် exam ရွှေ့တာက ရှက်စရာ မဟုတ်ဘူး — retake ကို အလကား မဖြုန်းပါနဲ့။

---

## Cheat Sheet
```bash
LFCS   # Linux လက်တွေ့ 2h, ~$445, retake + simulator ပါ, 2 နှစ်
CKA   # Kubernetes လက်တွေ့ 2h, ~$445, retake + simulator ပါ, 2 နှစ်
AWS Cloud Practitioner   # Multiple choice 90m, ~$100, retake မပါ, 3 နှစ်
AWS SAA   # Multiple choice 130m, ~$150, retake မပါ, 3 နှစ်
Blueprint first   # Domain weight ဖတ်ပြီးမှ အချိန် ခွဲပါ
Priority = weight x weakness   # အမှတ် အတက်ဆုံး domain အရင် လေ့လာပါ
Mock under real conditions   # Timer ထား၊ မှတ်စုမကြည့်ရ၊ တစ်ထိုင်တည်း
Error log   # မှားတာ + မှန်တဲ့နည်း + ဘာလို့ မှားလဲ မှတ်ပါ
Book exam at mock = passing + 10%   # Mock အောင်မှ exam ဝယ်/book လုပ်ပါ
No exam dumps   # တရားဝင် practice material ပဲ သုံးပါ
Buffer week in plan   # အလုပ်ရှုပ်တဲ့ အပတ်အတွက် အရန်ထားပါ
Check official site for prices   # ဈေး/စည်းကမ်း ပြောင်းတတ်တယ် — official က အမှန်
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Learning How to Learn — From Shallow to Deep](#/deep/learning-how-to-learn)** — 'ငါ မသိသေးဘူး' လို့ သိလာတာက ဆုတ်ယုတ်တာ မဟုတ်ဘူး — competence stage တက်လာတာပါ။ Cognitive load ကို စီမံပြီး deliberate practice လုပ်ရင် နက်ရှိုင်းမှုက စုပုံလာတယ်။
