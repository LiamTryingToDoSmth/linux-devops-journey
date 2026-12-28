# Week 04 Notes — Users, Permissions, Git Branch
18–24 Jan 2027 · Linux Foundation

## Goal
ဘယ်သူက ဘယ် file ကို ဖတ်လို့ရ၊ ပြင်လို့ရ၊ run လို့ရလဲ ဆိုတာကို ထိန်းချုပ်တတ်အောင် သင်မယ်။ အပတ်ကုန်ရင် — ✅ `-rw-r--r--` permission စာကြောင်း ဖတ်တတ်၊ ✅ 600 / 644 / 755 မှန်မှန်ရွေးတတ်၊ ✅ user အသစ်ဆောက်ပြီး sudo ပေးတတ်၊ ✅ Git branch ဆောက်/merge လုပ်တတ်၊ ✅ secret config ကို `chmod 600` ပိတ်ပြီး `ls -l` နဲ့ အတည်ပြုတတ်။ ဒါတွေက nginx / xray server တွေပေါ်မှာ တိုက်ရိုက်အသုံးဝင်တယ် — config ထဲက secret key တွေ လူတိုင်းဖတ်လို့ရနေရင် အန္တရာယ်ကြီးတယ်။

### Before You Start — Prerequisites
- **ကိုယ့်ကွန်ပျူတာ** — Git install လုပ်ပြီး GitHub SSH ချိတ်ထားပြီးသား၊ `linux-notes` repo ရှိပြီးသား (Week 1)။ Git branch အပိုင်းက ဒီမှာလုပ်ရမယ်။
- **Lab server** — generic $1/month lab VPS၊ SSH နဲ့ ဝင်လို့ရပြီးသား (Week 1)။ User/permission လေ့ကျင့်ခန်းက ဒီမှာလုပ်ရမယ်။ ဥပမာ IP အနေနဲ့ `203.0.113.10` လို့ ရေးထားမယ် — ကိုယ့် lab IP နဲ့ အစားထိုးပါ။
- **Production server မှာ မလုပ်ရ** — user ဆောက်တာ၊ permission ပြောင်းတာက production မှာ မှားရင် service ကျနိုင်တယ် (Week 1 rule one)။
- Secret နမူနာတွေက အတုအယောင်ပဲ (`example-secret-key`) — တကယ့် key ကို lab မှာတောင် မထည့်ရ။

---

## Lesson 1 — Reading Permissions: Owner, Group, Others

### Theory: Three Groups of People, Three Permissions
Week 2 မှာ inode ထဲ metadata ရှိတယ်လို့ သင်ခဲ့တယ် — permission က အဲဒီ metadata ထဲမှာ ပါတယ်။ File တိုင်းမှာ လူသုံးစု အတွက် ခွင့်ပြုချက်သုံးမျိုးစီ ရှိတယ်။

| လူစု | ဘယ်သူလဲ |
|---|---|
| **Owner** | File ပိုင်ရှင် user တစ်ယောက် |
| **Group** | File ရဲ့ group ထဲက user တွေ |
| **Others** | ကျန်တဲ့လူတိုင်း |

| ခွင့်ပြုချက် | အဓိပ္ပာယ် |
|---|---|
| **r** | read — ဖတ်လို့ရ |
| **w** | write — ပြင်လို့ရ |
| **x** | execute — run လို့ရ |

`ls -l` ရိုက်ရင် ဒီလို ထွက်တယ် —
```
-rw-r--r-- 1 william william 1234 Jan 18 10:00 config.txt
```
- အရှေ့ဆုံး `-` = file အမျိုးအစား (`-` ပုံမှန် file၊ `d` directory၊ `l` symlink)
- နောက် ၉ လုံး = သုံးလုံးတစ်စုနဲ့ **owner / group / others** အစဉ်လိုက်
- `-rw-r--r--` = owner rw- (ဖတ်+ပြင်)၊ group r-- (ဖတ်ရုံ)၊ others r-- (ဖတ်ရုံ)
- `-` နေရာက ခွင့်မပြုဘူးလို့ ဆိုလိုတယ်

### Theory: rwx as Binary Numbers
ခွင့်ပြုချက်တစ်ခုချင်းက binary bit တစ်ခုပဲ — ရှိရင် 1၊ မရှိရင် 0။ တန်ဖိုးက **r = 4၊ w = 2၊ x = 1** (binary နေရာတန်ဖိုး 2², 2¹, 2⁰ မို့လို့ — ပေါင်းလဒ်တစ်ခုချင်းက ပေါင်းပုံတစ်ခုတည်းကိုပဲ ညွှန်းတယ်၊ ရောလို့မရဘူး)။

| စာလုံး | တွက်ပုံ | ဂဏန်း |
|---|---|---|
| rwx | 4+2+1 | **7** |
| rw- | 4+2 | **6** |
| r-x | 4+1 | **5** |
| r-- | 4 | **4** |
| -wx | 2+1 | **3** |
| -w- | 2 | **2** |
| --x | 1 | **1** |
| --- | 0 | **0** |

