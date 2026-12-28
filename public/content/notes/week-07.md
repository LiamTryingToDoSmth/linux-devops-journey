# Week 07 Notes — Logs — Listening to the Server
8–14 Feb 2027 · Services & Networking

## Goal
ဒီအပတ်မှာ server ရဲ့ မှတ်တမ်းစာအုပ် log တွေကို ဖတ်တတ်အောင် သင်မယ်။ အပတ်ကုန်ရင် journalctl နဲ့ service log စစ်ထုတ်တတ်၊ error ကြောင်း ရှာတတ်၊ log rotation က disk မပြည့်အောင် ဘယ်လို ထိန်းလဲ ရှင်းပြတတ်ရမယ်။ Lab server ($1/month lab VPS) မှာပဲ လေ့ကျင့်ပါ — config တမင် မှားအောင် လုပ်တဲ့ lab ပါလို့ production မှာ လုံးဝ မလုပ်ရ။

> Safety rule — ဒီအပတ် lab ကို **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ Production server မှာ စမ်းသပ်မှု လုံးဝ မလုပ်ရ။ Command မရိုက်ခင် ကိုယ် ဘယ် machine ပေါ်မှာ ရှိလဲ (ကိုယ့် computer လား၊ lab server လား) အရင် စစ်ပါ။

---

## Lesson 1 — Where Logs Live: journald and Log Files

**Log** ဆိုတာ server ရဲ့ မှတ်တမ်းစာအုပ်ပဲ — ဘယ်အချိန်မှာ ဘာ ဖြစ်ခဲ့လဲ၊ ဘယ်သူ login ဝင်ခဲ့လဲ၊ ဘာ error တက်ခဲ့လဲ ဆိုတာတွေ အချိန်နဲ့တကွ ရေးထားတယ်။ Service ကျသွားရင်၊ user connect မရရင် ပထမဆုံး ကြည့်ရမယ့်နေရာက log ပဲ။ Log မကြည့်ဘဲ မှန်းပြီး ပြင်တာက အချိန်ဖြုန်းတာပဲ — **အရင် log ဖတ်၊ ပြီးမှ ဆုံးဖြတ်** ဆိုတဲ့ အလေ့အကျင့် ဒီအပတ်မှာ တည်ဆောက်မယ်။

Log နှစ်မျိုး ရှိတယ်။ ပထမက **journald** — systemd ရဲ့ log စနစ်။ Service တွေရဲ့ output (stdout/stderr) ကို systemd က စုပြီး သိမ်းပေးတယ်၊ `journalctl` command နဲ့ ဖတ်ရတယ်။ Week 6 hello service ရဲ့ echo ကြောင်းတွေ journal ထဲ ရောက်သွားတာ မှတ်မိလား — အဲဒါ journald ပဲ။ Journal က binary format နဲ့ သိမ်းတာမို့ file ကို တိုက်ရိုက် cat လုပ်လို့မရဘူး၊ journalctl ကနေပဲ ဖတ်ရတယ်။

ဒုတိယက **log file** တွေ — `/var/log/` အောက်မှာ စာသား file အဖြစ် ရှိတယ်။ ဥပမာ `/var/log/nginx/access.log` (ဘယ်သူ ဘယ် page တောင်းလဲ)၊ `/var/log/nginx/error.log` (nginx error တွေ)၊ `/var/log/auth.log` (SSH login ကြိုးစားမှုတွေ)၊ `/var/log/syslog` (စနစ်တစ်ခုလုံး)။ ဒါတွေကို Week 3 သင်ခဲ့တဲ့ `tail`, `grep`, `less` နဲ့ ဖတ်လို့ရတယ်။

ဘယ်ဟာကို ဘယ်အချိန် ကြည့်မလဲ — service တစ်ခု fail ဖြစ်ရင် အရင် `journalctl -u <service>` (systemd က ဘာပြောလဲ)၊ ပြီးရင် အဲဒီ service ရဲ့ ကိုယ်ပိုင် log file ရှိရင် အဲဒါ (nginx ဆိုရင် error.log)။ နှစ်ခုလုံး ကြည့်တတ်မှ ပြည့်စုံတယ်။ **Prerequisite** — ဒီအပတ် command တွေကို lab server မှာ ရိုက်ရမယ်။ nginx မတင်ထားသေးရင် `sudo apt update && sudo apt install nginx -y` နဲ့ အရင်တင်ပါ (root ဆိုရင် sudo မလို)။

Log ကြောင်းတစ်ကြောင်းကို ဖတ်နည်း — အချိန်၊ server နာမည်၊ program နာမည် + PID၊ ပြီးတော့ message။ ဥပမာ `Feb 08 09:15:01 lab nginx[1234]: ...`။ အချိန်က အရေးအကြီးဆုံးပဲ — ပြဿနာ စတဲ့အချိန်နဲ့ ကိုက်တဲ့ ကြောင်းတွေကို ရှာရတယ်။ User က "ည ၉ နာရီလောက်က ကျတယ်" လို့ ပြောရင် ၉ နာရီ ဝန်းကျင် log ကို အရင် ကြည့်ရတယ်။

### Key Points

