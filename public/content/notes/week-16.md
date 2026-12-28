# Week 16 Notes — Bash Scripts + Cron Automation
12–18 Apr 2027 · Docker & Automation

## Goal
ထပ်ခါထပ်ခါ လုပ်ရတဲ့ အလုပ်ကို script ရေးခိုင်းတတ်အောင် သင်မယ်။ အပတ်ကုန်ရင် — ✅ bash script ရေးတတ်၊ ✅ cron schedule ရေးတတ်၊ ✅ GitHub Actions စသုံးတတ်။

> ⚠️ Safety rule — **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ တကယ့် token/secret ကို lab script ထဲ လုံးဝ မထည့်ရ။ Private repo Actions minute ကိုလည်း သတိထားပါ။

---

## Lesson 1 — Bash Basics: Variables, Quoting, Executable Scripts

### Theory: What a Script Is
Terminal မှာ တစ်ခုချင်း ရိုက်နေတဲ့ command တွေကို file ထဲ ရေးထားပြီး တစ်ချက်တည်း run လို့ရအောင် လုပ်ထားတာ။ ထပ်ခါထပ်ခါ လုပ်ရတဲ့ အလုပ်တိုင်းက script ဖြစ်သင့်တယ် — လူက မေ့တတ်တယ်၊ အစဉ် မှားတတ်တယ်၊ script က မမှားဘူး။

### Theory: Shebang and Executable
- ပထမဆုံးကြောင်း `#!/bin/bash` (**shebang**) — "ဒီ file ကို bash နဲ့ run ပါ" လို့ OS ကို ပြောတာ။
- `chmod +x script.sh` နဲ့ executable လုပ်ရတယ် (Week 4 permissions)။
- `./script.sh` လို့ run ရတယ် — `./` က လက်ရှိ folder ထဲက file လို့ အတိအကျ ညွှန်းတာ (လုံခြုံရေးအတွက် လက်ရှိ folder က PATH ထဲ မပါဘူး)။

### Theory: Variables and Quoting
```bash
name="William"
echo "Hello, $name"
today=$(date +%F)
echo $today
```
- **= ရဲ့ ဘေးမှာ space မပါရ** — `name = "William"` ဆိုရင် error (bash က command လို့ ထင်သွားတာ)။
- Variable သုံးတဲ့အခါ **double quote နဲ့ ဝိုင်းပါ** — `"$name"`။ Quote မပါရင် space ပါတဲ့ တန်ဖိုးက စကားလုံး အများကြီး ကွဲသွားပြီး bug ဖြစ်တယ်။ Bash bug အဖြစ်အများဆုံးပဲ။
- `today=$(date +%F)` — command output ကို variable ထဲ ထည့်တာ။ Backup file နာမည်မှာ ရက်စွဲ ထည့်ဖို့ သုံးမယ်။
- `$1`, `$2` က script ကို ပေးလိုက်တဲ့ argument တွေ — `./backup.sh /etc/nginx` ဆိုရင် `$1` က `/etc/nginx`။

### Commands: First Script
```bash
nano hello.sh
# #!/bin/bash
# echo "Hello, $USER"
chmod +x hello.sh
./hello.sh
name="William" && echo "Hello, $name"
today=$(date +%F) && echo $today
```
Script ရေးတဲ့ အလေ့အကျင့်ကောင်း — ၁) အပေါ်မှာ comment နဲ့ ဘာလုပ်လဲ ရေး (`#`)၊ ၂) variable နာမည် ရှင်းရှင်းပေး၊ ၃) အသေးဆုံး version အရင် စမ်း၊ ပြီးမှ ဖြည်းဖြည်း ထည့်၊ ၄) `rm` ပါရင် အထူး သတိထား — variable အလွတ်ဖြစ်နေရင် `rm -rf /` လို ဒုက္ခ ဖြစ်နိုင်တယ်။

Real life case — admin က backup command တွေကို နေ့တိုင်း လက်နဲ့ ရိုက်နေတယ်။ တစ်ရက် မေ့သွားပြီး အဲဒီနေ့မှာပဲ server ပြဿနာ ဖြစ်တယ်။ Script + cron နဲ့ အလိုအလျောက် run ခိုင်းထားရင် မေ့စရာ မရှိတော့ဘူး။

---

## Lesson 2 — Decisions and Loops: if, for, Exit Codes

