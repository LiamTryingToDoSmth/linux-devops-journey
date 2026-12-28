# How Computers Really Run Your Code

Deep Theory Note · Deepens Weeks 1, 2, 5, 6, 15 · Teachers: Thet Khine, Harry Yan

ဒီ note က command ရိုက်တတ်ရုံ အဆင့်ကို ကျော်ပြီး "အထဲမှာ တကယ် ဘာဖြစ်နေလဲ" ဆိုတာကို လိုက်ကြည့်တဲ့ note ပါ။ Week 1 မှာ terminal၊ Week 2 မှာ filesystem၊ Week 5 မှာ process၊ Week 6 မှာ systemd service၊ Week 15 မှာ performance တို့ကို သင်ခဲ့တယ်။ ဒါတွေအားလုံးရဲ့ အောက်ခြေမှာ မေးခွန်းတစ်ခုတည်း ရှိတယ် — **ကိုယ်ရေးလိုက်တဲ့ code က CPU ပေါ်မှာ ဘယ်လို အသက်ဝင်လာတာလဲ။**

ဒါကို သိရင် အကျိုးက လက်တွေ့ကျတယ်။ Server နှေးတယ်ဆိုရင် CPU လား၊ IO စောင့်နေတာလား၊ memory လား ခွဲခြားတတ်လာမယ်။ "ဒီ language က ပိုမြန်တယ်" ဆိုတဲ့ အငြင်းပွားမှုတွေကို နံပါတ်နဲ့ ဖြေရှင်းတတ်လာမယ်။ VPN server ပေါ်က proxy process တစ်ခု user ထောင်ချီကို ဘာလို့ တစ်ပြိုင်တည်း ကိုင်တွယ်နိုင်လဲ ဆိုတာလည်း ရှင်းလာမယ်။

> အဓိက အတွေးအခေါ် — program တစ်ခုကို သုံးတတ်တာနဲ့ နားလည်တာ မတူဘူး။ အောက်တစ်လွှာကို ဆင်းကြည့်တတ်မှ နားလည်တာ။

## From Source Code to Machine Code

CPU က Python လည်း မသိဘူး၊ JavaScript လည်း မသိဘူး၊ Kotlin လည်း မသိဘူး။ CPU နားလည်တာက **machine code** လို့ခေါ်တဲ့ နံပါတ်ညွှန်ကြားချက်တွေ (instructions) ပဲ — "memory address X က တန်ဖိုးကို register Y ထဲ ထည့်"၊ "နှစ်ခု ပေါင်း"၊ "အခြေအနေမှန်ရင် ဟိုနေရာကို ခုန်" ဆိုတာမျိုးတွေ။

ဒါကြောင့် code တိုင်းက CPU ဆီ မရောက်ခင် ဘာသာပြန်ခံရတယ်။ လမ်းကြောင်း သုံးမျိုးရှိတယ်။

- **Compiled** — C, Go, Rust လိုမျိုး။ Compiler က source code ကို ကြိုတင်ပြီး machine code binary အဖြစ် ပြောင်းထားတယ်။ Run တဲ့အချိန်မှာ ဘာသာပြန်စရာ မလိုတော့ဘူး။
- **Interpreted** — Python, PHP လိုမျိုး။ Interpreter ဆိုတဲ့ program တစ်ခုက ကိုယ့် code ကို ဖတ်ပြီး တစ်ကြောင်းချင်း လုပ်ဆောင်ပေးတယ်။ တကယ် CPU ပေါ် run နေတာက interpreter ရဲ့ machine code ပဲ။
- **JIT (Just-In-Time)** — JavaScript (V8 engine), Java (JVM) လိုမျိုး။ အစမှာ interpret လုပ်ရင်း မကြာခဏ run တဲ့ အပိုင်းတွေကို run နေတုန်းမှာပဲ machine code အဖြစ် compile လုပ်ပစ်တယ်။

ဥပမာ — browser ထဲက JavaScript တစ်ကြောင်း run တယ်ဆိုတာ အဆင့်တွေ အများကြီး ဖြတ်ရတယ်။