Permission ကို ဂဏန်းသုံးလုံးနဲ့ ရေးတယ် — owner၊ group၊ others အစဉ်လိုက်။

| ဂဏန်း | စာလုံး | အဓိပ္ပာယ် | ဘယ်မှာသုံးလဲ |
|---|---|---|---|
| **600** | `-rw-------` | **Only me** — owner ပဲ ဖတ်+ပြင် | Secret key၊ password ပါတဲ့ config |
| **640** | `-rw-r-----` | Owner ပြင်၊ group ဖတ်၊ others ဘာမှမရ | အဖွဲ့နဲ့ မျှသုံးတဲ့ config |
| **644** | `-rw-r--r--` | **Everyone reads** — owner ပြင်၊ လူတိုင်းဖတ် | ပုံမှန် config၊ website file |
| **755** | `-rwxr-xr-x` | **Program runs** — owner အကုန်၊ လူတိုင်း ဖတ်+run | Script၊ program၊ directory |
| **700** | `-rwx------` | Owner အကုန်၊ ကျန်တာ ဘာမှမရ | ကိုယ်ပိုင် directory (`~/.ssh`) |
| **777** | `-rwxrwxrwx` | လူတိုင်း အကုန်ရ | **ရှောင်ပါ** — လုံခြုံရေး မရှိဘူး |

### Theory: Directory Permissions and Traverse (x)
Directory မှာ rwx အဓိပ္ပာယ် ကွာတယ် —
- **r** = အထဲမှာ ဘာရှိလဲ စာရင်းကြည့်လို့ရ (`ls`)
- **w** = အထဲမှာ file ဆောက် / ဖျက် / နာမည်ပြောင်းလို့ရ
- **x** = directory ကို **ဖြတ်သွားလို့ရ (traverse)** — အထဲက file ကို နာမည်အတိအကျနဲ့ ဖွင့်လို့ရ

> Directory မှာ x မရှိရင် အထဲက file permission ဘယ်လောက်ပေးပေး ရောက်လို့မရဘူး။

ဥပမာ — `/home/william` က 700 ဆိုရင် တခြား user က `ls /home/william` လည်း မရ၊ `/home/william/config.txt` တိုက်ရိုက်ဖွင့်လည်း မရဘူး (တံခါးဖြတ်ခွင့် x မရှိလို့)။ Directory က 711 (x ပဲ၊ r မပါ) ဆိုရင် စာရင်းကြည့်လို့မရပေမယ့် နာမည်အတိအကျသိတဲ့ file ကိုတော့ ဖွင့်လို့ရတယ်။ nginx က website file ဖတ်ဖို့ directory တွေမှာ x လိုတာ ဒါကြောင့်ပဲ။

### Theory: Who Checks, and the Root Exception
Program တစ်ခုက file ဖွင့်တိုင်း **kernel** က စစ်တယ် — run နေတဲ့ user က owner လား၊ group ထဲပါလား၊ others လား ကြည့်ပြီး ခွင့်ပြု/ငြင်း ဆုံးဖြတ်တယ်။ **Root (UID 0) က ဒီစစ်ဆေးမှုကို ကျော်လို့ရတယ်** — permission ဘယ်လိုဖြစ်ဖြစ် အကုန်ဖတ်လို့ရတယ်။ ဒါကြောင့် 600 က root ကို မကာကွယ်ဘူး၊ ပုံမှန် user တွေကိုပဲ ကာကွယ်တာ။

Week 1 callback — SSH private key (`~/.ssh/id_ed25519`) က 600 မဟုတ်ရင် SSH က သုံးဖို့ ငြင်းတယ် (`UNPROTECTED PRIVATE KEY FILE`)။ အဲဒီနေ့က ဘာကြောင့်လဲ မသိဘဲ လုပ်ခဲ့တာ၊ အခုသိပြီ — private key ကို တခြားလူ ဖတ်လို့ရနေရင် အဲဒီ key က လုံခြုံတော့တာ မဟုတ်ဘူး။ xray config ထဲက secret key / UUID တွေလည်း အတူတူပဲ။

Real life case — xray config က 644 ဖြစ်နေပြီး secret key တွေ အပြည့်ပါတယ်။ Server ထဲ ပုံမှန် user နဲ့ ဝင်ခွင့်ရတဲ့သူက `cat` နဲ့ config ဖတ်ပြီး key တွေ အကုန်ယူသွားတယ် — others ကို r ပေးထားတော့ ဖတ်လို့ရနေတာကိုး။ ပြင်နည်းက တစ်ကြောင်းတည်း — `chmod 600`။

```bash
ls -l ~/linux-notes              # ကိုယ့်ကွန်ပျူတာ — permission စာကြောင်းတွေ ဖတ်လေ့ကျင့်
ls -ld ~ /etc /var/log           # -d = directory ကိုယ်တိုင်ရဲ့ permission (အထဲကို မဟုတ်)
stat -c '%a %U:%G %n' ~/.ssh/id_ed25519   # permission ကို ဂဏန်းနဲ့ — 600 ဖြစ်ရမယ်
```

