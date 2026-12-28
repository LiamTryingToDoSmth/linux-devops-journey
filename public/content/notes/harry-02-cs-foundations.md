# Module 2 — Computer Science Foundations the Harry Way
> Harry Yan Track · Module 2 of 18 · Sources: Harry Yan blog [article 15](https://harryyan.uk/article15.html), [article 8](https://harryyan.uk/article8.html), [article 34](https://harryyan.uk/article34.html), [article 35](https://harryyan.uk/article35.html), [article 30](https://harryyan.uk/article30.html), [article 39](https://harryyan.uk/article39.html) · Extension material marked where blog doesn't cover.

## Why This Module Exists
"Computer Science ဘွဲ့ မရဘဲ Software Engineering မှာ အောင်မြင်နိုင်လား" — Harry က ဒီမေးခွန်းကို မကြာခဏ ကြားရတယ်။ သူ့အဖြေက နှစ်ပိုင်းရှိတယ်။ ကျောင်းတက်ခွင့် ရှိရင် တက်ပါ၊ formal academic လမ်းကြောင်းက ကောင်းတယ်။ ဒါပေမယ့် လူတိုင်း အဲဒီအခွင့်အရေး မရဘူး။ အရေးကြီးဆုံး သတိပေးချက်က ဒီလိုပါ — **ဘွဲ့ မရလည်း ရတယ်၊ ဒါပေမယ့် Computer Science ကိုတော့ သိထားရမယ်။** အခြေခံ ဘာမှ မရှိဘဲ React တို့ Laravel တို့ထဲ တန်းဝင်ရင် အချိန်ကုန်၊ ပိုက်ဆံကုန်၊ လူပင်ပန်းပြီး ရေရှည်မှာ ရပ်တည်ရ ခက်မယ်။

William အတွက် ဒါက တိုက်ရိုက် သက်ဆိုင်တယ်။ မင်းက CS50x လုပ်ဖူးတယ်၊ DCS program ရှိတယ်၊ VPN service ကို production မှာ run နေတယ်။ ဆိုလိုတာက အခြေခံ လုံးဝ မရှိတာ မဟုတ်ဘူး — ဒါပေမယ့် ကွက်လပ်တွေ ရှိသေးတယ်။ ဒီ module က Harry ရဲ့ self-taught မြေပုံကို ပြပြီး အဲဒီကွက်လပ်တွေထဲက DevOps engineer တစ်ယောက်အတွက် အရေးအကြီးဆုံးတွေကို နက်နက်နဲနဲ သင်ပေးမယ်။

ဘာလို့ DevOps engineer က CS foundation လိုတာလဲ။ ဥပမာ သုံးခု စဉ်းစားကြည့်ပါ —

- Log file ထဲမှာ error ရှာတာ နှေးနေတယ်။ Binary search သိရင် sorted log ကို အဆ ၁၀၀၀ မြန်အောင် ရှာနိုင်တယ်။
- Monitoring dashboard မှာ average latency က `NaN` ပြနေတယ်။ IEEE 754 နားမလည်ရင် ဘာဖြစ်နေမှန်း မသိဘူး။
- Config object ကို function ထဲ ထည့်လိုက်တာ မူရင်း config ပါ ပြောင်းသွားတယ်။ Pass by value/reference နားမလည်ရင် bug ကို ရှာမတွေ့ဘူး။

ဒါတွေက interview မေးခွန်း သက်သက် မဟုတ်ဘူး — production မှာ တကယ် ကြုံရတဲ့ ပြဿနာတွေပဲ။

## How Harry Sees It
Harry ရဲ့ CS သင်ယူပုံ framework က အချက်လေးချက်ပါ။

**1. Foundation first, framework later.** Framework က ပြောင်းလဲနေမယ် — React, Laravel, Spring အကုန် တစ်နေ့ အစားထိုး ခံရမယ်။ ဒါပေမယ့် binary, data structure, algorithm, OS, networking ဆိုတဲ့ foundation က ဆယ်စုနှစ်ချီ တည်တံ့တယ်။ Foundation ခိုင်ရင် framework အသစ်ကို ရက်ပိုင်းနဲ့ သင်နိုင်တယ်။ Foundation မရှိရင် framework တိုင်းက အစက ပြန်သင်ရတယ်။

**2. The 80:20 rule.** Article 8 ရဲ့ အနှစ်ချုပ်ပဲ — လေ့လာစရာ အားလုံးထဲမှာ အဓိကအကျဆုံး 20% က ရလဒ်ရဲ့ 80% ကို ပေးတယ်။ ဒါပေမယ့် ဘယ် 20% လဲ ဆိုတာကို ရှာတတ်ရမယ်။ ပြီးရင် အဲဒီ 20% ထဲမှာလည်း 20% ကို ထပ်ရှာရမယ်။ ဥပမာ C ကို ရွေးပြီးရင် C skill 10/10 ရအောင် ထိုင်လုပ်နေရင် ရှေ့မရောက်တော့ဘူး — လိုသလောက်ပဲ ယူပြီး ဆက်သွားရမယ်။

**3. One from each pair, not everything.** Harry ရဲ့ စာရင်းက ရွေးချယ်မှုတွေ ဖြစ်တယ် — C နဲ့ Java ထဲက တစ်ခု၊ Python နဲ့ JavaScript ထဲက တစ်ခု၊ MySQL နဲ့ Postgres ထဲက တစ်ခု။ သုံးခုလုံး မလိုဘူး။ တစ်ခုကို ကောင်းကောင်း သိရင် ကျန်တာက လွယ်တယ်။

**4. Build real things.** Calculator, to-do app အသေးစား, CLI tool လေးတွေ ရေးကြည့်ပါ။ Compiler/interpreter အသေးစားလေး ရေးကြည့်ပါ။ Search engine အသေးစားလေး ရေးကြည့်ပါ။ ဖတ်ရုံနဲ့ မတတ်ဘူး — ဆောက်မှ တတ်တယ်။

## Theory in Depth
### Harry's Self-Taught CS Curriculum
Article 15 ရဲ့ မြေပုံကို အဆင့်ဆင့် ပြန်စီရရင် —

**အဆင့် 1 — Computer ဘယ်လို အလုပ်လုပ်လဲ။** What is CS, binary, data representation, logic gates။ အသေးစိတ် မလိုဘူး၊ အကြမ်းဖျင်း နားလည်ရင် ရပြီ။ Harry က Harvard CS50x ကို ညွှန်းတယ်။ William က CS50x လုပ်ဖူးပြီးသားဆိုတော့ ဒီအဆင့်က တစ်ဝက် ပြီးနေပြီ။
**အဆင့် 2 — Programming fundamentals။** Python ဒါမှမဟုတ် C ကို ရွေးပါ။ CS နဲ့ လုံးဝ မထိတွေ့ဖူးရင် Python နဲ့ စပါ — English နဲ့ ဆင်တယ်။ ဒါပေမယ့် C ကိုတော့ မဖြစ်မနေ လုပ်ရမယ်၊ ဒါမှ memory management ကို နားလည်မယ်။ Variable, control structure, function တွေ သင်ပြီး calculator, to-do app, CLI tool လေးတွေ ရေးကြည့်ပါ။
**အဆင့် 3 — Discrete mathematics။** သင်္ချာ မုန်းတာ သိပေမယ့် programmer လို တွေးနိုင်ဖို့ သင်္ချာနဲ့ train ရမယ် — logic, combinatorics, set theory, graph theory, proof technique။ စာအုပ်အနေနဲ့ *Discrete Mathematics and Its Applications* ကို ညွှန်းတယ်။ Graphics, ML, simulation ဘက် သွားမယ်ဆိုရင် linear algebra နဲ့ calculus ပါ လိုမယ်။
**အဆင့် 4 — Data structures and algorithms။** Array, linked list, tree, queue, stack, hash table, sorting, searching။ ဒီ module ရဲ့ အဓိက အပိုင်းက ဒါပဲ။
**အဆင့် 5 — OS and networking။** Operating system တွေ ဘယ်လို အလုပ်လုပ်လဲ၊ internetworking အခြေခံ။ DevOps အတွက် ဒါက အရေးအကြီးဆုံး အဆင့်ပဲ။
**အဆင့် 6 — တစ်လမ်းကြောင်း ရွေးပါ။** Web ဆိုရင် HTML/CSS/JavaScript/React + backend တစ်ခု (Node.js, Django, Spring ထဲက တစ်ခု) + database။ Mobile ဆိုရင် Android (Kotlin) ဒါမှမဟုတ် iOS (Swift) — Harry က cross-platform (Flutter, React Native) ကို beginner အတွက် မအားပေးဘူး၊ mobile OS နဲ့ အရင် ထိတွေ့သင့်တယ်လို့ မြင်တယ်။ DevOps/Cloud ဆိုရင် Docker, Kubernetes, AWS + GitHub Actions, Terraform, Helm။ AI/ML ဆိုရင် Python သေချာလုပ်ပြီး numpy, scikit-learn, PyTorch စသဖြင့်။ ဘယ်လမ်းကြောင်း ရွေးရွေး cybersecurity အခြေခံ (hashing, encryption, OWASP Top 10) တော့ သိထားရမယ်။
**အဆင့် 7 — နက်နက်နဲနဲ သွားချင်ရင်။** Theory of computation (automata, regular expression, Turing machine, P vs NP), compiler (lexical analysis, parsing, code generation — ANTLR သုံးပြီး interpreter အသေးစား ရေးကြည့်ပါ), parallel/distributed systems (multithreading, MapReduce, consistency model, CAP theorem)။ ဒီအဆင့်အထိ ရောက်ရင် formal ဘွဲ့ မရတာပဲ ရှိမယ်၊ အသိပညာက ပြည့်စုံနေပြီ။

### The 80:20 List for Programming
Article 8 ရဲ့ 20% စာရင်းက ဒီလိုပါ —

Internetworking/Internet အခြေခံ · OS အလုပ်လုပ်ပုံ · C/Java ထဲက တစ်ခု · Python/JavaScript ထဲက တစ်ခု · Array/LinkedList/Tree/Queue/Stack · Sorting/Searching algorithm တချို့ · Linux Administration အခြေခံ · HTML/CSS · React (frontend) ဒါမှမဟုတ် Spring/Node.js (backend) · MySQL/Postgres ထဲက တစ်ခု · မဖြစ်မနေ သိရမယ့် system design တွေ။

စာပုံမှန် လုပ်သွားရင် ဒါက တစ်နှစ်ခွဲလောက် ကြာမယ်လို့ Harry က ပြောတယ်။ ဒါတွေ သိပြီးရင် ကျန်တဲ့ gap တွေ လိုက်ဖြည့်ဖို့ မခက်တော့ဘူး။ William အတွက် မှတ်ချက်အနေနဲ့ — မင်းက ဒီစာရင်းထဲက Linux administration, networking အခြေခံ, HTML/CSS, Python/JavaScript တချို့ကို လက်တွေ့ လုပ်နေပြီးသား။ ကွက်လပ်က data structures/algorithms နဲ့ OS internals ဘက်မှာ ပိုများတယ်။ ဒီ track က အဲဒီကွက်လပ်ကို ဖြည့်ပေးမယ်။

အရေးကြီးတဲ့ သတိပေးချက် — 80:20 က "20% ပဲ သင်ပြီး ရပ်လိုက်" လို့ မဆိုလိုဘူး။ "အရင်ဆုံး အဲဒီ 20% ကို ဦးစားပေး၊ ပြီးမှ ကျန်တာကို လိုသလို ဖြည့်" လို့ ဆိုလိုတာ။ ပြီးတော့ အရာတစ်ခုချင်းစီထဲမှာလည်း 20% ကို ထပ်ရှာရမယ်။

### Binary Search: Halving the Problem
Article 34 က binary search ကို ရှင်းပြတယ်။ အခြေခံ အယူအဆက ရှင်းတယ် — dataset က sort လုပ်ထားပြီးသား ဖြစ်ရင် လိုချင်တဲ့ value ရဲ့ position ကို အထိရောက်ဆုံး ရှာဖို့ binary search ကို သုံးတယ်။

အလုပ်လုပ်ပုံက အဘိဓာန်ထဲမှာ စာလုံး ရှာသလိုပဲ။ "lion" ကို ရှာတယ်ဆိုပါစို့။ စာမျက်နှာ တစ်ရွက်ချင်း လှန်ပြီး l အထိ သွားတာက မထိရောက်ဘူး။ အဲဒီအစား စာအုပ်ရဲ့ တစ်ဝက်ကို လှန်လိုက်တယ် — ပေါ်လာတဲ့ စာလုံးက m ဆိုရင် l က m ရဲ့ ရှေ့မှာမို့ နောက်တစ်ဝက်လုံးကို ပစ်လိုက်နိုင်တယ်။ ကျန်တဲ့တစ်ဝက်ကို ထပ်ဝက်လို့ g ပေါ်လာရင် ရှေ့တစ်ဝက်ကို ပစ်တယ်။ ဒီလိုနဲ့ l ကို ရောက်သွားတယ်။

ကိန်းဂဏန်းနဲ့ ကြည့်ရအောင်။ စာမျက်နှာ 2,048 မျက်နှာ ရှိတဲ့ စာအုပ်ဆိုရင် —

အကြိမ်အလိုက် ကျန်တဲ့ စာမျက်နှာ — စစ 2,048 → 1 ကြိမ် 1,024 → 2 ကြိမ် 512 → 3 ကြိမ် 256 → … → 10 ကြိမ် 2 → 11 ကြိမ် 1။

အများဆုံး 11 ကြိမ်ပဲ ရှာရတယ်။ Linear search (တစ်ရွက်ချင်း လှန်) ဆိုရင် အဆိုးဆုံး 2,048 ကြိမ် ရှာရမယ်။ အဆ 186 ဆ ကွာတယ်။ Dataset ကြီးလေ ကွာခြားချက်က ကြီးလေပဲ — element သန်း ၁၀၀ ရှိရင် linear search က အဆိုးဆုံး သန်း ၁၀၀ ကြိမ်၊ binary search က 27 ကြိမ်ပဲ။

အဓိက အချက်က **loop တစ်ကြိမ် ပတ်တိုင်း ရှာရမယ့် input size က တစ်ဝက် လျော့သွားတာ**။ ဒါကြောင့် binary search ရဲ့ time complexity က O(log n) ဖြစ်တယ်။

အခြေအနေ နှစ်ခု မှတ်ထားပါ —

1. **Data က sorted ဖြစ်ရမယ်။** Sort မလုပ်ထားရင် binary search အလုပ်မလုပ်ဘူး။ Sort လုပ်ဖို့ O(n log n) ကုန်တယ်။ တစ်ခါပဲ ရှာမယ်ဆိုရင် sort လုပ်တာ မတန်ဘူး — linear search က ပိုမြန်တယ်။ အကြိမ်ကြိမ် ရှာမယ်ဆိုရင် sort တစ်ခါ လုပ်ထားတာ တန်တယ်။
2. **Random access ရရမယ်။** Array လို index နဲ့ တိုက်ရိုက် သွားလို့ရတဲ့ data structure မှာပဲ အလုပ်လုပ်တယ်။ Linked list မှာ အလယ်ကို သွားဖို့ တစ်ခုချင်း လျှောက်ရလို့ binary search ရဲ့ အကျိုး ပျောက်သွားတယ်။

DevOps လက်တွေ့ ဥပမာ — log file ထဲမှာ "ဘယ်အချိန်က စပြီး error တက်တာလဲ" ရှာတာ။ Log က အချိန်အလိုက် sorted ဖြစ်နေတယ်။ File ကို တစ်ဝက်က ဖွင့်ကြည့်၊ အဲဒီအချိန်မှာ error ရှိနေပြီလား စစ်၊ ရှိနေရင် ရှေ့တစ်ဝက်၊ မရှိရင် နောက်တစ်ဝက်။ ဒါကို `git bisect` ကလည်း သုံးတယ် — bug ဘယ် commit က စဝင်တာလဲ ရှာဖို့ commit history ကို တစ်ဝက်ချင်း ခွဲစစ်တာ။ Commit 1,024 ခု ရှိရင် 10 ကြိမ်ပဲ စစ်ရတယ်။

### K-Nearest Elements: Distance and Ranking
Article 35 က interview မှာ မကြာခဏ မေးတဲ့ ပြဿနာတစ်ခုကို ပြောတယ်။ E-commerce တစ်ခုမှာ user က budget သတ်မှတ်ပြီး ပစ္စည်းတွေ ပြခိုင်းတယ်။ Budget နဲ့ အနီးစပ်ဆုံး ပစ္စည်းတွေကို ပြရမယ်။

SQL နဲ့ဆိုရင် လွယ်တယ် — price နဲ့ budget ကွာခြားချက်ကို `ABS()` နဲ့ တွက်ပြီး အဲဒီတန်ဖိုးနဲ့ sort လုပ်လိုက်ရုံပဲ။ ဒါပေမယ့် price နဲ့ sort လုပ်ထားတဲ့ product တွေက sequential list တစ်ခုထဲ ရောက်နေပြီးသား ဖြစ်ပြီး memory ပေါ်မှာပဲ ရွေးထုတ်ရမယ်ဆိုရင် ဘယ်လို လုပ်မလဲ။ ဒါက **K nearest elements** ပြဿနာပဲ။

ဥပမာ — price list က `[1, 2, 4, 7, 8, 11]`၊ budget က 6 USD၊ အနီးစပ်ဆုံး 3 ခု ရွေးရမယ်။ Gap တူရင် စျေးသက်သာတာကို ဦးစားပေးမယ်။

Gap တွေ တွက်ကြည့်ရင် — 1→5, 2→4, 4→2, 7→1, 8→2, 11→5။ အသေးဆုံး gap သုံးခုက 7 (gap 1), 4 (gap 2), 8 (gap 2)။ Gap တူတဲ့ 4 နဲ့ 8 မှာ စျေးသက်သာတဲ့ 4 ကို အရင် ထားရင် အဖြေက `[7, 4, 8]` ဒါမှမဟုတ် sort လုပ်ပြီး `[4, 7, 8]`။

ထိရောက်တဲ့ ဖြေရှင်းနည်းက — list က sorted ဖြစ်နေလို့ binary search နဲ့ budget ဝင်မယ့် နေရာကို အရင် ရှာတယ် (6 က 4 နဲ့ 7 ကြားမှာ)။ ပြီးရင် ဘယ်ဘက်နဲ့ ညာဘက်ကို pointer နှစ်ခုနဲ့ ချဲ့သွားပြီး ပိုနီးတဲ့ ဘက်ကို တစ်ခု ယူ၊ pointer ရွှေ့၊ K ခု ရတဲ့အထိ လုပ်တယ်။ ဒီနည်းက O(log n + k) ပဲ ကုန်တယ်။ List တစ်ခုလုံးကို gap တွက်ပြီး sort လုပ်ရင် O(n log n) ကုန်မယ်။

ဒီ concept က နေရာတိုင်းမှာ ရှိတယ် — Google Search မှာ query အလိုက် document တွေကို relevancy ranking စီတာ၊ Google Maps မှာ "Places Near Me" ရှာတာ၊ Netflix recommendation မှာ user history/popularity/content အပေါ် မူတည်ပြီး ညွှန်းတာ။ Data structure နဲ့ distance တွက်ပုံ ကွာပေမယ့် high-level concept က တူတူပဲ — **"အနီးဆုံး" ဆိုတဲ့ အဓိပ္ပာယ်ကို သတ်မှတ်ပြီး အဲဒီအတိုင်း စီတာ**။

DevOps ဥပမာ — server ရွေးတာ။ User က Yangon မှာ ရှိရင် latency အနည်းဆုံး region ကို ရွေးရမယ်။ Singapore, Tokyo, Mumbai သုံးခုထဲက RTT တိုင်းပြီး အနီးဆုံး တစ်ခုကို ရွေးတာ K-nearest (K=1) ပဲ။ နောက်ထပ် ဥပမာ — alert threshold နဲ့ အနီးဆုံး metric တွေကို dashboard မှာ ပြတာ။

### NaN and IEEE 754: Why NaN Is Not Equal to NaN
Article 30 က မေးခွန်းတစ်ခု ဖြေတယ် — `NaN == NaN` က ဘာလို့ `false` ထွက်တာလဲ။ လူအများစုက JavaScript ရဲ့ ပေါက်ကရလို့ ထင်ကြပေမယ့် တကယ်က မဟုတ်ဘူး။ ဒါက standard တစ်ခုကို လိုက်နာထားတာ။

အခြေခံကနေ စရအောင်။ Computer က binary (0 နဲ့ 1) အပေါ် အခြေခံထားတယ်။ Integer ကို သိမ်းရတာ လွယ်တယ် — 1 ကို 32-bit နဲ့ `0000...0001` လို့ သိမ်းတယ်၊ 2 ကို `0000...0010`၊ အကြီးဆုံးက 4,294,967,295 (2³²−1)။ ဒါပေမယ့် decimal ကိန်းတွေ — 0.5, 0.25, 0.1 — ကို ဒီလို သိမ်းလို့ မရဘူး။ Transistor မှာ low voltage (0) နဲ့ high voltage (1) ပဲ ရှိတယ်၊ ကြား state မရှိဘူး။

ဖြေရှင်းနည်းက scientific notation ကို binary နဲ့ သုံးတာ။ 12,300 ကို 1.23 × 10⁴ လို့ ရေးသလိုပဲ decimal ကိန်းကို **sign × mantissa × 2^exponent** ပုံစံနဲ့ သိမ်းတယ်။ ဒါက **IEEE 754** standard ပဲ။ 32-bit float (single precision) မှာ — sign 1 bit, exponent 8 bits, mantissa 23 bits။ 64-bit double မှာ — sign 1, exponent 11, mantissa 52။

ပြဿနာက ဒီမှာစတယ် — decimal ကိန်းတိုင်းကို binary နဲ့ အတိအကျ ကိုယ်စားပြုလို့ မရဘူး။ 0.1 ကို binary နဲ့ ရေးရင် အဆုံးမရှိ ထပ်နေတယ် (0.0001100110011...)။ ဒါကြောင့် computer က အနီးစပ်ဆုံးတန်ဖိုးကိုပဲ သိမ်းနိုင်တယ်။ ရလဒ်အနေနဲ့ —
```text
0.1 + 0.2 = 0.30000000000000004
```
ဒါက bug မဟုတ်ဘူး၊ IEEE 754 ရဲ့ သဘာဝပဲ။ Language တိုင်းမှာ ဖြစ်တယ် — Python, JavaScript, Go, Java အကုန်တူတူပဲ။

**NaN (Not a Number)** ဆိုတာ value တစ်ခု မဟုတ်ဘူး၊ flag တစ်ခုပဲ။ 0/0, sqrt(-1), infinity − infinity လို အဓိပ္ပာယ် မရှိတဲ့ operation တွေက NaN ထုတ်တယ်။ IEEE 754 က NaN နဲ့ နှိုင်းယှဉ်မှု အားလုံး `false` ဖြစ်ရမယ်လို့ သတ်မှတ်ထားတယ် — NaN ကိုယ်တိုင်နဲ့ နှိုင်းရင်တောင် `false` ပဲ။ ဘာလို့လဲဆိုတော့ NaN က "မသိတဲ့ တန်ဖိုး" ဖြစ်လို့ မသိတဲ့ အရာနှစ်ခု တူတယ်လို့ ပြောလို့ မရဘူး။

လက်တွေ့ အကျိုးဆက်တွေ —

- NaN ရှိမရှိ စစ်ချင်ရင် `x == NaN` လို့ မရေးရဘူး၊ အမြဲ `false` ထွက်မယ်။ `isNaN(x)` ဒါမှမဟုတ် `Number.isNaN(x)` သုံးရမယ်။
- NaN ပါတဲ့ calculation အားလုံး NaN ဖြစ်သွားတယ်။ Average တွက်တဲ့အခါ data point တစ်ခု NaN ဖြစ်နေရင် ရလဒ်တစ်ခုလုံး NaN ဖြစ်မယ်။
- ပိုက်ဆံ တွက်ချက်မှုမှာ float မသုံးရဘူး။ 0.1 + 0.2 ပြဿနာက ပိုက်ဆံမှာ အမှားအယွင်း ဖြစ်စေတယ်။ Integer (ပြားအနေနဲ့) ဒါမှမဟုတ် decimal type သုံးရမယ်။

DevOps ဥပမာ — Prometheus မှာ metric မရှိရင် `NaN` ပြတယ်။ Dashboard မှာ NaN တွေ့ရင် "data မရှိဘူး" လို့ အဓိပ္ပာယ် ဖတ်ရမယ်၊ "တန်ဖိုး သုည" လို့ မဖတ်ရဘူး။ ဒီနှစ်ခုက လုံးဝ ကွာတယ် — သုညက တိုင်းထားတဲ့ တန်ဖိုး၊ NaN က မတိုင်းနိုင်တာ။ Alert rule ရေးတဲ့အခါ ဒါကို ခွဲမထားရင် alert မမြည်သင့်ဘဲ မြည်တာ၊ မြည်သင့်ဘဲ မမြည်တာ ဖြစ်မယ်။

### Pass by Value, Pass by Reference
Article 39 က beginner တွေ ခေါင်းရှုပ်တဲ့ အချက်ကို ရှင်းပြတယ်။ Java က pass by value လား၊ pass by reference လား။ အဖြေက **pass by value** ပဲ။ ဒါပေမယ့် object ကို function ထဲ ထည့်ခေါ်ပြီး mutate လုပ်လိုက်ရင် caller ဘက်မှာပါ ပြောင်းသွားတာ မြင်ရတယ်။ ဘာလို့လဲ။

ဥပမာ ကြည့်ရအောင် —
```java
Book harryPotter = new Book("Harry Potter");
renameBook(harryPotter, "Star Wars");
// harryPotter.getName() က အခု "Star Wars" ဖြစ်နေပြီ
```
ဒါက reference ကို pass လုပ်လို့ မဟုတ်ဘူး။ Java မှာ object variable ဆိုတာ **pointer** တစ်ခုပဲ — heap memory ပေါ်က object ကို ညွှန်းနေတဲ့ လိပ်စာ။ `harryPotter` ဆိုတဲ့ variable ထဲမှာ Book ကိုယ်တိုင် မရှိဘူး၊ Book ရှိတဲ့ နေရာရဲ့ လိပ်စာပဲ ရှိတယ်။ Function ကို ခေါ်တဲ့အခါ အဲဒီလိပ်စာရဲ့ **copy** ကို pass လုပ်တယ် (pass by value)။ ဒါပေမယ့် copy ကလည်း တူညီတဲ့ object ကိုပဲ ညွှန်းနေတော့ function က object ကို mutate လုပ်ရင် မူရင်းပါ ပြောင်းသွားတယ်။

ခွဲခြားချက် အရေးကြီးတာက — function ထဲမှာ parameter ကို object အသစ် ညွှန်းခိုင်းလိုက်ရင် (`book = new Book("Other")`) caller ဘက်က မပြောင်းဘူး။ ဘာလို့လဲဆိုတော့ copy ကိုပဲ ပြောင်းလိုက်တာ၊ မူရင်း variable က မထိဘူး။

ဒါက language တိုင်းမှာ ပုံစံ အမျိုးမျိုးနဲ့ ရှိတယ် —

- **Java, JavaScript, Python** — object/reference type တွေက pointer copy ကို pass လုပ်တယ်။ Mutate လုပ်ရင် မူရင်း ပြောင်းတယ်၊ reassign လုပ်ရင် မပြောင်းဘူး။
- **Go, Swift, Rust** — struct က value type ဖြစ်တယ်။ Copy အစစ်ကို pass လုပ်တယ်။ မူရင်း ပြောင်းချင်ရင် pointer ကို တမင် pass လုပ်ရမယ် (`*Config`)။
- **C** — အကုန် value ပဲ၊ pointer ကိုပါ value အနေနဲ့ pass လုပ်တယ်။ ဒါကြောင့် C သိရင် ဒီ concept က ရှင်းသွားတယ် — Harry က C ကို မဖြစ်မနေ လုပ်ခိုင်းတာ ဒါကြောင့်လည်း ပါတယ်။

နောက်ဆက်တွဲ အချက်တစ်ခုက garbage collection။ Java မှာ primitive ကလွဲရင် အကုန် object ဖြစ်ပြီး heap ပေါ်မှာ နေတယ်။ ဒါကြောင့် JVM ရဲ့ GC က struct support တဲ့ Go/Swift ထက် ပိုအလုပ်လုပ်ရတယ်။ GC ဆိုတာ မသုံးတော့တဲ့ object တွေကို အလိုအလျောက် free လုပ်ပေးတဲ့ program ပဲ — C/C++ လို လူကိုယ်တိုင် deallocate လုပ်စရာ မလိုဘူး။ ဒါပေမယ့် GC က CPU သုံးတယ်၊ တစ်ခါတလေ pause ဖြစ်စေတယ်။ Production မှာ Java service က တစ်ခါတလေ နှေးသွားရင် GC pause က အကြောင်းရင်း တစ်ခု ဖြစ်နိုင်တယ်။

William အတွက် လက်တွေ့ — Kotlin/Android မှာလည်း ဒီသဘောတရား တူတူပဲ။ Config object ကို function ထဲ ထည့်ပြီး ပြင်လိုက်တာ မူရင်းပါ ပြောင်းသွားလို့ bug ဖြစ်တာ ကြုံဖူးရင် အကြောင်းရင်းက ဒါပဲ။ ဖြေရှင်းနည်းက copy ဆောက်တာ (`config.copy()`) ဒါမှမဟုတ် immutable data class သုံးတာ။

### Big-O in Practice (Extension — beyond Harry's blog)
Harry က binary search နဲ့ K-nearest မှာ complexity ကို ထိတွေ့သွားပေမယ့် Big-O ကို စနစ်တကျ မရှင်းထားဘူး။ ဒီ section က gap-fill ပါ။

Big-O ဆိုတာ input size (n) ကြီးလာတဲ့အခါ အချိန်/နေရာ ဘယ်လို ကြီးလာလဲ ဆိုတာကို ဖော်ပြတာ။ Constant ကို လျစ်လျူရှုတယ် — O(2n) နဲ့ O(n) က တူတူပဲ သတ်မှတ်တယ်။ အဓိက အဆင့်တွေက —

| Complexity | n=100 | n=10,000 | n=1,000,000 | ဥပမာ |
|---|---|---|---|---|
| O(1) | 1 | 1 | 1 | Hash table lookup |
| O(log n) | 7 | 13 | 20 | Binary search |
| O(n) | 100 | 10,000 | 1,000,000 | Linear search |
| O(n log n) | 664 | 132,877 | 19,931,569 | Sorting |
| O(n²) | 10,000 | 100,000,000 | 10¹² | Nested loop |
| O(2ⁿ) | အလွန် ကြီး | — | — | Subset enumeration |

လက်တွေ့ သင်ခန်းစာ သုံးခု —

1. **n သေးရင် Big-O က အရေးမကြီးဘူး။** Element 100 ပဲ ရှိရင် O(n²) တောင် 10,000 operation ပဲ၊ မျက်စိတစ်မှိတ်ပဲ။ ရိုးရှင်းတဲ့ code က ပိုကောင်းတယ်။
2. **n ကြီးရင် Big-O က အရာရာပဲ။** User 100 ကနေ 100,000 ဖြစ်သွားတဲ့အခါ O(n²) code က 100 ဆ မဟုတ်ဘူး၊ 1,000,000 ဆ နှေးသွားမယ်။
3. **Constant factor က တကယ့် အချိန်မှာ အရေးကြီးတယ်။** O(n) ဖြစ်ပေမယ့် disk က ဖတ်ရတဲ့ operation က memory က ဖတ်တာထက် အဆ ၁၀၀၀ နှေးနိုင်တယ်။ Big-O က ပုံစံကို ပြတာ၊ အတိအကျ အချိန်ကို မပြဘူး။

DevOps ဥပမာ — log file ထဲမှာ IP တစ်ခုချင်းစီ ဘယ်နှစ်ကြိမ် ပေါ်လဲ ရေတွက်တာ။ Nested loop နဲ့ လုပ်ရင် O(n²) — log line သန်း ၁ ရှိရင် 10¹² operation၊ ဘယ်တော့မှ မပြီးဘူး။ Hash table (dictionary) သုံးရင် O(n) — တစ်ကြိမ် လျှောက်ရုံနဲ့ ပြီးတယ်။ ဒါက နောက် section နဲ့ ဆက်စပ်တယ်။

### Data Structures a DevOps Engineer Actually Meets (Extension — beyond Harry's blog)
Harry ရဲ့ 80:20 စာရင်းထဲက data structure တွေကို DevOps လက်တွေ့နဲ့ ချိတ်ပြရရင် —

- **Array / List** — log line တွေ၊ config entry တွေ၊ user list။ Index နဲ့ မြန်မြန် ယူနိုင်တယ် O(1)၊ ဒါပေမယ့် အလယ်မှာ ထည့်တာ/ဖျက်တာ O(n) ကုန်တယ်။
- **Hash table / Dictionary / Map** — အရေးအကြီးဆုံး တစ်ခုပဲ။ Key နဲ့ value တွဲထားတာ။ Lookup O(1) ပျမ်းမျှ။ Environment variable တွေ၊ config key-value တွေ၊ DNS cache, session store အားလုံးက hash table ပဲ။ Python `dict`, JavaScript `object/Map`, Go `map`, Bash associative array အားလုံး ဒါပဲ။
- **Queue** — FIFO (first in, first out)။ Job queue, message queue (RabbitMQ, SQS), request queue။ Worker တွေက queue ကနေ အလုပ်ယူပြီး လုပ်တယ်။
- **Stack** — LIFO (last in, first out)။ Function call stack (error stack trace က ဒါပဲ), undo history, bracket matching။
- **Tree** — Filesystem ကိုယ်တိုင်က tree ပဲ။ Directory အောက်မှာ directory၊ အဲဒီအောက်မှာ file။ DNS လည်း tree ပဲ။ JSON/YAML config လည်း tree ပဲ။
- **Linked list** — DevOps မှာ တိုက်ရိုက် သုံးတာ နည်းတယ်၊ ဒါပေမယ့် concept က အရေးကြီးတယ် — pointer နဲ့ ချိတ်ထားတဲ့ node တွေ။ LRU cache ရဲ့ အတွင်းပိုင်းမှာ သုံးတယ်။
- **Set** — ထပ်နေတာ မရှိတဲ့ စုစည်းမှု။ Unique IP တွေ ရေတွက်တာ၊ permission စစ်တာ။

မှတ်ထားရမယ့် trade-off — hash table က မြန်ပေမယ့် order မရှိဘူး၊ memory ပိုသုံးတယ်။ Array က order ရှိပြီး memory နည်းပေမယ့် ရှာတာ နှေးတယ် (sorted မဟုတ်ရင်)။ **Data structure ရွေးတာက trade-off ရွေးတာပဲ။** "အကောင်းဆုံး" ဆိုတာ မရှိဘူး၊ "ဒီအလုပ်အတွက် သင့်တော်ဆုံး" ပဲ ရှိတယ်။

## Real-Life Cases
**Case 1 — Log ရှာတာ နှေးနေတယ်။** VPN server ရဲ့ log file က 2 GB ရှိတယ်။ Error တစ်ခု ရှာဖို့ `grep` က တစ်မိနစ် ကြာတယ်။ ဘာလို့လဲ — grep က linear search O(n) လုပ်နေတာ၊ file တစ်ခုလုံးကို ဖတ်ရတယ်။ Log က အချိန်အလိုက် sorted ဖြစ်နေလို့ binary search သဘောတရားနဲ့ အချိန်အပိုင်းအခြားကို အရင် ကျဉ်းပြီး အဲဒီအပိုင်းထဲမှာပဲ grep လုပ်ရင် စက္ကန့်ပိုင်းနဲ့ ပြီးတယ်။ ဒါမှမဟုတ် log တွေကို Loki/Elasticsearch လို index လုပ်ထားတဲ့ system ထဲ ထည့်ထားရင် ရှာတာက O(log n) နီးပါး ဖြစ်သွားတယ်။

**Case 2 — Dashboard မှာ NaN။** Monitoring dashboard မှာ average latency က NaN ပြနေတယ်။ Data point တစ်ခု ပျောက်နေတာ (server restart ဖြစ်တဲ့အချိန်) ကြောင့် average တွက်ချက်မှုထဲ NaN ဝင်သွားတာ။ ဖြေရှင်းနည်းက NaN ကို ကျော်ပြီး တွက်တာ ဒါမှမဟုတ် "data မရှိဘူး" လို့ ရှင်းရှင်းလင်းလင်း ပြတာ။ NaN ကို သုညလို သဘောထားရင် average က လိမ်ညာသွားမယ်။

**Case 3 — Config mutate bug။** School admin system မှာ student record object ကို validation function ထဲ ထည့်လိုက်တာ မူရင်း record ပါ ပြောင်းသွားပြီး database ထဲ မှားတဲ့ data ဝင်သွားတယ်။ အကြောင်းရင်းက pass-by-value-of-pointer သဘောတရားကို မသိတာ။ ဖြေရှင်းနည်းက copy ဆောက်ပြီး pass လုပ်တာ ဒါမှမဟုတ် immutable object သုံးတာ။

**Case 4 — Harry ရဲ့ 80:20 ကို William မှာ အသုံးချတာ။** မင်းမှာ တစ်ပတ် 7 နာရီ ရှိတယ်။ အရာရာ သင်ဖို့ မဖြစ်နိုင်ဘူး။ Harry ရဲ့ စာရင်းနဲ့ တိုက်ကြည့်ရင် မင်းအားနည်းတဲ့ နေရာက data structures/algorithms နဲ့ OS internals။ ဒီ track က အဲဒီ 20% ကို ဦးစားပေးထားတယ်။ ကျန်တာကို လိုအပ်မှ ဖြည့်ပါ။

## What Would Harry Ask Here?
1. ဒီ framework ကို သင်နေတာ foundation ရှိပြီးလို့လား၊ foundation ကို ရှောင်ချင်လို့လား။
2. ဒီ data က sorted ဖြစ်လား။ ဖြစ်ရင် binary search သုံးလို့ရတယ်၊ မဖြစ်ရင် sort လုပ်တာ တန်လား — တစ်ခါပဲ ရှာမှာလား၊ အကြိမ်ကြိမ် ရှာမှာလား။
3. ဒီ code ရဲ့ Big-O က ဘာလဲ။ n က 10 ဆ ကြီးသွားရင် ဘာဖြစ်မလဲ။
4. ဒီနေရာမှာ float သုံးတာ မှန်လား။ ပိုက်ဆံလား၊ တိုင်းတာမှုလား။ NaN ဝင်လာရင် ဘာဖြစ်မလဲ။
5. ဒီ function က input object ကို mutate လုပ်လား။ Caller က အဲဒါကို သိလား။ Copy လုပ်သင့်လား။
6. ဒီ 20% က တကယ် အရေးကြီးတဲ့ 20% လား။ ဒါမှမဟုတ် သင်ရလွယ်လို့ ရွေးထားတာလား။
7. ဒါကို ဖတ်ရုံပဲ ဖတ်နေတာလား၊ ဆောက်ကြည့်ပြီးပြီလား။ Calculator တစ်ခု၊ CLI tool တစ်ခု ကိုယ်တိုင် ရေးဖူးလား။
8. Language တစ်ခုကို 10/10 ရအောင် လုပ်နေတာလား၊ လိုသလောက် ယူပြီး ရှေ့ဆက်သင့်ပြီလား။

## Lab — Do It on Your Lab VPS
Lab VPS ပေါ်မှာပဲ လုပ်ပါ။ Production က read-only ပဲ။ Python 3 ရှိမရှိ အရင် စစ်ရမယ်။

**အဆင့် 1 — Lab VPS ထဲ ဝင်ပါ။** (`203.0.113.10` က ဥပမာ IP ပါ၊ ကိုယ့် lab IP ကို သုံးပါ။)
```bash
ssh user@203.0.113.10
```
Expected output — prompt ပေါ်လာမယ်၊ ဥပမာ `user@lab:~$`။

**အဆင့် 2 — Python ရှိမရှိ စစ်ပါ။**
```bash
python3 --version
```
Expected output — `Python 3.12.x` လိုမျိုး ပေါ်မယ်။ မရှိရင် `sudo apt update && sudo apt install -y python3` run ပါ။

**အဆင့် 3 — Binary search ကို ကိုယ်တိုင် ရေးကြည့်ပါ။**
```bash
mkdir -p ~/cs-lab && nano ~/cs-lab/binary_search.py
```
Expected output — editor ပွင့်လာမယ်။ အောက်က code ကို ရိုက်ထည့်ပါ။
```python
def binary_search(data, target):
    lo, hi = 0, len(data) - 1
    steps = 0
    while lo <= hi:
        steps += 1
        mid = (lo + hi) // 2
        if data[mid] == target:
            return mid, steps
        elif data[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1, steps

data = list(range(0, 2_000_000, 2))  # 1,000,000 sorted numbers
idx, steps = binary_search(data, 1_234_568)
print(f"found at index {idx} in {steps} steps")
```
`Ctrl+O`, Enter, `Ctrl+X` နဲ့ save ပြီး ထွက်ပါ။

**အဆင့် 4 — Run ကြည့်ပါ။**
```bash
python3 ~/cs-lab/binary_search.py
```
Expected output — `found at index 617284 in 20 steps` လိုမျိုး ပေါ်မယ်။ Element သန်း ၁ ရှိတာကို အဆင့် 20 နဲ့ ရှာတွေ့တာ သတိထားပါ။ Linear search ဆိုရင် ပျမ်းမျှ 500,000 အဆင့် ကြာမယ်။

**အဆင့် 5 — NaN ကို ကိုယ်တိုင် စမ်းကြည့်ပါ။**
```bash
python3 -c "print(0.1 + 0.2); x = float('nan'); print(x == x); import math; print(math.isnan(x))"
```
Expected output — သုံးကြောင်း ပေါ်မယ် — `0.30000000000000004`, `False`, `True`။ NaN က သူ့ကိုယ်သူနဲ့တောင် မတူဘူးဆိုတာ ကိုယ်တိုင် မြင်ရပြီ။

**အဆင့် 6 — Pass-by-value-of-pointer ကို စမ်းကြည့်ပါ။**
```bash
python3 -c "
config = {'port': 443, 'debug': False}
def tweak(c):
    c['debug'] = True
tweak(config)
print(config)
"
```
Expected output — `{'port': 443, 'debug': True}` ပေါ်မယ်။ Function ထဲမှာ ပြင်လိုက်တာ မူရင်းပါ ပြောင်းသွားတာ မြင်ရပြီ။ အခု copy နဲ့ စမ်းကြည့်ပါ — `tweak(config.copy())` လို့ ပြောင်းရင် မူရင်း မပြောင်းတော့ဘူး။

**အဆင့် 7 — Hash table ရဲ့ အစွမ်းကို တိုင်းကြည့်ပါ။** Log ထဲက IP တွေ ရေတွက်တဲ့ ပုံစံကို အတုလုပ်ကြည့်မယ်။
```bash
python3 -c "
import time, random
ips = [f'203.0.113.{random.randint(1,50)}' for _ in range(200000)]
start = time.time()
counts = {}
for ip in ips:
    counts[ip] = counts.get(ip, 0) + 1
print(f'hash table: {time.time()-start:.3f}s, unique IPs: {len(counts)}')
"
```
Expected output — `hash table: 0.0xx s, unique IPs: 50` လိုမျိုး ပေါ်မယ်။ Line 200,000 ကို စက္ကန့်ရဲ့ အပိုင်းလေးနဲ့ ပြီးသွားတာ hash table O(n) ကြောင့်ပဲ။

**အဆင့် 8 — Production ကို read-only ကြည့်ပါ။** Log file အရွယ်အစားကို ကြည့်ရုံပဲ ကြည့်ပါ၊ ဘာမှ မပြောင်းပါနဲ့။
```bash
ssh user@203.0.113.10 'ls -lh /var/log/ | head -20'
```
Expected output — log file တွေရဲ့ အရွယ်အစား စာရင်း ပေါ်လာမယ်။ (ဥပမာ IP ပါ — ကိုယ့် production hostname ကို သုံးပြီး read-only command ပဲ run ပါ။) File ကြီးနေရင် linear search က ဘာလို့ နှေးလဲ ဆိုတာ လက်တွေ့ မြင်ရမယ်။

## Exam — Think Like Harry
**Q1.** Sorted list တစ်ခုမှာ element 16,777,216 (2²⁴) ခု ရှိတယ်။ Binary search နဲ့ အများဆုံး အဆင့် ဘယ်နှစ်ဆင့် ကြာမလဲ။ Linear search နဲ့ နှိုင်းပြပါ။
<details><summary>Answer guidance</summary>
Binary search က အများဆုံး 25 အဆင့် (log₂(2²⁴) = 24, နောက်ဆုံး စစ်ချက် တစ်ခု ပေါင်း)။ Linear search က အဆိုးဆုံး 16,777,216 အဆင့်၊ ပျမ်းမျှ 8.4 သန်း အဆင့်။ ကွာခြားချက်က အဆ သိန်းချီ ရှိတယ်။ ဒါပေမယ့် data က sorted ဖြစ်ရမယ်၊ random access ရရမယ် ဆိုတဲ့ အခြေအနေ နှစ်ခုကို ဖြေထဲမှာ ထည့်ပြောရမယ်။
</details>
**Q2.** Monitoring code တစ်ခုမှာ `if (latency == NaN) { alert(); }` လို့ ရေးထားတယ်။ Alert က ဘယ်တော့မှ မမြည်ဘူး။ ဘာလို့လဲ၊ ဘယ်လို ပြင်မလဲ။
<details><summary>Answer guidance</summary>
IEEE 754 အရ NaN နဲ့ နှိုင်းယှဉ်မှု အားလုံး false ဖြစ်တယ်၊ NaN ကိုယ်တိုင်နဲ့ နှိုင်းရင်တောင်။ ဒါကြောင့် condition က ဘယ်တော့မှ true မဖြစ်ဘူး။ `isNaN(latency)` ဒါမှမဟုတ် language အလိုက် `math.isnan()` / `Number.isNaN()` သုံးရမယ်။ နောက်ထပ် စဉ်းစားစရာက — NaN ဖြစ်နေတာက data မရှိတာကို ဆိုလိုတယ်၊ alert မြည်သင့်လား၊ "no data" အနေနဲ့ သီးသန့် ပြသင့်လား ဆိုတာ ဆုံးဖြတ်ရမယ်။
</details>
**Q3.** Budget က 10 USD၊ price list က sorted `[3, 5, 9, 12, 15, 20]`။ အနီးစပ်ဆုံး 3 ခု ရွေးပါ။ Gap တူရင် စျေးသက်သာတာ ဦးစားပေးပါ။ ဖြေရှင်းနည်းရဲ့ complexity ကိုပါ ပြောပါ။
<details><summary>Answer guidance</summary>
Gap တွေ — 3→7, 5→5, 9→1, 12→2, 15→5, 20→10။ အနီးဆုံး သုံးခုက 9 (gap 1), 12 (gap 2), 5 (gap 5, 15 နဲ့ gap တူပေမယ့် စျေးသက်သာတယ်)။ ထိရောက်တဲ့ နည်းက binary search နဲ့ 10 ဝင်မယ့် နေရာ (9 နဲ့ 12 ကြား) ရှာပြီး pointer နှစ်ခု ချဲ့သွားတာ — O(log n + k)။ List တစ်ခုလုံး sort ပြန်လုပ်ရင် O(n log n) ကုန်ပြီး sorted ဖြစ်နေတဲ့ အချက်ကို အသုံးမချရာ ရောက်တယ်။
</details>
**Q4.** Kotlin code တစ်ခုမှာ config object ကို function ထဲ ထည့်ပြီး ပြင်လိုက်တာ မူရင်းပါ ပြောင်းသွားတယ်။ "Kotlin က pass by reference လား" လို့ မေးရင် ဘယ်လို ဖြေမလဲ။
<details><summary>Answer guidance</summary>
မဟုတ်ဘူး။ Kotlin/Java မှာ object variable က pointer ဖြစ်ပြီး အဲဒီ pointer ရဲ့ copy ကို pass လုပ်တယ် (pass by value)။ Copy ကလည်း တူညီတဲ့ object ကို ညွှန်းနေလို့ mutate လုပ်ရင် မူရင်း ပြောင်းတယ်။ ဒါပေမယ့် function ထဲမှာ parameter ကို object အသစ် reassign လုပ်ရင် caller က မပြောင်းဘူး။ ဖြေရှင်းနည်းက `config.copy()` သုံးတာ ဒါမှမဟုတ် immutable data class သုံးတာ။
</details>
**Q5.** မင်းမှာ လေ့လာဖို့ တစ်ပတ် 7 နာရီပဲ ရှိတယ်။ သူငယ်ချင်းက React, Kubernetes, Rust, ML အားလုံး တစ်ပြိုင်တည်း သင်ဖို့ အကြံပေးတယ်။ Harry ရဲ့ framework နဲ့ ဘယ်လို ဆုံးဖြတ်မလဲ။
<details><summary>Answer guidance</summary>
80:20 ကို အသုံးချပါ။ အရာရာ တစ်ပြိုင်တည်း သင်ရင် ဘာမှ မပြည့်စုံဘူး။ Foundation (CS, OS, networking, Linux) ကို အရင် ဦးစားပေး၊ ပြီးမှ လမ်းကြောင်း တစ်ခု ရွေးပြီး အဲဒီလမ်းကြောင်းရဲ့ 20% ကို သင်ပါ။ Pair တွေထဲက တစ်ခုစီပဲ ရွေးပါ။ တစ်နှစ်ခွဲ အစီအစဉ်နဲ့ မှန်မှန် လုပ်သွားတာက တစ်လ အပြင်းအထန် လုပ်ပြီး ရပ်လိုက်တာထက် သာတယ်။
</details>
## Checklist
- [ ] Harry ရဲ့ self-taught CS မြေပုံ အဆင့်တွေကို ကိုယ့်စကားနဲ့ ပြန်ပြောနိုင်တယ်
- [ ] 80:20 စာရင်းထဲက ကိုယ် သိပြီးသားနဲ့ ကွက်လပ်တွေကို ခွဲခြားနိုင်တယ်
- [ ] Binary search ကို code နဲ့ ရေးနိုင်ပြီး O(log n) ဖြစ်တာ ရှင်းပြနိုင်တယ်
- [ ] Binary search ရဲ့ အခြေအနေ နှစ်ခု (sorted, random access) ကို ပြောနိုင်တယ်
- [ ] K-nearest ပြဿနာကို binary search + two pointers နဲ့ ဖြေရှင်းနိုင်တယ်
- [ ] 0.1 + 0.2 ≠ 0.3 ဖြစ်တာနဲ့ NaN ≠ NaN ဖြစ်တာကို IEEE 754 နဲ့ ရှင်းပြနိုင်တယ်
- [ ] Pass by value (pointer copy) သဘောတရားကို ဥပမာနဲ့ ရှင်းပြနိုင်တယ်
- [ ] Array, hash table, queue, stack, tree တစ်ခုချင်းစီရဲ့ DevOps ဥပမာ ပေးနိုင်တယ်

## Sources and Further Reading
- Harry Yan — [How to self-teach Computer Science (article 15)](https://harryyan.uk/article15.html) — self-taught မြေပုံ အပြည့်အစုံ
- Harry Yan — [The 80:20 rule of programming (article 8)](https://harryyan.uk/article8.html) — ဦးစားပေး 20% စာရင်း
- Harry Yan — [What is binary search (article 34)](https://harryyan.uk/article34.html) — အဘိဓာန် ဥပမာနဲ့ halving
- Harry Yan — [A common SWE interview question (article 35)](https://harryyan.uk/article35.html) — K-nearest elements
- Harry Yan — [Why NaN is not equal to NaN (article 30)](https://harryyan.uk/article30.html) — IEEE 754 အခြေခံ
- Harry Yan — [Pass by value or pass by reference (article 39)](https://harryyan.uk/article39.html) — pointer copy သဘောတရား
- နောက် module — Module 3: How the Web Really Works
