# Week 12 Notes — Updates, Time, Security Hardening
15–21 Mar 2027 · Production Running

## Goal
Server ကို လုံခြုံပြီး update ဖြစ်အောင် ထိန်းသိမ်းတတ်အောင် သင်မယ်။ အပတ်ကုန်ရင် — ✅ safe update လုပ်တတ်၊ ✅ NTP စစ်တတ်၊ ✅ hardening checklist ကိုယ်ပိုင်ရှိ (SSH key-only + password ပိတ် + fail2ban)။

> ⚠️ Safety rule — ဒီအပတ် lab ကို **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ Password login ပိတ်တာကို production မှာ ပထမဆုံးအကြိမ် မစမ်းရ — lock out ဖြစ်နိုင်တယ်။

---

## Lesson 1 — Package Updates: apt update vs apt upgrade

### Theory: Two Different Jobs
**`apt update`** က package စာရင်း (catalog) ကိုပဲ အသစ်ယူတာ — ဆိုင်မှာ ဈေးစာရင်း အသစ်ကြည့်တာလိုပဲ၊ ဘာမှ install မလုပ်ဘူး။ **`apt upgrade`** ကမှ version အသစ်ရှိတဲ့ package တွေကို တကယ် download လုပ်ပြီး တင်တာ။

> အစဉ်က အမြဲ — **update အရင်၊ upgrade နောက်**။ Update မလုပ်ဘဲ upgrade လုပ်ရင် စာရင်းဟောင်းအတိုင်းပဲ လုပ်နေလို့ security patch အသစ်တွေ လွတ်သွားမယ်။

### Theory: Why Security Patches Cannot Wait
Program တစ်ခုမှာ အားနည်းချက် (vulnerability) တွေ့ရင် developer က ပြင်ပြီး version အသစ် ထုတ်တယ်။ Patch ထွက်တာနဲ့ attacker တွေက အားနည်းချက်အသေးစိတ်ကို သိသွားပြီး patch မလုပ်သေးတဲ့ server တွေကို အလိုအလျောက် scan လုပ်ပြီး ဝင်ဖို့ ကြိုးစားတယ်။ Security update က "အားမှ လုပ်မယ်" မဟုတ်ဘူး — ရက်ပိုင်းအတွင်း လုပ်ရမယ့် အလုပ်ပဲ။

### Theory: upgrade vs full-upgrade, and Reboots
- **`apt upgrade`** — package အသစ် install လုပ်ရမှာ ဒါမှမဟုတ် ဖျက်ရမှာဆိုရင် အဲဒီ package ကို ကျော်သွားတယ် (လုံခြုံတဲ့ ရွေးချယ်မှု)။
- **`apt full-upgrade`** — လိုအပ်ရင် package အသစ် တင်တယ်၊ အဟောင်း ဖျက်တယ်။ Kernel update လိုမျိုးမှာ လိုတတ်တယ်။
- **Kernel update** တင်ပြီးရင် kernel အသစ်က **reboot လုပ်မှ** အသက်ဝင်တယ်။ `/var/run/reboot-required` file ရှိရင် reboot လိုနေပြီ။
- Library update တင်ပြီးရင်လည်း အဲဒီ library သုံးတဲ့ service တွေက restart လုပ်မှ အသစ်ကို သုံးတယ်။

### Commands: The Safe Update Routine
```bash
sudo apt update                          # စာရင်းပဲ အသစ်ယူ (install မလုပ်)
apt list --upgradable                    # ဘာတွေ ပြောင်းမလဲ အရင်ကြည့်
sudo apt upgrade --dry-run               # တကယ် မတင်ဘဲ စမ်းပြ
sudo apt upgrade -y                      # တကယ် update လုပ်
ls /var/run/reboot-required              # reboot လိုလား စစ် (file ရှိရင် လိုတယ်)
```
- Root အဖြစ် ဝင်ထားရင် `sudo` မလိုဘူး။
- Config file အဟောင်း/အသစ် မေးလာရင် default (ကိုယ်ပြင်ထားတဲ့ အဟောင်း ထိန်း) က လုံခြုံတယ် — Enter နှိပ်ပါ။
- `Failed to fetch` ဆိုရင် internet/DNS ပြဿနာ။ Disk ပြည့်နေရင် `df -h` နဲ့ စစ်ပါ။
- Production မှာ reboot က user တွေ ခဏ ပြတ်တာမို့ အချိန်ရွေးပါ (**maintenance window**)။

