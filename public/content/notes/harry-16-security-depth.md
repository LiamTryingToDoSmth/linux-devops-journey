# Module 16 — Security in Depth: Design It In

> Harry Yan Track · Module 16 of 18 · Sources: Harry Yan blog articles [2](https://harryyan.uk/article2.html), [40](https://harryyan.uk/article40.html), [31](https://harryyan.uk/article31.html), [60](https://harryyan.uk/article60.html), [5](https://harryyan.uk/article5.html) · Extension material marked where blog doesn't cover.

## Why This Module Exists

Junior developer ဘဝမှာ project အသစ်စရင် feature အရင်တွေးပြီး security ကို နောက်မှ ထည့်မယ်လို့ စဉ်းစားတတ်ကြတယ်။ Harry ရဲ့ အဓိက သတိပေးချက်က အဲဒီ အစဉ်အလာကိုယ်တိုင်က အမှားဖြစ်တယ်ဆိုတာပဲ။
Security ဆိုတာ app ပြီးမှ အပေါ်က ကပ်ရတဲ့ အလွှာ မဟုတ်ဘူး။ Design စဆွဲတဲ့နေ့ကတည်းက ဘယ်သူက ဘာကို ထိခွင့်ရှိလဲ၊ ဘယ် data က ဘယ်လမ်းက သွားမလဲဆိုတာ ဆုံးဖြတ်ထားရတဲ့ အရာဖြစ်တယ်။
ဘာလို့ နောက်မှ ထည့်ရင် စျေးကြီးလဲဆိုတာ ကိန်းနဲ့ ကြည့်ပါ။ Vulnerability က code တစ်ကြောင်းပြင်ရုံနဲ့ ရရင် development phase ကို ပြန်သွားရတယ်။ Design အားနည်းချက်ဆိုရင် design phase အထိ ပြန်သွားရတယ်။
အဲဒီ ပြန်သွားရတဲ့ sprint တစ်ခု၊ တစ်ပတ် နှစ်ပတ်စာ အလုပ်ဟာ team တစ်ခုလုံးရဲ့ အချိန်ဖြစ်တယ်။ စောစော စစ်ရင် နာရီပိုင်းနဲ့ ပြီးမယ့်အရာက နောက်ကျရင် release တစ်ခုလုံး ရွှေ့ရတဲ့အထိ ဖြစ်သွားနိုင်တယ်။
William အတွက် ဒါက သီအိုရီ မဟုတ်ဘူး။ Safe Route VPN မှာ user subscription key တွေ၊ 3x-ui panel၊ Cloudflare Worker secret တွေ ရှိတယ်။ School system မှာ ကျောင်းသား record တွေ ရှိတယ်။ နှစ်ခုလုံးမှာ ပေါက်ရင် ထိခိုက်သူက ကိုယ်တစ်ယောက်တည်း မဟုတ်ဘူး။
ဒီ module မှာ Harry ရဲ့ five-layer checklist ကနေ စပြီး ကိုယ့် app ကိုယ် ဖျက်ဆီးကြည့်တဲ့ အလေ့အထ၊ Pegasus exploit chain က သင်ပေးတဲ့ legacy attack surface၊ seccomp-bpf နဲ့ AppArmor/SELinux ကွာခြားချက်၊ နောက်ဆုံး mTLS trust အထိ သွားမယ်။

## How Harry Sees It

Harry ရဲ့ security viewpoint ကို decision framework အဖြစ် ချုံ့ရင် ဒီလိုရတယ်။
- ပထမ — security ကို အလွှာလိုက် ခွဲကြည့်ပါ။ Code၊ integration၊ transport၊ host၊ network ဆိုပြီး ငါးလွှာ ခွဲလိုက်ရင် ဘယ်နေရာ လစ်ဟာနေလဲ မြင်လွယ်တယ်။
- ဒုတိယ — ကိုယ့် app ကိုယ် ဖျက်ဆီးကြည့်ပါ။ ကိုယ်ဖျက်လို့ရရင် သူများလည်း ဖျက်နိုင်ခြေ များတယ်။ Attacker လို တွေးတာဟာ developer ရဲ့ အလုပ်ပဲ၊ security team သီးသန့်ရဲ့ အလုပ် မဟုတ်ဘူး။
- တတိယ — မနေ့က clean ဖြစ်တဲ့ code က ဒီနေ့ unsafe ဖြစ်နိုင်တယ်။ CVE အသစ် ကြေညာလိုက်တာနဲ့ မနေ့က စစ်ပြီးသား dependency က ဒီနေ့ အန္တရာယ် ဖြစ်လာတယ်။ ဒါကြောင့် scanning က တစ်ခါလုပ်ပြီး ပြီးတာ မဟုတ်ဘဲ ဆက်တိုက် လုပ်ရတာ။
- စတုတ္ထ — မသုံးတော့တဲ့ code ကလည်း attack surface ပဲ။ Pegasus က သင်ပေးတာက အဲဒါပဲ။ မလိုတဲ့ decoder၊ မဖွင့်တဲ့ port၊ အသုံးမပြုတဲ့ library တိုင်းက attacker အတွက် တံခါးတစ်ပေါက် ဖြစ်နိုင်တယ်။
- ပဉ္စမ — network အတွင်းပိုင်းဆိုပြီး မယုံပါနဲ့။ Cloud backbone ကြီးက secure ဖြစ်တယ်ပြောလည်း service အချင်းချင်း ကြားက traffic ကို encrypt လုပ်ပြီး identity စစ်ရမယ်။ ဒါက mTLS ရဲ့ အနှစ်ချုပ်ပဲ။
ဒီ framework ငါးချက်ကို မှတ်ထားရင် tool အသစ်တွေ ပေါ်လာတိုင်း ဘယ်အလွှာအတွက် ဘာကို ဖြေရှင်းတာလဲ ဆိုတာ ကိုယ့်ဘာသာ ဆုံးဖြတ်နိုင်တယ်။

## Theory in Depth

### Layer 1 — Development: Code Level Habits

ပထမအလွှာက code ရေးတဲ့နေရာမှာပဲ စတယ်။ Input တိုင်းကို validate နဲ့ sanitize လုပ်ပါ။ User ပေးတဲ့ data ကို ယုံပြီး database ထဲ တန်းထည့်တာမျိုး မလုပ်ရဘူး။
Database statement တွေမှာ string ဆက်ရေးတာအစား named parameter ဒါမှမဟုတ် prepared statement သုံးပါ။ ဒါမှ SQL injection ကို mechanism အဆင့်မှာ ပိတ်နိုင်တယ်။ Input က query structure ကို ပြောင်းလို့ မရတော့ဘူး။
Error handling ကို သေချာလုပ်ပါ။ Error message ထဲမှာ stack trace၊ table name၊ file path တွေ user ကို ပြန်မပြပါနဲ့။ အဲဒါတွေက attacker အတွက် မြေပုံပေးသလို ဖြစ်တယ်။
Switch ဒါမှမဟုတ် when နဲ့ condition ဖမ်းတဲ့အခါ default case မှာ ဘာဖြစ်မလဲ စဉ်းစားပါ။ မမျှော်လင့်ထားတဲ့ value ဝင်လာရင် system က ဘေးကင်းတဲ့ဘက်ကို ကျရမယ်၊ ခွင့်ပြုတဲ့ဘက်ကို မကျရဘူး။ ဒါကို fail closed လို့ ခေါ်တယ်။
OOP မှာ access modifier တွေကို သေချာသုံးပါ။ အကုန် public လုပ်ထားရင် object ရဲ့ internal state ကို ဘယ်နေရာကမဆို ပြောင်းလို့ရသွားတယ်။ Private က အလှဆင်တာ မဟုတ်ဘူး၊ boundary သတ်မှတ်တာဖြစ်တယ်။
Third-party library သုံးရင် documentation ဖတ်ပြီး security hotfix ထွက်ရင် version လိုက်တင်ပါ။ Semantic versioning မှာ major.minor.patch ဆိုပြီး ရှိတယ်။ Patch တက်တာ များသောအားဖြင့် bug fix နဲ့ security fix ဖြစ်ပြီး major တက်ရင် breaking change ပါတတ်လို့ changelog ဖတ်ရတယ်။
Concurrent code ရေးရင် mutex၊ semaphore တွေကို စစ်ပါ။ Deadlock ဖြစ်ရင် service ရပ်သွားတာကိုယ်တိုင်က denial of service ဖြစ်တယ်။ Memory ကိုယ်တိုင် manage လုပ်ရင် leak နဲ့ dangling pointer ကို သတိထားရတယ်။
Unit test ရေးပြီး TDD ပုံစံ သွားနိုင်ရင် ကောင်းတယ်။ Unit test က ရေးနေတာ မှန်ရဲ့လား စစ်တာဖြစ်ပြီး BDD integration test က ရေးရမယ့် feature အမှန်ကို ရေးနေရဲ့လား စစ်တာ ဖြစ်တယ်။

### Layer 2 — Integration: Pipeline as a Security Gate

ဒုတိယအလွှာက CI/CD pipeline ဖြစ်တယ်။ Code ကို integration branch ဆီ မကြာခဏ push လုပ်ပြီး pipeline က အလိုအလျောက် စစ်ပေးရမယ်။
Repository access control ကို ပိတ်ထားပါ။ Main branch ကို ဘယ်သူမှ တိုက်ရိုက် push ခွင့် မရှိဘူးဆိုတဲ့ rule မျိုး ထားရတယ်။ William ရဲ့ private repo တွေမှာလည်း branch protection က အလကား ရတဲ့ လုံခြုံမှုဖြစ်တယ်။
CI မှာ လုပ်ရမယ့် စစ်ဆေးမှုတွေက unit test run တာ၊ dependency ထဲမှာ known CVE ပါမပါ စစ်တာ၊ code formatting နဲ့ quality check လုပ်တာ ဖြစ်တယ်။
အရေးကြီးဆုံးက secret တွေ code ထဲ ဘယ်တော့မှ မရှိဖို့ပဲ။ Database password၊ API key တွေ Git history ထဲ တစ်ခါ ဝင်သွားရင် commit ဖျက်ရုံနဲ့ မပျောက်ဘူး။ History ပြန်ရေးရပြီး secret ကို rotate လုပ်ရတယ်။ Push လုပ်ပြီးရင် ပေါက်ပြီးသားလို့ သဘောထားရတယ်။
Container image တွေကို sign ထိုးပါ။ ဒါမှ runtime ပေါ် ရောက်တဲ့အခါ image ရဲ့ integrity နဲ့ authenticity ကို အာမခံနိုင်တယ်။ Kubernetes သုံးရင် Helm chart မှာ syntax နဲ့ security ပြဿနာ ပါမပါ စစ်ပြီး Linux capability တွေ အလွန်အကျူး ပေးထားမိလား ကြည့်ရတယ်။
CD pipeline က development၊ staging စသဖြင့် အဆင့်ဆင့် test ပြီး promote လုပ်ပေးနိုင်ရမယ်။ လုံလောက်အောင် မစစ်ရသေးတဲ့ code ကို production ဆီ ဘယ်တော့မှ မယူသွားရဘူး။

### Layer 3 — Transport: Encrypt and Limit Every Hop

တတိယအလွှာက data သွားလာတဲ့ လမ်းဖြစ်တယ်။ ဘယ် application က ဘယ် endpoint ကို ခေါ်ခွင့်ရှိလဲ သေချာ သတ်မှတ်ပါ။
Service တစ်ခုချင်းစီမှာ rate limiting ထည့်ပါ။ ဒါက DDoS ကာကွယ်ဖို့တင် မဟုတ်ဘူး၊ ကိုယ့် client တစ်ခုခု bug ဖြစ်ပြီး request အများကြီး ပို့နေရင်လည်း တခြား service တွေ မကျအောင် ကာပေးတယ်။
Client ဘက်မှာ circuit breaker ထည့်ပါ။ Downstream ကျသွားရင် ဆက်ခေါ်နေတာက သူ့ကို ပြန်ထဖို့ အခွင့်အရေး မပေးတာပဲ ဖြစ်တယ်။ ဒီ အကြောင်းကို Module 17 မှာ အသေးစိတ် သွားမယ်။
Cloud provider backbone ကြီးက secure ဖြစ်ပါတယ် ပြောပြော service အချင်းချင်း ကြားက connection ကို TLS နဲ့ encrypt လုပ်ပါ။ Cluster အပြင် egress ထွက်တဲ့အခါလည်း TLS မဟုတ်တဲ့ destination တွေကို outbound ပိတ်ထားသင့်တယ်။
Ingress အတွက် application ရှေ့မှာ proxy ခံပြီး certificate တွေကို သက်တမ်းမကုန်ခင် rotate လုပ်ပေးရတယ်။ Certificate expire ဖြစ်သွားလို့ service ကျတာက security ပြဿနာတင် မဟုတ်ဘူး၊ ကိုယ့်ကိုယ်ကို DDoS လုပ်မိတာလည်း ဖြစ်တယ်။

### Layer 4 — Host: The Server Environment

စတုတ္ထအလွှာက server ကိုယ်တိုင် ဖြစ်တယ်။ Server ပေါ် ရောက်လာမယ့် image artifact တွေက ယုံကြည်ရတဲ့ source က လာတာ ဟုတ်မဟုတ် စစ်ပြီး သုံးခွင့်ရှိတဲ့ image တွေကို whitelist လုပ်ထားပါ။
Node တွေအတွက် attack surface သေးတဲ့ OS ရွေးပါ။ ဥပမာ Amazon Bottlerocket က container run ဖို့ ရည်ရွယ်တဲ့ package manager မပါတဲ့ immutable OS ဖြစ်တယ်။ Package manager မရှိရင် attacker ဝင်လာရင်တောင် tool ထပ်သွင်းဖို့ ခက်သွားတယ်။
Payment processor လို အရေးကြီးတဲ့ service တွေကို audit compliance အတိုင်း hardened လုပ်ထားတဲ့ node တွေပေါ်မှာပဲ schedule လုပ်နိုင်အောင် ပြင်ထားရတယ်။
Sensitive data ကို encrypt မလုပ်ဘဲ disk ပေါ် ဘယ်တော့မှ မရေးပါနဲ့။ ဖြစ်နိုင်ရင် memory ပေါ်မှာပဲ ထားပါ။ Secret တွေကို AWS Secrets Manager ဒါမှမဟုတ် HashiCorp Vault လို central server ကနေ အမြဲ rotate လုပ်ပေးရတယ်။
Log နဲ့ metrics တွေကို central server ဆီ ပို့ပါ။ ပုံမှန်မဟုတ်တဲ့ anomaly တွေကို စောစော detect လုပ်နိုင်မှ breach ကို စောစော သိနိုင်တယ်။ Log ကို server ပေါ်မှာပဲ ထားရင် attacker ဝင်လာတဲ့အခါ log ကိုပါ ဖျက်သွားနိုင်တယ်။

### Layer 5 — Network: Private by Default

ပဉ္စမအလွှာက network ဖြစ်တယ်။ အင်တာနက်က တိုက်ရိုက် inbound access မလိုတဲ့ စက်တိုင်းကို private subnet ထဲ ပို့ပါ။
Database၊ node၊ queue တွေကို public subnet ထဲ မထားရဘူး။ Firewall နဲ့ NACL တွေကို သေချာ configure လုပ်ပါ။
CDN သုံးပါ။ Performance ကောင်းလာရုံတင် မဟုတ်ဘူး၊ DDoS လုပ်ဖို့ အများကြီး ပိုခက်သွားတယ်။ Origin server IP ကို တိုက်ရိုက် မမြင်ရတော့ဘူး။
Bonus နှစ်ချက်အနေနဲ့ service တစ်ခုချင်းစီအတွက် IAM permission ကို တတ်နိုင်သမျှ အနည်းဆုံး ပေးပါ။ ဒါကို least privilege လို့ ခေါ်တယ်။ ပြီးတော့ breach ကို စောစော သိရအောင် monitoring နဲ့ alerting သေချာ ဆင်ထားပါ။
William ရဲ့ setup နဲ့ ချိတ်ကြည့်ရင် Cloudflare က CDN နဲ့ proxy အလွှာဖြစ်ပြီး Singapore VPS က origin ဖြစ်တယ်။ Origin IP ပေါက်သွားရင် Cloudflare ကို ကျော်ပြီး တိုက်ရိုက် တိုက်လို့ရသွားတယ်။ ဒါကြောင့် origin မှာ Cloudflare IP range ကလွဲပြီး ပိတ်ထားတာ၊ ဒါမှမဟုတ် Tunnel သုံးတာက ဒီ အလွှာရဲ့ လက်တွေ့ အသုံးချမှုဖြစ်တယ်။

### Shift Left: Destroy Your Own App

Harry ရဲ့ article 40 ရဲ့ အနှစ်ချုပ်က ကိုယ့် app ကိုယ် ဖျက်ဆီးကြည့်ဖို့ပဲ။ Developer တွေကို သူ အမြဲ ပြောဖြစ်တဲ့ စကားဖြစ်တယ်။
အရင်ခေတ်က security ကို post-development challenge လို့ မြင်ပြီး development cycle ပြီးမှ၊ တခါတလေ deployment ပြီးမှ security team က တာဝန်ယူရမယ့် အလုပ်လို့ သဘောထားခဲ့ကြတယ်။
ဒါပေမယ့် vulnerability တွေ့လို့ ပြင်ရတဲ့အခါ ကုန်ကျစရိတ် အရမ်းများတယ်။ ဒါကြောင့် modern software engineering မှာ SDLC အစအဆုံး security ပါဝင်ဖို့ လိုလာတယ်။ ဒါကို shift left လို့ ခေါ်တယ်၊ စစ်ဆေးမှုကို timeline ရဲ့ ဘယ်ဘက် အစောပိုင်းကို ရွှေ့တာဖြစ်တယ်။
ဂရုစိုက်ရမယ့် ဧရိယာ သုံးခုရှိတယ်။ ပထမ developer တွေက ကိုယ့် app ရဲ့ အားနည်းချက် ရှာတတ်ရမယ်။ Check in လုပ်တော့မယ့် code ကို pentesting tool၊ code analysis tool တွေနဲ့ local မှာ ကြိုစစ်ကြည့်ရတယ်။
ဒုတိယ company ရဲ့ security policy တွေကို SDLC တလျှောက် ကြပ်မတ်ထားရမယ်။ Unit test coverage ဘယ်လောက်ရှိရမယ်၊ integration testing scope ကို တိတိကျကျ သတ်မှတ်ရမယ်။ Pull request merge ဖို့ code review မဖြစ်မနေ ပါရမယ်။
Code review တစ်ခုက အများဆုံး code အကြောင်း ၁၅၀ ထက် မပိုသင့်ဘူးလို့ Harry က ပြောတယ်။ ဒါကြောင့် early check-in လုပ်ဖို့ developer တွေကို တိုက်တွန်းရတယ်။ Review ကြီးလွန်းရင် လူတွေ သေချာ မဖတ်တော့ဘဲ approve နှိပ်သွားတတ်တယ်။
Artifact policy လည်း ထားရမယ်။ Security team က ခွင့်ပြုထားတဲ့ base image တွေကိုသာ container service တွေအတွက် သုံးရမယ်။
တတိယ CI/CD pipeline မှာ component နဲ့ static code analysis မဖြစ်မနေ ထည့်ရမယ်။ Direct နဲ့ transitive dependency တွေ သန့်ရှင်းရဲ့လား စစ်ရမယ်။
Transitive dependency ဆိုတာ ကိုယ်တိုက်ရိုက် မထည့်ဘဲ ကိုယ်ထည့်တဲ့ library က ဆွဲခေါ်လာတဲ့ library တွေဖြစ်တယ်။ ကိုယ့် code က ကြောင်း ရာဂဏန်းပဲ ရှိပေမယ့် dependency tree က ကြောင်း သိန်းချီ ရှိနိုင်တယ်။ Attack surface ရဲ့ အများစုက ကိုယ်မရေးတဲ့ code ဖြစ်နေတာ ဒါကြောင့်ပဲ။
Vulnerability ကို လူသိရှင်ကြား ကြေညာပြီးတာနဲ့ အသုံးချခံရဖို့ အခွင့်အရေး ပိုများသွားတယ်။ ဒါကြောင့် မနေ့က စစ်ပြီးသား code လည်း ဒီနေ့ ပြန်စစ်ဖို့ လိုတယ်။ Scanning ကို schedule နဲ့ အလိုအလျောက် run ထားရမယ့် အကြောင်းရင်း ဒါပဲ။
CD phase ရဲ့ integrated test မှာလည်း external threat simulation ဆက်လုပ်သင့်တယ်။ နောက်ဆုံးမှာ developer၊ architect၊ SRE အားလုံး security အမြင် ရှိကြဖို့ လိုလာပြီဆိုတာ Harry ရဲ့ ကောက်ချက်ဖြစ်တယ်။

### Pegasus: Anatomy of an Exploit Chain

Article 31 မှာ Harry က Pegasus spyware ကို ဥပမာပေးပြီး exploit chain တစ်ခု ဘယ်လို အဆင့်ဆင့် တည်ဆောက်ထားလဲ ရှင်းပြတယ်။
Pegasus က user က ဘာမှ install လုပ်စရာ မလိုဘဲ ဖုန်းထဲက data အကုန် ယူနိုင်တဲ့ zero-click malware ဖြစ်တယ်။ အဆိုးဆုံးက secure ဖြစ်လှပါတယ်လို့ နာမည်ကြီးတဲ့ iOS တွေ ခံလိုက်ရတာပဲ။
Chain က iMessage ထဲ GIF တစ်ခု ဝင်လာတာကနေ စတယ်။ ဒါပေမယ့် အဲဒီ GIF က တကယ့် GIF မဟုတ်ဘူး၊ PDF file ကို .gif extension တပ်ထားတာဖြစ်တယ်။
iMessage က GIF လို့ မြင်တဲ့အတွက် iOS ရဲ့ 2D rendering framework ဖြစ်တဲ့ CoreGraphics ကို ခေါ်ပြီး ဖွင့်ခိုင်းတယ်။ File ကို ဖတ်လိုက်တော့ PDF ဖြစ်နေတဲ့အတွက် CoreGraphics က JBIG2 decoder ကို ခေါ်လိုက်တယ်။
JBIG2 က ဒီနေ့ခေတ်မှာ ဘယ်သူမှ မသုံးတော့တဲ့ ပုံစံဖြစ်ပေမယ့် iOS ထဲမှာ ပါနေတုန်းပဲ။ Apple ရဲ့ JBIG2 implementation မှာ integer overflow bug တစ်ခု ပါနေတယ်။
Overflow ဖြစ်သွားတဲ့အတွက် decoder က တကယ့်တန်ဖိုးထက် အများကြီး သေးတဲ့ ရလဒ်ကို မြင်ပြီး buffer ကို သေးသေးလေး ဆောက်လိုက်တယ်။ Harry ပေးတဲ့ ဥပမာက ပန်းသီး ၁၅ လုံး ထည့်ဖို့ ၁၀ လုံးပဲ ဆံ့တဲ့ သေတ္တာ ယူလာသလိုပဲ။
Buffer ထဲ data ချရေးလိုက်တဲ့အခါ size က ရှိသင့်တဲ့နေရာကို ကျော်သွားပြီး memory ကို overwrite လုပ်မိတယ်။ ဒါကို buffer overflow လို့ ခေါ်တယ်။
Modern OS တွေမှာ pointer တွေ valid ဖြစ်သေးလား စစ်တဲ့ pointer authentication ရှိတယ်။ ဒါပေမယ့် Pegasus PDF က overflow ဖြစ်တဲ့အခါ ဘယ် memory နေရာတွေ overwrite ဖြစ်မလဲ အတိအကျ စီစဉ်ထားတဲ့အတွက် အဲဒီ စစ်ဆေးမှုကိုပါ လှည့်စားနိုင်ခဲ့တယ်။
နောက်တစ်ဆင့်မှာ Pegasus က memory subset ထဲမှာ instruction တွေ execute လုပ်ပေးနိုင်တဲ့ virtual CPU တစ်ခု ရလာတဲ့အထိ ရေးလိုက်တယ်။ အဲဒီကနေ kernel ကို ထပ် exploit လုပ်ပြီး PDF viewer အဆင့်ကနေ system-wide privilege escalation ရသွားတယ်။
ဒီ chain ကနေ သင်ခန်းစာ သုံးခု ထွက်တယ်။ ပထမ မသုံးတော့တဲ့ legacy code က attack surface ဖြစ်တယ်။ JBIG2 decoder ကို ဖယ်ထားခဲ့ရင် chain က စလို့တောင် ရမှာ မဟုတ်ဘူး။
ဒုတိယ exploit တစ်ခုတည်းနဲ့ မလုံလောက်ဘူး၊ chain လိုတယ်။ Overflow တစ်ခုတည်းက ဖုန်းတစ်လုံး ရဖို့ မလုံလောက်ဘူး။ Pointer authentication ကျော်တာ၊ virtual CPU ဆောက်တာ၊ kernel exploit ဆိုပြီး အဆင့်တွေ ဆက်ထားတယ်။ Defense in depth က ဒါကြောင့် အရေးကြီးတာ၊ အလွှာတစ်ခု ကျရင် နောက်အလွှာက တားရမယ်။
တတိယ patch ကို မြန်မြန် တင်ပါ။ Version နံပါတ် နောက်ဆုံးအလုံး ပြောင်းတာမျိုး၊ ဥပမာ 19.1.0 ကနေ 19.1.1 ဆိုတာ security hotfix ဖြစ်ဖို့ များတယ်။ စောင့်နေတဲ့ ရက်တိုင်းက known vulnerability နဲ့ နေနေရတဲ့ ရက်ဖြစ်တယ်။
Pegasus စျေးက မပေါတဲ့အတွက် သာမန်လူတွေ victim ဖြစ်နိုင်ခြေ နည်းတယ်လို့ Harry က ပြောတယ်။ ဒါပေမယ့် hacking နဲ့ spying က ပုံပြင် မဟုတ်ဘူးဆိုတဲ့ အသိရှိထားဖို့ ဒီ ဥပမာကို ပေးတာဖြစ်တယ်။

### Seccomp-bpf vs AppArmor and SELinux

Article 60 မှာ Linux security mechanism သုံးမျိုးကို နှိုင်းယှဉ်ထားတယ်။ Seccomp၊ AppArmor၊ SELinux ဖြစ်တယ်။
အဓိက ကွာခြားချက်က ဒီလိုပဲ။ AppArmor နဲ့ SELinux က program တစ်ခုက ဘယ် file တွေကို access လုပ်ခွင့်ရှိလဲ မရှိဘူးလဲ သတ်မှတ်တာဖြစ်ပြီး seccomp က program တစ်ခုက ဘယ် syscall တွေ ခေါ်လို့ရလဲ သတ်မှတ်တာဖြစ်တယ်။
ဒါကြောင့် တစ်ခုသုံးရင် ကျန်တာ မလိုတော့တာ မဟုတ်ဘူး။ တွဲသုံးရင် maximum security ရတယ်။ File access ကို ပိတ်ထားပေမယ့် syscall တွေ အကုန် ဖွင့်ထားရင် kernel ကို တိုက်ရိုက် တိုက်လို့ရသေးတယ်။ Syscall ပိတ်ထားပေမယ့် file access ဖွင့်ထားရင် data ခိုးလို့ရသေးတယ်။
Seccomp ရဲ့ မူလ ပုံစံက strict mode ဖြစ်တယ်။ Program တစ်ခုက သူ့ကိုယ်သူ seccomp mode လို့ ကြေညာလိုက်တာနဲ့ syscall လေးခုပဲ လုပ်လို့ရတော့တယ်။ Read၊ write၊ _exit၊ sigreturn ဖြစ်တယ်။
Sigreturn က signal handler ကနေ execution state ကို ပြန်ဝင်ဖို့ ဖြစ်တယ်။ Process က SIGINT လို signal ကို ဖမ်းဖို့ handler register လုပ်ထားရင် kernel က လက်ရှိ CPU register state၊ program counter၊ stack pointer စတဲ့ context ကို သိမ်းပြီး handler ဆီ jump လို့ရအောင် trampoline ဆောက်ပေးတယ်။
Handler အထွက်မှာ sigreturn ခေါ်လိုက်ရင် kernel က သိမ်းထားတဲ့ context အတိုင်း ပြန်ပြင်ပေးလို့ program က interrupt လုပ်ခံထားရတဲ့နေရာကနေ ဆက် run သွားလို့ရတယ်။ SIGKILL ကိုတော့ ဒီလို ဖမ်းပြီး ဆက် run လို့ မရဘူး။
အဲဒီ syscall လေးခုကို ကျော်ပြီး ခေါ်တဲ့အခါ kernel က ခေါ်တဲ့ thread ကို kill ပစ်တယ်။ နောက်ပိုင်း implementation တွေမှာ process တစ်ခုလုံးကို kill ပစ်တယ်။
ဒါပေမယ့် လက်တွေ့မှာ program တစ်ခုက syscall လေးခုတည်းနဲ့ အလုပ်လုပ်နိုင်ဖို့ မလုံလောက်ဘူး။ ဒါကြောင့် seccomp-bpf ဆိုတဲ့ ပုံစံအသစ် ထွက်လာတယ်။
BPF ပုံစံမှာ kernel က syscall တစ်ခု ရောက်လာတိုင်း attached လုပ်ထားတဲ့ BPF program ကို run တယ်။ ရလာတဲ့ status ပေါ် မူတည်ပြီး allow လုပ်မလား၊ log လုပ်မလား၊ deny လုပ်မလား၊ kill လုပ်မလား ဆုံးဖြတ်တယ်။
Syscall က ၃၅၀ ကနေ ၄၀၀ လောက် ရှိတဲ့အတွက် profile ရေးရတာ ခက်နိုင်ပေမယ့် internet ပေါ်မှာ အသင့်သုံး profile တွေ များကြီး ရှိတယ်။ Kubernetes ပေါ်မှာ RuntimeDefault ဒါမှမဟုတ် LocalHost ဆိုတဲ့ default profile တွေ ပါပြီးသားဖြစ်တယ်။
အဓိကက high-risk syscall တွေ ခေါ်လာရင် kill ပစ်ဖို့ လုပ်ထားသင့်တယ်။ ဥပမာ kexec_load က kernel image အသစ်ကို memory ပေါ် တင်ပြီး reboot မလိုဘဲ kernel တန်းချိန်းနိုင်တယ်။ Reboot က system ကို restart ချနိုင်တယ်။ Bpf က eBPF program တွေ run နိုင်တယ်။ Init_module နဲ့ delete_module က kernel module တွေနဲ့ ပတ်သက်တယ်။ Mount နဲ့ umount2 က host filesystem ကို access ရသွားစေနိုင်တယ်။
တစ်ခုသတိထားရမှာက eBPF routing implement လုပ်တဲ့ CNI plugin တွေရဲ့ agent pod တွေက clone၊ bpf၊ perf_event_open စတဲ့ high-risk syscall တွေကို တကယ် လိုအပ်တယ်။ ဒါကြောင့် hardening လုပ်ထားတဲ့ node တွေမှာ ဒါတွေ run မယ်ဆိုရင် seccomp profile ကို သေချာ ရေးဖို့ လိုတယ်။ Security policy ကို အကုန်လုံးအတွက် တစ်ပုံစံတည်း ချလို့ မရဘူး၊ workload အလိုက် ညှိရတယ်။

### mTLS: Trust Between Services

Article 5 က mTLS နဲ့ service mesh အကြောင်း ဖြစ်တယ်။ mTLS ဆိုတာ mutual TLS ကို ခေါ်တာဖြစ်တယ်။
ရိုးရိုး TLS မှာ client ကပဲ server ရဲ့ identity ကို စစ်တာဖြစ်ပြီး server က client ဘယ်သူလဲ သိပ်စိတ်မဝင်စားဘူး။ လက်တွေ့မှာ web app တွေက JWT token လို အထောက်အထားကို application level မှာ တောင်းပြီး authentication လုပ်ကြတယ်။
Microservice architecture မှာ app တွေကို network ပေါ် ဖြန့်ထားပြီး အချင်းချင်း ဆက်သွယ် အလုပ်လုပ်နေရတယ်။ ဒီပုံစံက network security ကို မေးခွန်းထုတ်စရာ ဖြစ်လာတယ်။
ဥပမာ cart app က North America က EC2 host ပေါ်မှာ ရှိပြီး user service က Singapore EC2 ပေါ်မှာ ရှိရင် ကြားက traffic က plain text အဖြစ် သွားနေမယ်။ လမ်းတစ်လျှောက် ဘယ်သူပဲ ဖွင့်ဖတ် ဖတ်လို့ရနေမယ်။
ဒီမှာ ပြဿနာ သုံးခု ရှိတယ်။ ပထမ authenticity မရှိဘူး။ ဘယ်သူက ကိုယ့်ကို ဆက်သွယ်တာလဲဆိုတဲ့ identity မရှိဘူး။ User service က သူ့ဆီ user info လာတောင်းတာ cart ဖြစ်ကြောင်း သိဖို့ application level မှာ token mechanism ထည့်ရမယ်။
Federated token စနစ်လို decentralized ပုံစံ သုံးရင်တောင် service အကုန်လုံးအတွက် manage လုပ်ဖို့၊ rotate လုပ်ဖို့ စဉ်းစားရတယ်။
ဒုတိယ confidentiality မရှိဘူး။ Application level မှာ authenticity ရအောင် လုပ်နိုင်ရင်တောင် ဘယ်သူမဆို request ကို ကြားဖြတ် token ကိုယူပြီး မသမာတဲ့ request တွေ ပို့လို့ရတယ်။
တတိယ integrity မရှိဘူး။ Request ထဲမှာ ဘာပါလဲ အကုန် မြင်နေရတဲ့အတွက် ပြင်ချင်ရာ ပြင်ပြီး ပို့နိုင်တယ်။ Data က မူရင်းအတိုင်း ပါတယ်လို့ ဘယ်သူမှ အာမ မခံနိုင်ဘူး။
ဒါကြောင့် connection level မှာ encryption လုပ်ပေးနိုင်တဲ့ protocol လိုတယ်။ HTTP က TCP အပေါ် အခြေခံတဲ့အတွက် TLS က ကျယ်ကျယ်ပြန့်ပြန့် ရှိပြီးသား အဖြေဖြစ်တယ်။
သမိုင်းအရ ပထမဆုံး mesh က Linkerd ဖြစ်ပေမယ့် version 1 မှာ mTLS ပါမလာခဲ့ဘူး။ mTLS ကို စမိတ်ဆက်ပေးခဲ့တာက Istio project ဖြစ်ပြီး နောက်မှ Linkerd version 2 မှာ ပါလာတယ်။
mTLS ပါတော့ service အချင်းချင်း ကြားမှာ authentication ရော authorization ပါ လုပ်နိုင်သွားတယ်။ Endpoint တစ်ခုချင်းစီ ပိတ်လို့ရသလို ဘယ် service တွေကသာ ဘယ် service ကို ခေါ်ခွင့်ရှိတယ်ဆိုတာမျိုး လုပ်လို့ရသွားတယ်။
William ရဲ့ setup မှာ ဒီသဘောတရားက Worker ကနေ VPS origin ဆီ သွားတဲ့ လမ်းမှာ သက်ဆိုင်တယ်။ Origin က request လာတာ Cloudflare က တကယ် လာတာလား၊ တိုက်ရိုက် တိုက်တဲ့သူက လာတာလား ခွဲခြားနိုင်ဖို့ လိုတယ်။

### Threat Modeling, Supply Chain, and Secrets Hygiene (Extension — beyond Harry's blog)

ဒီ အပိုင်းက extension ဖြစ်တယ်၊ Harry ရဲ့ blog မှာ တိုက်ရိုက် မပါတဲ့ အကြောင်းတွေ ဖြစ်တယ်။
Threat modeling ဆိုတာ code မရေးခင် ကိုယ့် system ကို attacker မျက်စိနဲ့ ကြည့်ပြီး ဘယ်နေရာက ဝင်နိုင်လဲ စာရင်းချတာဖြစ်တယ်။ STRIDE ဆိုတဲ့ framework က spoofing၊ tampering၊ repudiation၊ information disclosure၊ denial of service၊ elevation of privilege ဆိုပြီး ခြောက်မျိုး ခွဲစဉ်းစားခိုင်းတယ်။
လက်တွေ့ လုပ်နည်းက data flow diagram ဆွဲပြီး trust boundary တွေ မှတ်တာဖြစ်တယ်။ Boundary ဖြတ်တိုင်း authentication နဲ့ validation ရှိရဲ့လား မေးရတယ်။ William ရဲ့ VPN မှာဆိုရင် user app ကနေ Worker၊ Worker ကနေ origin၊ origin ကနေ 3x-ui panel ဆိုပြီး boundary သုံးခု ရှိတယ်။
Supply-chain security က ကိုယ်သုံးတဲ့ dependency နဲ့ image တွေရဲ့ မူလအစကို စစ်တာဖြစ်တယ်။ SBOM ဆိုတာ software bill of materials ဖြစ်ပြီး ကိုယ့် artifact ထဲမှာ ဘာတွေ ပါလဲ စာရင်းဖြစ်တယ်။ CVE အသစ် ထွက်လာရင် SBOM ရှိရင် ကိုယ် ထိခိုက်လား ချက်ချင်း သိနိုင်တယ်။
Image signing က artifact ကို ကိုယ်တကယ် build ခဲ့တာ ဟုတ်မဟုတ် သက်သေပြတာဖြစ်တယ်။ Harry က article 2 မှာ image sign ထိုးဖို့ ပြောခဲ့ပြီး extension အနေနဲ့ cosign လို tool တွေနဲ့ keyless signing လုပ်နိုင်တယ်ဆိုတာ ထပ်ဖြည့်လို့ရတယ်။
Secrets hygiene မှာ စည်းကမ်း သုံးခု ရှိတယ်။ Secret ကို code ထဲ မထည့်နဲ့၊ log ထဲ မထည့်နဲ့၊ chat ထဲ မပို့နဲ့။ William ကိုယ်တိုင် သတ်မှတ်ထားတဲ့ စည်းကမ်းအတိုင်း secret တွေကို xxx လို့ mask လုပ်ပြီး ပြောရတယ်။
Secret တစ်ခုကို လူတစ်ယောက် မြင်သွားရင်၊ ဒါမှမဟုတ် ဘယ်နေရာ ရောက်သွားမှန်း မသေချာရင် rotate လုပ်လိုက်တာက အဖြေဖြစ်တယ်။ Rotate လုပ်ဖို့ ခက်တဲ့ secret က design အားနည်းချက်ဖြစ်တယ်။

### Hardening William's VPS and Workers (Extension — beyond Harry's blog)

ဒီ အပိုင်းလည်း extension ဖြစ်တယ်။ Production ကို read-only သဘောနဲ့ ကြည့်ပြီး ဘာတွေ စစ်သင့်လဲ စာရင်းချတာဖြစ်တယ်၊ production ပေါ်မှာ တိုက်ရိုက် ပြောင်းဖို့ မဟုတ်ဘူး။
VPS ဘက်မှာ စစ်ရမှာတွေက SSH ကို key-only လုပ်ထားလား၊ password login ပိတ်ထားလား၊ root login ပိတ်ထားလား ဆိုတာတွေ ဖြစ်တယ်။ Firewall မှာ လိုတဲ့ port ပဲ ဖွင့်ထားလား၊ panel port ကို အများသုံး အင်တာနက်ကို ဖွင့်ထားမိလား ကြည့်ရတယ်။
အလိုအလျောက် security update ဖွင့်ထားတာ၊ fail2ban လို brute-force ကာကွယ်မှု ရှိတာ၊ log တွေကို ပုံမှန် ကြည့်တာတွေက host အလွှာရဲ့ လက်တွေ့ အဆင့်တွေ ဖြစ်တယ်။
Worker ဘက်မှာ secret တွေကို Wrangler secret အနေနဲ့ ထားပြီး code ထဲ မထည့်တာ၊ rate limiting ထည့်တာ၊ origin ဆီ သွားတဲ့အခါ shared secret header ဒါမှမဟုတ် mTLS နဲ့ identity သက်သေပြတာတွေ ဖြစ်တယ်။
အရေးကြီးတာက ဒါတွေကို lab VPS ပေါ်မှာ အရင် စမ်းပြီး production မှာ ပြောင်းတဲ့အခါ rollback plan ရှိဖို့ပဲ။ Security hardening လုပ်ရင်း ကိုယ့်ကိုယ်ကို lock out ဖြစ်သွားတာက အဖြစ်များတဲ့ အမှားဖြစ်တယ်။

## Real-Life Cases

Harry ရဲ့ scar တွေထဲမှာ အထင်ရှားဆုံးက secret rotation toil ဖြစ်တယ်။ Polling-based secret sync က resource ဖြုန်းပြီး rate limit ထိတဲ့အတွက် သူက event-driven Kubernetes secrets operator တစ်ခု ကိုယ်တိုင် ရေးခဲ့တယ်။ Security အလုပ်ကို manual လုပ်နေရင် နောက်ဆုံးမှာ လူတွေ ကျော်လုပ်သွားတတ်တယ်ဆိုတဲ့ သင်ခန်းစာဖြစ်တယ်။
နောက်တစ်ခုက patch discipline ဖြစ်တယ်။ Version နောက်ဆုံးအလုံး တက်တာကို လျစ်လျူရှုရင် known vulnerability နဲ့ ဆက်နေရတယ်။ Pegasus case က ဒါကို အကြီးစား ပြသွားတယ်။
William ရဲ့ VPN နဲ့ ချိတ်ရင် subscription key ပေါက်တဲ့ case ကို စဉ်းစားပါ။ Key တစ်ခုက user တစ်ယောက်ထက်ပိုပြီး ပျံ့သွားရင် rate limiting နဲ့ device limit က transport အလွှာရဲ့ ကာကွယ်မှုဖြစ်ပြီး key rotate လုပ်နိုင်တဲ့ mechanism က integration အလွှာရဲ့ ကာကွယ်မှုဖြစ်တယ်။
School system မှာ ကျောင်းသား record တွေ ပါတဲ့အတွက် access control က အဓိက ဖြစ်တယ်။ ဆရာတစ်ယောက်က သူ့အတန်း မဟုတ်တဲ့ record တွေကို ကြည့်လို့ရနေရင် အဲဒါ code bug မဟုတ်ဘူး၊ design အားနည်းချက်ဖြစ်တယ်။ Shift left ဆိုတာ ဒီလို မေးခွန်းကို code မရေးခင် မေးတာဖြစ်တယ်။
Origin IP ပေါက်တဲ့ case လည်း လက်တွေ့ကျတယ်။ Cloudflare နောက်မှာ ဝှက်ထားပေမယ့် DNS history ဒါမှမဟုတ် certificate log ကနေ origin IP ပေါက်သွားရင် attacker က CDN ကို ကျော်ပြီး VPS ကို တိုက်ရိုက် တိုက်နိုင်တယ်။ Network အလွှာမှာ origin firewall က Cloudflare ကလွဲပြီး ပိတ်ထားမှ ဒီ တိုက်ခိုက်မှု ပျက်တယ်။

## What Would Harry Ask Here?

- ဒီ feature ကို မရေးခင် ဘယ်သူက ဘာကို ထိခွင့်ရှိလဲ ဆုံးဖြတ်ပြီးပြီလား။
- ကိုယ့် app ကို ကိုယ်ဖျက်ဆီးကြည့်ပြီးပြီလား။ Input အထူးအဆန်းတွေ ထည့်ကြည့်တာ၊ token မပါဘဲ endpoint ခေါ်ကြည့်တာ လုပ်ပြီးပြီလား။
- Dependency တွေထဲမှာ known CVE ပါမပါ နောက်ဆုံး ဘယ်တော့ စစ်ခဲ့လဲ။ မနေ့က စစ်တာက ဒီနေ့အတွက် လုံလောက်လား။
- Secret တွေ code ထဲမှာ၊ log ထဲမှာ၊ Git history ထဲမှာ ရှိနေလား။ ရှိခဲ့ရင် rotate လုပ်ပြီးပြီလား။
- မသုံးတော့တဲ့ code၊ မဖွင့်သင့်တဲ့ port၊ အသုံးမပြုတဲ့ library တွေ attack surface အဖြစ် ကျန်နေသေးလား။
- Service အချင်းချင်း ကြားက traffic က encrypt ဖြစ်ရဲ့လား။ တစ်ဖက်က ဘယ်သူလဲဆိုတာ သက်သေပြနိုင်ရဲ့လား။
- Patch အသစ် ထွက်ရင် ဘယ်လောက် မြန်မြန် တင်နိုင်လဲ။ တင်ဖို့ ကြောက်နေရတဲ့ အကြောင်းရင်းက ဘာလဲ။
- Breach ဖြစ်သွားရင် ဘယ်လောက် မြန်မြန် သိနိုင်မလဲ။ Log နဲ့ alert က အဲဒါကို ပြောပြနိုင်ရဲ့လား။

## Lab — Do It on Your Lab VPS

ဒီ lab ကို $1 lab VPS ပေါ်မှာပဲ လုပ်ပါ။ Production Singapore VPS ပေါ်မှာ မစမ်းပါနဲ့။ Production အတွက် read-only စစ်ဆေးမှုတွေကို နောက်ဆုံးမှာ သီးသန့် ပေးထားတယ်။
အရင်ဆုံး lab VPS ကို SSH နဲ့ ဝင်ပါ။
```bash
ssh user@203.0.113.10
```
ဝင်လို့ရရင် prompt ပြောင်းသွားတာ မြင်ရမယ်။ နောက်တစ်ဆင့်က ဖွင့်ထားတဲ့ port တွေ စစ်တာဖြစ်တယ်။
```bash
sudo ss -tulpn
```
Listening port စာရင်း ထွက်လာမယ်။ ကိုယ်မသိတဲ့ port ပါနေရင် အဲဒါက မသုံးတော့တဲ့ service ဖြစ်နိုင်တယ်၊ attack surface စာရင်းထဲ ထည့်မှတ်ပါ။
နောက်တစ်ဆင့် firewall အခြေအနေ ကြည့်ပါ။
```bash
sudo ufw status verbose
```
Ufw inactive လို့ ပြရင် firewall မဖွင့်ထားသေးဘူးဆိုတဲ့ အဓိပ္ပါယ်ဖြစ်တယ်။ Lab ပေါ်မှာ SSH port ကို အရင် allow လုပ်ပြီးမှ enable လုပ်ပါ၊ မဟုတ်ရင် ကိုယ့်ကိုယ်ကို lock out ဖြစ်သွားမယ်။
```bash
sudo ufw allow OpenSSH
```
Allow rule ထည့်ပြီးကြောင်း message ထွက်လာမယ်။ ပြီးမှ enable လုပ်ပါ။
```bash
sudo ufw enable
```
ဆက်လုပ်မလား မေးရင် y နှိပ်ပါ။ SSH connection မပြတ်သွားတာ သေချာအောင် terminal အသစ်တစ်ခုကနေ ပြန်ဝင်ကြည့်ပါ။
နောက်တစ်ဆင့်က SSH config စစ်တာဖြစ်တယ်။
```bash
sudo grep -E 'PasswordAuthentication|PermitRootLogin' /etc/ssh/sshd_config
```
PasswordAuthentication yes လို့ ပြရင် password နဲ့ ဝင်လို့ရနေသေးတယ်ဆိုတဲ့ အဓိပ္ပါယ်ဖြစ်တယ်။ Lab ပေါ်မှာ key-only ပြောင်းစမ်းကြည့်ပါ၊ ဒါပေမယ့် key အလုပ်လုပ်တာ သေချာမှ ပြောင်းပါ။
နောက်တစ်ဆင့်က dependency scanning စမ်းတာဖြစ်တယ်။ Docker ရှိရင် image တစ်ခုကို scan ကြည့်ပါ။
```bash
docker scout cves example.com/myapp:latest
```
Docker Scout မရှိရင် Trivy ကို သုံးလို့ရတယ်။
```bash
trivy image example.com/myapp:latest
```
CVE စာရင်း severity အလိုက် ထွက်လာမယ်။ Critical နဲ့ high တွေကို အရင် ကြည့်ပြီး base image update လုပ်ရင် ပျောက်သွားလား စမ်းပါ။
နောက်တစ်ဆင့်က seccomp profile ကြည့်တာဖြစ်တယ်။
```bash
docker info --format '{{.SecurityOptions}}'
```
Seccomp profile default သုံးနေကြောင်း ပြရင် container တွေက default profile အောက်မှာ run နေတယ်ဆိုတဲ့ အဓိပ္ပါယ်ဖြစ်တယ်။
AppArmor အခြေအနေ စစ်ကြည့်ပါ။
```bash
sudo aa-status
```
Profile ဘယ်နှခု enforce mode မှာ ရှိလဲ ပြလာမယ်။ Seccomp က syscall ကို ထိန်းပြီး AppArmor က file access ကို ထိန်းတယ်ဆိုတဲ့ ကွာခြားချက်ကို ဒီမှာ လက်တွေ့ မြင်ရတယ်။
နောက်ဆုံးအဆင့်အနေနဲ့ ကိုယ့် app ကို ဖျက်ဆီးကြည့်ပါ။ Lab ပေါ်မှာ run နေတဲ့ test app တစ်ခုကို token မပါဘဲ ခေါ်ကြည့်ပါ။
```bash
curl -i http://203.0.113.10:8080/admin
```
401 ဒါမှမဟုတ် 403 ပြန်လာရင် ကောင်းတယ်။ 200 ပြန်လာရင် authentication မရှိဘူးဆိုတဲ့ အဓိပ္ပါယ်ဖြစ်ပြီး အဲဒါက ကိုယ်အရင် တွေ့လိုက်တဲ့ vulnerability ဖြစ်တယ်။
Production အတွက် read-only variant အနေနဲ့ ဒါတွေကိုပဲ ကြည့်ပါ၊ ဘာမှ မပြောင်းပါနဲ့။ Listening port စာရင်း၊ firewall status၊ SSH config၊ certificate သက်တမ်း ကုန်မယ့်ရက်တွေ ဖြစ်တယ်။ ပြောင်းဖို့ လိုတာတွေ့ရင် စာရင်းချပြီး lab မှာ အရင် စမ်းပြီးမှ production မှာ လုပ်ပါ။

## Exam — Think Like Harry

မေးခွန်း ၁ — ကျောင်းသား record system တစ်ခုမှာ ဆရာတွေက URL ထဲက student ID ကို ပြောင်းလိုက်ရုံနဲ့ တခြားအတန်းက ကျောင်းသား record ကို ကြည့်လို့ရနေတယ်။ ဒါက ဘယ်အလွှာရဲ့ ပြဿနာလဲ၊ ဘယ်လို ပြင်မလဲ။
<details><summary>Answer guidance</summary>
ဒါက development အလွှာနဲ့ design အလွှာရဲ့ ပြဿနာဖြစ်တယ်။ Authentication ရှိပေမယ့် authorization မရှိဘူး။ Login ဝင်ထားတာ မှန်ပေမယ့် ဒီ record ကို ကြည့်ခွင့် ရှိမရှိ မစစ်ထားဘူး။ ပြင်နည်းက server ဘက်မှာ request တိုင်းအတွက် ownership ဒါမှမဟုတ် role စစ်တာဖြစ်တယ်၊ client ဘက်မှာ ဝှက်ထားရုံနဲ့ မလုံလောက်ဘူး။
</details>

မေးခွန်း ၂ — Dependency တစ်ခုမှာ critical CVE ကြေညာလိုက်တယ်။ ကိုယ့် app က အဲဒီ library ရဲ့ ထိခိုက်တဲ့ function ကို မသုံးဘူးလို့ ထင်တယ်။ ဘာလုပ်မလဲ။
<details><summary>Answer guidance</summary>
ထင်တာနဲ့ မလုံလောက်ဘူး။ SBOM နဲ့ dependency tree ကို စစ်ပြီး transitive dependency အဖြစ် ပါနေလား ကြည့်ရမယ်။ သေချာမသိရင် patch version ကို တင်တာက အလုံခြုံဆုံး ဖြစ်တယ်။ မနေ့က clean ဖြစ်တာက ဒီနေ့ အာမ မခံဘူးဆိုတဲ့ Harry ရဲ့ အချက်ကို သတိရပါ။
</details>

မေးခွန်း ၃ — Container တစ်ခုကို seccomp profile တင်းတင်းကျပ်ကျပ် ချလိုက်တော့ CNI agent pod က အလုပ်မလုပ်တော့ဘူး။ ဘာဖြစ်တာလဲ၊ ဘယ်လို ဆုံးဖြတ်မလဲ။
<details><summary>Answer guidance</summary>
CNI agent က bpf၊ clone၊ perf_event_open စတဲ့ high-risk syscall တွေကို တကယ် လိုအပ်တယ်။ Policy ကို workload အလိုက် ညှိရတယ်။ App pod တွေအတွက် တင်းကျပ်တဲ့ profile ထားပြီး infrastructure agent တွေအတွက် သီးသန့် profile ရေးရတယ်။ Security ကို လျှော့တာမဟုတ်ဘူး၊ ဘယ်သူက ဘာလိုအပ်လဲ တိတိကျကျ သတ်မှတ်တာဖြစ်တယ်။
</details>

မေးခွန်း ၄ — VPN origin server ကို Cloudflare နောက်မှာ ဝှက်ထားပေမယ့် attacker က origin IP ကို သိသွားပြီး တိုက်ရိုက် တိုက်နေတယ်။ ဘယ်အလွှာတွေ ကျသွားတာလဲ၊ ဘယ်လို ကာမလဲ။
<details><summary>Answer guidance</summary>
Network အလွှာမှာ origin က public ဖြစ်နေတာ ပြဿနာဖြစ်တယ်။ Firewall မှာ Cloudflare IP range ကလွဲပြီး ပိတ်တာ၊ ဒါမှမဟုတ် Cloudflare Tunnel သုံးပြီး inbound port လုံးဝ မဖွင့်တာက အဖြေဖြစ်တယ်။ Transport အလွှာမှာ origin က request က Cloudflare က လာတာ ဟုတ်မဟုတ် shared secret ဒါမှမဟုတ် mTLS နဲ့ စစ်နိုင်ရင် နောက်တစ်လွှာ ကာကွယ်မှု ရတယ်။
</details>

မေးခွန်း ၅ — Team က security review ကို release မတိုင်ခင် နောက်ဆုံးအဆင့်မှာ လုပ်ဖို့ စီစဉ်ထားတယ်။ Harry က ဘာပြောမလဲ။
<details><summary>Answer guidance</summary>
Shift left လုပ်ဖို့ ပြောမယ်။ နောက်ဆုံးအဆင့်မှာ design အားနည်းချက် တွေ့ရင် sprint တစ်ခုစာ ပြန်သွားရတယ်။ Review ကို design အဆင့်ကနေ စပြီး CI မှာ scanning အလိုအလျောက် ထည့်တာ၊ code review ကို အကြောင်း ၁၅၀ အောက် ထားတာတွေက ကုန်ကျစရိတ်ကို စောစော ပေးပြီး နောက်ပိုင်း ကြီးကြီးမားမား မပေးရအောင် လုပ်တာဖြစ်တယ်။
</details>

## Checklist

- [ ] Five-layer checklist ကို ကိုယ့် system တစ်ခုအတွက် ဖြည့်ကြည့်ပြီးပြီ
- [ ] Input validation နဲ့ parameterized query ကို code ထဲမှာ စစ်ပြီးပြီ
- [ ] Secret တွေ code၊ log၊ Git history ထဲ မရှိတာ သေချာပြီ
- [ ] CI မှာ dependency CVE scanning ထည့်ထားပြီး schedule နဲ့ run နေတယ်
- [ ] ကိုယ့် app ကို token မပါဘဲ၊ input အထူးအဆန်းတွေနဲ့ ဖျက်ဆီးကြည့်ပြီးပြီ
- [ ] မသုံးတော့တဲ့ port၊ service၊ library တွေ စာရင်းချပြီး ဖယ်ပြီးပြီ
- [ ] Service အချင်းချင်း traffic က encrypt ဖြစ်ပြီး identity စစ်နိုင်တယ်
- [ ] Patch တင်တဲ့ လုပ်ငန်းစဉ် ရှိပြီး certificate သက်တမ်း စောင့်ကြည့်နေတယ်

## Sources and Further Reading

- Harry Yan — [Security practices for junior developers](https://harryyan.uk/article2.html)
- Harry Yan — [Destroy your own app](https://harryyan.uk/article40.html)
- Harry Yan — [Pegasus spyware](https://harryyan.uk/article31.html)
- Harry Yan — [Seccomp security](https://harryyan.uk/article60.html)
- Harry Yan — [mTLS and service mesh](https://harryyan.uk/article5.html)
- Harry Yan — [The Journey to DevOps (book)](https://leanpub.com/thejourneytodevops)
