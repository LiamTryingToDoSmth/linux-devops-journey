# Programming Mental Models — Beyond Syntax

Deep Theory Note · Deepens Weeks 4, 16, 30, 45, 46 · Teachers: Thet Khine, Harry Yan

Week 4 မှာ shell scripting၊ Week 16 မှာ Python၊ Week 30 မှာ data structures၊ Week 45 မှာ system design၊ Week 46 မှာ architecture တို့ကို သင်ခဲ့တယ်။ ဒီ note က အဲဒါတွေရဲ့ အောက်မှာရှိတဲ့ မေးခွန်းကို ဖြေတယ် — **programming တတ်တယ်ဆိုတာ တကယ် ဘာကို ဆိုလိုတာလဲ။**

William က "ငါ့သင်ယူမှုက တိမ်နေတယ်" လို့ ခံစားရတယ်ဆိုတာ တကယ်တော့ ကောင်းတဲ့ လက္ခဏာပဲ။ တိမ်တယ်လို့ သိနေတာကိုက နက်တဲ့အဆင့် ရှိတယ်ဆိုတာ သိလာတာပဲ ဖြစ်တယ်။ ဒီ note က အဲဒီနက်တဲ့အဆင့်က ဘာလဲ၊ ဘယ်လို တက်ရမလဲ ဆိုတာကို မြေပုံဆွဲပြတယ်။

> အဓိက အတွေးအခေါ် — syntax က တံခါးဝပဲ ရှိသေးတယ်။ အိမ်ထဲမှာ အခန်းတွေ အများကြီး ရှိသေးတယ်။

## Coding Is Not Computer Science

Thet Khine ရဲ့ အထပ်ခါထပ်ခါ ပြောတဲ့ အချက်က ဒါပဲ — **coding တတ်တာနဲ့ computer science နားလည်တာ မတူဘူး**။ Coding ဆိုတာ language တစ်ခုရဲ့ syntax နဲ့ program ရေးတတ်တာ။ Computer science ကတော့ အဲဒီအောက်က ပညာရပ်တစ်ခုလုံး ဖြစ်တယ်။

CS ရဲ့ မြေပုံကို အကြမ်းဖျင်း ကြည့်ရအောင်။

- **Mathematical foundations** — logic, discrete maths, probability။ Algorithm မှန်ကြောင်း သက်သေပြဖို့၊ complexity တွက်ဖို့ အခြေခံ။
- **Algorithms & data structures** — ပြဿနာကို ထိထိရောက်ရောက် ဖြေရှင်းတဲ့ နည်းလမ်းနဲ့ data ကို စနစ်တကျ သိမ်းတဲ့ ပုံစံတွေ။
- **Computer architecture** — CPU, memory, cache တွေ တကယ် ဘယ်လို အလုပ်လုပ်လဲ။
- **Operating systems** — process, thread, memory management, filesystem။
- **Networking** — protocol တွေ၊ distributed system တွေ။
- **Databases** — data သိမ်းပုံ၊ query လုပ်ပုံ၊ transaction တွေ။
- **Compilers & language theory** — language တွေ ဘယ်လို တည်ဆောက်ထားလဲ၊ code က machine code ဘယ်လို ဖြစ်သွားလဲ။
- **Software engineering** — design, architecture, testing, quality။ Code ကို လူအများနဲ့ နှစ်ရှည် ထိန်းသိမ်းနိုင်အောင် ရေးနည်း။
- **Security & cryptography** — number theory ကနေ စတဲ့ ကာကွယ်မှု ပညာ။
- **Theory of computation** — ဘာတွေကို compute လုပ်လို့ရလဲ၊ ဘာတွေကို မရဘူးလဲ ဆိုတဲ့ အခြေခံဆုံး မေးခွန်း။

ဒီမြေပုံကို သိထားရင် အကျိုးနှစ်ခု ရှိတယ်။ ပထမ — ကိုယ်မသိသေးတာတွေကို နာမည်တပ်လို့ရလာတယ်။ "ငါ မသိဘူး" ဆိုတဲ့ မရေရာတဲ့ ခံစားချက်က "ငါ compiler အပိုင်းကို မလေ့လာရသေးဘူး" ဆိုတဲ့ တိကျတဲ့ အသိ ဖြစ်လာတယ်။ ဒုတိယ — framework အသစ်တွေ ပေါ်လာတိုင်း လိုက်မပြေးရတော့ဘူး။ Framework က ဒီမြေပုံထဲက အခန်းတစ်ခန်းရဲ့ ပရိဘောဂ အသစ်ပဲ ဖြစ်တယ်၊ အိမ်အသစ် မဟုတ်ဘူး။