1. JS engine က source text ကို ဖတ်ပြီး **AST (Abstract Syntax Tree)** လို့ခေါ်တဲ့ သစ်ပင်ပုံစံ ဖွဲ့စည်းပုံ တည်ဆောက်တယ်။
2. AST ကနေ **bytecode** ထုတ်ပြီး interpreter က run တယ်။
3. အကြိမ်များများ run တဲ့ function တွေကို JIT compiler က machine code အဖြစ် ပြောင်းပြီး သိမ်းထားတယ်။
4. နောက်တစ်ခါ အဲဒီ function ခေါ်ရင် machine code ကို တိုက်ရိုက် run တယ် — မြန်သွားတယ်။

ဒါကြောင့် "JavaScript က နှေးတယ်" ဆိုတဲ့ စကားက အမြဲမှန်တာ မဟုတ်ဘူး။ Hot loop ထဲမှာ JIT compile ဖြစ်ပြီးသားဆိုရင် machine code အနေနဲ့ တော်တော်မြန်တယ်။ ဒါပေမယ့် စစချင်း run တဲ့ အချိန် (cold start) မှာတော့ ဘာသာပြန်ခ ပေးရတယ်။

CPU ကိုယ်တိုင်ကလည်း တစ်ကြောင်းချင်း စီတန်းပြီး လုပ်တာ မဟုတ်ဘူး။ Modern CPU တွေက instruction တွေကို ကြိုဖတ် (prefetch)၊ အစဉ်ပြောင်းပြီး လုပ် (out-of-order execution)၊ နောက်ဘာလာမလဲ ခန့်မှန်း (branch prediction) တာတွေ လုပ်တယ်။ ဒါကြောင့် တူညီတဲ့ code ကိုပဲ data ပုံစံပြောင်းလိုက်ရင် အမြန်နှုန်း အများကြီး ကွာသွားတတ်တယ် — ခန့်မှန်းချက် မှားတိုင်း CPU က လုပ်ပြီးသား အလုပ်တွေ စွန့်ပစ်ပြီး ပြန်စရလို့ပဲ။

> မှတ်ထားရန် — "code run တယ်" ဆိုတာ စာသားကနေ machine code အထိ ဘာသာပြန်အလွှာတွေ ဖြတ်လာတဲ့ ခရီးပါ။ အလွှာတိုင်းမှာ ကုန်ကျစရိတ် ရှိတယ်။

## What an Operating System Really Does

Operating System (OS) ဆိုတာ app တွေ run ဖို့ နောက်ခံပုံစံ မဟုတ်ဘူး။ OS ရဲ့ တကယ့်အလုပ်က သုံးခုပဲ ရှိတယ်။

1. **Referee (ဒိုင်)** — program အများကြီးက CPU, memory, disk, network ကို လုနေတာကို စည်းကမ်းနဲ့ ခွဲဝေပေးတယ်။
2. **Translator (ဘာသာပြန်)** — hardware တစ်ခုချင်းစီရဲ့ ကွဲပြားတဲ့ အလုပ်လုပ်ပုံကို program တွေအတွက် တူညီတဲ့ မျက်နှာစာ (interface) အဖြစ် ပြောင်းပေးတယ်။ File ဖတ်တယ်ဆိုတာ SSD ဖြစ်ဖြစ်၊ network drive ဖြစ်ဖြစ် တူညီတဲ့ `read()` ပဲ။
3. **Protector (ကာကွယ်သူ)** — program တစ်ခုက တခြားတစ်ခုရဲ့ memory ကို ဝင်မွှေလို့ မရအောင်၊ hardware ကို တိုက်ရိုက် ထိလို့ မရအောင် တားထားတယ်။

ဒီကာကွယ်မှုကို လုပ်တဲ့ နည်းလမ်းက **user mode နဲ့ kernel mode** ခွဲထားတာပဲ။ CPU ကိုယ်တိုင်မှာ privilege level တွေ ရှိတယ်။ ကိုယ့် program တွေက user mode မှာ run တယ် — ကိုယ့် memory အကွက်လေးထဲမှာပဲ နေရတယ်၊ hardware ကို တိုက်ရိုက် ထိခွင့် မရှိဘူး။ OS ရဲ့ အဓိကအပိုင်း **kernel** ကတော့ kernel mode မှာ run တယ် — အကုန်လုံးကို ထိခွင့် ရှိတယ်။