- Log = server မှတ်တမ်းစာအုပ်၊ ပြဿနာတိုင်း အရင် log ဖတ်
- journald (journalctl) + /var/log file နှစ်မျိုး
- Service fail ရင် journalctl -u အရင်၊ ပြီးရင် service log file
- Log ကြောင်း = အချိန် + program + message
- ပြဿနာ စတဲ့အချိန်နဲ့ ကိုက်တဲ့ ကြောင်း ရှာ

### Commands Step by Step

```bash
ls -lh /var/log/
sudo tail -20 /var/log/nginx/error.log
journalctl -n 20
```

- `ls -lh /var/log/` — Log file တွေ စာရင်းနဲ့ အရွယ်အစား ပြတယ်။ Expected output: nginx folder, auth.log, syslog စတဲ့ file တွေနဲ့ size တွေ။ Common failure: permission error ပြတဲ့ file တွေ ရှိနိုင်တယ် — sudo နဲ့ ပြန်ရိုက်ပါ။
  Parts: `ls -lh` = အသေးစိတ် + human-readable size · `/var/log/` = log file တွေ နေရာ
- `sudo tail -20 /var/log/nginx/error.log` — nginx error log နောက်ဆုံး ၂၀ ကြောင်း ပြတယ်။ Expected output: အချိန်နဲ့တကွ error/warn ကြောင်းတွေ (ဒါမှမဟုတ် ဘာမှ မရှိ — error မရှိသေးတာ ကောင်းတဲ့ လက္ခဏာ)။ Common failure: `No such file` ဆိုရင် nginx မတင်ထားသေးတာ — apt နဲ့ အရင်တင်ပါ။
  Parts: `sudo` = admin အခွင့် (log ဖတ်ဖို့ လိုတတ်) · `tail -20` = နောက်ဆုံး ၂၀ ကြောင်း · `/var/log/nginx/error.log` = nginx error log file
- `journalctl -n 20` — Journal ရဲ့ နောက်ဆုံး ၂၀ ကြောင်း ပြတယ်။ Expected output: အချိန်၊ program နာမည်နဲ့ message ကြောင်းတွေ။ Pager ဖွင့်ရင် q နဲ့ ထွက်ပါ။ Common failure: permission ကြောင့် ကိုယ့် log ပဲ မြင်ရရင် sudo ထည့်ပါ — `sudo journalctl -n 20`။
  Parts: `journalctl` = journal log ဖတ်တဲ့ command · `-n 20` = နောက်ဆုံး ၂၀ ကြောင်း

### Real Life Case

Real life case — xray က running ပြနေတယ် ဒါပေမယ့် user တွေ connect မရဘူး။ Process ရှိနေတာနဲ့ အလုပ်လုပ်နေတာ မတူဘူး (Week 5)။ Log ကို ကြည့်တော့ `failed to listen on port ... address already in use` ဆိုတဲ့ ကြောင်း တွေ့တယ် — တခြား program က port ကို ကိုင်ထားလို့ xray က တကယ် နားမထောင်နိုင်တာ။ Status က running ပြပေမယ့် log က အမှန်ကို ပြောတယ်။ ဒီအပတ် exam case က ဒါပဲ။

---

## Lesson 2 — journalctl Basics: Service, Time and Live View

`journalctl` ရဲ့ အသုံးအများဆုံး ပုံစံက **`journalctl -u <service>`** — service တစ်ခုတည်းရဲ့ log ပဲ စစ်ထုတ်ပြတယ်။ `-u nginx` ဆိုရင် nginx log ပဲ၊ `-u ssh` ဆိုရင် SSH login မှတ်တမ်းပဲ။ ဒါမပါရင် စနစ်တစ်ခုလုံးရဲ့ log တွေ ရောနေပြီး လိုတာ ရှာရခက်တယ်။

အချိန်နဲ့ စစ်ထုတ်တာ — **`--since`** နဲ့ **`--until`**။ `journalctl -u nginx --since "1 hour ago"`၊ `--since today`၊ `--since "2027-02-08 09:00"` လို ပုံစံမျိုးစုံ ရတယ်။ ပြဿနာ ဖြစ်တဲ့အချိန် သိရင် အဲဒီအချိန် ဝန်းကျင်ကိုပဲ ကြည့်တာ အမြန်ဆုံးပဲ။ Boot တစ်ခုစာပဲ ကြည့်ချင်ရင် `-b` (ဒီ boot)၊ အရင် boot ဆိုရင် `-b -1` — reboot ပြီးနောက် ပြဿနာ ရှာရင် အသုံးဝင်တယ်။

**Live ကြည့်တာ — `-f` (follow)**။ `journalctl -u nginx -f` လို့ ရိုက်ရင် log အသစ် ဝင်တိုင်း screen မှာ ပေါ်လာတယ်။ Service ကို restart လုပ်ရင်း တစ်ဖက် terminal မှာ -f နဲ့ ကြည့်နေတာ admin တွေ လုပ်နေကျ နည်းပဲ။ Ctrl+C နဲ့ ရပ်ပါ။ Log file အတွက်လည်း `tail -f` က အတူတူပဲ (Week 3)။

Pager ပြဿနာ — journalctl က output ရှည်ရင် less လို pager ထဲ ဝင်သွားတယ် (q နဲ့ ထွက်၊ Space နဲ့ စာမျက်နှာလှန်၊ `/` နဲ့ ရှာ)။ Script ထဲမှာ သုံးချင်ရင် ဒါမှမဟုတ် grep နဲ့ ချိတ်ချင်ရင် `--no-pager` ထည့်ရတယ်။ ဥပမာ `journalctl -u nginx --no-pager | grep error`။

