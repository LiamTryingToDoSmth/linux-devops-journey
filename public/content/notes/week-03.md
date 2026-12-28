# Week 03 Notes — Files and Text
11–17 Jan 2027 · Linux Foundation

## Goal
File တွေကို ကိုယ်တိုင် ဆောက်၊ ကူး၊ ရွှေ့၊ ဖျက်၊ ဖတ်၊ ပြင်၊ ရှာ တတ်အောင် သင်မယ်။ အပတ်ကုန်ရင် — ✅ touch/mkdir/cp/mv/rm ဘေးကင်းအောင် သုံးတတ်၊ ✅ cat/less/head/tail ရွေးတတ်၊ ✅ nano နဲ့ config ပြင်တတ်၊ vim ထဲ မပိတ်မိဘဲ ထွက်တတ်၊ ✅ grep/find နဲ့ ရှာတတ်၊ ✅ pipe နဲ့ > / >> သုံးတတ်၊ ✅ notes file ဆောက်ပြီး Git commit လုပ်တတ်။

အရေးကြီးဆုံး စည်းကမ်း — လေ့ကျင့်ခန်းအကုန် **lab server ပေါ်မှာ** လုပ်ပါ (production မှာ မလုပ်ရ)။ Git commit ကတော့ **ကိုယ့် computer ပေါ်မှာ** လုပ်ရမယ်။ နေရာနှစ်ခု မရောပါနဲ့။

---

## Lesson 1 — File Operations: Create, Copy, Move, Delete Safely

### Theory: Where You Are Working
အရင် lab server ထဲ ဝင်ပါ။ `203.0.113.10` က ဥပမာ IP — ကိုယ့် lab server IP နဲ့ အစားထိုးပါ။ ဝင်ပြီးရင် `hostname` နဲ့ `pwd` အရင်စစ်ပါ (Week 1 အလေ့အကျင့်)။ လေ့ကျင့်ခန်းတွေကို `~/practice/week03` ဆိုတဲ့ သီးသန့်နေရာထဲမှာပဲ လုပ်မယ် — မှားဖျက်မိရင်တောင် practice file ပဲ ထိမယ်။

```bash
ssh root@203.0.113.10   # ဥပမာ IP — ကိုယ့် lab server IP နဲ့ အစားထိုးပါ
hostname                # ဘယ် server လဲ
pwd                     # ဘယ်နေရာ ရောက်နေလဲ
```

### Theory: Create — touch and mkdir
`touch notes.txt` က **ဗလာ file** ဆောက်ပေးတယ်။ ရှိပြီးသား file ဆိုရင် အကြောင်းအရာ မထိဘဲ ပြင်ချိန် (timestamp) ကိုပဲ အသစ်လုပ်တယ်။ `mkdir` က **directory** ဆောက်တယ်။ `-p` ထည့်ရင် ကြားထဲက parent directory တွေပါ တစ်ခါတည်း ဆောက်ပေးပြီး ရှိပြီးသားဆိုရင်လည်း error မပြဘူး။

```bash
mkdir -p ~/practice/week03/backup   # week03 ရော backup ရော တစ်ခါတည်း
touch ~/practice/week03/notes.txt   # ဗလာ notes file ဆောက်
ls -la ~/practice/week03            # ဆောက်ပြီးတာ စစ်ကြည့်
```
အောင်မြင်ရင် command တွေက ဘာမှ မပြဘူး — တိတ်တိတ်လေး ပြီးသွားတာ ပုံမှန်ပဲ။ `No such file or directory` ဆိုရင် parent directory မရှိသေးလို့ — `mkdir -p` အရင် လုပ်ပါ။

### Theory: Copy and Move — cp and mv
**cp က ကူးတာ** (မူရင်းကျန်)၊ **mv က ရွှေ့တာ/နာမည်ပြောင်းတာ** (မူရင်းနေရာမှာ မကျန်တော့ဘူး)။ Directory ကူးချင်ရင် `cp -r` လိုတယ် (`-r` = recursive၊ အထဲကဟာ အကုန်ကူး)၊ mv မှာ `-r` မလိုဘူး။

