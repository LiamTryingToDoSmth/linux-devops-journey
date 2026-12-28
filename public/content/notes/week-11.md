# Week 11 Notes — Storage — When the Disk Fills Up
8–14 Mar 2027 · Production Running

## Goal
ဒီအပတ်မှာ disk ပြည့်ပြဿနာကို ကိုင်တွယ်တတ်အောင် သင်မယ် — production မှာ အဖြစ်အများဆုံး ပြဿနာတစ်ခု။ အပတ်ကုန်ရင် df/du လက်မြန်မြန် သုံးတတ်၊ inode ပြဿနာ ရှင်းပြတတ်၊ fstab ဖတ်တတ်ရမယ်။ Lab server ($1/month lab VPS) မှာပဲ လေ့ကျင့်ပါ။

> Safety rule — ဒီအပတ် lab ကို **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ Production server မှာ စမ်းသပ်မှု လုံးဝ မလုပ်ရ။ Command မရိုက်ခင် ကိုယ် ဘယ် machine ပေါ်မှာ ရှိလဲ (ကိုယ့် computer လား၊ lab server လား) အရင် စစ်ပါ။

---

## Lesson 1 — Checking Disk Usage: df and Filesystems

Disk ပြည့်တာက production မှာ အဖြစ်အများဆုံး ပြဿနာတွေထဲက တစ်ခုပဲ — log ကြီးလာတာ, backup တွေ စုလာတာ, database ကြီးလာတာကြောင့်။ Disk 100% ပြည့်ရင် service တွေ log ရေးလို့မရ, database က write လုပ်လို့မရ, အကုန် ကျသွားတတ်တယ်။ ဒီအပတ်မှာ disk စစ်, တရားခံ ရှာ, ရှင်းနည်း သင်မယ်။ **Lab server မှာပဲ လေ့ကျင့်ပါ။**

**`df -h`** က filesystem တစ်ခုချင်းစီ ဘယ်လောက် ပြည့်နေလဲ ပြတယ် — Size, Used, Avail, Use% column တွေ။ အဓိက ကြည့်ရမှာက `/` (root filesystem) ကြောင်းရဲ့ Use% — 80% ကျော်ရင် သတိထား, 90% ကျော်ရင် အရေးပေါ် ရှင်းရမယ်။ `-h` က human-readable (GB/MB ပုံစံ)။ tmpfs ကြောင်းတွေက RAM ပေါ်က filesystem တွေ — disk ပြဿနာနဲ့ မဆိုင်ဘူး, လျစ်လျူရှုလို့ရတယ်။

**Filesystem** ဆိုတာ disk ပေါ်မှာ file တွေ စနစ်တကျ သိမ်းတဲ့ စနစ် (Week 2) — Ubuntu မှာ များသောအားဖြင့် ext4။ Disk တစ်ခုကို **partition** တွေ ခွဲပြီး partition တစ်ခုချင်းစီမှာ filesystem တစ်ခု ရှိတယ်။ `lsblk` က disk/partition ပုံစံကို သစ်ပင်ပုံ ပြတယ် — ဘယ် partition က ဘယ်နေရာမှာ mount လုပ်ထားလဲ မြင်ရတယ် (Module 4)။

Disk စစ်တဲ့ အလေ့အကျင့် — server ထဲဝင်တိုင်း `df -h` တစ်ချက်, `free -h` တစ်ချက် (Week 5), `systemctl --failed` တစ်ချက် (Week 6)။ ဒီသုံးချက်က ၁၀ စက္ကန့်ပဲ ကြာပြီး ပြဿနာ အများစုကို စောစော မြင်စေတယ်။

Use% ကို ဖတ်တဲ့အခါ Avail column ကိုလည်း ကြည့်ပါ — disk ကြီးရင် 90% ဆိုပေမယ့် GB များများ ကျန်သေးနိုင်တယ်, disk သေးတဲ့ lab VPS (10-20GB လောက်) မှာတော့ 80% ဆိုရင်ကို သတိထားရမယ်။ ရာခိုင်နှုန်းနဲ့ တကယ့် ကျန်တဲ့ ပမာဏ နှစ်ခုလုံး ကြည့်ပါ။

### Key Points

- df -h = filesystem ပြည့်နေတဲ့ ရာခိုင်နှုန်း
- / ကြောင်း Use% + Avail ကို ကြည့်
- 80% သတိ, 90% အရေးပေါ်
- lsblk = disk/partition ပုံစံ
- Server ဝင်တိုင်း df/free/--failed သုံးချက်

### Commands Step by Step

