# Week 42 Notes — Exam Practice — Timed Labs
11–17 Oct 2027 · Certification & SRE

## Goal
အချိန်နဲ့ ဖြေတတ်အောင် လေ့ကျင့်မယ် — timed practice exam၊ skip and flag strategy၊ command drill၊ man page မြန်မြန်ရှာနည်း၊ error log နဲ့ အားနည်းချက် ပြင်နည်း။

> Intro — ဒီအပတ်က အသစ်သင်တဲ့အပတ် မဟုတ်ဘူး — သင်ထားတာတွေကို **အချိန်ဖိအားအောက်မှာ** တကယ်သုံးနိုင်အောင် လေ့ကျင့်တဲ့အပတ်။ Exam မှာ ကျတာက မသိလို့ကျတာ နည်းတယ်၊ အချိန်ကုန်လို့၊ panic ဖြစ်လို့၊ တစ်ပုဒ်မှာ ကြာကြာပိတ်နေလို့ ကျတာများတယ်။ ဒီအပတ်မှာ timed practice exam ဖြေနည်း၊ မရတဲ့မေးခွန်းကို ကျော်သွားတတ်တဲ့ strategy၊ command drill နဲ့ လက်မြန်အောင်လုပ်နည်း၊ man page မြန်မြန်ရှာနည်း၊ မှားတဲ့ topic ကို error log နဲ့ ပြန်ပြင်နည်းတွေ လေ့ကျင့်မယ်။ Lab server ($1/month lab VPS) နဲ့ ကိုယ့် computer ပဲ သုံးမယ် — အပိုကုန်ကျစရိတ် မရှိဘူး။ Practice exam platform တစ်ခုခုကို ဝယ်ဖို့ စဉ်းစားရင် အရင် free sample/mock ရှိလား စစ်ပါ၊ ပိုက်ဆံပေးခင် စျေးနဲ့ သက်တမ်းကို သေချာဖတ်ပါ။

---

## Lesson 1 — Practice Exams: Set Up Like the Real Thing

### Theory
**Practice exam ရဲ့ ရည်ရွယ်ချက်**က အမှတ်သိဖို့ သက်သက် မဟုတ်ဘူး။ တကယ့် exam ရဲ့ အခြေအနေတွေကို ကြိုပြီး အသားကျအောင် လုပ်တာ — အချိန်ကန့်သတ်ချက်၊ မသိတဲ့မေးခွန်း တွေ့ရင် ခံစားချက်၊ keyboard/layout အဆင်မပြေမှု၊ ပင်ပန်းလာတဲ့အခါ အာရုံစူးစိုက်မှု ကျတာ။ ဒါတွေကို exam နေ့မှ ပထမဆုံးကြုံရင် အမှတ်ကျတယ်။ Practice မှာ ကြုံဖူးထားရင် exam နေ့မှာ ပုံမှန်လိုပဲ ဖြစ်သွားတယ်။

**စတင်ဖို့ prerequisite တွေ** — (၁) ကိုယ့် computer မှာ timer တစ်ခု (phone timer လည်း ရတယ်၊ ဒါပေမယ့် phone ကို Do Not Disturb ထားပါ)၊ (၂) lab server ကို SSH ဝင်လို့ရတဲ့ terminal၊ (၃) notes နဲ့ error log ရေးဖို့ linux-notes repo၊ (၄) practice မေးခွန်းအစု — ကိုယ့် notes ထဲက exam case တွေ၊ အရင်အပတ်တွေက lab တွေ ပြန်လုပ်တာ၊ ဒါမှမဟုတ် free mock တွေ။ ဘယ် machine မှာ ဘာလုပ်လဲ ရှင်းအောင်ထားပါ — မေးခွန်းဖတ်တာ/timer က ကိုယ့် computer၊ command ရိုက်တာက lab server။ Production server ကို practice အတွက် လုံးဝ မသုံးရ။

**Exam အတိုင်း အခြေအနေ ဖန်တီးပါ** — notes မကြည့်ရ၊ Google မရှာရ၊ AI ကို မမေးရ၊ အချိန်ပြည့်ရင် ရပ်ရမယ်။ ဒီစည်းကမ်းကို ကိုယ့်ကိုယ်ကို လိမ်ရင် practice က အသုံးမဝင်တော့ဘူး။ ဒါပေမယ့် **man page ကြည့်ခွင့်က exam အမျိုးအစားပေါ် မူတည်တယ်** — တချို့ performance-based exam (ဥပမာ LFCS ပုံစံ) မှာ man page သုံးခွင့်ပေးတယ်၊ တချို့ multiple-choice exam မှာ ဘာမှ မကြည့်ရဘူး။ ကိုယ်ဖြေမယ့် exam ရဲ့ စည်းကမ်းကို အရင် စစ်ပြီး practice ကို အဲဒီအတိုင်း လုပ်ပါ။ မသေချာရင် ပိုတင်းကျပ်တဲ့ စည်းကမ်း (ဘာမှမကြည့်ရ) နဲ့ လေ့ကျင့်တာ ပိုလုံခြုံတယ်။

**အချိန်ကို မှတ်ပါ၊ အမှတ်တင်မကဘူး** — မေးခွန်းတိုင်းမှာ ဘယ်လောက်ကြာလဲ မှတ်ထားပါ။ အမှတ်ကောင်းပေမယ့် အချိန်လွန်နေရင် exam မှာ ကျမယ်။ ပြောင်းပြန် — မြန်ပေမယ့် မှားများရင် ဂရုမစိုက်လို့ မှားတာ။ Practice ပြီးတိုင်း သုံးခု မှတ်ပါ — ရတဲ့အမှတ် (ရာခိုင်နှုန်း)၊ သုံးတဲ့အချိန်၊ မှားတဲ့မေးခွန်းတွေရဲ့ topic။ ဒီ data က Module 4 ရဲ့ error log ဖြစ်လာမယ်။

**Practice exam ကို အရမ်းများများ မဖြေပါနဲ့** — တစ်ပတ်ကို အပြည့် timed lab ၂ ခါ၊ ၃ ခါဆို လုံလောက်တယ်။ ကျန်တဲ့အချိန်က မှားတာကို ပြန်လေ့ကျင့်ဖို့ သုံးရမယ်။ Exam ဖြေတာချည်းပဲ လုပ်ပြီး ပြန်မပြင်ရင် တူညီတဲ့အမှားကိုပဲ ထပ်ခါထပ်ခါ လုပ်နေမယ်။ စည်းကမ်း — **practice ၁ နာရီ ဆိုရင် review အနည်းဆုံး ၃၀ မိနစ်**။