ဒါဆို program တစ်ခုက file ဖတ်ချင်၊ network ပို့ချင်ရင် ဘယ်လိုလုပ်မလဲ။ **System call (syscall)** ကနေတစ်ဆင့် kernel ကို တောင်းဆိုရတယ်။

```text
your program (user mode)
    │  read(fd, buffer, 4096)   ← syscall တောင်းဆိုချက်
    ▼
kernel (kernel mode)  →  disk/network hardware ကို တကယ်ထိတယ်
    │
    ▼  data ပြန်ပေး
your program ဆက်လုပ်
```

Syscall တိုင်းမှာ ကုန်ကျစရိတ် ရှိတယ် — user mode ကနေ kernel mode ကို ကူးပြောင်းရတာ၊ kernel က စစ်ဆေးရတာ၊ ပြန်ကူးလာရတာ။ တစ်ခါချင်းဆိုရင် nanosecond/microsecond အဆင့်ပဲ ရှိပေမယ့် တစ်စက္ကန့်ကို အကြိမ်သန်းချီ လုပ်ရင် ဒီကုန်ကျစရိတ်က စုလာတယ်။ ဒါကြောင့် performance ကောင်းတဲ့ program တွေက syscall အရေအတွက်ကို လျှော့ဖို့ ကြိုးစားကြတယ် — ဥပမာ file ကို တစ်လုံးချင်း မဖတ်ဘဲ 4KB/64KB အတုံးလိုက် (buffer) ဖတ်တာမျိုး။

ဥပမာ — `cat file.txt` လို့ ရိုက်လိုက်ရင် နောက်ကွယ်မှာ syscall တွေ အစဉ်လိုက် ဖြစ်သွားတယ်။

```text
execve("/usr/bin/cat", ...)   program ကို memory ထဲ တင်
openat("file.txt", O_RDONLY)  file ဖွင့်၊ fd (file descriptor) နံပါတ်တစ်ခု ရ
read(3, buffer, 131072)       fd 3 ကနေ data ဖတ်
write(1, buffer, 1024)        fd 1 (stdout/terminal) ကို ရေး
close(3)                      file ပိတ်
exit_group(0)                 ပြီးဆုံး
```

**File descriptor (fd)** ဆိုတာ kernel က ပေးတဲ့ နံပါတ်လေးတစ်ခုပဲ — "ဒီနံပါတ်က ဖွင့်ထားတဲ့ file/socket တစ်ခုကို ကိုယ်စားပြုတယ်" ဆိုတဲ့ လက်မှတ်မျိုး။ fd 0 = stdin (keyboard), fd 1 = stdout (terminal), fd 2 = stderr (error output) ဆိုတာ ပုံသေပဲ။ Socket တွေလည်း fd ပဲ — network connection တစ်ခုချင်းစီဟာ fd နံပါတ်တစ်ခု ဖြစ်တယ်။ ဒါကြောင့် server တစ်ခုက connection 10,000 ကိုင်တွယ်တယ်ဆိုတာ fd 10,000 ဖွင့်ထားတာပဲ ဖြစ်တယ်။

## Process vs Thread: Who Shares What

Week 5 မှာ process ဆိုတာ memory ထဲ အသက်ဝင်နေတဲ့ program လို့ သင်ခဲ့တယ်။ အခု ပိုနက်အောင် ကြည့်ရအောင်။

**Process** တစ်ခုမှာ ကိုယ်ပိုင် **virtual address space** ရှိတယ် — ကိုယ်ပိုင် memory ကမ္ဘာလေးတစ်ခု။ တခြား process ရဲ့ memory ကို မြင်လို့လည်း မရ၊ ထိလို့လည်း မရဘူး။ ဒီ ခွဲခြားထားမှုက လုံခြုံရေးအတွက် ကောင်းတယ် — process တစ်ခု crash ဖြစ်ရင် တခြားဟာတွေ မထိခိုက်ဘူး။ ဒါပေမယ့် process အသစ် ဖန်တီးရတာ ဈေးကြီးတယ် (memory အသစ်၊ fd စာရင်းအသစ် စသဖြင့်)။