သတိ — cp/mv က destination မှာ file ရှိပြီးသားဆိုရင် **မေးမနေဘဲ ထပ်ရေးပစ်တယ် (overwrite)**။ ဒါကြောင့် config မပြင်ခင် အမြဲ backup အရင်ကူးပါ။

```bash
cp ~/practice/week03/notes.txt ~/practice/week03/backup/notes.txt.bak
mv ~/practice/week03/notes.txt ~/practice/week03/my-notes.txt   # နာမည်ပြောင်း
cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak               # config မပြင်ခင် backup (ဥပမာ)
```

### Theory: Delete Safely — rm and No Trash Can
Linux မှာ **trash can / recycle bin မရှိဘူး**။ `rm` နဲ့ ဖျက်ရင် တန်းပျောက်တယ်၊ undo မရှိဘူး။ `rm -r` က directory တစ်ခုလုံး အထဲကဟာတွေပါ ဖျက်တယ်၊ `rm -rf` က `-f` = force၊ မေးခွန်းတစ်ခွန်းမှ မမေးဘဲ အကုန်ဖျက်တယ်။

> rm မရိုက်ခင် အမြဲ `pwd` နဲ့ `ls` အရင်ကြည့်ပါ။ ဖျက်မယ့် path ကို တစ်လုံးချင်း ပြန်ဖတ်ပါ။ မသေချာရင် `rm -i` သုံးပါ။

Wildcard `*` လည်း သတိထားပါ — `rm *.log` ဆိုရင် .log file အကုန် ပျောက်တယ်။ `*` က shell က အရင်ဖြန့်ပေးတာ (globbing) မို့ အရင် `ls *.log` နဲ့ ဘာတွေ ထိမလဲ ကြည့်ပြီးမှ ဖျက်ပါ။

Real life case — `rm -rf /var/log/nginx/*` ရိုက်မလို့ space မှားပြီး `rm -rf /var/log/nginx/ *` ဖြစ်သွားရင် `*` က ကိုယ်ရောက်နေတဲ့နေရာက file အကုန်ကို ဆိုလိုသွားတယ်။ Trash မရှိတော့ backup ကပဲ ပြန်ယူရတယ်။

```bash
rm -i ~/practice/week03/backup/notes.txt.bak   # မေးပြီးမှ ဖျက် (y = ဖျက်၊ n = မဖျက်)
ls *.log                                        # wildcard ဖျက်ခါနီး အရင်စမ်း (ဥပမာ)
```

---

## Lesson 2 — Reading Files Without Drowning: cat, less, head, tail

### Theory: Choose the Tool by File Size
Config/log ဖတ်တာက admin အလုပ်ရဲ့ တစ်ဝက်လောက်ရှိတယ်။ ဒါပေမယ့် log က GB ချီ ကြီးနိုင်တယ် — အကုန်ထုတ်ဖတ်ရင် စာတွေ စီးသွားပြီး ဘာမှ မမြင်ရဘူး။ **File သေးရင် cat၊ file ကြီးရင် less၊ အစပိုင်းဆို head၊ နောက်ဆုံးပိုင်း (အသစ်ဆုံး log) ဆို tail။** မသေချာရင် `ls -lh <file>` နဲ့ အရွယ်အစား အရင်ကြည့်ပါ။

| Tool | ဘယ်အချိန် သုံးလဲ | ဥပမာ |
|---|---|---|
| `cat` | File သေး၊ တစ်ခုလုံး ကြည့်ချင် | `cat ~/practice/week03/my-notes.txt` |
| `less` | File ကြီး၊ တစ်မျက်နှာချင်း ဖတ်/ရှာ | `less /var/log/nginx/error.log` |
| `head -n 20` | အစ ၂၀ ကြောင်း | `head -n 20 /etc/nginx/nginx.conf` |
| `tail -n 50` | နောက်ဆုံး ၅၀ ကြောင်း (အသစ်ဆုံး log) | `tail -n 50 /var/log/nginx/error.log` |
| `tail -f` | Log ကို live စောင့်ကြည့် | `tail -f /var/log/nginx/error.log` |