```bash
df -h
df -h /
lsblk
```

- `df -h` — Filesystem တစ်ခုချင်းစီ ပြည့်နေတဲ့ ရာခိုင်နှုန်း ပြတယ်။ Expected output: `/` ကြောင်းမှာ Size/Used/Avail/Use% — Use% ကို အဓိက ကြည့်ပါ။ Common failure: tmpfs ကြောင်းတွေ များပြီး ရှုပ်ရင် `df -h /` နဲ့ root ပဲ ကြည့်ပါ။
  Parts: `df` = disk free — ပြည့်နေတဲ့ ပမာဏ · `-h` = human-readable (GB/MB)
- `df -h /` — Root filesystem တစ်ခုတည်းပဲ ပြတယ်။ Expected output: တစ်ကြောင်းတည်း — Use% နဲ့ Avail ကို ကြည့်ပါ။ Common failure: မရှိဘူး။
  Parts: `df -h /` = root filesystem ပဲ ပြပါ
- `lsblk` — Disk နဲ့ partition ပုံစံကို သစ်ပင်ပုံ ပြတယ်။ Expected output: sda/vda disk အောက်မှာ partition တွေနဲ့ MOUNTPOINT column။ Common failure: မရှိဘူး — ဒါပေမယ့် disk နာမည် (sda/vda/nvme0n1) က provider အလိုက် ကွာတယ်။
  Parts: `lsblk` = block device (disk) စာရင်း ပြပါ

### Real Life Case

Real life case — ည ၂ နာရီ disk 100% ပြည့်ပြီး service တွေ ကျတယ်။ ပထမဆုံး လုပ်ရမှာက `df -h` နဲ့ အတည်ပြု, ပြီးရင် ဘယ် folder က စားနေလဲ `du` နဲ့ ရှာ (Module 2), အရေးပေါ် နေရာလွတ် ရအောင် log အဟောင်း/backup အဟောင်း ရှင်း, service ပြန်စ, ပြီးမှ အမြစ်အကြောင်းရင်း (error storm လား, rotation ပျက်တာလား) ပြင်။ ဒီအပတ် exam case က ဒါပဲ။

---

## Lesson 2 — Finding the Culprit: du and Large Files

`df` က "ပြည့်နေတယ်" လို့ ပြောတယ်, **`du`** က "ဘယ်သူ စားနေလဲ" လို့ ပြောတယ်။ `du -sh /var/log` ဆိုရင် အဲဒီ folder ရဲ့ စုစုပေါင်း size ပြတယ် (-s = summary, -h = human-readable)။ Folder တစ်ခုချင်းစီ စစ်ပြီး အကြီးဆုံးကို လိုက်ရှာတာ တရားခံ ရှာနည်းပဲ — အပေါ်ကနေ အောက်ကို တစ်ဆင့်ချင်း ဆင်းသွားပါ။

အမြန်ဆုံး နည်းက — `sudo du -h --max-depth=1 /var 2>/dev/null | sort -h | tail` လို ပုံစံ။ `--max-depth=1` က တစ်ဆင့်အောက်ပဲ ပြတယ်, `sort -h` က size အလိုက် စီတယ်, `2>/dev/null` က permission error ကြောင်းတွေကို ဖျောက်တယ်။ Root ကနေ စပြီး အကြီးဆုံး folder ထဲ ဝင်ဝင်သွားရင် မိနစ်ပိုင်းအတွင်း တရားခံ တွေ့တယ်။

အဖြစ်အများဆုံး တရားခံတွေ — **/var/log** (log ကြီးတာ, Week 7), **/var/lib/docker** (Docker image/container တွေ, နောက်ပိုင်း), **backup file တွေ** (မေ့ထားတဲ့ .tar/.zip အဟောင်းတွေ), **database data** (/var/lib/mysql, postgresql), **apt cache** (/var/cache/apt)။ တရားခံ တွေ့ရင် ချက်ချင်း မဖျက်ပါနဲ့ — ဘာလဲ အရင် နားလည်ပါ။ Database data ကို ဖျက်ရင် အကုန် ပျက်မယ်။

File အကြီးတွေ တိုက်ရိုက် ရှာနည်း — `sudo find /var -type f -size +100M 2>/dev/null` က 100MB ထက် ကြီးတဲ့ file တွေ စာရင်းပြတယ် (Week 3 find)။ `-size +1G` ဆိုရင် 1GB အထက်။ ဒါက folder တစ်ခုချင်း လိုက်စစ်တာထက် မြန်တတ်တယ်။

