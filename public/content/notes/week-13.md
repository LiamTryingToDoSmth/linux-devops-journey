# Week 13 Notes — Monitoring + Backup
22–28 Mar 2027 · Docker & Automation

## Goal
ပြဿနာ မဖြစ်ခင် သိအောင်၊ ဖြစ်ရင် ပြန်ဆယ်လို့ရအောင် သင်မယ်။ အပတ်ကုန်ရင် — ✅ monitoring တင်တတ်၊ ✅ graph ဖတ်တတ်၊ ✅ backup/restore လုပ်တတ်။

> ⚠️ Safety rule — **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ Monitoring panel ကို internet ဘက် လုံးဝ မဖွင့်ရ — SSH tunnel နဲ့ပဲ ကြည့်ပါ။ Restore ကို စမ်းတဲ့နေရာမှာပဲ စမ်းပါ၊ တကယ့် config ကို မထိရ။

---

## Lesson 1 — Monitoring Panel: Seeing Your Server's Health

### Theory: What Monitoring Gives You
**Monitoring** က CPU/RAM/disk/network အခြေအနေကို အချိန်နဲ့အမျှ မှတ်တမ်းတင်ပြီး graph နဲ့ ပြပေးတဲ့ စနစ်။ `top` က အခုလက်ရှိကိုပဲ ပြတယ်၊ monitoring က **မနေ့ညက ဘာဖြစ်ခဲ့လဲ** ဆိုတာကိုပါ ပြတယ်။

> **Baseline** — server ရဲ့ ပုံမှန်အခြေအနေကို သိမှ ပုံမှန်မဟုတ်တာကို မြင်တယ်။ Monitoring ကို ပြဿနာ မဖြစ်ခင် တင်ထားရတာ ဒါကြောင့်ပဲ — ဖြစ်ပြီးမှ တင်ရင် နှိုင်းစရာ baseline မရှိဘူး။

### Theory: Choosing a Tool
- **Netdata** — တင်ရလွယ်၊ graph အသေးစိတ်၊ ဒါပေမယ့် RAM စားတယ် (100–200MB)။ $1 lab VPS မှာ သတိထားရမယ်၊ lab ပြီးရင် ပြန်ဖြုတ်လို့ရတယ်။
- **Uptime Kuma** — website/service တက်နေလား စစ်တဲ့ tool (up/down + alert)၊ Docker နဲ့ တင်တာ များတယ်။ Docker က Week 15 မှ သင်မယ် — အဲဒီအခါမှ ပြန်တင်မယ်။

### Theory: Never Expose the Panel
> ⚠️ Panel port (Netdata ဆိုရင် 19999) ကို public ဖွင့်ထားရင် server အချက်အလက် အကုန်လုံးကို လူတိုင်း မြင်ရတယ်။ မှန်တဲ့နည်းက — panel ကို **localhost မှာပဲ** နားထောင်ခိုင်းပြီး ကိုယ့်စက်ကနေ **SSH tunnel** နဲ့ ဝင်ကြည့်တာ။

### Commands: Install and Tunnel In
```bash
# lab server ပေါ်မှာ:
sudo apt update && sudo apt install netdata -y
systemctl status netdata                 # Active: active (running) ဖြစ်ရမယ်
ss -tlnp | grep 19999                    # 127.0.0.1 ဆိုရင် လုံခြုံ၊ 0.0.0.0 ဆိုရင် အန္တရာယ်

# ကိုယ့်စက် (own computer) ပေါ်မှာ:
ssh -L 19999:localhost:19999 root@203.0.113.10   # ဥပမာ IP
# ပြီးရင် browser မှာ http://localhost:19999 ဖွင့်ကြည့်
```
- `Address already in use` ဆိုရင် ကိုယ့်စက် port ပြောင်းသုံးပါ — `ssh -L 19998:localhost:19999 ...`။
- RAM အရမ်းနည်းတဲ့ lab မှာ Netdata က နှေးစေရင် lab ပြီးရင် `sudo apt remove netdata` နဲ့ ပြန်ဖြုတ်ပါ။