### Theory: less Keys
`less` က **pager** — တစ်မျက်နှာချင်း ပြတယ်၊ file ကြီးလည်း မြန်တယ်။ Key တွေ မှတ်ထားပါ —

- **Space** = နောက်တစ်မျက်နှာ
- **b** = အရင်မျက်နှာ
- **/error** = error ဆိုတဲ့ စာသား ရှာ (n = နောက်တစ်ခု)
- **q** = ထွက် ← ဒါကို အရင် မှတ်ထားပါ၊ မသိရင် ပိတ်မိသလို ဖြစ်တတ်တယ်

### Theory: tail and Live Logs
Log ရဲ့ အသစ်ဆုံး အဖြစ်အပျက်က file **အဆုံးမှာ** ရှိလို့ ပြဿနာဖြစ်ရင် `tail -n 50` က အရင်ဆုံး ရိုက်ရမယ့် command ပဲ။ `tail -f` က စာကြောင်းအသစ် ဝင်လာတိုင်း တန်းပြပေးတယ် — service restart လုပ်ရင်း log live ကြည့်ဖို့ သုံးတယ်။ ရပ်ချင်ရင် **Ctrl+C**။

Real life case — 2 GB log ကို `cat` လုပ်လိုက်တော့ terminal မိနစ်ပေါင်းများစွာ စာထုတ်နေပြီး server နှေးသွားတယ်။ `tail -n 100` ဆိုရင် နောက်ဆုံး ၁၀၀ ကြောင်းနဲ့ ပြဿနာ တန်းတွေ့တယ်။ **File ကြီးရင် အကုန်မဖတ်ရ — လိုတဲ့ အပိုင်းပဲ ဖတ်ရတယ်။**

```bash
cat ~/practice/week03/my-notes.txt        # file သေး တစ်ခုလုံး
less /var/log/nginx/error.log             # တစ်မျက်နှာချင်း (q = ထွက်)
head -n 20 /etc/nginx/nginx.conf          # အစ ၂၀ ကြောင်း
tail -n 50 /var/log/nginx/error.log       # နောက်ဆုံး ၅၀ ကြောင်း
tail -f /var/log/nginx/error.log          # live စောင့်ကြည့် (Ctrl+C = ရပ်)
```
nginx မရှိသေးရင် log/config path တွေအစား ကိုယ့် notes file နဲ့၊ `ls -lh /var/log` မှာ တွေ့တဲ့ log တစ်ခုခုနဲ့ စမ်းပါ။

---

## Lesson 3 — Text Editors: nano and vim Survival

### Theory: Terminal Editors
Server ပေါ်မှာ mouse နဲ့ click လုပ်လို့ရတဲ့ editor မရှိဘူး — SSH terminal ထဲမှာပဲ စာရိုက်ပြင်ရတယ်။ **nano** က beginner-friendly (screen အောက်မှာ shortcut ပြထားတယ်)၊ **vim** က အစွမ်းထက်ပေမယ့် **mode** တွေ ရှိတယ်။ Server တိုင်းလိုလိုမှာ vim/vi ပါတတ်လို့ အနည်းဆုံး ထွက်တတ်အောင် သိထားရမယ်။

### Step: Check and Install Editors
အရင် ရှိမရှိ စစ်ပါ။ Path ပေါ်လာရင် ရှိတယ်၊ ဘာမှ မပေါ်ရင် မရှိဘူး။ မရှိရင် lab server မှာ install လုပ်ပါ (production မှာ ကိုယ့်သဘောနဲ့ မတင်ရ)။

```bash
command -v nano     # /usr/bin/nano လို ပေါ်ရင် ရှိတယ်
command -v vim      # vim ရှိမရှိ စစ်
apt install -y nano vim          # မရှိရင် တင် (root မဟုတ်ရင် sudo apt install -y nano vim)
```

### Theory: nano Basics
`nano <file>` နဲ့ ဖွင့်၊ ပုံမှန် စာရိုက်သလို ရိုက်။ Screen အောက်က `^O` ဆိုတာ **Ctrl+O** ကို ဆိုလိုတယ် (^ = Ctrl)။

- **Ctrl+O** = save (file နာမည် မေးရင် Enter)
- **Ctrl+X** = ထွက် (save မလုပ်ရသေးရင် မေးတယ် — Y = save၊ N = မ� save ဘဲ ထွက်)