Log ကြောင်း အရေအတွက် ထိန်းတာ — `-n 50` က နောက်ဆုံး ၅၀ ကြောင်း။ အစဉ်ပြောင်းပြန် (အသစ်ဆုံး အပေါ်မှာ) ကြည့်ချင်ရင် `-r`။ ဒါတွေကို ပေါင်းသုံးလို့ရတယ် — `journalctl -u nginx -n 50 --no-pager` က နေ့တိုင်း သုံးရမယ့် ပုံစံပဲ။

### Key Points

- -u = service တစ်ခုတည်း
- --since/--until = အချိန်နဲ့ စစ်
- -f = live follow (Ctrl+C ရပ်)
- -b = ဒီ boot၊ -b -1 = အရင် boot
- grep ချိတ်ရင် --no-pager

### Commands Step by Step

```bash
journalctl -u nginx -n 50 --no-pager
journalctl -u nginx --since "1 hour ago" --no-pager
journalctl -u nginx -f
journalctl -b --no-pager | head -20
```

- `journalctl -u nginx -n 50 --no-pager` — nginx log နောက်ဆုံး ၅၀ ကြောင်း pager မပါဘဲ ပြတယ်။ Expected output: အချိန်နဲ့တကွ nginx ကြောင်းတွေ။ Common failure: ဘာမှ မထွက်ရင် nginx က journal ထဲ ဘာမှ မရေးသေးတာ ဖြစ်နိုင်တယ် — error.log ကိုလည်း ကြည့်ပါ။ Permission ဆိုရင် sudo ထည့်ပါ။
  Parts: `journalctl` = log ဖတ် command · `-u nginx` = nginx service ပဲ · `-n 50` = နောက်ဆုံး ၅၀ ကြောင်း · `--no-pager` = pager မဖွင့်ဘဲ တိုက်ရိုက်ပြ
- `journalctl -u nginx --since "1 hour ago" --no-pager` — ပြီးခဲ့တဲ့ ၁ နာရီအတွင်း nginx log ပဲ ပြတယ်။ Expected output: အဲဒီ အချိန်အတွင်း ကြောင်းတွေ (မရှိရင် `-- No entries --`)။ Common failure: quote မေ့ရင် shell က စာလုံးတွေ ခွဲပြီး error ပြမယ် — `"1 hour ago"` လို quote ပါအောင် ရိုက်ပါ။
  Parts: `--since "1 hour ago"` = ၁ နာရီအတွင်းကပဲ · `-u nginx` = nginx ပဲ · `--no-pager` = pager မပါ
- `journalctl -u nginx -f` — nginx log ကို live လိုက်ကြည့်တယ်။ Expected output: အရင် ကြောင်းအနည်းငယ် ပြပြီး စောင့်နေမယ် — log အသစ် ဝင်တိုင်း ပေါ်လာမယ်။ စမ်းဖို့ တခြား terminal မှာ `sudo systemctl restart nginx` လုပ်ကြည့်ပါ။ Ctrl+C နဲ့ ရပ်ပါ။ Common failure: ဘာမှ မပေါ်လာရင် log အသစ် မဝင်သေးတာ — ပုံမှန်ပဲ။
  Parts: `journalctl -u nginx` = nginx log · `-f` = follow — live လိုက်ပြ
- `journalctl -b --no-pager | head -20` — ဒီ boot စတဲ့အချိန်က log အစောပိုင်း ၂၀ ကြောင်း ပြတယ်။ Expected output: kernel စတဲ့အချိန်၊ service တွေ တက်လာတဲ့ ကြောင်းတွေ။ Common failure: `-b -1` (အရင် boot) က journal သိမ်းထားမှ ရတယ် — မရရင် ဒီ boot ပဲ ကြည့်ပါ။
  Parts: `-b` = ဒီ boot ရဲ့ log ပဲ · `--no-pager` = pager မပါ · `| head -20` = အစောပိုင်း ၂၀ ကြောင်း

### Real Life Case

Real life case — မနက်က site ကျသွားပြီး အခု ပြန်ကောင်းနေပြီ။ "အခု ကောင်းနေတာပဲ" ဆိုပြီး ထားလိုက်ရင် နောက်တစ်ခါ ထပ်ကျမယ်။ `journalctl -u nginx --since today` နဲ့ မနက်ပိုင်း log ကို ပြန်ကြည့်တော့ OOM killer က nginx ကို သတ်ခဲ့တဲ့ ကြောင်း တွေ့တယ် (Week 5)။ Log က အတိတ်ကို ပြန်ကြည့်လို့ရတဲ့ အချိန်စက်ပဲ — ပြဿနာ ပြီးသွားလည်း အကြောင်းရင်းကို ရှာလို့ရတယ်။

---

## Lesson 3 — Finding Errors in a Sea of Logs

