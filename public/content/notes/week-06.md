# Week 06 Notes — systemd — Controlling Services
1–7 Feb 2027 · Services & Networking

## Goal
ဒီအပတ်မှာ nginx/xray လို service တွေကို ထိန်းတဲ့ systemd ကို သင်မယ်။ အပတ်ကုန်ရင် systemctl status/start/stop/restart/reload/enable ကို လက်မြန်မြန် သုံးတတ်၊ unit file ဖတ်တတ်၊ ကိုယ်ပိုင် hello service ဆောက်ပြီး reboot ပြီးရင် အလိုအလျောက် ပြန်တက်အောင် လုပ်တတ်ရမယ်။ Lab server ($1/month lab VPS) မှာပဲ လေ့ကျင့်ပါ — reboot lab ပါလို့ production မှာ လုံးဝ မလုပ်ရ။

> Safety rule — ဒီအပတ် lab ကို **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ Production server မှာ စမ်းသပ်မှု လုံးဝ မလုပ်ရ။ Command မရိုက်ခင် ကိုယ် ဘယ် machine ပေါ်မှာ ရှိလဲ (ကိုယ့် computer လား၊ lab server လား) အရင် စစ်ပါ။

---

## Lesson 1 — What systemd Is: The Manager of Services

Week 5 မှာ PID 1 က **systemd** ဆိုတာ သိခဲ့ပြီ။ ဒီအပတ်မှာ သူ့အလုပ်ကို နက်နက်နဲနဲ ကြည့်မယ်။ Server စဖွင့်လိုက်ရင် kernel က PID 1 (systemd) ကို ပထမဆုံး စတယ်၊ systemd က ကျန်တဲ့ service အကုန်လုံး (sshd, nginx, xray, cron...) ကို အစဉ်လိုက် စပေးတယ်။ ဆိုလိုတာက systemd က **service manager** — ဘယ် service ကို ဘယ်အချိန် စမလဲ၊ သေသွားရင် ပြန်စမလား၊ reboot ပြီးရင် အလိုအလျောက် တက်မလား ဆိုတာတွေကို ဆုံးဖြတ်တဲ့ သူပဲ။

**Service** ဆိုတာ နောက်ကွယ်မှာ အမြဲ run နေတဲ့ program တစ်ခု — nginx က web request စောင့်နေတယ်၊ xray က user connection စောင့်နေတယ်၊ sshd က SSH login စောင့်နေတယ်။ Terminal မှာ ကိုယ်တိုင် run ထားတဲ့ program နဲ့ ကွာတာက — service ကို systemd က စပေးတယ်၊ ကြည့်ရှုပေးတယ်၊ သေရင် ပြန်စနိုင်တယ်၊ reboot ပြီးလည်း ပြန်တက်အောင် လုပ်လို့ရတယ်။ SSH ပြတ်သွားလည်း service က ဆက် run နေတယ် (Week 5 က SIGHUP ပြဿနာ မရှိဘူး)။

Service တစ်ခုချင်းစီကို systemd က **unit** လို့ ခေါ်တယ်။ Unit အမျိုးအစား အများကြီး ရှိတယ် — `.service` (program run တာ)၊ `.timer` (အချိန်ဇယား၊ cron လိုမျိုး)၊ `.socket`၊ `.mount` စသဖြင့်။ ဒီအပတ်မှာ `.service` ကို အဓိက သင်မယ်။ `nginx` လို့ ရိုက်ရင် systemd က `nginx.service` လို့ နားလည်တယ် — `.service` ကို ချန်ထားလို့ရတယ်။

Service ကို ထိန်းတဲ့ command က **`systemctl`** ပဲ။ ပုံစံက `systemctl <action> <service>` — ဥပမာ `systemctl status nginx`။ **Prerequisite အရင် စစ်ပါ** — ဒီအပတ် command အကုန်လုံးကို **lab server ($1/month lab VPS)** ပေါ်မှာ SSH ဝင်ပြီး ရိုက်ရမယ်၊ ကိုယ့် computer မှာ မဟုတ်ဘူး။ Lab မှာ nginx မတင်ထားသေးရင် Module 2 မတိုင်ခင် `sudo apt update && sudo apt install nginx -y` နဲ့ တင်ပါ (root အဖြစ် ဝင်ထားရင် sudo ဖြုတ်ပါ)။ Install ပြီးရင် nginx က အလိုအလျောက် စနေတတ်တယ်။

`systemctl status` ကို ဖတ်တတ်ဖို့က အရေးအကြီးဆုံးပဲ။ ကြည့်ရမယ့် ကြောင်းတွေ — **Loaded** (unit file ဘယ်မှာလဲ၊ enabled လား disabled လား)၊ **Active** (active (running) လား၊ inactive (dead) လား၊ failed လား၊ ဘယ်အချိန်က စခဲ့လဲ)၊ **Main PID** (အဓိက process နံပါတ်)၊ အောက်ဆုံးမှာ log ကြောင်း အနည်းငယ်။ Status ကို q နှိပ်ပြီး ထွက်ရတယ် (pager ဖွင့်ထားရင်)။

### Key Points

- systemd = PID 1 = service manager
- Service = နောက်ကွယ်မှာ အမြဲ run နေတဲ့ program (nginx, xray, sshd)
- Unit = systemd က ထိန်းတဲ့ အရာတစ်ခုချင်း (.service, .timer...)
- systemctl status မှာ Loaded + Active + Main PID ကို အရင်ဖတ်
- Lab မှာ nginx မရှိရင် apt နဲ့ အရင်တင်

### Commands Step by Step

```bash
ssh root@203.0.113.10
systemctl status nginx
systemctl is-active nginx
systemctl list-units --type=service --state=running
```