Safe update routine — ၁) backup/snapshot ရှိလား စစ် (Week 13)၊ ၂) `apt update`၊ ၃) `apt list --upgradable` ကြည့်၊ ၄) `apt upgrade`၊ ၅) service တွေ ကောင်းသေးလား စစ်၊ ၆) reboot လိုရင် အချိန်ရွေးပြီး reboot။

Real life case — VPN server ကို ၆ လ update မလုပ်ဘဲ ထားတယ်။ OpenSSH အားနည်းချက် ထွက်ပြီး patch လည်း ထွက်ပြီးသား၊ ဒါပေမယ့် server က version အဟောင်းနဲ့ပဲ ဆက် run နေတယ်။ Attacker scanner က အဲဒီ version ကို မြင်တာနဲ့ အလိုအလျောက် ဝင်ဖို့ ကြိုးစားတယ်။ Update က အလှဆင်တာ မဟုတ်ဘူး — တံခါးသော့ လဲတာပဲ။

---

## Lesson 2 — Unattended Upgrades: Security Patches on Autopilot

### Theory: The Problem Is Human Memory
Security patch က ရက်ပိုင်းအတွင်း တင်ရမယ် ဆိုပေမယ့် လူက မေ့တတ်တယ်၊ အလုပ်များတတ်တယ်၊ ခရီးသွားတတ်တယ်။ **Unattended-upgrades** က security update တွေကို အလိုအလျောက် တင်ပေးတဲ့ စနစ် — ကိုယ်အိပ်နေတုန်းမှာတောင် patch တင်ပေးတယ်။ Default အနေနဲ့ security update တွေကိုပဲ တင်ပြီး feature update အကြီးစားတွေကို မတင်ဘူး။

### Theory: What It Does Not Do
- **Reboot** ကို အလိုအလျောက် မလုပ်ဘူး — kernel patch တင်ပြီးရင် reboot က ကိုယ်တိုင် အချိန်ရွေးပြီး လုပ်ရတယ်။
- Feature version အသစ်ကြီးတွေ (Ubuntu 22.04 → 24.04) ကို မတင်ဘူး။
- ဒါကြောင့် ဖွင့်ထားလည်း တစ်ပတ်တစ်ခါလောက် ဝင်စစ်ပြီး reboot လိုလား ကြည့်ရသေးတယ်။ Log က `/var/log/unattended-upgrades/` ထဲမှာ။

### Commands: Install, Enable, Verify
```bash
sudo apt install unattended-upgrades -y
sudo dpkg-reconfigure -plow unattended-upgrades   # Yes ရွေးပြီး ဖွင့်
cat /etc/apt/apt.conf.d/20auto-upgrades           # "1" နှစ်ကြောင်း ရှိရမယ်
sudo unattended-upgrade --dry-run --debug         # ဘာတင်မလဲ စမ်းပြ
ls /var/log/unattended-upgrades/                  # log ကြည့်
```
Config file ထဲမှာ ဒီနှစ်ကြောင်း ရှိရမယ် —
```
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
```
"1" က နေ့တိုင်း လုပ်ပါ ဆိုတဲ့ အဓိပ္ပာယ်။ "0" ဖြစ်နေရင် ပိတ်ထားတာ။

> အကောင်းဆုံး ပုံစံ — security patch က autopilot၊ ကျန်တဲ့ update နဲ့ reboot က ကိုယ်တိုင် အချိန်ရွေးပြီး လုပ်။ Patch တစ်ခုက service ပျက်စေနိုင်ခြေ အလွန်နည်းပေမယ့် patch မတင်ဘဲ ဖွင့်ထားတဲ့ အန္တရာယ်က အများကြီး ပိုကြီးတယ်။

Real life case — admin ခရီးသွားနေတုန်း OpenSSH security patch ထွက်တယ်။ Unattended-upgrades ဖွင့်ထားတဲ့ server က ညအတွင်း အလိုအလျောက် patch တင်သွားတယ်။ မဖွင့်ထားတဲ့ server က တစ်ပတ်လုံး အားနည်းချက်နဲ့ ဖွင့်ထားသလို ဖြစ်နေတယ်။ Autopilot က လူ့မှတ်ဉာဏ်ထက် စိတ်ချရတယ်။

---

## Lesson 3 — Correct Time: NTP, timedatectl and Why Clocks Matter

### Theory: What Breaks When the Clock Is Wrong
- **TLS certificate** — သက်တမ်းရက်စွဲနဲ့ စစ်တာမို့ နာရီ လွဲနေရင် "သက်တမ်းကုန်ပြီ" လို့ ငြင်းပစ်တယ်။ Website/app ချိတ်မရတော့ဘူး။
- **Log တွေ** — အချိန် မှားနေရင် ဘယ်ဟာ အရင်ဖြစ်လဲ မသိတော့ဘူး။
- **Login token / 2FA code** — အချိန်အပေါ် မူတည်တယ်၊ နာရီလွဲရင် login ဝင်မရဘူး။