Log ကြောင်း ထောင်ချီထဲက error ပဲ ထုတ်ဖို့ **priority** ကို သုံးတယ်။ Journal မှာ ကြောင်းတိုင်းမှာ အရေးကြီးမှု အဆင့် ပါတယ် — emerg, alert, crit, err, warning, notice, info, debug။ **`journalctl -p err`** ဆိုရင် error နဲ့ အဲဒီထက် ဆိုးတာတွေပဲ ပြတယ်။ `-p warning` ဆိုရင် warning နဲ့ အထက်။ ဒါက အမြန်ဆုံး စစ်ထုတ်နည်းပဲ။

grep နဲ့ ချိတ်တာလည်း အသုံးဝင်တယ် — `journalctl -u nginx --no-pager | grep -i error`။ `-i` က အကြီးအသေး မခွဲဘဲ ရှာတာ (Error, ERROR, error အကုန် မိတယ်)။ ရှာရမယ့် စာလုံးတွေ — error, failed, denied, refused, timeout, killed (OOM)။ Log file အတွက်လည်း အတူတူပဲ — `grep -i error /var/log/nginx/error.log | tail -20`။

**SSH login မှတ်တမ်း** — `journalctl -u ssh --no-pager | grep -i "failed password"` ဒါမှမဟုတ် `sudo grep "Failed password" /var/log/auth.log`။ မသိတဲ့ IP ကနေ login ကြိုးစားမှုတွေ အများကြီး တွေ့ရင် ဒါက brute-force ကြိုးစားမှု — internet ပေါ်က server တိုင်း ကြုံရတယ်။ Password login ပိတ်ပြီး key ပဲ သုံးတာ (Week 1) က ဒါကို ကာကွယ်တယ်။ Week 12 hardening မှာ အသေးစိတ် လာမယ်။

Error ကြောင်းတွေကို ဖတ်တဲ့အခါ **အစောဆုံး error ကို ရှာပါ** — နောက်က error တွေက အစောဆုံးရဲ့ ဆက်စပ်အကျိုးဆက်တွေ ဖြစ်တတ်တယ်။ ဥပမာ config မှားလို့ nginx fail ဖြစ် → port မဖွင့်နိုင် → user connect မရ ဆိုတဲ့ error သုံးခု ပေါ်ရင် အမြစ်က config အမှားပဲ။ အချိန်အစဉ်လိုက် ဖတ်ပြီး ပထမဆုံး မှားတဲ့နေရာကို ရှာတာ troubleshooting ရဲ့ အခြေခံပဲ။

Log ကို file ထဲ သိမ်းချင်ရင် redirection သုံးပါ (Week 3) — `journalctl -u nginx --since today --no-pager > /tmp/nginx-today.log`။ ပြဿနာ တစ်ခုကို နောက်မှ ပြန်ကြည့်ဖို့ ဒါမှမဟုတ် သူများကို ပြဖို့ အသုံးဝင်တယ်။ သတိ — log ထဲမှာ IP လိပ်စာတွေ၊ username တွေ ပါနိုင်တယ်၊ public နေရာမှာ မတင်ပါနဲ့။

### Key Points

- -p err = error နဲ့ အထက်ပဲ
- grep -i နဲ့ စာလုံးရှာ (error/failed/denied/timeout)
- SSH ကြိုးစားမှုက auth.log / journalctl -u ssh
- အစောဆုံး error က အမြစ်
- Log ထဲမှာ IP/username ပါတတ် — public မတင်ရ

### Commands Step by Step

```bash
journalctl -p err -n 50 --no-pager
journalctl -u nginx --no-pager | grep -i error
sudo grep -i "failed password" /var/log/auth.log | tail -20
journalctl --disk-usage
```

- `journalctl -p err -n 50 --no-pager` — Error အဆင့်နဲ့ အထက် ကြောင်း နောက်ဆုံး ၅၀ ပြတယ်။ Expected output: error ကြောင်းတွေပဲ (မရှိရင် `-- No entries --` — ကောင်းတဲ့ လက္ခဏာ)။ Common failure: permission ဆိုရင် sudo ထည့်ပါ။
  Parts: `journalctl` = log ဖတ် command · `-p err` = error နဲ့ အထက်ပဲ · `-n 50` = နောက်ဆုံး ၅၀
- `journalctl -u nginx --no-pager | grep -i error` — nginx log ထဲက error စာလုံးပါတဲ့ ကြောင်းတွေ ထုတ်တယ်။ Expected output: error ကြောင်းတွေပဲ။ Common failure: ဘာမှ မထွက်ရင် error စာလုံး မပါတာ — failed, denied လို တခြား စာလုံးနဲ့ ရှာကြည့်ပါ။
  Parts: `journalctl -u nginx --no-pager` = nginx log အကုန် · `|` = pipe · `grep -i error` = error ပါတာ ရှာ (အကြီးအသေး မခွဲ)
- `sudo grep -i "failed password" /var/log/auth.log | tail -20` — SSH password မှားတဲ့ ကြိုးစားမှု နောက်ဆုံး ၂၀ ကြောင်း ပြတယ်။ Expected output: အချိန်၊ username၊ IP ပါတဲ့ ကြောင်းတွေ (မရှိရင် ဘာမှ မထွက်)။ Common failure: auth.log မရှိရင် (တချို့ စနစ်မှာ) `journalctl -u ssh` နဲ့ ကြည့်ပါ။
  Parts: `sudo grep -i` = admin အခွင့်နဲ့ ရှာပါ · `"failed password"` = ရှာမယ့် စာသား · `/var/log/auth.log` = login မှတ်တမ်း file · `| tail -20` = နောက်ဆုံး ၂၀