- `ssh root@203.0.113.10` — ကိုယ့် computer ကနေ lab server ထဲ SSH ဝင်တယ် (203.0.113.10 က ဥပမာ IP — ကိုယ့် lab IP နဲ့ အစားထိုးပါ)။ Expected output: lab server ရဲ့ prompt ပေါ်လာမယ်။ ဝင်ပြီးရင် `hostname` ရိုက်ပြီး production နာမည် မဟုတ်တာ အတည်ပြုပါ။ Common failure: `Connection timed out` ဆိုရင် IP မှားတာ ဒါမှမဟုတ် server ပိတ်နေတာ — provider dashboard မှာ စစ်ပါ။
  Parts: `ssh` = အဝေးက server ထဲ လုံခြုံစွာ ဝင်တဲ့ command · `root@203.0.113.10` = user@server-IP (ဥပမာ)
- `systemctl status nginx` — nginx service ရဲ့ အခြေအနေ ပြတယ်။ Expected output: `Loaded: loaded (...; enabled; ...)`၊ `Active: active (running) since ...`၊ `Main PID: 1234` နဲ့ log ကြောင်း အနည်းငယ်။ q နှိပ်ရင် ထွက်တယ်။ Common failure: `Unit nginx.service could not be found` ဆိုရင် nginx မတင်ထားသေးဘူး — `sudo apt update && sudo apt install nginx -y` နဲ့ lab မှာ အရင်တင်ပါ။
  Parts: `systemctl` = service တွေ ထိန်းတဲ့ command · `status` = အခြေအနေ ပြပါ · `nginx` = service နာမည် (.service ချန်ထားလို့ရ)
- `systemctl is-active nginx` — Service run နေလား ဆိုတဲ့ အဖြေတိုတိုပဲ ပြတယ်။ Expected output: `active` တစ်လုံးတည်း (run မနေရင် `inactive` ဒါမှမဟုတ် `failed`)။ Script ထဲမှာ စစ်ဖို့ အသုံးဝင်တယ်။ Common failure: မရှိဘူး — ဒါပေမယ့် `active` ဆိုတိုင်း အလုပ်ကောင်းကောင်း လုပ်နေတယ်လို့ မဆိုလိုဘူး၊ Week 5 လို CPU/state ကိုလည်း ကြည့်ရတယ်။
  Parts: `systemctl` = service ထိန်း command · `is-active` = run နေလား အဖြေတို ပြပါ · `nginx` = service နာမည်
- `systemctl list-units --type=service --state=running` — အခု run နေတဲ့ service အကုန် စာရင်းပြတယ်။ Expected output: ssh, nginx, cron, systemd-journald စတဲ့ service စာရင်းနဲ့ အောက်မှာ စုစုပေါင်း အရေအတွက်။ q နဲ့ ထွက်ပါ။ Common failure: စာရင်း ရှည်ပြီး pager ထဲ ပိတ်နေရင် q နှိပ်ပါ။
  Parts: `list-units` = unit စာရင်း ပြပါ · `--type=service` = service တွေပဲ · `--state=running` = run နေတာတွေပဲ

### Real Life Case

Real life case — user တွေ connect မရဘူးလို့ ပြောတယ်။ `ps aux | grep xray` မှာ process မတွေ့ဘူး။ အဲဒါဆိုရင် နောက်မေးခွန်းက — xray က ဘယ်တုန်းက သေသွားတာလဲ၊ ဘာကြောင့်လဲ၊ ပြန်စလို့ရလား။ `systemctl status xray` က အဲဒီ အဖြေသုံးခုလုံးကို တစ်ခါတည်း ပေးတယ် — Active ကြောင်းမှာ သေတဲ့အချိန်၊ log ကြောင်းတွေမှာ အကြောင်းရင်း။ Process ကို kill လုပ်တာနဲ့ service ကို ထိန်းတာ မတူဘူး — service ကို systemd ကနေပဲ ထိန်းရတယ်။

---

## Lesson 2 — Start, Stop, Restart, Reload, Enable

Service ထိန်းတဲ့ action ငါးခု အဓိက ရှိတယ် — **start** (အခု စ)၊ **stop** (အခု ရပ်)၊ **restart** (ရပ်ပြီး ပြန်စ)၊ **reload** (မရပ်ဘဲ config အသစ် ပြန်ဖတ်)၊ **enable/disable** (reboot ပြီးရင် အလိုအလျောက် တက်မလား ဆိုတဲ့ ဆုံးဖြတ်ချက်)။ ဒီငါးခုကို မှန်မှန် ခွဲတတ်ရင် ဒီအပတ် ရည်မှန်းချက် ပြည့်ပြီ။

**start/stop က အခုလက်ရှိ အခြေအနေကိုပဲ ပြောင်းတယ်။** `systemctl stop nginx` လုပ်ရင် nginx ရပ်သွားမယ် — ဒါပေမယ့် enabled ဖြစ်နေရင် reboot ပြီးရင် ပြန်တက်လာမယ်။ **enable/disable က reboot အတွက် ဆုံးဖြတ်ချက်ပဲ** — `systemctl enable nginx` လုပ်ရုံနဲ့ အခု မစသေးဘူး (run မနေရင် ဆက် မနေဘူး)။ ဒီနှစ်ခုကို ရောထွေးတာ အဖြစ်အများဆုံး အမှားပဲ — exam case က ဒါပဲ။ နှစ်ခုလုံး တစ်ခါတည်း လုပ်ချင်ရင် `systemctl enable --now nginx` (enable + အခု စ)၊ ရပ်ပြီး disable လုပ်ချင်ရင် `systemctl disable --now nginx`။

**restart vs reload** — config ပြင်ပြီးရင် ဘယ်ဟာ သုံးမလဲ။ Restart က process အဟောင်းကို ရပ်ပြီး အသစ် စတယ် — connection အကုန် ခဏ ပြတ်တယ်။ Reload က process မရပ်ဘဲ config အသစ်ကို ပြန်ဖတ်ခိုင်းတယ် — user မထိခိုက်ဘူး။ nginx က reload ရတယ်၊ ဒါပေမယ့် service တိုင်း reload မရဘူး (unit file မှာ ExecReload မရှိရင် error ပြမယ်)။ **စည်းကမ်း — config ပြင်ရင် အရင် စစ် (nginx ဆိုရင် `nginx -t`)၊ ပြီးမှ reload၊ မရမှ restart။**