### Real Life Case
Real life case — လူတစ်ယောက်က အိမ်မှာ notes ကြည့်ပြီး လေ့ကျင့်တော့ အကုန်ရတယ် ထင်တယ်။ Exam ခန်းထဲရောက်တော့ အချိန်ဖိအားနဲ့ ပထမမေးခွန်းမှာ ၁၅ မိနစ် ပိတ်နေပြီး panic ဖြစ်သွားတယ်။ သိတာတွေ အကုန်မေ့ကုန်တယ်။ ပြဿနာက knowledge မဟုတ်ဘူး — အချိန်နဲ့ ဖြေတဲ့ အလေ့အကျင့် မရှိတာ။ ဒီအပတ်က အဲဒီကွက်လပ်ကို ဖြည့်တာ။

### Commands and Tasks
```bash
date
ssh root@203.0.113.10
hostname
Task: start the timer, close notes and chat
```
- `date` — လေ့ကျင့်ခန်း မစခင် လက်ရှိအချိန်ကို မှတ်တယ်။ ကိုယ့် computer ဒါမှမဟုတ် lab server terminal မှာ ရိုက်ပါ။ Expected output: `Mon Oct 11 09:00:00 +0630 2027` လိုမျိုး။ ပြီးရင် timer ကို စပါ။ Common failure: timer စဖို့ မေ့ပြီး နာရီဝက်လောက် လုပ်ပြီးမှ သတိရတာ — အဲဒီ session က timed practice အဖြစ် မရေတွက်ပါနဲ့၊ ပြန်စပါ။
  - `date` = လက်ရှိရက်စွဲနဲ့ အချိန် ပြပါ
- `ssh root@203.0.113.10` — Lab server ထဲ ဝင်တယ် (203.0.113.10 က ဥပမာ IP — ကိုယ့် lab server IP နဲ့ အစားထိုးပါ)။ Expected output: password/key လက်ခံပြီး lab server ရဲ့ prompt ပေါ်လာမယ်။ Common failure: production server IP ကို မှားဝင်မိတာ — ဝင်ပြီးရင် `hostname` နဲ့ lab ဟုတ်မဟုတ် အရင် အတည်ပြုပါ။
  - `ssh` = အဝေးက server ကို encrypted လမ်းကြောင်းက ဝင်
  - `root@203.0.113.10` = user@server — IP က ဥပမာ
- `hostname` — ကိုယ် ဘယ် server ပေါ်ရောက်နေလဲ အတည်ပြုတယ်။ Expected output: lab server ရဲ့ နာမည်။ Production နာမည် ပေါ်နေရင် တန်းထွက်ပါ (`exit`)။ Common failure: ဒီအဆင့်ကို ကျော်ပြီး production မှာ practice command တွေ ရိုက်မိတာ — အန္တရာယ်အကြီးဆုံး အမှားပဲ။
  - `hostname` = server နာမည် ပြပါ
- `Task: start the timer, close notes and chat` — Task card — ကိုယ့် computer မှာ timer ကို exam အချိန်အတိုင်း (ဥပမာ ၆၀ မိနစ်) သတ်မှတ်ပြီး စပါ။ Notes tab၊ chat၊ browser ကို ပိတ်ပါ။ Expected result: screen ပေါ်မှာ terminal နဲ့ timer ပဲ ကျန်တယ်။ Common failure: 'ခဏလေး ကြည့်မယ်' ဆိုပြီး notes ဖွင့်မိတာ — အဲဒီအခါ session ကို ပျက်ပြီလို့ သတ်မှတ်ပြီး အစက ပြန်စပါ၊ ကိုယ့်ကိုယ်ကို မလိမ်ပါနဲ့။
  - `Task: start the timer` = အချိန်မှတ်စက် စပါ
  - `close notes and chat` = notes နဲ့ chat ပိတ်ပါ

### Quiz Review
- Practice exam ရဲ့ အဓိက ရည်ရွယ်ချက်က? — **Exam အခြေအနေ (အချိန်ဖိအား၊ panic) ကို ကြိုအသားကျဖို့နဲ့ အားနည်းချက် ရှာဖို့** (အမှတ်က ရလဒ်တစ်ခုတည်းပဲ။ အချိန်နဲ့ ဖြေတဲ့ အလေ့အကျင့်နဲ့ error data က တကယ့်တန်ဖိုး။)
- Practice လုပ်တဲ့အခါ ဘယ် server ကို သုံးရမလဲ? — **Lab server ($1/month lab VPS)** (Practice command တွေက service ရပ်တာ၊ config ပျက်တာ ဖြစ်နိုင်တယ်။ Lab မှာပဲ လုပ်ပါ။)
- Practice ၁ နာရီ ဖြေပြီးရင် နောက်ဘာလုပ်ရမလဲ? — **အနည်းဆုံး ၃၀ မိနစ် review လုပ်ပြီး မှားတာတွေ မှတ်** (Review မလုပ်ရင် တူညီတဲ့အမှား ထပ်ဖြစ်မယ်။ Practice:review အချိုးကို ထိန်းပါ။)

---

## Lesson 2 — Exam Strategy: Skip, Flag and Budget Time

### Theory
**အချိန် budget ခွဲပါ** — Exam မစခင် တွက်ပါ။ ဥပမာ မေးခွန်း ၂၀ ပုဒ်၊ အချိန် ၁၂၀ မိနစ် ဆိုရင် တစ်ပုဒ်ကို ပျမ်းမျှ ၆ မိနစ်။ ဒါပေမယ့် မေးခွန်းတိုင်း အတူတူ မခက်ဘူး — လွယ်တာက ၂ မိနစ်၊ ခက်တာက ၁၀ မိနစ် ကြာနိုင်တယ်။ စည်းကမ်း — **တစ်ပုဒ်မှာ budget ရဲ့ နှစ်ဆထက် ပိုမကုန်စေနဲ့**။ ၆ မိနစ် budget ဆိုရင် ၁၂ မိနစ် ကျော်ရင် ကျော်သွားတော့။ အဲဒီအချိန်ကို တခြားပုဒ်တွေမှာ သုံးရင် အမှတ်ပိုရတယ်။

**Skip and flag technique** — မေးခွန်းကို ဖတ်ပြီး ၃၀ စက္ကန့်အတွင်း 'ဘယ်ကစရမလဲ' မသိရင် flag လုပ်ပြီး ကျော်သွားပါ။ ပထမ round မှာ ရတာအကုန် ဖြေပါ။ ဒုတိယ round မှာ flag လုပ်ထားတာတွေ ပြန်လာပါ။ ဒါက အရေးကြီးတာ ဘာလို့လဲဆိုတော့ — ခက်တဲ့တစ်ပုဒ်မှာ အချိန်ကုန်ပြီး လွယ်တဲ့ပုဒ်တွေကို မဖြေလိုက်ရတာက အမှတ်အများဆုံး ဆုံးရှုံးတဲ့နည်းပဲ။ လွယ်တဲ့ပုဒ်က အမှတ် အတူတူပဲ ပေးတယ်။