- `journalctl --disk-usage` — Journal က disk ဘယ်လောက် သုံးထားလဲ ပြတယ်။ Expected output: `Archived and active journals take up ...` ဆိုတဲ့ ကြောင်း။ Common failure: မရှိဘူး။ Disk ပြည့်ပြဿနာ (Week 11) မှာ ဒါကို စစ်ရတယ်။
  Parts: `journalctl` = log command · `--disk-usage` = journal အရွယ်အစား ပြပါ

### Real Life Case

Real life case — server နှေးနေပြီး ဘာကြောင့်လဲ မသိဘူး။ `journalctl -p err --since today` ရိုက်လိုက်တော့ disk I/O error ကြောင်းတွေ အများကြီး ပေါ်လာတယ် — disk ပျက်ခါနီး လက္ခဏာ။ Priority နဲ့ စစ်ထုတ်တာက မိနစ်ပိုင်းအတွင်း အဖြေပေးတယ်။ Log အကုန် ဖတ်နေရင် နာရီချီ ကြာမယ်။

---

## Lesson 4 — Log Rotation: Stopping Logs from Eating the Disk

Log က အမြဲ တိုးနေတယ် — nginx access.log က request တိုင်း တစ်ကြောင်း တိုးတယ်။ မထိန်းရင် လအနည်းငယ်အတွင်း disk ပြည့်ပြီး service အကုန် ကျသွားမယ်။ ဒါကြောင့် **log rotation** ရှိတယ် — log file ကြီးလာရင် ဒါမှမဟုတ် အချိန်ပြည့်ရင် အဟောင်းကို နာမည်ပြောင်း၊ ချုံ့ (gzip)၊ အသစ်စ၊ အရမ်းဟောင်းတာကို ဖျက်။ ဒီအလုပ်ကို **logrotate** ဆိုတဲ့ tool က လုပ်ပေးတယ်။

Logrotate setting တွေ — အဓိက file က `/etc/logrotate.conf`၊ service အလိုက် setting က `/etc/logrotate.d/` အောက်မှာ (ဥပမာ `/etc/logrotate.d/nginx`)။ အထဲမှာ `daily` (နေ့တိုင်း လှည့်)၊ `rotate 14` (၁၄ ခု သိမ်း)၊ `compress` (gzip ချုံ့)၊ `missingok`၊ `notifempty` စတဲ့ စာကြောင်းတွေ ပါတယ်။ ဖတ်တတ်ရင် လုံလောက်တယ် — default setting က များသောအားဖြင့် အဆင်ပြေတယ်။

Rotation ပြီးသွားတဲ့ file တွေကို `/var/log/nginx/` မှာ မြင်ရမယ် — `access.log` (အခု)၊ `access.log.1` (မနေ့က)၊ `access.log.2.gz` (ချုံ့ထားတဲ့ အဟောင်း) စသဖြင့်။ .gz file ကို ဖတ်ချင်ရင် `zcat` ဒါမှမဟုတ် `zgrep` သုံးရတယ် — `zgrep error /var/log/nginx/error.log.2.gz`။

Journal အတွက်ကတော့ journald ကိုယ်တိုင် ထိန်းတယ် — အရွယ်အစား ကန့်သတ်ချက် ရှိပြီး ဟောင်းတာကို အလိုအလျောက် ဖျက်တယ်။ `journalctl --disk-usage` နဲ့ စစ်လို့ရတယ်၊ အရေးပေါ် ရှင်းချင်ရင် `sudo journalctl --vacuum-size=100M` က journal ကို 100MB အထိ လျှော့ပေးတယ်။ **သတိ — log ဖျက်တာက သက်သေ ဖျက်တာပဲ**၊ ပြဿနာ စစ်ဆေးနေတုန်းမှာ log မဖျက်ပါနဲ့။

Disk ပြည့်ပြဿနာရဲ့ အဖြစ်အများဆုံး အကြောင်းက log ပဲ — error တစ်ခု ထပ်ခါထပ်ခါ ဖြစ်ပြီး log ကြောင်း သန်းချီ ရေးနေတာ။ Week 11 မှာ disk ပြည့်တာကို အပြည့်အစုံ သင်မယ်။ ဒီအပတ်မှာ သိထားရမှာက — log ကြီးလာတာကို logrotate က ထိန်းတယ်၊ ဒါပေမယ့် error storm ဖြစ်ရင် rotation မတိုင်ခင် disk ပြည့်နိုင်တယ်။

### Key Points

- Log မထိန်းရင် disk ပြည့်ပြီး service ကျမယ်
- logrotate — daily/rotate/compress setting
- အဟောင်း file — .1, .2.gz ပုံစံ၊ zgrep နဲ့ ဖတ်
- Journal က ကိုယ်တိုင် ထိန်းတယ်၊ --vacuum-size က အရေးပေါ်
- Error storm က rotation ထက် မြန်နိုင်တယ်

### Commands Step by Step

```bash
ls -lh /var/log/nginx/
cat /etc/logrotate.d/nginx
sudo du -sh /var/log/* | sort -h | tail
sudo journalctl --vacuum-size=100M
```

