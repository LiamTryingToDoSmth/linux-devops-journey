# Week 47 Notes — System Design Basics
15–21 Nov 2027 · Job-Ready

## Goal
ကြီးမားတဲ့ စနစ်ကို design လုပ်ပုံ စဉ်းစားနည်း — requirement၊ scale estimation၊ building block တွေ၊ example design တွေ။

> Intro — ဒီအပတ်မှာ **ကြီးမားတဲ့ စနစ်ကို design လုပ်ပုံ စဉ်းစားနည်း** ကို သင်မယ်။ System design interview က အဖြေအမှန် တစ်ခုတည်း ရှိတဲ့ မေးခွန်း မဟုတ်ဘူး — စဉ်းစားပုံကို ပြရတဲ့ မေးခွန်း။ အဆင့်တွေက — requirement မေး၊ scale ခန့်မှန်း၊ diagram ဆွဲ၊ bottleneck ရှာ၊ trade-off ပြော။ Building block တွေ — load balancer၊ cache၊ queue၊ database၊ CDN — တစ်ခုချင်း ဘာကြောင့် လိုလဲ နားလည်ရမယ်။ Example အဖြစ် URL shortener နဲ့ chat app ကို design လုပ်မယ်၊ ပြီးတော့ ကိုယ့် VPN ကို scale လုပ်ရင် ဘယ်လိုဖြစ်မလဲ စဉ်းစားမယ်။ ဒါက ခရီးရဲ့ နောက်ဆုံးအပတ်တွေထဲက တစ်ခု — သင်ထားတာအကုန် စုပြီး စဉ်းစားရမယ့်အပတ်။

---

## Lesson 1 — Design Steps: Requirements First

### Theory
**System design ရဲ့ ပထမအဆင့်က requirement မေးတာ** ပဲ။ 'လူ ၁ သန်း သုံးတဲ့ site design လုပ်ပြ' လို့ မေးရင် တန်းပြီး diagram မဆွဲပါနဲ့။ အရင် မေးပါ — ဘာ site လဲ (ဘာလုပ်တာလဲ)၊ user တွေ ဘာလုပ်မှာလဲ (ဖတ်တာများလား ရေးတာများလား)၊ data ဘယ်လောက် သိမ်းရမလဲ၊ ဘယ်လောက် မြန်ရမလဲ၊ ဘယ်နိုင်ငံတွေက သုံးမှာလဲ။ Requirement မသိဘဲ design လုပ်ရင် မှားတဲ့ စနစ်ကို ဆောက်မိမယ်။ Interviewer က မေးခွန်းမေးတာကို ကြိုက်တယ် — စဉ်းစားတတ်တာကို ပြတာပဲ။

**Functional vs non-functional requirement** — **Functional** က စနစ်က ဘာလုပ်ရမလဲ (ဥပမာ user က link အတို ဆောက်နိုင်ရမယ်၊ link ကို နှိပ်ရင် မူရင်း site ကို သွားရမယ်)။ **Non-functional** က ဘယ်လောက် ကောင်းရမလဲ (ဥပမာ တစ်စက္ကန့်အတွင်း တုံ့ပြန်ရမယ်၊ 99.9% uptime ရှိရမယ်၊ လူ ၁ သန်း သုံးနိုင်ရမယ်)။ နှစ်မျိုးလုံး မေးရမယ်။ Non-functional က design ဆုံးဖြတ်ချက်တွေကို မောင်းနှင်တယ် — uptime မြင့်ရမယ်ဆိုရင် server အများကြီး လိုတယ်၊ မြန်ရမယ်ဆိုရင် cache လိုတယ်။

**Design အဆင့် အစဉ်** — (၁) **Requirements**: မေးခွန်းမေးပြီး ရှင်းအောင်လုပ် (၅ မိနစ်)၊ (၂) **Scale estimation**: user/data/request ခန့်မှန်း (Module 2)၊ (၃) **High-level design**: အဓိက အပိုင်းတွေနဲ့ diagram ဆွဲ (Week 45 diagram skill)၊ (၄) **Deep dive**: အရေးကြီးဆုံး အပိုင်းကို အသေးစိတ် စဉ်းစား၊ (၅) **Bottleneck & trade-off**: ဘယ်မှာ ပိတ်နိုင်လဲ၊ ဘာနဲ့ ဘာကို လဲလှယ်ရလဲ ပြော။ ဒီအစဉ်ကို လိုက်ရင် စကားဝိုင်းက စနစ်ကျတယ်။

**Bottleneck ဆိုတာ** စနစ်တစ်ခုလုံးကို နှေးစေတဲ့ အပိုင်းပဲ။ ဥပမာ server ၁၀ လုံး ရှိပေမယ့် database က တစ်ခုတည်းဆိုရင် database က bottleneck ဖြစ်နိုင်တယ် — request အကုန်က သူ့ဆီ သွားရလို့။ Design လုပ်တဲ့အခါ 'user ၁၀ ဆ တိုးလာရင် ဘယ်အပိုင်း အရင် ကျမလဲ' လို့ စဉ်းစားပါ။ အဲဒီအပိုင်းကို အားကောင်းအောင် လုပ်တာ ဒါမှမဟုတ် ခွဲပစ်တာက design ရဲ့ အဓိက အလုပ်ပဲ။

**Trade-off ဆိုတာ** တစ်ခုရဖို့ တစ်ခုကို စွန့်လွှတ်ရတာ။ ဥပမာ cache သုံးရင် မြန်တယ် ဒါပေမယ့် data အဟောင်း ပေါ်နိုင်တယ် (consistency vs speed)။ Server အများကြီး ထားရင် uptime ကောင်းတယ် ဒါပေမယ့် ကုန်ကျစရိတ် များတယ်။ Perfect design မရှိဘူး — requirement နဲ့ ကိုက်တဲ့ trade-off ပဲ ရှိတယ်။ Interview မှာ trade-off ကို ပြောနိုင်တာက အမှတ်အများဆုံး ရစေတယ်။

