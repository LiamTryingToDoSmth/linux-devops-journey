# Week 02 Notes — The Filesystem
4–10 Jan 2027 · Linux Foundation

## Goal
Linux server ထဲမှာ လမ်းမပျောက်အောင် သင်မယ်။ အပတ်ကုန်ရင် — ✅ directory tree ရှင်းပြတတ်၊ ✅ absolute vs relative path ခွဲတတ်၊ ✅ config/log နေရာ ကိုယ်တိုင် ရှာတတ်၊ ✅ `/etc` ကနေ `/var/log` ကို မျက်စိမှိတ်ပြီး သွားတတ်၊ nginx log file နာမည် ပြောတတ်။

---

## Lesson 1 — Everything Is a File + The Directory Tree

### Theory: Everything Is a File
Linux မှာ **everything is a file** လို့ ပြောကြတယ်။ ပုံမှန် file (config, log, script) တင်မကဘူး — **directory** ကိုယ်တိုင်၊ `/dev` အောက်က disk/terminal လို **device** တွေ၊ program နှစ်ခု စကားပြောတဲ့ **socket** (ဥပမာ nginx နဲ့ xray ကြား unix socket) တွေပါ file အဖြစ် ပေါ်တယ်။ တစ်ပုံစံတည်း လုပ်ထားတော့ tool တွေက အကုန်လုံးကို နည်းတူ ကိုင်တွယ်လို့ရတယ် — ဖွင့်မယ်၊ ဖတ်မယ်၊ ရေးမယ်၊ ပိတ်မယ်။

### Theory: Single Directory Tree
Windows မှာလို `C:` `D:` drive letter တွေ Linux မှာ မရှိဘူး။ **Single directory tree** တစ်ခုတည်းပဲ ရှိပြီး အမြစ်က `/` (root directory) ဖြစ်တယ်။ Disk အသစ် တပ်ချင်ရင် tree ရဲ့ နေရာတစ်ခုခုမှာ **mount** လုပ်လိုက်တယ် — ဥပမာ disk အသစ်ကို `/data` မှာ mount လုပ်ရင် `/data` အောက်က file အကုန် အဲဒီ disk ပေါ် ရောက်တယ်။ Log disk ပြည့်ရင် disk အသစ်ကို `/var/log` မှာ mount လုပ်လို့ရတယ်၊ program တွေက path အရင်အတိုင်းပဲ သုံးနေရုံပဲ။ သုံးတဲ့သူက disk ဘယ်နှစ်လုံး ရှိလဲ သိစရာမလိုဘူး။

### Theory: Path as Address
**Path ဆိုတာ လိပ်စာ**ပဲ။ `/etc/nginx/nginx.conf` ဆိုရင် `/` ကနေ စပြီး `etc` ထဲဝင်၊ `nginx` ထဲဝင်၊ နောက်ဆုံး `nginx.conf` ကို ရောက်တယ်။ အရှေ့ဆုံးက `/` က root၊ ကြားထဲက `/` တွေက directory ခြားတဲ့ သင်္ကေတ။ နာမည်တွေက **case-sensitive** — `Config` နဲ့ `config` က file နှစ်ခု။ Space ပါတဲ့ နာမည်ဆိုရင် quote ထည့်ရလို့ server ပေါ်မှာ space မပါတဲ့ နာမည်ပဲ သုံးကြတယ်။

```bash
ls -la /                        # tree ရဲ့ အမြစ်အောက်မှာ ဘာရှိလဲ
file /etc/nginx/nginx.conf      # file အမျိုးအစား စစ် (extension မကြည့်၊ အထဲကို စစ်တာ)
```

---

## Lesson 2 — Inodes, Links and What a File Really Is

### Theory: Inode and Filename
File တစ်ခုမှာ အပိုင်းနှစ်ပိုင်း ခွဲမှတ်ပါ — **data** (တကယ့် အကြောင်းအရာ) နဲ့ **metadata** (အရွယ်အစား၊ ပိုင်ရှင်၊ permission၊ ပြင်ခဲ့တဲ့အချိန်၊ disk ပေါ်မှာ data ဘယ်နေရာမှာလဲ)။ Metadata ကို သိမ်းထားတဲ့ မှတ်တမ်းကို **inode** လို့ ခေါ်တယ်။ အံ့သြစရာက — **file နာမည်က inode ထဲမှာ မပါဘူး**။