- `ls -lh /var/log/nginx/` — nginx log file တွေနဲ့ rotation ဖြစ်ပြီးသား အဟောင်းတွေ ပြတယ်။ Expected output: access.log, error.log, access.log.1, *.gz file တွေ size နဲ့တကွ။ Common failure: permission ဆိုရင် sudo ထည့်ပါ။
  Parts: `ls -lh` = အသေးစိတ် + size · `/var/log/nginx/` = nginx log folder
- `cat /etc/logrotate.d/nginx` — nginx အတွက် logrotate setting ဖတ်တယ်။ Expected output: daily, rotate, compress စတဲ့ စာကြောင်းတွေ။ Common failure: file မရှိရင် nginx package က logrotate setting မတင်ထားတာ — /etc/logrotate.conf ကို ကြည့်ပါ။
  Parts: `cat` = file အကြောင်းအရာ ပြပါ · `/etc/logrotate.d/nginx` = nginx rotation setting
- `sudo du -sh /var/log/* | sort -h | tail` — /var/log အောက်က folder/file တွေရဲ့ size ကို အကြီးဆုံး အပေါ်ဆုံးမှာ စီပြတယ်။ Expected output: size နဲ့ path ကြောင်းတွေ၊ အကြီးဆုံးက အောက်ဆုံးမှာ။ Common failure: permission error ကြောင်းတွေ ရောပါနိုင်တယ် — sudo နဲ့ ရိုက်ထားလို့ အဆင်ပြေတယ်။
  Parts: `du -sh` = folder size စုစုပေါင်း · `/var/log/*` = log အောက်က အကုန် · `| sort -h | tail` = size အလိုက် စီပြီး အကြီးဆုံးတွေ ပြ
- `sudo journalctl --vacuum-size=100M` — Journal ကို 100MB အထိ လျှော့ချတယ် (အဟောင်းတွေ ဖျက်တယ်)။ Expected output: ဘယ်လောက် ရှင်းလိုက်လဲ ဆိုတဲ့ ကြောင်း။ **သတိ — ပြဿနာ စစ်နေတုန်းမှာ မလုပ်ပါနဲ့၊ သက်သေ ပျောက်သွားမယ်။** Common failure: မရှိဘူး — ဒါပေမယ့် အရေးပေါ် disk ပြည့်မှ သုံးပါ။
  Parts: `sudo journalctl` = admin အခွင့်နဲ့ journal · `--vacuum-size=100M` = 100MB အထိ လျှော့ပါ

### Real Life Case

Real life case — ည ၂ နာရီ server ကျသွားတယ်၊ စစ်ကြည့်တော့ disk 100% ပြည့်နေတယ်။ တရားခံက xray error log — config မှားတစ်ခုကြောင့် စက္ကန့်တိုင်း error ကြောင်း ရေးနေပြီး ရက်အနည်းငယ်အတွင်း GB များစွာ ဖြစ်သွားတာ။ Logrotate က နေ့တိုင်း လှည့်ပေမယ့် error storm က rotation ထက် မြန်တယ်။ အဖြေက log ဖျက်ရုံတင် မဟုတ်ဘူး — error ဖြစ်စေတဲ့ config ကိုပါ ပြင်ရတယ်။

---

## Lesson 5 — Guided Lab: Break It, Find the Error, Fix It

ဒီ lab က **lab server မှာပဲ** — nginx config ကို တမင် မှားအောင် လုပ်ပြီး log ထဲက error ကို ရှာထုတ်မယ်။ Production မှာ လုံးဝ မလုပ်ရ။ အရင် config ကို backup ကူးထားမယ် — ဒါက admin အလေ့အကျင့်ကောင်းပဲ၊ **ပြင်မယ့် file တိုင်းကို အရင် backup ကူး**။

Lab အဆင့်တွေ — ၁) SSH ဝင်ပြီး hostname စစ် (lab ဟုတ်တာ အတည်ပြု)၊ nginx တင်ထားတာ သေချာအောင် လုပ်၊ ၂) config backup ကူး၊ ၃) config ထဲ မှားတဲ့ စာကြောင်း တစ်ကြောင်း ထည့်၊ ၄) `sudo nginx -t` နဲ့ စစ် — error ကြောင်း ပေါ်လာမယ်၊ file နာမည်နဲ့ စာကြောင်းနံပါတ် ပါမယ်၊ ၅) restart ကြိုးစားပြီး fail ဖြစ်တာ ကြည့်၊ `systemctl status nginx` နဲ့ `journalctl -u nginx` မှာ error ရှာ၊ ၆) backup ကနေ ပြန်ထား၊ `nginx -t` အောင်မြင်၊ restart လုပ်၊ active ပြန်ဖြစ်တာ စစ်။

Error ကြောင်းကို ဖတ်နည်း လေ့ကျင့်ပါ — nginx error က `nginx: [emerg] unknown directive "..." in /etc/nginx/nginx.conf:5` လို ပုံစံ ဖြစ်တတ်တယ်။ အချက်သုံးခု ပါတယ် — ဘာမှားလဲ (unknown directive)၊ ဘယ် file လဲ၊ ဘယ်စာကြောင်းလဲ (5)။ ဒီသုံးခု ဖတ်တတ်ရင် ပြင်ရမယ့်နေရာ တန်းသိတယ်။