ဥပမာ — React, Vue, Angular သုံးခုလုံးက "UI ကို state ရဲ့ function အဖြစ် ကြည့်တာ" ဆိုတဲ့ အတွေးတစ်ခုတည်းရဲ့ ပုံစံအမျိုးမျိုးပဲ။ Android Compose လည်း ဒီအတွေးပဲ။ အတွေးကို နားလည်ထားရင် framework အသစ်တစ်ခုကို ရက်ပိုင်းနဲ့ တတ်တယ်။ Syntax ကိုပဲ ကျက်ထားရင်တော့ framework ပြောင်းတိုင်း အစက ပြန်စရတယ်။

Harry Yan ရဲ့ စကားနဲ့ ပြောရရင် language ဆိုတာ ခဲတံပဲ — ခဲတံကောင်းတိုင်း ပုံဆွဲကောင်းတာ မဟုတ်ဘူး၊ ဘာဆွဲမလဲဆိုတာက အဓိကပဲ။

## Syntax, Semantics, Pragmatics

Language တစ်ခုကို တကယ် ကျွမ်းကျင်တယ်ဆိုတာ အလွှာသုံးလွှာ ရှိတယ်။

**Syntax (ဝါကျဖွဲ့စည်းပုံ)** — ရေးထုံးစည်းကမ်း။ `if` နောက်မှာ colon ထည့်ရမလား၊ semicolon လိုလား၊ bracket ပုံစံ ဘယ်လိုလဲ။ ဒါက အပေါ်ယံဆုံး အလွှာဖြစ်ပြီး ရက်ပိုင်းနဲ့ တတ်တယ်။ Tutorial အများစုက ဒီအလွှာမှာပဲ ရပ်နေတယ်။

**Semantics (အဓိပ္ပာယ်)** — ရေးလိုက်တဲ့ code က တကယ် ဘာအဓိပ္ပာယ်လဲ။ ဒီနေရာမှာ language တွေ ကွဲပြားလာတယ်။

```python
# Python
print(7 / 2)    # 3.5
print(7 // 2)   # 3
```

```java
// Java
System.out.println(7 / 2);   // 3  (integer division!)
System.out.println(7.0 / 2); // 3.5
```

Syntax က ဆင်တူပေမယ့် semantics က မတူဘူး။ Python မှာ `7 / 2` က 3.5၊ Java မှာ integer နှစ်ခု စားရင် 3 ပဲ ရတယ်။ ဒီလို ကွာခြားချက်တွေကို မသိရင် bug တွေ ဝင်လာတယ် — code က run တယ်၊ ဒါပေမယ့် အဖြေမှားတယ်။

နောက်ထပ် semantics ဥပမာတွေ —

- Variable ကို function ထဲ ပို့ရင် copy လား၊ reference လား (pass by value vs reference)။
- String နှစ်ခု တူလား စစ်ရင် တန်ဖိုးကို စစ်တာလား၊ memory address ကို စစ်တာလား။
- `null` / `None` က ဘယ်နေရာတွေမှာ ပေါ်လာနိုင်လဲ၊ ပေါ်လာရင် ဘာဖြစ်မလဲ။
- Number တွေ — `0.1 + 0.2` က ဘာလို့ `0.30000000000000004` ဖြစ်နေလဲ (floating point ရဲ့ binary ကိုယ်စားပြုပုံ ကန့်သတ်ချက်)။

**Pragmatics (လက်တွေ့သုံးစွဲပုံ)** — အဲဒီ language ရဲ့ လူမှုအသိုင်းအဝိုင်းက "ကောင်းတဲ့ code" လို့ သတ်မှတ်ထားတဲ့ ပုံစံ။ Idiomatic code၊ design pattern တွေ၊ paradigm အတွေးအခေါ်။ Python မှာ list comprehension သုံးတာက pragmatic ဖြစ်တယ်၊ Java မှာ interface နဲ့ dependency injection သုံးတာက pragmatic ဖြစ်တယ်။ Syntax မှန်ပြီး semantics မှန်ပေမယ့် pragmatics မမှန်တဲ့ code က "အလုပ်ဖြစ်ပေမယ့် ဖတ်ရခက်တဲ့ code" ဖြစ်သွားတယ်။