File မရှိသေးရင် nano က အသစ်ဆောက်ပေးတယ်။ `nano: command not found` ဆိုရင် အပေါ်က install နည်းနဲ့ အရင်တင်ပါ။

### Theory: vim Modes and Survival Keys
vim မှာ **Normal mode** (ဖွင့်လိုက်တာနဲ့ ရောက်တဲ့ mode၊ key တွေက command တွေ၊ စာရိုက်လို့မရ) နဲ့ **Insert mode** (ပုံမှန် စာရိုက်လို့ရ) ဆိုပြီး mode နှစ်ခု ရှိတယ်။ ဒီ လေးခု သိရင် ဘယ်တော့မှ ပိတ်မိမနေဘူး —

| Key | အဓိပ္ပာယ် |
|---|---|
| **i** | Normal → Insert mode (စာစရိုက်) |
| **Esc** | Insert → Normal mode ပြန်ထွက် |
| **:wq** + Enter | Save ပြီး ထွက် (Normal mode မှာ) |
| **:q!** + Enter | Save မလုပ်ဘဲ အတင်းထွက် (Normal mode မှာ) |

စာရိုက်လို့မရရင် i မနှိပ်ရသေးလို့။ ထွက်မရရင် **Esc အရင်နှိပ်**ပြီး Normal mode သေချာအောင် လုပ်ပြီးမှ `:wq` / `:q!` ရိုက်ပါ။

Real life case — production မှာ vim ဖွင့်ပြီး စာရိုက်မရ၊ ထွက်မရလို့ terminal ပိတ်ပစ်လိုက်တော့ swap file ကျန်ပြီး config တစ်ဝက်တစ်ပျက် ဖြစ်သွားတယ်။ i / Esc / :wq / :q! လေးခုက ဒါကို ကာကွယ်ပေးတယ်။

```bash
nano ~/practice/week03/my-notes.txt   # nano နဲ့ ပြင် (Ctrl+O save၊ Ctrl+X ထွက်)
vim ~/practice/week03/my-notes.txt    # vim နဲ့ ပြင် (i ရိုက်၊ Esc၊ :wq ထွက်)
```

---

## Lesson 4 — Searching: grep and find

### Theory: Content vs Location
ရှာတာ နှစ်မျိုး — **grep က file အထဲက စာသားကို ရှာတာ**၊ **find က file နာမည်/နေရာကို ရှာတာ**။ Config file ဘယ်မှာလဲ မသိရင် find၊ config ထဲက setting ရှာချင်ရင် grep။ **နေရာကို find၊ အကြောင်းအရာကို grep** — ဒီအစဉ်ပဲ။

### Theory: grep Options
- **-i** = အကြီးအသေး မခွဲ (Error/ERROR/error အကုန် ဖမ်း)
- **-n** = စာကြောင်း နံပါတ် ပြပါ
- **-r** = directory အောက်က file အကုန်ထဲ ရှာ (recursive)

`grep -rn` output က `file-path:line-number:စာကြောင်း` ပုံစံနဲ့ လာတယ်။ ဘာမှ မတွေ့ရင် grep က **ဘာမှ မပြဘဲ တိတ်တိတ်လေး ပြီးသွားတယ်** — error မဟုတ်ဘူး၊ မတွေ့ဘူး ဆိုတဲ့ အဓိပ္ပာယ်။ စာလုံးပေါင်း စစ်၊ `-i` ထည့်စမ်းကြည့်ပါ။ ရှာမယ့်စာသားကို အမြဲ quote ထည့်ပါ။ grep က ပုံစံ (pattern) ရှာတာမို့ `.` လို သင်္ကေတက အထူးအဓိပ္ပာယ် ရှိတယ် (regular expression — နောက်အပတ်တွေမှာ လာမယ်)။