### Real Life Case
Real life case — Engineer တစ်ယောက်က requirement မမေးဘဲ ကြီးမားတဲ့ စနစ်ကို design လုပ်တယ်။ နောက်မှ သိရတာက user က တစ်နေ့ကို လူ ၁၀၀ ပဲ သုံးမှာ ဖြစ်နေတယ် — design က အလွန်အကျွံ ဖြစ်သွားတယ်၊ ကုန်ကျစရိတ် များတယ်။ နောက် engineer က အရင် မေးတယ် — 'လူ ဘယ်နှစ်ယောက်၊ ဘာလုပ်မှာလဲ' — ပြီးမှ ကိုက်ညီတဲ့ design ကို ဆွဲတယ်။ Requirement မေးတာက အချိန်ဖြုန်းတာ မဟုတ်ဘူး — မှားတဲ့ စနစ် မဆောက်မိအောင် ကာကွယ်တာ။

### Commands and Tasks
```bash
Task: ask clarifying questions first
Task: list functional and non-functional requirements
Task: draw the high-level diagram
```
- `Task: ask clarifying questions first` — Task card — Design မေးခွန်း ရရင် တန်းမဆွဲဘဲ မေးခွန်း ၄-၅ ခု အရင် မေးပါ (ဘာလုပ်တာလဲ၊ user ဘယ်နှစ်ယောက်၊ ဖတ်/ရေး အချိုး၊ မြန်နှုန်း၊ uptime)။ Expected result: requirement ရှင်းသွားတယ်။ Common failure: requirement မသိဘဲ diagram စဆွဲတာ။
  - `Task: ask clarifying questions` = ရှင်းလင်းမေးခွန်းတွေ မေးပါ
  - `first` = အရင်ဆုံး
- `Task: list functional and non-functional requirements` — Task card — Requirement တွေကို နှစ်မျိုး ခွဲရေးပါ — စနစ်က ဘာလုပ်ရမလဲ (functional) နဲ့ ဘယ်လောက် ကောင်းရမလဲ (non-functional)။ Expected result: စာရင်းနှစ်ခု။ Common failure: functional ပဲ စဉ်းစားပြီး scale/uptime ကို မေ့တာ။
  - `Task: list requirements` = requirement စာရင်းလုပ်ပါ
  - `functional and non-functional` = နှစ်မျိုးလုံး
- `Task: draw the high-level diagram` — Task card — အဓိက အပိုင်းတွေနဲ့ diagram ဆွဲပါ (user → load balancer → server → database ပုံစံ)။ Week 45 diagram skill ကို သုံးပါ။ Expected result: ရှင်းတဲ့ diagram။ Common failure: အသေးစိတ် အကုန် ထည့်ဆွဲပြီး ရှုပ်သွားတာ — အဓိက လမ်းကြောင်းပဲ ပြပါ။
  - `Task: draw the diagram` = diagram ဆွဲပါ
  - `high-level` = အဓိက အပိုင်းတွေပဲ

### Quiz Review
- System design မေးခွန်းရရင် ပထမဆုံး လုပ်ရမှာက? — **Requirement မေးခွန်းတွေ မေးပြီး ရှင်းအောင်လုပ်** (Requirement မသိရင် မှားတဲ့ စနစ် ဆောက်မိမယ်။ မေးတာက စဉ်းစားတတ်တာကို ပြတယ်။)
- Bottleneck ဆိုတာ? — **စနစ်တစ်ခုလုံးကို နှေးစေတဲ့ အပိုင်း** ('User ၁၀ ဆ တိုးရင် ဘယ်အပိုင်း အရင် ကျမလဲ' လို့ စဉ်းစားပါ။)
- Trade-off ဆိုတာ? — **တစ်ခုရဖို့ တစ်ခုကို စွန့်လွှတ်ရတာ (ဥပမာ speed vs consistency)** (Perfect design မရှိဘူး။ Requirement နဲ့ ကိုက်တဲ့ trade-off ပဲ ရှိတယ်။)

---

## Lesson 2 — Scale Estimation: Back-of-the-Envelope Math

### Theory
**Scale estimation ဆိုတာ** ကြမ်းဖျင်း ခန့်မှန်း တွက်ချက်တာပဲ — အတိအကျ မလိုဘူး၊ အဆင့်အတန်း (order of magnitude) သိရင် ရတယ်။ ဥပမာ 'တစ်နေ့ကို request ဘယ်လောက် လာမလဲ' ကို ခန့်မှန်းနိုင်ရင် server ဘယ်နှစ်လုံး လိုလဲ၊ database ဘယ်လောက် ကြီးမလဲ ဆုံးဖြတ်နိုင်တယ်။ Interview မှာ ဒီတွက်ချက်ပုံကို အသံထွက် စဉ်းစားပြတာက အမှတ်ရတယ်။

**အခြေခံ နံပါတ်တွေ မှတ်ထားပါ** — တစ်နေ့မှာ စက္ကန့် ၈၆,၄၀၀ ရှိတယ်၊ ကြမ်းဖျင်း **၁၀၀,၀၀၀ စက္ကန့်** လို့ ယူပါ (တွက်ရလွယ်အောင်)။ ဥပမာ လူ ၁ သန်း က တစ်နေ့ကို ၁၀ ခါ သုံးရင် request ၁၀ သန်း/နေ့ = ၁၀,၀၀၀,၀၀၀ ÷ ၁၀၀,၀၀၀ = **တစ်စက္ကန့်ကို request ၁၀၀** (100 QPS)။ Peak အချိန်မှာ ၂-၃ ဆ ပိုနိုင်တယ် — ၃၀၀ QPS လောက် စီစဉ်ပါ။ ဒီလို ကြမ်းဖျင်း တွက်တာက design ဆုံးဖြတ်ချက်အတွက် လုံလောက်တယ်။