ရှင်းနည်း လုံခြုံတဲ့ အစဉ် — ၁) log အဟောင်း (.gz တွေ) နဲ့ journal vacuum (Week 7), ၂) apt cache ရှင်း (`sudo apt clean`), ၃) backup အဟောင်းတွေ (သေချာမှ ဖျက်), ၄) Docker မသုံးတဲ့ image တွေ (နောက်ပိုင်း သင်မယ်)။ **မသိတဲ့ file ကို မဖျက်ပါနဲ့** — နာမည်နဲ့ နေရာကို အရင် ရှာဖတ်ပါ။

### Key Points

- du -sh = folder size, df = filesystem ပြည့်တာ
- --max-depth=1 + sort -h နဲ့ အကြီးဆုံး ရှာ
- တရားခံ — log, docker, backup, database, apt cache
- find -size +100M နဲ့ file အကြီး ရှာ
- မသိတဲ့ file မဖျက်ရ, အမြစ်ပါ ပြင်

### Commands Step by Step

```bash
sudo du -sh /var/log
sudo du -h --max-depth=1 /var 2>/dev/null | sort -h
sudo find /var -type f -size +100M 2>/dev/null
sudo apt clean && df -h /
```

- `sudo du -sh /var/log` — /var/log folder စုစုပေါင်း size ပြတယ်။ Expected output: `1.2G /var/log` လို တစ်ကြောင်း။ Common failure: permission error တွေ ရောပါနိုင်တယ် — sudo နဲ့ ရိုက်ထားလို့ အဆင်ပြေတယ်။
  Parts: `sudo du` = admin အခွင့်နဲ့ size တိုင်းပါ · `-sh` = summary + human-readable · `/var/log` = တိုင်းမယ့် folder
- `sudo du -h --max-depth=1 /var 2>/dev/null | sort -h` — /var အောက်က folder တစ်ခုချင်းစီ size ကို အသေးကနေ အကြီး စီပြတယ်။ Expected output: နောက်ဆုံးကြောင်းက အကြီးဆုံး folder။ Common failure: အချိန်ကြာနိုင်တယ် (file များရင်) — စောင့်ပါ, Ctrl+C နဲ့ ရပ်လို့ရတယ်။
  Parts: `du -h --max-depth=1 /var` = /var အောက် တစ်ဆင့်ပဲ တိုင်းပါ · `2>/dev/null` = permission error ဖျောက်ပါ · `| sort -h` = size အလိုက် စီပါ
- `sudo find /var -type f -size +100M 2>/dev/null` — /var အောက်က 100MB ထက် ကြီးတဲ့ file တွေ စာရင်းပြတယ်။ Expected output: file path ကြောင်းတွေ (မရှိရင် ဘာမှ မထွက်)။ Common failure: အချိန်ကြာနိုင်တယ် — /var လို သတ်မှတ်ထားတဲ့နေရာပဲ ရှာပါ, / တစ်ခုလုံး မရှာပါနဲ့။
  Parts: `find /var -type f` = /var အောက် file တွေ ရှာပါ · `-size +100M` = 100MB ထက် ကြီးတာ · `2>/dev/null` = error ဖျောက်ပါ
- `sudo apt clean && df -h /` — apt cache ရှင်းပြီး disk အခြေအနေ ပြန်စစ်တယ်။ Expected output: apt က တိတ်နေပြီး df ကြောင်း ပြန်ပေါ်လာမယ် — Avail တိုးလာတာ ကြည့်ပါ။ Common failure: မရှိဘူး — apt clean က လုံခြုံတဲ့ ရှင်းနည်းပဲ။
  Parts: `sudo apt clean` = apt cache ရှင်းပါ · `&& df -h /` = disk ပြန်စစ်ပါ

### Real Life Case

Real life case — disk ပြည့်နေလို့ du နဲ့ လိုက်ရှာတော့ /var/log အောက်က log file တစ်ခုက 8GB ဖြစ်နေတယ်။ Error တစ်ခု ထပ်ခါထပ်ခါ ဖြစ်ပြီး စက္ကန့်တိုင်း log ရေးနေတာ။ Log ကို ရှင်းပြီး နေရာလွတ် ရအောင် လုပ်တယ်, ပြီးတော့ error ရဲ့ အမြစ်ကို ပြင်တယ် — မဟုတ်ရင် ရက်အနည်းငယ်အတွင်း ပြန်ပြည့်မယ်။ ရှင်းရုံတင် မဟုတ်ဘဲ အကြောင်းရင်းပါ ပြင်ရတယ်။

---

## Lesson 3 — Inodes: Full Disk That Is Not Full