### Theory: find in a Narrow Place
find ကို နေရာ ကျဉ်းကျဉ်းကနေ စရှာပါ — `find / -name "*.conf"` လို့ root တစ်ခုလုံး ရှာရင် ကြာပြီး permission error တွေ အများကြီး ပေါ်လာမယ်။ Config ဆိုရင် `/etc`၊ log ဆိုရင် `/var/log` ကနေ စပါ။ `2>/dev/null` က permission error တွေ ဖျောက်ထားတာ (အဓိပ္ပာယ် အပြည့်အစုံ Lesson 5 မှာ)။

Real life case — domain ဟောင်း config ထဲ ကျန်နေတာကို file တစ်ခုချင်း လိုက်ဖွင့်ရင် နာရီဝက် ကုန်တယ်။ `grep -rn "example.com" /etc/nginx/` တစ်ကြောင်းတည်းနဲ့ ဘယ် file ဘယ်အကြောင်းလဲ တန်းတွေ့တယ်။

```bash
grep -i error /var/log/nginx/error.log        # error စာကြောင်းတွေပဲ ထုတ်
grep -rn "example.com" /etc/nginx/            # config အကုန်ထဲ ရှာ၊ နေရာနဲ့တကွ
find /etc /usr/local -name "*xray*" 2>/dev/null   # xray config နေရာ ရှာ
```

---

## Lesson 5 — Pipes, Redirection and the Guided Lab

### Theory: stdin, stdout, stderr
Program တိုင်းမှာ လမ်းကြောင်း သုံးခု ရှိတယ် — **stdin** (အထဲ ဝင်လာတဲ့ data)၊ **stdout** (ပုံမှန် output)၊ **stderr** (error message တွေ)။ ဒီသုံးခု ခွဲထားလို့ output ကို file ထဲ သိမ်းတာ၊ error ကို သပ်သပ် ဖျောက်တာ လုပ်လို့ရတယ်။ `2>/dev/null` ဆိုတာ stderr (နံပါတ် ၂) ကို `/dev/null` ဆိုတဲ့ အမှိုက်ပုံးထဲ ပို့တာပဲ — Week 2 က find မှာ သုံးခဲ့တာ ဒါပဲ။

### Theory: Pipe
**Pipe `|`** က command တစ်ခုရဲ့ stdout ကို နောက် command ရဲ့ stdin အဖြစ် တန်းပို့ပေးတယ်။ ကြားထဲ file ဆောက်စရာ မလိုဘူး။ Command သေးသေးလေးတွေကို ဆက်ပြီး အလုပ်ကြီး လုပ်တဲ့ Linux အတွေးအခေါ်က ဒါပဲ။

```bash
grep -i error /var/log/nginx/error.log | tail -n 20   # error ရှာ → နောက်ဆုံး ၂၀ ကြောင်းပဲ ပြ
```

### Theory: Redirection — Truncate vs Append
- **`>`** = file ကို **အသစ်ရေး (truncate)** — အဟောင်း အကုန်ပျောက်
- **`>>`** = အဆုံးမှာ **ဆက်ထည့် (append)** — မူရင်း မပျောက်

> မသေချာရင် `>>` သုံးပါ။ `>` သုံးခါနီး file အဟောင်း လိုသေးလား အရင်စဉ်းစားပါ။

`echo "hello" > my-notes.txt` ဆိုရင် notes အဟောင်း အကုန်ပျောက်ပြီး hello တစ်ကြောင်းပဲ ကျန်မယ်။ ဒါက အဖြစ်များဆုံး မတော်တဆ ပျက်စီးမှုတစ်ခုပဲ။

```bash
echo "week 03 done" >> ~/practice/week03/my-notes.txt   # ဆက်ထည့် (မူရင်း မပျောက်)
ls -lh /var/log > ~/practice/week03/log-list.txt        # report ကို file ထဲ သိမ်း (အသစ်ရေး)
```

### Step 1 — Create and Edit Your Notes File
Lab server ပေါ်မှာ လုပ်ပါ။
```bash
ssh root@203.0.113.10                    # ဥပမာ IP — ကိုယ့် lab IP နဲ့ အစားထိုး
hostname; pwd                            # ဘယ် server၊ ဘယ်နေရာလဲ စစ်
mkdir -p ~/practice/week03/backup
touch ~/practice/week03/notes.txt
mv ~/practice/week03/notes.txt ~/practice/week03/my-notes.txt
nano ~/practice/week03/my-notes.txt      # စာကြောင်း အနည်းဆုံး ၅ ကြောင်း ရေး၊ error ဆိုတဲ့ စာလုံး တစ်ကြောင်း ထည့်ထား
```
nano မှာ Ctrl+O (save) → Enter → Ctrl+X (ထွက်)။ ပြီးရင် `cat ~/practice/week03/my-notes.txt` နဲ့ စစ်ပါ။