**Partial credit ကို နားလည်ပါ** — Performance-based exam တွေမှာ မေးခွန်းတစ်ပုဒ်မှာ အဆင့်များစွာ ပါတယ် (ဥပမာ user ဆောက်၊ group ထဲ ထည့်၊ file permission ပေး)။ အကုန်မရရင်တောင် ရတဲ့အဆင့်ထိ လုပ်ထားရင် အမှတ်တစ်စိတ်တစ်ပိုင်း ရနိုင်တယ်။ ဒါကြောင့် 'အကုန်မသိလို့ ဘာမှမလုပ်ဘူး' ဆိုတာ အမှားပဲ — သိသလောက် လုပ်ထားပါ။ Multiple-choice မှာလည်း အလားတူပဲ — ဗလာမထားခဲ့နဲ့၊ ခန့်မှန်းဖြေတာက ဗလာထက် အမြဲသာတယ် (အမှားအတွက် အမှတ်နှုတ်တဲ့ exam မဟုတ်ရင်)။

**မေးခွန်းကို သေချာဖတ်ပါ** — Exam မှာ အမှားများတာက command မသိလို့ မဟုတ်ဘူး၊ မေးခွန်းကို တစ်ဝက်ပဲဖတ်ပြီး ဖြေလို့။ ဥပမာ 'user ကို group ထဲ ထည့်ပါ' ဆိုတာနဲ့ 'user ရဲ့ primary group ကို ပြောင်းပါ' က မတူဘူး။ File path၊ user နာမည်၊ permission နံပါတ်တွေကို ဖြေပြီးရင် ပြန်စစ်ပါ။ **Verify step** — ဖြေပြီးတိုင်း ကိုယ့်အဖြေကို စစ်တဲ့ command တစ်ခု ရိုက်ပါ (ဥပမာ `id username`၊ `ls -l file`၊ `systemctl status service`)။ Exam မှာ verify လုပ်တဲ့အချိန်က အမှတ်ကာကွယ်တဲ့ အချိန်ပဲ။

**Panic ထိန်းနည်း** — မသိတဲ့မေးခွန်း တွေ့ရင် နှလုံးခုန် မြန်လာတာ ပုံမှန်ပဲ။ အဲဒီအခါ လုပ်ရမှာက — အသက်ပြင်းပြင်း ရှူ၊ မေးခွန်းကို ဖြည်းဖြည်း ပြန်ဖတ်၊ 'ဒါနဲ့ နီးစပ်တာ ဘာသိလဲ' စဉ်းစား၊ ၂ မိနစ်အတွင်း လမ်းမပေါ်ရင် flag လုပ်ပြီး ကျော်။ Panic က ကူးစက်တတ်တယ် — တစ်ပုဒ်မှာ panic ဖြစ်ရင် နောက်ပုဒ်တွေပါ ထိတယ်။ ကျော်သွားတာက panic ကို ဖြတ်တဲ့နည်းပဲ။

### Real Life Case
Real life case — Exam ဖြေသူတစ်ယောက်က ပထမမေးခွန်း (အခက်ဆုံး) မှာ မိနစ် ၄၀ ကုန်သွားတယ်။ နောက်ဆုံး လွယ်တဲ့မေးခွန်း ၅ ပုဒ်ကို အချိန်မရှိလို့ မဖြေလိုက်ရဘူး။ သူ သိတဲ့ အမှတ်တွေ ဆုံးရှုံးသွားတာ။ တခြားတစ်ယောက်က ခက်တာကို flag လုပ်ကျော်ပြီး လွယ်တာအကုန် ဖြေတယ်၊ ပြီးမှ ပြန်လာတယ် — အမှတ်ပိုရတယ်။ Knowledge အတူတူ၊ strategy က ကွာတာ။

### Commands and Tasks
```bash
Task: read the whole question before typing
Task: flag it and move on after 2x budget
id exampleuser
ls -l /tmp/example.txt
```
- `Task: read the whole question before typing` — Task card — မေးခွန်းတစ်ပုဒ်ကို အဆုံးထိ ဖတ်ပြီးမှ terminal ကို ထိပါ။ User နာမည်၊ file path၊ နံပါတ်တွေကို စိတ်ထဲမှာ မှတ်ပါ။ Expected result: ဘာလုပ်ရမလဲ တစ်ကြောင်းတည်း ပြောနိုင်တယ်။ Common failure: ပထမကြောင်းဖတ်ပြီး command စရိုက်တာ — နောက်ကြောင်းမှာ အခြေအနေပြောင်းထားတာ ရှိတတ်တယ်။
  - `Task: read the whole question` = မေးခွန်းတစ်ခုလုံး ဖတ်ပါ
  - `before typing` = command မရိုက်ခင်
- `Task: flag it and move on after 2x budget` — Task card — တစ်ပုဒ်မှာ budget နှစ်ဆ ကျော်သွားရင် flag မှတ်ပြီး နောက်ပုဒ်ကို သွားပါ။ စာရွက်ပေါ်မှာ မေးခွန်းနံပါတ်နဲ့ ကုန်တဲ့အချိန် မှတ်ပါ။ Expected result: ပထမ round မှာ ရတာအကုန် ပြီးတယ်။ Common failure: 'နောက်နည်းနည်းပဲ' ဆိုပြီး ဆက်ပိတ်နေတာ — အဲဒီနည်းနည်းက ၁၅ မိနစ် ဖြစ်သွားတတ်တယ်။
  - `Task: flag it` = မှတ်ထားပါ
  - `move on after 2x budget` = budget နှစ်ဆကျော်ရင် ကျော်သွားပါ
- `id exampleuser` — User ရဲ့ group တွေကို verify လုပ်တယ် (exampleuser က ဥပမာ နာမည်)။ Expected output: `uid=1001(exampleuser) gid=1001(exampleuser) groups=...` လိုမျိုး။ Exam မှာ user/group မေးခွန်း ဖြေပြီးတိုင်း ဒါနဲ့ စစ်ပါ။ Common failure: `id: 'exampleuser': no such user` ဆိုရင် user မဆောက်ရသေး ဒါမှမဟုတ် နာမည်မှားနေတာ။
  - `id` = user/group အချက်အလက် ပြပါ
  - `exampleuser` = စစ်မယ့် user နာမည် (ဥပမာ)