**Thread** ဆိုတာ process တစ်ခုအတွင်းက execution လမ်းကြောင်းတစ်ခု။ Thread အများကြီးက process တစ်ခုတည်းရဲ့ memory ကို **မျှဝေသုံးတယ်**။ ဖန်တီးရတာ ဈေးသက်သာတယ်၊ data မျှဝေရတာ လွယ်တယ်။ ဒါပေမယ့် အန္တရာယ်လည်း ရှိတယ် — thread နှစ်ခုက memory တစ်ခုတည်းကို တစ်ပြိုင်တည်း ပြင်ရင် **race condition** ဖြစ်ပြီး data ပျက်သွားနိုင်တယ်။

| | Process | Thread |
|---|---|---|
| Memory | ကိုယ်ပိုင် သီးခြား | Process အတွင်း မျှဝေ |
| ဖန်တီးခ | ဈေးကြီး | ဈေးသက်သာ |
| Crash ဖြစ်ရင် | သူ့ဘာသာပဲ သေ | Process တစ်ခုလုံး သေနိုင် |
| Data မျှဝေမှု | ခက်တယ် (IPC လိုတယ်) | လွယ်တယ် (ဒါပေမယ့် race condition သတိ) |

ဥပမာ — nginx က worker process အများကြီး သုံးတယ်။ Worker တစ်ခု crash ဖြစ်ရင် master က အသစ်တစ်ခု ပြန်စပေးတယ်၊ ကျန်တဲ့ worker တွေ ဆက်အလုပ်လုပ်တယ်။ ဒါက process ခွဲထားခြင်းရဲ့ အကျိုးပဲ။ ဆန့်ကျင်ဘက်မှာ database server တွေက thread အများကြီး သုံးတတ်တယ် — data မျှဝေဖို့ လိုလို့ပဲ။

Android app မှာလည်း ဒီသဘောတရား အတူတူပဲ။ App တစ်ခုက process တစ်ခု၊ အဲဒီအထဲမှာ **main thread (UI thread)** က screen ဆွဲတယ်။ Network call ကို main thread ပေါ်မှာ လုပ်မိရင် screen က ရပ်သွားပြီး ANR (Application Not Responding) ဖြစ်တယ်။ ဒါကြောင့် network အလုပ်ကို background thread/coroutine မှာ လုပ်ရတာပဲ။

---

## Context Switching: The Hidden Tax

CPU core တစ်ခုက တစ်ချိန်မှာ thread တစ်ခုတည်းကိုပဲ run လို့ရတယ်။ ဒါပေမယ့် server မှာ thread ရာချီ၊ ထောင်ချီ ရှိနေတယ်။ Kernel scheduler က thread တွေကို အလှည့်ကျ လဲလှယ်ပေးတယ် — ဒီလဲလှယ်မှုကို **context switch** လို့ ခေါ်တယ်။

Context switch တစ်ခုမှာ ဘာတွေဖြစ်လဲဆိုတော့ —

1. လက်ရှိ thread ရဲ့ register တန်ဖိုးတွေ၊ program counter (ဘယ်နေရာအထိ run ပြီးပြီလဲ) ကို သိမ်းတယ်။
2. နောက် thread ရဲ့ သိမ်းထားတဲ့ အခြေအနေကို ပြန်တင်တယ်။
3. Process မတူရင် memory မြေပုံ (page table) ပါ လဲရတယ်။
4. CPU cache ထဲက data တွေက အရင် thread အတွက် ဖြစ်နေလို့ နောက် thread အတွက် အသုံးမဝင်တော့ဘဲ cache miss တွေ များလာတယ်။

အဆင့် ၄ က အရေးကြီးဆုံး ကုန်ကျစရိတ်ပဲ။ Context switch ကိုယ်တိုင်က microsecond အနည်းငယ်ပဲ ကြာပေမယ့် cache အေးသွားတဲ့အတွက် နောက် thread က အရှိန်ပြန်တင်ရတာ ပိုကြာတယ်။

ဒါကြောင့် thread အများကြီး ဖန်တီးတိုင်း မြန်လာတာ မဟုတ်ဘူး။ Core 2 ခုရှိတဲ့ server မှာ CPU အလုပ်ချည်း လုပ်တဲ့ thread 100 ခု run ရင် thread တွေက CPU ကို လုရင်း context switch တွေနဲ့ပဲ အချိန်ကုန်ပြီး thread 2 ခုတည်းထက် **ပိုနှေးသွားနိုင်တယ်**။