---

## Lesson 2 — chmod and chown: 600, 644, 755

### Theory: chmod — Two Ways
**chmod** = change mode၊ permission ပြောင်းတဲ့ command။ နည်းနှစ်နည်း —
- **နံပါတ်နည်း** — `chmod 600 config.txt` (အတိအကျ သတ်မှတ်၊ ရှိပြီးသားကို အစားထိုး)
- **သင်္ကေတနည်း** — `chmod +x script.sh` (execute ထည့်)၊ `chmod go-rwx secret.txt` (group+others အကုန်ဖြုတ်)၊ `chmod u+w file` (owner ကို write ထည့်)။ **u** = owner၊ **g** = group၊ **o** = others၊ **a** = all။

အတိအကျသိရင် နံပါတ်နည်း (600/644/755) က ရှင်းပြီး အမှားနည်းတယ်။ တစ်ခုပဲ ထည့်ချင်/ဖြုတ်ချင်ရင် သင်္ကေတနည်း (အထူးသဖြင့် `+x`) က လွယ်တယ်။

### Theory: How to Choose
- File ထဲ secret ပါလား (key၊ password၊ token) → **600**
- ပုံမှန် config / website file လား → **644**
- Script / program / directory လား → **755**

> 777 ကို ရှောင်ပါ။ "Permission error တက်လို့ 777 ပေးလိုက်" က error ကို ဖျောက်ပေးရုံ၊ ပြဿနာကို မဖြေရှင်းဘူး — လုံခြုံရေးကို ဖျက်ဆီးပေးတယ်။

Permission error တက်ရင် မှန်တဲ့ မေးခွန်းက "ဘယ် user က ဘာလုပ်ဖို့ လိုတာလဲ" ဖြစ်ပြီး အဖြေက ပုံမှန်အားဖြင့် owner ပြောင်းတာ (chown) ဒါမှမဟုတ် group မှန်အောင် လုပ်တာပဲ။

### Theory: chown — Who Owns It
**chown** = change owner၊ file ပိုင်ရှင် ပြောင်းတဲ့ command — `sudo chown william:william file.txt` (owner:group)။

ဘာလို့ လိုလဲ — program တစ်ခုချင်းက user တစ်ခုနဲ့ run နေတယ်။ nginx က ပုံမှန်အားဖြင့် `www-data` user နဲ့ run တယ် (Debian/Ubuntu)။ Website file တွေကို root ပိုင်ပြီး 600 ပေးထားရင် nginx ဖတ်လို့မရလို့ 403 error ပြတယ်။ ဖြေရှင်းနည်းက 777 မဟုတ်ဘူး — 644/755 မှန်အောင် ထား၊ ဒါမှမဟုတ် owner ကို မှန်တဲ့ user ပြောင်းတာပဲ။ xray ကလည်း သူ့ user နဲ့ run နေရင် config ကို အဲဒီ user ဖတ်လို့ရအောင် စီစဉ်ရတယ် — 600 ပေးပြီး owner က root ဖြစ်နေရင် xray ဖတ်လို့မရဘဲ service ကျသွားနိုင်တယ်။

> 600 ပေးတိုင်း "ဘယ်သူ ဖတ်ဖို့ လိုလဲ" ကို အရင်မေးပါ။

အခြေခံအချက် — **ကိုယ့်ပိုင် file ကို chmod ကိုယ်တိုင်လုပ်လို့ရတယ်၊ owner ပြောင်းဖို့ (chown) ကတော့ root/sudo လိုတယ်** (မဟုတ်ရင် file ကို တခြားလူနာမည်နဲ့ ပြောင်းပြီး ခြေရာဖျောက်လို့ရသွားမှာမို့လို့)။ Directory တစ်ခုလုံးကို တစ်ခါတည်း ပြောင်းချင်ရင် `-R` (recursive) သုံးတယ် — ဒါပေမယ့် `chmod -R 644` လုပ်လိုက်ရင် directory တွေရဲ့ x ပျောက်ပြီး အထဲ ဝင်လို့မရတော့တာ ဖြစ်တတ်တယ်။ File နဲ့ directory ခွဲစဉ်းစားပါ၊ `-R` ကို ပေါ့ပေါ့မသုံးပါနဲ့။

Real life case — website 403 error ပြလို့ အင်တာနက်က အကြံအတိုင်း `chmod -R 777` လုပ်လိုက်တယ်၊ website ရသွားတယ်။ တစ်လကြာတော့ hack ခံရတယ် — လူတိုင်း write ရနေတော့ server ထဲ ဝင်ခွင့်ရတဲ့ ဘယ် program မဆို website file ပြင်လို့ရနေတာကိုး။ တကယ့်အကြောင်းက owner မှားတာ / directory x ပျောက်တာပဲ၊ မှန်တဲ့ ပြင်နည်းက chown + 644/755။