> Directory ဆိုတာ "နာမည် → inode နံပါတ်" ဆိုတဲ့ စာရင်းတစ်ခုပဲ။

### Theory: Hard Link vs Symlink
| အမျိုးအစား | ဘာလဲ | မူရင်းရွှေ့ရင် |
|---|---|---|
| **Hard link** | Inode တစ်ခုတည်းကို နာမည်နောက်တစ်ခု | ဘာမှမဖြစ်၊ တကယ့် file အတူတူပဲ |
| **Symlink** | တခြား path ကို စာသားအဖြစ် ရေးထားတဲ့ သီးသန့် file သေးသေး | **Broken symlink** ဖြစ်သွားတယ် |

Inode ထဲမှာ **link count** ရှိတယ် — ဒီ inode ကို နာမည်ဘယ်နှစ်ခု ညွှန်းထားလဲ။ File ဖျက်တယ် = directory စာရင်းထဲက နာမည်ဖြုတ် + link count တစ်ခု လျှော့။ Link count သုည ဖြစ်မှ data တကယ် လွတ်တယ်။ `ls -la` မှာ symlink ကို `nginx.conf -> /etc/nginx/nginx.conf` လို မြင်ရတယ်။

### Theory: Deleted but Still Open
**Program တစ်ခုက file ကို ဖွင့်ထားတုန်း (open) အဲဒီ file ကို ဖျက်လိုက်ရင် disk space က တန်းမလွတ်ဘူး။** Real life case — nginx log က 20 GB ဖြစ်ပြီး disk ပြည့်သွားတယ်။ Log ကို ဖျက်လိုက်ပေမယ့် `df -h` မှာ ပြည့်နေတုန်းပဲ။ nginx က file ကို ဖွင့်ထားတုန်း ဆက်ရေးနေလို့ inode က အသက်ရှင်နေသေးတာ။ nginx restart/reload လုပ်မှ space လွတ်တယ်။

```bash
ls -i /etc/nginx/nginx.conf                 # inode နံပါတ် ကြည့်
ln -s /etc/nginx/nginx.conf ~/nginx.conf     # symlink ဆောက်
readlink ~/nginx.conf                       # symlink ဘယ်ကို ညွှန်းထားလဲ
stat /etc/nginx/nginx.conf                  # metadata အကုန် (inode, link count, အချိန်)
```

---

## Lesson 3 — The Directory Map

### Theory: Filesystem Hierarchy Standard
Directory ကြီးတွေက နေရာတကျ ရှိတယ် — ဒါကို **Filesystem Hierarchy Standard (FHS)** လို့ ခေါ်တယ်။

| Directory | ဘာအတွက်လဲ | ဥပမာ |
|---|---|---|
| `/` | Tree ရဲ့ အမြစ် (root directory) | — |
| `/etc` | Config file တွေ | `/etc/nginx/nginx.conf` |
| `/var/log` | Log file တွေ (`/var` = ပြောင်းလဲနေတဲ့ data) | `/var/log/nginx/access.log`, `error.log` |
| `/home` | ပုံမှန် user တွေရဲ့ အိမ် | `/home/william` |
| `/root` | Root user ရဲ့ အိမ် (`/` နဲ့ မတူ!) | root အဖြစ် ဝင်ရင် `~` က ဒီနေရာ |
| `/usr` | Install လုပ်ထားတဲ့ program + library | program binary တွေက `/usr/bin` |
| `/usr/local` | ကိုယ်တိုင် install လုပ်တဲ့ program တွေ | xray config က `/usr/local/etc/xray/` ဖြစ်တတ် |
| `/opt` | Program အပိုတွေ | — |
| `/tmp` | ခဏသုံးဖို့ နေရာ၊ restart ရင် ရှင်းတတ် | အရေးကြီးတာ မထားရ |
| `/bin`, `/sbin` | အခုခေတ်မှာ `/usr/bin`, `/usr/sbin` ကို ညွှန်းတဲ့ symlink | `ls -la /` မှာ `bin -> usr/bin` |
| `/proc`, `/sys` | Kernel virtual file တွေ၊ disk ပေါ်မှာ မရှိ | `/proc/cpuinfo` |
| `/dev` | Device file တွေ | disk, terminal |

