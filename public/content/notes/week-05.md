# Week 05 Notes — Processes: What Is Running?
25–31 Jan 2027 · Services & Networking

## Goal
Server ပေါ်မှာ တကယ် run နေတာတွေကို ကြည့်တတ်အောင် သင်မယ်။ အပတ်ကုန်ရင် — ✅ program vs process၊ PID၊ parent ရှင်းပြတတ်၊ ✅ `ps aux` ဖတ်တတ်၊ ✅ `top`/`htop` နဲ့ CPU/RAM ဘယ်သူ စားနေလဲ ရှာတတ်၊ ✅ load average ကို core အရေအတွက်နဲ့ နှိုင်းဖတ်တတ်၊ ✅ process တစ်ခုကို `kill` (SIGTERM) နဲ့ ယဉ်ကျေးစွာ ရပ်တတ်၊ `kill -9` က နောက်ဆုံးနည်းလမ်းဆိုတာ သိရမယ်။

> ⚠️ Safety rule — ဒီအပတ် lab ကို **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ Production VPN server မှာ CPU စားတဲ့ dummy process လုံးဝ မစရ၊ မသိတဲ့ process ကို သွားမ kill ရ။ Lab VPS က RAM နည်းတယ် — memory စားတဲ့ dummy ကို lab မှာတောင် မလုပ်ပါနဲ့။

---

## Lesson 1 — What a Process Is: Program, PID, Parent

### Theory: Program vs Process
**Program** ဆိုတာ disk ပေါ်မှာ သိမ်းထားတဲ့ file (ဥပမာ `/usr/sbin/nginx` binary) — အသက်မရှိဘူး၊ စာအုပ်တစ်အုပ်လိုပဲ။ အဲဒီ program ကို run လိုက်မှ memory ထဲမှာ အသက်ဝင်လာတဲ့ အရာကို **process** လို့ ခေါ်တယ်။

> Program = recipe စာအုပ်၊ process = တကယ် ချက်နေတဲ့ ဟင်းအိုး။

Program တစ်ခုတည်းက process အများကြီး ဖြစ်နိုင်တယ် — nginx master process တစ်ခုက worker process လေးခု ဖန်တီးထားတာ၊ terminal နှစ်ခုမှာ `top` နှစ်ခု run ထားတာမျိုး။ ဒါကြောင့် "nginx ရှိနေတယ်" ဆိုတာနဲ့ "nginx ကောင်းကောင်း အလုပ်လုပ်နေတယ်" ဆိုတာ မတူဘူး — process ရဲ့ state နဲ့ CPU% ကိုပါ ကြည့်ရတယ်။

### Theory: PID and PPID
Process တိုင်းမှာ **PID (Process ID)** ဆိုတဲ့ နံပါတ်တစ်ခု ရှိတယ် — kernel က ပေးတဲ့ မှတ်ပုံတင်နံပါတ်။ Process တစ်ခုကို စစ်ချင်/ရပ်ချင်ရင် နာမည်နဲ့ မဟုတ်ဘဲ PID နဲ့ အတိအကျ ညွှန်းရတယ် (နာမည်တူတဲ့ process အများကြီး ရှိနိုင်လို့ — nginx worker တွေလိုမျိုး)။

Process တိုင်းမှာ **parent** ရှိတယ် — သူ့ကို ဖန်တီးခဲ့တဲ့ process။ Parent ရဲ့ PID ကို **PPID** လို့ ခေါ်တယ်။ ကိုယ်က shell ထဲမှာ `ls` ရိုက်ရင် shell က parent၊ `ls` က child။ Parent-child ဆက်နွယ်မှုတွေ စုလိုက်ရင် **process tree** ဖြစ်လာတယ်။

**PID 1** က အထူးပဲ — server စဖွင့်တဲ့အခါ kernel က ပထမဆုံး စတဲ့ process၊ အခုခေတ်မှာ **systemd**။ Service အကုန်လုံးက သူ့အောက်ကနေ စတယ် (systemd → nginx master → nginx worker)။ Parent သေသွားရင် child ကို PID 1 က မွေးစားလိုက်တယ် (**reparenting**) — ဒါကြောင့် orphan process တွေ ဆက်ရှိနေတာ။