```bash
chmod 600 ~/practice/secret.conf     # only me — secret file ပိတ်
chmod 644 ~/practice/index.html      # everyone reads — website file
chmod +x ~/practice/backup.sh        # script ကို run လို့ရအောင် (ပုံမှန် 755 ဖြစ်သွား)
sudo chown william:william ~/practice/secret.conf   # owner:group ပြောင်း (sudo လို)
ls -l ~/practice/                    # လုပ်ပြီးတိုင်း အတည်ပြု — မစစ်ဘဲ "ရပြီ" မထင်နဲ့
```
Linux command အများစုက အောင်မြင်ရင် တိတ်နေတယ် — output မထွက်တာ ပုံမှန်ပဲ၊ `ls -l` နဲ့ အတည်ပြုပါ။

---

## Lesson 3 — Users, Groups and sudo

### Theory: Users, UID and Groups
Linux က **multi-user system** — လူအများကြီး တစ်ပြိုင်တည်း သုံးဖို့ ဒီဇိုင်းလုပ်ထားတာ။ User တစ်ယောက်ချင်းမှာ နာမည်အပြင် **UID** (user ID နံပါတ်) ရှိတယ် — kernel က တကယ်စစ်တာက နာမည်မဟုတ်ဘဲ ဒီနံပါတ်ပဲ။ **Root ရဲ့ UID က 0** ဖြစ်ပြီး ဒီနံပါတ်ကပဲ root ကို အကုန်လုပ်လို့ရအောင် လုပ်ပေးတာ။ **Group** ဆိုတာ user အစုအဝေး — permission ရဲ့ အလယ်စုက ဒါကို ရည်ညွှန်းတာ။ User တစ်ယောက်မှာ primary group တစ်ခုနဲ့ supplementary group အများကြီး ရှိနိုင်တယ် (ဥပမာ william က `william` group အပြင် `sudo` group ထဲလည်း ပါနိုင်တယ်)။

### Theory: /etc/passwd and /etc/shadow
| File | ဘာပါလဲ | ဘယ်သူဖတ်လို့ရလဲ |
|---|---|---|
| `/etc/passwd` | User စာရင်း — နာမည်၊ UID၊ home directory၊ shell | လူတိုင်း (program တွေ ဖတ်ဖို့လိုလို့) |
| `/etc/shadow` | Hash လုပ်ထားတဲ့ password တွေ | **Root ပဲ** (600/640) |

**Password တွေက `/etc/passwd` မှာ မရှိဘူး။** `/etc/passwd` က လူတိုင်းဖတ်ဖို့ လိုလို့ password hash ကို `/etc/shadow` ထဲ ခွဲပြီး root ပဲ ဖတ်လို့ရအောင် ထားတာ။ ဒါလည်း permission သင်ခန်းစာပဲ။

### Theory: Why sudo Beats Root
Root အဖြစ် တိုက်ရိုက်သုံးရင် run တဲ့ program တိုင်းက server တစ်ခုလုံးကို ထိန်းချုပ်လို့ရတယ် — bug တစ်ခုခု ဒါမှမဟုတ် ကိုယ်တိုင် command မှားရိုက်မိရင် ကာကွယ်ပေးမယ့် ဘာမှမရှိဘူး။ **sudo** က ပုံမှန် user အဖြစ် နေပြီး လိုတဲ့ command တစ်ခုချင်းကိုပဲ admin အခွင့်နဲ့ run တယ်။ အားသာချက်သုံးခု —
1. **အမှားနည်းတယ်** — sudo မပါဘဲ ရိုက်မိတဲ့ အန္တရာယ် command က permission error နဲ့ ရပ်သွားတယ်
2. **Audit trail ရှိတယ်** — sudo နဲ့ run သမျှ log ထဲ မှတ်တမ်းဝင်တယ် (ဘယ်သူက ဘယ်အချိန်မှာ ဘာ run လဲ — `/var/log/auth.log` လိုနေရာမှာ)၊ root အဖြစ် ဝင်ထားရင် ဘယ်သူလုပ်တာလဲ ခွဲမရဘူး
3. **အခွင့် ရုပ်သိမ်းလို့ရတယ်** — sudo group က ထုတ်လိုက်ရုံနဲ့ admin အခွင့် ပျောက်တယ်၊ root password ပြောင်းစရာမလိုဘူး

### Theory: adduser and usermod -aG
- **`adduser`** (Debian/Ubuntu) — မေးခွန်းမေးပြီး home directory (`/home/william`) ပါ ဆောက်ပေးတယ်။ Beginner အတွက် ဒါကိုပဲ သုံးပါ။ `useradd` ဆိုတဲ့ အခြေခံ command လည်း ရှိတယ်၊ home directory တောင် အလိုအလျောက် မဆောက်ပေးဘူး။
- **sudo အခွင့်** = sudo group ထဲ ထည့်တာ — `sudo usermod -aG sudo william`
- **`-a` (append) အရမ်းအရေးကြီးတယ်** — `-a` မပါဘဲ `-G` ပဲ သုံးရင် ရှိပြီးသား group တွေ အကုန်ပျောက်ပြီး အသစ်တစ်ခုပဲ ကျန်သွားတယ်။ Beginner အဖြစ်အများဆုံး အမှားတစ်ခု။
- Group ပြောင်းပြီးရင် **logout/login ပြန်လုပ်မှ** အသက်ဝင်တယ် — လက်ရှိ session က group အဟောင်းတွေနဲ့ပဲ ဆက်ရှိနေတယ်။