**Storage ခန့်မှန်းနည်း** — Data တစ်ခုရဲ့ အရွယ်အစား × အရေအတွက်။ ဥပမာ URL shortener မှာ link တစ်ခုကို 500 bytes လောက် သိမ်းရင်၊ တစ်နေ့ကို link ၁ သန်း ဆောက်ရင် တစ်နေ့ 500 MB၊ တစ်နှစ်ဆို ၁၈၀ GB လောက်။ ဒါက server တစ်ခုတည်းရဲ့ disk မှာ ဆန့်နိုင်တဲ့ ပမာဏပဲ — database အကြီးကြီး မလိုဘူးဆိုတာ သိရတယ်။ ပြောင်းပြန် video site ဆိုရင် storage က အများကြီး ကြီးမယ်။ ခန့်မှန်းချက်က design ကို မောင်းနှင်တယ်။

**Read/write အချိုး** — စနစ်အများစုက ဖတ်တာ (read) က ရေးတာ (write) ထက် များတယ်။ URL shortener မှာ link ဆောက်တာ (write) ထက် link နှိပ်တာ (read) က အဆ ၁၀၀ လောက် များတယ်။ Read များရင် cache က အရမ်းအသုံးဝင်တယ်။ Chat app မှာတော့ write လည်း များတယ်။ ဒီအချိုးကို မေးပြီး design မှာ ထည့်စဉ်းစားပါ။

**ခန့်မှန်းချက်ကို အသံထွက် ပြောပါ** — Interview မှာ တိတ်တိတ်တွက်နေရင် interviewer က စဉ်းစားပုံကို မမြင်ရဘူး။ 'လူ ၁ သန်း၊ တစ်ယောက် တစ်နေ့ ၁၀ ခါ ဆိုရင် တစ်စက္ကန့်ကို ၁၀၀ လောက်၊ peak မှာ ၃၀၀ လောက် စီစဉ်မယ်' လို့ ပြောပြပါ။ နံပါတ် အတိအကျ မှားရင်တောင် စဉ်းစားပုံ မှန်ရင် အမှတ်ရတယ်။

### Real Life Case
Real life case — Engineer တစ်ယောက်က scale မခန့်မှန်းဘဲ ကြီးမားတဲ့ distributed စနစ်ကို design လုပ်တယ်။ နောက်မှ တွက်ကြည့်တော့ request က တစ်စက္ကန့်ကို ၁၀ ခုပဲ ရှိတယ် — server တစ်လုံးတည်းနဲ့ လုံလောက်တယ်။ Over-engineering က ကုန်ကျစရိတ်နဲ့ ရှုပ်ထွေးမှု တိုးစေတယ်။ ခန့်မှန်းချက်က 'ဘယ်လောက် ကြီးတဲ့ စနစ် လိုလဲ' ကို ဆုံးဖြတ်ပေးတယ်။

### Commands and Tasks
```bash
Task: estimate requests per second
Task: estimate storage for one year
Task: state the read/write ratio
Task: sanity-check the estimate
```
- `Task: estimate requests per second` — Task card — User အရေအတွက် × တစ်နေ့သုံးတဲ့ အကြိမ်ကို တွက်ပြီး ၁၀၀,၀၀၀ စက္ကန့်နဲ့ စားပါ။ Peak အတွက် ၃ ဆ မြှောက်ပါ။ Expected result: QPS ခန့်မှန်းချက်။ Common failure: peak ကို မေ့တာ — ပျမ်းမျှနဲ့ စီစဉ်ရင် peak မှာ ကျမယ်။
  - `Task: estimate` = ခန့်မှန်းပါ
  - `requests per second` = တစ်စက္ကန့် request အရေအတွက်
- `Task: estimate storage for one year` — Task card — Data တစ်ခုရဲ့ အရွယ်အစား × တစ်နေ့အရေအတွက် × ၃၆၅ ရက် တွက်ပါ။ Expected result: တစ်နှစ် storage ပမာဏ။ Common failure: ယူနစ် မှားတာ — bytes/KB/MB/GB ကို သတိထားပါ။
  - `Task: estimate storage` = storage ခန့်မှန်းပါ
  - `for one year` = တစ်နှစ်စာ
- `Task: state the read/write ratio` — Task card — စနစ်ရဲ့ read/write အချိုးကို ခန့်မှန်းပြီး design မှာ ဘယ်လို သက်ရောက်လဲ ပြောပါ (read များရင် cache)။ Expected result: အချိုးနဲ့ အကြောင်းပြချက်။ Common failure: အချိုးကို မစဉ်းစားဘဲ design လုပ်တာ။
  - `Task: state the ratio` = အချိုးကို ပြောပါ
  - `read/write` = ဖတ်/ရေး
- `Task: sanity-check the estimate` — Task card — ခန့်မှန်းချက်ကို ပြန်စစ်ပါ — QPS က server တစ်လုံး ခံနိုင်တဲ့ ပမာဏလား၊ အများကြီး လိုလား။ အဆင့်အတန်း မှန်ရင် ရတယ်၊ အတိအကျ မလိုဘူး။ Expected result: design ဆုံးဖြတ်ချက်နဲ့ ကိုက်တဲ့ ခန့်မှန်းချက်။ Common failure: နံပါတ် အတိအကျ ရဖို့ အချိန်အများကြီး ကုန်တာ။
  - `Task: sanity-check` = ပြန်စစ်ပါ
  - `the estimate` = ခန့်မှန်းချက်ကို

