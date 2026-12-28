# Week 43 Notes — SRE — Handling Incidents
18–24 Oct 2027 · Certification & SRE

## Goal
Production ကျရင် professional လို တုံ့ပြန်တတ်အောင် — incident response ပထမ ၁၅ မိနစ်၊ runbook ရေးနည်း၊ blameless postmortem။

> Intro — ဒီအပတ်မှာ production ကျတဲ့အခါ professional လို တုံ့ပြန်တတ်အောင် သင်မယ်။ SRE (Site Reliability Engineering) ဆိုတာ စနစ်ကို ယုံကြည်စိတ်ချရအောင် ထိန်းတဲ့ အလုပ်ပဲ။ အဓိက သုံးခု — **incident response** (ကျတဲ့အခါ ပထမ ၁၅ မိနစ် ဘာလုပ်မလဲ)၊ **runbook** (ဖြစ်တတ်တဲ့ ပြဿနာတိုင်းအတွက် အဆင့်ဆင့် လမ်းညွှန်)၊ **postmortem** (ပြီးရင် အပြစ်မတင်ဘဲ သင်ယူတာ)။ William က VPN user တွေ ရှိနေပြီမို့ ဒါက သီအိုရီ မဟုတ်ဘူး — တကယ်သုံးရမယ့် skill ပဲ။ Lab က incident simulation — lab server ကို တမင်ချပြီး runbook နဲ့ ပြန်ဆယ်ရမယ်။ Production ကို တမင် ချတာ လုံးဝ မလုပ်ရ။

---

## Lesson 1 — Incident Response: The First 15 Minutes

### Theory
**Incident ဆိုတာ** user တွေကို ထိခိုက်စေတဲ့ မမျှော်လင့်တဲ့ ပြဿနာပဲ — server down တာ၊ လိုင်းအရမ်းနှေးတာ၊ login မရတာ။ Incident ဖြစ်တဲ့အခါ အရေးကြီးဆုံးက **ခေါင်းအေးအေးထားတာ** ပဲ။ Panic ဖြစ်ရင် command မှားရိုက်တာ၊ မစစ်ဘဲ restart လုပ်တာ၊ အထောက်အထား (log) တွေ ပျက်သွားတာ ဖြစ်တတ်တယ်။ Professional တွေက panic မဖြစ်တာ မဟုတ်ဘူး — လုပ်ရမယ့် အဆင့်တွေကို ကြိုသိထားလို့ လက်က အလိုအလျောက် လုပ်သွားတာ။

**ပထမ ၁၅ မိနစ် အစဉ် — သိ၊ အကဲဖြတ်၊ ဆက်သွယ်။** (၁) **သိ (detect/confirm)**: တကယ် ကျတာလား၊ တစ်ယောက်တည်းရဲ့ ပြဿနာလား အတည်ပြုပါ။ ကိုယ်တိုင် စမ်းကြည့်ပါ၊ monitoring/uptime စစ်ပါ။ (၂) **အကဲဖြတ် (assess)**: ဘယ်သူတွေ ထိခိုက်လဲ၊ ဘယ်လောက် ဆိုးလဲ (severity)၊ ဘယ်အချိန်က စလဲ။ (၃) **ဆက်သွယ် (communicate)**: user တွေကို 'သိပါတယ်၊ စစ်နေပါတယ်' လို့ အရင် ပြောပါ — အဖြေမသိသေးရင်တောင်။ တိတ်နေတာက user တွေကို ပိုစိုးရိမ်စေပြီး message တွေ ထပ်ထပ်လာစေတယ်။

**Severity အဆင့်ခွဲပါ** — ဥပမာ: **SEV1** = user အကုန် သုံးမရ (server down)၊ **SEV2** = user တစ်စိတ်တစ်ပိုင်း ထိခိုက် ဒါမှမဟုတ် အရမ်းနှေး၊ **SEV3** = သေးငယ်တဲ့ ပြဿနာ၊ workaround ရှိ။ Severity က ဘယ်လောက် မြန်မြန် တုံ့ပြန်ရမလဲ၊ ဘယ်သူတွေကို နှိုးရမလဲ ဆုံးဖြတ်ပေးတယ်။ VPN အတွက်ဆိုရင် — Singapore server down = SEV1၊ user တချို့ လိုင်းနှေး = SEV2၊ admin panel မှာ စာလုံးပေါင်းမှား = SEV3။ အကုန်လုံးကို SEV1 လို သဘောထားရင် တကယ့် SEV1 မှာ အားကုန်နေမယ်။

**ပြင်ဖို့ မလောပါနဲ့၊ အရင် နားလည်ပါ** — အဖြစ်များတဲ့ အမှားက ဘာဖြစ်လဲ မသိဘဲ restart လုပ်လိုက်တာ။ Restart က ပြဿနာကို ခဏဖျောက်ပေးနိုင်ပေမယ့် အကြောင်းရင်းကို ဖျောက်ပစ်ပြီး log တွေပါ ပျောက်သွားတတ်တယ်။ နောက်တစ်ခါ ထပ်ဖြစ်ရင် ဘာမှမသိဘဲ ပြန်စရမယ်။ မှန်တဲ့အစဉ် — အရင် ကြည့် (log၊ status၊ resource)၊ မှတ်ထား (screenshot/note)၊ ပြီးမှ ပြင်။ ဒါပေမယ့် user တွေ အကုန်ကျနေပြီး restart က မြန်မြန် ပြန်ရစေမယ်ဆိုရင် အဲဒါကိုလည်း စဉ်းစားရတယ် — trade-off ပဲ။ ဆုံးဖြတ်ချက်ကို မှတ်ထားပါ။

**Timeline မှတ်ပါ** — Incident စတဲ့အချိန်ကနေ မှတ်တမ်း ရေးပါ။ ဘယ်အချိန်မှာ သိလဲ၊ ဘာစစ်လဲ၊ ဘာတွေ့လဲ၊ ဘာလုပ်လဲ။ ဒါက postmortem (Module 4) အတွက် အထောက်အထားပဲ။ မှတ်တမ်းမရှိရင် postmortem က ခန့်မှန်းချက်တွေပဲ ဖြစ်သွားမယ်။ စာရွက်တစ်ရွက် ဒါမှမဟုတ် notes file တစ်ခုမှာ အချိန်နဲ့ တစ်ကြောင်းစီ ရေးသွားရုံပဲ။