Service user တွေ (nginx ရဲ့ `www-data` လိုမျိုး) ကို sudo ပေးစရာ မလိုဘူး၊ သူ့ file တွေကိုပဲ ဖတ်လို့ရရင် ရပြီ — ဒါက **least privilege** မူပဲ၊ လိုသလောက်ပဲ အခွင့်ပေး။

Real life case — admin တစ်ယောက် production မှာ root အဖြစ် ဝင်ထားပြီး terminal နှစ်ခု ရောသွားလို့ lab မှာ ရိုက်မယ့် `rm -rf` ကို production မှာ ရိုက်မိတယ်။ Root မို့လို့ ဘာကမှ မတားဘူး။ sudo သုံးတဲ့သူဆိုရင် password တောင်းတာ / permission error နဲ့ ရပ်ပြီး စဉ်းစားချိန် ရသွားမယ်။ နောက်တစ်မျိုး — အဖွဲ့သား ထွက်သွားတော့ root password ကို လူတိုင်းသိနေလို့ ပြောင်းရတယ်။ sudo ဆိုရင် သူ့ account ကိုပဲ ပိတ်လိုက်ရုံပဲ။

```bash
whoami                              # ငါ ဘယ်သူလဲ — root ထွက်နေရင် သတိထား
id                                  # UID + group အကုန် (sudo group ပါလား စစ်)
sudo adduser william                # lab server — user အသစ် (ကိုယ့်နာမည်နဲ့ အစားထိုး)
sudo usermod -aG sudo william       # sudo group ထဲ ထည့် — -a ကို မမေ့နဲ့!
sudo -l                             # ကိုယ် sudo နဲ့ ဘာတွေ run လို့ရလဲ
```
Server ထဲ ဝင်တိုင်း `hostname` (Week 1) နဲ့ `whoami` စစ်တဲ့ အလေ့အကျင့် လုပ်ပါ — command မရိုက်ခင် ကိုယ် ဘယ် server မှာ ဘယ် user အဖြစ် ရောက်နေလဲ သိရမယ်။

---

## Lesson 4 — Git Branch and Merge Without Fear

### Theory: Branch as a Movable Pointer
Week 1 မှာ Git install + GitHub SSH + linux-notes repo ဆောက်ခဲ့တယ်၊ အခုထိ **main branch** တစ်ခုတည်းပေါ်မှာ commit + push လုပ်ခဲ့တာ။ အခု branch သင်မယ်။

Git မှာ commit တစ်ခုချင်းက အရင် commit ကို ညွှန်းထားတယ် — commit တွေက သံကြိုးတစ်ချောင်းလို ဆက်နေတယ်။

> Branch ဆိုတာ commit တစ်ခုကို ညွှန်းထားတဲ့ ရွှေ့လို့ရတဲ့ pointer တစ်ခုပဲ။

Week 2 က symlink လိုမျိုး စဉ်းစားလို့ရတယ် — နာမည်တစ်ခုက commit တစ်ခုကို ညွှန်းထားတာ။ Commit အသစ် လုပ်တိုင်း လက်ရှိ branch pointer က commit အသစ်ဆီ အလိုအလျောက် ရွှေ့သွားတယ်။ Branch အသစ် ဆောက်တာက pointer အသစ်တစ်ခု ဆောက်တာပဲ — file copy ကူးတာ မဟုတ်ဘူး၊ ဒါကြောင့် Git branch က အရမ်းမြန်ပြီး ပေါ့တယ်။

### Theory: Why Branch
**စမ်းသပ်ဖို့ လုံခြုံတဲ့နေရာ** ရဖို့။ မှတ်စုပုံစံအသစ် စမ်းချင်တယ်၊ config နမူနာ ပြင်ကြည့်ချင်တယ် — branch အသစ်ဖွင့်ပြီး အဲဒီမှာ စမ်းပါ။ အဆင်ပြေရင် main ထဲ **merge** (ပေါင်းထည့်) လိုက်၊ အဆင်မပြေရင် branch ကို ဖျက်လိုက်ရုံပဲ၊ main က မထိခိုက်ဘူး။ Production အလုပ်မှာလည်း ဒီလိုပဲ — feature တစ်ခုချင်း branch တစ်ခုစီ၊ စမ်းပြီးမှ main ထဲ merge။ VPN project ရဲ့ config ပြောင်းလဲမှုတွေကိုလည်း ဒီလိုပဲ စီမံလို့ရတယ်။