ထူးဆန်းတဲ့ ပြဿနာတစ်ခု — `df -h` မှာ disk က 50% ပဲ ပြည့်နေတယ် ဒါပေမယ့် file အသစ် ဆောက်လို့မရဘူး, "No space left on device" error ပြနေတယ်။ အကြောင်းရင်းက **inode** ကုန်သွားတာ ဖြစ်နိုင်တယ်။ Week 2 မှာ သင်ခဲ့တဲ့ inode — file တစ်ခုချင်းစီအတွက် metadata မှတ်တမ်း တစ်ခု လိုတယ်။ Filesystem ဆောက်တဲ့အချိန်မှာ inode အရေအတွက် ပုံသေ သတ်မှတ်ထားတယ်။

File အသေးလေးတွေ သန်းချီ ရှိရင် disk space မပြည့်သေးပေမယ့် inode ကုန်သွားတယ်။ အဖြစ်များတဲ့ အကြောင်း — session file တွေ, cache file အသေးတွေ, mail queue, ဒါမှမဟုတ် bug ရှိတဲ့ program က file အသေးတွေ အဆုံးမရှိ ဆောက်နေတာ။ စစ်နည်း — **`df -i`** က inode အသုံးပြုမှု ရာခိုင်နှုန်း ပြတယ်။ IUse% က 100% ဆိုရင် ဒါပဲ ပြဿနာ။

ဘယ် folder မှာ file အများဆုံး ရှိလဲ ရှာနည်း — `sudo find /var -type f | wc -l` က file အရေအတွက် ရေတွက်တယ် (အချိန်ကြာနိုင်တယ်)။ Folder တစ်ခုချင်းစီ ရေတွက်ပြီး အများဆုံးကို လိုက်ရှာပါ။ ရှင်းနည်း — မလိုတဲ့ file အသေးတွေ ဖျက်, ပြီးရင် file ဆောက်နေတဲ့ program ရဲ့ bug ကို ပြင် (မဟုတ်ရင် ပြန်ပြည့်မယ်)။

နောက်ထပ် ထူးဆန်းတဲ့ အခြေအနေ — **deleted but open file**။ File ကို ဖျက်လိုက်ပေမယ့် process တစ်ခုက အဲဒီ file ကို ဖွင့်ထားတုန်းဆိုရင် disk space က ပြန်မလွတ်ဘူး — process ပိတ်မှ လွတ်တယ်။ Log file ကြီးကို ဖျက်ပြီး df မှာ space မတိုးလာရင် ဒါပဲ — service ကို restart/reload လုပ်ရင် လွတ်သွားတယ်။ `sudo lsof +L1` က ဒီလို file တွေ ပြတယ် (lsof မရှိရင် `sudo apt install lsof -y`)။

ဒီနှစ်ခုက "df မှာ space ရှိတယ် ဒါပေမယ့် ပြည့်နေသလို ဖြစ်နေတယ်" ဆိုတဲ့ ပြဿနာရဲ့ အဖြေတွေ။ စစ်တဲ့ အစဉ် — `df -h` (space), `df -i` (inode), `lsof +L1` (deleted but open)။

### Key Points

- Inode = file တစ်ခုချင်းစီ metadata မှတ်တမ်း
- File အသေး သန်းချီ → inode ကုန်, space ကျန်သေး
- df -i နဲ့ စစ်
- Deleted but open — process ပိတ်မှ space လွတ်
- စစ်တဲ့အစဉ် — df -h, df -i, lsof +L1

### Commands Step by Step

```bash
df -i
sudo find /var/log -type f | wc -l
sudo lsof +L1
```

- `df -i` — Inode အသုံးပြုမှု ပြတယ်။ Expected output: filesystem ကြောင်းတွေနဲ့ IUse% column — / ကြောင်းကို ကြည့်ပါ။ Common failure: မရှိဘူး။
  Parts: `df -i` = inode အသုံးပြုမှု ပြပါ
- `sudo find /var/log -type f | wc -l` — /var/log အောက်က file အရေအတွက် ရေတွက်တယ်။ Expected output: နံပါတ်တစ်ခု။ Common failure: folder ကြီးရင် အချိန်ကြာတယ် — သတ်မှတ်ထားတဲ့ folder ပဲ ရေတွက်ပါ။
  Parts: `find /var/log -type f` = file တွေ စာရင်းပြ · `| wc -l` = ကြောင်းအရေအတွက် ရေတွက်