Real life case — VPN user တွေ ညနေတိုင်း လိုင်းနှေးတယ်လို့ ပြောတယ်။ Graph ကြည့်တော့ ညနေ ၇ နာရီတိုင်း CPU 100%၊ network အပြည့် — user အများဆုံးအချိန်မှာ server က မနိုင်တာ။ Graph မရှိရင် ခံစားချက်နဲ့ပဲ ခန့်မှန်းနေရမယ်။

---

## Lesson 2 — Reading Graphs: CPU, RAM, Disk, Network

### Theory: CPU Graph
CPU က 100% နားမှာ **ကြာကြာ** ရှိနေရင် server က မနိုင်တော့တာ (saturation)။ ခဏတက်ပြီး ပြန်ကျတာက ပုံမှန်။ ကြည့်ရမှာက — ဘယ်လောက် ကြာကြာ မြင့်နေလဲ၊ ဘယ်အချိန်မှာ တက်လဲ။ နေ့တိုင်း အချိန်တူ တက်ရင် cron job ဒါမှမဟုတ် user အများဆုံးအချိန် ဖြစ်နိုင်တယ်။ Load average ကို core အရေအတွက်နဲ့ နှိုင်းဖတ်ပါ (Week 5)။

### Theory: RAM Graph
- RAM က တဖြည်းဖြည်း တက်လာပြီး ပြန်မကျရင် **memory leak** ဖြစ်နိုင်တယ်။
- Swap သုံးတာ တက်လာရင် RAM မလောက်တော့တဲ့ လက္ခဏာ — OOM killer လာနိုင်တယ် (Week 5)။
- Cache ကြောင့် RAM ပြည့်သလို မြင်ရတာက ပုံမှန် — **available** ကို ကြည့်ပါ။

### Theory: Disk Graph (Two Kinds)
1. **Disk space** — 80% ကျော်ရင် သတိထား၊ 100% ပြည့်ရင် log/database ရေးမရတော့ဘဲ service တွေ ရပ်ကုန်တယ်။ Log file ကြီးလာတာက အဖြစ်အများဆုံး အကြောင်းရင်း။
2. **Disk I/O** — I/O wait မြင့်ရင် disk က bottleneck ဖြစ်နေတာ။

### Theory: Network Graph
အဝင် (inbound) နဲ့ အထွက် (outbound) traffic။ VPN server ဆိုရင် user များတဲ့အချိန် တက်တာ ပုံမှန်။ ရုတ်တရက် အများကြီး တက်လာရင် — user များလာတာလား၊ တိုက်ခိုက်ခံနေရတာလား (DDoS)၊ အလွဲသုံးခံနေရတာလား စစ်ရမယ်။ Bandwidth limit ရှိရင် bill ကိုပါ ထိတယ်။

> Graph ဖတ်တဲ့ စည်းကမ်း — တစ်ခုတည်းကို မကြည့်ဘဲ **ဆက်စပ်ကြည့်ပါ**။ CPU တက် + network တက် = user များလာတာ။ CPU တက် + network မတက် = server အတွင်း program ပြဿနာ။ ပြဿနာ စတဲ့အချိန်မှာ ဘာပြောင်းသွားလဲ ဆိုတာက အဖြေရဲ့ တစ်ဝက်ပဲ။

```bash
df -h                    # disk space (Use% 80% ကျော်ရင် သတိထား)
sudo du -sh /var/log     # log folder အရွယ်အစား
free -h                  # RAM/swap — available ကို ကြည့်
uptime                   # load average (nproc နဲ့ တွဲကြည့်)
```

Real life case — server က တစ်ပတ်လောက် တဖြည်းဖြည်း နှေးလာတယ်။ Graph မှာ RAM က နေ့တိုင်း နည်းနည်းစီ တက်လာပြီး swap စသုံးနေပြီ — memory leak ပဲ။ Restart က ရေတို၊ program update/fix က ရေရှည်။