### Step 2 — Copy, Read and Search
```bash
cp ~/practice/week03/my-notes.txt ~/practice/week03/backup/my-notes.txt.bak
head -n 3 ~/practice/week03/my-notes.txt
tail -n 3 ~/practice/week03/my-notes.txt
grep -i error ~/practice/week03/my-notes.txt
grep -rn "error" ~/practice/week03/
```
grep က ကိုယ်ရေးထားတဲ့ error စာကြောင်းကို ပြန်တွေ့ရမယ်။ မတွေ့ရင် စာလုံးပေါင်း စစ်ပါ။

### Step 3 — Pipe and Redirection
```bash
echo "week 03 done" >> ~/practice/week03/my-notes.txt
cat ~/practice/week03/my-notes.txt
ls -lh /var/log > ~/practice/week03/log-list.txt
cat ~/practice/week03/log-list.txt
```
`>>` သုံးထားလို့ notes အဟောင်း မပျောက်ဘဲ နောက်ဆုံးမှာ စာကြောင်းအသစ် တိုးလာတာ မြင်ရမယ်။

### Step 4 — vim Survival Drill
```bash
vim ~/practice/week03/my-notes.txt
```
i နှိပ် → စာကြောင်းတစ်ကြောင်း ထပ်ရေး → Esc → `:wq` + Enter။ ပြန်ဖွင့်ပြီး တစ်ခါ `:q!` နဲ့ save မလုပ်ဘဲ ထွက်ကြည့်ပါ။ ပိတ်မိမနေဘဲ ထွက်တတ်ရင် အောင်ပြီ။

### Step 5 — Commit Your Notes
အခု **ကိုယ့် computer ပေါ်မှာ** (server ပေါ်မှာ မဟုတ်) Week 1 က **linux-notes** repo ထဲမှာ ဒီအပတ် မှတ်တမ်း ရေးပါ — file operation command တွေ၊ rm safety စည်းကမ်း၊ nano/vim key တွေ၊ grep/find ကွာခြားချက်၊ pipe နဲ့ > / >> ။ ပြီးရင် commit + push လုပ်ပါ။
```bash
git add .
git commit -m "week 03 files and text notes"
git push
```

---

## Exam Cases
> Case 1: nginx error log က 5 GB ဖြစ်နေတယ်။ အထဲမှာ error စာကြောင်းတွေပဲ လိုချင်တယ်၊ file တစ်ခုလုံး ဖွင့်ဖတ်/download လုပ်လို့ မဖြစ်ဘူး။ Error စာကြောင်းတွေပဲ ဘယ်လို ထုတ်ယူမလဲ၊ နောက်ဆုံး အကြောင်း အရေအတွက်ကိုပါ ကန့်သတ်ချင်ရင် ဘယ်လို ဆက်လုပ်မလဲ၊ ရလဒ်ကို file ထဲ သိမ်းချင်ရင်ရော?

File အထဲက စာသား ရှာတဲ့ command ကနေ စဉ်းစားပါ။ အကြီးအသေး မခွဲဖို့ ဘယ် option လိုမလဲ? Output ကို နောက် command ဆီ ဆက်ပို့တဲ့ သင်္ကေတနဲ့ နောက်ဆုံးပိုင်းပဲ ယူတဲ့ command ကို ပေါင်းပါ။ File ထဲ သိမ်းရင် > နဲ့ >> ဘယ်ဟာ သင့်တော်လဲ စဉ်းစားပါ။