### Theory: Where to Look First
**Config လား** → `/etc` ကို အရင်ကြည့်။ **Log လား** → `/var/log` ကို အရင်ကြည့်။ **ကိုယ်တိုင် install လုပ်ထားတဲ့ program လား** → `/usr/local` နဲ့ `/opt` ကိုပါ ကြည့်။ xray လို program တွေက install လုပ်တဲ့နည်းပေါ် မူတည်ပြီး config နေရာ ကွာတတ်တယ် (`/etc/xray/` ဒါမှမဟုတ် `/usr/local/etc/xray/`) — မှန်းရုံမဟုတ်ဘဲ ရှာတတ်ဖို့ လိုတယ်။

Real life case တွေ — config ပြင်ပြီး reload လုပ်ပေမယ့် ဘာမှမပြောင်းဘူး၊ ပြင်နေတာက backup copy၊ nginx တကယ်ဖတ်နေတာက `/etc/nginx/` အောက်က file တွေ။ **ဘယ် file က အသက်ဝင်လဲ** သိဖို့ လိုတယ်။ နောက်တစ်မျိုး — log မရှင်းလို့ disk ပြည့်ပြီး service တွေ ရပ်သွားတယ်။ **Log က disk ပြည့်စေတဲ့ အဓိက တရားခံ**ပဲ၊ `/var/log` ကို ပုံမှန် စစ်ပါ။

```bash
ls /etc                     # config directory တွေ
ls -lh /var/log             # log file တွေ အရွယ်အစားနဲ့တကွ (-h = MB/GB ပုံစံ)
ls -la /etc/nginx           # nginx config folder ထဲ ဘာရှိလဲ
```

---

## Lesson 4 — Paths and Navigation Commands

### Theory: Absolute vs Relative Paths
**Absolute path** က `/` ကနေ စတယ် (`/etc/nginx/nginx.conf`)၊ ဘယ်နေရာရောက်နေနေ နေရာတစ်ခုတည်းကိုပဲ ညွှန်းတယ်။ **Relative path** က ကိုယ်ရောက်နေတဲ့နေရာ (**current working directory**) ကနေ စတယ် (`nginx/nginx.conf`, `../log`)၊ ကိုယ်ဘယ်မှာရှိလဲပေါ် မူတည်ပြီး အဓိပ္ပာယ် ပြောင်းတယ်။ အထူးသင်္ကေတတွေ — `.` = အခုနေရာ၊ `..` = တစ်ဆင့် အပေါ် (parent directory)၊ `~` = ကိုယ့် home directory။ ဥပမာ `/var/log` မှာ ရောက်နေရင် `../` က `/var`၊ `../../etc` က `/etc`။ `/var/log/nginx` ကနေ `cd ../..` ဆိုရင် `/var` ရောက်တယ်။

### Commands: Navigation
```bash
pwd                 # ငါ ဘယ်မှာလဲ (print working directory)
ls -la              # ဒီနေရာ ဘာရှိလဲ (hidden ပါပြီး အသေးစိတ်)
cd /var/log         # absolute path နဲ့ သွား
cd ..               # တစ်ဆင့် အပေါ် တက်
cd ~                # home ကို ပြန်သွား (cd သက်သက်လည်း ရတယ်)
cd -                # အရင်ရောက်ခဲ့တဲ့နေရာကို ပြန်သွား
```
**အလေ့အကျင့် — command မရိုက်ခင် ကိုယ်ဘယ်မှာလဲ အရင်သိပါ။** Week 1 က hostname စစ်တဲ့ အလေ့အကျင့်လိုပဲ။

### Commands: Finding and Disk
```bash
find /etc -name "*.conf"    # /etc အောက်က .conf file အကုန် ရှာ
file /etc/nginx/nginx.conf  # file အမျိုးအစား
stat /etc/nginx/nginx.conf  # metadata အသေးစိတ်
df -h                       # disk တစ်ခုလုံး ဘယ်လောက် ပြည့်နေလဲ
du -sh /var/log             # directory တစ်ခု ဘယ်လောက် နေရာစားလဲ
```
Disk ပြည့်ရင် `df -h` နဲ့ အရင်အတည်ပြု၊ `du -sh` နဲ့ directory တစ်ခုချင်း လိုက်စစ်ပြီး တရားခံကို ရှာပါ။