- `ls -l /tmp/example.txt` — File ရဲ့ permission နဲ့ owner ကို verify လုပ်တယ် (path က ဥပမာ)။ Expected output: `-rw-r--r-- 1 root root ...` လိုမျိုး permission စာလုံးတွေ။ Common failure: `No such file or directory` ဆိုရင် file ကို မှားတဲ့နေရာမှာ ဆောက်ထားတာ — မေးခွန်းထဲက path နဲ့ ပြန်တိုက်ပါ။
  - `ls -l` = အသေးစိတ် စာရင်းပြ
  - `/tmp/example.txt` = စစ်မယ့် file path (ဥပမာ)

### Quiz Review
- မေးခွန်း ၂၀ ပုဒ်၊ ၁၂၀ မိနစ် exam မှာ တစ်ပုဒ်ကို အများဆုံး ဘယ်လောက်အချိန် ပေးသင့်လဲ? — **ပျမ်းမျှ ၆ မိနစ်ရဲ့ နှစ်ဆခန့် (၁၂ မိနစ်) ကျော်ရင် ကျော်သွား** (Budget နှစ်ဆကျော်ရင် flag လုပ်ပြီး ကျော်ပါ။ လွယ်တဲ့ပုဒ်တွေက အမှတ် အတူတူပေးတယ်။)
- မေးခွန်းတစ်ပုဒ်ရဲ့ အဆင့်အားလုံးကို မသိဘူး။ ဘာလုပ်မလဲ? — **သိတဲ့အဆင့်ထိ လုပ်ထား (partial credit ရနိုင်တယ်)** (အဆင့်တစ်စိတ်တစ်ပိုင်း လုပ်ထားရင်လည်း အမှတ်ရနိုင်တယ်။ ဗလာက သုညပဲ။)
- အဖြေတစ်ခု လုပ်ပြီးတိုင်း ဘာလုပ်သင့်လဲ? — **Verify command နဲ့ ကိုယ့်အဖြေ မှန်မမှန် စစ်** (`id`၊ `ls -l`၊ `systemctl status` လို verify က အမှတ်ကာကွယ်တယ်။)

---

## Lesson 3 — Command Drills and Fast man Page Lookup

### Theory
**Command recall မြန်ဖို့**က အလွတ်ကျက်တာ မဟုတ်ဘူး — လက်က အလိုအလျောက် ရိုက်တတ်အောင် ထပ်ခါထပ်ခါ လုပ်တာ (muscle memory)။ Exam မှာ command စဉ်းစားနေရတဲ့ အချိန်က ဖြေတဲ့အချိန်ကနေ နှုတ်တယ်။ အသုံးအများဆုံး command တွေ — `ps aux`၊ `systemctl status`၊ `journalctl -u`၊ `ss -tlnp`၊ `chmod`၊ `chown`၊ `grep -r`၊ `find`၊ `tar`၊ `ip a` — ဒါတွေကို မစဉ်းစားဘဲ ရိုက်နိုင်ရမယ်။ Drill နည်းက ရိုးရှင်းတယ် — command တစ်ခုကို lab မှာ ၅ ခါ ရိုက်၊ output ကို ဖတ်၊ နောက်တစ်ခု သွား။ နေ့တိုင်း ၁၅ မိနစ် လုပ်တာ တစ်ပတ်လုံး တစ်ခါတည်း ၂ နာရီ လုပ်တာထက် ပိုထိရောက်တယ်။

**man page မြန်မြန် ရှာနည်း** — Command မေ့သွားရင် man page က ကယ်တင်ရှင်ပဲ (exam မှာ သုံးခွင့်ရှိရင်)။ ဒါပေမယ့် man page က ရှည်တယ် — အစအဆုံး ဖတ်နေလို့ မရဘူး။ နည်းလမ်း — `man command` ဖွင့်ပြီး `/` နှိပ်ပြီး keyword ရှာ (ဥပမာ `/recursive`)၊ `n` နဲ့ နောက်တစ်ခုသွား၊ `q` နဲ့ ထွက်။ Option တစ်ခုတည်း သိချင်ရင် `command --help | head` က ပိုမြန်တတ်တယ်။ ဘယ် command သုံးရမလဲ မသိရင် `apropos keyword` က keyword နဲ့ ဆိုင်တဲ့ command တွေ ရှာပေးတယ်။

**Tab completion နဲ့ history** — Command အရှည်ကြီးတွေ အကုန်ရိုက်စရာ မလိုဘူး။ File နာမည်/path ရိုက်ရင် Tab နှိပ်ပါ — shell က ဖြည့်ပေးမယ်၊ မှားရိုက်မိတာလည်း လျော့တယ်။ အရင်ရိုက်ဖူးတဲ့ command ကို ပြန်လိုချင်ရင် `history` ကြည့်တာ ဒါမှမဟုတ် Ctrl+R နှိပ်ပြီး စာလုံးအနည်းငယ် ရိုက်ရှာတာ သုံးပါ။ Exam မှာ ဒီနှစ်ခုက အချိန်အများကြီး သက်သာစေတယ်။ သတိ — Tab က ဘာမှ မဖြည့်ပေးရင် အဲဒီ file/path မရှိတာ ဖြစ်နိုင်တယ်၊ အဲဒါကိုယ်တိုင်က သတင်းအချက်အလက်ပဲ။

**Drill ကို game လို လုပ်ပါ** — Timer ၁၀ မိနစ် သတ်မှတ်ပြီး task စာရင်း (ဥပမာ 'port 80 မှာ ဘယ်သူ နားထောင်နေလဲ ရှာ'၊ 'disk ဘယ်လောက် ပြည့်နေလဲ စစ်') ကို တစ်ခုပြီးတစ်ခု လုပ်ပါ။ မှားရင် မှတ်ထား၊ နောက်နေ့ ပြန်လုပ်။ ကိုယ့်ရဲ့ အမြန်နှုန်းကို မှတ်ထားရင် တိုးတက်တာ မြင်ရပြီး စိတ်အားလည်း တက်တယ်။ Drill task တွေကို ကိုယ့် notes ထဲက cheat sheet တွေကနေ ယူပါ — အဲဒါတွေက ကိုယ်တကယ် သုံးတဲ့ command တွေပဲ။

**မသိတဲ့ command ကို exam မှာ တွေ့ရင်** — Panic မဖြစ်ပါနဲ့။ အဆင့်ဆင့် စဉ်းစားပါ — (၁) ဒါက ဘယ် topic လဲ (user? network? disk?)၊ (၂) အဲဒီ topic ရဲ့ အဓိက command က ဘာလဲ၊ (၃) `apropos` ဒါမှမဟုတ် `--help` နဲ့ ရှာလို့ရလား၊ (၄) မရရင် flag လုပ်ပြီး ကျော်။ Command တစ်ခုမေ့တာက exam ကျတာ မဟုတ်ဘူး — အဲဒီတစ်ပုဒ်မှာ ပိတ်နေတာကမှ ကျစေတာ။