### Theory: Exit Codes
Command တိုင်းက ပြီးသွားရင် နံပါတ်တစ်ခု ပြန်ပေးတယ် — **0 = အောင်မြင်တယ်၊ 0 မဟုတ်တာ = ပျက်တယ်**။ `$?` က နောက်ဆုံး command ရဲ့ exit code။ `&&` (အောင်မြင်မှ ဆက်လုပ်) နဲ့ `||` (ပျက်မှ ဆက်လုပ်) က ဒီအပေါ် အလုပ်လုပ်တာ။

```bash
ls /nonexistent; echo $?    # 0 မဟုတ်တဲ့ နံပါတ် ထွက်မယ်
```
`$?` ကို တခြား command run ပြီးမှ ကြည့်ရင် အဲဒီ command ရဲ့ code ဖြစ်သွားမယ် — ချက်ချင်း ကြည့်ရတယ်။

### Theory: if and for
```bash
if [ -f /etc/hosts ]; then echo "exists"; fi
for f in a.txt b.txt c.txt; do echo "File: $f"; done
```
- `-f` file ရှိလား၊ `-d` folder ရှိလား၊ `-z "$var"` variable အလွတ်လား။
- `[` ရဲ့ ဘေးမှာ **space ပါရမယ်** — `[-f file]` ဆိုရင် error။ Bash မှာ အမှားအများဆုံး နေရာ။
- Loop ထဲက variable ကို quote နဲ့ ဝိုင်းဖို့ မမေ့ပါနဲ့။ `do`/`done` မေ့ရင် bash က ဆက်စောင့်နေမယ် — Ctrl+C နဲ့ ရပ်။

### Theory: set -euo pipefail
Script အပေါ်ပိုင်းမှာ ဒီတစ်ကြောင်း ထည့်ထားပါ —
```bash
#!/bin/bash
set -euo pipefail
```
- `-e` — command တစ်ခု ပျက်ရင် script တန်းရပ်တယ် (ပျက်နေတာကို ဆက်မလုပ်ဘူး)။
- `-u` — မသတ်မှတ်ထားတဲ့ variable သုံးရင် error ပြတယ် (စာလုံးပေါင်း မှားတာ ဖမ်းမိတယ်)။
- `pipefail` — pipe ထဲက တစ်ခု ပျက်ရင် တစ်ခုလုံး ပျက်တယ်လို့ သတ်မှတ်တယ်။

Production script တိုင်းမှာ ထည့်သင့်တဲ့ တစ်ကြောင်းပဲ။

### Theory: Error Handling
Script ပျက်ရင် ဘာဖြစ်ခဲ့လဲ သိရအောင် message ထုတ်ပါ —
```bash
echo "Backup failed" >&2    # error output ဘက် ပို့
exit 1                      # ပျက်တယ်လို့ အသိပေးပြီး ထွက်
```
Cron script ဆိုရင် log ထဲ ရေးထားမှ နောက်မှ စစ်လို့ရမယ်။ **တိတ်တိတ်လေး ပျက်နေတဲ့ script က အန္တရာယ်အရှိဆုံးပဲ** — Week 13 backup case လိုပဲ။

Real life case — backup script က disk ပြည့်လို့ ပျက်သွားပေမယ့် "Backup done" လို့ လိမ်ပြောနေတယ် (exit code မစစ်လို့)။ `set -e` ပါခဲ့ရင် ပျက်တာနဲ့ တန်းရပ်ပြီး log မှာ error မြင်ရမှာ။ Script က အောင်မြင်တယ်လို့ ပြောတိုင်း မယုံပါနဲ့ — exit code နဲ့ log ကို စစ်ပါ။

---

## Lesson 3 — Cron: Scheduling Jobs by the Clock

### Theory: What Cron Is
သတ်မှတ်ထားတဲ့ အချိန်မှာ command/script ကို အလိုအလျောက် run ပေးတဲ့ စနစ်။ Backup နေ့တိုင်း ည ၂ နာရီ၊ log ရှင်းတာ အပတ်စဉ်၊ DNS update ၅ မိနစ်တစ်ခါ — ဒါတွေက cron အလုပ်တွေ။

### Theory: The Five Numbers
```
minute hour day-of-month month day-of-week command
```
| Schedule | အဓိပ္ပာယ် |
|---|---|
| `0 2 * * *` | နေ့တိုင်း ည ၂:၀၀ |
| `*/5 * * * *` | ၅ မိနစ်တစ်ခါ |
| `0 3 * * 0` | တနင်္ဂနွေ မနက် ၃:၀၀ |
| `30 4 1 * *` | လတိုင်း ၁ ရက်နေ့ မနက် ၄:၃၀ |

`*` က "တိုင်း" (every)။ အစဉ်ကို မှတ်ပါ — **မိနစ်၊ နာရီ၊ ရက်၊ လ၊ ရက်သတ္တပတ်နေ့**။ `2 0 * * *` က ည ၂ နာရီ မဟုတ်ဘူး၊ မနက် ၀:၀၂ ပဲ။

