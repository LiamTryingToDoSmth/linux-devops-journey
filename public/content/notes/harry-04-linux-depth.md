# Module 4 — Linux in Depth: Kernel, Processes, Resources

> Harry Yan Track · Module 4 of 18 · Sources: Harry Yan blog articles [26](https://harryyan.uk/article26.html), [45](https://harryyan.uk/article45.html) + book chapter "Operating System: Linux" in *The Journey to DevOps* (table of contents only: kernel, memory management, resource limitation, CPU management, async/concurrent, device files, syscalls, interrupts, key commands) · Extension material marked where blog doesn't cover.

## Why This Module Exists

Harry Yan ရဲ့ article 26 က မေးခွန်းတစ်ခုနဲ့ စတယ် — code ရေးပြီးရင် ဘာဆက်လုပ်မလဲ။ သူ့အဖြေက deployment ဆိုတာ code ကို run လို့ရအောင်
လုပ်တာပဲ၊ ဒါပေမယ့် run ဖို့ဆိုရင် CPU လိုတယ်၊ memory လိုတယ်၊ အဲဒီ resource တွေကို application တွေကြား မျှဝေပေးမယ့် Operating
System လိုတယ် ဆိုတဲ့ အလွှာလိုက် ပုံဖော်မှုပါ။ Article 45 မှာတော့ Prometheus install လုပ်ရင်းနဲ့ Linux basics တွေကို လက်တွေ့
ထိတွေ့ပြတယ် — `wget` နဲ့ `curl` ကွာခြားချက်၊ `tar xvzf` flag တစ်ခုချင်းစီရဲ့ အဓိပ္ပာယ်၊ `cd` က shell built-in ဖြစ်ပြီး `ls` က
သီးခြား utility program ဖြစ်တာ စသဖြင့်ပါ။ ဒီနှစ်ပုဒ်က တံခါးပေါက်ပဲ ရှိသေးတယ်။ Book chapter ရဲ့ table of contents က kernel, memory
management, resource limitation, CPU management, async/concurrent, device files, syscalls, interrupts, key commands ဆိုပြီး
နက်နဲတဲ့ မြေပုံကို ပြထားတယ်။ ဒီ module က အဲဒီ မြေပုံကို ဖြည့်ပေးတဲ့ module ဖြစ်ပြီး အများစုက extension material ပါ။ William အတွက်
ဒါက စာတွေ့မဟုတ်ဘူး — Safe Route VPN ရဲ့ Singapore Vultr server ပေါ်မှာ Xray process က ဘာကြောင့် memory စားနေလဲ၊ CPU ဘာကြောင့်
တက်နေလဲ ဆိုတာကို ဒီ module ရဲ့ concept တွေနဲ့ပဲ ဖြေရမှာ ဖြစ်တယ်။

## How Harry Sees It

Harry ရဲ့ viewpoint ကို ဒီ module အတွက် ဒီလို အကျဉ်းချုပ်နိုင်တယ်။

- **Code က ပထမအဆင့်ပဲ။** Software တစ်ခုရဲ့ တန်ဖိုးက run နေမှ ရှိတာ။ Run ဖို့ resource လိုတယ်၊ resource ကို စီမံဖို့ OS လိုတယ်။
  ဒါကြောင့် developer တိုင်း OS ကို အနည်းဆုံး အလုပ်လုပ်ပုံ အဆင့်ထိ နားလည်ရမယ်။
- **အလွှာတိုင်းမှာ ကုန်ကျစရိတ် ရှိတယ်။** Compile လုပ်တာ၊ interpreter ခံတာ၊ container ထည့်တာ — တစ်ခုချင်းစီက အဆင်ပြေမှုနဲ့
  လဲလှယ်ထားတဲ့ cost ပါ။ Cost ကို မမြင်ရင် optimize လုပ်လို့ မရဘူး။
- **Command ကို မှတ်သားတာ မဟုတ်ဘဲ နားလည်တာ။** `tar xvzf` ကို အလွတ်ကျက်တာ မဟုတ်ဘဲ flag တစ်ခုချင်းစီက function parameter လိုပဲ
  အလုပ်လုပ်တာကို မြင်တာ။ ဒါက Harry ရဲ့ first-principles အလေ့အကျင့်ပါ။
- **Dependency က ပြဿနာရဲ့ အရင်းခံ။** Version မတူတာကနေ container အထိ ရောက်သွားတဲ့ ဆင်ခြင်ပုံက article 26 ရဲ့ ကျောရိုးပါ။ Linux
  မှာလည်း library version, kernel version မတူတာက တူညီတဲ့ ပြဿနာမျိုးပဲ။

## Theory in Depth

### The Kernel and the User Space Boundary (Extension — beyond Harry's blog)

Linux မှာ program တွေ run နေတဲ့ နေရာ နှစ်ခု ရှိတယ် — **user space** နဲ့ **kernel space** ပါ။ Xray, Nginx, Python script အားလုံး
user space မှာ run တယ်။ Kernel ကတော့ hardware ကို တိုက်ရိုက် ထိန်းချုပ်တဲ့ အထူးအခွင့်အရေး ရှိတဲ့ program တစ်ခုဖြစ်ပြီး memory မှာ
အမြဲ တင်ထားတယ်။ User space program က file ဖတ်ချင်ရင်၊ network packet ပို့ချင်ရင်၊ memory ထပ်လိုချင်ရင် ကိုယ်တိုင် လုပ်လို့ မရဘူး —
kernel ကို **system call (syscall)** နဲ့ တောင်းဆိုရတယ်။ ဥပမာ `open()`, `read()`, `write()`, `socket()`, `mmap()` တို့က syscall
တွေပါ။ ဒီနယ်နိမိတ်က ဘာကြောင့် ရှိတာလဲဆိုရင် protection အတွက်ပါ။ Program တစ်ခု ပျက်သွားရင် အဲဒီ program ပဲ သေရမယ်၊ စက်တစ်ခုလုံး
မသေရဘူး။ Program တစ်ခုက တခြား program ရဲ့ memory ကို ဖတ်လို့ မရရဘူး။ Kernel က ဒီ စည်းကမ်းတွေကို hardware ရဲ့ အကူအညီနဲ့ enforce
လုပ်တယ်။ ကုန်ကျစရိတ်လည်း ရှိတယ်။ Syscall တစ်ခုချင်းစီက user mode ကနေ kernel mode ပြောင်းရတဲ့ **mode switch** ပါပြီး nanosecond
ရာဂဏန်း ကုန်တယ်။ Packet တစ်ခု ပို့တိုင်း syscall ခေါ်နေရင် တစ်စက္ကန့်ကို packet သိန်းချီ ပို့ရတဲ့ VPN server အတွက် ဒါက သိသာတဲ့
cost ဖြစ်လာတယ်။ ဒါကြောင့် batching, `sendmmsg`, io_uring လို နည်းပညာတွေ ပေါ်လာတာပါ။ `strace` command နဲ့ program တစ်ခု ခေါ်နေတဲ့
syscall တွေကို မျက်စိနဲ့ မြင်နိုင်တယ်။ Lab မှာ လုပ်ကြည့်မယ်။

### The Process Model (Extension — beyond Harry's blog)

**Process** ဆိုတာ run နေတဲ့ program တစ်ခုရဲ့ instance ပါ။ Process တိုင်းမှာ ဒါတွေ ရှိတယ်။

- **PID** — process ID, နံပါတ်တစ်ခု။ PID 1 က အထူးဖြစ်ပြီး နောက်မှာ ရှင်းမယ်။
- **Virtual address space** — ကိုယ်ပိုင် memory မြေပုံ။ တခြား process နဲ့ မရောဘူး။
- **File descriptor table** — ဖွင့်ထားတဲ့ file, socket တွေရဲ့ စာရင်း။
- **State** — running, sleeping, stopped, zombie စသဖြင့်။
- **Parent PID** — ဘယ်သူက မွေးထုတ်လိုက်တာလဲ။

Process အသစ် မွေးတာက `fork()` syscall နဲ့ပါ။ Fork က parent ရဲ့ မိတ္တူကို ဖန်တီးတယ် — memory, file descriptor အကုန် ကူးတယ်
(တကယ်တော့ copy-on-write နဲ့ ပျင်းပျင်းရိရိ ကူးတာပါ)။ ပြီးမှ `exec()` နဲ့ program အသစ်ကို အစားထိုးတင်တယ်။ Shell က command တစ်ခု run
တိုင်း fork + exec လုပ်နေတာပါ။ **Thread** ကတော့ process တစ်ခုထဲက execution လမ်းကြောင်း တစ်ခုပါ။ Thread တွေက memory ကို
မျှဝေသုံးတယ်၊ ဒါကြောင့် မြန်ပေမယ့် race condition အန္တရာယ် ရှိတယ်။ Linux kernel အမြင်မှာ thread နဲ့ process က အတူတူပဲ —
နှစ်ခုလုံးကို **task** လို့ ခေါ်ပြီး `clone()` syscall နဲ့ ဖန်တီးတယ်၊ မျှဝေမှုအဆင့်ပဲ ကွာတယ်။ Process state တွေကို `ps` မှာ
မြင်ရတယ်။ `R` ဆိုရင် running/runnable, `S` ဆိုရင် interruptible sleep (တစ်ခုခုကို စောင့်နေတာ), `D` ဆိုရင် uninterruptible sleep
(များသောအားဖြင့် disk I/O စောင့်နေတာ, kill လုပ်လို့ မရ), `Z` ဆိုရင် zombie (သေပြီးပေမယ့် parent က အသိအမှတ် မပြုသေးတာ) ပါ။ `D`
state process တွေ များနေရင် disk က ပြဿနာ ဖြစ်နေပြီဆိုတဲ့ လက္ခဏာပါ။ Zombie များနေရင် parent program မှာ bug ရှိတယ်ဆိုတဲ့ လက္ခဏာပါ။

### CPU Management and the Scheduler (Extension — beyond Harry's blog)

CPU core တစ်ခုက တစ်ချိန်မှာ task တစ်ခုပဲ run နိုင်တယ်။ ဒါပေမယ့် server မှာ process ရာဂဏန်း run နေတယ်။ Kernel ရဲ့ **scheduler** က
ဘယ် task ကို ဘယ်အချိန် run မလဲ ဆုံးဖြတ်တယ်။ Linux ရဲ့ default scheduler က **CFS (Completely Fair Scheduler)** ပါ။ အတွေးအခေါ်က
ရိုးရှင်းတယ် — task တိုင်းကို CPU အချိန် တရားမျှတစွာ ခွဲပေးမယ်။ Task တစ်ခုက CPU အချိန် ပိုသုံးလေလေ နောက်တစ်ခါ အလှည့်ရဖို့
စောင့်ရလေလေပါ။ Task ပြောင်းတိုင်း **context switch** ဖြစ်တယ် — CPU register တွေ သိမ်းရ၊ အသစ်တွေ တင်ရ၊ cache တွေ အေးသွားရနဲ့
microsecond အနည်းငယ် ကုန်တယ်။ တစ်စက္ကန့်ကို context switch သောင်းဂဏန်း ဖြစ်နေရင် CPU အချိန် သိသိသာသာ switching မှာတင် ကုန်နေပြီ။
**Load average** ကို နားလည်ဖို့ လိုတယ်။ `uptime` မှာ မြင်ရတဲ့ နံပါတ် သုံးခုက 1, 5, 15 မိနစ် ပျမ်းမျှ runnable + uninterruptible
task အရေအတွက်ပါ။ Core 2 ခုရှိတဲ့ စက်မှာ load 2.0 ဆိုရင် CPU အပြည့် အလုပ်လုပ်နေတာ။ Load 8.0 ဆိုရင် task 6 ခုက အလှည့် စောင့်နေရတာ —
ဒါမှမဟုတ် disk စောင့်နေတာ။ Load မြင့်ပေမယ့် CPU idle ဖြစ်နေရင် ပြဿနာက CPU မဟုတ်ဘဲ I/O ပါ။ **Nice value** (-20 ကနေ 19 အထိ) နဲ့
priority ညှိနိုင်တယ်။ Nice မြင့်လေလေ ဦးစားပေး နည်းလေလေပါ။ Production မှာ nice ကို လက်နဲ့ ညှိတာ ရှားပြီး cgroups ရဲ့ cpu.weight က
ပိုအသုံးများတယ်။

### Virtual Memory, Page Cache and the OOM Killer (Extension — beyond Harry's blog)

Process တိုင်းက ကိုယ့်မှာ memory အကြီးကြီး ရှိတယ်လို့ ထင်နေတယ်။ ဒါက **virtual memory** ရဲ့ လှည့်ကွက်ပါ။ Kernel က virtual address
ကို physical RAM address နဲ့ **page** အလိုက် (များသောအားဖြင့် 4 KB) မြေပုံဆွဲပေးတယ်။ Program က memory တောင်းတိုင်း တကယ် RAM
ချက်ချင်း မပေးဘူး။ ထိမှ ပေးတယ် — ဒါကို **demand paging** လို့ခေါ်တယ်။ ဒါကြောင့် process ရဲ့ VSZ (virtual size) က ကြီးပြီး RSS
(resident set size, တကယ်သုံးနေတဲ့ RAM) က သေးနေတာ ဖြစ်တယ်။ **Page cache** က Linux ရဲ့ အရေးကြီးဆုံး အင်္ဂါရပ်တစ်ခုပါ။ RAM
အလွတ်ရှိသမျှ kernel က file တွေကို cache လုပ်ထားတယ်။ ဒါကြောင့် `free -h` မှာ free memory နည်းနေတာ ပုံမှန်ပါ — `available`
ကော်လံကိုပဲ ကြည့်ရတယ်။ Cache ကို လိုအပ်ရင် ချက်ချင်း လွှတ်ပေးနိုင်လို့ပါ။ RAM တကယ် ကုန်သွားရင် kernel က **OOM killer** ကို
လွှတ်တယ် — process တစ်ခုကို ရွေးပြီး သတ်ပစ်တယ်။ ရွေးချယ်မှုက memory အများဆုံး စားနေတဲ့ process ဖြစ်ဖို့ များတယ်။ VPN server မှာ
Xray က အကြီးဆုံး process ဆိုရင် OOM killer က Xray ကိုပဲ သတ်မှာ — user အားလုံး တစ်ပြိုင်နက် ပြတ်သွားမယ်။ `dmesg | grep -i "out of
memory"` နဲ့ OOM kill မှတ်တမ်းကို စစ်နိုင်တယ်။ **Swap** က RAM ကုန်ရင် disk ကို memory အဖြစ် သုံးတာပါ။ Swap က RAM ထက်
အဆပေါင်းများစွာ နှေးတယ်။ Swap စသုံးနေပြီဆိုရင် server က နှေးလာပြီ၊ swap thrashing ဖြစ်ရင် စက်က ရပ်သလောက် ဖြစ်သွားတယ်။ Small VPS
တွေမှာ swap 1–2 GB ထားတာက OOM kill ကို ခဏ တားပေးပေမယ့် အဖြေအစစ် မဟုတ်ဘူး — memory leak ကို ပြင်တာ၊ ဒါမှမဟုတ် RAM တိုးတာကပဲ အဖြေပါ။

### Resource Limitation with cgroups (Extension — beyond Harry's blog)

Book chapter ရဲ့ "resource limitation" ဆိုတာ ဒါပဲ။ **cgroups (control groups)** က process အုပ်စုတစ်ခုကို CPU, memory, I/O
ကန့်သတ်ချက် ပေးတဲ့ kernel mechanism ပါ။ Container တွေရဲ့ အောက်ခြေ အခြေခံ နှစ်ခုထဲက တစ်ခုက cgroups ပါ (နောက်တစ်ခုက namespaces)။
cgroup v2 မှာ အရေးကြီးတဲ့ file တွေက ဒါတွေပါ။

- `memory.max` — memory အများဆုံး ပမာဏ။ ကျော်ရင် cgroup အတွင်းမှာပဲ OOM kill ဖြစ်တယ်။
- `cpu.max` — ဥပမာ `50000 100000` ဆိုရင် core တစ်ဝက် စာပဲ သုံးခွင့်ရှိတယ်။
- `cpu.weight` — ပြိုင်ဆိုင်မှုရှိချိန်မှာ အချိုးကျ ခွဲဝေမှု။
- `pids.max` — process အရေအတွက် ကန့်သတ်။ Fork bomb ကာကွယ်တယ်။

Systemd က cgroups ကို အသုံးချတယ်။ Service တစ်ခုချင်းစီဟာ cgroup တစ်ခုစီပါ။ `systemctl set-property` နဲ့ service တစ်ခုကို memory
limit ပေးနိုင်တယ်။ William ရဲ့ VPN server အတွက် လက်တွေ့ အသုံးက ဒီလိုပါ — Xray ကို memory limit သတ်မှတ်ထားရင် leak ဖြစ်လာရင် Xray
တစ်ခုပဲ restart ဖြစ်ပြီး SSH, monitoring စတဲ့ တခြား service တွေ မသေဘူး။ Limit မရှိရင် OOM killer က ဘယ်သူ့ကို သတ်မလဲ မသေချာဘူး။ CPU
throttling ကိုလည်း သိထားရတယ်။ `cpu.max` ကန့်သတ်ထားတဲ့ container က limit ကျော်ရင် kernel က ခဏ ရပ်ထားတယ် (throttle)။ Application က
နှေးနေပေမယ့် CPU graph မှာ 100% မပြဘူး ဆိုရင် throttling ဖြစ်နေတာ ဖြစ်နိုင်တယ်။ `cpu.stat` ထဲက `nr_throttled` ကို စစ်ရတယ်။

### Signals, File Descriptors and /proc (Extension — beyond Harry's blog)

**Signal** က process ကို ပို့တဲ့ တိုတောင်းတဲ့ အသိပေးချက်ပါ။ အရေးကြီးတာတွေက `SIGTERM` (15, ယဉ်ကျေးစွာ ရပ်ခိုင်းတာ), `SIGKILL` (9,
ချက်ချင်း သတ်တာ, ငြင်းလို့ မရ), `SIGINT` (2, Ctrl+C), `SIGHUP` (1, config ပြန်ဖတ်ခိုင်းဖို့ အသုံးများတယ်), `SIGUSR1/2` (program
ကိုယ်ပိုင် အဓိပ္ပာယ်) တို့ပါ။ `kill` command က သတ်တာ မဟုတ်ဘူး — signal ပို့တာပါ။ `kill -9` ကို အရင်ဆုံး မသုံးရဘူး။ Program ကို
သန့်ရှင်းရေး လုပ်ခွင့် (connection ပိတ်တာ, file flush လုပ်တာ) မပေးလိုက်လို့ပါ။ Systemd က `SIGTERM` ပို့ပြီး timeout စောင့်ပြီးမှ
`SIGKILL` ပို့တယ် — ဒါက မှန်တဲ့ အစဉ်ပါ။ **File descriptor (fd)** က ဖွင့်ထားတဲ့ file, socket, pipe တိုင်းကို ကိုယ်စားပြုတဲ့
နံပါတ်ပါ။ 0 = stdin, 1 = stdout, 2 = stderr ပါ။ Process တစ်ခုချင်းစီမှာ fd အရေအတွက် ကန့်သတ်ချက် (**ulimit -n**) ရှိတယ်။ Default က
များသောအားဖြင့် 1024 ပါ။ VPN server က user connection တစ်ခုချင်းစီအတွက် socket ဖွင့်ရတော့ fd 1024 ဆိုတာ user 500 လောက်နဲ့တင်
ကုန်သွားနိုင်တယ်။ "Too many open files" error က ဒီကနေ လာတာပါ။ Production server မှာ `LimitNOFILE=65535` လို တိုးထားရတယ်။ **/proc**
က kernel က ထုတ်ပေးတဲ့ virtual filesystem ပါ။ `/proc/<pid>/status`, `/proc/<pid>/fd/`, `/proc/meminfo`, `/proc/loadavg` တို့ကို
ဖတ်ရင် `ps`, `free`, `uptime` တို့ ဘယ်က data ရလဲ သိနိုင်တယ်။ Tool တွေက /proc ကို ဖတ်ပြီး လှအောင် ပြတာပဲ ရှိတယ်။

### systemd Internals (Extension — beyond Harry's blog)

Systemd က PID 1 အဖြစ် run နေတဲ့ init system ပါ။ PID 1 ရဲ့ တာဝန်က service တွေ စတင်တာ၊ သေသွားတဲ့ process တွေရဲ့ zombie ကို ရှင်းတာ
(reaping), service ပျက်ရင် restart လုပ်တာ တို့ပါ။ Unit file တစ်ခုမှာ အရေးကြီးတဲ့ အချက်တွေက `ExecStart` (ဘာကို run မလဲ),
`Restart=on-failure` (ပျက်ရင် ပြန်စ), `After=` / `Wants=` (dependency အစဉ်), `User=` (root မဟုတ်ဘဲ run), `LimitNOFILE=` တို့ပါ။
`systemctl status`, `journalctl -u <service> -f` က နေ့စဉ် သုံးရမယ့် command တွေပါ။ Service က restart loop ထဲ ဝင်နေရင် `systemctl
status` မှာ restart counter တက်နေတာ မြင်ရတယ် — config မှားနေတာ ဖြစ်ဖို့ များတယ်။ Socket activation, timer unit (cron အစား) တို့က
systemd ရဲ့ နောက်ထပ် စွမ်းရည်တွေပါ။ Timer က missed run ကို ပြန်လုပ်ပေးနိုင်တာ cron ထက် သာတယ်။

### Interrupts, Device Files and Async I/O (Extension — beyond Harry's blog)

**Interrupt** က hardware က CPU ကို "ငါ့ကို ကြည့်ပါဦး" လို့ ခေါ်တာပါ။ Network card က packet ရောက်တိုင်း interrupt ပို့တယ်။ Packet
များလွန်းရင် interrupt ကိုယ်တိုင်က CPU ကို စားသွားတယ် — ဒါကြောင့် modern driver တွေက **NAPI** ဆိုတဲ့ polling နည်းနဲ့
ပေါင်းသုံးတယ်။ **Device file** တွေက `/dev` အောက်မှာ ရှိတယ် — `/dev/null` (အမှိုက်ပုံး), `/dev/zero`, `/dev/urandom` (random
number), `/dev/sda` (disk) တို့ပါ။ "Everything is a file" ဆိုတဲ့ Unix အတွေးအခေါ်က ဒီကလာတာပါ။ **Async/concurrent** ဆိုတာ book
chapter ရဲ့ နောက်ထပ် ခေါင်းစဉ်ပါ။ Program တစ်ခုက I/O စောင့်နေချိန်မှာ CPU ကို လွှတ်ပေးပြီး တခြားအလုပ် လုပ်တာကို async လို့ခေါ်တယ်။
`epoll` က fd ထောင်ချီကို တစ်ပြိုင်နက် စောင့်ကြည့်နိုင်တဲ့ mechanism ဖြစ်ပြီး Nginx, Xray လို server တွေ မြန်တာ ဒါကြောင့်ပါ။ Thread
တစ်ခုချင်းစီက connection တစ်ခုစီ ကိုင်တဲ့ model က connection 10,000 မှာ thread 10,000 ဖြစ်သွားပြီး memory ကုန်တယ်။ Event loop
model က thread အနည်းငယ်နဲ့ connection သောင်းချီ ကိုင်နိုင်တယ်။

### Performance Triage with the USE Method (Extension — beyond Harry's blog)

Server နှေးနေပြီဆိုရင် မှန်းဆပြီး မပြင်ရဘူး။ **USE method** က resource တိုင်းအတွက် သုံးချက် စစ်ခိုင်းတယ် — **Utilization**
(ဘယ်လောက် အလုပ်များနေလဲ), **Saturation** (အလှည့် စောင့်နေတဲ့ အလုပ် ဘယ်လောက်ရှိလဲ), **Errors** (အမှား ဘယ်လောက် ဖြစ်နေလဲ) ပါ။ CPU
အတွက် `top` / `mpstat`, saturation အတွက် load average နဲ့ run queue, memory အတွက် `free -h` ရဲ့ available နဲ့ swap activity, disk
အတွက် `iostat -x` ရဲ့ await နဲ့ %util, network အတွက် `ss -s` နဲ့ retransmit တို့ကို ကြည့်ရတယ်။ `vmstat 1` က တစ်နေရာတည်းမှာ CPU,
memory, swap, I/O ကို တစ်စက္ကန့်ခြား ပြပေးလို့ triage ရဲ့ ပထမဆုံး command ဖြစ်သင့်တယ်။ အစဉ်က ဒီလိုပါ — အရင် ဘယ် resource က ပြဿနာလဲ
ရှာ၊ ပြီးမှ ဘယ် process လဲ ရှာ၊ နောက်ဆုံးမှ ဘာကြောင့်လဲ ရှာ။ အစဉ် မှားရင် အချိန်ကုန်တယ်။

## Real-Life Cases

Harry ရဲ့ article 26 ထဲက deployment checklist ကို William ရဲ့ VPN နဲ့ ချိတ်ကြည့်ရင် အလွှာတိုင်း မြင်ရတယ် — Xray binary (build
artifact), Singapore VPS ရဲ့ CPU/RAM (resources), Linux kernel (OS), Xray config နဲ့ certificate (dependencies), Cloudflare
Workers (middleware/networked dependency), firewall rule တွေ, reverse proxy အဖြစ် သုံးတဲ့ front-end တွေ။ တစ်ခုခု ပျက်ရင်
ဘယ်အလွှာလဲ ခွဲခြားတတ်တာက ဒီ module ရဲ့ ရည်ရွယ်ချက်ပါ။ Article 45 ရဲ့ `tar xvzf` သင်ခန်းစာက လက်တွေ့မှာ ဒီလို ပြန်လာတယ် — server
ပေါ်မှာ software အသစ် install လုပ်တိုင်း tarball ဖြည်၊ binary ကို နေရာချ၊ systemd unit ရေး ဆိုတဲ့ အစဉ်ကို လုပ်ရတယ်။ Flag တွေကို
နားလည်ထားရင် `tar tzf` နဲ့ မဖြည်ခင် အထဲမှာ ဘာပါလဲ အရင် ကြည့်တတ်လာတယ် — production မှာ ဒါက အရေးကြီးတဲ့ အလေ့အကျင့်ပါ။ School admin
system ဘက်မှာလည်း အတူတူပါ။ Apps Script က Google ရဲ့ server ပေါ်မှာ run နေတာ ဖြစ်ပေမယ့် execution time limit, quota ဆိုတာတွေက
resource limitation ရဲ့ ပုံစံတစ်မျိုးပဲ။ ကိုယ်ပိုင် server မဟုတ်တော့ limit ကို ပြင်လို့ မရဘူး၊ ဒါပေမယ့် limit ရှိမှန်း သိရင်
design ကို လိုက်ညှိနိုင်တယ်။

## What Would Harry Ask Here?

1. ဒီ process က CPU စားနေတာလား၊ I/O စောင့်နေတာလား — `top` မှာ %CPU နဲ့ state ကို ကြည့်ပြီးမှ ဖြေနိုင်မလား။
2. Memory ကုန်ရင် ဘယ် process အရင် သေမလဲ။ အဲဒါက ကိုယ် လိုချင်တဲ့ အဖြေလား။ မဟုတ်ရင် cgroup limit နဲ့ ကိုယ်တိုင်
   ဆုံးဖြတ်ထားပြီးပြီလား။
3. Service ကို restart လုပ်တာ အဖြေလား၊ လက္ခဏာကို ဖုံးတာလား။ Restart မလုပ်ခင် `journalctl` နဲ့ `/proc` ကနေ ဘာသက်သေ စုထားပြီးပြီလဲ။
4. fd limit က ကိုယ့် user အရေအတွက်နဲ့ လောက်ရဲ့လား။ တွက်ကြည့်ပြီးပြီလား။
5. `kill -9` သုံးလိုက်ရင် program က ဘာတွေ သန့်ရှင်းရေး မလုပ်လိုက်ရဘဲ ကျန်ခဲ့မလဲ။ အဲဒီ အကျိုးဆက်ကို လက်ခံနိုင်လား။
6. Load average မြင့်နေတာ CPU ကြောင့်လား disk ကြောင့်လား။ ဘယ် command နဲ့ ခွဲခြားမလဲ။
7. ဒီ command က shell built-in လား၊ external program လား။ ကွာခြားချက်က ဘာကြောင့် အရေးကြီးတာလဲ။

## Lab — Do It on Your Lab VPS

Prerequisite: $1 lab VPS ကို SSH နဲ့ ဝင်ထားပါ။ Production Singapore server မှာတော့ ဒီ lab ရဲ့ read-only command တွေ (`ps`, `free`,
`uptime`, `ss`, `cat /proc/...`) ပဲ သုံးပါ — kill, limit ပြောင်းတာတွေ production မှာ မလုပ်ပါနဲ့။

အဆင့် 1 — process တွေကို ကြည့်ပါ။

```bash
ps aux --sort=-%mem | head -10
```

Expected output: memory အများဆုံး စားနေတဲ့ process 10 ခု၊ %MEM ကော်လံနဲ့ မြင်ရမယ်။

အဆင့် 2 — memory အခြေအနေ ကြည့်ပါ။

```bash
free -h
cat /proc/meminfo | head -5
```

Expected output: `available` ကော်လံကို မှတ်ထားပါ။ /proc က raw data ပါ။

အဆင့် 3 — syscall တွေကို မြင်ပါ။

```bash
strace -c ls /tmp
```

Expected output: `ls` ခေါ်တဲ့ syscall တွေရဲ့ အကျဉ်းချုပ် table — `openat`, `getdents64`, `write` တို့ ပါမယ်။ strace မရှိရင် `sudo
apt install strace` အရင် လုပ်ပါ။

အဆင့် 4 — fd တွေ ကြည့်ပါ။

```bash
ls -l /proc/$$/fd
ulimit -n
```

Expected output: shell ရဲ့ fd 0, 1, 2 ကို မြင်ရမယ်။ ulimit က default 1024 ဖြစ်ဖို့ များတယ်။

အဆင့် 5 — signal စမ်းပါ။

```bash
sleep 300 &
kill -TERM %1
jobs
```

Expected output: sleep process က ယဉ်ကျေးစွာ ရပ်သွားမယ်။

အဆင့် 6 — cgroup limit နဲ့ service တစ်ခု run ကြည့်ပါ။

```bash
systemd-run --user --scope -p MemoryMax=50M sleep 60 &
systemctl --user status
```

Expected output: scope unit တစ်ခု ပေါ်လာပြီး memory limit ပါတာ မြင်ရမယ်။

အဆင့် 7 — USE triage အလေ့အကျင့် လုပ်ပါ။

```bash
vmstat 1 5
uptime
iostat -x 1 3
```

Expected output: CPU idle %, swap in/out, disk await တို့ကို တစ်ပြိုင်နက် မြင်ရမယ်။ iostat မရှိရင် `sudo apt install sysstat`
လုပ်ပါ။

## Exam — Think Like Harry

1. VPN user တွေ အားလုံး တစ်ပြိုင်နက် ပြတ်သွားတယ်။ Server ကို SSH ဝင်လို့ ရနေသေးတယ်။ ပထမဆုံး ဘာတွေ စစ်မလဲ။ <details><summary>Answer
   guidance</summary> OOM killer ဖြစ်နိုင်ခြေ အရင် စစ်ပါ — `dmesg | grep -i "out of memory"`, `journalctl -u xray --since "1 hour
   ago"`, `free -h`။ Xray သေသွားပြီး systemd က restart လုပ်ထားလား `systemctl status` မှာ restart counter ကြည့်ပါ။ အကြောင်းရင်း
   မသိဘဲ RAM တိုးတာက Harry ရဲ့ နည်းလမ်း မဟုတ်ဘူး။
   </details>
2. `top` မှာ CPU 95% idle ဖြစ်နေပေမယ့် load average က 12 ဖြစ်နေတယ်။ Core 2 ခုပဲ ရှိတယ်။ ဘာဖြစ်နေတာလဲ။ <details><summary>Answer
   guidance</summary> Task တွေက CPU မဟုတ်ဘဲ I/O စောင့်နေတာ (D state) ဖြစ်ဖို့ များတယ်။ `ps aux | awk '$8 ~ /D/'` နဲ့ D state
   process ရှာပါ၊ `iostat -x` နဲ့ disk await စစ်ပါ။ CPU တိုးတာက အဖြေ မဟုတ်ဘူး။
   </details>
3. Application log မှာ "Too many open files" error တွေ ပေါ်နေတယ်။ User အရေအတွက် တိုးလာတာနဲ့ တိုက်ဆိုင်တယ်။ ဘာပြင်မလဲ၊ ဘယ်လောက်
   တိုးမလဲ။ <details><summary>Answer guidance</summary> fd limit ပြဿနာပါ။ Connection တစ်ခုကို fd ဘယ်နှစ်ခု ကုန်လဲ တွက်ပါ (VPN
   ဆိုရင် inbound + outbound = 2 ခု အနည်းဆုံး)။ Systemd unit မှာ `LimitNOFILE=65535` ထည့်ပြီး restart လုပ်ပါ။ `ls /proc/<pid>/fd |
   wc -l` နဲ့ လက်ရှိ သုံးနေတာ စောင့်ကြည့်ပါ။
   </details>
4. Colleague တစ်ယောက်က service နှေးတိုင်း `kill -9` နဲ့ သတ်ပြီး restart လုပ်နေတယ်။ ဘာတွေ မှားနေလဲ။ <details><summary>Answer
   guidance</summary> SIGKILL က သန့်ရှင်းရေး လုပ်ခွင့် မပေးဘူး — connection တွေ ရုတ်တရက် ပြတ်တယ်၊ file flush မဖြစ်ဘူး၊ database
   ဆိုရင် corruption အထိ ဖြစ်နိုင်တယ်။ SIGTERM အရင် ပို့၊ timeout စောင့်၊ မရမှ SIGKILL ဆိုတဲ့ အစဉ်ကို သုံးရမယ်။ ပြီးတော့ restart က
   လက္ခဏာကိုပဲ ဖုံးတယ် — ဘာကြောင့် နှေးလဲ ဆိုတဲ့ သက်သေကို restart မလုပ်ခင် စုရမယ်။
   </details>
5. Container ထဲက app က နှေးနေတယ်။ Host CPU က 40% ပဲ သုံးနေတယ်။ App log မှာ error မရှိဘူး။ ဘာစစ်မလဲ။ <details><summary>Answer
   guidance</summary> cgroup CPU throttling ဖြစ်နိုင်တယ်။ `cpu.stat` ထဲက `nr_throttled` နဲ့ `throttled_usec` စစ်ပါ။ Limit က ကိုယ့်
   workload နဲ့ ကိုက်ရဲ့လား ပြန်တွက်ပါ — limit ကို မျက်စိမှိတ် တိုးတာထက် တိုင်းတာပြီးမှ တိုးပါ။
   </details>

## Checklist

- [ ] User space နဲ့ kernel space နယ်နိမိတ်နဲ့ syscall cost ကို ရှင်းပြနိုင်တယ်
- [ ] Process state R/S/D/Z ကို ခွဲခြားပြီး လက္ခဏာအဖြစ် ဖတ်နိုင်တယ်
- [ ] Load average ကို core အရေအတွက်နဲ့ ယှဉ်ပြီး အဓိပ္ပာယ် ဖော်နိုင်တယ်
- [ ] VSZ နဲ့ RSS ကွာခြားချက်၊ page cache ကြောင့် free memory နည်းတာ ရှင်းပြနိုင်တယ်
- [ ] OOM killer ဘယ်သူ့ကို သတ်မလဲ ခန့်မှန်းနိုင်ပြီး cgroup limit နဲ့ ကာကွယ်နိုင်တယ်
- [ ] SIGTERM နဲ့ SIGKILL အစဉ်မှန်ကို သုံးတတ်တယ်
- [ ] fd limit ကို user အရေအတွက်နဲ့ တွက်ပြီး LimitNOFILE သတ်မှတ်နိုင်တယ်
- [ ] USE method နဲ့ server နှေးတာကို အစဉ်တကျ triage လုပ်နိုင်တယ်

## Sources and Further Reading

- Harry Yan, article 26 — deployment layers: https://harryyan.uk/article26.html
- Harry Yan, article 45 — Prometheus install with Linux basics: https://harryyan.uk/article45.html
- Harry Yan, *The Journey to DevOps* (book, chapter "Operating System: Linux"): https://leanpub.com/thejourneytodevops
- Extension reading: Brendan Gregg, USE Method — https://www.brendangregg.com/usemethod.html
- Extension reading: Linux kernel cgroup v2 documentation — https://docs.kernel.org/admin-guide/cgroup-v2.html