### Theory: Kernel Scheduling Basics
CPU core တစ်ခုက တစ်ချိန်မှာ process တစ်ခုတည်းကိုပဲ run လို့ရတယ်။ ဒါပေမယ့် server မှာ process ရာနဲ့ချီ ရှိတယ်။ Kernel ရဲ့ **scheduler** က process တွေကို အလှည့်ကျ မြန်မြန် လဲလှယ်ပေးတယ် (တစ်စက္ကန့်ကို အကြိမ်ရာချီ) — ဒါကြောင့် အကုန်လုံး တစ်ပြိုင်တည်း run နေသလို ထင်ရတာ။ Process တစ်ခုက CPU ကို ဆက်တိုက် စားနေရင် (infinite loop လိုမျိုး) တခြား process တွေ အလှည့်နည်းသွားပြီး server က နှေးသလို ခံစားရတယ်။ Exam Case 1 ရဲ့ အခြေခံက ဒါပဲ။

### Theory: Process States
| State | အဓိပ္ပာယ် | ဥပမာ |
|---|---|---|
| **R** (Running) | CPU မှာ run နေတယ် / အလှည့်စောင့်နေတယ် | CPU စားနေတဲ့ dummy process |
| **S** (Sleeping) | တစ်ခုခု စောင့်နေတယ်၊ CPU မစားဘူး | xray က user connection စောင့်နေတာ (ပုံမှန်) |
| **D** (Disk wait) | Disk I/O စောင့်နေတယ်၊ kill လုပ်လို့တောင် မရတတ် | Disk ပိတ်နေတဲ့ process |
| **Z** (Zombie) | သေပြီးသား၊ parent က exit status လာမကောက်သေးလို့ စာရင်းမှာ ကျန်နေတာ | CPU/RAM မစားဘူး |

`ps aux` ရဲ့ STAT column မှာ ဒီအက္ခရာတွေကို မြင်ရမယ်။ Service အများစုက အလုပ်မရှိရင် S state နဲ့ စောင့်နေတယ် — ဒါက ပုံမှန်ပဲ၊ လန့်စရာမလိုဘူး။

```bash
echo $$                          # ကိုယ့် shell ရဲ့ PID (နံပါတ်တစ်ခု ထွက်မယ်)
ps -p 1 -o pid,ppid,comm         # PID 1 က ဘယ်သူလဲ (systemd, PPID 0)
ps -ejH                          # process tree ပုံစံ (indent = child)
```
Common failure — `echo $` တစ်ခုတည်းဆိုရင် စာသားပဲ ထွက်မယ်၊ `$$` နှစ်လုံး ဖြစ်ရမယ်။ `ps -ejH` output ရှည်ရင် `ps -ejH | head -30` နဲ့ အစောပိုင်းပဲ ကြည့်ပါ။

Real life case — user တွေက လိုင်းကျတယ်လို့ ပြောတယ်။ xray process က ရှိနေတုန်းပဲ ဒါပေမယ့် state က S မဟုတ်ဘဲ R ဖြစ်ပြီး CPU 100% စားနေတယ်။ Process ရှိနေတာနဲ့ ကောင်းကောင်း အလုပ်လုပ်နေတာ မတူဘူး။ နောက်တစ်မျိုး — nginx worker တွေ အများကြီး မြင်ပြီး လန့်တတ်တယ်၊ master တစ်ခုက worker အများကြီး ဖန်တီးတာ ပုံမှန်ပဲ၊ parent က ဘယ်သူလဲ ကြည့်တတ်ရင် မလန့်တော့ဘူး။

---

## Lesson 2 — Listing Processes: ps aux and Friends

### Theory: Reading ps aux
`ps` က ရိုက်တဲ့အချိန်မှာ ရှိတဲ့ process တွေရဲ့ **snapshot** ပဲ။ အသုံးအများဆုံးက **`ps aux`** —
- **a** = user အကုန်ရဲ့ process
- **u** = user-oriented format (%CPU၊ %MEM၊ စတဲ့အချိန် ပါတယ်)
- **x** = terminal မရှိတဲ့ process တွေပါ (service တွေက terminal မရှိဘူး — x မပါရင် nginx/xray ကို မမြင်ရဘူး)

Column တွေ — USER (ပိုင်ရှင်)၊ PID၊ %CPU၊ %MEM၊ VSZ၊ RSS၊ TTY၊ STAT (state)၊ START၊ TIME (CPU သုံးခဲ့တဲ့ စုစုပေါင်းအချိန်)၊ COMMAND။