### Real Life Case
Real life case — ညသန်းခေါင် VPN user တွေ 'လိုင်းကျတယ်' လို့ message တွေ ပို့လာတယ်။ Admin က panic ဖြစ်ပြီး server ကို တန်းပြီး reboot လုပ်လိုက်တယ်။ လိုင်းပြန်ရသွားပေမယ့် ဘာကြောင့်ကျလဲ မသိလိုက်ဘူး။ နောက်တစ်ပတ်မှာ ထပ်ကျတယ်၊ ထပ်ပြီး reboot၊ ဒီလိုနဲ့ ပြဿနာက ဆက်ဖြစ်နေတယ်။ တခြား admin က အရင် log ကြည့်တယ် — disk ပြည့်နေတာ တွေ့တယ်၊ log file အဟောင်းတွေ ရှင်းပြီး disk alert ထည့်လိုက်တယ်။ ပြဿနာ အပြီးတိုင် ပျောက်သွားတယ်။ ကွာခြားချက်က ပထမ ၁၅ မိနစ် အလေ့အကျင့်ပဲ။

### Commands and Tasks
```bash
uptime
systemctl status nginx --no-pager
journalctl -u nginx --since "15 min ago" --no-pager
df -h
```
- `uptime` — Server ဘယ်လောက်ကြာ run နေပြီလဲနဲ့ load average စစ်တယ်။ Expected output: `up 12 days, load average: 0.50, 0.30, 0.20` လိုမျိုး။ Uptime က မိနစ်ပိုင်းပဲ ရှိရင် server က မကြာသေးခင်က restart ဖြစ်ထားတာ — သဲလွန်စပဲ။ Common failure: load ကို core အရေအတွက်နဲ့ မနှိုင်းဘဲ ဆုံးဖြတ်တာ — `nproc` နဲ့ တွဲစစ်ပါ။
  - `uptime` = run နေတဲ့အချိန် + load average
- `systemctl status nginx --no-pager` — nginx service အခြေအနေ စစ်တယ် (service နာမည်ကို ကိုယ့်ဟာနဲ့ အစားထိုးပါ)။ Expected output: `Active: active (running)` ဒါမှမဟုတ် `failed` နဲ့ နောက်ဆုံး log ကြောင်းတွေ။ Common failure: service နာမည် မှားရင် `Unit not found` ပြမယ် — `systemctl list-units --type=service` နဲ့ စစ်ပါ။
  - `systemctl status` = service အခြေအနေ ပြပါ
  - `nginx` = စစ်မယ့် service (ဥပမာ)
  - `--no-pager` = pager မဖွင့်ဘဲ တန်းပြ
- `journalctl -u nginx --since "15 min ago" --no-pager` — nginx ရဲ့ ပြီးခဲ့တဲ့ ၁၅ မိနစ် log ကြည့်တယ်။ Expected output: အချိန်နဲ့ log စာကြောင်းတွေ၊ error ရှိရင် မြင်ရမယ်။ Common failure: ဘာမှ မထွက်ရင် အဲဒီအချိန်အတွင်း log မရှိတာ ဒါမှမဟုတ် service နာမည် မှားတာ။
  - `journalctl -u nginx` = nginx service log
  - `--since "15 min ago"` = ပြီးခဲ့တဲ့ ၁၅ မိနစ်ကစ
  - `--no-pager` = pager မဖွင့်ဘဲ တန်းပြ
- `df -h` — Disk ပြည့်နေလား စစ်တယ် — incident အကြောင်းရင်း အဖြစ်များဆုံးထဲက တစ်ခု။ Expected output: Use% column — 100% ဆိုရင် disk ပြည့်နေတာ။ Common failure: မရှိသလောက်ပဲ။ Disk ပြည့်ရင် service တွေက log ရေးမရ၊ file ဆောက်မရဘဲ ကျတတ်တယ်။
  - `df -h` = disk အသုံးပြုမှု MB/GB ပုံစံနဲ့ ပြ

### Quiz Review
- Incident ဖြစ်ရင် ပထမ ၁၅ မိနစ် အစဉ်က? — **သိ/အတည်ပြု၊ အကဲဖြတ်၊ user တွေကို ဆက်သွယ်** (Detect → assess → communicate။ အဖြေမသိသေးရင်တောင် user ကို အသိပေးပါ။)
- ဘာဖြစ်လဲ မသိဘဲ restart တန်းလုပ်တာ ဘာကြောင့် မကောင်းလဲ? — **အကြောင်းရင်းနဲ့ log အထောက်အထား ပျောက်သွားပြီး ထပ်ဖြစ်ရင် ဘာမှမသိဘူး** (အရင် ကြည့်၊ မှတ်ထား၊ ပြီးမှ ပြင်ပါ။ Restart က trade-off ဖြစ်နိုင်ပေမယ့် ဆုံးဖြတ်ချက်ကို မှတ်ထားရမယ်။)
- SEV1 incident ဆိုတာ? — **User အကုန် သုံးမရတဲ့ အခြေအနေ** (Severity က တုံ့ပြန်အမြန်နှုန်းနဲ့ ဘယ်သူတွေကို နှိုးရမလဲ ဆုံးဖြတ်ပေးတယ်။)

---

## Lesson 2 — Triage and Communication During an Incident

### Theory
**Triage ဆိုတာ** ဆေးရုံမှာ လူနာတွေကို အရေးကြီးဆုံးကနေ စီသလိုပဲ — incident မှာ ဘာကို အရင် လုပ်ရမလဲ စီတာ။ စည်းကမ်း — **user ထိခိုက်မှု ရပ်ဖို့က အရင်၊ အကြောင်းရင်း အပြည့်အစုံ နားလည်ဖို့က နောက်။** ဥပမာ config မှားလို့ service ကျနေရင် အရင် config အဟောင်း (backup) ကို ပြန်တင်ပြီး service ပြန်ရအောင် လုပ်ပါ (rollback)၊ ဘာကြောင့်မှားလဲက နောက်မှ စစ်ပါ။ User တွေ စောင့်နေတဲ့အချိန်မှာ root cause ကို နာရီချီ ရှာနေတာ မှားတယ်။

**Rollback က အကောင်းဆုံး လက်နက်** — ပြောင်းလဲမှုတစ်ခု (deploy၊ config edit၊ update) ပြီးမှ ပြဿနာ စတယ်ဆိုရင် အဲဒီပြောင်းလဲမှုက တရားခံဖြစ်ဖို့ များတယ်။ အမြန်ဆုံးပြင်နည်းက အရင်အခြေအနေကို ပြန်သွားတာ (rollback) ပဲ။ ဒါကြောင့် config မပြောင်းခင် backup လုပ်တဲ့ အလေ့အကျင့်က အရေးကြီးတာ — `cp config.conf config.conf.bak` တစ်ကြောင်းက incident တစ်ခုလုံးကို ကယ်နိုင်တယ်။ Git နဲ့ config ထိန်းထားရင် `git revert` ဒါမှမဟုတ် အရင် commit ကို ပြန်သွားလို့ရတယ်။