- `sudo lsof +L1` — ဖျက်ပြီးသား ဒါပေမယ့် process က ဖွင့်ထားတုန်း file တွေ ပြတယ်။ Expected output: process နာမည်, PID, file size ပါတဲ့ ကြောင်းတွေ (မရှိရင် ဘာမှ မထွက်)။ Common failure: lsof မရှိရင် `sudo apt install lsof -y` နဲ့ lab မှာ တင်ပါ။
  Parts: `sudo lsof` = ဖွင့်ထားတဲ့ file တွေ ပြပါ · `+L1` = link count 0 ဖြစ်နေတာ (ဖျက်ပြီးသား)

### Real Life Case

Real life case — site က file upload လုပ်လို့မရဘူး, error က No space left။ df -h ကြည့်တော့ 60% ပဲ။ df -i ကြည့်တော့ inode 100% — cache folder ထဲမှာ file အသေး သန်းချီ စုနေတာ။ Cache ရှင်းပြီး cache setting ပြင်လိုက်တော့ ပြန်ကောင်းသွားတယ်။ df -i မသိရင် ဒီပြဿနာကို နာရီချီ ရှာနေရမယ်။

---

## Lesson 4 — Mounts, fstab and Swap

**Mount** ဆိုတာ disk/partition တစ်ခုကို directory tree ရဲ့ နေရာတစ်ခုမှာ တပ်ဆင်တာ (Week 2)။ ဥပမာ root partition က `/` မှာ mount လုပ်ထားတယ်, တခြား disk တစ်ခုကို `/mnt/data` မှာ mount လုပ်လို့ရတယ်။ `mount` command (option မပါ) က mount လုပ်ထားတာအကုန် ပြတယ်, `lsblk` က ပုံစံ ပြတယ်။ USB drive တပ်တာလည်း mount ပဲ။

**`/etc/fstab`** က boot တက်တဲ့အခါ ဘယ် partition ကို ဘယ်နေရာ mount လုပ်ရမလဲ ဆိုတဲ့ စာရင်း file။ စာကြောင်းတစ်ကြောင်းမှာ — device (UUID နဲ့ ရေးတာ ပုံမှန်), mount point, filesystem အမျိုးအစား (ext4), option တွေ, dump/pass နံပါတ်တွေ။ **သတိ အရေးကြီးတယ် — fstab ကို မှားပြင်ရင် server boot မတက်တော့ဘူး။** ဒီအပတ်မှာ ဖတ်တတ်ရင် လုံလောက်တယ်, ပြင်ဖို့ မကြိုးစားပါနဲ့ (lab မှာတောင် သတိထားပါ)။

**Swap** က disk ပေါ်က အရေးပေါ် memory (Week 5)။ RAM ပြည့်ရင် kernel က သိပ်မသုံးတဲ့ memory ကို swap ထဲ ရွှေ့ပြီး RAM လွတ်အောင် လုပ်တယ်။ Swap က disk မို့လို့ RAM ထက် အများကြီး နှေးတယ် — swap အများကြီး သုံးနေရရင် server အရမ်းနှေးမယ်, RAM တိုးဖို့ ဒါမှမဟုတ် memory စားတဲ့ process ရှင်းဖို့ လိုတယ်။ ဒါပေမယ့် swap လုံးဝ မရှိရင် RAM ပြည့်တဲ့အခါ OOM killer က process တန်း သတ်တယ် — swap အနည်းငယ် ရှိတာက အကာအကွယ် တစ်ခုပဲ။

Swap စစ်နည်း — `free -h` ရဲ့ Swap ကြောင်း (Week 5), `swapon --show` က swap device/file အသေးစိတ် ပြတယ်။ Lab VPS တွေမှာ swap မပါတတ်ဘူး — swap file ဆောက်နည်းကို သိထားသင့်တယ် ဒါပေမယ့် ဒီအပတ်မှာ ဆောက်ဖို့ မလိုဘူး, ဖတ်တတ်ရင် လုံလောက်တယ်။ Disk နေရာ နည်းတဲ့ lab မှာ swap file ကြီးကြီး ဆောက်ရင် disk ပြည့်သွားနိုင်တယ်။

Mount point နဲ့ disk ပြည့်တာ ဆက်စပ်မှု — `df -h` မှာ filesystem အများကြီး ပေါ်နေတာ partition အများကြီး mount လုပ်ထားလို့။ /var က သီးသန့် partition ဆိုရင် log ကြီးလာရင် /var ပဲ ပြည့်ပြီး root က မထိခိုက်ဘူး — ဒါက partition ခွဲထားတဲ့ ကောင်းကျိုး တစ်ခုပဲ။

### Key Points