> Case 2: Config ပြင်ခါနီး backup ကူးထားတယ်။ ပြင်ပြီးတော့ service က မတက်တော့ဘူး။ Backup ကနေ ဘယ်လို ပြန်ထားမလဲ၊ ပြန်ထားခါနီး ဘာတွေ အရင်စစ်မလဲ၊ ပြင်ထားတဲ့ version ကို လုံးဝ မပျောက်အောင် ဘယ်လို လုပ်မလဲ?

cp နဲ့ mv ကွာခြားချက်ကို စဉ်းစားပါ — backup ကို ကူးပြန်ထားတာနဲ့ ရွှေ့ပြန်ထားတာ ဘာကွာလဲ? Overwrite မလုပ်ခင် ls နဲ့ ဘာစစ်မလဲ? လက်ရှိ ပျက်နေတဲ့ version ကိုပါ သိမ်းထားချင်ရင် အရင် ဘာလုပ်ရမလဲ?

> Case 3: Admin တစ်ယောက် notes file ထဲ စာကြောင်းတစ်ကြောင်း ထည့်ဖို့ echo သုံးလိုက်တာ file တစ်ခုလုံး ပျောက်ပြီး စာကြောင်းတစ်ကြောင်းပဲ ကျန်တော့တယ်။ ဘာမှားသွားတာလဲ၊ နောက်တစ်ခါ မဖြစ်အောင် ဘယ်လို လုပ်မလဲ၊ ပျောက်သွားတဲ့ အကြောင်းအရာကို ပြန်ရနိုင်တဲ့ နည်းလမ်းတွေ ဘာရှိလဲ?

> နဲ့ >> ကွာခြားချက်ကနေ စပါ။ ထည့်ခါနီး backup ကူးထားတဲ့ အလေ့အကျင့်နဲ့ ဆက်စပ်စဉ်းစားပါ။ Git ထဲ commit လုပ်ထားရင် ဘာဖြစ်မလဲ?

---

## Cheat Sheet
```bash
touch notes.txt                     # ဗလာ file ဆောက်
mkdir -p ~/practice/week03          # directory ဆောက် (parent တွေပါ)
cp notes.txt notes.txt.bak          # copy ကူး (directory ဆိုရင် cp -r)
mv notes.txt my-notes.txt           # နာမည်ပြောင်း / နေရာရွှေ့
rm -i file                          # မေးပြီးမှ ဖျက် (trash မရှိ!)
cat my-notes.txt                    # file သေး တစ်ခုလုံး ဖတ်
less /var/log/nginx/error.log       # တစ်မျက်နှာချင်း ဖတ် (q = ထွက်)
head -n 20 file                     # အစ ၂၀ ကြောင်း
tail -n 50 file                     # နောက်ဆုံး ၅၀ ကြောင်း
tail -f file                        # live စောင့်ကြည့် (Ctrl+C = ရပ်)
command -v nano                     # editor ရှိမရှိ စစ်
nano file                           # ပြင် (Ctrl+O save၊ Ctrl+X ထွက်)
vim file                            # ပြင် (i ရိုက်၊ Esc၊ :wq / :q!)
grep -i error file                  # စာသား ရှာ (အကြီးအသေး မခွဲ)
grep -rn "example.com" /etc/nginx/  # directory အကုန်ထဲ ရှာ၊ နေရာနဲ့တကွ
find /etc -name "*.conf"            # file နာမည်/နေရာ ရှာ
grep -i error log | tail -n 20      # pipe — ရှာပြီး နောက်ဆုံး ၂၀ ပဲ ပြ
echo "text" >> notes.txt            # append — ဆက်ထည့် (မူရင်း မပျောက်)
ls -lh /var/log > log-list.txt      # truncate — အသစ်ရေး (အဟောင်း ပျောက်)
```
- rm မှာ **trash မရှိဘူး** — pwd/ls အရင်စစ်၊ path ပြန်ဖတ်၊ `rm -i` သုံး
- File ကြီးရင် cat မလုပ်ရ — less/head/tail နဲ့ လိုတဲ့ အပိုင်းပဲ ဖတ်
- vim survival — **i, Esc, :wq, :q!**
- **နေရာကို find၊ အကြောင်းအရာကို grep**
- `>` = အသစ်ရေး (အဟောင်းပျောက်)၊ `>>` = ဆက်ထည့် — မသေချာရင် `>>`