Under the hood — `systemctl stop` က process ကို SIGTERM ပို့တယ် (Week 5)၊ သတ်မှတ်ချိန်အတွင်း မရပ်ရင် SIGKILL ပို့တယ်။ `systemctl start` က unit file ထဲက ExecStart command ကို run တယ်။ Enable လုပ်တယ်ဆိုတာ တကယ်တော့ symlink တစ်ခု ဆောက်တာပဲ — `/etc/systemd/system/multi-user.target.wants/` အောက်မှာ unit file ကို ညွှန်းတဲ့ link ပေါ်လာတယ် (Week 2 symlink သင်ခန်းစာ)။ Boot တက်တဲ့အခါ systemd က အဲဒီ folder ထဲက link တွေကို ကြည့်ပြီး service တွေ စတယ်။

Permission သတိ — service စတာ/ရပ်တာက admin အလုပ်။ Root အဖြစ် ဝင်ထားရင် ဒီအတိုင်း ရိုက်လို့ရတယ်၊ ပုံမှန် user ဆိုရင် ရှေ့မှာ `sudo` ထည့်ရမယ် (ဥပမာ `sudo systemctl restart nginx`)။ `status` ကြည့်တာကတော့ sudo မလိုဘူး။

### Key Points

- start/stop = အခုလက်ရှိ၊ enable/disable = reboot အတွက်
- enable --now = နှစ်ခုလုံး တစ်ခါတည်း
- reload = မရပ်ဘဲ config ပြန်ဖတ် (user မထိ)
- enable ဆိုတာ symlink ဆောက်တာ
- Config ပြင်ရင် စစ် → reload → မရမှ restart

### Commands Step by Step

```bash
sudo systemctl stop nginx
sudo systemctl start nginx
sudo systemctl restart nginx
sudo systemctl reload nginx
sudo systemctl enable nginx
systemctl is-enabled nginx
```

- `sudo systemctl stop nginx` — nginx ကို အခု ရပ်တယ်။ Expected output: ဘာမှ မပြဘူး (အောင်မြင်ရင် တိတ်နေတယ်) — `systemctl is-active nginx` နဲ့ `inactive` ဖြစ်သွားတာ စစ်ပါ။ Root ဆိုရင် sudo ဖြုတ်ပါ။ Common failure: sudo မပါဘဲ ပုံမှန် user က ရိုက်ရင် password တောင်းမယ် ဒါမှမဟုတ် permission error ပြမယ်။
  Parts: `sudo` = admin အခွင့်နဲ့ run ပါ (root ဆိုရင် မလို) · `systemctl stop` = service ကို အခု ရပ်ပါ · `nginx` = service နာမည်
- `sudo systemctl start nginx` — nginx ကို အခု စတယ်။ Expected output: တိတ်နေမယ် — `systemctl is-active nginx` က `active` ပြရမယ်။ Common failure: စလို့မရရင် `Job for nginx.service failed...` ဆိုတဲ့ error ပေါ်မယ် — အဲဒါဆိုရင် `systemctl status nginx` နဲ့ log ကြောင်းတွေ ဖတ်ပါ (Module 5 မှာ အသေးစိတ်)။
  Parts: `sudo` = admin အခွင့်နဲ့ run ပါ · `systemctl start` = service ကို အခု စပါ · `nginx` = service နာမည်
- `sudo systemctl restart nginx` — ရပ်ပြီး ပြန်စတယ် — connection ခဏ ပြတ်မယ်။ Expected output: တိတ်နေမယ်၊ status မှာ Main PID အသစ် ဖြစ်သွားမယ်။ Common failure: config မှားနေရင် restart ပြီးရင် service ပြန်မတက်ဘူး — restart မတိုင်ခင် `sudo nginx -t` နဲ့ config အရင်စစ်ပါ။
  Parts: `sudo` = admin အခွင့်နဲ့ run ပါ · `systemctl restart` = ရပ် + ပြန်စ · `nginx` = service နာမည်
- `sudo systemctl reload nginx` — Process မရပ်ဘဲ config အသစ် ပြန်ဖတ်ခိုင်းတယ်။ Expected output: တိတ်နေမယ်၊ Main PID က အတူတူပဲ ကျန်မယ် (ဒါက restart နဲ့ ကွာခြားချက်)။ Common failure: reload မရတဲ့ service ဆိုရင် `Job type reload is not applicable` လို error ပြမယ် — အဲဒါဆိုရင် restart သုံးရမယ်။
  Parts: `sudo` = admin အခွင့်နဲ့ run ပါ · `systemctl reload` = config ပြန်ဖတ်ပါ (မရပ်ဘူး) · `nginx` = service နာမည်
- `sudo systemctl enable nginx` — Reboot ပြီးရင် nginx အလိုအလျောက် တက်အောင် လုပ်တယ်။ Expected output: `Created symlink /etc/systemd/system/multi-user.target.wants/nginx.service → ...` ဆိုတဲ့ ကြောင်း ပေါ်မယ် — enable ဆိုတာ symlink ဆောက်တာပဲ ဆိုတဲ့ သက်သေ။ Common failure: enable လုပ်ရုံနဲ့ အခု မစဘူး — အခုလည်း စချင်ရင် `enable --now` သုံးပါ။
  Parts: `sudo` = admin အခွင့်နဲ့ run ပါ · `systemctl enable` = boot မှာ အလိုအလျောက် စပါ · `nginx` = service နာမည်