### Theory: NTP and timedatectl
**NTP** (Network Time Protocol) က server နာရီကို အချိန်မှန်တဲ့ server တွေနဲ့ အလိုအလျောက် ညှိပေးတယ်။ Ubuntu/Debian မှာ default က **systemd-timesyncd**၊ ပိုတိကျချင်ရင် **chrony**။ အရေးကြီးတာက ညှိနေလား (**synchronized**) စစ်တတ်ဖို့ပဲ။

**Timezone vs အချိန်မှန်** — timezone က ပြသတဲ့ ပုံစံပဲ၊ server အတွင်းမှာ UTC နဲ့ သိမ်းတယ်။ Production ကို UTC ထားတာ များတယ် (log နှိုင်းရလွယ်လို့)။ Timezone ဘာဖြစ်ဖြစ် synchronized ဖြစ်နေဖို့က အဓိက။

```bash
timedatectl                                    # synchronized: yes ဖြစ်ရမယ်
sudo timedatectl set-ntp true                  # NTP ဖွင့်
date -u                                        # UTC အချိန် (Yangon က +6:30)
sudo timedatectl set-timezone Asia/Yangon      # lab အတွက် timezone
```
- `System clock synchronized: no` ဆိုရင် NTP မညှိနိုင်သေးတာ — ဖွင့်ပြီး မိနစ်အနည်းငယ် စောင့်ကြည့်ပါ။
- NTP က နည်းနည်းချင်း ညှိတယ် (တစ်ခါတည်း ခုန်မပြောင်းဘူး — program တွေ ရှုပ်ကုန်လို့)။ မိနစ်များများ လွဲနေရင် ညှိဖို့ ကြာမယ်။
- Timezone နာမည် မှားရင် `timedatectl list-timezones | grep Yangon` နဲ့ အရင်ရှာ။

Real life case — website က "certificate expired" ပြတယ်၊ ဒါပေမယ့် certificate က သက်တမ်း ကျန်သေးတယ်။ Server နာရီက ၂ လ ရှေ့ရောက်နေတာ — NTP service ရပ်နေတာ ကြာပြီ။ `timedatectl` တစ်ချက်နဲ့ သိနိုင်တဲ့ ပြဿနာကို နာရီများစွာ ရှာခဲ့ရတယ်။

---

## Lesson 4 — Full Hardening: SSH Keys, No Passwords, fail2ban

### Theory: Every Server Is Under Attack
SSH port (22) ဖွင့်ထားတဲ့ server ကို စက္ကန့်ပိုင်းအတွင်း bot တွေက ရှာတွေ့ပြီး username/password ခန့်မှန်းပြီး ဝင်ဖို့ အဆက်မပြတ် ကြိုးစားတယ် (**brute force**)။ `/var/log/auth.log` မှာ `Failed password` ကြောင်းတွေ အများကြီး တွေ့ရင် အဲဒါပဲ။ ကိုယ့်ကို ပစ်မှတ်ထားတာ မဟုတ်ဘူး — internet ပေါ်က server အကုန်လုံးကို လုပ်နေတာ။

ကာကွယ်မှု သုံးထပ် —
1. **SSH key login** (Week 1) — private key က ခန့်မှန်းလို့ မရဘူး။
2. **Password login ပိတ်** — `/etc/ssh/sshd_config` မှာ `PasswordAuthentication no` + `PermitRootLogin prohibit-password`။
3. **fail2ban** — login မှားတာ များတဲ့ IP ကို firewall နဲ့ ခဏ ban ပစ်တယ်။

> ⚠️ **Lock out မဖြစ်စေနဲ့** — password မပိတ်ခင် key နဲ့ ဝင်လို့ရတာ **terminal အသစ်နဲ့ အရင် စမ်းပါ**။ Config ပြောင်းပြီးရင် `sudo sshd -t` နဲ့ syntax စစ်၊ ပြီးမှ restart။ **လက်ရှိ session ကို မပိတ်ပါနဲ့** — terminal အသစ်နဲ့ ဝင်လို့ရတာ အတည်ပြုပြီးမှ အဟောင်းကို ပိတ်ပါ။