ဥပမာ နံပါတ်နဲ့ ကြည့်ရအောင် — request တစ်ခုကို ကိုင်တွယ်ဖို့ CPU အလုပ်က 1ms ပဲ ကြာတယ် ဆိုပါစို့။ ဒါပေမယ့် database ကို စောင့်ရတာ 50ms ကြာတယ်။ Thread တစ်ခုချင်းစီက request တစ်ခုကို အစအဆုံး ကိုင်ထားရင် thread 100 ခုရှိမှ တစ်ပြိုင်တည်း request 100 ကို စောင့်ပေးနိုင်မယ်၊ အဲဒီထဲက 98 ခုလောက်က ဘာမှမလုပ်ဘဲ စောင့်နေတာပဲ။ Memory ကလည်း thread တစ်ခုကို stack 1MB လောက် ယူတတ်တော့ thread 10,000 ဆိုရင် 10GB ကျော် memory ကုန်မယ်။ ဒီပြဿနာကို **C10K problem** (connection 10,000 ကို တစ်ပြိုင်တည်း ကိုင်တွယ်ခြင်း) လို့ ခေါ်ပြီး နောက်အပိုင်းက အဖြေဆီ ခေါ်သွားတယ်။

---

## Blocking vs Non-Blocking IO

Program တစ်ခုရဲ့ အချိန်အများစုက CPU အလုပ်လုပ်နေတာ မဟုတ်ဘဲ **စောင့်နေတာ** ဖြစ်တတ်တယ် — disk က data လာဖို့၊ network က reply လာဖို့၊ database က အဖြေပေးဖို့။ ဒီစောင့်ဆိုင်းမှုကို ကိုင်တွယ်ပုံ နှစ်မျိုးရှိတယ်။

**Blocking IO** — `read()` ခေါ်လိုက်ရင် data မရောက်မချင်း thread က ရပ်စောင့်နေတယ်။ ရိုးရှင်းတယ်၊ code ဖတ်ရလွယ်တယ်။ ဒါပေမယ့် စောင့်နေတဲ့ thread က CPU မစားပေမယ့် memory ယူထားပြီး တခြားအလုပ် လုပ်လို့ မရဘူး။

**Non-blocking IO** — `read()` က data မရှိရင် "မရှိသေးဘူး" လို့ ချက်ချင်း ပြန်ဖြေတယ်။ Program က တခြားအလုပ် ဆက်လုပ်ပြီး နောက်မှ ပြန်စစ်တယ်။ ဒါပေမယ့် fd ထောင်ချီကို တစ်ခုချင်း လှည့်စစ် (polling) နေရင် CPU အလဟဿ ကုန်တယ်။

အဖြေက **event notification** — Linux မှာ **epoll**၊ macOS/BSD မှာ kqueue။ Program က kernel ကို "ဒီ fd တွေ စောင့်ကြည့်ပေးထား၊ data ရောက်တဲ့ fd ရှိရင် ပြောပြ" လို့ အပ်ထားတယ်။ Kernel က အဆင်သင့်ဖြစ်တဲ့ fd စာရင်းကို ပြန်ပေးတယ်။ Thread တစ်ခုတည်းက connection ထောင်ချီကို ကိုင်တွယ်နိုင်သွားတယ် — ဘာလို့လဲဆိုတော့ စောင့်နေချိန်မှာ thread က ပိတ်မိမနေဘဲ အဆင်သင့်ဖြစ်တဲ့ အလုပ်တွေကိုပဲ လိုက်လုပ်နေလို့ပဲ။

ဒါကို **event loop** လို့ ခေါ်တယ်။ Node.js, nginx, Redis တို့ရဲ့ အခြေခံက ဒါပဲ။

```text
event loop (thread တစ်ခု):
  loop:
    ready = epoll_wait()          # kernel က အဆင်သင့် fd တွေ ပြောပြ
    for fd in ready:
        data = read(fd)           # အဆင်သင့်ဖြစ်လို့ မစောင့်ရဘူး
        handle(data)              # တိုတိုတုတ်တုတ် ကိုင်တွယ်
        # ပြီးရင် နောက် ready fd ဆီ သွား
```