- `systemctl is-enabled nginx` — Enable လုပ်ထားလား စစ်တယ်။ Expected output: `enabled` (ဒါမှမဟုတ် `disabled`) တစ်လုံးတည်း။ Reboot ပြဿနာ စစ်ရင် ဒါက ပထမဆုံး command ပဲ။ Common failure: မရှိဘူး — sudo လည်း မလိုဘူး။
  Parts: `systemctl` = service ထိန်း command · `is-enabled` = boot မှာ တက်မလား အဖြေတို ပြပါ · `nginx` = service နာမည်

### Real Life Case

Real life case — reboot ပြီးတိုင်း xray ပြန်မတက်ဘူး၊ လက်နဲ့ start လုပ်မှ ရတယ်။ အကြောင်းရင်းက များသောအားဖြင့် တစ်ခုတည်း — service က **disabled** ဖြစ်နေတာ။ Start လုပ်ထားပေမယ့် enable မလုပ်ထားဘူး။ `systemctl is-enabled xray` နဲ့ စစ်ပြီး `systemctl enable xray` လုပ်လိုက်ရင် ပြီးပြီ။ နောက်တစ်မျိုး — config ပြင်ပြီး restart လုပ်လိုက်တာ config မှားနေလို့ service လုံးဝ ပြန်မတက်ဘူး။ Reload မတိုင်ခင် config စစ်တဲ့ အလေ့အကျင့်က ဒါကို ကာကွယ်တယ်။

---

## Lesson 3 — Reading Unit Files

Service တစ်ခုရဲ့ setting တွေက **unit file** ထဲမှာ ရှိတယ် — ဘယ် command ကို run မလဲ၊ ဘယ် user အဖြစ် run မလဲ၊ သေရင် ပြန်စမလား၊ boot မှာ တက်မလား ဆိုတာတွေ။ Unit file တွေ ရှိတဲ့နေရာ — package က တင်တဲ့ file တွေက `/lib/systemd/system/` (ဒါမှမဟုတ် `/usr/lib/systemd/system/`)၊ admin ကိုယ်တိုင် ရေးတဲ့/ပြင်တဲ့ file တွေက `/etc/systemd/system/`။ **`/etc` က အနိုင်ရတယ်** — နာမည်တူရင် /etc ထဲကဟာကို သုံးတယ်။ ကိုယ်ပိုင် service ရေးရင် /etc/systemd/system/ ထဲမှာ ရေးရမယ် (Module 4)။

Unit file ကို ဖတ်ဖို့ `systemctl cat nginx` — file နေရာနဲ့ အထဲက စာသားအကုန် ပြတယ်။ အပိုင်းသုံးပိုင်း ရှိတယ် — **[Unit]** (ဖော်ပြချက်၊ ဘယ် service ပြီးမှ စရမလဲ ဆိုတဲ့ After/Requires)၊ **[Service]** (ExecStart = run မယ့် command၊ User = ဘယ် user အဖြစ်၊ Restart = သေရင် ပြန်စမလား)၊ **[Install]** (WantedBy = enable လုပ်ရင် ဘယ် target အောက်မှာ link ဆောက်မလဲ၊ များသောအားဖြင့် multi-user.target)။ ဒီသုံးပိုင်းကို ဖတ်တတ်ရင် service တစ်ခုရဲ့ အပြုအမူကို ကြိုပြောနိုင်တယ်။

**Restart policy** က production အတွက် အရေးကြီးတယ်။ `Restart=on-failure` ဆိုရင် service က error နဲ့ သေသွားရင် systemd က အလိုအလျောက် ပြန်စပေးတယ် — ည ၂ နာရီ xray ကျသွားလည်း ကိုယ် မနိုးဘဲ ပြန်တက်နေမယ်။ `Restart=no` (default) ဆိုရင် သေရင် သေတဲ့အတိုင်း ကျန်မယ်။ Week 5 exam case 3 မှာ process က kill လုပ်လည်း ပြန်ပေါ်နေတာ မှတ်မိလား — အဲဒါ Restart policy ကြောင့်ပဲ။ Service ကို အပြီးတိုင် ရပ်ချင်ရင် process ကို kill မလုပ်ဘဲ `systemctl stop` လုပ်ရတယ်။

Unit file ပြင်ပြီးတိုင်း **`sudo systemctl daemon-reload`** လုပ်ရတယ် — systemd ကို "unit file တွေ ပြန်ဖတ်ပါ" လို့ ပြောတာ။ ဒါ မေ့ရင် ပြင်ထားတာ အသက်မဝင်ဘူး၊ systemd က အဟောင်းကိုပဲ ဆက်သုံးနေမယ်။ Package တင်တဲ့ unit file ကို တိုက်ရိုက် မပြင်ပါနဲ့ (update လုပ်ရင် အစားထိုးခံရမယ်) — ပြင်ချင်ရင် `sudo systemctl edit nginx` နဲ့ override file ဆောက်တာ မှန်တဲ့နည်း၊ ဒါပေမယ့် ဒီအပတ်မှာ ဖတ်တတ်ရင် လုံလောက်တယ်။

`systemctl show nginx` က service ရဲ့ property အကုန်လုံးကို ပြတယ် (အရမ်းများတယ်)။ လိုတာပဲ ကြည့်ချင်ရင် `systemctl show nginx -p Restart -p MainPID -p User` လို ရွေးကြည့်ပါ။ Failed ဖြစ်နေတဲ့ service တွေ ရှာဖို့ `systemctl --failed` — server ထဲဝင်တိုင်း ဒါကို တစ်ချက် ရိုက်ကြည့်တဲ့ အလေ့အကျင့် လုပ်ပါ။

### Key Points

- Unit file နေရာ — /lib (package) vs /etc (admin၊ အနိုင်ရ)
- [Unit] / [Service] / [Install] သုံးပိုင်း
- ExecStart = run မယ့် command၊ Restart = သေရင် ပြန်စမလား
- Restart=on-failure က production အတွက် အရေးကြီး
- ပြင်ပြီးတိုင်း daemon-reload

### Commands Step by Step

```bash
systemctl cat nginx
systemctl show nginx -p MainPID -p Restart -p User
systemctl --failed
sudo systemctl daemon-reload
```