**%CPU ကို သတိထားဖတ်ပါ** — `ps aux` မှာ %CPU က process စတဲ့အချိန်ကနေ အခုအထိ **ပျမ်းမျှ**ပဲ၊ အခုလက်ရှိ မဟုတ်ဘူး။ မနေ့က CPU စားခဲ့ပြီး အခု အိပ်နေတဲ့ process က %CPU မြင့်နေနိုင်တယ်။ လက်ရှိအခြေအနေကို ကြည့်ချင်ရင် `top` သုံးရတယ် (Lesson 3)။ TIME column ကတော့ အသုံးဝင်တယ် — CPU အချိန် မိနစ်များများ စားထားတဲ့ process က အလုပ်များခဲ့တဲ့ process ပဲ။

### Theory: Memory — VSZ vs RSS
- **VSZ** (virtual memory) = process က "ငါ ဒီလောက် သုံးနိုင်တယ်" လို့ ကြိုတောင်းထားတဲ့ ပမာဏ။ တကယ်သုံးတာ မဟုတ်လို့ အရမ်းကြီးနေတတ်တယ် — လန့်စရာမလိုဘူး။
- **RSS** (Resident Set Size) = RAM ထဲမှာ **တကယ်ရှိနေတဲ့** ပမာဏ။ ဒါကို ကြည့်ရမယ်။

`top` မှာတော့ VIRT နဲ့ RES လို့ ခေါ်တယ်၊ အဓိပ္ပာယ် အတူတူပဲ။ %MEM က RAM စုစုပေါင်းရဲ့ ရာခိုင်နှုန်း။ Lab VPS က RAM နည်းတယ် (512MB–1GB လောက် ဖြစ်တတ်တယ်) — %MEM 20% ဆိုရင် တော်တော်များနေပြီ။

### Commands: Finding One Process
```bash
ps aux                              # process အကုန် စာရင်းပြ
ps aux | grep nginx                 # nginx ပဲ စစ်ထုတ်ကြည့် (grep ကြောင်းပါ ပါနိုင်တယ်)
pgrep -a xray                       # နာမည်နဲ့ ရှာ၊ PID + command အပြည့်ပြ
pidof nginx                         # PID နံပါတ်တွေပဲ ပြ
ps -eo pid,ppid,stat,%cpu,%mem,comm --sort=-%cpu | head   # CPU စားအများဆုံး အပေါ်မှာ
```
- `ps aux | grep nginx` မှာ `grep --color=auto nginx` ကြောင်း ပါနိုင်တယ် — အဲဒါက grep ကိုယ်တိုင်ပဲ (သူ့ command မှာ nginx စာသားပါလို့)၊ လန့်စရာမလိုဘူး။ သန့်ချင်ရင် `pgrep -a nginx` သုံးပါ။
- `pgrep`/`pidof` မှာ ဘာမှ မထွက်ရင် အဲဒီ program run မနေဘူး — error မဟုတ်ဘူး၊ အဖြေပဲ။
- `--sort=-%cpu` မှာ minus သင်္ကေတ မေ့ရင် အနည်းဆုံးကနေ စီသွားမယ်။

> စည်းကမ်း — ဘယ်သူ စားနေလဲ မသိဘဲ ဘာမှ kill မလုပ်ရ။ အရင်ကြည့်၊ ပြီးမှ ဆုံးဖြတ်။

Real life case — server နှေးနေလို့ `ps aux` ရိုက်ကြည့်တော့ မသိတဲ့ process တစ်ခုက %CPU 99 နဲ့ TIME က နာရီများစွာ၊ USER က root မဟုတ်ဘဲ www-data၊ START က ညသန်းခေါင်။ ဒါမျိုးက ပုံမှန်မဟုတ်တဲ့ လက္ခဏာ။ ကိုယ့် nginx/xray ပုံမှန်ပုံစံကို အရင် ရင်းနှီးအောင် လုပ်ထားမှ "ပုံမှန်မဟုတ်တာ" ကို မြင်တတ်မယ်။

---

## Lesson 3 — Watching Resources: top, htop and Load Average

### Theory: top vs ps
`ps` က snapshot၊ **`top`** က live video — စက္ကန့်အနည်းငယ်တိုင်း refresh လုပ်ပြီး CPU/RAM ဘယ်သူ စားနေလဲ အခုလက်ရှိ ပြတယ်။ အပေါ်ပိုင်းမှာ uptime၊ load average၊ task အရေအတွက်၊ CPU% ခွဲခြမ်းမှု (**us**=user, **sy**=system/kernel, **id**=idle အားနေတာ, **wa**=I/O wait)၊ memory နဲ့ swap ပြတယ်။ အောက်မှာ process စာရင်းကို %CPU အများဆုံးကနေ စီပြတယ်။