**Communication cadence** — Incident အတွင်းမှာ user တွေကို ပုံမှန် update ပေးပါ။ ပထမ message: 'ပြဿနာကို သိပါတယ်၊ စစ်နေပါတယ်'။ နောက် update တွေ: 'အကြောင်းရင်း တွေ့ပါပြီ၊ ပြင်နေပါတယ်၊ ခန့်မှန်း မိနစ် ၃၀ ကြာပါမယ်'။ ပြီးရင်: 'ပြန်ရပါပြီ၊ စောင့်ကြည့်နေပါတယ်'။ မသေချာတဲ့ အချိန်ကို ကတိမပေးပါနဲ့ — 'မိနစ် ၁၀ အတွင်း ရမယ်' လို့ ပြောပြီး မရရင် ယုံကြည်မှု ကျတယ်။ 'စစ်နေပါတယ်၊ နောက် update ကို ၃၀ မိနစ်အတွင်း ပေးပါမယ်' က ပိုကောင်းတယ် — update အချိန်ကိုပဲ ကတိပေးပါ။

**တစ်ယောက်တည်း လုပ်နေရင်လည်း role ခွဲပါ** — အဖွဲ့ကြီးတွေမှာ incident commander (ဆုံးဖြတ်သူ)၊ operator (command ရိုက်သူ)၊ communicator (user ကို ပြောသူ) ခွဲထားတယ်။ William က တစ်ယောက်တည်း ဖြစ်နိုင်တယ် — ဒါပေမယ့် စိတ်ထဲမှာ role ခွဲထားပါ။ Command ရိုက်နေတုန်း message တွေ ဖြေနေရင် နှစ်ခုလုံး မှားတတ်တယ်။ နည်းလမ်း — ၁၀ မိနစ် ပြင်တာကို အာရုံစိုက်၊ ပြီးရင် ၂ မိနစ် update ပေး၊ ထပ်လုပ်။

**Incident ပြီးပြီလို့ ဘယ်တော့ ပြောမလဲ** — Service ပြန်တက်ရုံနဲ့ မပြီးဘူး။ Verify လုပ်ပါ — ကိုယ်တိုင် user လို စမ်းကြည့်ပါ (VPN ချိတ်ကြည့်၊ page ဖွင့်ကြည့်)၊ log မှာ error ဆက်ရှိနေလား စစ်ပါ၊ resource (CPU/RAM/disk) ပုံမှန်ပြန်ဖြစ်လား ကြည့်ပါ။ ပြီးရင် 'ပြန်ရပါပြီ၊ စောင့်ကြည့်နေပါတယ်' လို့ ပြောပြီး အနည်းဆုံး နာရီဝက်လောက် စောင့်ကြည့်ပါ။ ချက်ချင်း 'အကုန်ကောင်းပြီ' ပြောပြီး ထပ်ကျရင် ယုံကြည်မှု ပိုကျတယ်။

### Real Life Case
Real life case — Deploy အသစ်တင်ပြီး ၅ မိနစ်မှာ user တွေ ကျတယ်လို့ ပြောလာတယ်။ Admin က code ကို debug လုပ်ဖို့ နာရီဝက် ကြိုးစားတယ်၊ user တွေ ဆက်ကျနေတယ်။ နောက် admin က အရင် version ကို rollback လုပ်လိုက်တယ် — ၃ မိနစ်အတွင်း ပြန်ရတယ်။ ပြီးမှ အေးအေးဆေးဆေး debug လုပ်တယ်။ သင်ခန်းစာ — **အရင် ပြန်ရအောင်လုပ် (mitigate)၊ ပြီးမှ အကြောင်းရင်း ရှာ (root cause)**။

### Commands and Tasks
```bash
cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak
nginx -t
curl -I https://example.com
free -h
```
- `cp /etc/nginx/nginx.conf /etc/nginx/nginx.conf.bak` — Config မပြောင်းခင် backup လုပ်တယ် (path က ဥပမာ)။ Expected output: ဘာမှ မပြဘူး။ ဒီတစ်ကြောင်းက rollback ကို ဖြစ်နိုင်စေတယ်။ Common failure: permission မရှိရင် sudo လိုတယ်။ Backup file နာမည်မှာ ရက်စွဲထည့်ရင် ပိုကောင်းတယ်။
  - `cp` = file ကူးပါ
  - `/etc/nginx/nginx.conf` = မူရင်း config (ဥပမာ)
  - `/etc/nginx/nginx.conf.bak` = backup file
- `nginx -t` — nginx config မှန်မမှန် စစ်တယ် — restart မလုပ်ခင် အမြဲ စစ်ရမယ့် command။ Expected output: `syntax is ok` နဲ့ `test is successful`။ Common failure: error ပြရင် ဘယ် file၊ ဘယ်စာကြောင်းမှာ မှားလဲ ပြတယ် — အဲဒါကို ပြင်ပြီးမှ restart လုပ်ပါ၊ မဟုတ်ရင် service က တက်မလာဘဲ ပိုဆိုးသွားမယ်။
  - `nginx` = nginx program
  - `-t` = config စမ်းစစ်ပါ (test)
- `curl -I https://example.com` — Website ပြန်တုံ့ပြန်လား စစ်တယ် (example.com က ဥပမာ — ကိုယ့် site နဲ့ အစားထိုးပါ)။ Expected output: `HTTP/2 200` လိုမျိုး status ကြောင်း။ 502/503 ဆိုရင် backend ပြဿနာ၊ timeout ဆိုရင် server မတုံ့ပြန်။ Common failure: DNS မရရင် `Could not resolve host` ပြမယ် — အဲဒါက DNS ပြဿနာ သဲလွန်စ။
  - `curl` = URL ကို request ပို့ပါ
  - `-I` = header ပဲ ယူပါ
  - `https://example.com` = စစ်မယ့် site (ဥပမာ)
- `free -h` — RAM အခြေအနေ စစ်တယ် — memory ကုန်လို့ service ကျတာ ဖြစ်တတ်တယ်။ Expected output: Mem ကြောင်း၊ available column ကို ကြည့်ပါ။ Common failure: free နည်းတာကို ကြည့်ပြီး လန့်တာ — available က အမှန်ပဲ (Week 5)။
  - `free -h` = RAM/swap အခြေအနေ MB/GB ပုံစံနဲ့ ပြ