ဒီသုံးလွှာရဲ့ အပေါ်မှာမှ CS fundamentals (algorithms, OS, networking) ရှိတယ်၊ အဲဒီအပေါ်မှာ compiler/language theory ရှိတယ်၊ အပေါ်ဆုံးမှာတော့ **ကိုယ်တိုင် language တစ်ခု တည်ဆောက်ကြည့်တာ** — ဒါက နားလည်မှုရဲ့ အဆုံးစွန်ဆုံး စမ်းသပ်ချက်ပဲ။ Interpreter သေးသေးလေး တစ်ခုကို ကိုယ်တိုင် ရေးကြည့်ဖူးရင် syntax, semantics, pragmatics သုံးခုလုံးကို တစ်ပြိုင်တည်း နားလည်သွားတယ်။

## Paradigms: Different Ways of Thinking

**Paradigm** ဆိုတာ code ရေးတဲ့ ပုံစံမဟုတ်ဘူး၊ ပြဿနာကို ကြည့်တဲ့ မျက်မှန်ပဲ။ အဓိက paradigm တွေက —

**Imperative** — "ဘယ်လို လုပ်ရမလဲ" ကို အဆင့်လိုက် ပြောတာ။ Loop ပတ်၊ variable ပြောင်း၊ အဆင့်ဆင့် လုပ်။ C, shell script တို့က ဒီပုံစံ။

**Object-Oriented (OO)** — data နဲ့ အဲဒီ data ပေါ် လုပ်တဲ့ အပြုအမူကို object တစ်ခုထဲ ထုပ်ပိုးတာ။ `stack.push(10)` လို့ ခေါ်ရင် stack object က သူ့အတွင်းပိုင်း array နဲ့ top index ကို သူ့ဘာသာ စီမံတယ်။ ဒီနေရာမှာ အသုံးအနှုန်း နှစ်ခုကို ခွဲရမယ် — **encapsulation** က data နဲ့ behaviour ကို ထုပ်ပိုးတာ၊ **data hiding** က `private` လိုမျိုးနဲ့ အတွင်းပိုင်းကို တိုက်ရိုက် ထိလို့မရအောင် ပိတ်တာ။ နှစ်ခုက ဆက်စပ်ပေမယ့် အတူတူ မဟုတ်ဘူး။

**Functional** — "ဘာဖြစ်ရမလဲ" ကို ပြောပြီး data ကို မပြောင်းလဲဘဲ (immutable) function တွေကို ဆက်စပ်တာ။ Side effect နည်းလို့ test လုပ်ရလွယ်တယ်၊ parallel run ရလွယ်တယ်။

```python
# Imperative style
result = []
for n in numbers:
    if n % 2 == 0:
        result.append(n * n)

# Functional style
result = [n * n for n in numbers if n % 2 == 0]
```

နှစ်ခုလုံး အဖြေတူတယ်၊ ဒါပေမယ့် စဉ်းစားပုံ မတူဘူး။ ပထမတစ်ခုက "တစ်ဆင့်ချင်း ဘယ်လိုလုပ်မလဲ"၊ ဒုတိယတစ်ခုက "လိုချင်တဲ့ ရလဒ်က ဘာလဲ"။

Paradigm အများကြီး သိထားရင် ပြဿနာတစ်ခုကို မျက်မှန်အမျိုးမျိုးနဲ့ ကြည့်နိုင်တယ်။ Data transformation ပြဿနာကို functional နဲ့၊ state အများကြီးရှိတဲ့ system ကို OO နဲ့၊ အဆင့်လိုက် လုပ်ရတဲ့ automation ကို imperative နဲ့ — ကိရိယာကို ပြဿနာနဲ့ ကိုက်အောင် ရွေးနိုင်လာတယ်။ Language တစ်ခုတည်းပဲ သိတဲ့သူက ပြဿနာတိုင်းကို အဲဒီ language ရဲ့ ပုံစံနဲ့ပဲ ဖြေရှင်းဖို့ ကြိုးစားတယ် — တူတစ်လုံးပဲ ရှိရင် အရာတိုင်းက သံမှိုလို မြင်ရတယ် ဆိုတဲ့ စကားလိုပဲ။

## Static vs Dynamic Typing

**Type** ဆိုတာ တန်ဖိုးတစ်ခုရဲ့ အမျိုးအစား — integer လား၊ string လား၊ list လား။ ဒီ type ကို ဘယ်အချိန်မှာ စစ်လဲဆိုတာက language တွေကို နှစ်စု ခွဲတယ်။