### Theory: Cron's Limited Environment
Cron က run တဲ့ script က terminal ကနေ run တာနဲ့ မတူဘူး —
- PATH က အကန့်အသတ် ရှိတယ် (command တွေ မတွေ့တတ်ဘူး)။
- လက်ရှိ folder က home folder ဖြစ်တယ်။
- Env variable တွေ မပါဘူး။

> ဒါကြောင့် cron script ထဲမှာ **absolute path သုံးပါ**။ "Terminal မှာ ရတယ်၊ cron မှာ မရဘူး" ရဲ့ အကြောင်းရင်း အများစုက ဒါပဲ။

### Theory: Always Log
```
0 2 * * * /home/user/backup.sh >> /home/user/backup.log 2>&1
```
`>>` က log file နောက်မှာ ထပ်ထည့်၊ `2>&1` က error ကိုပါ အဲဒီ file ထဲ ပို့။ Log မထားရင် job ပျက်နေတာ သိစရာ နည်းလမ်း မရှိဘူး။

### Theory: Rewriting a Custom DNS Job
Dynamic DNS update script ပုံစံ — လက်ရှိ public IP ကို ယူ (`curl -s https://api.ipify.org` လို service ကနေ)၊ DNS provider API ကို token နဲ့ update လုပ်၊ ရလဒ်ကို log ထဲ ရေး။ Token က **secret** — script ထဲ တိုက်ရိုက် မရေးဘဲ env file ကနေ ဖတ်ပါ (Week 14)၊ script ကို `chmod 700` လုပ်ထားပါ။ Cron နဲ့ ၅ မိနစ်တစ်ခါ run ခိုင်းထားရင် IP ပြောင်းတိုင်း DNS က အလိုအလျောက် လိုက်ပြောင်းတယ်။ ဒီအပတ်မှာ ပုံစံကို နားလည်ရုံပဲ — တကယ့် token ကို lab script ထဲ လုံးဝ မထည့်ပါနဲ့။

### Commands: View, Edit, Verify
```bash
crontab -l                 # schedule စာရင်း (မရှိသေးရင် no crontab)
crontab -e                 # editor နဲ့ ပြင် (ပထမအကြိမ် nano ရွေး)
systemctl status cron      # cron service run နေလား (distro အလိုက် crond)
tail -20 ~/backup.log      # job အောင်မြင်လား log စစ်
```
Schedule ပုံစံ မှားရင် save လုပ်တဲ့အခါ error ပြပြီး ပြင်ခိုင်းမယ်။

Real life case — backup cron job က ၃ လ run မနေဘူး၊ error လည်း မပြဘူး။ Script path က relative path ဖြစ်နေပြီး cron ရဲ့ လက်ရှိ folder က မတူလို့ file မတွေ့တာ၊ log လည်း မထားလို့ ဘယ်သူမှ မသိတာ။ Absolute path + log ထားခဲ့ရင် ပထမနေ့မှာပဲ သိမှာ။

---

## Lesson 4 — GitHub Actions Intro: Automation on Every Push

### Theory: What Actions Is
GitHub repo ထဲ code push လုပ်တိုင်း (ဒါမှမဟုတ် schedule အတိုင်း) အလိုအလျောက် အလုပ်လုပ်ပေးတဲ့ စနစ်။ Test/build/deploy ကို GitHub ရဲ့ server (**runner**) ပေါ်မှာ run ပေးတယ် — ကိုယ့်စက် မလိုဘူး။ Learning website က push လုပ်ရင် auto-deploy ဖြစ်နေတာက ဒီအယူအဆပဲ။

### Theory: The Workflow File
Repo ထဲက `.github/workflows/` folder ထဲမှာ YAML file တစ်ခု —
```yaml
name: Hello
on: push
jobs:
  say-hello:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: echo "Hello from GitHub Actions"
```
- `on: push` — ဘယ်အချိန် run မလဲ။
- `runs-on: ubuntu-latest` — ဘယ် runner ပေါ်မှာ။
- `uses: actions/checkout@v4` — code ကို ချယူ။ `run:` — command run။
- YAML indent က compose လိုပဲ space ၂ ခု၊ tab မသုံးရ။