- `systemctl cat nginx` — nginx unit file ရဲ့ နေရာနဲ့ အထဲက setting အကုန် ပြတယ်။ Expected output: `# /lib/systemd/system/nginx.service` ဆိုတဲ့ ခေါင်းစဉ်နဲ့ [Unit]/[Service]/[Install] အပိုင်းတွေ။ ExecStart ကြောင်းကို ရှာကြည့်ပါ — nginx ကို ဘယ် command နဲ့ စလဲ မြင်ရမယ်။ Common failure: pager ထဲ ပိတ်နေရင် q နှိပ်ပါ။
  Parts: `systemctl cat` = unit file ပြပါ · `nginx` = service နာမည်
- `systemctl show nginx -p MainPID -p Restart -p User` — လိုတဲ့ property သုံးခုပဲ ရွေးပြတယ်။ Expected output: `MainPID=1234`၊ `Restart=no` (ဒါမှမဟုတ် on-failure)၊ `User=` (အလွတ်ဆိုရင် root) လို ကြောင်းတွေ။ Common failure: property နာမည် စာလုံးပေါင်း မှားရင် အလွတ် ပြတတ်တယ် — MainPID လို အကြီးအသေး မှန်အောင် ရိုက်ပါ။
  Parts: `systemctl show` = property တွေ ပြပါ · `nginx` = service နာမည် · `-p MainPID -p Restart -p User` = ဒီသုံးခုပဲ ပြပါ
- `systemctl --failed` — Failed ဖြစ်နေတဲ့ unit တွေ စာရင်းပြတယ်။ Expected output: ဘာမှ မပျက်ရင် `0 loaded units listed.` လို ပြမယ်။ Failed ရှိရင် နာမည်နဲ့ အခြေအနေ ပြမယ်။ Common failure: မရှိဘူး — server ဝင်တိုင်း ရိုက်ကြည့်ပါ။
  Parts: `systemctl` = service ထိန်း command · `--failed` = failed ဖြစ်နေတာတွေပဲ ပြပါ
- `sudo systemctl daemon-reload` — Unit file အသစ်/အပြင်တွေကို systemd ကို ပြန်ဖတ်ခိုင်းတယ်။ Expected output: တိတ်နေမယ်။ Unit file ရေးပြီး/ပြင်ပြီးတိုင်း ဒါကို အရင် လုပ်ရမယ်၊ မဟုတ်ရင် အပြောင်းအလဲ အသက်မဝင်ဘူး။ Common failure: ဒါ မေ့ပြီး start လုပ်ရင် `Unit not found` ဒါမှမဟုတ် အဟောင်းအတိုင်း run နေမယ်။
  Parts: `sudo` = admin အခွင့်နဲ့ run ပါ · `systemctl daemon-reload` = unit file တွေ ပြန်ဖတ်ပါ

### Real Life Case

Real life case — xray က ခဏခဏ ကျပြီး ကိုယ်တိုင် ပြန်စပေးနေရတယ်။ Unit file ကို `systemctl cat xray` နဲ့ ဖတ်ကြည့်တော့ Restart ကြောင်း မပါဘူး — သေရင် ပြန်မစဘူး။ `Restart=on-failure` ထည့်ပြီး daemon-reload လုပ်လိုက်တော့ နောက်ပိုင်း ကျရင်တောင် စက္ကန့်အနည်းငယ်အတွင်း ပြန်တက်လာတယ်။ Unit file ဖတ်တတ်တာက ဒီလို ပြဿနာကို အမြစ်က ပြင်နိုင်စေတယ်။

---

## Lesson 4 — Build Your Own Service

အခု ကိုယ်ပိုင် service တစ်ခု ဆောက်မယ် — **lab server မှာပဲ**။ အဆင့်သုံးဆင့် — ၁) script တစ်ခု ရေး၊ ၂) unit file ရေး၊ ၃) daemon-reload + enable --now။ Script က ရိုးရိုးလေးပဲ — ၁၀ စက္ကန့်တစ်ခါ log ထဲ စာကြောင်း ရေးနေတဲ့ hello script။ ဒါက xray/nginx လို service တွေ အတွင်းမှာ ဘယ်လို အလုပ်လုပ်လဲ ဆိုတာကို ကိုယ်တိုင် ဆောက်ပြီး နားလည်ဖို့ပဲ။

Script ကို `/usr/local/bin/hello.sh` မှာ ထားမယ် (ကိုယ်တိုင် တင်တဲ့ program တွေ ထားတဲ့နေရာ)။ အထဲမှာ loop တစ်ခု — `echo` နဲ့ အချိန်နဲ့ စာကြောင်း ထုတ်၊ `sleep 10` နဲ့ စောင့်၊ ထပ်ခါထပ်ခါ။ Service အဖြစ် run ရင် echo output က journal log ထဲ ရောက်သွားတယ် (နောက်အပတ် journalctl မှာ ကြည့်မယ်)။ Script ကို executable လုပ်ဖို့ `chmod +x` မမေ့ပါနဲ့ (Week 4) — မလုပ်ရင် service က `Permission denied` နဲ့ fail ဖြစ်မယ်။

Unit file `/etc/systemd/system/hello.service` မှာ — [Unit] မှာ Description၊ [Service] မှာ ExecStart=/usr/local/bin/hello.sh နဲ့ Restart=on-failure၊ [Install] မှာ WantedBy=multi-user.target။ **ExecStart မှာ absolute path အပြည့်အစုံ ရေးရမယ်** — systemd က PATH ကို shell လို မရှာပေးဘူး၊ `hello.sh` လို့ ရေးရင် fail ဖြစ်မယ်။ ဒါက beginner အမှား အများဆုံးပဲ။