### Quiz Review
- Deploy ပြီးမှ service ကျသွားတယ်။ အမြန်ဆုံး လုပ်သင့်တာက? — **အရင် version ကို rollback လုပ်ပြီး service ပြန်ရအောင်လုပ်၊ ပြီးမှ debug** (Mitigate အရင်၊ root cause နောက်။ Rollback က အမြန်ဆုံး ပြင်နည်းဖြစ်တတ်တယ်။)
- User ကို update ပေးတဲ့အခါ ဘာကို ကတိပေးသင့်လဲ? — **'နောက် update ကို ၃၀ မိနစ်အတွင်း ပေးမယ်'** (ပြင်ပြီးမယ့်အချိန်က မသေချာဘူး။ Update ပေးမယ့်အချိန်ကိုပဲ ကတိပေးပါ။)
- Service ပြန်တက်လာပြီ။ Incident ပြီးပြီလား? — **မဟုတ်သေးဘူး — user လို စမ်းကြည့်၊ log/resource စစ်၊ စောင့်ကြည့်ပြီးမှ ပြောပါ** (Verify + စောင့်ကြည့်ချိန် လိုတယ်။ ချက်ချင်း ကြေညာပြီး ထပ်ကျရင် ယုံကြည်မှု ပိုကျတယ်။)

---

## Lesson 3 — Writing Runbooks That Work at 3 AM

### Theory
**Runbook ဆိုတာ** ဖြစ်တတ်တဲ့ ပြဿနာတစ်ခုအတွက် အဆင့်ဆင့် လုပ်ရမယ့်စာရင်းပဲ။ ရည်ရွယ်ချက်က — ညသန်းခေါင် အိပ်ချင်မူးတူးနဲ့ ထလာတဲ့အခါတောင် စဉ်းစားစရာမလိုဘဲ လိုက်လုပ်လို့ရအောင်။ Runbook ကောင်းရင် incident တုံ့ပြန်ချိန် တိုတယ်၊ အမှားနည်းတယ်၊ တခြားလူလည်း လိုက်လုပ်နိုင်တယ်။ Runbook မရှိရင် ပြဿနာတိုင်းကို အစက ပြန်စဉ်းစားရတယ်။

**Runbook တစ်ခု ပါရမယ့် အပိုင်းတွေ** — (၁) **Title**: ပြဿနာနာမည် (ဥပမာ 'VPN Server Down')၊ (၂) **Symptoms**: ဘယ်လို သိရမလဲ (user report၊ monitoring alert)၊ (၃) **Checks**: အစဉ်လိုက် စစ်ရမယ့် command တွေ၊ expected output နဲ့အတူ၊ (၄) **Fixes**: တွေ့တဲ့အကြောင်းရင်းအလိုက် ပြင်နည်း၊ (၅) **Verify**: ပြန်ရပြီလား ဘယ်လို အတည်ပြုမလဲ၊ (၆) **Escalate**: ကိုယ်မရရင် ဘယ်သူ့ကို ဆက်သွယ်မလဲ။ ဒီပုံစံကို runbook တိုင်းမှာ တူအောင်ထားရင် ရှာရလွယ်တယ်။

**Command တွေကို copy-paste လုပ်လို့ရအောင် ရေးပါ** — Runbook ထဲက command ကို ရိုက်ရတဲ့လူက စဉ်းစားစရာ မလိုရဘူး။ ဥပမာ 'log ကြည့်ပါ' လို့ မရေးဘဲ `journalctl -u nginx --since '15 min ago' --no-pager` လို့ အပြည့်ရေးပါ။ Expected output ကိုပါ ရေးပါ — 'Active: active (running) မြင်ရင် service ကောင်းတယ်၊ failed မြင်ရင် Step 4 ကို သွား'။ ဆုံးဖြတ်ချက်တွေကို runbook ထဲမှာ ကြိုချထားပါ။

**ဘယ် runbook တွေ အရင် ရေးရမလဲ** — ဖြစ်ဖူးတဲ့ ပြဿနာတွေကနေ စပါ။ William ရဲ့ VPN အတွက်ဆိုရင် — server down၊ disk ပြည့်၊ certificate သက်တမ်းကုန်၊ user တွေ ချိတ်မရ၊ လိုင်းအရမ်းနှေး။ Incident တစ်ခါဖြစ်ပြီးတိုင်း runbook တစ်ခု ထပ်ရေးပါ ဒါမှမဟုတ် ရှိတာကို update လုပ်ပါ။ Runbook က အသက်ရှင်နေတဲ့ document ပဲ — server ပြောင်းရင် runbook လည်း ပြောင်းရမယ်။ မသုံးတော့တဲ့ command ပါတဲ့ runbook က အန္တရာယ်ရှိတယ်။

**Runbook ကို စမ်းပါ** — ရေးထားရုံနဲ့ မလုံလောက်ဘူး။ Lab မှာ ပြဿနာကို တမင်ဖန်တီးပြီး runbook အတိုင်း လိုက်လုပ်ကြည့်ပါ (Module 5 lab)။ အဆင့်လွတ်နေတာ၊ command မှားနေတာတွေ အဲဒီမှာ ပေါ်လာမယ်။ တကယ့် incident မှာ runbook က ပထမဆုံးစမ်းတာ မဖြစ်သင့်ဘူး။ စမ်းပြီးရင် ရက်စွဲမှတ်ထားပါ — 'last tested: 2027-10-20' လိုမျိုး။

### Real Life Case
Real life case — Certificate သက်တမ်းကုန်လို့ site ကျတယ်။ ပထမအကြိမ်မှာ ပြင်ဖို့ ၂ နာရီ ကြာတယ် — ဘယ် cert လဲ၊ ဘယ်လို renew လုပ်ရလဲ ရှာနေရလို့။ Admin က runbook ရေးထားလိုက်တယ်။ နောက်တစ်ခါ ဖြစ်တော့ runbook အတိုင်း ၁၀ မိနစ်နဲ့ ပြီးတယ်။ Runbook ရဲ့ တန်ဖိုးက ဒါပဲ — ဒုတိယအကြိမ်က ပထမအကြိမ်ထက် အများကြီး မြန်တယ်။

### Commands and Tasks
```bash
Task: create the runbook file
mkdir -p runbooks
grep -rn "TODO" runbooks/
git add runbooks/ && git commit -m "add vpn-server-down runbook"
```
- `Task: create the runbook file` — Task card — ကိုယ့် computer မှာ linux-notes repo ထဲ `runbooks/` folder ဆောက်ပြီး `runbooks/vpn-server-down.md` file ဆောက်ပါ။ Title, Symptoms, Checks, Fixes, Verify, Escalate အပိုင်းတွေ ထည့်ပါ။ Expected result: အပိုင်းခေါင်းစဉ်တွေ ပါတဲ့ file။ Common failure: တစ်ခါတည်း အပြည့်ရေးဖို့ ကြိုးစားပြီး မပြီးတာ — အရင် အပိုင်းခေါင်းစဉ်တွေနဲ့ သိသလောက် ဖြည့်ပါ၊ နောက်မှ ထပ်ဖြည့်ပါ။
  - `Task: create the runbook file` = runbook file ဆောက်ပါ