---

## Lesson 3 — Alerts: Knowing Before Your Users Do

### Theory: The Point of Alerts
**Alert** က အခြေအနေတစ်ခု threshold (သတ်မှတ်တန်ဖိုး) ကျော်ရင် ကိုယ့်ဆီ အသိပေးပို့တဲ့ စနစ်။ ရည်ရွယ်ချက်က **user တွေ မပြောခင် ကိုယ် အရင်သိဖို့**။

### Theory: Setting Thresholds Without Alert Fatigue
- Threshold အရမ်းနိမ့်ရင် alert အများကြီး လာပြီး လူက လျစ်လျူရှုသွားတယ် (**alert fatigue**) — တကယ့် ပြဿနာကိုပါ လွတ်သွားမယ်။
- Threshold အရမ်းမြင့်ရင် ပြဿနာ ကြီးမှ သိတယ်။
- ဥပမာ — disk 80% မှာ alert (ရှင်းဖို့ အချိန်ရသေး)၊ CPU 90% ကျော်ပြီး **၅ မိနစ်ကြာမှ** alert (ခဏတက်တာကို မပို့)။
- **ကြာချိန် ထည့်စဉ်းစားပါ** — ခဏတာ တက်တာနဲ့ ကြာကြာ မြင့်နေတာ မတူဘူး။

### Theory: Uptime Checks Must Be External
အပြင်ကနေ website/service ကို ပုံမှန် စစ်ပြီး မတုံ့ပြန်ရင် alert ပို့တာ။ စစ်တဲ့သူက **server အပြင်မှာ** ရှိရမယ် — server ကိုယ်တိုင် ကျသွားရင် သူ့ကိုယ်သူ alert မပို့နိုင်ဘူး။ Uptime Kuma ကို တခြား server မှာ တင်တာ ဒါမှမဟုတ် external service သုံးတာ ဒီအကြောင်းကြောင့်ပဲ။

### Theory: Where Alerts Go, and Testing Them
Email၊ Telegram bot၊ ကိုယ်အမြဲကြည့်တဲ့ app တစ်ခုခု — **ကိုယ် တကယ် မြင်မယ့်နေရာ** ဖြစ်ရမယ်၊ ပြီးရင် **စမ်းပို့ကြည့်ရမယ်**။ တစ်ခါမှ မစမ်းဖူးတဲ့ alert စနစ်က တကယ့် ပြဿနာမှာ အလုပ်မလုပ်တာကို အဲဒီအချိန်မှ သိရမယ်။ Bot token လို secret တွေကို လုံခြုံအောင် ထားပါ (Week 14) — Git ထဲ မထည့်ရ။

အခြေခံ alert ငါးခု —
1. Website/service down (uptime check)
2. Disk 80% ကျော်
3. RAM/swap အရမ်းမြင့်
4. CPU ကြာကြာ 90% ကျော်
5. TLS certificate သက်တမ်းကုန်ခါနီး (၁၄ ရက် အလို)

```bash
curl -I https://example.com     # website တုံ့ပြန်လား (200=ကောင်း၊ 500=server error)
df -h / | tail -1               # root disk Use%
systemctl is-active nginx        # active / inactive တစ်လုံးတည်း ဖြေ
```

Real life case — threshold အရမ်းနိမ့် ထားမိလို့ တစ်နေ့ကို alert ၅၀ လောက် လာတယ်။ တဖြည်းဖြည်း မကြည့်တော့ဘဲ notification ပိတ်ထားလိုက်တယ်။ တကယ့် disk ပြည့်တဲ့ alert လာတော့ မမြင်ဘဲ server ကျသွားတယ်။ **Alert များလွန်းတာက alert မရှိတာနဲ့ အတူတူပဲ။**

---

## Lesson 4 — Backup and Restore: tar, rsync and the Golden Rule