သတိထားရမှာက — event loop ထဲမှာ CPU အလုပ် ကြာကြာလုပ်မိရင် (ဥပမာ image processing ကို event loop thread ပေါ်မှာ လုပ်မိရင်) connection အားလုံး ရပ်စောင့်ရတယ်။ Event loop ရဲ့ စည်းကမ်းက "အလုပ်တစ်ခုချင်းစီ တိုရမယ်၊ ကြာရင် တခြား thread ကို လွှဲ" ပဲ။

ဒီနေရာမှာ ခေတ်သစ် အလွှာတွေ ထပ်လာတယ် —

- **Goroutine (Go)** — thread ထက် အများကြီး ပေါ့တဲ့ execution unit။ Go runtime က goroutine ထောင်ချီကို OS thread အနည်းငယ်ပေါ်မှာ schedule လုပ်ပေးတယ်။ Code ကတော့ blocking ပုံစံ ရေးလို့ရပြီး နောက်ကွယ်မှာ epoll သုံးတယ်။
- **Coroutine (Kotlin, Python asyncio)** — function တစ်ခုက စောင့်ရမယ့်နေရာမှာ ရပ်ပြီး (suspend) ထိန်းချုပ်မှုကို ပြန်ပေးတယ်၊ data ရောက်မှ အဲဒီနေရာကနေ ဆက်တယ်။
- **Virtual thread (Java)** — JVM က OS thread အနည်းငယ်ပေါ်မှာ virtual thread သန်းချီ run ပေးတယ်။

သုံးမျိုးလုံးရဲ့ ရည်ရွယ်ချက်က အတူတူပဲ — **code ရေးရတာ ရိုးရှင်းတဲ့ blocking ပုံစံကို ထိန်းထားပြီး အောက်ခြေမှာ non-blocking ရဲ့ ထိရောက်မှုကို ယူတာ**။

---

## Execution Time vs Response Time

"ဘယ် language က ပိုမြန်လဲ" ဆိုတဲ့ မေးခွန်းက ဒီအပိုင်းကို နားလည်ရင် ပျောက်သွားတယ်။ အချိန် နှစ်မျိုးကို ခွဲရမယ်။

- **Execution time** — CPU တကယ် အလုပ်လုပ်နေတဲ့ အချိန်။ ဂဏန်းတွက်တာ၊ data စီတာ၊ encrypt လုပ်တာ။
- **Response time** — user က request ပို့လိုက်ချိန်ကနေ အဖြေရချိန်အထိ စုစုပေါင်း အချိန်။ CPU အလုပ်အပြင် စောင့်ဆိုင်းချိန်တွေ အကုန်ပါတယ်။

ဥပမာ — web API တစ်ခုက request တစ်ခုကို ကိုင်တွယ်တယ်ဆိုပါစို့။

```text
CPU အလုပ် (JSON parse, logic)     :   2 ms
Database query စောင့်ရတာ          :  40 ms
တခြား API ခေါ်တာ စောင့်ရတာ       :  80 ms
Network ခရီး (user ↔ server)       :  60 ms
─────────────────────────────────────────
Response time စုစုပေါင်း           : 182 ms
Execution time (CPU)              :   2 ms  (1% ပဲ!)
```

ဒီအခြေအနေမှာ language ကို C နဲ့ ပြန်ရေးပြီး CPU အလုပ်ကို 2ms ကနေ 0.2ms ဖြစ်အောင် လုပ်လည်း response time က 182ms ကနေ 180.2ms ပဲ ဖြစ်မယ် — user က သတိတောင် ထားမိမှာ မဟုတ်ဘူး။ တကယ် မြန်ချင်ရင် database query ကို optimize လုပ်တာ၊ API call တွေကို တစ်ပြိုင်တည်း ခေါ်တာ (parallel)၊ cache သုံးတာတွေက ပိုထိရောက်တယ်။

ပြောင်းပြန်အခြေအနေလည်း ရှိတယ် — video encode လုပ်တာ၊ password hash တွက်တာ၊ encryption လုပ်တာတွေက CPU အလုပ်ချည်း ဖြစ်လို့ execution time က အဓိကပဲ။ ဒီနေရာမှာတော့ language/compiler ရွေးချယ်မှုက တကယ် အရေးပါတယ်။

> စည်းကမ်း — optimize မလုပ်ခင် အရင်တိုင်းပါ။ အချိန်က CPU မှာလား၊ စောင့်ဆိုင်းမှုမှာလား သိမှ မှန်တဲ့နေရာကို ပြင်နိုင်မယ်။