- Mount = partition ကို directory နေရာမှာ တပ်တာ
- /etc/fstab = boot mount စာရင်း, မှားရင် boot မတက်
- Swap = disk ပေါ်က အရေးပေါ် RAM, နှေးတယ်
- swapon --show + free -h နဲ့ စစ်
- Partition ခွဲထားရင် တစ်ပိုင်း ပြည့်တာ ကျန်ပိုင်း မထိ

### Commands Step by Step

```bash
mount | grep -E "^/dev"
cat /etc/fstab
swapon --show
free -h
```

- `mount | grep -E "^/dev"` — တကယ့် disk partition mount တွေပဲ စစ်ထုတ်ပြတယ်။ Expected output: `/dev/vda1 on / type ext4 ...` လို ကြောင်းတွေ။ Common failure: grep ကြောင့် ဘာမှ မထွက်ရင် `mount | head -20` နဲ့ အကုန် ကြည့်ပါ။
  Parts: `mount` = mount လုပ်ထားတာအကုန် ပြပါ · `| grep -E "^/dev"` = disk partition ပဲ စစ်ထုတ်
- `cat /etc/fstab` — Boot မှာ mount လုပ်မယ့် စာရင်း ဖတ်တယ်။ Expected output: UUID, mount point, ext4 ပါတဲ့ စာကြောင်း အနည်းငယ် (comment # ကြောင်းတွေ ပါမယ်)။ **ဖတ်ရုံပဲ ဖတ်ပါ, မပြင်ပါနဲ့** — မှားရင် boot မတက်ဘူး။ Common failure: မရှိဘူး။
  Parts: `cat /etc/fstab` = mount စာရင်း file ဖတ်ပါ (မပြင်ရ)
- `swapon --show` — Swap device/file အသေးစိတ် ပြတယ်။ Expected output: swap ရှိရင် နာမည်, size, သုံးထားတာ ပြမယ်; မရှိရင် ဘာမှ မထွက်ဘူး။ Common failure: ဘာမှ မထွက်တာ error မဟုတ်ဘူး — swap မရှိတာ။
  Parts: `swapon --show` = swap အသေးစိတ် ပြပါ
- `free -h` — RAM နဲ့ swap အခြေအနေ ပြတယ် (Week 5 ပြန်လေ့ကျင့်)။ Expected output: Mem နဲ့ Swap ကြောင်း — swap used များနေရင် RAM မလောက်တာ။ Common failure: မရှိဘူး။
  Parts: `free -h` = memory + swap ပြပါ

### Real Life Case

Real life case — server က RAM 1GB ပဲ ရှိပြီး swap မရှိဘူး။ Traffic တက်လာတော့ RAM ပြည့်ပြီး OOM killer က xray ကို သတ်ပစ်တယ်, user တွေ ကျသွားတယ်။ Swap 1GB ထည့်လိုက်တော့ နောက်တစ်ခါ RAM ပြည့်ရင် နှေးသွားပေမယ့် service က မသေတော့ဘူး — အချိန်ရပြီး ပြဿနာ ပြင်နိုင်တယ်။ Swap က အဖြေ မဟုတ်ဘူး, အကာအကွယ်ပဲ။

---

## Lesson 5 — Guided Lab: Fill It, Find It, Clean It

ဒီ lab က lab server မှာပဲ လုပ်ပါ။ ရည်ရွယ်ချက် — disk စားတဲ့ folder အတု ဆောက်ပြီး du နဲ့ ရှာဖျက်ဖို့။ Lab disk က သေးတတ်လို့ file အရွယ်ကို 200MB လောက်ပဲ ထားမယ် — disk တကယ် ပြည့်အောင် မလုပ်ပါနဲ့။

Lab အဆင့်တွေ — ၁) SSH ဝင်ပြီး hostname စစ်, `df -h /` နဲ့ baseline မှတ်, ၂) `/tmp/bigtest` folder ဆောက်ပြီး အထဲမှာ 200MB file အတု ဆောက်, ၃) `df -h /` ထပ်ကြည့်ပြီး Used တိုးလာတာ သတိထား, ၄) `sudo du -h --max-depth=1 /tmp 2>/dev/null | sort -h` နဲ့ တရားခံ folder ရှာ, ၅) `find` နဲ့ file အကြီး ရှာ, ၆) folder ဖျက်ပြီး `df -h /` မှာ space ပြန်လွတ်တာ စစ်, ၇) `df -i` နဲ့ inode လည်း စစ်။