### Theory: Merge Conflict and Safe Abort
**Merge conflict** = branch နှစ်ခုလုံးက file တစ်ခုတည်းရဲ့ နေရာတစ်ခုတည်းကို မတူအောင် ပြင်ထားတဲ့အခါ ဖြစ်တယ် — Git က ဘယ်ဟာ မှန်လဲ ကိုယ်တိုင် မဆုံးဖြတ်နိုင်လို့ လူကို မေးတာ။ File ထဲမှာ ဒီသင်္ကေတတွေနဲ့ နှစ်ဖက်စလုံး ပြထားတယ် —
```
<<<<<<< HEAD
main ဘက်က အကြောင်းအရာ
=======
practice branch ဘက်က အကြောင်းအရာ
>>>>>>> week-04-practice
```
ပြင်နည်းက — file ဖွင့်၊ မှန်တဲ့ အကြောင်းအရာကို ရွေး/ပေါင်း၊ သင်္ကေတတွေ ဖျက်၊ `git add` + `git commit`။ ကြောက်စရာ မဟုတ်ဘူး၊ Git က "ဒီနေရာ မင်း ဆုံးဖြတ်ပေး" လို့ ပြောတာပဲ။

> Merge ကို လုံခြုံစွာ ရပ်လို့ရတယ် — `git merge --abort` ရိုက်လိုက်ရင် merge မစခင် အခြေအနေကို အတိအကျ ပြန်ရောက်တယ်။

ဒီ command ကို သိထားရင် branch/merge ကို မကြောက်တော့ဘူး — အဆိုးဆုံးက ပြန်စရုံပဲ။

### Theory: git log and git diff
- `git log --oneline` — commit သမိုင်းကို တစ်ကြောင်းစီ၊ branch pointer တွေ ဘယ် commit မှာ ရှိလဲပါ မြင်ရတယ် (`HEAD` က ကိုယ် အခုရောက်နေတဲ့နေရာ)။ စာကြောင်းအရှည်ကြီး ရပ်နေရင် `q` နှိပ်ပြီး ထွက်ပါ။
- `git diff` — commit မလုပ်ရသေးတဲ့ ပြောင်းလဲမှုတွေ။ `+` = ထည့်လိုက်တာ၊ `-` = ဖျက်လိုက်တာ။ `git add` လုပ်ပြီးသားဆိုရင် `git diff --staged` သုံးပါ။

> အလေ့အကျင့် — commit မလုပ်ခင် `git diff` နဲ့ ကိုယ် ဘာပြောင်းလိုက်လဲ အရင်ကြည့်ပါ။ Secret key မတော်တဆ ပါသွားလား စစ်ဖို့လည်း ဒါက အကောင်းဆုံးနေရာပဲ — push ပြီးသွားတဲ့ secret ကို ပြန်ဖျက်ရတာ အရမ်းခက်တယ်။

Real life case — developer တစ်ယောက် production config ကို main ပေါ် တိုက်ရိုက်ပြင်ပြီး push လိုက်တယ်၊ config မှားလို့ service ကျသွားတယ်။ Branch သုံးတဲ့သူက စမ်းတဲ့ branch မှာ ပြင်၊ lab မှာ စမ်း၊ သေချာမှ merge လုပ်တယ် — main က အမြဲ အလုပ်လုပ်နေတဲ့ အခြေအနေမှာပဲ ရှိတယ်။

```bash
cd ~/linux-notes                          # ကိုယ့်ကွန်ပျူတာ၊ repo ထဲ အရင်ဝင်
git checkout -b week-04-practice          # branch အသစ် ဆောက် + ရွှေ့ (git switch -c လည်း ရတယ်)
git branch                                # branch စာရင်း၊ * က လက်ရှိ branch
git log --oneline                         # commit သမိုင်း တစ်ကြောင်းစီ
git diff                                  # commit မလုပ်ရသေးတဲ့ ပြောင်းလဲမှုတွေ
git checkout main && git merge week-04-practice   # main ထဲ ပေါင်းထည့်
git merge --abort                         # ရှုပ်သွားရင် merge မစခင် အခြေအနေကို ပြန်
```

---

## Lesson 5 — Guided Lab: Lock Down a Config File
Production server မှာ **မလုပ်ရ** — lab server နဲ့ ကိုယ့်ကွန်ပျူတာမှာပဲ လုပ်ပါ။ ဘယ်အဆင့်က ဘယ်စက်လဲ တစ်ဆင့်ချင်း ရေးထားတယ်။

### Step 1 — SSH In and Check Who You Are (Lab Server)
```bash
ssh root@203.0.113.10   # ဥပမာ IP — ကိုယ့် lab server IP နဲ့ အစားထိုးပါ
hostname                # ဘယ် server လဲ
whoami                  # ဘယ် user လဲ
id                      # UID + group တွေ
```
`Permission denied` ဖြစ်ရင် Week 1 က SSH key စစ်ပါ — key file permission က 600 မဟုတ်ရင်လည်း SSH က ငြင်းတတ်တယ် (Lesson 1)။