ဒါကို တိုင်းတဲ့ tool က `time` command ပဲ။

```bash
time sleep 2        # real 2s, user ~0s, sys ~0s → စောင့်နေတာ
time yes > /dev/null & sleep 1; kill %1   # CPU စားနေတာ (lab မှာပဲ စမ်းပါ)
```

`real` က စုစုပေါင်းကြာချိန် (response time သဘော)၊ `user` က program ကိုယ်တိုင် CPU သုံးချိန်၊ `sys` က kernel က သူ့အတွက် အလုပ်လုပ်ပေးချိန်။ `real` က `user+sys` ထက် အများကြီး ကြီးနေရင် program က စောင့်နေတာများတယ်လို့ အဓိပ္ပာယ်ရတယ်။

---

## How the Teacher Thinks

**Thet Khine** ရဲ့ စဉ်းစားပုံက "usage ကနေ mechanism ဆီ ဆင်းကြည့်တာ" ပဲ။ JavaScript ရေးတတ်ရုံနဲ့ မလုံလောက်ဘူး — JS က machine code ဘယ်လို ဖြစ်သွားလဲ သိရမယ်။ Database connection သုံးတတ်ရုံနဲ့ မလုံလောက်ဘူး — အဲဒါက TCP connection + authentication ဖြစ်လို့ ဈေးကြီးတယ်၊ ဒါကြောင့် connection pool လိုတယ် ဆိုတာအထိ သိရမယ်။ သူက cpu.land လို "program တွေ CPU ပေါ် တကယ် ဘယ်လို run လဲ" ရှင်းပြတဲ့ resource တွေကို ညွှန်းလေ့ရှိတယ်။ Execution time နဲ့ response time ကို ခွဲခြားပြတဲ့ သူ့ post ကလည်း ဒီအပိုင်းရဲ့ အခြေခံအတွေးပဲ — အသုံးအနှုန်းနှစ်ခုကို ရောထွေးနေရင် မေးခွန်းကိုယ်တိုင်က မှားနေတတ်တယ်။

**Harry Yan** ကတော့ concurrency အကြောင်း ရေးတဲ့အခါ epoll/kqueue ကနေ စပြီး goroutine, coroutine, virtual thread အထိ အလွှာလိုက် တက်ပြတယ်။ Web server ကို ကိုယ်တိုင် ရေးပြတဲ့ article မှာလည်း framework မသုံးဘဲ socket နဲ့ syscall အဆင့်ကနေ စပြတယ်။ သူ့ရဲ့ ထပ်ခါထပ်ခါ ပြောတဲ့ စကားက "There is no magic" — မှော်အတတ်လို ထင်ရတဲ့ အရာတိုင်းရဲ့ အောက်မှာ ရှင်းပြလို့ရတဲ့ mechanism ရှိတယ်။

နှစ်ယောက်လုံးရဲ့ တူညီတဲ့ အလေ့အကျင့်က — **အဖြေကို မကျက်ဘဲ အကြောင်းရင်းကို လိုက်တာ**။ "Thread အများကြီး မဖန်တီးနဲ့" ဆိုတဲ့ စည်းကမ်းကို ကျက်ထားရင် အခြေအနေပြောင်းရင် သုံးမရတော့ဘူး။ Context switch ကုန်ကျစရိတ်ကို နားလည်ထားရင်တော့ ဘယ်အခြေအနေမှာမဆို ကိုယ်တိုင် ဆုံးဖြတ်နိုင်တယ်။

---

## Real-Life Case

VPN service တစ်ခုရဲ့ proxy server ကို စဉ်းစားကြည့်ပါ။ User 500 က တစ်ပြိုင်တည်း ချိတ်ထားတယ်။ User တစ်ယောက်ချင်းစီရဲ့ traffic က encrypt/decrypt လုပ်ရတယ်၊ packet တွေ forward လုပ်ရတယ်။

Blocking ပုံစံနဲ့ thread တစ်ခုကို connection တစ်ခုစီ ပေးရင် thread 500 ခု လိုမယ်။ Thread တစ်ခုရဲ့ stack က 1MB ဆိုရင် memory 500MB ကုန်မယ် — RAM နည်းတဲ့ VPS မှာ ဒါက ပြဿနာပဲ။ Context switch တွေကလည်း များလာမယ်။