`top` ထဲက key တွေ —
- **q** = ထွက်
- **M** = memory အများဆုံးကနေ စီ
- **P** = CPU အများဆုံးကနေ ပြန်စီ
- **1** = CPU core တစ်ခုချင်း ပြ

### Theory: htop (and Installing It)
**htop** က top ရဲ့ ပိုလှပြီး လွယ်တဲ့ version — အရောင်ပါတယ်၊ mouse သုံးလို့ရတယ်၊ F9 နဲ့ kill လုပ်လို့ရတယ်။ ဒါပေမယ့် **htop က default install မလုပ်ထားတတ်ဘူး**။ Lab server မှာ မရှိရင် —
```bash
sudo apt update && sudo apt install htop -y
# if logged in as root, sudo is not needed:
apt update && apt install htop -y
htop        # q ဒါမှမဟုတ် F10 နဲ့ ထွက်
```
Internet/DNS မရရင် apt error ပြမယ် — စိတ်မပူပါနဲ့၊ **top က အမြဲရှိတယ်**၊ ဒီအပတ်အတွက် top ကျွမ်းရင် လုံလောက်တယ်။ Production server မှာ မလိုအပ်ဘဲ package မတင်တာ အလေ့အကျင့်ကောင်းပဲ။

### Theory: Load Average
`uptime` မှာ `load average: 0.50, 1.20, 2.00` လို နံပါတ်သုံးခု ပါတယ် — ပြီးခဲ့တဲ့ **1 မိနစ်၊ 5 မိနစ်၊ 15 မိနစ်** ပျမ်းမျှ။ Load ဆိုတာ CPU စောင့်နေတဲ့ + run နေတဲ့ process အရေအတွက် ပျမ်းမျှပဲ။

> အရေးကြီးတာ — load ကို **CPU core အရေအတွက်နဲ့ နှိုင်းဖတ်ရတယ်**။ Core အရေအတွက်ကို `nproc` နဲ့ စစ်ပါ။

| Server | Load | အဓိပ္ပာယ် |
|---|---|---|
| Core 1 ခု (lab VPS) | 1.00 | CPU အပြည့် အလုပ်လုပ်နေတာ |
| Core 1 ခု (lab VPS) | 4.00 | Process ၄ ခုက core ၁ ခုကို လုနေတာ — အရမ်းနှေးမယ် |
| Core 4 ခု | 4.00 | ပုံမှန်ပဲ |

Load တက်နေလား ကျသွားလားဆိုတာ နံပါတ်သုံးခုရဲ့ အစဉ်ကို ကြည့်ပါ — 1 မိနစ်က အကြီးဆုံးဆိုရင် ပြဿနာ တက်နေဆဲ၊ အသေးဆုံးဆိုရင် ပြန်ကောင်းလာနေပြီ။

### Theory: Memory and the OOM Killer
`free -h` မှာ Mem ကြောင်းကို ကြည့်ပါ — used = တကယ်သုံးနေတာ၊ free = လုံးဝအားနေတာ၊ **buff/cache** = disk cache အတွက် သုံးထားတာ ဒါပေမယ့် လိုရင် ပြန်လွှတ်ပေးတယ်။ ဒါကြောင့် **available** column က အမှန်ဆုံး "သုံးလို့ရသေးတဲ့ RAM" ပဲ။ "free နည်းနေတယ်" ဆိုပြီး လန့်တတ်ကြတယ် — Linux က အားနေတဲ့ RAM ကို cache အဖြစ် သုံးတာ ပုံမှန်ပဲ၊ available ကို ကြည့်ပါ။ **Swap** က disk ပေါ်က အရေးပေါ် memory — swap အများကြီး သုံးနေရရင် RAM မလောက်တော့ဘူး၊ server အရမ်းနှေးမယ်။

**OOM killer** — RAM လုံးဝကုန်သွားရင် kernel က server တစ်ခုလုံး မသေအောင် process တစ်ခုကို ရွေးပြီး အတင်းသတ်ပစ်တယ် (Out Of Memory killer)။ များသောအားဖြင့် RAM အများဆုံး စားတဲ့ process ကို သတ်တယ် — xray/nginx ဖြစ်သွားတတ်တယ်။ "မနေ့ညက xray ပျောက်သွားတယ်၊ ဘယ်သူမှ မရပ်ဘူး" ဆိုရင် OOM killer ဖြစ်နိုင်တယ်။ Lab VPS က RAM နည်းလို့ ဒါက တကယ်ဖြစ်တတ်တဲ့ ပြဿနာ။