- `mkdir -p runbooks` — Runbook တွေ ထားမယ့် folder ဆောက်တယ် (ကိုယ့် computer၊ repo folder ထဲမှာ)။ Expected output: ဘာမှ မပြဘူး။ `-p` က folder ရှိပြီးသားဆိုရင်လည်း error မပြဘူး။ Common failure: repo အပြင်မှာ ဆောက်မိတာ — `pwd` နဲ့ နေရာ စစ်ပါ။
  - `mkdir` = folder ဆောက်ပါ
  - `-p` = ရှိပြီးသားဆိုလည်း error မပြ
  - `runbooks` = folder နာမည်
- `grep -rn "TODO" runbooks/` — Runbook တွေထဲမှာ မပြီးသေးတဲ့ TODO တွေ ရှာတယ်။ Expected output: TODO ပါတဲ့ စာကြောင်းတွေ၊ file နာမည်နဲ့ စာကြောင်းနံပါတ်ပါ။ Common failure: ဘာမှ မထွက်ရင် TODO မရှိတာ — ကောင်းတဲ့သတင်းပဲ။
  - `grep -rn` = folder တစ်ခုလုံး ရှာ၊ စာကြောင်းနံပါတ်ပါ
  - `"TODO"` = ရှာမယ့် စာသား
  - `runbooks/` = ရှာမယ့် folder
- `git add runbooks/ && git commit -m "add vpn-server-down runbook"` — Runbook ကို commit လုပ်တယ်။ Expected output: commit အကျဉ်းချုပ်။ Common failure: commit message မပါရင် editor ပွင့်လာမယ် — `-m` သုံးပါ။ Runbook ကို Git မှာ ထားရင် ပြောင်းလဲမှု မှတ်တမ်း ရှိပြီး ဘယ်နေရာကမဆို ကြည့်လို့ရတယ်။
  - `git add runbooks/` = runbook folder ကို stage လုပ်
  - `&&` = အောင်မြင်မှ နောက်ဟာ run
  - `git commit -m "..."` = message နဲ့ commit လုပ်

### Quiz Review
- Runbook ကောင်းရဲ့ လက္ခဏာက? — **ညသန်းခေါင် အိပ်ချင်မူးတူးနဲ့လည်း စဉ်းစားစရာမလိုဘဲ လိုက်လုပ်လို့ရတာ** (Command တွေ copy-paste လုပ်လို့ရ၊ expected output ပါ၊ ဆုံးဖြတ်ချက်တွေ ကြိုချထားရမယ်။)
- Runbook ထဲမှာ 'log ကြည့်ပါ' လို့ ရေးတာ ဘာကြောင့် မကောင်းလဲ? — **ဘယ် command၊ ဘယ် service၊ ဘာမြင်ရင် ဘာလုပ်ရမလဲ မပါလို့** (အပြည့်အစုံ command + expected output + နောက်အဆင့် ပါရမယ်။)

---

## Lesson 4 — Postmortems: Blameless and Useful

### Theory
**Postmortem ဆိုတာ** incident ပြီးရင် ဘာဖြစ်ခဲ့လဲ၊ ဘာသင်ယူလဲ၊ ဘာပြင်မလဲ ရေးတဲ့ မှတ်တမ်းပဲ။ ရည်ရွယ်ချက်က အပြစ်တင်ဖို့ မဟုတ်ဘူး — တူညီတဲ့ incident ထပ်မဖြစ်အောင် စနစ်ကို ပြင်ဖို့။ Postmortem မရေးရင် incident က ဒုက္ခပဲ ခံရပြီး သင်ခန်းစာ မရဘူး။ ရေးရင် ဒုက္ခက ရင်းနှီးမြှုပ်နှံမှု ဖြစ်သွားတယ်။

**Blameless culture** — 'ဘယ်သူ မှားလဲ' လို့ မမေးဘဲ 'စနစ်က ဘာကြောင့် ဒီအမှားကို ဖြစ်ခွင့်ပေးလဲ' လို့ မေးပါ။ ဥပမာ admin က config မှားရိုက်လို့ service ကျတယ် ဆိုရင် — မေးခွန်းက 'ဘာကြောင့် မှားရိုက်လဲ' မဟုတ်ဘူး၊ 'ဘာကြောင့် config စစ်တဲ့ step (`nginx -t`) မရှိလဲ၊ backup ဘာကြောင့် မရှိလဲ' ပဲ။ လူကို အပြစ်တင်ရင် နောက်တစ်ခါ လူတွေက အမှားကို ဖုံးကွယ်လာမယ်၊ စနစ်ကို ပြင်ရင် အမှားက ထပ်မဖြစ်တော့ဘူး။ တစ်ယောက်တည်း လုပ်နေရင်လည်း ကိုယ့်ကိုယ်ကို အပြစ်မတင်ပါနဲ့ — စနစ်ကို ပြင်ပါ။

**Postmortem ပုံစံ** — (၁) **Summary**: ဘာဖြစ်ခဲ့လဲ တစ်ပိုဒ်၊ (၂) **Impact**: ဘယ်သူတွေ၊ ဘယ်လောက်ကြာ ထိခိုက်လဲ၊ (၃) **Timeline**: အချိန်နဲ့ ဖြစ်ရပ်တွေ (Module 1 မှာ မှတ်ထားတာ)၊ (၄) **Root cause**: တကယ့် အကြောင်းရင်း၊ (၅) **What went well / what went poorly**: ကောင်းခဲ့တာ၊ ဆိုးခဲ့တာ၊ (၆) **Action items**: ဘာပြင်မလဲ၊ ဘယ်သူ၊ ဘယ်တော့။ Action item မပါတဲ့ postmortem က စာစီစာကုံးပဲ — ပြင်ဆင်ချက်တွေ တကယ်လုပ်မှ တန်ဖိုးရှိတယ်။

**Root cause ကို နက်နက် ရှာပါ — '5 Whys'** — 'ဘာကြောင့်' ကို ငါးခါလောက် ဆက်မေးပါ။ ဥပမာ — Service ကျတယ် → ဘာကြောင့်? Disk ပြည့်လို့ → ဘာကြောင့် ပြည့်လဲ? Log file ကြီးလာလို့ → ဘာကြောင့်? Log rotation မရှိလို့ → ဘာကြောင့်? Setup တုန်းက မထည့်ခဲ့လို့၊ alert လည်း မရှိလို့။ Root cause က 'disk ပြည့်တာ' မဟုတ်ဘူး — 'log rotation နဲ့ disk alert မရှိတာ' ပဲ။ အဲဒါကို ပြင်မှ ထပ်မဖြစ်မှာ။