ရေးပြီးရင် အစဉ်လိုက် — `sudo systemctl daemon-reload` (unit အသစ် ဖတ်ခိုင်း)၊ `sudo systemctl enable --now hello` (boot မှာ တက် + အခု စ)၊ `systemctl status hello` (active (running) လား စစ်)။ Status ရဲ့ log ကြောင်းတွေမှာ hello စာကြောင်းတွေ ပေါ်နေရမယ်။ Fail ဖြစ်ရင် status က log ကြောင်းကို ဖတ်ပါ — အကြောင်းရင်း အဲဒီမှာ ရှိတယ် (path မှား၊ permission မရှိ စသဖြင့်)။

nano နဲ့ file ရေးနည်း ပြန်မှတ်ပါ (Week 3) — `sudo nano /usr/local/bin/hello.sh` နဲ့ ဖွင့်၊ စာရိုက်၊ Ctrl+O နဲ့ save (Enter နှိပ်)၊ Ctrl+X နဲ့ ထွက်။ Sudo လိုတယ် ဘာကြောင့်လဲဆိုတော့ /usr/local/bin နဲ့ /etc/systemd/system က admin နေရာတွေမို့ပဲ။ Root အဖြစ် ဝင်ထားရင် sudo မလိုဘူး။

### Key Points

- အဆင့်သုံးဆင့် — script → unit file → daemon-reload + enable --now
- Script နေရာ /usr/local/bin၊ unit နေရာ /etc/systemd/system
- chmod +x မမေ့ရ
- ExecStart = absolute path အပြည့်အစုံ
- Fail ရင် status log ကို ဖတ်

### Commands Step by Step

```bash
sudo nano /usr/local/bin/hello.sh
sudo chmod +x /usr/local/bin/hello.sh
sudo nano /etc/systemd/system/hello.service
sudo systemctl daemon-reload && sudo systemctl enable --now hello
systemctl status hello
```

- `sudo nano /usr/local/bin/hello.sh` — Hello script file ကို nano နဲ့ ဆောက်/ဖွင့်တယ်။ အထဲမှာ ဒီသုံးကြောင်း ရေးပါ — `#!/bin/bash`၊ `while true; do echo "hello from my service $(date)"; sleep 10; done`။ Ctrl+O, Enter နဲ့ save၊ Ctrl+X နဲ့ ထွက်။ Expected output: nano editor ဖွင့်လာမယ်။ Common failure: sudo မပါရင် save လုပ်တဲ့အခါ permission error ပြမယ်။
  Parts: `sudo` = admin အခွင့်နဲ့ (root ဆိုရင် မလို) · `nano` = text editor · `/usr/local/bin/hello.sh` = script ထားမယ့် နေရာ
- `sudo chmod +x /usr/local/bin/hello.sh` — Script ကို executable လုပ်တယ် (Week 4 permission)။ Expected output: တိတ်နေမယ် — `ls -l /usr/local/bin/hello.sh` မှာ x တွေ ပါလာရမယ်။ Common failure: ဒါ မေ့ရင် service က Permission denied နဲ့ fail ဖြစ်မယ်။
  Parts: `sudo chmod +x` = execute permission ထည့်ပါ · `/usr/local/bin/hello.sh` = script file
- `sudo nano /etc/systemd/system/hello.service` — Unit file ဆောက်တယ်။ အထဲမှာ ရေးပါ — [Unit] အောက်မှာ Description=My Hello Service၊ [Service] အောက်မှာ ExecStart=/usr/local/bin/hello.sh နဲ့ Restart=on-failure၊ [Install] အောက်မှာ WantedBy=multi-user.target။ Ctrl+O, Enter, Ctrl+X။ Common failure: ExecStart မှာ absolute path မရေးရင် (hello.sh ပဲ ရေးရင်) service fail ဖြစ်မယ်။
  Parts: `sudo nano` = admin အခွင့်နဲ့ editor ဖွင့်ပါ · `/etc/systemd/system/hello.service` = unit file နေရာ + နာမည်
- `sudo systemctl daemon-reload && sudo systemctl enable --now hello` — Unit အသစ်ကို ဖတ်ခိုင်းပြီး enable + အခု စတယ်။ Expected output: `Created symlink .../hello.service → ...` ကြောင်း ပေါ်မယ်။ Common failure: daemon-reload မေ့ရင် `Unit hello.service not found` ပြမယ် — အစဉ်လိုက် ပြန်လုပ်ပါ။
  Parts: `daemon-reload` = unit file ပြန်ဖတ်ပါ · `&&` = အောင်မြင်မှ နောက်ဟာ run · `enable --now hello` = boot မှာ တက် + အခု စ
- `systemctl status hello` — ကိုယ့် service အခြေအနေ စစ်တယ်။ Expected output: `Active: active (running)`၊ Main PID၊ log မှာ `hello from my service ...` ကြောင်းတွေ။ q နဲ့ ထွက်။ Common failure: `failed` ပြရင် log ကြောင်းတွေကို ဖတ်ပါ — path/permissions အမှားက အဲဒီမှာ ပေါ်တယ်။
  Parts: `systemctl status` = အခြေအနေ ပြပါ · `hello` = ကိုယ်ဆောက်တဲ့ service

### Real Life Case

Real life case — ကိုယ်ရေးထားတဲ့ script တစ်ခုကို SSH မှာ run ထားပြီး terminal ပိတ်လိုက်တာ script သေသွားတယ်။ ဒါက Week 5 SIGHUP ပြဿနာ။ မှန်တဲ့ ဖြေရှင်းနည်းက script ကို service အဖြစ် ပြောင်းတာပဲ — systemd က စပေးမယ်၊ သေရင် ပြန်စမယ်၊ reboot ပြီးလည်း တက်မယ်၊ log က journal ထဲမှာ ကျန်မယ်။ VPN panel helper script တွေ၊ monitoring script တွေအကုန် ဒီပုံစံနဲ့ပဲ production မှာ run ကြတယ်။

---

## Lesson 5 — Guided Lab: Enable, Reboot, Verify