```bash
top          # live monitor (q နဲ့ ထွက်)
uptime       # load average (1, 5, 15 မိနစ်)
nproc        # CPU core အရေအတွက်
free -h      # RAM/swap — available ကို အဓိက ကြည့်
```
Real life case — `uptime` ကြည့်တော့ load က 8.50, 6.20, 3.10၊ core က 2 ခုတည်း၊ load တက်နေဆဲ (1 မိနစ်က အကြီးဆုံး)။ `top` ဖွင့်တော့ process တစ်ခုက CPU 100%၊ wa (I/O wait) ကလည်း မြင့်နေတယ်။ နံပါတ်တွေ ဖတ်တတ်ရင် "နှေးတယ်" ဆိုတဲ့ ခံစားချက်ကနေ "ဘယ်သူကြောင့်၊ ဘယ်လောက်ကြာပြီလဲ" ဆိုတဲ့ အဖြေကို ရောက်သွားတယ်။

---

## Lesson 4 — Signals: kill, SIGTERM and SIGKILL

### Theory: What a Signal Is
Process တစ်ခုကို ရပ်တယ်ဆိုတာ kernel ကနေတစ်ဆင့် **signal** ပို့တာပဲ။ Signal ဆိုတာ process ကို ပို့တဲ့ တိုတိုတုတ်တုတ် သတင်းစကား — "ရပ်တော့"၊ "ခဏရပ်"၊ "ပြန်စ" စသဖြင့်။ `kill` command က နာမည်ကြောင့် သတ်တာလို့ ထင်ရပေမယ့် တကယ်က **signal ပို့တဲ့ command** ပဲ။ `kill PID` လို့ ရိုက်ရင် default အနေနဲ့ **SIGTERM** (signal 15) ပို့တယ်။ Signal စာရင်း အကုန်ကြည့်ချင်ရင် `kill -l` ရိုက်ပါ။

### Theory: SIGTERM vs SIGKILL
| Signal | ဘာလဲ | Catch လုပ်လို့ရလား |
|---|---|---|
| **SIGTERM (15)** | ယဉ်ကျေးတဲ့ ရပ်ခိုင်းမှု — `kill PID` ရဲ့ default | ရတယ် — program က cleanup လုပ်ပြီး သန့်သန့် ရပ်နိုင်တယ် |
| **SIGKILL (9)** | အတင်းသတ်တာ — `kill -9 PID` | မရဘူး — kernel က ချက်ချင်း ဖယ်ရှားပစ်တယ် |
| **SIGINT (2)** | Ctrl+C နှိပ်ရင် terminal က ပို့တာ | ရတယ် — program က သန့်သန့် ရပ်တတ်တယ် |
| **SIGHUP (1)** | Terminal/SSH ပိတ်သွားရင် ပို့တာ | SSH ကနေ run ထားတဲ့ program သေသွားတတ်တဲ့ အကြောင်း |

**SIGTERM ကို process က catch လုပ်လို့ရတယ်** — program က "ရပ်တော့မယ်ဆိုရင် အရင် connection တွေ ပိတ်မယ်၊ file တွေ save မယ်၊ log ရေးမယ်" လို့ ကြိုစီစဉ်ထားလို့ရတယ်။ nginx/xray လို service တွေက SIGTERM ရရင် သန့်သန့်ရှင်းရှင်း ရပ်တယ်။ **အမြဲ အရင် SIGTERM နဲ့ စပါ။** Process က SIGTERM ကို လျစ်လျူရှုထားရင်တော့ မရပ်ဘဲ ဆက်ရှိနေမယ် — အဲဒါဆိုမှ နောက်အဆင့် စဉ်းစားရတယ်။

**SIGKILL က နောက်ဆုံးနည်းလမ်း။** Cleanup လုပ်ချိန် မရလို့ file ပျက်နိုင်တယ်၊ data ဆုံးနိုင်တယ်၊ lock file ကျန်ခဲ့ပြီး နောက်တစ်ခါ စလို့မရတာ ဖြစ်နိုင်တယ်။ D state process ဆိုရင် SIGKILL တောင် မရတတ်ဘူး။

> စည်းကမ်း — `kill` အရင်၊ စောင့်ကြည့်၊ မရမှ `kill -9`။ တစ်ခါတည်း `kill -9` ရိုက်တဲ့ အလေ့အကျင့် မလုပ်ပါနဲ့။