**Action item တွေကို လိုက်လုပ်ပါ** — Postmortem ရေးပြီး action item တွေ မလုပ်ရင် နောက် incident က အတူတူပဲ ထပ်ဖြစ်မယ်။ Action item တိုင်းမှာ ပိုင်ရှင်နဲ့ ရက်စွဲ ထည့်ပါ (တစ်ယောက်တည်းဆိုရင် ကိုယ်ပဲ၊ ရက်စွဲတော့ ထည့်ပါ)။ ပြီးရင် checklist မှာ မှတ်ပါ။ Incident တစ်ခုကနေ action item ၂ ခု၊ ၃ ခု ပြီးအောင်လုပ်တာက postmortem ၁၀ ခု ရေးပြီး ဘာမှမလုပ်တာထက် သာတယ်။

### Real Life Case
Real life case — Company တစ်ခုမှာ engineer က မှားတဲ့ command ရိုက်လို့ database ကျသွားတယ်။ Postmortem မှာ သူ့ကို အပြစ်မတင်ဘဲ 'ဘာကြောင့် တစ်ကြောင်းတည်းနဲ့ database တစ်ခုလုံး ကျလို့ရလဲ' လို့ မေးတယ်။ ရလဒ် — confirmation step ထည့်တယ်၊ backup ကို အလိုအလျောက် စစ်တယ်။ နောက်ပိုင်း တူညီတဲ့ အမှား ထပ်ဖြစ်ပေမယ့် စနစ်က ကာကွယ်ပေးလိုက်တယ်။ Blameless postmortem ရဲ့ တန်ဖိုးက ဒါပဲ။

### Commands and Tasks
```bash
Task: write the postmortem template
date -u
last reboot | head -3
git log --oneline -5
```
- `Task: write the postmortem template` — Task card — ကိုယ့် computer မှာ `runbooks/postmortem-template.md` ဆောက်ပြီး Summary, Impact, Timeline, Root Cause, What Went Well, What Went Poorly, Action Items အပိုင်းတွေ ထည့်ပါ။ Expected result: နောက် incident မှာ ဖြည့်ရုံပဲ ရှိတဲ့ template။ Common failure: incident ဖြစ်မှ ပုံစံစဉ်းစားတာ — template ကြိုရှိရင် ရေးရတာ မြန်တယ်။
  - `Task: write the postmortem template` = postmortem ပုံစံ ဆောက်ပါ
- `date -u` — UTC အချိန် ပြတယ် — timeline မှတ်တဲ့အခါ timezone ရှင်းအောင် UTC သုံးတာ အလေ့အကျင့်ကောင်းပဲ။ Expected output: `Wed Oct 20 09:00:00 UTC 2027` လိုမျိုး။ Common failure: local time နဲ့ UTC ရောမှတ်တာ — timeline တစ်ခုလုံးမှာ တစ်ခုတည်း သုံးပါ။
  - `date` = ရက်စွဲ/အချိန် ပြပါ
  - `-u` = UTC အချိန်နဲ့ ပြပါ
- `last reboot | head -3` — Server နောက်ဆုံး reboot ဖြစ်ခဲ့တဲ့အချိန်တွေ ပြတယ်။ Expected output: reboot ရက်စွဲတွေ။ Incident timeline မှာ 'server က ဘယ်အချိန် restart ဖြစ်လဲ' သိဖို့ သုံးတယ်။ Common failure: မှတ်တမ်းမရှိရင် ဘာမှ မထွက်ဘူး — အဲဒါလည်း သတင်းပဲ။
  - `last reboot` = reboot မှတ်တမ်း ပြပါ
  - `| head -3` = အပေါ်ဆုံး ၃ ကြောင်း
- `git log --oneline -5` — နောက်ဆုံး commit ၅ ခု ပြတယ် — 'မကြာသေးခင်က ဘာပြောင်းခဲ့လဲ' စစ်ဖို့။ Expected output: commit hash အတိုနဲ့ message တွေ။ Common failure: repo မဟုတ်တဲ့ folder မှာ ရိုက်ရင် error ပြမယ်။ Config ကို Git မှာ ထားရင် incident အကြောင်းရင်း ရှာရတာ လွယ်တယ်။
  - `git log` = commit မှတ်တမ်း ပြပါ
  - `--oneline -5` = တစ်ကြောင်းစီ၊ နောက်ဆုံး ၅ ခု

### Quiz Review
- Blameless postmortem ဆိုတာ? — **'ဘယ်သူမှားလဲ' မဟုတ်ဘဲ 'စနစ်က ဘာကြောင့် ဖြစ်ခွင့်ပေးလဲ' လို့ မေးတာ** (လူကို အပြစ်တင်ရင် အမှားဖုံးကွယ်လာမယ်။ စနစ်ကို ပြင်ရင် ထပ်မဖြစ်တော့ဘူး။)
- '5 Whys' ရဲ့ ရည်ရွယ်ချက်က? — **မျက်နှာပြင် အကြောင်းရင်းကနေ တကယ့် root cause ထိ နက်နက်ရှာဖို့** ('Disk ပြည့်လို့' က root cause မဟုတ်ဘူး — 'log rotation/alert မရှိလို့' ကမှ ပြင်ရမယ့်နေရာ။)

---

## Lesson 5 — Guided Lab: Incident Simulation

### Theory
ဒီ lab မှာ **lab server ကို တမင်ချပြီး** runbook နဲ့ ပြန်ဆယ်ရမယ်။ Roadmap lab အတိုင်း — 'incident simulation — server တမင်ချပြီး runbook နဲ့ ပြန်ဆယ်'။ အရေးကြီးဆုံး စည်းကမ်း — **lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ၊ production မှာ လုံးဝ မလုပ်ရ။** SSH ဝင်ပြီးရင် `hostname` နဲ့ lab ဟုတ်မဟုတ် အရင် အတည်ပြုပါ။