> **Golden rule — မစမ်းဖူးတဲ့ backup က backup မဟုတ်ဘူး။** Backup file ရှိရုံနဲ့ မလုံလောက်ဘူး — restore လုပ်ကြည့်ပြီး တကယ် ပြန်ရလား စမ်းထားမှ စိတ်ချရတယ်။

### Theory: What to Back Up
Config file တွေ (`/etc` အောက်က ကိုယ်ပြင်ထားတာတွေ)၊ app data၊ database dump၊ certificate တွေ။ OS ကိုယ်တိုင်ကို backup လုပ်စရာ မလိုဘူး (fresh တင်လို့ရတယ်) — **ပြန်ဖန်တီးလို့ မရတာတွေကို** backup လုပ်ရမှာ။ မေးပါ — "ဒီ server မနက်ဖြန် ပျောက်သွားရင် ဘာတွေ ပြန်ရဖို့ လိုလဲ"။

### Theory: tar vs rsync
- **`tar`** — folder ကို ဖိသိပ်ထားတဲ့ file တစ်ခု ဖြစ်သွားတယ်။ File နာမည်မှာ **ရက်စွဲ ထည့်ပါ**။
- **`rsync`** — ပြောင်းသွားတဲ့ file တွေကိုပဲ ကူးတယ်၊ ဒုတိယအကြိမ်ကနေ အရမ်းမြန်တယ်။ Source နောက်က `/` ပါတာ မပါတာ အဓိပ္ပာယ် ကွာတယ်။ `--delete` က destination မှာ ပိုနေတာ ဖျက်ပစ်တယ် — မှားသုံးရင် backup ကိုပါ ဖျက်ပစ်နိုင်လို့ သတိထား။

### Theory: The 3-2-1 Rule
Backup **၃ စုံ**၊ မီဒီယာ **၂ မျိုး**၊ **၁ စုံက တခြားနေရာ** (offsite)။ Server ပေါ်မှာပဲ backup ထားရင် server ပျက်ရင် backup ပါ ပျောက်တယ်။ အနည်းဆုံးတော့ တစ်ခုကို ကိုယ့်စက် ဒါမှမဟုတ် cloud storage ဆီ ကူးထားပါ။ ဟောင်းတဲ့ backup တွေကို ရှင်းဖို့လည်း မမေ့ပါနဲ့ — disk ပြည့်သွားမယ်။

### Commands: Backup, List, Restore-Test, Copy Offsite
```bash
tar -czf ~/nginx-backup-2027-03-22.tar.gz /etc/nginx     # backup လုပ် (c=create z=gzip f=file)
tar -tzf ~/nginx-backup-2027-03-22.tar.gz | head         # အထဲမှာ ဘာပါလဲ စာရင်းကြည့် (t=list)
mkdir -p /tmp/restore-test
tar -xzf ~/nginx-backup-2027-03-22.tar.gz -C /tmp/restore-test   # စမ်းတဲ့နေရာမှာ restore (x=extract)
rsync -av /etc/nginx/ ~/backups/nginx/                   # ပြောင်းတာပဲ ကူး (a=archive v=verbose)
# ကိုယ့်စက်ကနေ offsite copy ချ:
scp root@203.0.113.10:~/nginx-backup-2027-03-22.tar.gz .
```
- `Removing leading /` သတိပေးချက်က ပုံမှန်ပဲ။
- Backup file အရွယ်အစား 0 ဆိုရင် ပျက်နေတာ — ပြန်လုပ်ပါ။
- Restore မလုပ်ခင် `tar -tzf` နဲ့ စာရင်း အရင်ကြည့်တာ အလေ့အကျင့်ကောင်း။

Real life case — server ပျက်ပြီး data ပျောက်သွားတယ်၊ backup ကြည့်တော့ ၃ လဟောင်းနေတယ်။ Backup script က လွန်ခဲ့တဲ့ ၃ လက ပျက်သွားပြီး ဘယ်သူမှ သတိမထားမိဘူး။ သင်ခန်းစာ — backup အောင်မြင်လား alert ထားရမယ်၊ restore ကို ပုံမှန် စမ်းရမယ်။