### Quiz Review
- လူ ၁ သန်း၊ တစ်ယောက် တစ်နေ့ ၁၀ ခါ သုံးရင် QPS ကြမ်းဖျင်း ဘယ်လောက်လဲ? — **၁၀၀ (၁၀ သန်း ÷ ၁၀၀,၀၀၀ စက္ကန့်)** (တစ်နေ့ကို စက္ကန့် ၁၀၀,၀၀၀ လို့ ကြမ်းဖျင်း ယူပါ။ Peak မှာ ၂-၃ ဆ ပိုစီစဉ်ပါ။)
- Read က write ထက် အများကြီး များတဲ့ စနစ်မှာ ဘာက အသုံးဝင်လဲ? — **Cache** (Read များရင် cache က database load ကို အများကြီး လျှော့ပေးတယ်။)

---

## Lesson 3 — Building Blocks: LB, Cache, Queue, DB, CDN

### Theory
**Load balancer** — Request တွေကို server အများကြီးဆီ ခွဲဝေပေးတယ် (Week 46 မှာ ရှင်းပြခဲ့တယ်)။ ဘာကြောင့် လိုလဲ — server တစ်ခုတည်းက user များလာရင် ပိတ်သွားမယ်၊ ကျသွားရင် အကုန်ကျမယ်။ Load balancer က load ကို ခွဲပြီး ကျတဲ့ server ကို ရှောင်ပေးတယ်။ Stateless server (data ကို server ထဲမှာ မသိမ်းတဲ့ server) တွေနဲ့ တွဲသုံးရင် server ထပ်ထည့်ရုံနဲ့ scale လုပ်လို့ရတယ် (horizontal scaling)။

**Cache** — မကြာခဏ သုံးတဲ့ data ကို မြန်တဲ့နေရာမှာ (memory ထဲမှာ) သိမ်းထားတာ။ ဘာကြောင့် လိုလဲ — database ကို အကြိမ်တိုင်း မေးရင် နှေးပြီး database ပိတ်သွားနိုင်တယ်။ Cache က အဖြေကို memory ကနေ တန်းပေးတယ်။ Trade-off — data အဟောင်း ပေါ်နိုင်တယ် (database မှာ ပြောင်းသွားပေမယ့် cache မှာ အဟောင်း ကျန်နေတာ)။ ဘယ်လောက်ကြာ သိမ်းမလဲ (TTL) ကို ဆုံးဖြတ်ရတယ်။ Redis က အသုံးများတဲ့ cache tool ပဲ။

**Queue** — အလုပ်တွေကို တန်းစီထားပြီး နောက်ကွယ်မှာ ဖြည်းဖြည်း လုပ်ခိုင်းတာ။ ဘာကြောင့် လိုလဲ — တချို့အလုပ်က ချက်ချင်း ပြီးဖို့ မလိုဘူး (ဥပမာ email ပို့တာ၊ video process လုပ်တာ)။ User ကို 'လက်ခံပြီးပြီ' လို့ တန်းပြောပြီး အလုပ်ကို queue ထဲ ထည့်ထားရင် user က စောင့်စရာ မလိုဘူး၊ စနစ်ကလည်း load ကို ဖြည်းဖြည်း ခွဲလုပ်နိုင်တယ်။ Peak အချိန်မှာ request တွေ ရုတ်တရက် များလာရင် queue က ကြားခံ (buffer) အဖြစ် ကာကွယ်ပေးတယ်။

**Database** — Data ကို အမြဲတမ်း သိမ်းတဲ့နေရာ။ အမျိုးအစား နှစ်ခု — **SQL** (ဥပမာ PostgreSQL, MySQL — table ပုံစံ၊ ဆက်သွယ်မှု ရှင်းတယ်၊ consistency ကောင်းတယ်) နဲ့ **NoSQL** (ဥပမာ MongoDB, DynamoDB — ပုံစံ လွတ်လပ်တယ်၊ scale လုပ်ရလွယ်တယ်)။ ရွေးချယ်မှုက data ပုံစံနဲ့ scale လိုအပ်ချက်ပေါ် မူတည်တယ်။ Database က bottleneck ဖြစ်တတ်လို့ read replica (ဖတ်ဖို့ မိတ္တူ)၊ sharding (data ကို ခွဲသိမ်းတာ) စတဲ့ နည်းတွေ ရှိတယ် — ဒါပေမယ့် အရင် cache နဲ့ ဖြေရှင်းလို့ ရမရ စဉ်းစားပါ၊ ရိုးရှင်းတာ အရင်ပဲ။

**CDN (Content Delivery Network)** — Static file တွေ (ပုံ၊ video၊ CSS/JS) ကို user နဲ့ နီးတဲ့ server တွေမှာ မိတ္တူထားပေးတာ။ ဘာကြောင့် လိုလဲ — Myanmar user က US server ကနေ ပုံယူရင် နှေးတယ်။ CDN က နီးတဲ့နေရာကနေ ပေးလို့ မြန်တယ်၊ မူရင်း server load လည်း လျော့တယ်။ Cloudflare က CDN ပေးတဲ့ company တစ်ခုပဲ — William က Cloudflare သုံးနေပြီးသားမို့ ဒါက ရင်းနှီးပြီးသား ဖြစ်မယ်။

### Real Life Case
Real life case — Site တစ်ခု viral ဖြစ်သွားပြီး user တွေ ရုတ်တရက် ၁၀ ဆ တိုးလာတယ်။ Server တစ်ခုတည်းက ပိတ်သွားပြီး site ကျသွားတယ်။ ပြန်ဆောက်တဲ့အခါ load balancer + server အများကြီး၊ cache၊ CDN ထည့်လိုက်တယ်။ နောက်တစ်ခါ viral ဖြစ်တော့ site က မကျတော့ဘူး။ Building block တစ်ခုချင်းက ပြဿနာတစ်ခုချင်းကို ဖြေရှင်းတာ — ဘာကြောင့် လိုလဲ သိမှ မှန်မှန် ထည့်နိုင်မယ်။