### Theory: Secrets and Cost
- Token လိုရင် repo Settings → Secrets ထဲ ထည့်ပြီး `${{ secrets.MY_TOKEN }}` လို့ သုံး။ **Workflow file ထဲ secret တိုက်ရိုက် လုံးဝ မရေးရ** (Week 14)။
- Public repo အတွက် အခမဲ့ အများကြီး ရတယ်၊ private repo အတွက် လစဉ် အခမဲ့ minute အကန့်အသတ် ရှိပြီး ကျော်ရင် ပိုက်ဆံ ကောက်နိုင်တယ်။ Loop အဆုံးမရှိ မလုပ်ပါနဲ့၊ schedule အရမ်းစိပ်စိပ် မထားပါနဲ့။
- စမ်းသပ်ဖို့က linux-notes repo မှာ echo တစ်ကြောင်းတည်းနဲ့ စပါ — minute မကုန်သလောက်ပဲ။

### Theory: Cron vs Actions
| | Cron | GitHub Actions |
|---|---|---|
| ဘယ်မှာ run လဲ | ကိုယ့် server ပေါ် | GitHub server ပေါ် |
| Server ကျရင် | Job လည်း ကျ | ဆက် run နေမယ် |
| သင့်တော်တာ | Backup လို server data အလုပ် | Code test/build/deploy၊ uptime check |

### Commands: Create and Push a Workflow
```bash
# ကိုယ့်စက် repo folder ထဲမှာ:
mkdir -p .github/workflows
nano .github/workflows/hello.yml
git add .github/workflows/hello.yml
git commit -m "add hello workflow"
git push
# ပြီးရင် GitHub website ရဲ့ Actions tab မှာ run နေတာ ကြည့်
```
Push မလုပ်ရင် workflow က မ� run ဘူး — file က ကိုယ့်စက်မှာပဲ ရှိနေသေးတာ။ YAML indent မှားရင် Actions tab မှာ error ပြမယ်။

Real life case — code push လုပ်တိုင်း test ကို လက်နဲ့ run နေတယ်၊ တစ်ခါမေ့ပြီး bug ပါတဲ့ code က production ရောက်သွားတယ်။ Actions နဲ့ push တိုင်း test အလိုအလျောက် run ခိုင်းထားရင် bug က push လုပ်တာနဲ့ တန်းပေါ်တယ်။

---

## Lesson 5 — Guided Lab: A Daily Backup Script on Cron
**Lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ။** Week 13 backup + ဒီအပတ် script/cron ပေါင်းမယ်။

> စည်းကမ်း — **cron ထဲ မထည့်ခင် script ကို လက်နဲ့ အရင် run ပြီး အောင်မြင်တာ အတည်ပြုပါ။** လက်နဲ့ မရတဲ့ script က cron မှာလည်း မရဘူး၊ ဒါပေမယ့် cron မှာ error မြင်ရခက်တယ်။

### Step 1 — Write the Backup Script
```bash
ssh root@203.0.113.10   # ဥပမာ IP
hostname                # lab ဟုတ်လား အတည်ပြု
nano ~/backup.sh
```
```bash
#!/bin/bash
set -euo pipefail
today=$(date +%F)
mkdir -p "$HOME/backups"
tar -czf "$HOME/backups/test-data-$today.tar.gz" "$HOME/test-data"
echo "$(date '+%F %T') backup done: test-data-$today.tar.gz" >> "$HOME/backup.log"
find "$HOME/backups" -name 'test-data-*.tar.gz' -mtime +7 -delete
```
- Path အကုန် absolute/`$HOME` သုံးထားတာ သတိထားပါ — cron အတွက် လိုတယ်။
- `find ... -mtime +7 -delete` က ၇ ရက်ထက် ဟောင်းတဲ့ backup ရှင်းတာ — **path မှားရင် တခြားဟာ ဖျက်မိမယ်**၊ အထူး သတိထား။
- `~/test-data` မရှိရင် Week 13 lab အတိုင်း အရင် ဆောက်ပါ။

### Step 2 — Test by Hand First
```bash
chmod +x ~/backup.sh
~/backup.sh
ls -lh ~/backups/
tail ~/backup.log
```
Error ပြရင် cron ထဲ မထည့်သေးဘဲ အရင် ပြင်ပါ။

### Step 3 — Test Cron With a Near Time
```bash
crontab -e
# အရင် ၂ မိနစ်အတွင်း run မယ့် အချိန်နဲ့ စမ်း (ဥပမာ အခု 14:30 ဆိုရင်):
# 32 14 * * * /root/backup.sh >> /root/backup.log 2>&1
tail -f ~/backup.log    # Ctrl+C နဲ့ ထွက်
```
Path က ကိုယ့် home အလိုက် ပြင်ပါ (`echo $HOME` နဲ့ စစ်)။ ဘာမှ မပေါ်ရင် schedule အချိန်၊ path၊ cron service ကို အစဉ်လိုက် စစ်ပါ။