### Theory: Background Jobs
Command နောက်မှာ `&` ထည့်ရင် background မှာ run ပြီး terminal ကို တန်းပြန်ရတယ်။ `jobs` က ကိုယ့် shell ရဲ့ background job တွေ ပြတယ်၊ `fg %1` က job 1 ကို foreground ပြန်ခေါ်တယ်၊ **Ctrl+Z** က run နေတဲ့ process ကို ခဏရပ်ပြီး background ပို့တယ်၊ `bg` က ရပ်ထားတာကို background မှာ ဆက် run ခိုင်းတယ်။ သတိ — ဒါတွေက ကိုယ့် shell session အတွင်းမှာပဲ အသက်ဝင်တယ်၊ SSH ပြတ်ရင် job တွေလည်း သေတတ်တယ် (SIGHUP)။ Service အတွက်တော့ systemd ကို သုံးရတယ် (နောက်အပတ်တွေ)။

```bash
sleep 100 &        # background မှာ စ — [1] 12345 လို job နံပါတ်နဲ့ PID ထွက်မယ်
jobs               # background job စာရင်း
kill 12345         # SIGTERM ပို့ပြီး ယဉ်ကျေးစွာ ရပ် (12345 = ဥပမာ PID)
kill -9 12345      # SIGKILL — နောက်ဆုံးနည်းလမ်း (ဥပမာ PID)
fg %1              # job 1 ကို foreground ပြန်ခေါ်
```
Common failure တွေ — `kill: (12345) - No such process` ဆိုရင် PID မှားနေတာ ဒါမှမဟုတ် process သေပြီးသား။ `Operation not permitted` ဆိုရင် တခြား user ရဲ့ process ကို sudo မပါဘဲ သတ်ဖို့ ကြိုးစားနေတာ။ `sleep 100` မှာ `&` မေ့ရင် terminal က 100 စက္ကန့် ပိတ်နေမယ် — Ctrl+C နဲ့ ရပ်ပါ။ Linux မှာ command အောင်မြင်ရင် ဘာမှ မပြဘဲ တိတ်နေတတ်တယ် — အဲဒါက ပုံမှန်ပဲ။

Real life case — admin က xray update လုပ်ဖို့ `kill -9` နဲ့ တစ်ခါတည်း သတ်ပစ်တယ်။ User connection အကုန် ချက်ချင်း ပြတ်၊ log file က တစ်ဝက်တစ်ပျက် ရေးလက်စနဲ့ ပျက်သွားတယ်။ SIGTERM နဲ့ ရပ်ခဲ့ရင် xray က connection တွေ သန့်သန့် ပိတ်ပြီး log ကို flush လုပ်ခဲ့မှာ။ နောက်တစ်မျိုး — process က SIGTERM ကို လျစ်လျူရှုပြီး မရပ်ဘူး၊ အဲဒါဆိုရင် `kill -9` က တကယ်လိုအပ်တဲ့ အချိန်ပဲ။ နှစ်မျိုးလုံး သိထားမှ မှန်မှန် ရွေးနိုင်မယ်။

---

## Lesson 5 — Guided Lab: Hunt a CPU-Eating Process
**Lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ — production မှာ လုံးဝ မလုပ်ရ။** Dummy process အဖြစ် `yes > /dev/null &` ကို သုံးမယ် — `yes` က "y" ကို အဆုံးမရှိ ထုတ်နေတဲ့ program၊ output ကို `/dev/null` (အမှိုက်ပုံး) ထဲ ပစ်လိုက်တော့ CPU ကိုပဲ စားပြီး disk မပြည့်ဘူး။

> ⚠️ Lab VPS က RAM နည်းတယ် — CPU dummy က လုံခြုံပေမယ့် **memory စားတဲ့ dummy ကို မလုပ်ပါနဲ့** (OOM killer က တခြား process တွေ သတ်ပစ်နိုင်တယ်)။ Dummy ကို စပြီးရင် မမေ့ဘဲ ပြန်ရပ်ပါ — မေ့သွားရင် lab server က ဆက်နှေးနေမယ်။

### Step 1 — SSH In and Confirm It Is the Lab
```bash
ssh root@203.0.113.10   # ဥပမာ IP — ကိုယ့် lab server IP နဲ့ အစားထိုးပါ
hostname                # production နာမည် ဖြစ်နေရင် တန်းထွက်ပါ!
pwd
```

### Step 2 — Baseline: Load and Cores
```bash
uptime                  # load average မှတ်ထားပါ
nproc                   # core အရေအတွက် (1 ဒါမှမဟုတ် 2 ဖြစ်တတ်)
free -h                 # RAM အခြေအနေ (available ကို ကြည့်)
ps aux | head           # ပုံမှန် process တွေ ဘာရှိလဲ
```