### Commands and Tasks
```bash
Task: explain why each block is needed
Task: match blocks to a design problem
Task: state one trade-off per block
```
- `Task: explain why each block is needed` — Task card — LB, cache, queue, DB, CDN တစ်ခုချင်းကို 'ဘာပြဿနာကို ဖြေရှင်းလဲ' ဆိုပြီး တစ်ကြောင်းစီ ရေးပါ။ Expected result: ငါးကြောင်း ရှင်းလင်းချက်။ Common failure: နာမည်ပဲ မှတ်ပြီး ဘာကြောင့်လိုလဲ မသိတာ။
  - `Task: explain why` = ဘာကြောင့် လိုလဲ ရှင်းပြပါ
  - `each block is needed` = block တစ်ခုချင်း
- `Task: match blocks to a design problem` — Task card — ပြဿနာတစ်ခုကို ယူပြီး (ဥပမာ ပုံတွေ နှေးနေတယ်) ဘယ် block က ဖြေရှင်းမလဲ ရွေးပါ (CDN)။ ပြဿနာ ၄-၅ ခုနဲ့ လေ့ကျင့်ပါ။ Expected result: မှန်တဲ့ block ရွေးနိုင်တယ်။ Common failure: ပြဿနာနဲ့ မကိုက်တဲ့ block ထည့်တာ။
  - `Task: match blocks` = block တွေ ကိုက်ညီအောင် ရွေးပါ
  - `to a design problem` = design ပြဿနာနဲ့
- `Task: state one trade-off per block` — Task card — Block တစ်ခုချင်းရဲ့ trade-off ကို ပြောပါ (ဥပမာ cache မြန်တယ် ဒါပေမယ့် data အဟောင်း ပေါ်နိုင်တယ်)။ Expected result: trade-off ငါးခု။ Common failure: ကောင်းတာပဲ ပြောပြီး ဆိုးတာ မပြောတာ — interviewer က trade-off ကို ကြားချင်တာ။
  - `Task: state one trade-off` = trade-off တစ်ခု ပြောပါ
  - `per block` = block တစ်ခုချင်းအတွက်

### Quiz Review
- Cache ရဲ့ trade-off က? — **မြန်တယ် ဒါပေမယ့် data အဟောင်း ပေါ်နိုင်တယ်** (Speed vs consistency trade-off ပဲ။ TTL နဲ့ ထိန်းရတယ်။)
- Queue က ဘာအတွက် လိုလဲ? — **ချက်ချင်း မပြီးရတဲ့ အလုပ်ကို နောက်ကွယ်မှာ လုပ်ဖို့နဲ့ peak load ကို buffer လုပ်ဖို့** (User ကို စောင့်မခိုင်းဘဲ အလုပ်ကို တန်းစီထားတာ။)
- CDN က ဘာကို မြန်စေလဲ? — **Static file တွေကို user နဲ့ နီးတဲ့နေရာကနေ ပေးတာ** (နီးတဲ့ server ကနေ ပေးလို့ မြန်ပြီး မူရင်း server load လျော့တယ်။)

---

## Lesson 4 — Example Designs: URL Shortener and Chat App

### Theory
**URL shortener design** — Functional requirement: user က link အရှည် ပေးရင် link အတို ပြန်ရမယ်၊ link အတိုကို နှိပ်ရင် မူရင်းကို သွားရမယ်။ Scale ခန့်မှန်း: တစ်နေ့ link ၁ သန်း ဆောက် (write ~၁၀ QPS)၊ နှိပ်တာ အဆ ၁၀၀ (read ~၁,၀၀၀ QPS)။ High-level design: User → Load Balancer → App Server → Database (link အတို → link အရှည် သိမ်း)၊ read များလို့ Cache ထည့်။ Link အတို ဆောက်နည်း: နံပါတ်တစ်ခုကို base62 (a-z, A-Z, 0-9) နဲ့ ပြောင်းရင် တိုတဲ့ code ရတယ်။ Bottleneck: database read — cache နဲ့ ဖြေရှင်းတယ်။

**Chat app design** — Functional: user တွေ message ပို့/လက်ခံနိုင်ရမယ်၊ online ဖြစ်နေရင် ချက်ချင်း ရရမယ်၊ offline ဆိုရင် နောက်မှ ရရမယ်။ URL shortener နဲ့ ကွာတာက — chat က **real-time** ဖြစ်တယ်၊ server က user ဆီ message ကို တွန်းပို့ (push) ရတယ်။ ဒါကြောင့် WebSocket လို အမြဲဖွင့်ထားတဲ့ connection လိုတယ်။ Design: User ↔ Chat Server (WebSocket) → Queue → Database (message သိမ်း)၊ user offline ဆိုရင် push notification။ Scale ပြဿနာ: user တစ်ယောက်က ဘယ် chat server မှာ ချိတ်ထားလဲ သိဖို့ လိုတယ်။

**နှစ်ခုကို နှိုင်းယှဉ်ပါ** — URL shortener က read များတယ်၊ real-time မလိုဘူး၊ cache က အဓိက။ Chat app က real-time လိုတယ်၊ connection အများကြီး ထိန်းရတယ်၊ queue က အဓိက။ Design က requirement ပေါ် မူတည်ပြီး ကွာတယ် — ဒါကြောင့် requirement မေးတာ အရင်ဖြစ်ရတာ။ တူညီတဲ့ building block တွေကိုပဲ သုံးပေမယ့် စီပုံ ကွာတယ်။