### Real Life Case
Real life case — Admin တစ်ယောက်က server ပြဿနာဖြစ်တိုင်း command တွေကို Google ရှာနေရတယ်။ နောက်တစ်ယောက်က `ss -tlnp`၊ `journalctl -u nginx`၊ `df -h` တွေကို လက်က အလိုအလျောက် ရိုက်တယ်။ ဒုတိယလူက ပြဿနာကို မိနစ်ပိုင်းနဲ့ တွေ့တယ်။ ကွာခြားချက်က ဉာဏ်မဟုတ်ဘူး — drill လုပ်ထားတဲ့ muscle memory ပဲ။ Exam မှာလည်း အတူတူပဲ။

### Commands and Tasks
```bash
man grep
apropos disk
ss -tlnp
history | tail -20
df -h
```
- `man grep` — grep ရဲ့ manual page ဖွင့်တယ်။ Expected output: NAME၊ SYNOPSIS၊ DESCRIPTION စတဲ့ အပိုင်းတွေနဲ့ စာမျက်နှာ။ `/` နှိပ်ပြီး keyword ရှာပါ၊ `q` နဲ့ ထွက်ပါ။ Common failure: man page ထဲမှာ ပိတ်နေပြီး ထွက်မရဘူးထင်တာ — `q` ကိုပဲ နှိပ်ပါ။
  - `man` = manual page ဖွင့်ပါ
  - `grep` = ကြည့်မယ့် command
- `apropos disk` — 'disk' နဲ့ ဆိုင်တဲ့ command တွေ ရှာတယ်။ Expected output: command နာမည်နဲ့ တစ်ကြောင်းရှင်းလင်းချက် စာရင်း။ Common failure: `apropos: nothing appropriate` ဆိုရင် keyword ပြောင်းရှာပါ (ဥပမာ `apropos filesystem`)၊ ဒါမှမဟုတ် man database မရှိတာ ဖြစ်နိုင်တယ် — `--help` နည်းကို သုံးပါ။
  - `apropos` = keyword နဲ့ command ရှာပါ
  - `disk` = ရှာမယ့် keyword
- `ss -tlnp` — နားထောင်နေတဲ့ TCP port တွေနဲ့ process တွေ ပြတယ်။ Expected output: `LISTEN 0 511 0.0.0.0:80 ... users:(("nginx",pid=1234,...))` လိုမျိုး။ Common failure: process နာမည် မပေါ်ရင် sudo လိုတာ ဖြစ်နိုင်တယ် — `sudo ss -tlnp` ရိုက်ပါ။
  - `ss` = socket/port အခြေအနေ ပြပါ
  - `-tlnp` = TCP၊ listening၊ နံပါတ်နဲ့ပြ၊ process ပါပြ
- `history | tail -20` — အရင်ရိုက်ခဲ့တဲ့ command နောက်ဆုံး ၂၀ ကြောင်း ပြတယ်။ Expected output: နံပါတ်နဲ့ command စာရင်း။ `!123` လို့ ရိုက်ရင် 123 နံပါတ် command ကို ပြန် run တယ် (သတိထားသုံးပါ)။ Common failure: တခြား terminal/session ရဲ့ history မပါတာ — history က session အလိုက် ဖြစ်တတ်တယ်။
  - `history` = command မှတ်တမ်း ပြပါ
  - `| tail -20` = နောက်ဆုံး ၂၀ ကြောင်းပဲ ယူပါ
- `df -h` — Disk partition တွေ ဘယ်လောက် ပြည့်နေလဲ ပြတယ်။ Expected output: Filesystem၊ Size၊ Used၊ Avail၊ Use% column တွေ။ Use% 100% ဆိုရင် disk ပြည့်နေတာ။ Common failure: မရှိသလောက်ပဲ — ဒါပေမယ့် Use% ကိုပဲ ကြည့်ပြီး Avail ကို မကြည့်တာ အမှားဖြစ်တတ်တယ်။
  - `df` = disk free space ပြပါ
  - `-h` = MB/GB ပုံစံနဲ့ ပြပါ

### Quiz Review
- man page ထဲမှာ keyword ရှာတဲ့နည်းက? — **`/` နှိပ်ပြီး keyword ရိုက်၊ `n` နဲ့ နောက်တစ်ခုသွား** (man page က pager (less) နဲ့ ဖွင့်တာ — `/` က ရှာတာ၊ `q` က ထွက်တာ။)
- ဘယ် command သုံးရမလဲ မသိဘူး၊ keyword ပဲ သိတယ်။ ဘာသုံးမလဲ? — **`apropos keyword`** (apropos က keyword နဲ့ ဆိုင်တဲ့ command စာရင်း ရှာပေးတယ်။)

---

## Lesson 4 — Fix Weak Spots: The Error Log Method

### Theory
**Error log ဆိုတာ** ကိုယ်မှားသမျှကို မှတ်ထားတဲ့ စာရင်းပဲ။ Practice exam တစ်ခုပြီးတိုင်း မှားတဲ့မေးခွန်းတိုင်းအတွက် သုံးခု ရေးပါ — (၁) topic (ဥပမာ 'file permissions')၊ (၂) ဘာကြောင့် မှားလဲ (မသိလို့လား၊ မေးခွန်းဖတ်မှားလို့လား၊ အချိန်မရှိလို့လား)၊ (၃) မှန်တဲ့နည်း တစ်ကြောင်း။ ဒီစာရင်းက ကိုယ့်ရဲ့ အားနည်းချက် မြေပုံပဲ။ တစ်ပတ်လောက် မှတ်ပြီးရင် pattern ပေါ်လာမယ် — ဥပမာ 'network မေးခွန်းတိုင်း မှားတယ်' ဒါမှမဟုတ် 'သိပေမယ့် အချိန်မလောက်ဘူး'။

**အမှား အမျိုးအစား သုံးမျိုး** — (၁) **Knowledge gap**: တကယ် မသိတာ။ ကုသနည်း — notes ပြန်ဖတ်၊ lab လုပ်။ (၂) **Careless mistake**: သိပေမယ့် ဖတ်မှား/ရိုက်မှားတာ။ ကုသနည်း — verify step ထည့်၊ ဖြည်းဖြည်းဖတ်။ (၃) **Time mistake**: သိပေမယ့် အချိန်မလောက်တာ။ ကုသနည်း — drill လုပ်၊ skip strategy သုံး။ အမျိုးအစားခွဲတတ်မှ ကုသနည်း မှန်မယ်။ Knowledge gap ကို drill နဲ့ ကုလို့မရဘူး၊ careless mistake ကို notes ပြန်ဖတ်ရုံနဲ့ မပျောက်ဘူး။