### Step 2 — Create a Secret-Style Config File (Lab Server)
```bash
mkdir -p ~/practice
echo 'secret_key = "example-secret-key"' > ~/practice/secret.conf
ls -l ~/practice/secret.conf
```
အတုအယောင် secret ပဲ ထည့်ပါ၊ တကယ့် key မထည့်ရ။ `>` က file ထဲ ရေးထည့်ပြီး ရှိပြီးသား အကြောင်းအရာကို အစားထိုးတယ် — သတိထားပါ။ Expected output — `-rw-r--r--` (644၊ လူတိုင်းဖတ်လို့ရ)။ **ဒါက ပြဿနာကို ကိုယ်တိုင် မြင်ရတဲ့ အဆင့်** — default ဆောက်လိုက်ရင် 644 ထွက်တယ်။

### Step 3 — Lock It Down with chmod 600 (Lab Server)
```bash
chmod 600 ~/practice/secret.conf
ls -l ~/practice/secret.conf
```
Expected output — `-rw-------` (600)။ ဒီလို မြင်ရရင် lab ရဲ့ အဓိက ရည်ရွယ်ချက် အောင်မြင်ပြီ။ Permission မပြောင်းရင် path မှားနေတာ ဖြစ်နိုင်တယ် — `ls -l ~/practice/` နဲ့ file နာမည် အရင်စစ်ပါ။

### Step 4 — Create a User and Give sudo (Lab Server)
```bash
sudo adduser william            # ကိုယ့်နာမည်နဲ့ အစားထိုး၊ password သတ်မှတ်ခိုင်းမယ်
sudo usermod -aG sudo william   # -aG အတွဲလိုက်၊ -a မေ့ရင် group တွေ ပျောက်
id william                      # sudo group ပါလား စစ်
exit                            # ထွက်ပြီး user အသစ်နဲ့ ပြန်ဝင်
ssh william@203.0.113.10        # ဥပမာ IP — ကိုယ့် lab IP နဲ့ အစားထိုး
whoami                          # william ဖြစ်ရမယ်
sudo -l                         # sudo အခွင့် ရှိလား စစ်
```
User ရှိပြီးသားဆိုရင် adduser က ပြောမယ် — ကျော်ပြီး usermod ဆက်လုပ်ပါ။ Group ပြောင်းပြီးရင် login ပြန်လုပ်မှ အသက်ဝင်တာ သတိရပါ။

### Step 5 — Branch, Notes, Merge, Push (Your Computer)
ကိုယ့်ကွန်ပျူတာမှာ linux-notes repo ထဲ branch အသစ်ဖွင့်၊ ဒီအပတ် မှတ်စုရေး (600/644/755 ဇယား၊ user/sudo အဆင့်တွေ၊ lab ရလဒ်)၊ commit လုပ်၊ main ထဲ merge ပြန်လုပ်၊ push လုပ်ပါ။
```bash
cd ~/linux-notes
git checkout -b week-04-notes
# write/edit your notes file here
git diff                            # commit မလုပ်ခင် ဘာပြောင်းလဲ စစ် (secret ပါလား ကြည့်)
git add .
git commit -m "week 04 users permissions git branch notes"
git checkout main
git merge week-04-notes
git push
```
Conflict ထွက်ရင် ကြောက်မနေနဲ့ — file ထဲက `<<<<<<<` သင်္ကေတနေရာတွေ ပြင်ပြီး add + commit လုပ်ပါ၊ ဒါမှမဟုတ် `git merge --abort` နဲ့ နောက်ဆုတ်ပြီး ပြန်စပါ။

---

## Exam Cases
> Case 1: xray config file တစ်ခုမှာ secret key တွေ အပြည့်ပါတယ်။ စစ်ကြည့်တော့ permission က -rw-r--r-- (644) ဖြစ်နေပြီး server မှာ ပုံမှန် user account တွေလည်း ရှိနေတယ်။ ဘာအန္တရာယ် ရှိလဲ၊ ဘယ် permission ကို ဘယ် command နဲ့ ပြောင်းရမလဲ၊ ပြောင်းပြီးရင် ဘာတွေ ထပ်စစ်ရမလဲ?

644 မှာ others က ဘာရလဲ အရင်စဉ်းစားပါ — ပုံမှန် user တစ်ယောက်က config ကို ဖတ်လို့ရလား။ Secret file အတွက် မှန်တဲ့ နံပါတ်က ဘာလဲ၊ command က ဘာလဲ။ ပြီးရင် service က ဘယ် user နဲ့ run နေလဲ — အဲဒီ user က file ကို ဆက်ဖတ်လို့ရအောင် owner မှန်ရဲ့လား (chown လိုနိုင်လား)၊ `ls -l` နဲ့ အတည်ပြုဖို့ မမေ့ပါနဲ့။ Key တွေ ပေါက်သွားနိုင်ခြေ ရှိခဲ့ရင် ဘာထပ်လုပ်သင့်လဲပါ စဉ်းစားပါ။

> Case 2: Website တင်ပြီးတော့ 403 Forbidden error ပြတယ်။ အဖွဲ့သားတစ်ယောက်က "chmod -R 777 လုပ်လိုက်၊ ရသွားလိမ့်မယ်" လို့ ပြောတယ်။ ဘာလို့ အဲဒါ မလုပ်သင့်တာလဲ၊ တကယ့်အကြောင်းရင်း ဖြစ်နိုင်တာတွေက ဘာတွေလဲ၊ မှန်တဲ့ ပြင်နည်းက ဘာလဲ?