**ကိုယ့် VPN ကို scale လုပ်ရင်** — အခု server အနည်းငယ်နဲ့ user ရာဂဏန်း ရှိတယ်။ User ၁၀၀,၀၀၀ ဖြစ်လာရင် ဘာတွေ လိုမလဲ စဉ်းစားပါ — နိုင်ငံအလိုက် server အများကြီး၊ load balancing (user ကို အားအနည်းဆုံး/အနီးဆုံး server ဆီ ပို့)၊ subscription service ကို scale လုပ်တာ (cache၊ database replica)၊ monitoring နဲ့ alerting (server ကျရင် သိဖို့)၊ bandwidth ကုန်ကျစရိတ် စီမံတာ။ ဒါက interview မှာ ပြောလို့ အကောင်းဆုံး story ပဲ — ကိုယ့်တကယ့် စနစ်ကို scale လုပ်တဲ့ စဉ်းစားပုံ။

**Design ကို တင်ပြနည်း** — အဆင့်အတိုင်း ပြောပါ: requirement → scale → diagram → deep dive → bottleneck/trade-off။ Diagram ဆွဲရင်း ပြောပါ။ Interviewer က ကြားဖြတ်မေးရင် အဲဒီအပိုင်းကို နက်နက် သွားပါ — အဲဒါက သူ စိတ်ဝင်စားတဲ့နေရာပဲ။ အချိန်ကို စီမံပါ — requirement မှာတင် အချိန်အကုန် မကုန်ပါနဲ့။

### Real Life Case
Real life case — Interview မှာ URL shortener design မေးတယ်။ Candidate တစ်ယောက်က တန်းပြီး database schema ဆွဲတယ်။ နောက်တစ်ယောက်က requirement မေး၊ scale တွက်၊ diagram ဆွဲ၊ cache trade-off ပြောတယ်။ ဒုတိယလူက စနစ်ကျတဲ့ စဉ်းစားပုံကို ပြလို့ အမှတ်ပိုရတယ်။ System design က အဖြေမဟုတ်ဘူး — စဉ်းစားပုံပဲ။

### Commands and Tasks
```bash
Task: design a URL shortener on paper
Task: design a chat app on paper
Task: plan scaling your own VPN
Task: compare the two designs
```
- `Task: design a URL shortener on paper` — Task card — စာရွက်ပေါ်မှာ URL shortener ကို design လုပ်ပါ — requirement၊ scale ခန့်မှန်း၊ diagram၊ bottleneck။ Timer ၂၀ မိနစ် သတ်မှတ်ပါ။ Expected result: diagram နဲ့ မှတ်ချက်တွေ။ Common failure: requirement/scale ကျော်ပြီး diagram တန်းဆွဲတာ။
  - `Task: design a URL shortener` = URL shortener design လုပ်ပါ
  - `on paper` = စာရွက်ပေါ်မှာ
- `Task: design a chat app on paper` — Task card — Chat app ကို design လုပ်ပါ။ Real-time လိုအပ်ချက်နဲ့ WebSocket ကို ထည့်စဉ်းစားပါ။ Expected result: diagram နဲ့ မှတ်ချက်တွေ။ Common failure: URL shortener design ကို ကူးပြီး real-time ကို မေ့တာ။
  - `Task: design a chat app` = chat app design လုပ်ပါ
  - `on paper` = စာရွက်ပေါ်မှာ
- `Task: plan scaling your own VPN` — Task card — ကိုယ့် VPN ကို user ၁၀၀,၀၀၀ အထိ scale လုပ်ရင် ဘာတွေ လိုမလဲ ရေးပါ (server အများကြီး၊ load balancing၊ cache၊ monitoring၊ ကုန်ကျစရိတ်)။ Expected result: scale plan စာရင်း။ Common failure: server ထပ်ဝယ်ရုံနဲ့ ရတယ်လို့ ထင်တာ — subscription service နဲ့ monitoring ကိုပါ စဉ်းစားပါ။
  - `Task: plan scaling` = scale လုပ်ဖို့ စီစဉ်ပါ
  - `your own VPN` = ကိုယ့် VPN ကို
- `Task: compare the two designs` — Task card — URL shortener နဲ့ chat app design ကို နှိုင်းယှဉ်ပါ — read/write အချိုး၊ real-time လိုအပ်ချက်၊ အဓိက building block ကွာခြားချက်။ Expected result: ကွာခြားချက် စာရင်း။ Common failure: design နှစ်ခုကို တူတယ်လို့ ထင်တာ — requirement က design ကို ပြောင်းစေတယ်။
  - `Task: compare` = နှိုင်းယှဉ်ပါ
  - `the two designs` = design နှစ်ခုကို

### Quiz Review
- URL shortener မှာ အဓိက bottleneck နဲ့ ဖြေရှင်းနည်းက? — **Read များတာ — cache** (နှိပ်တာ (read) က ဆောက်တာ (write) ထက် အဆများစွာ များတယ်။ Cache က database load လျှော့တယ်။)
- Chat app က URL shortener နဲ့ အဓိက ကွာတာက? — **Real-time push လိုတယ် — WebSocket connection ထိန်းရတယ်** (Server က user ဆီ message တွန်းပို့ရတယ်။ ဒါက design ကို ပြောင်းစေတယ်။)

---

## Lesson 5 — Guided Lab: Present a System Design

### Theory
ဒီ lab မှာ **system design တစ်ခုကို diagram နဲ့ ရှင်းပြ** ရမယ် — roadmap lab အတိုင်းပဲ။ 'လူ ၁ သန်း သုံးတဲ့ site' ဒါမှမဟုတ် ကိုယ့် VPN scale plan ကို ရွေးပါ။ Timer ၃၀ မိနစ် သတ်မှတ်ပြီး အဆင့်အတိုင်း လုပ်ပါ — requirement၊ scale၊ diagram၊ bottleneck၊ trade-off။ ပြီးရင် အသံထွက် တင်ပြပြီး record လုပ်ပါ။

**Prerequisite တွေ** — စာရွက်/whiteboard ဒါမှမဟုတ် ကိုယ့် computer မှာ diagram tool (Mermaid/draw.io)၊ timer၊ record လုပ်ဖို့ phone/computer။ ပိုက်ဆံကုန်စရာ မရှိဘူး။ Week 45 diagram skill နဲ့ Week 46 ရှင်းပြတဲ့ skill ကို ပေါင်းသုံးရမယ်။