### Theory: Relative Paths in Scripts and Cron
Relative path က အန္တရာယ်ရှိတဲ့နေရာက **script နဲ့ cron** ပဲ။ Script ထဲမှာ `config.txt` လို့ ရေးထားရင် script ကို ဘယ် directory ကနေ run လဲပေါ် မူတည်ပြီး file တွေ့ချင်မှ တွေ့မယ်။ Cron က ပုံမှန်အားဖြင့် home directory ကနေ run တာ ဖြစ်လို့ terminal မှာ အလုပ်လုပ်တဲ့ script က cron မှာ fail ဖြစ်တတ်တယ်။ Real life case — backup script က terminal မှာ အဆင်ပြေတယ်၊ cron မှာ ရက်ပေါင်းများစွာ fail ဖြစ်နေတာ နောက်မှ သိတယ်။

> စည်းကမ်း — script/config ထဲမှာ absolute path ပဲ သုံးပါ။

---

## Lesson 5 — Guided Lab: Map Your Lab Server
Production server မှာ **မလုပ်ရ** — Week 1 lab server မှာပဲ လုပ်ပါ။ nginx/xray မတင်ထားသေးရင် practice directory ဆောက်ပြီး လေ့ကျင့်လို့ရတယ်၊ အရေးကြီးတာက command နဲ့ စဉ်းစားပုံပဲ။

### Step 1 — SSH In and Check Where You Are
```bash
ssh root@203.0.113.10   # ဥပမာ IP — ကိုယ့် lab server IP နဲ့ အစားထိုးပါ
hostname                # ဘယ် server လဲ
pwd                     # ဘယ်နေရာ ရောက်နေလဲ
ls -la /                # tree အမြစ်အောက် ဘာရှိလဲ၊ bin -> usr/bin symlink ကို ရှာကြည့်
```

### Step 2 — Walk the Tree
```bash
cd /etc                 # config နေရာကို သွား
ls                      # ဘာတွေ ရှိလဲ
cd /var/log             # /etc ကနေ /var/log ကို absolute path နဲ့ သွား
pwd                     # ရောက်ပြီလား စစ်
cd -                    # အရင်နေရာ (/etc) ကို ပြန်သွား
cd ..                   # တစ်ဆင့် တက်
cd ~                    # home ကို ပြန်သွား
```
ဒါကို အလွတ်ရအောင် ထပ်ခါထပ်ခါ လုပ်ပါ — lab ရဲ့ ရည်ရွယ်ချက်က **မျက်စိမှိတ်ပြီး `/etc` ကနေ `/var/log` သွားတတ်ဖို့**ပဲ။

### Step 3 — Find Config and Log Locations
```bash
find /etc -name "*nginx*" 2>/dev/null              # nginx config နေရာ ရှာ
find /usr/local /etc -name "*xray*" 2>/dev/null    # xray config နေရာ ရှာ
ls -lh /var/log/nginx/                             # nginx log နာမည်တွေ ကြည့်
```
`2>/dev/null` က permission error တွေကို ဖျောက်ထားတာ (အသေးစိတ် နောက်အပတ်တွေမှာ လာမယ်)။ nginx log file နာမည်တွေက ပုံမှန် `access.log` နဲ့ `error.log` — ကိုယ်တိုင် မြင်ပြီး ပြောတတ်ရမယ်။ nginx/xray မရှိရင် practice directory ဆောက်ပြီး လေ့ကျင့် —
```bash
mkdir -p ~/practice/etc/nginx ~/practice/var/log/nginx
ls -la ~/practice/etc/nginx
ls -lh ~/practice/var/log/nginx
```

### Step 4 — Make a Symlink and Check the Disk
```bash
ln -s /etc/nginx/nginx.conf ~/nginx.conf   # symlink ဆောက် (nginx မရှိရင် practice file နဲ့ အစားထိုး)
ls -la ~/nginx.conf                        # -> နဲ့ ညွှန်းထားတာ မြင်ရမယ်
readlink ~/nginx.conf                      # ဘယ်ကို ညွှန်းထားလဲ
df -h                                      # disk ဘယ်လောက် ပြည့်နေလဲ
du -sh /var/log                            # log directory ဘယ်လောက် စားလဲ
```

### Step 5 — Commit Your Server Map
Week 1 က **linux-notes** repo ထဲမှာ ကိုယ့်စကားနဲ့ ရေးပြီး commit + push လုပ်ပါ — config နေရာတွေ ဘယ်မှာလဲ (ရှာတွေ့တာ / practice ဆောက်တာ)၊ log နေရာနဲ့ nginx log file နာမည်တွေ၊ `df -h` နဲ့ `du -sh /var/log` ရလဒ်၊ ဒီအပတ် command cheat-sheet။
```bash
git add .
git commit -m "week 02 filesystem notes"
git push
```