777 က ဘယ်သူတွေကို ဘာခွင့်ပေးလိုက်တာလဲ စဉ်းစားပါ။ 403 ရဲ့ အကြောင်းက file permission လား၊ directory x ပျောက်တာလား၊ owner မှားနေတာလား — nginx က ဘယ် user နဲ့ run နေလဲ။ မှန်တဲ့ ပြင်နည်းမှာ chown နဲ့ 644/755 ဘယ်လို ပါဝင်လဲ စဉ်းစားပါ။

> Case 3: အဖွဲ့သား နှစ်ယောက် linux-notes repo ရဲ့ file တစ်ခုတည်းကို branch တစ်ခုစီကနေ ပြင်ကြတယ်။ Merge လုပ်တော့ CONFLICT ထွက်လာတယ်။ တစ်ယောက်က ကြောက်ပြီး repo ကို ဖျက်ပြီး ပြန် clone လုပ်မယ်လို့ ပြောတယ်။ Conflict က ဘာလို့ ဖြစ်တာလဲ၊ ဘယ်လို မှန်မှန် ဖြေရှင်းမလဲ၊ လုံးဝ ရှုပ်သွားရင် ဘယ်လို လုံခြုံစွာ နောက်ဆုတ်မလဲ?

Branch က pointer ဆိုတာနဲ့ နှစ်ဖက်လုံး နေရာတူ ပြင်ထားရင် Git က ဘာလို့ ကိုယ်တိုင် မဆုံးဖြတ်နိုင်လဲ စဉ်းစားပါ။ Conflict file ထဲက `<<<<<<<` သင်္ကေတတွေ ဘာကို ပြတာလဲ၊ ပြင်ပြီးရင် ဘာအဆင့်တွေ ဆက်လုပ်ရမလဲ။ နောက်ဆုတ်ဖို့ command ကို သတိရပါ — repo ဖျက်စရာ လုံးဝ မလိုဘူး။

---

## Cheat Sheet
```bash
ls -l <path>                        # permission + owner + group ကြည့်
ls -ld <dir>                        # directory ကိုယ်တိုင်ရဲ့ permission
stat -c '%a %U:%G %n' <path>        # permission ဂဏန်း + owner:group + နာမည်
chmod 600 <file>                    # only me — secret file
chmod 644 <file>                    # everyone reads — ပုံမှန် config/website
chmod 755 <file>                    # program runs — script/program/directory
chmod +x <script>                   # execute ထည့်
sudo chown <user>:<group> <path>    # owner:group ပြောင်း (sudo လို)
whoami                              # ငါ ဘယ်သူလဲ
id                                  # UID + group အကုန်
sudo adduser <name>                 # user အသစ် (lab server)
sudo usermod -aG sudo <name>        # sudo ပေး — -a ကို မမေ့နဲ့
sudo -l                             # ကိုယ့် sudo အခွင့် စစ်
git checkout -b <branch>            # branch အသစ် ဆောက် + ရွှေ့
git branch                          # branch စာရင်း (* = လက်ရှိ)
git log --oneline                   # commit သမိုင်း
git diff                            # commit မလုပ်ရသေးတဲ့ ပြောင်းလဲမှုတွေ
git checkout main && git merge <branch>   # main ထဲ ပေါင်းထည့်
git merge --abort                   # merge ရပ်ပြီး မစခင် အခြေအနေကို ပြန်
```
- **600 = only me** (secret)၊ **644 = everyone reads** (ပုံမှန် file)၊ **755 = program runs** (script/directory)၊ **777 = ရှောင်ပါ**
- r = 4၊ w = 2၊ x = 1 — ပေါင်းလိုက်ရင် ဂဏန်းရတယ်
- Directory x = **traverse** — x မရှိရင် အထဲက file ရောက်လို့မရဘူး
- Root (UID 0) က permission ကျော်လို့ရတယ် — 600 က ပုံမှန် user တွေကိုပဲ ကာကွယ်တာ
- `/etc/passwd` = user စာရင်း (လူတိုင်းဖတ်)၊ `/etc/shadow` = password hash (root ပဲ)
- sudo = လိုသလောက်ပဲ အခွင့် + အမှားတား + audit trail
- Branch = commit ကို ညွှန်းတဲ့ **movable pointer**၊ conflict ဆိုရင် ပြင်ပြီး add + commit၊ ရှုပ်ရင် `git merge --abort`
- Secret file ဆောက်ပြီးတိုင်း **chmod 600 + ls -l အတည်ပြု** ကို လက်စွဲလုပ်ထားပါ

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Programming Mental Models — Beyond Syntax](#/deep/programming-mental-models)** — Syntax တတ်တာက အစပဲ ရှိသေးတယ် — semantics နဲ့ pragmatics ထိ ရောက်မှ language ကို တကယ်ပိုင်တာပါ။ Chauffeur knowledge နဲ့ real knowledge ကွာခြားချက်ကို ဒီမှာ ဖတ်ပါ။