**Lab အစဉ်** — (၁) Requirement မေးခွန်းတွေကို ကိုယ့်ကိုယ်ကို မေးပြီး အဖြေတွေ သတ်မှတ်ပါ (၅ မိနစ်)။ (၂) Scale ခန့်မှန်းပါ — QPS၊ storage (၅ မိနစ်)။ (၃) Diagram ဆွဲပါ (၁၀ မိနစ်)။ (၄) Bottleneck နဲ့ trade-off တွေ မှတ်ပါ (၅ မိနစ်)။ (၅) အသံထွက် တင်ပြပြီး record လုပ်ပါ (၅ မိနစ်)။

**ကိုယ့်ကိုယ်ကို အကဲဖြတ်ပါ** — Record ကို ပြန်နားထောင်ပြီး စစ်ပါ — requirement ကနေ စခဲ့လား၊ scale နံပါတ် ပါလား၊ diagram က ရှင်းလား၊ bottleneck/trade-off ပြောခဲ့လား။ အားနည်းတဲ့ အပိုင်းကို မှတ်ပြီး နောက်တစ်ခါ ပြန်လေ့ကျင့်ပါ။

**ခရီးရဲ့ အဆုံးသတ် မှတ်တမ်း** — Design document နဲ့ diagram ကို notes repo ထဲ commit လုပ်ပါ။ ဒါက Week 1 ကနေ စခဲ့တဲ့ ခရီးရဲ့ အဆုံးပိုင်း မှတ်တမ်းပဲ — portfolio မှာ ထည့်လို့ရတယ်။ နောက်အဆင့်က အလုပ်လျှောက်တာနဲ့ ဆက်သင်ယူတာပဲ။

### Real Life Case
Real life case — System design ကို လေ့ကျင့်ထားတဲ့လူက interview မှာ အဆင့်အတိုင်း စနစ်ကျစွာ တင်ပြနိုင်တယ်။ မလေ့ကျင့်ထားတဲ့လူက diagram ကနေ တန်းစပြီး လမ်းကြောင်း ပျောက်သွားတယ်။ လေ့ကျင့်ခန်း တစ်ခါကတောင် ကွာခြားချက် အများကြီး ရှိတယ်။

### Commands and Tasks
```bash
Task: pick a design problem and set a timer
Task: write requirements and scale estimates
Task: draw the diagram with building blocks
Task: present out loud and record it
git add . && git commit -m "week 47 system design" && git push
```
- `Task: pick a design problem and set a timer` — Task card — Design ပြဿနာတစ်ခု ရွေးပါ (လူ ၁ သန်း site ဒါမှမဟုတ် VPN scale)။ Timer ၃၀ မိနစ် သတ်မှတ်ပါ။ Expected result: ပြဿနာနဲ့ timer အသင့်။ Common failure: timer မရှိဘဲ လုပ်ပြီး အချိန်စီမံပုံ မလေ့ကျင့်မိတာ။
  - `Task: pick a design problem` = design ပြဿနာ ရွေးပါ
  - `set a timer` = timer သတ်မှတ်ပါ
- `Task: write requirements and scale estimates` — Task card — Requirement တွေနဲ့ scale ခန့်မှန်းချက် (QPS၊ storage) ကို ရေးပါ။ Expected result: နံပါတ်တွေ ပါတဲ့ မှတ်ချက်။ Common failure: နံပါတ် မပါဘဲ 'user များတယ်' လို့ပဲ ပြောတာ။
  - `Task: write requirements` = requirement ရေးပါ
  - `scale estimates` = scale ခန့်မှန်းချက်ပါ
- `Task: draw the diagram with building blocks` — Task card — LB, cache, queue, DB, CDN ထဲက လိုတာတွေနဲ့ diagram ဆွဲပါ။ တစ်ခုချင်း ဘာကြောင့် ထည့်လဲ မှတ်ပါ။ Expected result: ရှင်းတဲ့ diagram။ Common failure: မလိုတဲ့ block တွေ အကုန်ထည့်တာ — requirement နဲ့ ကိုက်တာပဲ ထည့်ပါ။
  - `Task: draw the diagram` = diagram ဆွဲပါ
  - `with building blocks` = building block တွေနဲ့
- `Task: present out loud and record it` — Task card — Design ကို အသံထွက် တင်ပြပြီး record လုပ်ပါ။ Requirement → scale → diagram → bottleneck → trade-off အစဉ်အတိုင်း။ Expected result: record နဲ့ တင်ပြချက်။ Common failure: စိတ်ထဲမှာပဲ လုပ်တာ — အသံထွက် တင်ပြမှ interview နဲ့ တူတယ်။
  - `Task: present out loud` = အသံထွက် တင်ပြပါ
  - `record it` = record လုပ်ပါ
- `git add . && git commit -m "week 47 system design" && git push` — Design document နဲ့ diagram ကို commit + push လုပ်တယ်။ Expected output: push အောင်မြင်တဲ့ စာကြောင်းတွေ။ Common failure: push မလုပ်ဘဲ local မှာပဲ ထားတာ။
  - `git add .` = stage လုပ်
  - `git commit -m "..."` = commit လုပ်
  - `git push` = GitHub ကို တင်

### Quiz Review
- System design တင်ပြတဲ့ အစဉ်က? — **Requirement → scale → diagram → bottleneck/trade-off** (Requirement ကနေ စမှ design က ကိုက်ညီမယ်။)
- Building block တွေ ထည့်တဲ့အခါ စည်းကမ်းက? — **Requirement နဲ့ ကိုက်တာပဲ ထည့်ပြီး ဘာကြောင့်လဲ ပြောနိုင်** (Block တိုင်းမှာ အကြောင်းပြချက် ရှိရမယ်။ Over-engineering က အမှတ်ကျစေတယ်။)