---

## Lesson 5 — Guided Lab: Panel, Backup and a Real Restore Test
**Lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ။** သုံးပိုင်း — panel တင်၊ backup လုပ်၊ restore စမ်း။

### Step 1 — SSH In and Install the Panel
```bash
ssh root@203.0.113.10   # ဥပမာ IP
hostname                # lab ဟုတ်လား အတည်ပြု
sudo apt update && sudo apt install netdata -y
systemctl status netdata
ss -tlnp | grep 19999   # 127.0.0.1 ပဲ ဖြစ်ရမယ်
```
ကိုယ့်စက်ကနေ SSH tunnel ဖွင့်ပြီး browser မှာ panel ကြည့်ပါ။ Graph တွေကို baseline အဖြစ် မှတ်ထားပါ — ပုံမှန် CPU/RAM/network က ဘယ်လောက်လဲ။

### Step 2 — Make Test Data and Back It Up
```bash
mkdir -p ~/test-data && echo "hello backup" > ~/test-data/note.txt
tar -czf ~/test-backup.tar.gz ~/test-data
ls -lh ~/test-backup.tar.gz
tar -tzf ~/test-backup.tar.gz | head
```
nginx config ရှိရင် အဲဒါကိုပါ backup လုပ်ကြည့်ပါ။ အရေးကြီးတာက **backup → restore → နှိုင်းစစ်** အစဉ်ကို လက်တွေ့ လုပ်ဖူးဖို့ပဲ။

### Step 3 — Restore to a Test Location and Compare
```bash
mkdir -p /tmp/restore-test
tar -xzf ~/test-backup.tar.gz -C /tmp/restore-test
find /tmp/restore-test -name note.txt
diff -r ~/test-data /tmp/restore-test$HOME/test-data   # path ကိုယ့်အလိုက် ပြင်
```
`diff` မှာ ဘာမှ မထွက်ရင် အတူတူပဲ — backup ကောင်းတယ်။ **တကယ့် config ကို လုံးဝ မထိပါနဲ့။**

### Step 4 — Copy One Backup Offsite
```bash
# ကိုယ့်စက်ကနေ:
scp root@203.0.113.10:~/test-backup.tar.gz .
```

### Step 5 — Write Your Backup Plan and Commit
ကိုယ့် backup စာရင်း (ဘာတွေ backup လုပ်မယ်၊ ဘယ်လောက် စိပ်စိပ်၊ ဘယ်မှာ ထားမယ်) နဲ့ alert threshold စာရင်းကို linux-notes repo ထဲ ရေးပြီး commit + push လုပ်ပါ။ တကယ့် notification (Telegram/email) ချိတ်တာကို နောက်ပိုင်းမှာ သီးသန့် လုပ်ပါ — secret token ကို lab config ထဲ မထည့်ပါနဲ့။
```bash
git add .
git commit -m "week 13 monitoring and backup plan"
git push
```

---

## Exam Cases
> Case 1: server ပျက်ပြီး data ပျောက်သွားတယ်၊ backup က ၃ လဟောင်းနေတယ်။ စနစ် ဘယ်လို ပြင်မလဲ။

Backup script က ဘာကြောင့် တိတ်တိတ်လေး ပျက်သွားနိုင်လဲ စဉ်းစားပါ။ Backup အောင်မြင်လား alert ဘယ်လို ထားမလဲ၊ restore ကို ဘယ်လောက် စိပ်စိပ် စမ်းမလဲ၊ 3-2-1 rule ကို ဘယ်လို အသုံးချမလဲ စဉ်းစားပါ။