**Weak spot ကို lab နဲ့ ပြန်လေ့ကျင့်ပါ** — ဖတ်ရုံနဲ့ မလုံလောက်ဘူး။ ဥပမာ permissions မှားရင် lab server မှာ file ဆောက်၊ chmod အမျိုးမျိုး ပေး၊ `ls -l` နဲ့ စစ်၊ user ပြောင်းပြီး ဖတ်လို့ရမရ စမ်းကြည့်။ လက်နဲ့လုပ်ဖူးတာက ဖတ်ဖူးတာထက် မှတ်မိတယ်။ Lab ပြီးရင် error log မှာ 'fixed' လို့ မှတ်ပြီး ရက်စွဲထည့်ပါ။ နောက် practice မှာ အဲဒီ topic ပြန်မှားရင် ပိုနက်နက် လေ့ကျင့်ရမယ် ဆိုတာ သိရမယ်။

**Notes ကို ပြန်ဖတ်ပြီး commit လုပ်ပါ** — Weak spot တစ်ခုကို ပြင်ပြီးတိုင်း ကိုယ့် notes ထဲမှာ ကိုယ့်စကားနဲ့ တစ်ပိုဒ် ထပ်ရေးပြီး git commit လုပ်ပါ။ ဒါက နှစ်ခုအကျိုးရှိတယ် — ရေးတာကိုယ်တိုင်က မှတ်ဉာဏ်ကို အားကောင်းစေတယ်၊ commit history က ကိုယ့်တိုးတက်မှု သက်သေဖြစ်တယ် (Week 45 portfolio မှာ သုံးရမယ်)။ Notes ကို သူများစကားနဲ့ ကူးမရေးပါနဲ့ — ကိုယ့်စကားနဲ့ ရေးမှ တကယ်နားလည်တာ။

**အကုန်လုံးကို တစ်ပြိုင်တည်း မပြင်ပါနဲ့** — Error log မှာ topic ၁၀ ခု ရှိရင် အမှားအများဆုံး ၂ ခု၊ ၃ ခုကိုပဲ အရင် ပြင်ပါ။ အဲဒါတွေက အမှတ်အများဆုံး ပြန်ရစေမယ်။ ကျန်တာကို နောက်အပတ် ဆက်လုပ်ပါ။ Exam နီးလာရင် အသစ်သင်တာထက် မှားတတ်တာကို ပြင်တာက အမှတ်ပိုရတယ်။

### Real Life Case
Real life case — ကျောင်းသားတစ်ယောက်က practice exam ၁၀ ခု ဖြေတယ်၊ အမှတ်က ၆၀% မှာ ရပ်နေတယ်။ Error log စမှတ်တော့မှ တွေ့တယ် — မှားတာရဲ့ တစ်ဝက်က 'မေးခွန်းဖတ်မှားတာ' ဖြစ်နေတယ်။ Verify step ထည့်ပြီး ဖြည်းဖြည်းဖတ်တော့ အမှတ်က ၇၅% တက်သွားတယ်။ Knowledge အသစ် မသင်ရဘူး — အမှား pattern ကို တွေ့လို့ ပြင်လိုက်တာပဲ။

### Commands and Tasks
```bash
Task: write the error log entry
grep -c "permissions" error-log.md
git add error-log.md
git commit -m "week 42 error log: permissions fixed"
```
- `Task: write the error log entry` — Task card — ကိုယ့် computer မှာ linux-notes repo ထဲက error-log.md ကို ဖွင့်ပြီး မှားတဲ့မေးခွန်းတိုင်းအတွက် topic / ဘာကြောင့်မှား / မှန်တဲ့နည်း သုံးခု ရေးပါ။ Expected result: တစ်ကြောင်းစီ ရှင်းလင်းတဲ့ စာရင်း။ Common failure: 'မှားတယ်' လို့ပဲ ရေးပြီး အကြောင်းရင်း မရေးတာ — အကြောင်းရင်း မသိရင် ပြင်လို့မရဘူး။
  - `Task: write the error log` = အမှားမှတ်တမ်း ရေးပါ
  - `entry` = တစ်ကြောင်းချင်း မှတ်ချက်
- `grep -c "permissions" error-log.md` — Error log ထဲမှာ 'permissions' ဘယ်နှစ်ခါ ပါလဲ ရေတွက်တယ် (ကိုယ့် computer မှာ repo folder ထဲက ရိုက်ပါ)။ Expected output: နံပါတ်တစ်ခု။ များနေရင် အဲဒီ topic က အားနည်းချက်။ Common failure: file မရှိရင် error ပြမယ် — အရင် error-log.md ဆောက်ထားပါ။
  - `grep -c` = ကိုက်ညီတဲ့ စာကြောင်း အရေအတွက် ရေပါ
  - `"permissions"` = ရှာမယ့် topic စာသား
  - `error-log.md` = error log file
- `git add error-log.md` — Error log အပြောင်းအလဲကို stage လုပ်တယ်။ Expected output: ဘာမှ မပြဘူး (အောင်မြင်ရင် တိတ်နေတယ်)။ `git status` နဲ့ စစ်ပါ။ Common failure: repo folder ထဲမှာ မဟုတ်ရင် `not a git repository` error ပြမယ် — `cd` နဲ့ repo ထဲ အရင်ဝင်ပါ။
  - `git add` = အပြောင်းအလဲကို stage လုပ်ပါ
  - `error-log.md` = stage လုပ်မယ့် file
- `git commit -m "week 42 error log: permissions fixed"` — Error log ကို commit လုပ်တယ်။ Expected output: `[main abc1234] week 42 error log...` လိုမျိုး။ Common failure: commit message မထည့်ရင် editor ပွင့်လာမယ် — `-m` နဲ့ message တန်းထည့်ပါ။
  - `git commit` = snapshot သိမ်းပါ
  - `-m "..."` = commit message

### Quiz Review
- Error log မှာ မှတ်ရမယ့် သုံးခုက? — **Topic၊ ဘာကြောင့်မှားလဲ၊ မှန်တဲ့နည်း** (အကြောင်းရင်း (knowledge/careless/time) ကို သိမှ ကုသနည်း ရွေးနိုင်မယ်။)
- သိပေမယ့် မေးခွန်းဖတ်မှားလို့ မှားတာကို ဘယ်လိုပြင်မလဲ? — **Verify step ထည့်ပြီး ဖြည်းဖြည်းဖတ်** (Careless mistake ရဲ့ ကုသနည်းက verify နဲ့ ဖြည်းဖြည်းဖတ်တာပဲ။)