---

## Terminal and Task Practice
- အပြောင်းအလဲ အကုန် stage လုပ်တဲ့ command → `git add .` (hint: git add + dot)
- Commit လုပ်တဲ့ command ပုံစံ (message နဲ့) → `git commit -m` (hint: git commit -m + message)
- GitHub ကို push လုပ်တဲ့ command → `git push` (hint: git push)
- နားထောင်နေတဲ့ TCP port ပြတဲ့ command → `ss -tlnp` (hint: ss + t l n p)
- Load average ကြည့်တဲ့ command → `uptime` (hint: uptime)
- Disk ပြည့်မပြည့် စစ်တဲ့ command → `df -h` (hint: df + human-readable)
- Website header စစ်တဲ့ command (site: example.com) → `curl -I https://example.com` (hint: curl -I + URL)

## Checklist
- [ ] Design အဆင့်တွေ (requirement → scale → diagram → bottleneck → trade-off) သိပြီ
- [ ] QPS နဲ့ storage ကို ကြမ်းဖျင်း ခန့်မှန်းတတ်ပြီ
- [ ] LB, cache, queue, DB, CDN တစ်ခုချင်း ဘာကြောင့်လိုလဲ ရှင်းပြတတ်ပြီ
- [ ] Block တစ်ခုချင်းရဲ့ trade-off ပြောတတ်ပြီ
- [ ] URL shortener design လုပ်ဖူးပြီ
- [ ] Chat app design လုပ်ဖူးပြီး real-time လိုအပ်ချက် နားလည်ပြီ
- [ ] ကိုယ့် VPN ကို scale လုပ်တဲ့ plan ရေးပြီးပြီ
- [ ] System design တစ်ခုကို diagram နဲ့ အသံထွက် တင်ပြပြီး commit လုပ်ပြီးပြီ

## Exam Cases
> Case: 'လူ ၁ သန်း သုံးတဲ့ site design လုပ်ပြ' ဆိုရင် ဘယ်က စမလဲ။

Requirement မေးခွန်းတွေကနေ စပုံ စဉ်းစားပါ — ဘာ site လဲ၊ user တွေ ဘာလုပ်မှာလဲ၊ ဖတ်/ရေး အချိုး၊ မြန်နှုန်း/uptime လိုအပ်ချက်။ ပြီးမှ scale ခန့်မှန်း (QPS၊ storage)၊ diagram (LB → server → cache → DB → CDN)၊ bottleneck နဲ့ trade-off ပြောပုံ စဉ်းစားပါ။ Diagram တန်းမဆွဲဖို့ မှတ်ပါ။

> Case: site က user တိုးလာပြီး နှေးလာတယ်။ ဘယ် building block တွေ ထည့်မလဲ၊ ဘယ်အစဉ်နဲ့လဲ?

Bottleneck ကို အရင် ရှာပုံ စဉ်းစားပါ — database လား၊ server လား၊ static file လား။ Cache၊ CDN၊ load balancer + server ထပ်ထည့်တာ၊ queue စတာတွေကို ပြဿနာအလိုက် ရွေးပုံနဲ့ trade-off တွေ စဉ်းစားပါ။ Over-engineering မလုပ်ဖို့ မှတ်ပါ။

> Case: ကိုယ့် VPN ကို user ၁၀၀,၀၀၀ အထိ scale လုပ်ရင် ဘာတွေ ပြောင်းရမလဲ?

Server အများကြီးနဲ့ load balancing၊ subscription service scale (cache၊ database replica)၊ monitoring/alerting၊ bandwidth ကုန်ကျစရိတ် စီမံပုံ စဉ်းစားပါ။ Bottleneck က ဘယ်မှာ ဖြစ်မလဲ၊ trade-off တွေ ဘာလဲ ပြောပါ။

## Cheat Sheet
```bash
Task: requirements first   # Functional + non-functional မေး
Task: scale estimate   # QPS = တစ်နေ့ request ÷ ၁၀၀,၀၀၀
Task: peak planning   # Peak အတွက် ၂-၃ ဆ စီစဉ်
Task: storage estimate   # အရွယ်အစား × အရေအတွက် × ၃၆၅
Load balancer   # Request တွေ server တွေဆီ ခွဲပေး
Cache   # မြန်တယ်၊ data အဟောင်း ပေါ်နိုင် (TTL)
Queue   # နောက်ကွယ်အလုပ် + peak buffer
Database (SQL/NoSQL)   # Data အမြဲသိမ်း၊ bottleneck ဖြစ်တတ်
CDN   # Static file ကို user နီးရာက ပေး
Task: bottleneck   # User ၁၀ ဆ တိုးရင် ဘယ်ဟာ အရင် ကျမလဲ
Task: trade-off   # တစ်ခုရဖို့ တစ်ခုစွန့် — ပြောပြပါ
Task: diagram   # Requirement → scale → diagram → trade-off
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Software Design — Coupling, Layers and Quality](#/deep/software-design)** — Advanced ဆိုတာ framework အသစ်မဟုတ်ဘူး — coupling နည်းအောင်၊ cohesion မြင့်အောင် design လုပ်နိုင်တာပါ။ ဒီအပတ် ဆောက်တာတွေကို အဲဒီမျက်လုံးနဲ့ ပြန်ကြည့်ပါ။
- **[Data Systems in Depth — Storage, CAP and Scale](#/deep/data-systems)** — Database ရွေးတာက B-Tree vs LSM လို storage mechanism ကနေ စဉ်းစားရတယ်။ Scale ကိစ္စတိုင်းကို ဂဏန်းနဲ့ တွက်ကြည့်တဲ့ အလေ့အကျင့်က senior နဲ့ junior ကွာခြားချက်ပါ။