**Static typing** (C, Java, Kotlin, Go, TypeScript) — type ကို compile time မှာ စစ်တယ်။ Variable တစ်ခုက integer ဆိုရင် string ထည့်လို့ မရဘူး၊ compile လုပ်တဲ့အချိန်မှာပဲ error ပြတယ်။

**Dynamic typing** (Python, JavaScript, Ruby, PHP) — type ကို runtime မှာ စစ်တယ်။ Variable တစ်ခုက အခု integer ဖြစ်နေပေမယ့် နောက်တစ်ကြောင်းမှာ string ဖြစ်သွားနိုင်တယ်။

```python
# Python — dynamic
x = 10
x = "hello"      # OK, type ပြောင်းသွားတယ်
print(x + 5)     # runtime မှာမှ error တက်မယ်
```

```kotlin
// Kotlin — static
var x = 10
x = "hello"      // compile error — run တောင် မလုပ်ရသေးဘူး
```

Static typing ရဲ့ အကျိုးတွေ —

- Error ကို စောစော တွေ့တယ် (user ဆီ မရောက်ခင်)။
- Compiler က type သိလို့ optimization ပိုလုပ်နိုင်တယ် — မြန်တယ်။
- Code ဖတ်တဲ့သူက function တစ်ခုက ဘာလက်ခံပြီး ဘာပြန်ပေးလဲ type ကြည့်ရုံနဲ့ သိတယ်။
- IDE က autocomplete, refactoring ကို တိတိကျကျ ကူညီနိုင်တယ်။

Dynamic typing ရဲ့ အကျိုးတွေ —

- Code တိုတယ်၊ မြန်မြန် ရေးလို့ရတယ် — prototype အတွက် ကောင်းတယ်။
- **Duck typing** — "ဘဲလို အော်ပြီး ဘဲလို လျှောက်ရင် ဘဲပဲ"။ Object တစ်ခုမှာ လိုအပ်တဲ့ method ရှိရင် သုံးလို့ရတယ်၊ class အမျိုးအစား တူစရာ မလိုဘူး။
- `eval` လိုမျိုး runtime မှာ code ထုတ်လုပ်တာတွေ လုပ်လို့ရတယ်။

အားနည်းချက်ကတော့ dynamic မှာ type error က runtime ရောက်မှ ပေါ်တယ် — user က အဲဒီ code path ကို ထိမိမှ crash ဖြစ်တယ်။ ဒါကြောင့် dynamic language တွေမှာ **test ရေးတာက ပိုအရေးကြီးတယ်** — compiler က မစစ်ပေးတဲ့ အရာကို test က စစ်ပေးရတယ်။

အလယ်အလတ် လမ်းတွေလည်း ရှိတယ် — TypeScript (JavaScript ပေါ်မှာ type ထပ်ထည့်)၊ Python ရဲ့ type hints၊ Kotlin ရဲ့ type inference (type မရေးရပေမယ့် compiler က ခန့်မှန်းပြီး စစ်ပေးတယ်)။ ခေတ်သစ် ဦးတည်ချက်က "static ရဲ့ လုံခြုံမှုကို dynamic ရဲ့ လွယ်ကူမှုနဲ့ ပေါင်းတာ" ပဲ။

ဘယ်ဟာ ပိုကောင်းလဲဆိုတာ ပြဿနာပေါ် မူတည်တယ် — တစ်ယောက်တည်း ရေးတဲ့ script သေးသေးလေးအတွက် dynamic က မြန်တယ်။ လူအများနဲ့ နှစ်ရှည် ထိန်းသိမ်းရမယ့် system အတွက် static က လုံခြုံတယ်။ VPN app ကို Kotlin (static) နဲ့ ရေးထားတာက မှန်တဲ့ ရွေးချယ်မှုပဲ — user ဖုန်းပေါ်မှာ crash ဖြစ်တာထက် compile time မှာ error တွေ့တာ ပိုကောင်းတယ်။

## Algorithms and Data Structures: A Pair

Algorithm ဆိုတာ ပြဿနာတစ်ခုကို ဖြေရှင်းတဲ့ **ယုံကြည်စိတ်ချရတဲ့ အဆင့်လိုက် လုပ်ထုံး** ပဲ။ Data structure ဆိုတာ data ကို သိမ်းထားတဲ့ ပုံစံ။ ဒီနှစ်ခုက သီးခြား ဘာသာရပ်တွေ မဟုတ်ဘူး — **အတွဲလိုက်** ဖြစ်တယ်။ Data ကို ဘယ်လိုသိမ်းထားလဲဆိုတာက ဘယ် algorithm သုံးလို့ရလဲကို ဆုံးဖြတ်တယ်။

