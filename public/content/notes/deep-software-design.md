# Software Design — Coupling, Layers and Quality

> Deep Theory note · Deepens Weeks 9, 14, 24, 47 and 52 · Teacher: [Thet Khine](https://facebook.com/thet.khine.587)

ဒီ note က command အသစ် သင်ဖို့ မဟုတ်ဘူး။ Week တွေမှာ သင်ခဲ့တဲ့ Docker, web server, database, cloud တွေရဲ့ **နောက်ကွယ်က design thinking** ကို နက်နက်နဲနဲ တူးဖို့ပဲ။
ဘာလို့ လိုတာလဲ — tool သုံးတတ်တာက အစပဲ။ System တစ်ခု ကြီးလာရင် မေးခွန်းက "ဘယ် command လဲ" မဟုတ်တော့ဘူး၊ "ဒီအပိုင်းတွေ ဘယ်လို ဆက်ထားလဲ၊ တစ်ခုပြောင်းရင် ဘာတွေ ပျက်မလဲ" ဖြစ်သွားတယ်။
ဒါက senior နဲ့ junior ကွာတဲ့ နေရာပဲ။ Framework တွေက နှစ်အနည်းငယ်တိုင်း ပြောင်းတယ်၊ ဒါပေမယ့် coupling, layers, quality ဆိုတဲ့ အတွေးတွေက မပြောင်းဘူး။
ဒီ note ထဲက အတွေးအခေါ်အများစုက ဆရာ Thet Khine ရဲ့ design/architecture posts တွေကနေ လာတယ် — ကိုယ့်စကားနဲ့ ပြန်ရှင်းထားပြီး source link တွေ အောက်မှာ ပေးထားတယ်။

---

## Architecture, Design and Engineering Are Different Jobs

လူအများစု ဒီစကားလုံးသုံးလုံးကို ရောသုံးတယ်၊ အဲဒီကနေ ငြင်းခုန်မှုတွေ စတယ်။ ခွဲလိုက်ရင် ရှင်းသွားတယ်။

- **Architecture** — system ရဲ့ အကြီးဆုံး ပုံစံ။ Component တွေ ဘာရှိလဲ၊ ဘယ်လို ဆက်သွယ်လဲ၊ scaling / security / availability လို **non-functional requirements** ကို ဘယ်လို ဖြေရှင်းမလဲ။
- **Design** — အသေးစိတ် "ဘယ်လိုလုပ်မလဲ"။ Class တွေ ဘယ်လို ခွဲမလဲ၊ pattern ဘာသုံးမလဲ၊ code သန့်အောင် ဘယ်လို ရေးမလဲ။
- **Engineering** — lifecycle တစ်ခုလုံး။ Requirement ကနေ build, test, deploy, monitor, maintain အထိ အကုန်လုံး။

ဥပမာ — ကိုယ့် VPN service ကို ကြည့်ပါ (sanitized example)။
Architecture အဆင့်မေးခွန်း — "user ၁၀၀ ကနေ ၁၀,၀၀၀ ဖြစ်လာရင် server တစ်လုံးတည်းနဲ့ ရမလား၊ subscription key တွေ ဘယ်မှာ သိမ်းမလဲ၊ server တစ်လုံး ကျရင် user တွေ ဘာဖြစ်မလဲ။"
Design အဆင့်မေးခွန်း — "subscription check လုပ်တဲ့ code ကို class ဘယ်လို ခွဲမလဲ၊ key expire ဖြစ်တဲ့ logic က ဘယ်မှာ နေသင့်လဲ။"
Engineering အဆင့်မေးခွန်း — "deploy ဘယ်လို လုပ်မလဲ၊ log ဘယ်လို ကြည့်မလဲ၊ update လုပ်ရင် user ပြတ်မလား။"

> Architecture က မြို့ပုံစံ၊ design က အိမ်တစ်လုံးရဲ့ ပုံစံ၊ engineering က မြို့တစ်ခုလုံး ဆောက်ပြီး ထိန်းသိမ်းတာ။

အမှားအများဆုံးက အဆင့်မှားပြီး ဖြေရှင်းတာ။ Scaling ပြဿနာ (architecture) ကို code သန့်အောင် ပြင်ရုံ (design) နဲ့ မရဘူး။ Code ရှုပ်နေတဲ့ ပြဿနာ (design) ကို server အသစ် ထပ်ဝယ် (architecture) လို့လည်း မရဘူး။
အရင် "ဒါ ဘယ်အဆင့်က ပြဿနာလဲ" လို့ မေးတတ်တာက design thinking ရဲ့ ပထမခြေလှမ်းပဲ။

---

## Layered Architecture and the Web Application Map

**Layered architecture** ဆိုတာ responsibility တွေကို အလွှာလိုက် ခွဲထားတာ။ ပုံမှန် လေးလွှာ —

| Layer | Job | Example |
|---|---|---|
| Presentation | User နဲ့ ထိတွေ့တာ | Web page, API response, Android screen |
| Business | စည်းကမ်း / logic | "Key expire ဖြစ်ရင် connection မပေးရ" |
| Persistence | Data သိမ်း/ထုတ် | SQL query, file read/write |
| Database | Data အမှန်တကယ် နေတဲ့နေရာ | PostgreSQL, SQLite |

စည်းကမ်းက ရိုးရိုးလေး — **အပေါ်လွှာက အောက်လွှာကို ခေါ်လို့ရတယ်၊ အောက်လွှာက အပေါ်လွှာကို မသိရဘူး။** Business logic က web page အကြောင်း မသိရဘူး၊ database က business စည်းကမ်း မသိရဘူး။
ဘာလို့လဲ — ပြောင်းလဲမှုကို တစ်နေရာတည်းမှာ ပိတ်ထားဖို့။ Presentation ကို web ကနေ mobile app ပြောင်းရင် business logic ကို မထိရဘူး။ Database ကို SQLite ကနေ PostgreSQL ပြောင်းရင် presentation ကို မထိရဘူး။
ဒါ **Open/Closed Principle** ရဲ့ အနှစ်ပဲ — အသစ်ထပ်ထည့်လို့ ရတယ် (open for extension)၊ ဒါပေမယ့် ရှိပြီးသားကို လိုက်ပြင်စရာ မလိုဘူး (closed for modification)။

အခု ဒါကို တကယ့် web system တစ်ခုရဲ့ မြေပုံနဲ့ ဆက်ကြည့်ပါ။ User က browser မှာ domain ရိုက်လိုက်ရင် —

1. **DNS** — domain နာမည်ကို IP address ပြောင်းပေးတယ်။ ဖုန်းစာအုပ်လိုပဲ။
2. **CDN** — static file (image, CSS, JS) တွေကို user နဲ့ နီးတဲ့နေရာကနေ ပေးတယ်။ Origin server အထိ မသွားရတော့ မြန်တယ်။
3. **Load balancer** — request တွေကို app server အများကြီးထဲ ခွဲပေးတယ်။ Server တစ်လုံး ကျရင် ကျန်တာတွေက ဆက်ခံတယ်။
4. **App server** — business logic run တဲ့နေရာ။ ဒါက stateless ဖြစ်ရင် server ထပ်တိုးရုံနဲ့ scale လုပ်လို့ရတယ်။
5. **Database** — အမှန်တရား သိမ်းတဲ့နေရာ။ ဒါက scale လုပ်ရ အခက်ဆုံး အပိုင်း။
6. **Cache** — ခဏခဏ မေးတဲ့ အဖြေတွေကို memory ထဲ သိမ်းထားတာ။ Database ကို သက်သာစေတယ်။
7. **Job queue + workers** — နှေးတဲ့အလုပ် (email ပို့တာ၊ report ထုတ်တာ) ကို နောက်ကွယ်မှာ လုပ်ဖို့ တန်းစီထားတာ။ User က စောင့်စရာ မလိုဘူး။

ဒီ component တစ်ခုချင်းစီက ပြဿနာတစ်ခုစီကို ဖြေရှင်းဖို့ ပေါ်လာတာ။ CDN မရှိရင် static file တိုင်းက origin ကို ထိတယ်။ Queue မရှိရင် email ပို့တာ နှေးရင် user page က နှေးတယ်။
သင်ခန်းစာ — component ထပ်ထည့်တိုင်း "ဒါက ဘယ်ပြဿနာကို ဖြေရှင်းတာလဲ" လို့ မေးပါ။ အဖြေမရှိရင် ထပ်မထည့်နဲ့၊ complexity ပဲ တိုးလာမယ်။

---

## Encapsulation Is Not Data Hiding

ဒီနှစ်ခုကို စာအုပ်တော်တော်များများက တစ်ခု တည်းလို ပြောတယ်၊ တကယ်က မတူဘူး။

**Encapsulation** = data နဲ့ အဲဒီ data ကို ကိုင်တွယ်တဲ့ behaviour ကို တစ်စုတည်း ထုပ်ထားတာ။
**Data hiding** = အတွင်းပိုင်းကို အပြင်ကနေ တိုက်ရိုက် မထိအောင် ပိတ်ထားတဲ့ mechanism (ဥပမာ `private`)။

Stack ဥပမာနဲ့ ကြည့်ပါ။ Imperative style မှာ array နဲ့ top index ကို function တိုင်းဆီ လိုက်ပို့နေရတယ် —

```text
push(array, top, 10)   // array ကော top ကော အကုန် လိုက်ပို့ရ
pop(array, top)
```

OO style မှာတော့ state နဲ့ behaviour ကို ထုပ်လိုက်တယ် —

```text
stack.push(10)         // အတွင်းမှာ ဘယ်လို သိမ်းလဲ သိစရာ မလိုဘူး
stack.pop()
```

ဒါက encapsulation။ အသုံးပြုသူက "push လုပ်ရင် ဝင်သွားမယ်" ဆိုတာပဲ သိရတယ်၊ အတွင်းမှာ array လား linked list လား မသိရဘူး။ နောက်မှ အတွင်းပိုင်း ပြောင်းချင်ရင် အပြင်က code ကို မထိရဘူး။
Data hiding က နောက်တစ်ဆင့် — `private` နဲ့ ပိတ်ထားလို့ အပြင်ကနေ `stack.top = -999` လို့ ဝင်ဖျက်လို့ မရဘူး။

> Encapsulation က "အတူတူ ထုပ်ထားတာ"၊ data hiding က "အတွင်းကို မမြင်ရ/မထိရအောင် ပိတ်ထားတာ"။

ဘာလို့ အရေးကြီးလဲ — ကိုယ့် subscription key logic ကို စဉ်းစားကြည့်ပါ။ Key ရဲ့ expire date ကို code နေရာတကာကနေ တိုက်ရိုက် ပြင်လို့ရနေရင် bug ရှာရတာ ငရဲပဲ။ `key.extend(days)` လို method တစ်ခုတည်းကပဲ ပြင်လို့ရအောင် ပိတ်ထားရင် စည်းကမ်းကို တစ်နေရာတည်းမှာ စောင့်ရှောက်လို့ရတယ်။
**Invariant** ဆိုတာ ဒါပဲ — "expire date က အတိတ်ထဲ မရောက်ရ" လို အမြဲမှန်နေရမယ့် စည်းကမ်းကို object ကိုယ်တိုင်က ကာကွယ်ထားတာ။

---

## Coupling, Cohesion and SOLID Intuition

Design quality ကို တိုင်းတဲ့ အခြေခံဆုံး အတွေးနှစ်ခု —

- **Coupling** — module နှစ်ခု ဘယ်လောက် တင်းတင်း ဆက်ထားလဲ။ **နည်းလေ ကောင်းလေ။** Coupling များရင် တစ်ခုပြင်ရင် နောက်တစ်ခုပါ ပျက်တယ်။
- **Cohesion** — module တစ်ခုထဲက အရာတွေ ဘယ်လောက် ဆက်စပ်နေလဲ။ **များလေ ကောင်းလေ။** "User အကြောင်း အကုန်လုံး ဒီမှာပဲ" ဆိုတာ high cohesion။ "User + email + payment + report အကုန်ရောနေ" ဆိုတာ low cohesion။

အိမ်ဥပမာ — coupling များတာက နံရံတစ်ခုဖြိုရင် အိမ်တစ်ခုလုံး ပြိုကျတာ။ Cohesion နည်းတာက မီးဖိုချောင်ထဲမှာ အိပ်ခန်း ပစ္စည်းတွေ ရောထားတာ။

**SOLID** ဆိုတာ ဒီနှစ်ခုကို ကောင်းအောင် လုပ်တဲ့ လမ်းညွှန် ငါးခုပဲ။ အလွတ်ကျက်ဖို့ မဟုတ်ဘူး၊ intuition အဖြစ် မှတ်ပါ —

| Principle | Intuition |
|---|---|
| **S**ingle Responsibility | တစ်ခုက အကြောင်းပြချက် တစ်ခုတည်းကြောင့်ပဲ ပြောင်းသင့်တယ် |
| **O**pen/Closed | အသစ်ထပ်ထည့်လို့ရတယ်၊ ရှိပြီးသား လိုက်ပြင်စရာ မလို |
| **L**iskov Substitution | Subtype က parent နေရာ ဝင်ရင် အပြုအမူ မပျက်ရ |
| **I**nterface Segregation | မသုံးတဲ့ method တွေ အတင်း မခံခိုင်းနဲ့ |
| **D**ependency Inversion | အသေးစိတ်ကို မမှီခိုနဲ့၊ abstraction (interface) ကို မှီခိုပါ |

ဥပမာ — school admin system မှာ "student record save လုပ်တာ + attendance report ထုတ်တာ + parent ဆီ email ပို့တာ" ကို class တစ်ခုတည်းမှာ ထည့်ထားရင် Single Responsibility ပျက်နေပြီ။ Email format ပြောင်းချင်ရင် student logic ကို ထိရမယ်၊ အဲဒါ coupling ပဲ။
SOLID ကို စည်းကမ်းအဖြစ် အတင်းလိုက်နာရင် code က ပိုရှုပ်သွားတတ်တယ်။ မေးရမှာက "ဒီ principle က coupling လျှော့ပေးလား၊ cohesion တိုးပေးလား" — ဟုတ်ရင် သုံး၊ မဟုတ်ရင် မသုံးနဲ့။

---

## Dependency Injection vs Inversion of Control

ဒီနှစ်ခုလည်း ရောထွေးခံရဆုံး အတွဲပဲ။

Car နဲ့ Engine ဥပမာ — Car က သူ့ Engine ကို သူကိုယ်တိုင် ဆောက်ရင် (`new Engine()`) Car နဲ့ Engine က တင်းတင်း ကပ်နေတယ်။ Engine အမျိုးအစား ပြောင်းချင်ရင် Car code ကို ပြင်ရမယ်၊ test လုပ်ရင် တကယ့် Engine ကြီး လိုနေမယ်။
**Dependency Injection (DI)** ဆိုတာ Engine ကို အပြင်ကနေ ထည့်ပေးလိုက်တာ — `new Car(engine)`။ Car က "Engine တစ်ခုခု" ကိုပဲ သိတယ်၊ ဘယ်အမျိုးအစားလဲ မသိဘူး။ Test မှာ fake engine (mock) ထည့်လို့ရတယ်၊ production မှာ တကယ့် engine ထည့်လို့ရတယ်။ Framework တွေက ဒီထည့်ပေးတဲ့ အလုပ်ကို အလိုအလျောက် လုပ်ပေးတာက DI container ပဲ။

**Inversion of Control (IoC)** က ပိုကျယ်တဲ့ အတွေးပါ — "ဘယ်သူက control လုပ်နေလဲ" ဆိုတာ ပြောင်းပြန်ဖြစ်သွားတာ။
Library သုံးရင် ကိုယ့် code က library ကို ခေါ်တယ် — control က ကိုယ့်ဆီမှာ။
Framework သုံးရင် framework က ကိုယ့် code ကို ပြန်ခေါ်တယ် — control က framework ဆီမှာ။ ဒါကို Hollywood Principle လို့ ခေါ်တယ် — "don't call us, we'll call you" (Thet Khine ရဲ့ IoC post မှာ ကိုးကားထားတဲ့ ဆိုရိုး)။

> DI က IoC ရဲ့ ပုံစံတစ်မျိုးပဲ။ DI = dependency ကို အပြင်က ထည့်ပေးတာ။ IoC = control စီးဆင်းမှု ပြောင်းပြန်ဖြစ်တာ။

ကိုယ့် Android app မှာ Activity lifecycle ကို စဉ်းစားကြည့်ပါ — `onCreate()` ကို ကိုယ်က ခေါ်တာ မဟုတ်ဘူး၊ Android framework က ခေါ်ပေးတာ။ အဲဒါ IoC ပဲ၊ ကိုယ် နေ့တိုင်း သုံးနေပြီး သတိမထားမိတာ။
DevOps ဘက်မှာလည်း အတူတူပဲ — systemd က service ကို စပေးတယ်၊ restart လုပ်ပေးတယ်။ Kubernetes က container ကို ဘယ်မှာ run မလဲ ဆုံးဖြတ်တယ်။ Control က ကိုယ့်ဆီကနေ platform ဆီ ရောက်သွားတာ IoC ပဲ။

---

## Measuring Quality Without Lying to Yourself

Software က မမြင်ရတဲ့ အရာဆိုတော့ "quality ကောင်းတယ်" ဆိုတာ ခံစားချက်နဲ့ ပြောနေကြတယ်။ ဒါပေမယ့် တိုင်းလို့ရတဲ့ **metrics** တွေ ရှိတယ် —

- **LOC (Lines of Code)** — ကြီးလေ နားလည်ရ ခက်လေ။ ဒါပေမယ့် LOC နည်းတိုင်း ကောင်းတာ မဟုတ်ဘူး။
- **Coupling metrics** — module တစ်ခုက တခြား ဘယ်နှစ်ခုကို မှီခိုနေလဲ။ များရင် ပြောင်းရင် ပျက်နိုင်ခြေ များတယ်။
- **Lack of Cohesion** — class ထဲက method တွေက data ကို မျှသုံးနေလား။ မသုံးရင် class က နှစ်ခု ခွဲသင့်နေပြီ။
- **Cyclomatic Complexity** — code ထဲမှာ လမ်းကြောင်း (if/else/loop) ဘယ်နှစ်ခု ရှိလဲ။ များရင် test လုပ်ရမယ့် case များတယ်၊ bug ခိုနိုင်ခြေ များတယ်။

သတိထားရမှာက **metric ကို target လုပ်လိုက်ရင် metric က အသုံးမဝင်တော့ဘူး** (Goodhart's Law)။ "LOC လျှော့ပါ" လို့ အမိန့်ပေးရင် လူတွေက code ကို တစ်ကြောင်းတည်း ညှစ်ရေးပြီး ပိုဖတ်ရခက်အောင် လုပ်လိမ့်မယ်။
Metric က **မေးခွန်းမေးဖို့** သုံးရတာ၊ အဖြေအဖြစ် မဟုတ်ဘူး။ "ဒီ class ရဲ့ complexity က ဘာလို့ ဒီလောက် မြင့်နေတာလဲ" လို့ မေးဖို့ သုံးပါ၊ "complexity ၁၀ အောက် ဖြစ်ရမယ်" လို့ အမိန့်ပေးဖို့ မဟုတ်ဘူး။

နောက်ဆုံး quality စမ်းသပ်ချက်က ရိုးရိုးလေး — **ပြောင်းလဲမှုတစ်ခု လုပ်ရင် ဘယ်လောက် ကြာလဲ၊ ဘယ်လောက် ပျက်လဲ။** Feature အသစ်တစ်ခု ထည့်တိုင်း နေရာ ဆယ်နေရာ ပြင်ရပြီး bug သုံးခု ထွက်လာရင် design က မကောင်းဘူး၊ metric တွေ ဘာပြောပြော။

---

## How the Teacher Thinks

ဆရာ Thet Khine ရဲ့ အတွေးပုံစံကို ဒီ note တစ်လျှောက် မြင်ရမှာပါ —

1. **Definition ကို အရင် ရှင်းတယ်။** Encapsulation vs data hiding, DI vs IoC, architecture vs design — စကားလုံးတွေ ရောနေရင် အတွေးလည်း ရောနေတယ်။ နာမည်ခွဲလိုက်တာက နားလည်မှုရဲ့ တစ်ဝက်ပဲ။
2. **Mechanism ကို တူးတယ်။** "သုံးတတ်တယ်" နဲ့ မရပ်ဘူး၊ "အတွင်းမှာ ဘာဖြစ်နေလဲ" အထိ ဆင်းတယ်။ DB connection ဆိုတာ တကယ်က TCP + authentication မို့ ဈေးကြီးတာ၊ ဒါကြောင့် connection pool လိုတာ — ဒီလို အကြောင်းရင်းနဲ့ ဆက်စပ်ပြတယ်။
3. **Coding ≠ Computer Science။** Syntax တတ်တာက ကြမ်းပြင်ပဲ။ Design, algorithms, systems ဆိုတဲ့ မြေပုံကြီး ရှိသေးတယ်။
4. **Framework လည်တယ်၊ principle မလည်ဘူး။** သူ့ course တွေရဲ့ အဓိကက clean code, SOLID, patterns, coupling/cohesion, metrics, TDD, refactoring — framework အသစ်တွေ လာလိုက် သွားလိုက်ပဲ၊ ဒါတွေက ကျန်ခဲ့တယ်။
5. **Chauffeur knowledge ကို သတိပေးတယ်။** ကြားဖူးတဲ့ စကားတွေ ရွတ်ပြနိုင်တာက တကယ်သိတာ မဟုတ်ဘူး။ ကိုယ်တိုင် ဆောက်ကြည့်၊ ဖြိုကြည့်၊ ပြင်ကြည့်မှ တကယ်သိတာ။

William အတွက် သင်ခန်းစာ — "ငါ့ learning က shallow ဖြစ်နေတယ်" လို့ ခံစားရတာက တကယ်တော့ ကောင်းတဲ့ လက္ခဏာပဲ။ မသိတာကို သိလာတာက competence ရဲ့ ဒုတိယအဆင့် (conscious incompetence)၊ အဲဒီကနေမှ တကယ် တိုးတက်တာ။

---

## Real-Life Case

ကျောင်း admin system တစ်ခုကို စဉ်းစားကြည့်ပါ (sanitized, ဥပမာအဖြစ် ပြန်ရေးထားတာ)။
အစမှာ script တစ်ခုတည်းက အကုန်လုပ်တယ် — student data ဖတ်၊ attendance တွက်၊ report ထုတ်၊ email ပို့။ Student ၅၀ တုန်းက အဆင်ပြေတယ်။
Student ၅၀၀ ဖြစ်လာတော့ ပြဿနာတွေ စတယ် — report format ပြောင်းချင်ရင် data ဖတ်တဲ့ code ကိုပါ ထိရတယ်၊ email ပို့တာ fail ရင် report တစ်ခုလုံး fail တယ်၊ ဘယ်နေရာ ပြင်ရင် ဘာပျက်မလဲ ဘယ်သူမှ မသိဘူး။
ဒါက coupling များပြီး cohesion နည်းတဲ့ လက္ခဏာပဲ။ Code က "အလုပ်လုပ်တယ်" ဒါပေမယ့် ပြောင်းလို့မရတော့ဘူး။

ဖြေရှင်းပုံက layer ခွဲတာ — data ဖတ်တာက persistence layer, attendance စည်းကမ်းက business layer, report/email က presentation layer။ Email fail ရင် report က ဆက်ထွက်တယ်။ Report format ပြောင်းရင် business logic ကို မထိရဘူး။
သတိထားပါ — ဒီပြင်ဆင်မှုက feature အသစ် တစ်ခုမှ မထည့်ဘူး။ User မြင်ရတာ အတူတူပဲ။ ဒါပေမယ့် နောက်ပြောင်းလဲမှုတိုင်းက မြန်လာတယ်၊ ဘေးကင်းလာတယ်။ **Refactoring ရဲ့ တန်ဖိုးက အဲဒါပဲ — အနာဂတ် ပြောင်းလဲမှုတွေရဲ့ ဈေးနှုန်းကို လျှော့ချတာ။**

---

## Try This in Your Lab

Lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ — production ကို မထိပါနဲ့။

1. **Draw Your Own Map** — ကိုယ့် VPN service ရဲ့ component တွေကို စာရွက်ပေါ် ဆွဲပါ (DNS → CDN → server → database → cache → queue ထဲက ဘယ်ဟာတွေ ရှိလဲ၊ ဘယ်ဟာတွေ မရှိလဲ)။ မရှိတဲ့ component တစ်ခုချင်းစီအတွက် "မရှိလို့ ဘာပြဿနာ ဖြစ်နိုင်လဲ၊ အခုအရွယ်နဲ့ လိုပြီလား" လို့ ရေးပါ။
2. **Coupling Hunt** — ကိုယ် ရေးထားတဲ့ script တစ်ခုကို ဖွင့်ပြီး "ဒီ file က တခြား ဘယ်နှစ်နေရာကို မှီခိုနေလဲ၊ အကြောင်းပြချက် ဘယ်နှစ်မျိုးကြောင့် ပြောင်းရနိုင်လဲ" လို့ ရေတွက်ပါ။ အကြောင်းပြချက် သုံးမျိုးကျော်ရင် ခွဲဖို့ စဉ်းစားပါ။
3. **Break the Invariant** — Python မှာ Stack class တစ်ခု ရေးပါ၊ အတွင်း list ကို `private` သဘောမျိုး (underscore) ထားပြီး push/pop ပဲ ပေးပါ။ ပြီးရင် အပြင်ကနေ အတွင်းကို တိုက်ရိုက် ဖျက်ကြည့်ပါ — ဘာလို့ မကောင်းလဲ ကိုယ့်စကားနဲ့ မှတ်ပါ။

---

## Sources

ဒီ note က ဆရာ Thet Khine ရဲ့ posts တွေက အတွေးအခေါ်တွေကို ကိုယ့်စကားနဲ့ ပြန်ရှင်းထားတာပါ။ မူရင်းကို ဖတ်ပါ —

- Teacher profile — [Thet Khine on Facebook](https://facebook.com/thet.khine.587)
- Encapsulation vs data hiding — [Facebook post](https://www.facebook.com/thet.khine.587/posts/pfbid04pax8WBHtVegaictqW12o1RQtcNVzAqyWtPXGAF8ry4D2uh2fApaNFKMUcwfc7kwl)
- Architecture vs design vs engineering — [Facebook post](https://www.facebook.com/thet.khine.587/posts/pfbid0p16GysoVsygZfP3v8RaQNhxFkP95eEBhz5s5otCw7o5ihUS1WZqqGSgkHm5FGmral)
- Web application architecture — [Facebook post](https://www.facebook.com/thet.khine.587/posts/pfbid0vU1dtaNCLDsSFxJeNHxeg5BLGbFqdUKRppN9MCnCT4ekrTVKTjfJ6zdr8MmZK7txl)
- Layered architecture — [Facebook post](https://www.facebook.com/thet.khine.587/posts/pfbid02Ck2bCnh5Z3DVPvQLcym7hygUa6wq1RBCYongXKN6GwP9XDU5LGXvLBJadFzJpT1Ml)
- Dependency Injection — [Facebook post](https://www.facebook.com/thet.khine.587/posts/pfbid0fW8r9hw2Mx3skbbJqTQtFgWuk3upZnbdhFEL3ofiSfgTi94yTigEaym8umGoBHPgl)
- Inversion of Control — [Facebook post](https://www.facebook.com/thet.khine.587/posts/pfbid02g2H85Mu4X6ixXEzDYKKdGtkUet6xwd8NNZzTKpYGBXybrRN23hYLmpPTq7m3384tl)
- Measuring code quality — [Facebook post](https://www.facebook.com/thet.khine.587/posts/pfbid0ybYDZnf7wZiVKbhfpyUhWEsiKUxhbJ7ivxAmpx5ygs6pusW7Vsd1o3uFGqq9WGnHl)
- Nine steps to learn design/architecture — [Facebook post](https://www.facebook.com/thet.khine.587/posts/pfbid0aM1ghFC2S9JcM3465d94ypETg4rUAWp8X4kmMg9TKxsjyBdFfNuVVmD7Ypx54FMQl)