ဒီ lab က **lab server မှာပဲ** လုပ်ရမယ် — reboot လုပ်မှာမို့ production မှာ လုံးဝ မလုပ်ရ။ ရည်ရွယ်ချက် — hello service က reboot ပြီးရင် ကိုယ်တိုင် ပြန်တက်လာတာ မျက်စိနဲ့ မြင်ဖို့။ ဒါက exam case (reboot ပြီးတိုင်း xray ပြန်မတက်) ရဲ့ လက်တွေ့ အဖြေပဲ။

Lab အဆင့်တွေ — ၁) SSH ဝင်ပြီး hostname စစ် (lab ဟုတ်တာ အတည်ပြု)၊ ၂) Module 4 အတိုင်း hello service ဆောက်၊ ၃) `systemctl is-enabled hello` က `enabled` ပြတာ စစ်၊ ၄) `sudo reboot` နဲ့ lab ကို reboot လုပ် (SSH ပြတ်သွားမယ် — ပုံမှန်ပဲ၊ စက္ကန့် ၃၀–၆၀ စောင့်)၊ ၅) ပြန် SSH ဝင်ပြီး `systemctl status hello` — ကိုယ် start မလုပ်ဘဲ active (running) ဖြစ်နေရမယ်၊ Main PID က အသစ် ဖြစ်နေမယ်။

နှိုင်းယှဉ်ဖို့ စမ်းသပ်ချက်တစ်ခု ထပ်လုပ်ပါ — hello ကို `sudo systemctl disable hello` လုပ်ပြီး reboot ထပ်လုပ်၊ ပြန်ဝင်ကြည့်ရင် hello က inactive ဖြစ်နေမယ်။ ပြီးရင် `enable --now` နဲ့ ပြန်ထားပါ။ Enabled နဲ့ disabled ကွာခြားချက်ကို ကိုယ်တိုင် မြင်ဖူးမှ မမေ့တော့ဘူး။

Service fail ဖြစ်ရင် troubleshooting အစဉ် — ၁) `systemctl status <service>` (Active + log ကြောင်း)၊ ၂) `journalctl -u <service> -n 50` (log အသေးစိတ်၊ နောက်အပတ် အပြည့်အစုံ)၊ ၃) unit file နဲ့ ExecStart path စစ် (`systemctl cat`)၊ ၄) ပြင်ပြီးရင် daemon-reload → restart။ Failed state မှာ ပိတ်နေရင် `sudo systemctl reset-failed <service>` နဲ့ ရှင်းပြီး ပြန်စလို့ရတယ်။

Lab ပြီးရင် ရလဒ်ကို linux-notes repo ထဲ ရေးပြီး commit + push လုပ်ပါ — hello unit file အကြောင်းအရာ၊ reboot မတိုင်ခင်/ပြီးနောက် Main PID၊ enabled/disabled စမ်းသပ်ချက် ရလဒ်၊ ဒီအပတ် cheat-sheet။

### Key Points

- Lab = enable စစ် → reboot (lab only) → status စစ်
- Enabled ဆိုရင် reboot ပြီးရင် ကိုယ်တိုင် ပြန်တက်တယ်
- Fail ရင် status → journalctl → unit file အစဉ်
- reset-failed နဲ့ failed state ရှင်းလို့ရ
- ရလဒ်ကို linux-notes ထဲ commit လုပ်

### Commands Step by Step

```bash
systemctl is-enabled hello
sudo reboot
systemctl status hello
journalctl -u hello -n 20
```

- `systemctl is-enabled hello` — Reboot မတိုင်ခင် enable ဖြစ်နေတာ အတည်ပြုတယ်။ Expected output: `enabled`။ `disabled` ပြရင် `sudo systemctl enable hello` အရင် လုပ်ပါ။ Common failure: ဒါ မစစ်ဘဲ reboot လုပ်ရင် service ပြန်မတက်ဘဲ ဘာကြောင့်လဲ ရှာနေရမယ် — အဲဒါကိုက သင်ခန်းစာပဲ။
  Parts: `systemctl is-enabled` = boot မှာ တက်မလား စစ်ပါ · `hello` = ကိုယ့် service
- `sudo reboot` — Lab server ကို reboot လုပ်တယ် (**lab မှာပဲ!**)။ Expected output: SSH connection ပြတ်သွားမယ် (`Connection closed`) — ပုံမှန်ပဲ။ စက္ကန့် ၃၀–၆၀ စောင့်ပြီး ပြန် SSH ဝင်ပါ။ Common failure: ပြန်ဝင်မရရင် နောက်ထပ် တစ်မိနစ် စောင့်ပါ၊ မရသေးရင် provider dashboard မှာ server အခြေအနေ စစ်ပါ။
  Parts: `sudo reboot` = server ကို ပြန်စပါ (LAB ONLY)
- `systemctl status hello` — Reboot ပြီးနောက် hello အခြေအနေ စစ်တယ်။ Expected output: ကိုယ် start မလုပ်ဘဲ `Active: active (running)` ဖြစ်နေပြီး Main PID အသစ် ဖြစ်နေမယ် — enable အလုပ်လုပ်တဲ့ သက်သေ။ Common failure: inactive ပြရင် enable မလုပ်ထားခဲ့တာ — `sudo systemctl enable --now hello` လုပ်ပြီး lab ကို ပြန်လုပ်ပါ။
  Parts: `systemctl status` = အခြေအနေ ပြပါ · `hello` = ကိုယ့် service
- `journalctl -u hello -n 20` — hello service ရဲ့ log နောက်ဆုံး ၂၀ ကြောင်း ပြတယ်။ Expected output: အချိန်နဲ့တကွ `hello from my service ...` ကြောင်းတွေ၊ reboot အမှတ်အသားပါ မြင်ရနိုင်တယ်။ Common failure: permission error ပြရင် sudo ထည့်ပြီး ပြန်ရိုက်ပါ။ နောက်အပတ်မှာ journalctl အပြည့်အစုံ သင်မယ်။
  Parts: `journalctl` = log ကြည့်တဲ့ command · `-u hello` = hello service ရဲ့ log ပဲ · `-n 20` = နောက်ဆုံး ၂၀ ကြောင်း