ဥပမာ — နာမည် 1,000,000 ထဲက တစ်ခုကို ရှာချင်တယ် ဆိုပါစို့။

- **Linear search** — စာရင်းကို အစကနေ တစ်ခုချင်း စစ်သွား။ ပျမ်းမျှ 500,000 ခါ စစ်ရမယ်။ Data က စီထားစရာ မလိုဘူး။
- **Binary search** — data က **စီထားပြီးသား** ဆိုရင် အလယ်ကနေ စစ်ပြီး တစ်ဝက်စီ ချုံ့သွား။ 1,000,000 ခုအတွက် အများဆုံး 20 ခါပဲ စစ်ရတယ်။

20 နဲ့ 500,000 — ဒါက algorithm ရွေးချယ်မှုရဲ့ စွမ်းအားပဲ။ ဒါပေမယ့် binary search က စီထားတဲ့ data လိုတယ် — စီထားတဲ့ ပုံစံကို ထိန်းသိမ်းရတဲ့ ကုန်ကျစရိတ် ရှိတယ်။ Data အသစ် ထည့်တိုင်း နေရာမှန်မှာ ထည့်ရတယ်။ ဒါက **trade-off** ပဲ — ရှာတာ မြန်ချင်ရင် ထည့်တာ နှေးမယ်၊ ထည့်တာ မြန်ချင်ရင် ရှာတာ နှေးမယ်။

**Big-O notation** က ဒီ trade-off ကို ပြောတဲ့ ဘာသာစကားပဲ။

| Big-O | အဓိပ္ပာယ် | n=1,000,000 ဆိုရင် |
|---|---|---|
| O(1) | Data များလည်း အချိန်တူ | 1 ဆင့် |
| O(log n) | တစ်ဝက်စီ ချုံ့သွား | ~20 ဆင့် |
| O(n) | Data နဲ့ အချိုး တိုက်ရိုက် | 1,000,000 ဆင့် |
| O(n log n) | ကောင်းတဲ့ sorting | ~20,000,000 ဆင့် |
| O(n²) | နှစ်ထပ် loop | 1,000,000,000,000 ဆင့် — မဖြစ်နိုင်တော့ဘူး |

Big-O ကို နားလည်ဖို့ အဓိက အတွေးက — **n ကြီးလာရင် ဘာဖြစ်မလဲ** ဆိုတာပဲ။ n=10 မှာ O(n²) က 100 ဆင့်ပဲ ရှိလို့ ပြဿနာ မရှိဘူး။ n=1,000,000 မှာ O(n²) က စကြဝဠာ အသက်ထက်တောင် ကြာသွားမယ်။ ဒါကြောင့် "ကိုယ့် code က အခု မြန်နေတယ်" ဆိုတာ မလုံလောက်ဘူး — data ကြီးလာရင် ဘာဖြစ်မလဲ မေးရမယ်။

Data structure ရွေးချယ်မှုရဲ့ လက်တွေ့ ဥပမာတွေ —

- **Array/list** — index နဲ့ တိုက်ရိုက် ယူတာ မြန်တယ် O(1)၊ အလယ်မှာ ထည့်တာ နှေးတယ် O(n)။
- **Hash map/dictionary** — key နဲ့ ရှာတာ ပျမ်းမျှ O(1)။ User ID နဲ့ user ရှာတာမျိုးအတွက် အကောင်းဆုံး။
- **Tree** — စီထားတဲ့ data ကို ရှာတာ၊ ထည့်တာ နှစ်ခုလုံး O(log n)။ Database index တွေရဲ့ အခြေခံ (B-Tree)။
- **Queue** — အရင်ဝင်တာ အရင်ထွက်။ Job queue, message queue တို့ရဲ့ အခြေခံ။

VPN service မှာ user subscription key နဲ့ user ကို ရှာရတယ်ဆိုပါစို့။ User 100 ပဲ ရှိရင် list ကို လှည့်ရှာလည်း ရတယ်။ User 100,000 ဖြစ်လာရင် request တိုင်းမှာ list အကုန် လှည့်ရှာရတာ server ကို သတ်ပစ်မယ်။ Hash map ပြောင်းလိုက်ရုံနဲ့ ရှာချိန်က မပြောင်းလဲတော့ဘူး။ ဒါက data structure အသိက လက်တွေ့မှာ ငွေကုန်သက်သာစေတဲ့ နေရာပဲ။