### Step 3 — Start the CPU Dummy
```bash
yes > /dev/null &       # [1] 12345 လို ထွက်မယ် — PID ကို မှတ်ထားပါ
jobs                    # job ရှိနေလား စစ်
```
`&` မေ့ရင် terminal ပိတ်နေမယ် — Ctrl+C နဲ့ ရပ်ပြီး `&` ပါအောင် ပြန်ရိုက်ပါ။ `> /dev/null` မေ့ရင် screen မှာ y တွေ ပြည့်သွားမယ် — Ctrl+C နဲ့ ရပ်ပါ။

### Step 4 — Hunt It with top
```bash
top                     # yes က အပေါ်ဆုံးမှာ %CPU ~100 နဲ့ ရှိနေရမယ်
```
PID က ကိုယ်မှတ်ထားတဲ့ PID နဲ့ တူရမယ်။ Load average တက်လာတာ ကြည့်ပါ။ **q** နဲ့ ထွက်ပါ။ htop တင်ချင်ရင် Lesson 3 က apt command နဲ့ lab မှာပဲ တင်ပြီး `htop` နဲ့လည်း ကြည့်ပါ — မရရင် top နဲ့ ဆက်လုပ်ပါ။ yes က အပေါ်မှာ မရှိရင် dummy သေသွားတာ ဖြစ်နိုင်တယ် — `jobs` နဲ့ စစ်ပြီး ပြန်စပါ။

### Step 5 — Stop It Politely and Verify
```bash
kill %1                 # SIGTERM နဲ့ ယဉ်ကျေးစွာ ရပ် (ဒါမှမဟုတ် kill <PID>)
jobs                    # job ပျောက်သွားပြီလား
ps aux | grep yes       # yes process မရှိတော့ဘူးလား (grep ကြောင်းပဲ ကျန်ရမယ်)
uptime                  # load ပြန်ကျလာလား (မိနစ်အနည်းငယ် ကြာမှ ကျတယ်)
```
`kill -9` မသုံးဘဲ SIGTERM နဲ့ ရပ်တာကို သတိထားကြည့်ပါ — `yes` က တန်းရပ်တယ်။ ဒါက မှန်တဲ့ အစဉ်ပဲ။

### Step 6 — Commit Your Results
Week 1 က **linux-notes** repo ထဲမှာ ကိုယ့်စကားနဲ့ ရေးပြီး commit + push လုပ်ပါ — baseline load/core၊ dummy PID၊ top မှာ မြင်ရတဲ့ %CPU၊ kill လုပ်ပြီးနောက် load ပြောင်းလဲမှု၊ ဒီအပတ် cheat-sheet။
```bash
git add .
git commit -m "week 05 processes notes"
git push
```

---

## Exam Cases
> Case 1: Server အရမ်းနှေးနေတယ်၊ user တွေ လိုင်းကျတယ်လို့ ပြောတယ်။ စစ်ကြည့်တော့ CPU 100% ဖြစ်နေတယ်။ ဘာတွေ အစဉ်လိုက် စစ်မလဲ၊ ဘယ် command တွေနဲ့ တရားခံ process ကို ရှာမလဲ၊ တွေ့ရင် ဘာလုပ်မလဲ (ချက်ချင်း kill -9 လုပ်သင့်လား)?

အရင် load average နဲ့ core အရေအတွက်ကို နှိုင်းစစ်တဲ့ command တွေ စဉ်းစားပါ။ ပြီးရင် live မှာ ဘယ်သူ CPU စားနေလဲ ကြည့်တဲ့ tool၊ process ရဲ့ PID/parent/state ကို အတည်ပြုပုံ စဉ်းစားပါ။ ရပ်ရမယ်ဆိုရင် SIGTERM နဲ့ SIGKILL ဘယ်ဟာ အရင်လဲ၊ service ဖြစ်နေရင် systemd က ပြန်စမှာလား စဉ်းစားပါ။

> Case 2: ps aux မှာ Z state (zombie) process တွေ အများကြီး တွေ့တယ်။ CPU% က 0 ပဲ။ ဒါတွေက အန္တရာယ်ရှိလား၊ kill -9 လုပ်ရင် ပျောက်သွားမလား၊ တကယ် ဖြေရှင်းရမယ့်သူက ဘယ်သူလဲ?