File အတု ဆောက်နည်း — `fallocate -l 200M /tmp/bigtest/bigfile` က 200MB file ကို မြန်မြန် ဆောက်ပေးတယ်။ fallocate မရရင် `dd if=/dev/zero of=/tmp/bigtest/bigfile bs=1M count=200` သုံးပါ (နည်းနည်း ကြာမယ်)။ **သတိ — lab မှာပဲ, အရွယ်ကို 200M ထက် မကြီးပါနဲ့**, lab disk က 10GB လောက်ပဲ ဖြစ်တတ်တယ်။

ဖျက်တဲ့အခါ သတိ — `rm -rf /tmp/bigtest` က folder တစ်ခုလုံး ဖျက်တာ။ rm -rf က အန္တရာယ် ရှိတယ် (Week 3) — path ကို သေချာ စစ်ပြီးမှ Enter နှိပ်ပါ။ `/tmp/bigtest` လို့ အပြည့်အစုံ ရေးပါ, variable သုံးပြီး မဖျက်ပါနဲ့။

Lab ပြီးရင် ရလဒ်ကို linux-notes repo ထဲ ရေးပြီး commit + push လုပ်ပါ — baseline df, file ဆောက်ပြီးနောက် df, du နဲ့ ရှာတွေ့ပုံ, ဖျက်ပြီးနောက် df, ဒီအပတ် cheat-sheet။

### Key Points

- Lab = 200MB အတု ဆောက် → du နဲ့ ရှာ → ဖျက် → df စစ်
- fallocate က file အတု မြန်မြန် ဆောက်
- rm -rf path သေချာ စစ်
- အရေးပေါ် အစဉ် — df, du, ရှင်း, ပြန်စ, အမြစ် ပြင်
- ရလဒ်ကို linux-notes ထဲ commit လုပ်

### Commands Step by Step

```bash
mkdir -p /tmp/bigtest && fallocate -l 200M /tmp/bigtest/bigfile && df -h /
sudo du -h --max-depth=1 /tmp 2>/dev/null | sort -h
find /tmp -type f -size +100M 2>/dev/null
rm -rf /tmp/bigtest && df -h / && df -i /
```

- `mkdir -p /tmp/bigtest && fallocate -l 200M /tmp/bigtest/bigfile && df -h /` — Folder ဆောက်, 200MB file အတု ဆောက်, disk စစ်တယ် (**lab မှာပဲ**)။ Expected output: df ကြောင်းမှာ Used တိုးလာမယ်။ Common failure: fallocate error ပြရင် dd နည်း သုံးပါ — `dd if=/dev/zero of=/tmp/bigtest/bigfile bs=1M count=200`။
  Parts: `mkdir -p /tmp/bigtest` = folder ဆောက်ပါ · `fallocate -l 200M .../bigfile` = 200MB file အတု ဆောက်ပါ · `&& df -h /` = disk စစ်ပါ
- `sudo du -h --max-depth=1 /tmp 2>/dev/null | sort -h` — /tmp အောက်က folder size တွေ စီပြတယ် — bigtest က အကြီးဆုံး ဖြစ်နေရမယ်။ Expected output: နောက်ဆုံးကြောင်းမှာ `200M /tmp/bigtest`။ Common failure: bigtest မပေါ်ရင် file ဆောက်တာ မအောင်မြင်တာ — အပေါ်က အဆင့် ပြန်စစ်ပါ။
  Parts: `du -h --max-depth=1 /tmp` = /tmp အောက် တစ်ဆင့် တိုင်းပါ · `| sort -h` = size အလိုက် စီပါ
- `find /tmp -type f -size +100M 2>/dev/null` — 100MB ထက် ကြီးတဲ့ file ရှာတယ် — bigfile ပေါ်လာရမယ်။ Expected output: `/tmp/bigtest/bigfile` ကြောင်း။ Common failure: ဘာမှ မထွက်ရင် file အရွယ် သေးနေတာ ဒါမှမဟုတ် နေရာ မှားနေတာ။
  Parts: `find /tmp -type f` = /tmp အောက် file ရှာပါ · `-size +100M` = 100MB အထက်
- `rm -rf /tmp/bigtest && df -h / && df -i /` — Folder အတု ဖျက်ပြီး disk + inode ပြန်စစ်တယ်။ Expected output: Used ပြန်ကျသွားမယ်။ **Path ကို သေချာ စစ်ပြီးမှ Enter နှိပ်ပါ** — rm -rf က ပြန်ယူလို့မရဘူး။ Common failure: permission error ဆိုရင် sudo ထည့်ပါ။
  Parts: `rm -rf /tmp/bigtest` = folder တစ်ခုလုံး ဖျက်ပါ (path စစ်ပြီး) · `&& df -h / && df -i /` = disk + inode ပြန်စစ်ပါ