## Chauffeur Knowledge vs Real Knowledge

Thet Khine ပြောလေ့ရှိတဲ့ ပုံပြင်တစ်ခု ရှိတယ် — ရူပဗေဒပညာရှင် Planck ရဲ့ ကားမောင်းသမား (chauffeur) က သူ့ဆရာရဲ့ lecture ကို အကြိမ်များစွာ ကြားဖူးလို့ အလွတ်ရွတ်ပြနိုင်တယ်။ ဒါပေမယ့် မေးခွန်းအသစ် မေးလိုက်ရင် မဖြေနိုင်ဘူး — သူက စကားလုံးတွေကို မှတ်မိတာ၊ အတွေးကို နားလည်တာ မဟုတ်ဘူး။

ဒါကို **chauffeur knowledge** လို့ ခေါ်တယ် — ချောချောမွေ့မွေ့ ရွတ်ပြနိုင်ပေမယ့် တကယ် မသိတဲ့ အသိ။ Programming မှာလည်း ဒါက အများကြီး ရှိတယ်။

- "Kubernetes က container orchestration လုပ်တယ်" လို့ ပြောနိုင်ပေမယ့် container ဆိုတာ process တစ်ခုပဲ ဆိုတာ မသိတာ။
- "Index ထည့်ရင် query မြန်တယ်" လို့ သိပေမယ့် index က B-Tree ဖြစ်ပြီး ရေးတာကို နှေးစေတယ်ဆိုတာ မသိတာ။
- Tutorial ကြည့်ပြီး code လိုက်ရေးနိုင်ပေမယ့် error အသစ် ပေါ်လာရင် ဘယ်က စစစ်ရမလဲ မသိတာ။

ကိုယ့်ကိုယ်ကို စမ်းတဲ့ နည်းလမ်းတွေ —

1. **ရှင်းပြကြည့်ပါ** — အကြောင်းအရာတစ်ခုကို သူငယ်ချင်းတစ်ယောက်ကို ကိုယ့်စကားနဲ့ ရှင်းပြကြည့်ပါ။ ရှင်းပြရင်း ထစ်သွားတဲ့နေရာက ကိုယ်မသိတဲ့နေရာပဲ။
2. **တည်ဆောက်ကြည့်ပါ** — web server ကို framework မပါဘဲ ရေးကြည့်တာ၊ interpreter သေးသေးလေး ရေးကြည့်တာ။ တည်ဆောက်ရင်းနဲ့ ဖုံးကွယ်ထားတဲ့ အလွှာတွေ ပေါ်လာတယ်။
3. **ဘာဖြစ်မလဲ ခန့်မှန်းပါ** — code မ run ခင် အဖြေကို ခန့်မှန်းပြီး မှတ်ထားပါ။ ခန့်မှန်းမှားရင် ကိုယ့် mental model မှာ အပေါက်ရှိတယ်။
4. **ပျက်အောင် လုပ်ကြည့်ပါ** — lab မှာ တမင် ဖျက်ကြည့်ပြီး ဘာဖြစ်လဲ ကြည့်ပါ။ ပျက်ပုံကို နားလည်မှ ပြင်ပုံကို နားလည်တယ်။

နောက်ထပ် အရေးကြီးတာက **ကိုယ်မသိတာကို သိတာ** ပဲ။ ကျွမ်းကျင်မှု အဆင့်လေးဆင့်မှာ အန္တရာယ်အရှိဆုံးက ပထမအဆင့် — မသိတာကိုတောင် မသိတဲ့ အဆင့် (unconscious incompetence)။ "ငါ့သင်ယူမှုက တိမ်နေတယ်" လို့ ခံစားရတာက ဒုတိယအဆင့်ကို ရောက်လာတာ — မသိတာကို သိလာတာ။ ဒါက နောက်ဆုတ်တာ မဟုတ်ဘူး၊ တိုးတက်တာ ဖြစ်တယ်။