Zombie ဆိုတာ သေပြီးသား process လား၊ အသက်ရှင်နေသေးလား စဉ်းစားပါ။ သူ့ကို စောင့်နေရမယ့်သူက parent လား စဉ်းစားပါ။ PPID ကို ကြည့်ပြီး parent က ဘယ်သူလဲ ရှာပုံ စဉ်းစားပါ။

> Case 3: မသိတဲ့ process တစ်ခုကို kill လုပ်လိုက်တယ်၊ ဒါပေမယ့် စက္ကန့်အနည်းငယ်အတွင်း PID အသစ်နဲ့ ပြန်ပေါ်လာတယ်။ ထပ်ခါထပ်ခါ kill လုပ်လည်း ပြန်ပြန်ပေါ်နေတယ်။ ဘာကြောင့်လဲ၊ ဘယ်လို အပြီးတိုင် ရပ်မလဲ? (အရိပ်အမြွက် — parent က ဘယ်သူလဲ စစ်ကြည့်ပါ။)

Process ရဲ့ PPID ကို စစ်ပါ — parent က systemd (PID 1) ဖြစ်နေရင် service အဖြစ် စထားတာ ဖြစ်နိုင်တယ်။ Service ကို process kill နဲ့ ရပ်တာနဲ့ service ကို ရပ်တာ ဘာကွာလဲ စဉ်းစားပါ။ နောက်အပတ် systemd မှာ အသေးစိတ် လာမယ်။

---

## Cheat Sheet
```bash
echo $$                         # ကိုယ့် shell ရဲ့ PID
ps aux                          # process အကုန် (%CPU/%MEM/state ပါပြီး)
ps -ejH                         # process tree (parent-child)
ps aux | grep nginx             # nginx process စစ်ထုတ်ကြည့်
pgrep -a xray                   # နာမည်နဲ့ ရှာ၊ PID + command ပြ
pidof nginx                     # PID နံပါတ်တွေပဲ ပြ
ps -eo pid,ppid,stat,%cpu,%mem,comm --sort=-%cpu | head   # CPU စားအများဆုံး
top                             # live monitor (q=ထွက်, M=memory စီ, P=CPU စီ, 1=core တစ်ခုချင်း)
htop                            # top ရဲ့ ပိုလှတဲ့ version (တင်ထားမှ ရမယ်)
sudo apt update && sudo apt install htop -y   # htop တင်ရန် (lab မှာ၊ root ဆိုရင် sudo မလို)
uptime                          # load average (1, 5, 15 မိနစ်)
nproc                           # CPU core အရေအတွက်
free -h                         # RAM/swap — available ကို ကြည့်
sleep 100 &                     # background job စ (& = background)
jobs                            # background job စာရင်း
fg %1                           # job 1 ကို foreground ပြန်ခေါ်
kill <PID>                      # SIGTERM — ယဉ်ကျေးစွာ ရပ် (အရင် ဒါ)
kill -9 <PID>                   # SIGKILL — အတင်းသတ် (နောက်ဆုံးနည်းလမ်း)
kill -l                         # signal စာရင်း အကုန်
yes > /dev/null &               # CPU dummy (LAB မှာပဲ! production မှာ လုံးဝ မလုပ်ရ)
```
- Program = disk ပေါ်က file၊ process = memory ထဲ run နေတဲ့ အရာ၊ PID = မှတ်ပုံတင်နံပါတ်၊ PID 1 = systemd
- State — R = run နေတယ်၊ S = စောင့်နေတယ် (ပုံမှန်)၊ D = disk wait၊ Z = zombie (သေပြီးသား)
- Load average ကို **core အရေအတွက်နဲ့ နှိုင်းဖတ်**ပါ (`uptime` + `nproc`)
- Memory — RSS/RES က တကယ် RAM၊ VSZ/VIRT က ကြိုတောင်းထားတာ၊ `free -h` မှာ **available** ကို ကြည့်ပါ
- `kill` (SIGTERM) အရင်၊ စောင့်ကြည့်၊ မရမှ `kill -9` (SIGKILL)
- ဘယ်သူ စားနေလဲ မသိဘဲ ဘာမှ kill မလုပ်ရ — အရင်ကြည့်၊ ပြီးမှ ဆုံးဖြတ်

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[How Computers Really Run Your Code](#/deep/how-computers-run)** — Command တစ်ခုရိုက်တိုင်း အောက်ခြေမှာ process တစ်ခု မွေးလာပြီး syscall တွေနဲ့ kernel ကို စကားပြောနေတာပါ။ ဒီ mechanism ကို မြင်ရင် terminal က magic မဟုတ်တော့ဘူး။