ပြီးရင် live log လေ့ကျင့်ခန်း — terminal နှစ်ခု ဖွင့်ပါ (SSH session နှစ်ခု)။ တစ်ခုမှာ `journalctl -u nginx -f` ဒါမှမဟုတ် `sudo tail -f /var/log/nginx/access.log` နဲ့ စောင့်ကြည့်၊ နောက်တစ်ခုမှာ `curl http://127.0.0.1/` နဲ့ request ပို့ — access log ကြောင်း live ပေါ်လာတာ မြင်ရမယ်။ Ctrl+C နဲ့ ရပ်ပါ။

Lab ပြီးရင် ရလဒ်ကို linux-notes repo ထဲ ရေးပြီး commit + push လုပ်ပါ — ထည့်ခဲ့တဲ့ အမှား၊ nginx -t error ကြောင်း အတိအကျ၊ journal မှာ တွေ့တဲ့ ကြောင်း၊ ပြန်ပြင်တဲ့ အဆင့်တွေ၊ ဒီအပတ် cheat-sheet။

### Key Points

- Lab = backup → တမင်မှား → log မှာ ရှာ → ပြန်ပြင်
- ပြင်မယ့် file တိုင်း အရင် backup ကူး
- Error ကြောင်း = ဘာမှား + ဘယ် file + ဘယ်စာကြောင်း
- tail -f / journalctl -f နဲ့ live ကြည့်
- ရလဒ်ကို linux-notes ထဲ commit လုပ်

### Commands Step by Step

```bash
sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak
sudo nginx -t
journalctl -u nginx -n 30 --no-pager
sudo cp /etc/nginx/nginx.conf.bak /etc/nginx/nginx.conf && sudo nginx -t && sudo systemctl restart nginx
sudo tail -f /var/log/nginx/access.log
```

- `sudo cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak` — nginx config ကို backup ကူးတယ်။ Expected output: တိတ်နေမယ် — `ls -l /etc/nginx/nginx.conf.bak` နဲ့ စစ်ပါ။ Common failure: file မရှိရင် nginx မတင်ထားသေးတာ — apt နဲ့ အရင်တင်ပါ။
  Parts: `sudo cp` = admin အခွင့်နဲ့ ကူးပါ · `/etc/nginx/nginx.conf` = မူရင်း config · `/etc/nginx/nginx.conf.bak` = backup file
- `sudo nginx -t` — nginx config မှန်လား စစ်တယ် (restart မလုပ်ဘဲ)။ Expected output: မှန်ရင် `syntax is ok` + `test is successful`၊ မှားရင် file နာမည်နဲ့ စာကြောင်းနံပါတ် ပါတဲ့ error ကြောင်း။ Common failure: ဒါကိုက lab ရဲ့ ရည်ရွယ်ချက်ပဲ — error ကြောင်းကို သေချာ ဖတ်ပါ။
  Parts: `sudo nginx` = admin အခွင့်နဲ့ nginx · `-t` = config စစ်ပါ (test)
- `journalctl -u nginx -n 30 --no-pager` — nginx journal log နောက်ဆုံး ၃၀ ကြောင်း ပြတယ် — restart fail ဖြစ်တဲ့ အကြောင်းရင်း ဒီမှာ ရှိမယ်။ Expected output: failed, emerg စတဲ့ စာလုံးပါတဲ့ ကြောင်းတွေ။ Common failure: permission ဆိုရင် sudo ထည့်ပါ။
  Parts: `journalctl -u nginx` = nginx log ပဲ · `-n 30` = နောက်ဆုံး ၃၀ · `--no-pager` = pager မပါ
- `sudo cp /etc/nginx/nginx.conf.bak /etc/nginx/nginx.conf && sudo nginx -t && sudo systemctl restart nginx` — Backup ကနေ ပြန်ထား၊ config စစ်၊ restart လုပ်တယ်။ Expected output: `test is successful` ပြီးရင် တိတ်နေမယ် — `systemctl is-active nginx` က `active` ပြရမယ်။ Common failure: အစဉ် မှားရင် (စစ်မပြီး restart) service ဆက် ကျနေမယ် — အစဉ်လိုက် လုပ်ပါ။
  Parts: `cp ...bak ...conf` = backup ပြန်ထား · `&& nginx -t` = စစ်ပါ · `&& systemctl restart nginx` = restart လုပ်ပါ
- `sudo tail -f /var/log/nginx/access.log` — Access log ကို live ကြည့်တယ်။ တခြား terminal မှာ `curl http://127.0.0.1/` ရိုက်ရင် log ကြောင်း ပေါ်လာမယ် — IP, အချိန်, တောင်းတဲ့ page, status code 200 ပါမယ်။ Ctrl+C နဲ့ ရပ်ပါ။ Common failure: ဘာမှ မပေါ်ရင် curl ကို တခြား terminal/session မှာ ရိုက်တာ သေချာအောင် လုပ်ပါ။
  Parts: `sudo tail -f` = live လိုက်ပြ · `/var/log/nginx/access.log` = access log file

### Real Life Case