**Simulation ပုံစံ** — အဆင့် ၃ ဆင့်။ (၁) ပြဿနာ ဖန်တီးပါ (ဥပမာ nginx service ကို ရပ်ထားတာ ဒါမှမဟုတ် config ကို တမင် မှားအောင် ပြင်တာ)။ (၂) ခဏနားပြီး 'incident စပြီ' လို့ သတ်မှတ်ကာ timer စပါ — Module 1 အစဉ်အတိုင်း သိ/အကဲဖြတ်/ဆက်သွယ် (ကိုယ့်ကိုယ်ကို update message ရေးကြည့်ပါ)၊ runbook အတိုင်း စစ်ပြီး ပြင်ပါ။ (၃) ပြီးရင် postmortem အတို ရေးပါ။ တကယ့် incident လို ခံစားရအောင် အချိန်မှတ်ပါ။

**Prerequisite တွေ** — Lab server မှာ nginx တင်ထားဖို့ လိုတယ်။ မရှိရင် `sudo apt update && sudo apt install nginx -y` နဲ့ တင်ပါ (root ဆိုရင် sudo မလို)။ ပြီးရင် `systemctl status nginx` နဲ့ run နေလား စစ်ပါ၊ `curl -I http://localhost` နဲ့ တုံ့ပြန်လား စစ်ပါ။ ဒီ baseline ကောင်းမှ simulation စပါ။ Internet မရလို့ nginx တင်မရရင် ရှိပြီးသား service တစ်ခုခုနဲ့ အစားထိုးပါ (ဥပမာ ssh service ရဲ့ status/log စစ်တဲ့ လေ့ကျင့်ခန်း) — ဒါပေမယ့် ssh ကို ရပ်တာတော့ မလုပ်ပါနဲ့၊ ကိုယ်တိုင် ဝင်မရဖြစ်သွားမယ်။

**Runbook ကို အရင် ရေးပါ၊ ပြီးမှ simulation လုပ်ပါ** — Module 3 က runbook ကို 'web service down' အတွက် ရေးပြီးသားဖြစ်ရမယ်။ Simulation မှာ runbook အတိုင်းပဲ လိုက်လုပ်ပါ — runbook မှာ မပါတာကို စဉ်းစားပြီး လုပ်မိရင် အဲဒါက runbook မှာ ထည့်ရမယ့် အချက်ပဲ။ ပြီးရင် runbook ကို update လုပ်ပါ။ ဒါက runbook ကို စမ်းတဲ့နည်းပဲ။

**Postmortem နဲ့ ပိတ်ပါ** — Simulation ပြီးရင် postmortem အတို ရေးပါ — timeline၊ root cause (ကိုယ်တမင်လုပ်တာ ဖြစ်ပေမယ့် တကယ့်အတိုင်း ရေးပါ)၊ ဘာကောင်းခဲ့လဲ၊ ဘာနှေးခဲ့လဲ၊ action item တစ်ခု။ ပြီးရင် runbook + postmortem ကို commit + push လုပ်ပါ။ ဒီမှတ်တမ်းတွေက Week 45 portfolio အတွက် သက်သေကောင်းပဲ။

### Real Life Case
Real life case — အဖွဲ့ကြီးတွေက 'game day' လို့ ခေါ်တဲ့ incident simulation ကို ပုံမှန်လုပ်တယ် — တမင် server ချပြီး အဖွဲ့က ပြန်ဆယ်ရတယ်။ တကယ့် incident မှာ panic မဖြစ်အောင် လေ့ကျင့်တာပဲ။ Lab မှာ တစ်ယောက်တည်း လုပ်တာကလည်း အတူတူပဲ — လက်က အဆင့်တွေကို မှတ်မိသွားတယ်။

### Commands and Tasks
```bash
ssh root@203.0.113.10
sudo systemctl stop nginx
systemctl status nginx --no-pager
sudo systemctl start nginx
curl -I http://localhost
```
- `ssh root@203.0.113.10` — Lab server ထဲ ဝင်တယ် (IP က ဥပမာ)။ ဝင်ပြီးရင် `hostname` ရိုက်ပြီး lab ဟုတ်မဟုတ် အတည်ပြုပါ။ Expected output: lab prompt။ Common failure: production ကို ဝင်မိတာ — hostname မစစ်ဘဲ simulation မစပါနဲ့။
  - `ssh root@203.0.113.10` = lab server ထဲ ဝင် (IP ဥပမာ)
- `sudo systemctl stop nginx` — Simulation အတွက် nginx ကို တမင် ရပ်တယ် (lab မှာပဲ!)။ Expected output: ဘာမှ မပြဘူး။ `curl -I http://localhost` ရိုက်ရင် connection refused ပြရမယ် — ဒါက 'incident' စပြီ။ Common failure: root အဖြစ် ဝင်ထားရင် sudo မလိုဘူး။ nginx မတင်ထားရင် `Unit not found` ပြမယ် — အရင် တင်ပါ။
  - `sudo` = admin အခွင့်နဲ့ run (root ဆိုရင် မလို)
  - `systemctl stop` = service ရပ်ပါ
  - `nginx` = ရပ်မယ့် service
- `systemctl status nginx --no-pager` — Incident စစ်ဆေးချက် ပထမအဆင့် — service အခြေအနေ ကြည့်တယ်။ Expected output: `Active: inactive (dead)` — ရပ်နေတာ မြင်ရမယ်။ Common failure: ဒီအဆင့်ကို ကျော်ပြီး တန်းပြီး restart လုပ်တာ — runbook အတိုင်း စစ်ပြီးမှ ပြင်ပါ။
  - `systemctl status nginx` = nginx အခြေအနေ ပြပါ
  - `--no-pager` = pager မဖွင့်ဘဲ တန်းပြ
- `sudo systemctl start nginx` — nginx ကို ပြန်စတယ်။ Expected output: ဘာမှ မပြဘူး။ ပြီးရင် `systemctl status nginx` နဲ့ active ဖြစ်လား၊ `curl -I http://localhost` နဲ့ 200 ပြန်ရလား verify လုပ်ပါ။ Common failure: config မှားနေရင် start မရဘူး — `journalctl -u nginx` နဲ့ error ကြည့်ပါ၊ `nginx -t` နဲ့ config စစ်ပါ။
  - `sudo systemctl start` = service စပါ (admin အခွင့်နဲ့)
  - `nginx` = စမယ့် service
- `curl -I http://localhost` — Web service ပြန်တုံ့ပြန်လား verify လုပ်တယ်။ Expected output: `HTTP/1.1 200 OK` လိုမျိုး။ Common failure: `Connection refused` ဆိုရင် service မတက်သေးဘူး — status နဲ့ log ပြန်စစ်ပါ။ Verify မလုပ်ဘဲ 'ပြန်ရပြီ' မပြောပါနဲ့။
  - `curl -I` = header ပဲ ယူပါ
  - `http://localhost` = ကိုယ့် server ကိုယ်တိုင်