### Real Life Case

Real life case — server ကို maintenance အတွက် reboot လုပ်လိုက်တယ်၊ ပြန်တက်လာတော့ site က မတက်ဘူး။ စစ်ကြည့်တော့ nginx က inactive — တစ်ချိန်တုန်းက တစ်ယောက်ယောက်က disable လုပ်ထားခဲ့တာ။ Reboot မတိုင်ခင် `systemctl is-enabled` နဲ့ အရေးကြီး service တွေ စစ်တဲ့ အလေ့အကျင့်ရှိရင် ဒီပြဿနာ မဖြစ်ဘူး။ ဒီ lab က အဲဒီ အလေ့အကျင့်ကို တည်ဆောက်ပေးတာ။

---

## Terminal Practice

1. Service တစ်ခုရဲ့ အခြေအနေ အသေးစိတ် ပြတဲ့ command — Expected: `systemctl status nginx` (Hint: systemctl + status + နာမည်)
2. Service ကို အခု စတဲ့ command (sudo နဲ့) — Expected: `sudo systemctl start nginx` (Hint: start = အခု စ)
3. Reboot ပြီးရင် အလိုအလျောက် တက်အောင် + အခုလည်း စတဲ့ command — Expected: `sudo systemctl enable --now nginx` (Hint: enable + --now)
4. Enable လုပ်ထားလား အဖြေတို စစ်တဲ့ command — Expected: `systemctl is-enabled nginx` (Hint: is-enabled)
5. Unit file အကြောင်းအရာ ပြတဲ့ command — Expected: `systemctl cat nginx` (Hint: cat = file ပြတာ)
6. Unit file ပြင်ပြီးရင် systemd ကို ပြန်ဖတ်ခိုင်းတဲ့ command — Expected: `sudo systemctl daemon-reload` (Hint: daemon-reload)
7. Failed ဖြစ်နေတဲ့ service တွေ စာရင်းပြတဲ့ command — Expected: `systemctl --failed` (Hint: --failed)

## Checklist

- [ ] systemctl status/start/stop/restart/reload ကို လက်မြန်မြန် သုံးတတ်ပြီ
- [ ] enable နဲ့ start ကွာခြားချက်ကို ရှင်းပြတတ်ပြီ
- [ ] Unit file ရဲ့ [Unit]/[Service]/[Install] သုံးပိုင်းကို ဖတ်တတ်ပြီ
- [ ] Restart=on-failure က ဘာလုပ်လဲ ရှင်းပြတတ်ပြီ
- [ ] ကိုယ်ပိုင် hello service ဆောက်ပြီး run တတ်ပြီ
- [ ] Unit ပြင်ပြီးတိုင်း daemon-reload လုပ်ရတာ သိပြီ
- [ ] Reboot ပြီးရင် service ပြန်တက်တာ lab မှာ စမ်းပြီးပြီ
- [ ] ရလဒ်ကို linux-notes repo ထဲ commit + push လုပ်ပြီးပြီ

---

## Exam Cases

### Case 1

> Case: reboot ပြီးတိုင်း xray ပြန်မတက်ဘူး။ ဘာဖြစ်နိုင်လဲ၊ ဘယ်လို စစ်မလဲ။

Start နဲ့ enable ကွာခြားချက်ကို စဉ်းစားပါ။ is-enabled နဲ့ စစ်ပုံ၊ disabled ဖြစ်နေရင် enable လုပ်ပုံ၊ status မှာ Loaded ကြောင်းကို ဖတ်ပုံ စဉ်းစားပါ။

### Case 2

> Case: config ပြင်ပြီး restart လုပ်လိုက်တာ nginx လုံးဝ ပြန်မတက်ဘူး။ ဘာဖြစ်နိုင်လဲ၊ နောက်တစ်ခါ ဘယ်လို ကာကွယ်မလဲ။

Config စစ်တဲ့ command (nginx -t) နဲ့ reload vs restart ကွာခြားချက်ကို စဉ်းစားပါ။ Fail အကြောင်းရင်းကို status/journal မှာ ရှာပုံ စဉ်းစားပါ။

### Case 3

> Case: process ကို kill လုပ်လည်း service က ပြန်ပေါ်လာတယ်။ ဘာကြောင့်လဲ၊ အပြီးတိုင် ဘယ်လို ရပ်မလဲ။

Restart policy ကို စဉ်းစားပါ။ Process kill နဲ့ systemctl stop/disable ကွာခြားချက်ကို စဉ်းစားပါ။

---

## Cheat Sheet

```bash
systemctl status nginx   # အခြေအနေ အသေးစိတ်
systemctl is-active nginx   # run နေလား အဖြေတို
sudo systemctl start nginx   # အခု စ
sudo systemctl stop nginx   # အခု ရပ်
sudo systemctl restart nginx   # ရပ် + ပြန်စ
sudo systemctl reload nginx   # config ပြန်ဖတ် (မရပ်)
sudo systemctl enable nginx   # reboot မှာ အလိုအလျောက် တက်
sudo systemctl enable --now nginx   # enable + အခု စ
systemctl is-enabled nginx   # enable လုပ်ထားလား စစ်
systemctl cat nginx   # unit file ကြည့်
sudo systemctl daemon-reload   # unit ပြင်ပြီးရင် ပြန်ဖတ်ခိုင်း
systemctl --failed   # failed service စာရင်း
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[How Computers Really Run Your Code](#/deep/how-computers-run)** — Command တစ်ခုရိုက်တိုင်း အောက်ခြေမှာ process တစ်ခု မွေးလာပြီး syscall တွေနဲ့ kernel ကို စကားပြောနေတာပါ။ ဒီ mechanism ကို မြင်ရင် terminal က magic မဟုတ်တော့ဘူး။