### Step 4 — Set the Real Schedule
စမ်းတာ အောင်မြင်ရင် schedule ကို နေ့တိုင်း ည ၂:၀၀ ကို ပြင်ပါ —
```
0 2 * * * /root/backup.sh >> /root/backup.log 2>&1
```
```bash
crontab -l    # အတည်ပြု
```

### Step 5 — Actions Hello and Commit
linux-notes repo မှာ hello workflow စမ်းပြီး Actions tab မှာ အောင်မြင်တာ ကြည့်ပါ။ Script ကို (secret မပါ) repo ထဲ ထည့်ပြီး မှတ်တမ်းနဲ့အတူ commit + push လုပ်ပါ။
```bash
git add .
git commit -m "week 16 backup script and cron"
git push
```

---

## Exam Cases
> Case 1: cron job က run မနေဘူး၊ error လည်း မပြဘူး။ ဘယ်မှာ စစ်မလဲ။

Cron service run နေလား၊ schedule ပုံစံ မှန်လား၊ script path က absolute လား၊ log ထားထားလား ဆိုတဲ့ အစဉ်ကို စဉ်းစားပါ။ Log မရှိရင် ဘာကြောင့် တိတ်တိတ်လေး ပျက်နေလဲ ရှင်းပြပါ။

> Case 2: script က terminal မှာ ကောင်းကောင်း ရတယ်၊ cron က run ရင် ပျက်တယ်။ အကြောင်းရင်း ဘာတွေ ဖြစ်နိုင်လဲ။

PATH၊ လက်ရှိ folder၊ env variable ကွာခြားချက်တွေကို စဉ်းစားပါ။ Absolute path သုံးတာ၊ script အပေါ်မှာ PATH သတ်မှတ်တာ စတဲ့ ဖြေရှင်းနည်းတွေ စဉ်းစားပါ။

> Case 3: GitHub Actions workflow က push တိုင်း ပျက်နေတယ်၊ ဒါပေမယ့် code က ကိုယ့်စက်မှာ ရတယ်။ ဘာတွေ စစ်မလဲ။

Actions tab ရဲ့ log ကို အရင် ကြည့်ပုံ စဉ်းစားပါ။ YAML indent၊ runner ပတ်ဝန်းကျင် ကွာခြားချက်၊ secret မထည့်ထားတာ စတာတွေ စဉ်းစားပါ။

---

## Cheat Sheet
```bash
#!/bin/bash                              # shebang — script ပထမကြောင်း
set -euo pipefail                        # ပျက်ရင် တန်းရပ်၊ variable မှားရင် error
chmod +x hello.sh                        # executable လုပ်
./hello.sh                               # script run (./ လိုတယ်)
name="William"                           # variable (space မပါ!)
echo "Hello, $name"                      # quote နဲ့ သုံး
today=$(date +%F)                        # command output ကို variable ထဲ ထည့်
echo $?                                  # exit code (0=အောင်မြင်)
if [ -f /etc/hosts ]; then echo "exists"; fi   # [ ဘေးမှာ space ပါရမယ်
for f in a.txt b.txt; do echo "$f"; done       # loop
crontab -l                               # cron schedule စာရင်း
crontab -e                               # cron schedule ပြင်
0 2 * * * /root/backup.sh >> /root/backup.log 2>&1   # နေ့တိုင်း ည ၂:၀၀ + log
*/5 * * * *                              # ၅ မိနစ်တစ်ခါ
systemctl status cron                    # cron service အခြေအနေ
tail -20 ~/backup.log                    # job log စစ်
```
- Cron schedule အစဉ် — **မိနစ်၊ နာရီ၊ ရက်၊ လ၊ ရက်သတ္တပတ်နေ့**
- Cron မှာ **absolute path + log** အမြဲ ထားပါ
- Script ကို လက်နဲ့ အရင် စမ်း၊ ပြီးမှ အချိန်နီးနီးနဲ့ cron စမ်း၊ ပြီးမှ တကယ့် schedule ထား
- Secret ကို script/workflow file ထဲ လုံးဝ မရေးရ — env/Secrets ကနေ ဖတ်

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Programming Mental Models — Beyond Syntax](#/deep/programming-mental-models)** — Syntax တတ်တာက အစပဲ ရှိသေးတယ် — semantics နဲ့ pragmatics ထိ ရောက်မှ language ကို တကယ်ပိုင်တာပါ။ Chauffeur knowledge နဲ့ real knowledge ကွာခြားချက်ကို ဒီမှာ ဖတ်ပါ။