---

## Exam Cases
> Case 1: Server disk ပြည့်သွားလို့ service တွေ ရပ်ကုန်တယ်။ Log file ကြီးကို ဖျက်လိုက်ပေမယ့် disk က ပြည့်နေတုန်းပဲ။ ဘာတွေ အစဉ်လိုက် စစ်မလဲ၊ ဘာကြောင့် space မလွတ်တာလဲ၊ ဘယ်လို ဖြေရှင်းမလဲ?

အရင် disk တကယ်ပြည့်လား၊ ဘယ် directory က စားနေလဲ စစ်တဲ့ command တွေ စဉ်းစားပါ။ ပြီးရင် ဖျက်ပြီးသား file ကို program က ကိုင်ထားနိုင်လား စဉ်းစားပါ။

> Case 2: xray config ပြင်ဖို့ file ရှာမတွေ့ဘူး။ Install လုပ်တဲ့နည်းပေါ် မူတည်ပြီး နေရာ ကွာနိုင်တယ်။ ဘယ် command တွေနဲ့ ဘယ်နေရာတွေမှာ အစဉ်လိုက် ရှာမလဲ?

Config ဆိုရင် အရင်ကြည့်ရမယ့်နေရာကနေ စပါ။ မတွေ့ရင် ရှာတဲ့ command နဲ့ ဘယ် directory တွေအောက်မှာ ရှာမလဲ စဉ်းစားပါ။ တွေ့တဲ့ file က တကယ် အသက်ဝင်နေတဲ့ config ဟုတ်မဟုတ် ဘယ်လို အတည်ပြုမလဲ?

> Case 3: မနေ့က အလုပ်လုပ်နေတဲ့ symlink နဲ့ backup script နှစ်ခုလုံး ဒီနေ့ fail ဖြစ်တယ်။ မနေ့ညက config folder ကို နေရာရွှေ့ခဲ့တယ်၊ script ကိုလည်း cron ထဲ ထည့်လိုက်တယ်။ နှစ်ခုလုံးရဲ့ အကြောင်းရင်းနဲ့ ပြင်နည်းကို ရှင်းပြပါ။

Symlink က ဘာကို သိမ်းထားတာလဲ၊ မူရင်းရွှေ့ရင် ဘာဖြစ်လဲ စဉ်းစားပါ။ Script အတွက် cron က ဘယ် working directory ကနေ run လဲ၊ relative path နဲ့ ဘာဆိုင်လဲ စဉ်းစားပါ။

---

## Cheat Sheet
```bash
pwd                             # ငါ ဘယ်မှာလဲ
ls -la                          # ဒီနေရာ ဘာရှိလဲ (hidden ပါပြီး အသေးစိတ်)
ls -lh /var/log                 # log တွေ အရွယ်အစားနဲ့တကွ
cd /var/log                     # absolute path နဲ့ သွား
cd ..                           # တစ်ဆင့် အပေါ်
cd -                            # အရင်နေရာ ပြန်သွား
cd ~                            # home ပြန်သွား
find /etc -name "*.conf"        # config file ရှာ
file <path>                     # file အမျိုးအစား
stat <path>                     # metadata (inode, link count, အချိန်)
ls -i <path>                    # inode နံပါတ်
ln -s <target> <link-name>      # symlink ဆောက်
readlink <link-name>            # symlink ညွှန်းထားတဲ့နေရာ
df -h                           # disk ဘယ်လောက် ပြည့်နေလဲ
du -sh /var/log                 # directory ဘယ်လောက် စားလဲ
```
- `/etc` = config၊ `/var/log` = log၊ `/home` = user အိမ်၊ `/root` = root အိမ်၊ `/tmp` = ခဏသုံး
- File နာမည်က directory စာရင်းမှာ၊ metadata က inode မှာ
- ဖျက်ပြီးသား file ကို program ကိုင်ထားရင် space မလွတ်ဘူး — service restart လိုတယ်
- Script/cron ထဲမှာ **absolute path ပဲ** သုံးပါ

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[How Computers Really Run Your Code](#/deep/how-computers-run)** — Command တစ်ခုရိုက်တိုင်း အောက်ခြေမှာ process တစ်ခု မွေးလာပြီး syscall တွေနဲ့ kernel ကို စကားပြောနေတာပါ။ ဒီ mechanism ကို မြင်ရင် terminal က magic မဟုတ်တော့ဘူး။
