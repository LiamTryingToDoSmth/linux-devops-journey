# Module 3 — How the Web Really Works

> Harry Yan Track · Module 3 of 18 · Sources: Harry Yan blog [article 13](https://harryyan.uk/article13.html), [article 20](https://harryyan.uk/article20.html), [article 36](https://harryyan.uk/article36.html), [article 37](https://harryyan.uk/article37.html), [article 14](https://harryyan.uk/article14.html), [article 23](https://harryyan.uk/article23.html), [article 21](https://harryyan.uk/article21.html) · Extension material marked where blog doesn't cover.

## Why This Module Exists

"Web app ဆိုတာ ဘာလဲ" လို့ မေးရင် လူအများစုက framework နာမည်တွေနဲ့ ဖြေတယ် — React, Laravel, Spring။ Harry ရဲ့ အဖြေက အဲဒီထက် အများကြီး ရိုးရှင်းပြီး အများကြီး နက်နဲတယ်။ Web app ဆိုတာ web traffic ကို လက်ခံနိုင်တဲ့ app ပဲ။ ဒါပဲ။ ကျန်တာအားလုံးက အသေးစိတ်တွေပဲ။

ဒီအမြင်က ဘာလို့ အရေးကြီးတာလဲ။ Framework နဲ့ စဉ်းစားရင် framework ပြောင်းတိုင်း အစက ပြန်သင်ရတယ်။ Mechanism နဲ့ စဉ်းစားရင် — socket, HTTP parsing, payload handling, concurrency — ဘယ် stack မှာမဆို တူညီတဲ့ အခြေခံတွေကို မြင်တယ်။ Go binary ဖြစ်ဖြစ်၊ Node.js runtime ဖြစ်ဖြစ်၊ Tomcat wrapper ဖြစ်ဖြစ်၊ PHP-FPM ဖြစ်ဖြစ် အောက်ခြေမှာ ဖြစ်နေတာက တူတူပဲ — network ကနေ byte တွေ ရောက်လာတယ်၊ program က ဖတ်တယ်၊ byte တွေ ပြန်ပို့တယ်။

William အတွက် ဒါက နေ့တိုင်း အလုပ်နဲ့ တိုက်ရိုက် ဆိုင်တယ်။ မင်းရဲ့ VPN subscription service က Cloudflare Workers နောက်မှာ ရှိတယ်၊ 3x-ui panel က web UI ရှိတယ်၊ school admin system တွေက web-based ဖြစ်တယ်။ "Web app က နှေးတယ်"၊ "502 Bad Gateway တက်တယ်"၊ "panel ဝင်လို့မရဘူး" ဆိုတဲ့ ပြဿနာတွေကို ဖြေရှင်းဖို့ framework knowledge မလိုဘူး — request တစ်ခု ဘယ်လမ်းကြောင်းက သွားပြီး ဘယ်နေရာမှာ ရပ်သွားလဲ ဆိုတာ မြင်နိုင်ဖို့ပဲ လိုတယ်။ ဒီ module က အဲဒီမြေပုံကို ပေးမယ်။

## How Harry Sees It

Harry ရဲ့ web အမြင် framework က အချက်ငါးချက်ပါ။

**1. A web app is just an app that accepts web traffic.** အနည်းဆုံး TCP socket configuration, HTTP parsing, payload handling လိုတယ်။ Concurrency ထည့်ရင် ပိုကောင်းတယ်။ ဒါတွေကို developer ကိုယ်တိုင် ထပ်ခါထပ်ခါ ရေးနေစရာ မလိုဘူး — standard library, runtime, ဒါမှမဟုတ် wrapper က လုပ်ပေးတယ်။

**2. Code is just text until something runs it.** ကိုယ်ရေးလိုက်တဲ့ code က သူ့ဘာသူနဲ့ဆိုရင် စာလုံးတွေသက်သက်ပဲ။ Compiler, interpreter, JIT ဆိုတဲ့ ကြားခံ program တွေက အဲဒီစာလုံးတွေကို machine instruction ဖြစ်အောင် ပြောင်းပေးတယ်။ ဘယ်လိုပဲ လုပ်လုပ် ရည်ရွယ်ချက်က data ကို သယ်တာ၊ ကိုင်တွယ်တာ၊ ဖတ်တာပဲ။

**3. Do not split frontend and backend too early.** Beginner ဘဝမှာ "frontend လား backend လား" လို့ မခွဲပါနဲ့။ Browser ရဲ့ feature သုံးခုကို အရင် နားလည်ပါ၊ ပြီးမှ ကိုယ်ကြိုက်တာ ရွေးပါ။

**4. Declarative over imperative for UI.** "ဘယ်လို လုပ်ရမလဲ" (imperative) အစား "ဘာဖြစ်ချင်တာလဲ" (declarative) လို့ ပြောတဲ့ ပုံစံက complex UI မှာ ပိုထိန်းရလွယ်တယ်။ ဒါက React ရဲ့ အနှစ်ချုပ်ပဲ၊ နောက်ပိုင်းမှာ Kubernetes YAML, Terraform အထိ ဆက်စပ်သွားတယ်။

**5. Write code your future self can read.** Code က မရေးဖြစ်တာ ကြာရင် မေ့သွားတယ်။ Function သေးသေးရေး၊ နာမည်ကောင်းကောင်းပေး၊ constant သုံး၊ comment ရေးပါ။ ဒါက ကိုယ့်ကိုယ်ကို ကယ်တဲ့ အလေ့အထပဲ။

## Theory in Depth

### Anatomy of a Web App: Four Ways to Accept Traffic

Article 13 က web app တည်ဆောက်ပုံ လေးမျိုးကို ခွဲပြတယ်။ အဓိက မေးခွန်းက — **web serving code က ဘယ်မှာ နေလဲ။**

**ပုံစံ 1 — Binary ကိုယ်တိုင်က web server (Go, Rust)။** Language level မှာ networking support ကောင်းကောင်း ပါပြီးသားဆိုရင် standard library ပဲ သုံးလို့ရတယ်။ Compile လုပ်ပြီး ရလာတဲ့ binary ကိုယ်တိုင်က web server ပဲ။ Socket ဆီ request ရောက်လာတာနဲ့ CPU ကို ဘယ် bit sequence တွေ run ခိုင်းမလဲ ဆိုတာလောက် ရိုးရှင်းတယ်။ Rust လည်း crate တွေ သုံးပြီး ဒီပုံစံပဲ ထွက်တယ်။ Deploy လုပ်ရတာ အလွယ်ဆုံး — file တစ်ခု copy ကူးပြီး run ရုံပဲ။

**ပုံစံ 2 — Runtime က web server (Node.js)။** App ထဲမှာ web serving code မပါချင်ရင် web serving လုပ်နိုင်တဲ့ runtime ရှိရမယ်။ Node.js က JavaScript runtime ကိုယ်တိုင်က HTTP server ပါပြီးသား ဖြစ်လို့ integrate လုပ်ပြီးသား ဖြစ်နေတယ်။

**ပုံစံ 3 — Wrapper/manager က traffic လက်ခံပြီး app ကို ခေါ်ပေးတာ (Tomcat, uvicorn)။** Runtime က web serving မပါရင် သီးသန့် manager/wrapper ရေးထားလို့ရတယ်။ Wrapper က app ကို ငုံထားပြီး web traffic လက်ခံတယ်၊ ပြီးရင် traffic handle လုပ်မယ့် code ကို မှန်အောင် ခေါ်ပေးတယ်။ Java မှာ Tomcat, JBoss က ဒီလိုလုပ်တယ်။ Python မှာ app ကို ASGI spec အတိုင်း ရေးထားရင် uvicorn လို wrapper က context နဲ့ payload တွေကို မှန်အောင် လက်ဆင့်ကမ်းပေးတယ်။

**ပုံစံ 4 — Web server က interpreter ကို ခေါ်တာ (PHP + nginx/Apache)။** Traffic ကို တောက်လျှောက် စောင့်ဖို့ runtime မရှိရင်တောင် ဘယ် file ကို run ပေးရမလဲ ပြောပြနိုင်ရင် ရပြီ။ nginx/Apache က traffic လက်ခံတယ်၊ PHP interpreter သုံးပြီး လိုအပ်တဲ့ file (ဥပမာ `index.php`) ကို run တယ်၊ stdout က ပြန်လာတဲ့ ရလဒ်ကို client ဆီ ပြန် dump လုပ်တယ်။ ပို efficient ဖြစ်ဖို့ ကြားထဲမှာ manager ထားလိုက်ရင် lifecycle management ပါ ရသွားတယ် — php-fpm နဲ့ FastCGI က ဒီပုံစံပဲ။

ဒီလေးမျိုးလုံးမှာ ဘုံအချက်က — TCP socket တစ်ခုမှာ နားထောင်နေတယ်၊ HTTP request ကို parse လုပ်တယ်၊ application logic ကို ခေါ်တယ်၊ HTTP response ပြန်ပို့တယ်။ ကွာခြားချက်က အဲဒီအလုပ်တွေကို ဘယ်သူ လုပ်လဲ ဆိုတာပဲ။ ပြဿနာ ရှာတဲ့အခါ ဒီမြေပုံက အရေးကြီးတယ် — 502 error တက်ရင် web server (nginx) က အလုပ်လုပ်နေပေမယ့် နောက်က app (php-fpm, uvicorn, Node) က မဖြေတာ။ 404 ဆိုရင် app က ဖြေနေပေမယ့် route မရှိတာ။ Connection refused ဆိုရင် socket မှာ ဘယ်သူမှ နားမထောင်နေတာ။

### Code, Compilers, Interpreters, and Data

Article 20 က ပိုနက်တဲ့ အချက်ကို ပြောတယ်။ Code ဆိုတာ စာလုံးတွေသက်သက်ပဲ — ကြားခံ program မရှိရင် သာမန် file တစ်ခုထက် မပိုဘူး။

- **Compiled language (C, Go, Rust)** — compiler က code ကို binary format ဖြစ်အောင် တစ်ခါတည်း ပြောင်းတယ်။ Run တဲ့အခါ CPU က တိုက်ရိုက် execute လုပ်တယ်။ မြန်တယ်၊ ဒါပေမယ့် platform တစ်ခုချင်းစီအတွက် သီးသန့် compile လုပ်ရတယ်။
- **Interpreted language (ရှေး JavaScript, PHP, scripting language တွေ)** — interpreter က run တဲ့အချိန်မှာ စာလုံးတွေကို ဖတ်ပြီး precompiled low-level routine တွေကို ခေါ်သုံးတယ်။ ကြားက စကားပြန်ထားသလိုပဲ။ နှေးပေမယ့် ပြောင်းလွယ်ပြင်လွယ်တယ်။
- **Hybrid (Java, C#, Python, modern JavaScript)** — အရင် bytecode ထုတ်တယ်၊ ဒါမှမဟုတ် JIT (Just-In-Time) compilation သုံးပြီး run နေရင်းနဲ့ အသုံးများတဲ့ code ကို machine code ပြောင်းတယ်။ မြန်နှုန်းနဲ့ ပြောင်းလွယ်မှုကြား အလယ်အလတ်။

အဓိက အချက်က — ဘယ်လိုပဲ လုပ်လုပ်၊ ဘယ်လောက် ရှုပ်ထွေးတဲ့ program ဖြစ်ဖြစ် ရည်ရွယ်ချက်က **data သယ်တာ၊ data ကိုင်တွယ်တာ၊ data ဖတ်တာ** ပဲ။ Data ကို ဘယ်လို လက်ခံမလဲ ဆိုတာက program အမျိုးအစားကို သတ်မှတ်တယ် — GUI screen ပေါ်က ခလုတ်လား၊ process signal လား၊ network ပေါ်က socket လား။ Network ပေါ်က data ကို OS ကနေတဆင့် ဖတ်ပြီး user သုံးနိုင်အောင် ဆောက်ထားတဲ့ program က web app ပဲ။

ဒီနေရာမှာ API နဲ့ protocol ကို ခွဲသိရမယ် — **API** ဆိုတာ network ပေါ်က ပို့လိုက်တဲ့ data က ဘယ်လိုပုံ၊ ဘယ် structure၊ ဘယ် information တွေ ပါရမလဲ ဆိုတဲ့ သတ်မှတ်ချက်။ **HTTP** ဆိုတာ data ပေးပို့ရာမှာ နှစ်ဖက်လုံး နားလည်နိုင်မယ့် လုပ်ထုံးတွေကို ကြိုသတ်မှတ်ထားတဲ့ protocol။ **RESTful API** ဆိုတာ data structure နဲ့ communication point တွေကို သတ်မှတ်ပုံတွေထဲက စတိုင်တစ်ခု။

Harry ရဲ့ ခန့်မှန်းချက်အရ application developer တစ်ယောက်ရဲ့ အလုပ်က 70% လောက်က data transformation/manipulation logic ကို ကိုင်တွယ်ရတာဖြစ်ပြီး 30% လောက်က security နဲ့ technical concern (database, authentication, authorization, logging, metric) ဖြစ်တယ်။ DevOps engineer အတွက် ဒီအချိုးက ပြောင်းပြန် နီးပါးပဲ — ဒါပေမယ့် 70% ကို နားလည်မှ 30% ကို ကောင်းကောင်း လုပ်နိုင်မယ်။ Web application ဆိုတာ application တွေပါပဲ၊ ဘယ်သူမဆို တည်ဆောက်နိုင်တယ်၊ ဘာမှော်မှ မရှိဘူး — functionality တွေကို တစ်ဆင့်ပြီးတစ်ဆင့် ချိတ်ဆက်သွားရုံပဲ။

### The Browser's Three Features

Article 36 က beginner တွေအတွက် web development ကို ခွဲပြတယ်။ Website/web app ရေးတယ်ဆိုတာ browser ထဲမှာ သုံးရတဲ့ software တည်ဆောက်တာပဲ။ Browser မှာ အဓိက feature သုံးခု ရှိတယ်။

**Feature 1 — HTML/CSS ကို ဖတ်ပြီး UI ဆောက်နိုင်တာ။** HTML က UI element တွေကို စာနဲ့ ချရေးပြထားတဲ့ format တစ်မျိုး။ HTML ချည်းသက်သက်က plain ဆန်လို့ UI အလှဆင်ဖို့ CSS ကို browser က နားလည်တယ်။

**Feature 2 — HTTP client ပါတာ။** Browser က ဒီ software ကို သုံးပြီး server ဆီက HTML, CSS file တွေ လှမ်းတောင်းတယ်။ ရလာတဲ့ file တွေကို ဖတ်ပြီး UI ဆောက်ပြီး user ကို ပြတယ်။ မှတ်သင့်တာက web app တွေက browser နဲ့ အတူ ပါမလာဘူး — Chrome install လိုက်တာနဲ့ Facebook, YouTube တစ်ခါတည်း ပါမလာဘူး။ သုံးမယ်ဆိုမှ server ဆီက file တွေ လှမ်းယူပြီး ဖွင့်ရတာ။

**Feature 3 — JavaScript engine ပါတာ။** HTML/CSS ပဲဆိုရင် interactivity က အတိုင်းအတာတစ်ခုအထိပဲ ရှိမယ်။ Web page က တကယ့် application လို အလုပ်လုပ်နိုင်ဖို့ JavaScript code သုံးပြီး HTML/CSS ကို ထိန်းချုပ်ရတယ်။

ဒီသုံးခု နားလည်ရင် frontend/backend ခွဲခြားချက်က ရှင်းသွားတယ် — frontend ဆိုတာ browser ထဲမှာ run တဲ့ code (HTML/CSS/JS)၊ backend ဆိုတာ server ပေါ်မှာ run တဲ့ code။ ကြားထဲက ဆက်သွယ်မှုက HTTP ပဲ။ Harry က beginner တွေကို အစမှာ frontend/backend မခွဲဘဲ သေချာ လေ့လာစေချင်တယ် — နှစ်ဖက်လုံး နားလည်မှ တစ်ဖက်ကို ရွေးတာ မှန်တယ်။

### Declarative UI: From DOM Manipulation to React

Article 37 က modern declarative UI ရဲ့ အစကို ပြောတယ်။

```javascript
document.createElement("h1");
```

Developer တိုင်း ဒီ code တစ်ကြောင်း career တစ်ကွေ့မှာ ရေးဖူးကြမယ်။ ဒါက browser ရဲ့ DOM API အုပ်စုထဲက function တစ်ခု။ Browser က HTML element တွေကို DOM (Document Object Model) ပြောင်းပြီး UI ဆောက်တယ်။ ဒါပေမယ့် DOM API တွေက complex web application တွေ ခေတ်မစားခင် ကာလက သတ်မှတ်ခဲ့တာမို့ ဒီနေ့ dynamic web content era မှာ DOM API နဲ့ page ဆောက်ရတာ အတော် လက်ဝင်လာတယ်။

ပြဿနာက imperative ပုံစံပဲ — "element ဆောက်၊ attribute တပ်၊ child ထည့်၊ event listener ချိတ်၊ data ပြောင်းရင် ဒီနေရာကို ပြင်ရမယ်၊ ဟိုနေရာကိုလည်း ပြင်ရမယ်" ဆိုပြီး အဆင့်တိုင်းကို ကိုယ်တိုင် စီမံရတယ်။ UI ကြီးလာတာနဲ့အမျှ ဘယ်နေရာကို ဘယ်အချိန်မှာ ပြင်ရမလဲ ဆိုတာ ခြေရာခံရ ခက်လာတယ်။ Bug တွေ ဝင်လာတယ် — data က ပြောင်းသွားပေမယ့် UI က မပြောင်းတာ၊ ဒါမှမဟုတ် ပြောင်းပြန်။

ဖြေရှင်းနည်းအဖြစ် library တွေ ထွက်လာတယ်။ Harry က React ကို bias ပေးတယ် — frontend framework တွေထဲမှာ React ရဲ့ minimalistic mindset ကို သဘောကျလို့။ React ရဲ့ ပထမ ခြေလှမ်းက developer တွေကို DOM API နဲ့ signature သိပ်မကွဲတဲ့ React API နဲ့ မိတ်ဆက်ပေးတာပဲ။

```javascript
React.createElement("h2", null, "Hello");
```

ဒီ API က ရိုးရှင်းသလောက် structure ကိုပါ သတ်မှတ်ပေးခဲ့တယ် — ပထမ param က element type, ဒုတိယ param က attribute တွေ, နောက်ထပ် param တွေက children တွေ။ ဒါပေမယ့် React က DOM API ရဲ့ တိုက်ရိုက် အစားထိုးစရာ မဟုတ်ဘူး — `React.createElement` က လက်တွေ့မှာ DOM element ဆောက်တာ မဟုတ်ဘဲ "ဒီလို UI ဖြစ်ချင်တယ်" ဆိုတဲ့ ဖော်ပြချက် (description) တစ်ခုကို ဆောက်တာ။ React က အဲဒီဖော်ပြချက်ကို ယူပြီး လက်ရှိ DOM နဲ့ နှိုင်းယှဉ်၊ ကွာခြားတဲ့ အပိုင်းကိုပဲ ပြင်တယ်။

ဒါက **declarative** သဘောတရားပဲ — "ဘယ်လို လုပ်ရမလဲ" ကို မပြောဘဲ "ဘာဖြစ်ချင်တာလဲ" ကိုပဲ ပြောတယ်။ ဒီ concept က web UI မှာပဲ ရပ်မနေဘူး — Kubernetes YAML က "pod သုံးခု run နေစေချင်တယ်" လို့ ပြောတာ၊ Terraform က "ဒီ infrastructure ရှိစေချင်တယ်" လို့ ပြောတာ။ အားလုံးက declarative ပဲ။ System က လက်ရှိအခြေအနေနဲ့ လိုချင်တဲ့ အခြေအနေကြား ကွာဟချက်ကို တွက်ပြီး ဖြည့်ပေးတယ်။ DevOps engineer အတွက် ဒါက အရေးအကြီးဆုံး concept တွေထဲက တစ်ခုပဲ။

### The PHP Critique: Execution Model Matters

Article 14 မှာ Harry က PHP ကို ဘာလို့ မကြိုက်တာလဲ ရှင်းပြတယ်။ သူက Laravel project 2-3 ခု သုံးဖူးတယ်၊ Laravel ကို သဘောကျပေမယ့် PHP ကို language တစ်ခုအနေနဲ့ မကြိုက်ဘူး။ သူ့ဥပမာအရ PHP က ဟိုနားဒီနား ပေါက်ပြဲနေတာတွေကို တိပ်နဲ့ ကပ်ပြီး ဆက်ထားသလိုပဲတဲ့။

ဒါပေမယ့် မျှတအောင် ပြောရရင် PHP က Rust/Go လို အစကတည်းက application programming အတွက် ရည်ရွယ်ပြီး ရေးခဲ့တာ မဟုတ်ဘူး။ PHP က literal ဆန်တယ် — client က request ရောက်လာရင် ဘာလုပ်မလဲ ဆိုတဲ့ code ကို C နဲ့ ရေးပြီး compile ထားလို့ရပေမယ့် C က productivity မကောင်းဘူး၊ code အပြောင်းအလဲ hot swap မရဘူး။ ဒါကြောင့် ရိုးရှင်းတဲ့ syntax ရေးပြီး interpret လုပ်ပေးနိုင်မယ့် program ကို C နဲ့ ရေးတယ်။ CPU intensive routine တွေ (multibyte string, file IO) ကို C နဲ့ ရေးတယ်။ TCP port ဆီ request ရောက်လာရင် web server က PHP interpreter process တစ်ကြောင်း ထုတ်ပြီး လိုအပ်တဲ့ PHP file ကို execute ခိုင်းတယ်။ ပြီးရင် response ကို web server ဆီ ပြန် dump ပြီး interpreter ရဲ့ အလုပ် ပြီးပြီ။

ဒီ execution model ရဲ့ အကျိုးဆက်တွေက —

- **Request တိုင်းမှာ အစက ပြန်စရတယ်။** File တွေကို ပြန်ဖတ်၊ class တွေ ပြန်တင်၊ framework ကို ပြန် bootstrap လုပ်ရတယ်။ ဒါက overhead ဖြစ်တယ်။ (Opcode cache လို ဖြေရှင်းနည်းတွေ ရှိပေမယ့် model ကိုယ်တိုင်က ဒီလိုပဲ။)
- **State သိမ်းဖို့ ခက်တယ်။** Process က request ပြီးတာနဲ့ သေသွားလို့ memory ထဲမှာ state သိမ်းထားလို့ မရဘူး။ Database ဒါမှမဟုတ် Redis လို ပြင်ပ storage လိုတယ်။
- **တစ်ဖက်မှာလည်း အားသာချက် ရှိတယ်။** Request တစ်ခု ပျက်သွားရင် နောက် request ကို မထိဘူး — isolation ကောင်းတယ်။ Code ပြောင်းလိုက်ရင် နောက် request က အသစ်ကို တန်းမြင်တယ် — deploy လွယ်တယ်။ Memory leak က process သေတာနဲ့ ရှင်းသွားတယ်။

သင်ခန်းစာက "PHP မကောင်းဘူး" မဟုတ်ဘူး — **execution model ကို နားလည်မှ performance, scaling, deployment ဆုံးဖြတ်ချက်တွေကို မှန်မှန် ချနိုင်တယ်** ဆိုတာပဲ။ Long-running process (Go, Node, Java) နဲ့ per-request process (PHP) က scaling ပုံစံ ကွာတယ်။ Long-running က connection pool, cache တွေကို memory ထဲ ထားနိုင်ပေမယ့် memory leak က စုပုံလာတယ်။ Per-request က ရှင်းလင်းပေမယ့် overhead များတယ်။ Trade-off ပဲ၊ အဖြေမှန် တစ်ခုတည်း မရှိဘူး။

### Not Forgetting Your Own Code

Article 23 က လက်တွေ့ ပြဿနာတစ်ခုကို ပြောတယ် — code တွေက မရေးဖြစ်တာ ကြာရင် မေ့သွားတယ်။ Function တွေဆိုရင် ရေးတုန်းက ကိုယ်နဲ့ ဘုရားပဲ သိရာက ပြန်ဖတ်ကြည့်တော့ ဘုရားပဲ သိတော့တာမျိုး။ Variable name ဘာလို့ ပေးခဲ့မှန်းတောင် မသိတော့ဘူး။

လျှော့ချဖို့ နည်းလမ်းတွေက —

1. **Function တွေကို တတ်နိုင်သလောက် သေးသေးရေး။** Helper function တွေ ခွဲထုတ်ပါ။ ဥပမာ MySQL DB ထဲ user တစ်ယောက် create လုပ်ချင်တယ်၊ ဒါပေမယ့် အရင် client ပေးတဲ့ အချက်အလက် စုံလား၊ မှန်လား၊ နာမည် တိုလွန်း/ရှည်လွန်းလား စစ်ရမယ်ဆိုရင် အဲဒါတွေကို handler ထဲ ထည့်မရေးနဲ့။ Schema validation pipeline pattern သုံးရင်သုံး၊ မသုံးရင် helper သပ်သပ် ခွဲ။
2. **Variable နာမည်ကို လူဖတ်လို့ နားလည်မယ့်ဟာ ပေး။** System programming ယဉ်ကျေးမှုကြောင့် တစ်လုံးတည်း နာမည်တွေ ပေးတယ်ဆိုရင်တောင် ဘေးက context ကို ဖတ်ပြီး derive လုပ်လို့ရမှ ပေး။ `b, err := bytes.Decode(&src)` ဆိုရင် b က byte stream မှန်း မှန်းလို့ရတယ်။ `b, err := check(a)` ဆိုရင် ဘာသွားမှန်းမလဲ။
3. **Constant တွေ သုံး၊ hardcoded string လျှော့။** မဟုတ်ရင် တစ်ခုခု ပြင်ရမယ်ဆိုလို့ codebase တစ်ခုလုံး လိုက်ပြင်ရမယ်၊ တစ်နေရာရာ ကျန်ခဲ့ရင် ပြဿနာ တက်မယ်။
4. **Comment ရေး။** Documentation ပြန်ထုတ်ရတာ လွယ်တယ်၊ code review ရင်လည်း အဆင်ပြေတယ်။ ကြည့်လိုက်လို့ တစ်ခါတည်း တန်းနားမလည်နိုင်တဲ့ နေရာမှာ ဘာလို့ ဒီလို လုပ်ထားလဲ ဆိုတာကို ရေးထားပါ။

DevOps အတွက် ဒါက config file တွေ၊ shell script တွေ၊ Terraform code တွေမှာပါ အကျုံးဝင်တယ်။ ခြောက်လအကြာမှာ ကိုယ့် script ကို ကိုယ် ပြန်ဖတ်တဲ့အခါ နားလည်နိုင်ဖို့က အရေးကြီးတယ် — အထူးသဖြင့် production ပြဿနာ ဖြစ်နေတဲ့ အချိန်မှာ။

### How a Search Engine Works: The Inverted Index

Article 21 က Google Search Engine ဘယ်လို အလုပ်လုပ်လဲ ရှင်းပြတယ်။ အဓိက အချက်က — search engine ဆိုတာ `SELECT * FROM posts;` မဟုတ်ဘူး။ JDBC driver နဲ့ JavaScript သိရုံနဲ့ search engine ရေးလို့ရတယ် မထင်ပါနဲ့။ နောက်ကွယ်မှာ backend system အကြီးကြီး ရှိတယ်။ အဆင့်တွေက scraping/crawling, processing, indexing, querying ပဲ။

**အဆင့် 1 — Crawling။** Crawler ဆိုတာ bot လေးတွေပဲ။ Web page တွေကို request လုပ်တယ်၊ ရလာတဲ့ page တွေရဲ့ HTML ကို ဖတ်တယ်။ Google မှာ Googlebot ဆိုတဲ့ bot သန်းချီ ရှိတယ်။ Bot တွေက link တွေ ရှာတယ်၊ အဲဒီ link တွေကနေ page အသစ်တွေ ရတယ်၊ အဲဒီကနေ link အသစ်တွေ ထပ်ရတယ်။ တွေ့သမျှ link ကို request ပြီး content ဖတ်တာက crawling ပဲ။

**အဆင့် 2 — Parsing and storing။** Bot က page တစ်ခု ရလာရင် content က parser တွေကို ဖြတ်ရတယ်။ Parser တွေရဲ့ တာဝန်က HTML/CSS/JS ကို ခွဲထုတ်ဖို့ပဲ။ Page က ဘာအကြောင်းလဲ သိရဖို့ title, text, heading, ဓာတ်ပုံတွေကို ဆွဲထုတ်ရတယ်။

**အဆင့် 3 — Indexing (inverted index)။** ဒါက အဓိက အပိုင်းပဲ။ ပုံမှန် database မှာ document တစ်ခုမှာ ဘယ် word တွေ ပါလဲ ဆိုတာ သိမ်းတယ်။ Inverted index က ပြောင်းပြန် — **word တစ်ခုက ဘယ် document တွေမှာ ပါလဲ** ဆိုတာ သိမ်းတယ်။ ဥပမာ "vpn" ဆိုတဲ့ word က document 5, 12, 900 မှာ ပါတယ်လို့ မှတ်ထားတယ်။ Query လာတဲ့အခါ document အားလုံးကို လျှောက်ရှာစရာ မလိုဘဲ index ကနေ တန်းယူရုံပဲ။ ဒါကြောင့် search က millisecond အတွင်း ပြီးတာ။ စာအုပ်နောက်က index လိုပဲ — စာလုံးကို ရှာပြီး စာမျက်နှာ နံပါတ်တွေ ရတယ်၊ စာအုပ်တစ်ခုလုံး ဖတ်စရာ မလိုဘူး။

**အဆင့် 4 — Ranking။** Index က document စာရင်း ပေးပြီးရင် ဘယ်ဟာကို အရင် ပြမလဲ ဆုံးဖြတ်ရတယ်။ Content relevance, page quality, UX metrics (load မြန်လား၊ mobile friendly ဖြစ်လား) စတာတွေကို ကြည့်တယ်။ SEO ဆိုတာ ဒီနေရာမှာ စကားပြောတာပဲ — search engine ရဲ့ content metric တွေနဲ့ ကိုက်ရင် ထိပ်ဆုံးက ပြခံရနိုင်ချေ များတယ်။

**အဆင့် 5 — Querying။** User က "လန်ဒန်ရဲ့ အကောင်းဆုံး ပီဇာဆိုင်" လို့ ရှာလိုက်ရင် querying backend က အဲဒီ term ကို keyword တွေ ခွဲပစ်တယ် (လန်ဒန်၊ အကောင်းဆုံး၊ ပီဇာဆိုင်)၊ စာလုံးပေါင်း စစ်တယ်၊ intent စစ်တယ်၊ index ထဲ ရှာတယ်၊ ရလာတာတွေကို rank စီတယ်၊ user ဆီ ပြန်ပို့တယ်။ ဒါအားလုံးကို millisecond အတွင်း ပြီးအောင် လုပ်နိုင်တယ်။

အသေးစိတ် feature တွေ အများကြီး ရှိသေးတယ် — ဓာတ်ပုံ/ဗီဒီယိုကို metadata သပ်သပ် ခွဲသိမ်းတာ၊ လူရှာများတဲ့ term တွေအတွက် autocomplete၊ ads အတွက် သပ်သပ် pool မှာ rank စီတာ။ Harry ရဲ့ အကြံပေးချက်က — စိတ်ဝင်စားရင် pipeline ထဲက crawler က စပြီး C++ ဒါမှမဟုတ် Rust နဲ့ ရေးကြည့်ပါ။

DevOps ဆက်စပ်မှု — log search (Elasticsearch, Loki) က inverted index သဘောတရားကိုပဲ သုံးတာ။ Log line တွေကို index လုပ်ထားလို့ ရှာတာ မြန်တာ။ Index မရှိတဲ့ log file ကို grep လုပ်ရင် linear search ဖြစ်ပြီး နှေးတယ် — Module 2 က binary search နဲ့ ဆက်စပ်သွားပြီ။

### The HTTP Lifecycle at Byte Level (Extension — beyond Harry's blog)

Harry က HTTP ကို protocol အနေနဲ့ မိတ်ဆက်သွားပေမယ့် byte level အသေးစိတ်ကို မသွားဘူး။ ဒီ section က gap-fill ပါ။

Browser က `https://example.com/` ကို ဖွင့်တဲ့အခါ ဖြစ်ပျက်တာတွေက အစဉ်လိုက် —

1. **DNS lookup** — `example.com` ကို IP address (ဥပမာ 203.0.113.10) ပြောင်းတယ်။ Cache ထဲမှာ ရှိရင် 0ms နီးပါး၊ မရှိရင် 20-100ms ကြာနိုင်တယ်။
2. **TCP handshake** — SYN → SYN-ACK → ACK။ Round trip တစ်ကြိမ် (1 RTT) ကုန်တယ်။ Yangon ကနေ Singapore server ဆိုရင် RTT က 40-60ms လောက် ရှိနိုင်တယ်။
3. **TLS handshake** — TLS 1.3 ဆိုရင် 1 RTT ထပ်ကုန်တယ်။ TLS 1.2 ဆိုရင် 2 RTT။ Certificate စစ်တာ၊ key ညှိတာ ပါဝင်တယ်။
4. **HTTP request ပို့တယ်** — byte အနေနဲ့ ဒီလိုပုံစံပဲ။
5. **Server က response ပြန်ပို့တယ်** — status line, header တွေ, body။
6. **Browser က render လုပ်တယ်** — HTML parse, CSS/JS ထပ်တောင်း၊ layout, paint။

HTTP request ရဲ့ တကယ့် ပုံစံက စာသားသက်သက်ပဲ —

```text
GET /index.html HTTP/1.1
Host: example.com
User-Agent: Mozilla/5.0
Accept: text/html
Connection: keep-alive

```

နောက်ဆုံးမှာ blank line တစ်ကြောင်း ရှိတယ် — ဒါက header ပြီးပြီလို့ ပြောတာ။ Response ကလည်း အလားတူပဲ —

```text
HTTP/1.1 200 OK
Content-Type: text/html
Content-Length: 1256

<html>...</html>
```

Status code တွေကို အုပ်စုလိုက် မှတ်ထားပါ — 2xx အောင်မြင်တယ် (200 OK, 201 Created, 204 No Content), 3xx redirect (301 အမြဲတမ်း ရွှေ့, 302 ယာယီ ရွှေ့, 304 မပြောင်းသေးဘူး cache သုံး), 4xx client အမှား (400 bad request, 401 authentication လိုတယ်, 403 ခွင့်မရှိဘူး, 404 မတွေ့ဘူး, 429 rate limit ကျော်တယ်), 5xx server အမှား (500 internal error, 502 bad gateway — နောက်က app မဖြေဘူး, 503 service unavailable, 504 gateway timeout — နောက်က app နှေးလွန်းတယ်)။

အချိန် တွက်ကြည့်ရင် — DNS 50ms + TCP 50ms + TLS 50ms + request/response 50ms = ပထမ byte ရဖို့ 200ms လောက် ကြာတယ်။ ဒါကြောင့် keep-alive (connection ပြန်သုံး) နဲ့ HTTP/2 multiplexing (connection တစ်ခုတည်းမှာ request များများ) က အရေးကြီးတာ — handshake ကို ထပ်ခါထပ်ခါ မလုပ်ရတော့ဘူး။ Cloudflare က user နဲ့ နီးတဲ့ edge မှာ TLS ကို terminate လုပ်ပေးလို့ RTT လျော့သွားတာလည်း ဒီသဘောတရားပဲ။

### DNS and TLS Handshake Timing (Extension — beyond Harry's blog)

DNS ကို အသေးစိတ် ကြည့်ရအောင်။ Browser cache → OS cache → resolver (ISP ဒါမှမဟုတ် 1.1.1.1/8.8.8.8) → root server → TLD server (.com) → authoritative server (example.com ရဲ့ DNS) ဆိုပြီး အဆင့်ဆင့် သွားတယ်။ ဒါပေမယ့် cache ကြောင့် အများစု အချိန်မှာ resolver cache ကနေပဲ ရတယ်။ TTL (Time To Live) က cache ဘယ်လောက် ကြာကြာ ထားမလဲ သတ်မှတ်တယ် — TTL 300 ဆိုရင် 5 မိနစ်။ DNS record ပြောင်းတဲ့အခါ TTL ကြာရင် user တချို့က IP အဟောင်းဆီ ဆက်သွားနေမယ်။ ဒါကြောင့် migration မလုပ်ခင် TTL ကို ကြိုလျှော့ထားရတာ။

TLS မှာ အရေးကြီးတာက certificate စစ်ဆေးမှုပဲ — certificate က domain နဲ့ ကိုက်လား၊ သက်တမ်း ကုန်နေပြီလား၊ ယုံကြည်ရတဲ့ CA က ထုတ်ပေးတာလား။ တစ်ခုခု မှားရင် browser က သတိပေးချက် ပြတယ်။ Let's Encrypt က အခမဲ့ certificate ပေးပြီး 90 ရက် သက်တမ်း ရှိတယ် — renew လုပ်ဖို့ မေ့ရင် site က ပျက်သွားမယ်။ ဒါကြောင့် certbot auto-renew ကို setup လုပ်ထားရတာ၊ monitoring မှာ certificate expiry ကို စစ်ရတာ။

## Real-Life Cases

**Case 1 — 502 Bad Gateway။** 3x-ui panel ကို ဖွင့်တာ 502 တက်တယ်။ မြေပုံနဲ့ စဉ်းစားရင် — nginx/Cloudflare က အလုပ်လုပ်နေတယ် (မဟုတ်ရင် connection refused ဖြစ်မယ်)၊ ဒါပေမယ့် နောက်က app က မဖြေဘူး။ စစ်ရမှာက panel process run နေလား (`systemctl status`), port မှန်လား၊ log မှာ ဘာပြောလဲ။ Framework knowledge မလိုဘူး — လမ်းကြောင်းကို လိုက်ရုံပဲ။

**Case 2 — Cloudflare Workers subscription service။** မင်းရဲ့ subscription frontend က Vercel rewrite ကနေ Singapore VPS ဆီ proxy လုပ်တယ်။ ဒါက ပုံစံ 3 (wrapper/proxy) ပဲ — traffic ကို လက်ခံပြီး နောက်က service ဆီ လက်ဆင့်ကမ်းတာ။ နှေးရင် ဘယ်အဆင့်မှာ နှေးလဲ တိုင်းရမယ် — edge ကနေ origin အထိ RTT လား၊ origin ကိုယ်တိုင်က နှေးတာလား။

**Case 3 — School system မှာ code မေ့တာ။** ခြောက်လအကြာမှာ timetable logic ကို ပြင်ရတဲ့အခါ ကိုယ်ရေးခဲ့တဲ့ code ကို ကိုယ် နားမလည်တော့ဘူး။ Article 23 ရဲ့ သင်ခန်းစာ — function သေးသေး၊ နာမည်ကောင်းကောင်း၊ comment ရှိခဲ့ရင် ဒီပြဿနာ မဖြစ်ဘူး။ အခုကစပြီး ရေးတဲ့ code တိုင်းမှာ အဲဒီအလေ့အထကို ထည့်ပါ။

**Case 4 — Log ရှာတာ နှေးတာ။** VPN server log က 2 GB ရှိပြီး grep က တစ်မိနစ် ကြာတယ်။ Inverted index သဘောတရားကို နားလည်ရင် ဖြေရှင်းနည်းက ရှင်းတယ် — log တွေကို index လုပ်ထားတဲ့ system (Loki/Elasticsearch) ထဲ ထည့်တာ၊ ဒါမှမဟုတ် အနည်းဆုံး log rotation နဲ့ file သေးအောင် လုပ်တာ။

## What Would Harry Ask Here?

1. ဒီ web app မှာ web serving code က ဘယ်မှာ နေလဲ — binary ထဲမှာလား၊ runtime မှာလား၊ wrapper မှာလား၊ interpreter မှာလား။
2. Error က ဘယ်အဆင့်မှာ ဖြစ်တာလဲ — DNS လား၊ TCP လား၊ TLS လား၊ HTTP လား၊ application လား။ Status code က ဘာပြောလဲ။
3. ဒီ UI code က imperative လား declarative လား။ Data ပြောင်းရင် UI က သူ့ဘာသူ လိုက်ပြောင်းလား၊ လက်နဲ့ ပြင်ရလား။
4. ဒီ language ရဲ့ execution model က ဘာလဲ — long-running process လား၊ per-request process လား။ Scaling ကို ဘယ်လို ထိခိုက်မလဲ။
5. ဒီ code ကို ခြောက်လအကြာမှာ ငါ ပြန်ဖတ်ရင် နားလည်မလား။ Function က ကြီးလွန်းနေလား၊ နာမည်တွေက ရှင်းလား။
6. ဒီရှာဖွေမှုမှာ index ရှိလား၊ linear scan လုပ်နေတာလား။ Data ကြီးလာရင် ဘာဖြစ်မလဲ။
7. Frontend/backend ကို အစောကြီး ခွဲလိုက်မိပြီလား။ နှစ်ဖက်လုံးရဲ့ အခြေခံကို နားလည်ပြီးပြီလား။
8. ဒီ program က data ကို ဘယ်လို လက်ခံလဲ၊ ဘယ်လို ကိုင်တွယ်လဲ၊ ဘယ်လို ပြန်ထုတ်လဲ။ အဲဒီသုံးခု ရှင်းရင် program က ရှင်းတယ်။

## Lab — Do It on Your Lab VPS

Lab VPS ပေါ်မှာပဲ လုပ်ပါ။ Production က read-only ပဲ — curl နဲ့ ကြည့်ရုံပဲ ကြည့်ရမယ်။

**အဆင့် 1 — Lab VPS ထဲ ဝင်ပါ။** (`203.0.113.10` က ဥပမာ IP ပါ။)

```bash
ssh user@203.0.113.10
```

Expected output — prompt ပေါ်လာမယ်၊ ဥပမာ `user@lab:~$`။

**အဆင့် 2 — HTTP request ကို byte အနေနဲ့ ကိုယ်တိုင် ပို့ကြည့်ပါ။** `nc` (netcat) နဲ့ raw TCP connection ဖွင့်ပြီး HTTP request ကို လက်နဲ့ ရိုက်ပို့မယ်။

```bash
printf 'GET / HTTP/1.1\r\nHost: example.com\r\nConnection: close\r\n\r\n' | nc example.com 80 | head -20
```

Expected output — `HTTP/1.1 200 OK` နဲ့ စတဲ့ response header တွေ ပေါ်လာမယ်။ ဒါက browser လုပ်နေတဲ့ အလုပ်ရဲ့ အနှစ်ချုပ်ပဲ — စာသား ပို့တယ်၊ စာသား ပြန်ရတယ်။ `nc` မရှိရင် `sudo apt install -y netcat-openbsd` run ပါ။

**အဆင့် 3 — curl နဲ့ timing အသေးစိတ် ကြည့်ပါ။**

```bash
curl -o /dev/null -s -w 'DNS: %{time_namelookup}s\nTCP: %{time_connect}s\nTLS: %{time_appconnect}s\nFirst byte: %{time_starttransfer}s\nTotal: %{time_total}s\n' https://example.com/
```

Expected output — အဆင့်တိုင်းရဲ့ အချိန် ပေါ်လာမယ်၊ ဥပမာ DNS 0.02s, TCP 0.08s, TLS 0.15s, First byte 0.22s, Total 0.23s။ ဘယ်အဆင့်မှာ အချိန် အများဆုံး ကုန်လဲ သတိထားပါ။

**အဆင့် 4 — DNS lookup ကို ကိုယ်တိုင် ကြည့်ပါ။**

```bash
dig example.com +short
```

Expected output — IP address တစ်ခု ဒါမှမဟုတ် တစ်ခုထက်ပို ပေါ်လာမယ်၊ ဥပမာ `93.184.215.14`။ `dig` မရှိရင် `sudo apt install -y dnsutils` run ပါ။ TTL ကြည့်ချင်ရင် `dig example.com` လို့ အပြည့်အစုံ run ပြီး ANSWER SECTION ထဲက နံပါတ်ကို ကြည့်ပါ။

**အဆင့် 5 — ကိုယ်ပိုင် web server အသေးစား run ကြည့်ပါ။** Python ရဲ့ built-in server က ပုံစံ 2 (runtime) ရဲ့ ဥပမာပဲ။

```bash
mkdir -p ~/web-lab && cd ~/web-lab && echo '<h1>Hello from lab</h1>' > index.html && python3 -m http.server 8080 &
```

Expected output — `Serving HTTP on 0.0.0.0 port 8080` ပေါ်လာပြီး background မှာ run နေမယ်။

**အဆင့် 6 — ကိုယ့် server ကို request ပို့ကြည့်ပါ။**

```bash
curl -i http://127.0.0.1:8080/
```

Expected output — `HTTP/1.0 200 OK` header တွေနဲ့ `<h1>Hello from lab</h1>` ပေါ်လာမယ်။ မရှိတဲ့ page တောင်းကြည့်ပါ — `curl -i http://127.0.0.1:8080/nope` ဆိုရင် `404 File not found` ရမယ်။

**အဆင့် 7 — Server ကို ရပ်ပြီး port စစ်ပါ။**

```bash
kill %1; ss -tlnp | head -20
```

Expected output — server ရပ်သွားမယ်၊ နားထောင်နေတဲ့ port စာရင်း ပေါ်လာမယ်။ Port 22 (SSH) ကို မြင်ရမယ်။ ဒါက "socket မှာ နားထောင်နေတယ်" ဆိုတာရဲ့ လက်တွေ့ ပုံစံပဲ။

**အဆင့် 8 — Production ကို read-only ကြည့်ပါ။** ကိုယ့် service ရဲ့ header ပဲ ကြည့်ပါ၊ ဘာမှ မပြောင်းပါနဲ့။

```bash
curl -I https://example.com/
```

Expected output — status code နဲ့ header တွေ ပေါ်လာမယ်။ (ဥပမာ domain ပါ — ကိုယ့် service domain ကို သုံးပါ။) `Server:` header၊ `cf-ray:` (Cloudflare ဖြတ်လာရင်) စတာတွေကို သတိထားပါ — request က ဘယ်လမ်းကြောင်းက လာလဲ ဆိုတာ ဒီက သိနိုင်တယ်။

## Exam — Think Like Harry

**Q1.** User က "site ဝင်လို့မရဘူး" လို့ ပြောတယ်။ Browser မှာ `502 Bad Gateway` ပြနေတယ်။ ဘယ်အဆင့်မှာ ပြဿနာ ရှိနေလဲ၊ ပထမဆုံး ဘာစစ်မလဲ။
<details><summary>Answer guidance</summary>
502 ဆိုတာ gateway/proxy (nginx/Cloudflare) က အလုပ်လုပ်နေပေမယ့် နောက်က application က မဖြေတာ။ DNS/TCP/TLS အဆင့်တွေ ကျော်ပြီးပြီ။ စစ်ရမှာက application process run နေလား၊ မှန်တဲ့ port မှာ နားထောင်နေလား၊ application log မှာ error ရှိလား။ Connection refused ဖြစ်နေရင် process သေနေတာ၊ timeout ဖြစ်နေရင် process က နှေးနေတာ ဒါမှမဟုတ် ရပ်နေတာ။
</details>
**Q2.** Go binary တစ်ခုနဲ့ PHP application တစ်ခုကို deploy လုပ်ရတာ ဘာကွာလဲ။ Execution model နဲ့ ရှင်းပြပါ။
<details><summary>Answer guidance</summary>
Go က ပုံစံ 1 — binary ကိုယ်တိုင်က web server၊ long-running process၊ file တစ်ခု copy ကူးပြီး run ရုံပဲ။ PHP က ပုံစံ 4 — nginx/Apache + php-fpm လိုတယ်၊ per-request process၊ request တိုင်းမှာ framework ပြန် bootstrap လုပ်ရတယ်။ Trade-off — Go က မြန်ပြီး state သိမ်းနိုင်ပေမယ့် memory leak စုပုံနိုင်တယ်။ PHP က isolation ကောင်းပြီး deploy လွယ်ပေမယ့် overhead များတယ်။
</details>
**Q3.** Declarative သဘောတရားက React မှာရော Kubernetes မှာပါ ဘယ်လို တူညီလဲ ရှင်းပြပါ။
<details><summary>Answer guidance</summary>
နှစ်ခုလုံးမှာ "ဘာဖြစ်ချင်တာလဲ" ကိုပဲ ပြောတယ်၊ "ဘယ်လို လုပ်ရမလဲ" ကို မပြောဘူး။ React မှာ UI description ပေးတယ်၊ React က လက်ရှိ DOM နဲ့ နှိုင်းပြီး ကွာခြားချက်ကိုပဲ ပြင်တယ်။ Kubernetes မှာ desired state (pod သုံးခု) ပေးတယ်၊ controller က လက်ရှိအခြေအနေနဲ့ နှိုင်းပြီး ကွာဟချက်ကို ဖြည့်တယ်။ နှစ်ခုလုံးက reconciliation loop ပဲ — လက်ရှိ vs လိုချင်တာ၊ ကွာရင် ပြင်။
</details>
**Q4.** Search engine က millisecond အတွင်း အဖြေ ပေးနိုင်တာ ဘာလို့လဲ။ Log file ကို grep လုပ်တာနဲ့ ဘာကွာလဲ။
<details><summary>Answer guidance</summary>
Inverted index ကြောင့်ပဲ။ Word တစ်ခုက ဘယ် document တွေမှာ ပါလဲ ကြိုမှတ်ထားလို့ query လာရင် index ကနေ တန်းယူရုံပဲ၊ document အားလုံးကို ဖတ်စရာ မလိုဘူး။ Grep က linear scan — file တစ်ခုလုံးကို ဖတ်ရတယ် O(n)။ Index ဆောက်ဖို့ အချိန်နဲ့ နေရာ ကုန်ပေမယ့် query အကြိမ်ကြိမ်မှာ ပြန်ရတယ်။ ဒါက Module 2 က sort လုပ်ထားတဲ့ data မှာ binary search သုံးတဲ့ သဘောတရားနဲ့ တူတယ် — ကြိုပြင်ဆင်ထားမှုက query ကို မြန်စေတယ်။
</details>
**Q5.** Yangon က user က Singapore server က site ကို ဖွင့်တာ ပထမ byte ရဖို့ 400ms ကြာတယ်။ ဘယ်အဆင့်တွေမှာ အချိန် ကုန်နေနိုင်လဲ၊ ဘယ်လို လျှော့မလဲ။
<details><summary>Answer guidance</summary>
DNS lookup, TCP handshake (1 RTT), TLS handshake (TLS 1.3 ဆိုရင် 1 RTT, 1.2 ဆိုရင် 2 RTT), request/response (1 RTT)။ Yangon-Singapore RTT က 40-60ms ဆိုရင် handshake တွေချည်းပဲ 150-250ms ကုန်နိုင်တယ်။ လျှော့နည်းတွေ — Cloudflare လို CDN နဲ့ user နီးတဲ့ edge မှာ TLS terminate လုပ်တာ၊ keep-alive/HTTP/2 နဲ့ connection ပြန်သုံးတာ၊ TLS 1.3 သုံးတာ၊ DNS TTL သင့်တော်အောင် ထားတာ။ `curl -w` timing နဲ့ အရင် တိုင်းပြီးမှ ပြင်ပါ။
</details>
## Checklist

- [ ] Web app တည်ဆောက်ပုံ လေးမျိုး (binary, runtime, wrapper, interpreter) ကို ဥပမာနဲ့ ရှင်းပြနိုင်တယ်
- [ ] Compiler, interpreter, JIT ရဲ့ ကွာခြားချက်ကို ပြောနိုင်တယ်
- [ ] Browser ရဲ့ feature သုံးခုကို ရှင်းပြနိုင်ပြီး frontend/backend ခွဲခြားချက်ကို နားလည်တယ်
- [ ] Declarative vs imperative ကို React နဲ့ Kubernetes ဥပမာ နှစ်ခုလုံးနဲ့ ရှင်းပြနိုင်တယ်
- [ ] PHP execution model ရဲ့ trade-off တွေကို မျှမျှတတ ပြောနိုင်တယ်
- [ ] Code မေ့တာ လျှော့ချဖို့ အလေ့အထ လေးခုကို ကိုယ့် code မှာ အသုံးချနေပြီ
- [ ] Inverted index ကို ရှင်းပြနိုင်ပြီး grep နဲ့ ကွာခြားချက်ကို ပြောနိုင်တယ်
- [ ] HTTP request/response ရဲ့ byte ပုံစံနဲ့ status code အုပ်စုတွေကို သိတယ်၊ curl timing နဲ့ တိုင်းတတ်တယ်

## Sources and Further Reading

- Harry Yan — [Web App vs App (article 13)](https://harryyan.uk/article13.html) — web traffic လက်ခံနိုင်မှုက အဓိက ကွာခြားချက်
- Harry Yan — [Web Application, Application and Web Developer (article 20)](https://harryyan.uk/article20.html) — code, compiler/interpreter, data
- Harry Yan — [A glimpse of Web Development (article 36)](https://harryyan.uk/article36.html) — browser feature သုံးခု
- Harry Yan — [The origin of modern Declarative UI (article 37)](https://harryyan.uk/article37.html) — DOM API ကနေ React အထိ
- Harry Yan — [Why I do not like PHP (article 14)](https://harryyan.uk/article14.html) — execution model ဝေဖန်ချက်
- Harry Yan — [Reducing the problem of forgetting code (article 23)](https://harryyan.uk/article23.html) — function သေးသေး၊ နာမည်ကောင်းကောင်း
- Harry Yan — [How Google Search Engine works (article 21)](https://harryyan.uk/article21.html) — crawling, indexing, querying pipeline
- နောက် module — Module 4 (Harry Yan Track ဆက်လက်လာမယ်)