> Case 2: disk 80% alert လာတယ်၊ ဒါပေမယ့် admin က လျစ်လျူရှုထားလိုက်တယ်။ တစ်ပတ်ကြာတော့ server ကျသွားတယ်။ ဘာတွေ မှားခဲ့လဲ၊ ဘယ်လို ကာကွယ်မလဲ။

Alert fatigue က ဘယ်လို ဖြစ်လာလဲ စဉ်းစားပါ။ Disk ပြည့်ရင် service တွေ ဘာဖြစ်မလဲ၊ log ကြီးလာတာကို ဘယ်လို စစ်ပြီး ရှင်းမလဲ (df/du) စဉ်းစားပါ။

> Case 3: monitoring panel ကို လွယ်အောင် port 19999 public ဖွင့်ထားလိုက်တယ်။ ဘာအန္တရာယ် ရှိလဲ၊ မှန်တဲ့နည်းက ဘာလဲ။

Panel က ဘာ အချက်အလက်တွေ ပြလဲ၊ attacker က အဲဒါကို ဘယ်လို အသုံးချနိုင်လဲ စဉ်းစားပါ။ Localhost + SSH tunnel နည်းကို ရှင်းပြပါ။

---

## Cheat Sheet
```bash
sudo apt install netdata -y              # monitoring panel တင် (lab မှာ)
systemctl status netdata                 # panel service အခြေအနေ
ss -tlnp | grep 19999                    # panel က localhost ပဲလား စစ်
ssh -L 19999:localhost:19999 root@203.0.113.10   # ကိုယ့်စက်ကနေ tunnel ဖွင့်
df -h                                    # disk space (80% ကျော်ရင် သတိထား)
sudo du -sh /var/log                     # log folder အရွယ်အစား
curl -I https://example.com              # website တုံ့ပြန်လား စစ်
systemctl is-active nginx                # service active လား
tar -czf backup-2027-03-22.tar.gz /etc/nginx   # backup လုပ် (ရက်စွဲပါ)
tar -tzf backup-2027-03-22.tar.gz | head       # backup ထဲက စာရင်း ကြည့်
tar -xzf backup-2027-03-22.tar.gz -C /tmp/restore-test  # စမ်းတဲ့နေရာမှာ restore
rsync -av /etc/nginx/ ~/backups/nginx/   # ပြောင်းတာပဲ ကူး
scp root@203.0.113.10:~/backup.tar.gz .  # offsite copy ချ (ကိုယ့်စက်ကနေ)
diff -r ~/test-data /tmp/restore-test$HOME/test-data   # restore နှိုင်းစစ်
```
- **မစမ်းဖူးတဲ့ backup က backup မဟုတ်ဘူး** — restore စမ်းထားမှ စိတ်ချရတယ်
- 3-2-1 rule — ၃ စုံ၊ မီဒီယာ ၂ မျိုး၊ ၁ စုံ offsite
- Panel ကို public လုံးဝ မဖွင့်ရ — localhost + SSH tunnel
- Alert နည်းနည်း တိတိကျကျ — alert fatigue က alert မရှိတာနဲ့ အတူတူပဲ
- Uptime check က server **အပြင်ကနေ** လုပ်ရမယ်

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[DevOps Philosophy — Operate Software with Software](#/deep/devops-philosophy)** — DevOps ရဲ့ အရင်းခံက software ကို software နဲ့ operate လုပ်တာပါ။ SLO/error budget နဲ့ စဉ်းစားရင် 'လုံးဝ မပျက်စေရ' ဆိုတဲ့ မဖြစ်နိုင်တဲ့ ရည်မှန်းချက်အစား တိုင်းတာလို့ရတဲ့ ယုံကြည်မှု ရလာတယ်။
- **[Observability in Depth — Metrics, Logs, Traces](#/deep/observability)** — Average က လိမ်တတ်တယ်၊ percentile က အမှန်ပြောတယ်။ Monitoring ကို အရင်မရှိဘဲ automation လုပ်တာက မျက်စိမှိတ် မောင်းတာနဲ့ တူတယ်။