Harry Yan ရဲ့ self-teach CS လမ်းကြောင်းကလည်း ဒီအတွေးပဲ — CS50x ကနေ စပြီး၊ Python ပြီးရင် C၊ discrete maths၊ data structures & algorithms၊ computer architecture၊ operating systems၊ networking၊ databases၊ software engineering ဆိုပြီး အခြေခံကို စနစ်တကျ တည်ဆောက်တာ။ သူ့ရဲ့ 80:20 စည်းကမ်းကလည်း အလားတူပဲ — networking, OS, systems language တစ်ခု, scripting language တစ်ခု, data structures, algorithms, Linux admin, SQL database တစ်ခု, system design ဆိုတဲ့ အခြေခံအစုကို အရင် ကျွမ်းအောင်လုပ်ရင် ကျန်တာတွေက အဲဒီအပေါ်မှာ တည်ဆောက်လို့ရတယ်။

> မှတ်ထားရန် — resource တွေက အများပြည်သူ အတွက် ဖွင့်ထားပြီးသား။ စောင့်နေရတာက သင်ပေးမယ့်သူကို မဟုတ်ဘူး၊ ကိုယ့်ကိုယ်ကို စတင်ဖို့ပဲ။

## How the Teacher Thinks

**Thet Khine** ရဲ့ စဉ်းစားပုံကို စကားတစ်ခွန်းနဲ့ ပြောရရင် — **အဓိပ္ပာယ်ဖွင့်ဆိုချက်တွေကို တိတိကျကျ ခွဲခြားပြီး အောက်တစ်လွှာ ဆင်းကြည့်တာ**။ Encapsulation နဲ့ data hiding မတူဘူး၊ DI နဲ့ IoC မတူဘူး၊ architecture, design, engineering မတူဘူး၊ execution time နဲ့ response time မတူဘူး။ အသုံးအနှုန်းနှစ်ခုကို ရောထွေးနေရင် စဉ်းစားမှုလည်း ရောထွေးနေတတ်တယ်။ သူ့ရဲ့ အဆင့်မြင့် သင်တန်းတွေရဲ့ အဓိကအပိုင်းက framework အသစ်တွေ မဟုတ်ဘဲ clean code, SOLID, design patterns, TDD, refactoring ဆိုတဲ့ design နဲ့ quality အပိုင်းတွေ ဖြစ်တယ် — framework တွေက လည်ပတ်ပြောင်းလဲနေပေမယ့် ဒါတွေက မပြောင်းဘူး။

**Harry Yan** ကတော့ အခြေခံကို အရင်၊ framework ကို နောက်မှ ဆိုတဲ့ အစဉ်ကို တင်းတင်းကျပ်ကျပ် ကိုင်ထားတယ်။ သူကိုယ်တိုင် junior ဖြစ်ခဲ့ဖူးတာ၊ cloud networking မှာ ရှုပ်ထွေးခဲ့ဖူးတာတွေကို ပွင့်ပွင့်လင်းလင်း ရေးထားတယ် — ဆရာဆိုတာ မရှုပ်ထွေးဖူးတဲ့သူ မဟုတ်ဘူး၊ ရှုပ်ထွေးမှုကို ဖြတ်ကျော်လာပြီး လမ်းကို ပြန်ညွှန်ပြနိုင်တဲ့သူ ဖြစ်တယ်။

နှစ်ယောက်လုံးရဲ့ တူညီချက်က **ကိုယ်တိုင် သင်ယူမှုကို တာဝန်ယူတာ** ပဲ။ စာအုပ်တွေ၊ free course တွေ၊ engineering blog တွေ အကုန် ဖွင့်ထားပြီးသား ဖြစ်လို့ "သင်ပေးမယ့်သူ မရှိလို့" ဆိုတဲ့ အကြောင်းပြချက်က မခိုင်တော့ဘူး။

## Real-Life Case

William ရဲ့ ကိုယ်ပိုင် အခြေအနေကို ကြည့်ရအောင်။ VPN service ကို run နေတယ် — Android app (Kotlin), Cloudflare Workers backend, Xray panels, subscription service။ ဒါက တကယ့် production system တစ်ခုပဲ၊ user အစစ်တွေ ရှိတယ်။

ဒီအတွေ့အကြုံက တန်ဖိုးရှိတယ်၊ ဒါပေမယ့် အပေါက်တွေလည်း ရှိတယ်။ ဥပမာ — subscription key ရှာတဲ့ code က user များလာရင် နှေးသွားနိုင်တာ (data structure အသိ)၊ app က crash ဖြစ်ရင် thread ဘယ်ဟာမှာ ဖြစ်တာလဲ (concurrency အသိ)၊ server ကျရင် retry storm ဖြစ်နိုင်တာ (networking အသိ)။ ဒီအပေါက်တွေက "ငါ တိမ်နေတယ်" ဆိုတဲ့ ခံစားချက်ရဲ့ အရင်းအမြစ်ပဲ ဖြစ်နိုင်တယ်။