### Commands: Check, Test, Restart, Ban
```bash
sudo grep -E 'PasswordAuthentication|PermitRootLogin' /etc/ssh/sshd_config
sudo sshd -t                                   # syntax စစ် (ဘာမှ မပြရင် မှန်)
sudo systemctl restart ssh                     # config အသစ် အသက်သွင်း
sudo apt install fail2ban -y
sudo fail2ban-client status sshd               # ban ထားတဲ့ IP တွေ ကြည့်
sudo grep 'Failed password' /var/log/auth.log | tail -5
```
- Service နာမည်က distro အလိုက် `ssh` ဒါမှမဟုတ် `sshd`။
- `sshd -t` မှာ error ပြရင် restart မလုပ်ရ — sshd ပြန်မတက်ဘဲ lock out ဖြစ်မယ်။
- ကိုယ့် IP ကို ကိုယ်တိုင် ban မိရင် စောင့်ရမယ် ဒါမှမဟုတ် provider console ကနေ unban လုပ်ရမယ်။
- Log file မရှိရင် `journalctl -u ssh` နဲ့ ကြည့်ပါ။

### The Hardening Checklist
1. Update အကုန်လုပ် + unattended-upgrades ဖွင့်
2. NTP synchronized စစ်
3. SSH key login စမ်း (terminal အသစ်)
4. Password login ပိတ် + `sshd -t` စစ် + restart + ပြန်စမ်း
5. fail2ban တင်
6. မလိုတဲ့ port တွေ ပိတ်ထား (firewall — နောက်အပတ်တွေ)
7. ပုံမှန် user နဲ့ sudo သုံး၊ root တိုက်ရိုက် မသုံး

Real life case — VPS အသစ် တင်ပြီး password login နဲ့ ထားခဲ့တယ်၊ password က ခန့်မှန်းရလွယ်တဲ့ စကားလုံး။ တစ်ညတည်းနဲ့ bot က ဝင်သွားပြီး server ကို crypto mining အတွက် သုံးပစ်တယ် — CPU 100%၊ bill ပိုကောက်တယ်။ Key-only + fail2ban ထားခဲ့ရင် ဒါ မဖြစ်ဘူး။

---

## Lesson 5 — Guided Lab: Harden a Fresh Lab Server
**Lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ။** Fresh VPS ကို checklist အတိုင်း အစကနေ harden လုပ်မယ်။ Lab က ရှိပြီးသားဆိုရင်လည်း ဒီအစဉ်အတိုင်း ပြန်စစ်ပြီး လိုတာ ဖြည့်ပါ။

### Step 1 — SSH In and Confirm It Is the Lab
```bash
ssh root@203.0.113.10   # ဥပမာ IP — ကိုယ့် lab IP နဲ့ အစားထိုးပါ
hostname                # production နာမည် ဖြစ်နေရင် တန်းထွက်ပါ!
```