### Real Life Case

Real life case — ဒီ lab က ည ၂ နာရီ disk ပြည့်ပြဿနာရဲ့ လေ့ကျင့်ခန်းပဲ။ လက်မြန်အောင် လေ့ကျင့်ထားရင် တကယ့် အရေးပေါ်မှာ df → du → ရှင်း → service ပြန်စ ဆိုတဲ့ အစဉ်ကို စိတ်အေးအေးနဲ့ လုပ်နိုင်မယ်။

---

## Terminal Practice

1. Filesystem ပြည့်နေတာ ပြတဲ့ command — Expected: `df -h` (Hint: df -h)
2. Folder size တိုင်းတဲ့ command — Expected: `sudo du -sh /var/log` (Hint: du -sh)
3. Folder အကြီးဆုံးတွေ စီပြတဲ့ command — Expected: `sudo du -h --max-depth=1 /var 2>/dev/null | sort -h` (Hint: --max-depth=1 + sort -h)
4. 100MB ထက် ကြီးတဲ့ file ရှာတဲ့ command — Expected: `sudo find /var -type f -size +100M 2>/dev/null` (Hint: find -size)
5. Inode အသုံးပြုမှု ပြတဲ့ command — Expected: `df -i` (Hint: df -i)
6. Disk/partition ပုံစံ ပြတဲ့ command — Expected: `lsblk` (Hint: lsblk)
7. Swap အသေးစိတ် ပြတဲ့ command — Expected: `swapon --show` (Hint: swapon --show)

## Checklist

- [ ] df -h ဖတ်တတ်ပြီ (Use% + Avail)
- [ ] du နဲ့ တရားခံ folder ရှာတတ်ပြီ
- [ ] find -size နဲ့ file အကြီး ရှာတတ်ပြီ
- [ ] Inode ပြဿနာ ရှင်းပြတတ်ပြီ (df -i)
- [ ] Deleted but open file အကြောင်း သိပြီ
- [ ] /etc/fstab ဖတ်တတ်ပြီ (မပြင်ရ သတိနဲ့)
- [ ] Swap က ဘာအတွက်လဲ ရှင်းပြတတ်ပြီ
- [ ] ရလဒ်ကို linux-notes repo ထဲ commit + push လုပ်ပြီးပြီ

---

## Exam Cases

### Case 1

> Case: ည ၂ နာရီ disk 100% ပြည့်ပြီး service တွေ ကျတယ်။ ပထမဆုံး ဘာလုပ်မလဲ။

df -h အတည်ပြု, du နဲ့ တရားခံ ရှာ, လုံခြုံတာ (log အဟောင်း/apt cache) ရှင်းပြီး နေရာလွတ် ယူ, service ပြန်စ, ပြီးမှ အမြစ် (error storm/rotation) ပြင်တဲ့ အစဉ် စဉ်းစားပါ။

### Case 2

> Case: df -h မှာ 60% ပဲ ပြည့်တယ် ဒါပေမယ့် No space left error ပြနေတယ်။ ဘာဖြစ်နိုင်လဲ။

df -i နဲ့ inode စစ်ပုံ, file အသေး သန်းချီ စုနေတာ ဖြစ်နိုင်ပုံ, deleted but open file လည်း စဉ်းစားပါ။

### Case 3

> Case: log file ကြီး ဖျက်လိုက်ပေမယ့် disk space မတိုးလာဘူး။ ဘာကြောင့်လဲ။

Process က file ဖွင့်ထားတုန်း ဖြစ်နိုင်ပုံ, lsof +L1 နဲ့ စစ်ပုံ, service reload/restart လုပ်မှ လွတ်ပုံ စဉ်းစားပါ။

---

## Cheat Sheet

```bash
df -h   # filesystem ပြည့်နေတာ
df -h /   # root filesystem ပဲ
df -i   # inode အသုံးပြုမှု
sudo du -sh /var/log   # folder size
sudo du -h --max-depth=1 /var 2>/dev/null | sort -h   # အကြီးဆုံး folder ရှာ
sudo find /var -type f -size +100M 2>/dev/null   # file အကြီး ရှာ
lsblk   # disk/partition ပုံစံ
cat /etc/fstab   # mount စာရင်း ဖတ် (မပြင်ရ)
swapon --show   # swap အသေးစိတ်
free -h   # RAM + swap
sudo apt clean   # apt cache ရှင်း
sudo lsof +L1   # deleted but open file ရှာ
```