---

## Lesson 5 — Guided Lab: One Full Timed Lab

### Theory
ဒီ module က **lab အပြည့်အစုံ** ပဲ — timed lab တစ်ခုကို အစကအဆုံး ဖြေပြီး error log ရေးပြီး commit လုပ်ရမယ်။ Roadmap lab အတိုင်း — 'timed lab တစ်ခု အပြည့်အစုံ ဖြေ'။ အချိန် ၆၀ မိနစ် သတ်မှတ်ပါ (ကိုယ့် exam အချိန်နဲ့ နီးစပ်အောင် ညှိပါ)။ Task စာရင်းကို အောက်က step တွေမှာ ပေးထားတယ် — မစခင် အကုန်ဖတ်ပြီး၊ timer စပြီးရင် notes မကြည့်ဘဲ လုပ်ပါ။

**Prerequisite စစ်ဆေးချက်** — ကိုယ့် computer မှာ timer အသင့်၊ phone ကို Do Not Disturb၊ lab server ကို SSH ဝင်လို့ရ၊ linux-notes repo က ကိုယ့် computer မှာ ရှိ။ Lab server မှာ အရေးကြီးတာ ဘာမှ မရှိဘူးဆိုတာ အတည်ပြုပါ — ဒီ lab က user ဆောက်၊ file ဆောက်၊ service စစ်တာတွေ လုပ်မှာမို့ lab မှာပဲ လုပ်ရမယ်။ Production မှာ လုံးဝ မလုပ်ရ။

**Task တွေက အရင်အပတ်တွေက သင်ထားတာတွေပဲ** — user/group၊ permission၊ process၊ service၊ network port၊ disk၊ log ရှာတာ။ အသစ်မပါဘူး။ ရည်ရွယ်ချက်က 'သိလား' မဟုတ်ဘူး၊ 'အချိန်အတွင်း လုပ်နိုင်လား' ပဲ။ တစ်ပုဒ်မှာ ပိတ်နေရင် Module 2 strategy အတိုင်း flag လုပ်ပြီး ကျော်ပါ — lab မှာလည်း အဲဒီအလေ့အကျင့်ကို လေ့ကျင့်ရမယ်။

**ပြီးရင် review က lab ရဲ့ တစ်ဝက်ပဲ** — Timer ပြည့်ရင် ရပ်ပါ။ Task တစ်ခုချင်း verify လုပ်ပြီး အမှတ်ပေးပါ (ရတယ်/မရဘူး)။ မှားတာတွေကို error log ထဲ ထည့်ပါ။ ပြီးရင် အားနည်းဆုံး topic တစ်ခုကို ရွေးပြီး ၂၀ မိနစ် ပြန်လေ့ကျင့်ပါ။ ဒီ review မလုပ်ရင် lab က တစ်ဝက်ပဲ ပြီးတာ။

**Commit လုပ်ပါ** — Lab ရလဒ်၊ အချိန်၊ အမှတ်၊ error log ကို linux-notes repo ထဲ commit + push လုပ်ပါ။ နောက်အပတ်တွေမှာ ဒီမှတ်တမ်းကို ပြန်ကြည့်ပြီး တိုးတက်မှု တိုင်းလို့ရမယ်။

### Real Life Case
Real life case — Timed lab ကို ပထမဆုံးဖြေတဲ့အခါ အမှတ်နည်းတာ ပုံမှန်ပဲ။ အရေးကြီးတာက အမှတ်မဟုတ်ဘူး — ဘယ်မှာ အချိန်ကုန်လဲ၊ ဘယ် topic မှားလဲ ဆိုတဲ့ data ပဲ။ ဒုတိယအကြိမ်မှာ strategy သုံးတတ်လာပြီး အမှတ်တက်လာတာ ကိုယ်တိုင်မြင်ရမယ်။

### Commands and Tasks
```bash
ssh root@203.0.113.10
Task: create user examuser in group examgroup
Task: make /tmp/exam.txt with mode 640
ss -tlnp | head
journalctl -u ssh --no-pager | tail -5
```
- `ssh root@203.0.113.10` — Lab server ထဲ ဝင်ပြီး `hostname` နဲ့ lab ဟုတ်မဟုတ် အတည်ပြုပါ (IP က ဥပမာ)။ Expected output: lab server prompt။ Common failure: production ကို ဝင်မိတာ — hostname စစ်တဲ့ အဆင့်ကို မကျော်ပါနဲ့။
  - `ssh root@203.0.113.10` = lab server ထဲ ဝင် (IP ဥပမာ)
- `Task: create user examuser in group examgroup` — Task card — lab server မှာ group ဆောက်ပြီး user ကို အဲဒီ group ထဲ ထည့်ပါ။ ပြီးရင် `id examuser` နဲ့ verify လုပ်ပါ။ Expected result: groups စာရင်းထဲမှာ examgroup ပါတယ်။ Common failure: user အရင်ဆောက်ပြီး group ထဲ ထည့်ဖို့ မေ့တာ — verify က ဖမ်းပေးမယ်။
  - `Task: create user examuser` = user ဆောက်ပါ
  - `in group examgroup` = group ထဲ ထည့်ပါ
- `Task: make /tmp/exam.txt with mode 640` — Task card — file ဆောက်ပြီး permission 640 ပေးပါ။ `ls -l /tmp/exam.txt` နဲ့ verify — `-rw-r-----` ဖြစ်ရမယ်။ Expected result: owner ဖတ်+ရေး၊ group ဖတ်၊ others ဘာမှမရ။ Common failure: 640 နဲ့ 604 မှားတာ — နံပါတ်အစဉ်က owner/group/others ပဲ။
  - `Task: make /tmp/exam.txt` = file ဆောက်ပါ
  - `mode 640` = permission 640 ပေးပါ
- `ss -tlnp | head` — နားထောင်နေတဲ့ port တွေကို စာရင်းပြပါ။ Expected output: port 22 (SSH) အနည်းဆုံး ပါရမယ်။ Common failure: process နာမည် မပေါ်ရင် sudo နဲ့ ပြန်ရိုက်ပါ။
  - `ss -tlnp` = listening TCP port + process
  - `| head` = အပေါ်ပိုင်းပဲ ယူပါ
- `journalctl -u ssh --no-pager | tail -5` — SSH service ရဲ့ log နောက်ဆုံး ၅ ကြောင်း ကြည့်ပါ (service နာမည် ssh ဒါမှမဟုတ် sshd ဖြစ်နိုင်တယ်)။ Expected output: log စာကြောင်းတွေ။ Common failure: `-- No entries --` ဆိုရင် service နာမည် မှားနေတာ — `systemctl list-units | grep ssh` နဲ့ စစ်ပါ။
  - `journalctl -u ssh` = ssh service log
  - `--no-pager | tail -5` = pager မဖွင့်ဘဲ နောက်ဆုံး ၅ ကြောင်း