Real life case — ဒီ lab က production မှာ တကယ် ဖြစ်တတ်တဲ့ အဖြစ်အပျက်ရဲ့ အတုပဲ။ Config ပြင်ပြီး restart လုပ်တာ service ကျသွားတယ်။ Backup ရှိရင် စက္ကန့်ပိုင်းအတွင်း ပြန်ထားလို့ရတယ်၊ log ဖတ်တတ်ရင် ဘာမှားလဲ တန်းသိတယ်။ Backup မရှိ၊ log မဖတ်တတ်ရင် နာရီချီ ကြာပြီး user တွေ ထိခိုက်တယ်။

---

## Terminal Practice

1. nginx service log နောက်ဆုံး ၅၀ ကြောင်း pager မပါဘဲ ပြတဲ့ command — Expected: `journalctl -u nginx -n 50 --no-pager` (Hint: -u + -n + --no-pager)
2. nginx log ကို live လိုက်ကြည့်တဲ့ command — Expected: `journalctl -u nginx -f` (Hint: -f = follow)
3. Error အဆင့်နဲ့ အထက် ကြောင်းတွေပဲ ပြတဲ့ command — Expected: `journalctl -p err` (Hint: -p err)
4. ပြီးခဲ့တဲ့ ၁ နာရီ log ပဲ ပြတဲ့ command — Expected: `journalctl --since "1 hour ago"` (Hint: --since)
5. nginx error log နောက်ဆုံး ၂၀ ကြောင်း ပြတဲ့ command — Expected: `sudo tail -20 /var/log/nginx/error.log` (Hint: tail -20)
6. Journal disk အရွယ်အစား စစ်တဲ့ command — Expected: `journalctl --disk-usage` (Hint: --disk-usage)
7. nginx config မှန်လား စစ်တဲ့ command — Expected: `sudo nginx -t` (Hint: nginx -t)

## Checklist

- [ ] journalctl -u/-f/--since ကို လက်မြန်မြန် သုံးတတ်ပြီ
- [ ] -p err နဲ့ grep နဲ့ error ကြောင်း ရှာတတ်ပြီ
- [ ] journald နဲ့ /var/log file ကွာခြားချက် ရှင်းပြတတ်ပြီ
- [ ] Log rotation က ဘာလုပ်လဲ ရှင်းပြတတ်ပြီ
- [ ] SSH login ကြိုးစားမှုကို log မှာ စစ်တတ်ပြီ
- [ ] Config တမင်မှားပြီး log ကနေ ရှာပြင် lab ပြီးပြီ
- [ ] ပြင်ခါနီး backup ကူးတဲ့ အလေ့အကျင့် ရပြီ
- [ ] ရလဒ်ကို linux-notes repo ထဲ commit + push လုပ်ပြီးပြီ

---

## Exam Cases

### Case 1

> Case: user တွေ connect မရဘူး၊ service က running ပြတယ်။ Log မှာ ဘာရှာမလဲ။

journalctl -u နဲ့ service log file နှစ်ခုလုံး စဉ်းစားပါ။ failed/refused/address already in use လို စာလုံးတွေ၊ ပြဿနာ စတဲ့အချိန် ဝန်းကျင် ကြောင်းတွေ စဉ်းစားပါ။

### Case 2

> Case: မနက်က site ကျပြီး အခု ပြန်ကောင်းနေပြီ။ အကြောင်းရင်း ဘယ်လို ရှာမလဲ။

--since နဲ့ အချိန်အပိုင်း စစ်ထုတ်ပုံ၊ -p err နဲ့ error ပဲ ထုတ်ပုံ၊ OOM killer လို ကြောင်းမျိုး စဉ်းစားပါ။

### Case 3

> Case: disk ပြည့်ခါနီး ဖြစ်နေပြီး log folder က အကြီးဆုံး ဖြစ်နေတယ်။ ဘာလုပ်မလဲ။

du နဲ့ ဘယ် log ကြီးလဲ ရှာပုံ၊ rotation setting စစ်ပုံ၊ log ဖျက်ရုံတင် မဟုတ်ဘဲ error အမြစ်ကို ပြင်ရပုံ စဉ်းစားပါ။

---

## Cheat Sheet

```bash
journalctl -u nginx -n 50 --no-pager   # nginx log နောက်ဆုံး ၅၀
journalctl -u nginx -f   # live log ကြည့် (Ctrl+C ရပ်)
journalctl -p err   # error နဲ့ အထက်ပဲ
journalctl --since "1 hour ago"   # အချိန်နဲ့ စစ်
journalctl -b   # ဒီ boot ရဲ့ log
sudo tail -f /var/log/nginx/access.log   # access log live
sudo grep -i error /var/log/nginx/error.log   # error ကြောင်း ရှာ
sudo grep "Failed password" /var/log/auth.log   # SSH ကြိုးစားမှုတွေ
journalctl --disk-usage   # journal အရွယ်အစား
sudo journalctl --vacuum-size=100M   # journal ရှင်း (အရေးပေါ်မှ)
cat /etc/logrotate.d/nginx   # rotation setting ဖတ်
sudo nginx -t   # config စစ်
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Observability in Depth — Metrics, Logs, Traces](#/deep/observability)** — Average က လိမ်တတ်တယ်၊ percentile က အမှန်ပြောတယ်။ Monitoring ကို အရင်မရှိဘဲ automation လုပ်တာက မျက်စိမှိတ် မောင်းတာနဲ့ တူတယ်။