ဖြေရှင်းပုံက အကုန်လုံးကို တစ်ပြိုင်တည်း သင်ဖို့ မဟုတ်ဘူး။ ကိုယ့် system မှာ ထိတွေ့နေတဲ့ အပိုင်းတွေကနေ စပြီး တစ်လွှာချင်း နက်အောင် ဆင်းသွားတာပဲ။ Xray က ဘယ်လို အလုပ်လုပ်လဲ → proxy protocol က ဘယ်လိုလဲ → TCP/UDP က ဘယ်လိုလဲ → socket နဲ့ epoll က ဘယ်လိုလဲ။ ဒီလို ကိုယ့်အလုပ်နဲ့ ချိတ်ပြီး သင်ရင် theory က စာအုပ်ထဲက စာသား မဟုတ်တော့ဘဲ ကိုယ့် system ကို ရှင်းပြတဲ့ မြေပုံ ဖြစ်လာတယ်။

နောက်တစ်မျိုး — school admin system တွေမှာ student record ရှာတာ၊ timetable စီတာတွေက data structure နဲ့ algorithm ပြဿနာတွေပဲ ဖြစ်တယ်။ Student 5,000 ရဲ့ record ကို ရှာတာ၊ teacher နဲ့ class ကို တိုက်ဆိုင်စီတာ — ဒါတွေကို Big-O အမြင်နဲ့ ကြည့်တတ်ရင် Sheets/Apps Script မှာတောင် ပိုမြန်တဲ့ ဖြေရှင်းချက် ရေးနိုင်လာတယ်။

## Try This in Your Lab

1. **Binary search ကို ကိုယ်တိုင် တိုင်းပါ။** Python နဲ့ နံပါတ် 1,000,000 စာရင်းတစ်ခု ထုတ်ပြီး linear search နဲ့ binary search (`bisect` module) တို့ကို `time` နဲ့ တိုင်းယှဉ်ကြည့်ပါ။ ကွာခြားချက်ကို ကိုယ့်မျက်စိနဲ့ မြင်ရရင် Big-O က စာသားကနေ အတွေ့အကြုံ ဖြစ်သွားမယ်။
2. **Semantics ကွာခြားချက်ကို စမ်းပါ။** Python မှာ `0.1 + 0.2`, `7 / 2`, list copy လုပ်ပြီး ပြင်ကြည့်တာ (`a = [1,2]; b = a; b.append(3); print(a)`) တို့ကို run ကြည့်ပြီး ဘာလို့ ဒီလိုဖြစ်လဲ ကိုယ့်စကားနဲ့ ရေးမှတ်ပါ။ `b = a` က copy မဟုတ်ဘဲ reference ဆိုတာ ဒီနေရာမှာ ရှင်းသွားမယ်။
3. **Interpreter သေးသေးလေး ရေးကြည့်ပါ။** `1 + 2 * 3` လို ဂဏန်းဖော်ပြချက်ကို ဖတ်ပြီး တွက်ပေးတဲ့ program သေးသေးလေး ရေးကြည့်ပါ — အရင် token ခွဲ၊ ပြီးရင် parse လုပ်၊ ပြီးရင် တွက်။ Syntax နဲ့ semantics ကို ခွဲခြားမြင်ရတဲ့ အကောင်းဆုံး လေ့ကျင့်ခန်းပဲ။ (Lab server မှာ လုပ်ပါ၊ production မှာ မလုပ်ရ။)

---

## Sources

ဒီ note က အောက်က ဆရာနှစ်ယောက်ရဲ့ post/article တွေက အတွေးအခေါ်တွေကို အခြေခံပြီး ကိုယ့်စကားနဲ့ ပြန်ရေးထားတာပါ။ မူရင်းတွေကို ကိုယ်တိုင် ဖတ်ကြည့်ဖို့ တိုက်တွန်းပါတယ်။

- Thet Khine — Facebook profile (coding ≠ CS, syntax→semantics→pragmatics, static vs dynamic typing, algorithms & data structures, chauffeur knowledge): https://facebook.com/thet.khine.587
- Harry Yan — Self-teaching Computer Science (full curriculum): https://harryyan.uk/article15.html
- Harry Yan — Programming's 80:20 rule (foundations first): https://harryyan.uk/article8.html