ဒါပေမယ့် လက်တွေ့ proxy software တွေက (Xray လိုမျိုး Go နဲ့ ရေးထားတာတွေ) goroutine နဲ့ epoll ကို သုံးတယ်။ Connection 500 က goroutine 500 ခု ဖြစ်ပေမယ့် OS thread ကတော့ core အရေအတွက်လောက်ပဲ ရှိတယ်။ Data စောင့်နေတဲ့ goroutine တွေက memory အနည်းငယ်ပဲ ယူပြီး အိပ်နေတယ်၊ data ရောက်တဲ့ connection ကိုပဲ kernel က epoll နဲ့ နှိုးပေးတယ်။ ဒါကြောင့် RAM 1GB VPS တစ်ခုက user ရာချီကို ကိုင်တွယ်နိုင်တာပဲ။

နောက်တစ်မျိုး — server နှေးတယ်လို့ user တွေ ပြောလာရင် ပထမဆုံး မေးရမှာက "CPU ပြည့်နေလား၊ ဒါမှမဟုတ် စောင့်နေရတာလား" ပဲ။ `top` မှာ CPU 100% ဆိုရင် execution time ပြဿနာ (encrypt လုပ်ရတာ လေးတာ၊ ဒါမှမဟုတ် တခြား process က CPU လုနေတာ)။ CPU က အားနေပြီး နှေးနေရင် response time ပြဿနာ (network latency, packet loss, DNS) — ဒီနှစ်ခုရဲ့ ဖြေရှင်းပုံက လုံးဝ မတူဘူး။

---

## Try This in Your Lab

**Lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ — production မှာ မလုပ်ရ။**

1. **Syscall တွေကို ကိုယ်တိုင် ကြည့်ပါ။** `strace` တင်ပြီး (`apt install strace -y`) `strace -c ls` နဲ့ `strace -c curl -s https://example.com -o /dev/null` တို့ကို run ကြည့်ပါ။ Syscall အရေအတွက်နဲ့ ဘယ် syscall က အချိန်အများဆုံး ယူလဲ ကြည့်ပါ။ `curl` က network စောင့်ရလို့ `poll`/`recvfrom` မှာ အချိန်ကုန်နေတာ မြင်ရမယ်။
2. **Execution vs response ကို တိုင်းပါ။** `time sleep 3` နဲ့ CPU အလုပ်လုပ်တဲ့ command တစ်ခု (ဥပမာ `time md5sum /dev/zero` ကို စက္ကန့်အနည်းငယ်မှာ Ctrl+C နဲ့ ရပ်တာ) တို့ကို နှိုင်းယှဉ်ပါ။ `real`, `user`, `sys` သုံးခုရဲ့ ကွာခြားချက်ကို ကိုယ့်စကားနဲ့ ရေးမှတ်ပါ။
3. **Thread နဲ့ connection ကို စမ်းပါ။** Python ရှိရင် blocking server သေးသေးလေး ရေးပြီး connection အများကြီး တစ်ပြိုင်တည်း ဖွင့်ကြည့်ပါ။ ပြီးရင် `ss -s` နဲ့ connection အရေအတွက်၊ `ps -o pid,nlwp,comm` နဲ့ thread အရေအတွက်ကို ကြည့်ပါ။ (203.0.113.10 က ဥပမာ IP ပဲ — ကိုယ့် lab IP နဲ့ အစားထိုးပါ။)

---

## Sources

ဒီ note က အောက်က ဆရာနှစ်ယောက်ရဲ့ အတွေးအခေါ်နဲ့ ရှင်းပြပုံတွေကို အခြေခံပြီး ကိုယ့်စကားနဲ့ ပြန်ရေးထားတာပါ။ မူရင်းတွေကို ကိုယ်တိုင် ဖတ်ကြည့်ဖို့ တိုက်တွန်းပါတယ်။

- Thet Khine — Facebook profile (mechanism over usage, execution vs response time, cpu.land share): https://facebook.com/thet.khine.587
- Harry Yan — Concurrency (epoll, goroutines, coroutines, virtual threads): https://harryyan.uk/article64.html
- Harry Yan — Writing a web server in Go (sockets, syscalls): https://harryyan.uk/article22.html