### Step 2 — Update Everything
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install unattended-upgrades -y
sudo dpkg-reconfigure -plow unattended-upgrades   # Yes ရွေး
cat /etc/apt/apt.conf.d/20auto-upgrades           # "1" နှစ်ကြောင်း စစ်
```

### Step 3 — Check the Clock
```bash
timedatectl   # System clock synchronized: yes ဖြစ်ရမယ်
# no ဆိုရင်: sudo timedatectl set-ntp true ပြီးရင် စောင့်ကြည့်
```

### Step 4 — Test Key Login First
ကိုယ့်စက်ကနေ **terminal အသစ်**ဖွင့်ပြီး key နဲ့ lab server ထဲ ဝင်ကြည့်ပါ။ ရမှ နောက်အဆင့် ဆက်လုပ်ပါ။ **လက်ရှိ session ကို မပိတ်ပါနဲ့။**

### Step 5 — Disable Password Login
```bash
sudo nano /etc/ssh/sshd_config
# ဒီနှစ်ကြောင်း ထည့်/ပြင် (ရှေ့မှာ # ရှိရင် ဖြုတ်၊ တစ်ခုတည်းပဲ ထား):
# PasswordAuthentication no
# PermitRootLogin prohibit-password
sudo sshd -t && sudo systemctl restart ssh
```
ပြီးရင် terminal အသစ်နဲ့ — key login ရလား၊ password login ငြင်းခံရလား နှစ်ခုလုံး စမ်းပါ။ Lock out ဖြစ်သွားရင် provider console ကနေ ပြန်ဝင်ပြီး config ပြင်ပါ — lab မှာ ဒါကြုံဖူးတာက သင်ခန်းစာပဲ။

### Step 6 — Install fail2ban
```bash
sudo apt install fail2ban -y
sudo fail2ban-client status sshd
sudo grep 'Failed password' /var/log/auth.log | tail -5
```

### Step 7 — Commit Your Checklist
ကိုယ့် hardening checklist ကို ကိုယ့်စကားနဲ့ linux-notes repo ထဲ ရေးပြီး commit + push လုပ်ပါ။ နောက်တစ်ခါ fresh VPS တင်တိုင်း ဒီ checklist ကို ဖွင့်ပြီး အစဉ်လိုက် လုပ်ရမယ် — မှတ်ဉာဏ်ကို မယုံဘဲ checklist ကို ယုံပါ။
```bash
git add .
git commit -m "week 12 hardening checklist"
git push
```

---

## Exam Cases
> Case 1: SSH login ကို တစ်ယောက်ယောက် အကြိမ်ကြိမ် ကြိုးစားနေတယ်။ ဘယ်လို သိပြီး ဘယ်လို ကာကွယ်မလဲ။

ဘယ် log file မှာ Failed password ကြောင်းတွေ ကြည့်ရမလဲ စဉ်းစားပါ။ ဒါက ပစ်မှတ်ထားတဲ့ တိုက်ခိုက်မှုလား၊ internet ပေါ်က server တိုင်း ကြုံရတာလား စဉ်းစားပါ။ ကာကွယ်မှု သုံးထပ် — key-only၊ password ပိတ်၊ fail2ban — အစဉ်လိုက် ဘယ်လို လုပ်မလဲ၊ lock out မဖြစ်အောင် ဘာတွေ အရင်စမ်းမလဲ စဉ်းစားပါ။

> Case 2: apt upgrade လုပ်ပြီးနောက် website က မတက်တော့ဘူး။ ဘာတွေ အစဉ်လိုက် စစ်မလဲ၊ နောက်တစ်ခါ မဖြစ်အောင် update routine ကို ဘယ်လို ပြင်မလဲ။

Service status နဲ့ log ကို အရင် ကြည့်ပုံ စဉ်းစားပါ။ Config file အဟောင်း/အသစ် ရွေးချယ်မှုက ပြဿနာ ဖြစ်နိုင်လား စဉ်းစားပါ။ နောက်တစ်ခါအတွက် dry-run၊ backup၊ maintenance window တို့ကို ဘယ်လို ထည့်မလဲ စဉ်းစားပါ။

> Case 3: TLS certificate က သက်တမ်း ကျန်သေးပေမယ့် browser က expired လို့ ပြနေတယ်။ ဘာကို အရင် စစ်မလဲ။

Certificate ကိုယ်တိုင် မှားတာလား၊ server နာရီ မှားတာလား ခွဲခြားပုံ စဉ်းစားပါ။ timedatectl မှာ ဘယ်ကြောင်းကို ကြည့်ရမလဲ၊ NTP က ဘာကြောင့် ရပ်နေနိုင်လဲ စဉ်းစားပါ။

---

## Cheat Sheet
```bash
sudo apt update                          # စာရင်းပဲ အသစ်ယူ (install မလုပ်)
apt list --upgradable                    # ဘာတွေ ပြောင်းမလဲ ကြည့်
sudo apt upgrade --dry-run               # တကယ် မတင်ဘဲ စမ်းပြ
sudo apt upgrade -y                      # တကယ် update လုပ်
ls /var/run/reboot-required              # reboot လိုလား စစ်
sudo apt install unattended-upgrades -y  # auto security patch တင်
sudo dpkg-reconfigure -plow unattended-upgrades   # ဖွင့်ပါ (Yes ရွေး)
cat /etc/apt/apt.conf.d/20auto-upgrades  # "1" နှစ်ကြောင်း ရှိရမယ်
timedatectl                              # NTP synchronized: yes ဖြစ်ရမယ်
sudo timedatectl set-ntp true            # NTP ဖွင့်
date -u                                  # UTC အချိန်
sudo sshd -t                             # SSH config syntax စစ် (restart မလုပ်ခင်)
sudo systemctl restart ssh               # SSH restart (session မပိတ်နဲ့!)
sudo apt install fail2ban -y             # fail2ban တင်
sudo fail2ban-client status sshd         # ban ထားတဲ့ IP တွေ
sudo grep 'Failed password' /var/log/auth.log | tail -5   # brute force ကြိုးစားမှုတွေ
```
- Update = စာရင်းအသစ်၊ upgrade = တကယ်တင်။ အစဉ်က update အရင်
- Security patch က autopilot (unattended-upgrades)၊ reboot က ကိုယ်တိုင် အချိန်ရွေးပြီး လုပ်
- အချိန်မှန်မှု — `timedatectl` မှာ **synchronized: yes** ဖြစ်ရမယ်
- Hardening သုံးထပ် — key-only၊ password ပိတ်၊ fail2ban
- **Key login အရင်စမ်း၊ session မပိတ်နဲ့၊ `sshd -t` အရင် run** — lock out ကာကွယ်နည်း