### Quiz Review
- Incident simulation ကို ဘယ်မှာ လုပ်ရမလဲ? — **Lab server မှာပဲ၊ hostname အရင် အတည်ပြုပြီး** (Production ကို တမင်ချတာ လုံးဝ မလုပ်ရ။ Lab မှာပဲ simulation လုပ်ပါ။)
- Simulation မှာ runbook မှာ မပါတဲ့ အဆင့်ကို စဉ်းစားပြီး လုပ်မိရင်? — **အဲဒီအဆင့်ကို runbook ထဲ ထည့်ပြီး update လုပ်** (Simulation ရဲ့ ရည်ရွယ်ချက်ကိုယ်တိုင်က runbook ရဲ့ ကွက်လပ်တွေ ရှာဖို့ပဲ။)

---

## Terminal and Task Practice
- Service အခြေအနေ စစ်တဲ့ command (service: nginx) → `systemctl status nginx` (hint: systemctl status + service နာမည်)
- nginx ရဲ့ ပြီးခဲ့တဲ့ ၁၅ မိနစ် log ကြည့်တဲ့ command → `journalctl -u nginx --since "15 min ago"` (hint: journalctl -u + --since)
- Disk ပြည့်မပြည့် စစ်တဲ့ command → `df -h` (hint: df + human-readable)
- nginx config မှန်မမှန် စစ်တဲ့ command → `nginx -t` (hint: nginx + test)
- Website တုံ့ပြန်လား header စစ်တဲ့ command (site: example.com) → `curl -I https://example.com` (hint: curl -I + URL)
- Load average ကြည့်တဲ့ command → `uptime` (hint: uptime)
- RAM အခြေအနေ စစ်တဲ့ command → `free -h` (hint: free + human-readable)

## Checklist
- [ ] Incident ပထမ ၁၅ မိနစ် အစဉ် (သိ၊ အကဲဖြတ်၊ ဆက်သွယ်) သိပြီ
- [ ] Severity အဆင့် (SEV1/2/3) ခွဲတတ်ပြီ
- [ ] Mitigate အရင်၊ root cause နောက် ဆိုတာ နားလည်ပြီ
- [ ] Config မပြောင်းခင် backup လုပ်တဲ့ အလေ့အကျင့် ရှိပြီ
- [ ] Runbook တစ်ခု အနည်းဆုံး ရေးပြီးပြီ (Checks/Fixes/Verify ပါပြီး)
- [ ] Postmortem template ရှိပြီး blameless ဆိုတာ နားလည်ပြီ
- [ ] Lab မှာ incident simulation လုပ်ပြီး runbook နဲ့ ပြန်ဆယ်ပြီးပြီ
- [ ] Runbook + postmortem ကို commit + push ပြီးပြီ

## Exam Cases
> Case: ည သန်းခေါင် production down၊ user တွေ အော်နေပြီ။ ပထမ ၁၅ မိနစ် ဘာလုပ်မလဲ။

အစဉ်အတိုင်း စဉ်းစားပါ — အရင် တကယ်ကျတာ အတည်ပြုပုံ (ကိုယ်တိုင်စမ်း၊ status/log/resource စစ်)၊ severity အကဲဖြတ်ပုံ၊ user တွေကို ပထမ message ဘာပို့မလဲ။ ဘာဖြစ်လဲ မသိဘဲ restart လုပ်သင့်လား၊ timeline မှတ်ဖို့ ဘာကြောင့် လိုလဲ စဉ်းစားပါ။ Panic ထိန်းပြီး runbook အတိုင်း လုပ်ပုံ ပြောပါ။

> Case: config ပြောင်းပြီးမှ VPN service ကျသွားတယ်။ Debug လုပ်ပြီး အကြောင်းရင်း ရှာမလား၊ အရင် backup config ပြန်တင်မလား?

Mitigate vs root cause trade-off ကို စဉ်းစားပါ — user တွေ ကျနေတဲ့အချိန် ဘယ်ဟာ အရင်လဲ။ Rollback ပြီးမှ ဘာဆက်လုပ်ရမလဲ (config စစ်၊ postmortem၊ runbook update) စဉ်းစားပါ။

> Case: incident တစ်ခုရဲ့ root cause က admin က command မှားရိုက်တာ ဖြစ်နေတယ်။ Postmortem မှာ ဘယ်လို ရေးမလဲ?

Blameless အမြင်နဲ့ စဉ်းစားပါ — 'ဘယ်သူမှားလဲ' အစား 'စနစ်က ဘာကြောင့် ဖြစ်ခွင့်ပေးလဲ' မေးပါ။ Confirmation step၊ backup၊ permission ကန့်သတ်ချက် စတဲ့ စနစ်ပြင်ဆင်ချက်တွေ စဉ်းစားပါ။ Action item မှာ ပိုင်ရှင်နဲ့ ရက်စွဲ ထည့်ဖို့ မှတ်ပါ။

## Cheat Sheet
```bash
uptime   # Load average + run နေတဲ့အချိန်
systemctl status nginx --no-pager   # Service အခြေအနေ စစ်
journalctl -u nginx --since "15 min ago" --no-pager   # ပြီးခဲ့တဲ့ ၁၅ မိနစ် log
df -h   # Disk ပြည့်နေလား စစ်
free -h   # RAM အခြေအနေ (available ကြည့်)
nginx -t   # Config မှန်မမှန် စစ် (restart မလုပ်ခင်)
curl -I https://example.com   # Site တုံ့ပြန်လား စစ် (ဥပမာ)
cp config.conf config.conf.bak   # Config မပြောင်းခင် backup
date -u   # UTC အချိန် (timeline အတွက်)
git log --oneline -5   # မကြာသေးခင်က ဘာပြောင်းခဲ့လဲ
last reboot | head -3   # Reboot မှတ်တမ်း
Task: mitigate first   # အရင် ပြန်ရအောင်လုပ်၊ root cause နောက်
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[DevOps Philosophy — Operate Software with Software](#/deep/devops-philosophy)** — DevOps ရဲ့ အရင်းခံက software ကို software နဲ့ operate လုပ်တာပါ။ SLO/error budget နဲ့ စဉ်းစားရင် 'လုံးဝ မပျက်စေရ' ဆိုတဲ့ မဖြစ်နိုင်တဲ့ ရည်မှန်းချက်အစား တိုင်းတာလို့ရတဲ့ ယုံကြည်မှု ရလာတယ်။
- **[Observability in Depth — Metrics, Logs, Traces](#/deep/observability)** — Average က လိမ်တတ်တယ်၊ percentile က အမှန်ပြောတယ်။ Monitoring ကို အရင်မရှိဘဲ automation လုပ်တာက မျက်စိမှိတ် မောင်းတာနဲ့ တူတယ်။