### Quiz Review
- Timed lab မှာ တစ်ပုဒ်ပိတ်နေရင် ဘာလုပ်မလဲ? — **Flag လုပ်ပြီး ကျော်၊ နောက်မှ ပြန်လာ** (Lab မှာလည်း exam strategy ကိုပဲ လေ့ကျင့်ရမယ် — skip and flag။)
- Lab ပြီးရင် မဖြစ်မနေ လုပ်ရမှာက? — **Review လုပ်ပြီး error log ရေး၊ commit လုပ်** (Review က lab ရဲ့ တစ်ဝက်ပဲ။ Error log မရှိရင် တိုးတက်မှု မတိုင်းနိုင်ဘူး။)

---

## Terminal and Task Practice
- Process အကုန်လုံးကို CPU% ပါပြီး ပြတဲ့ command → `ps aux` (hint: ps + a u x)
- နားထောင်နေတဲ့ TCP port နဲ့ process ပြတဲ့ command → `ss -tlnp` (hint: ss + t l n p)
- Disk ပြည့်မပြည့် စစ်တဲ့ command → `df -h` (hint: df + human-readable)
- grep ရဲ့ manual page ဖွင့်တဲ့ command → `man grep` (hint: man + command နာမည်)
- 'disk' keyword နဲ့ command ရှာတဲ့ command → `apropos disk` (hint: apropos + keyword)
- User ရဲ့ group တွေ verify လုပ်တဲ့ command (user: examuser) → `id examuser` (hint: id + user နာမည်)
- အရင်ရိုက်ခဲ့တဲ့ command မှတ်တမ်း ပြတဲ့ command → `history` (hint: history)

## Checklist
- [ ] Timed lab တစ်ခု အပြည့်အစုံ ဖြေပြီးပြီ (timer နဲ့၊ notes မကြည့်ဘဲ)
- [ ] မရတဲ့မေးခွန်းကို flag လုပ်ပြီး ကျော်သွားတတ်ပြီ
- [ ] တစ်ပုဒ်ချင်း အချိန် budget ခွဲတတ်ပြီ
- [ ] man page မှာ `/` နဲ့ keyword မြန်မြန် ရှာတတ်ပြီ
- [ ] Command မေ့ရင် apropos/--help နဲ့ ရှာတတ်ပြီ
- [ ] Command drill တွေ လုပ်ပြီး လက်မြန်လာပြီ
- [ ] Error log ရေးပြီး အားနည်းဆုံး topic ကို ပြန်လေ့ကျင့်ပြီးပြီ
- [ ] Lab ရလဒ်နဲ့ error log ကို linux-notes repo ထဲ commit + push ပြီးပြီ

## Exam Cases
> Case: exam မှာ command မေ့သွားတယ်။ အမှတ်ရအောင် ဘယ်လို ဆက်ဖြေမလဲ။

အရင် panic မဖြစ်ဘဲ စဉ်းစားပါ — ဒါက ဘယ် topic လဲ၊ အဲဒီ topic ရဲ့ အဓိက command က ဘာလဲ။ man page/apropos/--help သုံးခွင့်ရှိလား စဉ်းစားပါ။ မရရင် flag လုပ်ပြီး ကျော်သွားပြီး လွယ်တဲ့ပုဒ်တွေ အရင်ဖြေပုံ၊ partial credit အတွက် သိသလောက် လုပ်ထားပုံ စဉ်းစားပါ။ တစ်ပုဒ်မှာ ပိတ်နေတာက အမှတ်အများဆုံး ဆုံးရှုံးစေတာ မှတ်ပါ။

> Case: practice exam မှာ အမှတ်က ၆၀% မှာ ရပ်နေတယ်၊ ထပ်ဖြေလည်း မတက်ဘူး။ ဘာလုပ်မလဲ?

Error log မှာ အမှားတွေကို အမျိုးအစားခွဲပါ — knowledge gap လား၊ careless လား၊ time လား။ အမှားအများဆုံး topic ကို ရှာပြီး lab နဲ့ ပြန်လေ့ကျင့်ပုံ စဉ်းစားပါ။ Practice ချည်းပဲ ဖြေပြီး review မလုပ်ရင် ဘာဖြစ်မလဲ စဉ်းစားပါ။

> Case: exam မှာ ပထမမေးခွန်းက အခက်ဆုံးဖြစ်နေပြီး ၁၀ မိနစ် ကုန်သွားပြီ၊ လမ်းမပေါ်သေးဘူး။ ဘာလုပ်မလဲ?

Time budget ကို ပြန်တွက်ပါ — တစ်ပုဒ်ပျမ်းမျှ ဘယ်လောက်ရလဲ၊ အခု ဘယ်လောက် ကျော်သွားပြီလဲ။ Skip and flag လုပ်ပြီး လွယ်တဲ့ပုဒ်တွေ အရင်ဖြေရင် အမှတ် ဘယ်လိုကွာမလဲ စဉ်းစားပါ။ Panic က နောက်ပုဒ်တွေကို ဘယ်လို ကူးစက်တတ်လဲ စဉ်းစားပါ။

## Cheat Sheet
```bash
date   # လေ့ကျင့်ခန်း စချိန်/ပြီးချိန် မှတ်
man grep   # Manual page ဖွင့် (`/` နဲ့ ရှာ၊ `q` နဲ့ ထွက်)
apropos disk   # Keyword နဲ့ command ရှာ
command --help | head   # Option တွေ မြန်မြန်ကြည့်
ss -tlnp   # Listening TCP port + process
df -h   # Disk ပြည့်မပြည့် စစ်
ps aux   # Process အကုန် စာရင်းပြ
id examuser   # User/group verify လုပ်
ls -l /tmp/exam.txt   # Permission/owner verify လုပ်
history | tail -20   # အရင် command တွေ ပြန်ကြည့်
grep -c "permissions" error-log.md   # Error log မှာ topic အကြိမ်ရေ ရေ
Task: flag and skip   # Budget နှစ်ဆကျော်ရင် ကျော်သွား
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Learning How to Learn — From Shallow to Deep](#/deep/learning-how-to-learn)** — 'ငါ မသိသေးဘူး' လို့ သိလာတာက ဆုတ်ယုတ်တာ မဟုတ်ဘူး — competence stage တက်လာတာပါ။ Cognitive load ကို စီမံပြီး deliberate practice လုပ်ရင် နက်ရှိုင်းမှုက စုပုံလာတယ်။
