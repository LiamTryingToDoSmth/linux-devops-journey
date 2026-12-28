# Week 51 Notes — Security in Depth: Protecting Production
13–19 Dec 2027 · Big Production

## Goal
တိုက်ခိုက်မှု ပုံစံသိ၊ audit လုပ်တတ်၊ response plan ရှိရမယ်။ ✅ တိုက်ခိုက်မှု ပုံစံသိ ✅ Audit လုပ်တတ် ✅ Response plan ရှိ။ Lab: ကိုယ့် စနစ်ကို security audit လုပ်ပြီး စာရင်းထုတ်။

> ⚠️ Safety rule — ကိုယ့် စနစ်ကိုပဲ စစ်ပါ — သူများ server/site ကို scan တိုက်တာ၊ login စမ်းတာက တရားမဝင်ဘူး၊ လုံးဝ မလုပ်ရ။ Audit လုပ်တဲ့အခါ secret/key/password ကို notes/repo ထဲ မရေးရ — "key ရှိတယ်၊ လဲရမယ်" လိုပဲ မှတ်ပါ။ Production မှာ setting ပြောင်းရင် တစ်ခုချင်း ပြောင်းပြီး စစ်ပါ (SSH ကနေ ကိုယ့်ကိုယ်ကို lock out မဖြစ်အောင် session အသစ်နဲ့ အရင် စမ်းပါ)။

---

## Lesson 1 — Common Attacks: Brute Force, DDoS, Credential Leaks

**Threat model — ဘယ်သူက ဘာကို ဘာကြောင့် တိုက်ခိုက်မလဲ။** Security ကို စဉ်းစားတဲ့အခါ အရင် ဒီမေးခွန်းကို ဖြေပါ။ သေးတဲ့ VPN/site အတွက် အဖြစ်အများဆုံး ရန်သူက လူတစ်ယောက် ကိုယ်တိုင် မဟုတ်ဘူး — **အလိုအလျောက် bot တွေ** ပဲ။ Internet ပေါ် server တင်လိုက်တာနဲ့ မိနစ်အတွင်း bot တွေက SSH port ကို လာခေါက်ပြီး password တွေ စမ်းတော့တယ်။ ဒါက ကိုယ့်ကို ပစ်မှတ်ထားတာ မဟုတ်ဘူး — IP တိုင်းကို စမ်းနေတာ။ ကာကွယ်မှုက ဒီ bot တွေကို ရပ်ဖို့ အဓိကပဲ။

**Brute force — password ကို အကြိမ်ကြိမ် စမ်းတာ။** Bot က `root/admin/password123` လို password စာရင်းနဲ့ SSH/login ကို အကြိမ်ထောင်ချီ စမ်းတယ်။ ကာကွယ်နည်း — SSH password login ပိတ်ပြီး key ပဲ သုံးတာ (Week 1/12), fail2ban နဲ့ အကြိမ်ကြိမ် fail တဲ့ IP ကို ban တာ, login rate limit, 2FA (two-factor authentication)။ Key login ပဲ ရှိရင် brute force က အလုပ်မဖြစ်တော့ဘူး — key ကို ခန့်မှန်းလို့ မရဘူး။

**DDoS — traffic အများကြီးနဲ့ ဖိတာ။** Botnet (ဖောက်ခံထားရတဲ့ စက်အများကြီး) ကနေ request သန်းချီ ပို့ပြီး server ကို မခံနိုင်အောင် လုပ်တာ။ ကိုယ့် server တစ်လုံးတည်းနဲ့ DDoS ကို ခံလို့ မရဘူး — **Cloudflare လို CDN/proxy ရှေ့က ခံရတယ်** (Week 19)။ Cloudflare က traffic ကို သူ့ network အကြီးကြီးမှာ စုပ်ယူပြီး bot တွေကို စစ်ထုတ်ပေးတယ်။ Origin server ရဲ့ တကယ့် IP ကို ဖုံးထားဖို့ လိုတယ် — IP ပေါက်သွားရင် တိုက်ခိုက်သူက Cloudflare ကို ကျော်ပြီး တိုက်ရိုက် ထိုးလို့ရတယ်။ ဒါကြောင့် origin firewall မှာ Cloudflare IP တွေကပဲ လက်ခံအောင် ကန့်သတ်ထားသင့်တယ်။

**Credential leak — password/key ပေါက်ကြားတာ။** အဖြစ်အများဆုံး လမ်းကြောင်းတွေ — secret ကို GitHub public repo ထဲ တင်မိတာ (Week 14 exam ကို မှတ်မိလား), password ကို site တိုင်းမှာ အတူတူ သုံးပြီး site တစ်ခုက ပေါက်သွားတာ (credential stuffing), phishing (အတု login page မှာ ကိုယ်တိုင် ရိုက်ထည့်မိတာ)။ ကာကွယ်နည်း — password manager နဲ့ site တိုင်းမှာ password အသစ်, 2FA ဖွင့်ထား, secret ကို env/vault ထဲထား (Week 28), Git ထဲ secret မထည့်။ **Key ပေါက်သွားရင် ဖျက်ရုံနဲ့ မလုံလောက်ဘူး — လဲပစ်ရတယ် (rotate)**၊ ဘာကြောင့်လဲဆိုတော့ တစ်ယောက်ယောက်က ကူးထားပြီးသား ဖြစ်နိုင်လို့။

**တခြား common attack တွေ** — **Port scan**: ဘယ် port တွေ ဖွင့်ထားလဲ စမ်းကြည့်တာ (ပိတ်သင့်တာ ပိတ်ထားရင် အန္တရာယ် နည်းတယ်)။ **Vulnerability exploit**: update မလုပ်ထားတဲ့ software ရဲ့ အားနည်းချက်ကို သုံးတာ — ဒါကြောင့် security update က အရေးကြီးတာ (Week 12)။ **Crypto miner**: ဖောက်ဝင်ပြီး server CPU နဲ့ coin တူးတာ — CPU 100% နဲ့ မသိတဲ့ process က လက္ခဏာ (exam case 1)။ **Supply chain**: သုံးနေတဲ့ library/package ထဲ မကောင်းတဲ့ code ဝင်လာတာ — dependency တွေကို update လုပ်ပြီး သိတဲ့ source ကပဲ သုံးပါ။

| Attack | What it does | Main defence |
|---|---|---|
| Brute force | Guess passwords repeatedly | Key-only SSH, fail2ban, 2FA |
| DDoS | Flood with traffic | Cloudflare in front, hide origin IP |
| Credential leak | Stolen/reused passwords, leaked keys | Password manager, 2FA, rotate keys |
| Vulnerability exploit | Old software holes | Security updates |
| Crypto miner | Steal CPU after break-in | Detection: unknown process + CPU 100% |

### Commands and Task Cards
```bash
sudo journalctl -u ssh --since "24 hours ago" | grep -c "Failed password"
sudo ss -tlnp
sudo ufw status verbose
last -n 10
```
- `sudo journalctl -u ssh --since "24 hours ago" | grep -c "Failed password"` — ပြီးခဲ့တဲ့ ၂၄ နာရီအတွင်း SSH login fail အကြိမ်ရေ ရေတွက်တယ် (ကိုယ့် server မှာ — lab ဒါမှမဟုတ် production ကို read-only ကြည့်တာ ရတယ်)။ Expected output: ဂဏန်းတစ်ခု — bot တွေကြောင့် ရာဂဏန်း ဖြစ်နေတတ်တယ်၊ ပုံမှန်ပဲ။ Common failure: service နာမည်က `sshd` ဖြစ်နိုင်တယ် (distro အလိုက်) — ဘာမှ မထွက်ရင် `journalctl -u sshd` စမ်းပါ။ Root အဖြစ် ဝင်ထားရင် sudo မလိုဘူး။
- `sudo ss -tlnp` — ဖွင့်ထားတဲ့ listening port အကုန်နဲ့ ဘယ် process က နားထောင်နေလဲ ပြတယ် (Week 8 ကို မှတ်မိလား)။ Expected output: port စာရင်း — 22 (sshd), 80/443 (nginx) လို ကိုယ် သိတာတွေပဲ ရှိရမယ်။ မသိတဲ့ port/process တွေ့ရင် စုံစမ်းပါ — ဒါက audit ရဲ့ အစိတ်အပိုင်းပဲ။ Common failure: sudo မပါရင် process နာမည် မမြင်ရဘူး။
- `sudo ufw status verbose` — Firewall အခြေအနေ ပြတယ်။ Expected output: `Status: active` နဲ့ ဖွင့်ထားတဲ့ rule တွေ (22, 80, 443 လို)။ `inactive` ဆိုရင် firewall မဖွင့်ရသေးဘူး — Week 10 နည်းအတိုင်း ဖွင့်ပါ (SSH rule အရင် ထည့်ပြီးမှ enable လုပ်ပါ၊ မဟုတ်ရင် ကိုယ့်ကိုယ်ကို lock out ဖြစ်မယ်)။ Common failure: ufw မတင်ထားရင် command not found — `apt install ufw -y` နဲ့ တင်ပါ။
- `last -n 10` — နောက်ဆုံး login ဝင်ခဲ့သူတွေ ပြတယ်။ Expected output: user, IP, အချိန် စာရင်း — ကိုယ့် IP တွေပဲ ရှိရမယ်။ မသိတဲ့ IP ကနေ အောင်မြင်တဲ့ login တွေ့ရင် အရေးကြီးတဲ့ လက္ခဏာ — Module 5 incident response ကို သွားပါ။ Common failure: မရှိဘူး — read-only စစ်ဆေးမှုပဲ။

Real life case — Server အသစ် တင်ပြီး တစ်နာရီ အကြာမှာ log ကြည့်တော့ SSH login ကြိုးစားမှု အကြိမ် ၅၀၀၀ တွေ့တယ်။ လန့်စရာ မဟုတ်ဘူး — bot တွေရဲ့ ပုံမှန် အလုပ်ပဲ။ Password login ပိတ်ထားပြီး key ပဲ ရှိရင် ဒီကြိုးစားမှုတွေ အကုန် fail ဖြစ်နေမှာ။ Log ကို ဖတ်တတ်ရင် မလန့်တော့ဘူး။

---

## Lesson 2 — Hardening Review: SSH, Firewall, Updates

**Hardening ဆိုတာ တိုက်ခိုက်စရာ မျက်နှာပြင် (attack surface) လျှော့တာ။** ဖွင့်ထားတဲ့ port တိုင်း၊ run နေတဲ့ service တိုင်း၊ account တိုင်းက တိုက်ခိုက်စရာ နေရာပဲ။ မလိုတာ ပိတ်၊ လိုတာကို လုံခြုံအောင် ပြင် — ဒါက hardening ရဲ့ အနှစ်သာရပဲ။ Week 12 မှာ fresh server ကို harden လုပ်ခဲ့ပြီးသား — ဒီ module မှာ **review** လုပ်တာ သင်မယ်: အချိန်ကြာလာရင် setting တွေ ပြောင်းသွားတတ်တယ် (စမ်းဖို့ ဖွင့်ထားတဲ့ port ကို ပိတ်ဖို့ မေ့တာ လိုမျိုး)။

**SSH review checklist** — Password login ပိတ်ထားလား (`PasswordAuthentication no`), root login က key နဲ့ပဲလား ဒါမှမဟုတ် ပိတ်ထားလား, SSH port က firewall မှာ ကန့်သတ်ထားလား, fail2ban run နေလား, မသုံးတဲ့ authorized_keys တွေ ရှိနေလား။ Setting ပြင်ရင် **အမြဲ session အသစ်နဲ့ အရင် စမ်းပါ** — လက်ရှိ session ကို မပိတ်ဘဲ terminal အသစ်မှာ login ဝင်ကြည့်ပြီး ရမှ အဟောင်းကို ပိတ်ပါ။ ဒီစည်းကမ်း မလိုက်ရင် ကိုယ့်ကိုယ်ကို server အပြင်မှာ lock out ဖြစ်သွားမယ်။

**Firewall review** — ဖွင့်ထားတဲ့ port တိုင်းအတွက် "ဘာကြောင့် ဖွင့်ထားတာလဲ" လို့ ဖြေနိုင်ရမယ်။ Database port (5432/3306) က internet ဘက် ဖွင့်ထားရင် အန္တရာယ်ကြီးတယ် — localhost/private network ကပဲ လက်ခံရမယ်။ Admin panel port တွေလည်း အတူတူပဲ။ Cloud မှာဆိုရင် security group ကိုပါ စစ်ပါ (Week 22) — server firewall ပိတ်ထားပေမယ့် cloud security group ဖွင့်ထားရင် အလကားပဲ။ **နှစ်နေရာလုံး စစ်ရတယ်။**

**Updates review** — Security patch တွေ တင်ထားလား၊ unattended-upgrades ဖွင့်ထားလား (Week 12), reboot လိုတဲ့ update ရှိလား (`/var/run/reboot-required` file ရှိရင် reboot လိုတယ်)။ Docker image တွေ၊ app dependency တွေလည်း update လိုတယ် — OS ပဲ update လုပ်ပြီး app ကို မေ့ထားတတ်ကြတယ်။ Update မလုပ်ထားတဲ့ software က exploit ရဲ့ အဓိက လမ်းကြောင်းပဲ။

**Backup က security ရဲ့ အစိတ်အပိုင်းပဲ။** Ransomware (data ကို encrypt လုပ်ပြီး ပိုက်ဆံ တောင်းတာ) နဲ့ ဖောက်ခံရတဲ့ အခြေအနေမှာ backup က ကယ်တင်ရှင်ပဲ — သန့်တဲ့ backup ရှိရင် server ကို အသစ်ပြန်ဆောက်ပြီး restore လုပ်လို့ရတယ်။ Backup ကို server ပေါ်မှာပဲ ထားရင် တိုက်ခိုက်သူက အဲဒါကိုပါ ဖျက်ပစ်နိုင်တယ် — **offsite backup** (တခြားနေရာ) လိုတယ်။ Restore ကို စမ်းဖူးလား ဆိုတာကိုပါ review လုပ်ပါ (Week 13 — မစမ်းတဲ့ backup က backup မဟုတ်)။

### Hardening Review Checklist
- SSH: key-only, no password login, fail2ban running
- Firewall: every open port has a reason; DB ports not public
- Cloud security group matches server firewall
- Updates: security patches applied, reboot pending?
- Backup: offsite copy exists, restore tested

### Commands and Task Cards
```bash
sudo sshd -T | grep -E "passwordauthentication|permitrootlogin"
sudo fail2ban-client status sshd
apt list --upgradable 2>/dev/null | head -20
ls /var/run/reboot-required 2>/dev/null && echo "REBOOT NEEDED" || echo "no reboot needed"
```
- `sudo sshd -T | grep -E "passwordauthentication|permitrootlogin"` — SSH server ရဲ့ တကယ့် setting ကို ပြတယ် (config file ဖတ်တာထက် ပိုမှန်တယ် — default တွေပါ ပါတယ်)။ Expected output: `passwordauthentication no` ဖြစ်ရမယ်။ `yes` ဆိုရင် password login ဖွင့်ထားသေးတယ် — `/etc/ssh/sshd_config` မှာ ပြင်ပြီး `systemctl restart ssh` လုပ်ပါ (session အသစ်နဲ့ အရင် စမ်းဖို့ မမေ့ရ)။ Common failure: sudo မပါရင် error ပြနိုင်တယ်။
- `sudo fail2ban-client status sshd` — fail2ban က SSH အတွက် ဘယ်နှစ်ကြိမ် ban ထားလဲ ပြတယ်။ Expected output: `Currently banned` နဲ့ `Total banned` နံပါတ်တွေ။ Common failure: `fail2ban-client: command not found` ဆိုရင် fail2ban မတင်ရသေးဘူး — `apt install fail2ban -y` နဲ့ တင်ပြီး enable လုပ်ပါ (Week 12)။
- `apt list --upgradable 2>/dev/null | head -20` — Update လုပ်လို့ရတဲ့ package စာရင်း ပြတယ်။ Expected output: package စာရင်း ဒါမှမဟုတ် `Listing...` ပဲ (update မရှိရင်)။ Security update တွေ ပါနေရင် `apt update && apt upgrade -y` နဲ့ တင်ပါ (production မှာတော့ အချိန်ရွေးပြီး backup အရင် လုပ်ပါ)။ Common failure: `apt update` မလုပ်ရသေးရင် စာရင်းက ဟောင်းနေမယ် — အရင် update လုပ်ပါ။
- `ls /var/run/reboot-required 2>/dev/null && echo "REBOOT NEEDED" || echo "no reboot needed"` — Reboot လိုတဲ့ update ရှိလား စစ်တယ်။ Expected output: `no reboot needed` ဒါမှမဟုတ် `REBOOT NEEDED`။ Reboot လိုရင် user နည်းတဲ့ အချိန်မှာ စီစဉ်ပြီး လုပ်ပါ — kernel update က reboot မလုပ်ရင် အသက်မဝင်ဘူး။ Common failure: မရှိဘူး။

Real life case — Admin က စမ်းသပ်ဖို့ database port ကို ခဏဖွင့်ပြီး ပိတ်ဖို့ မေ့သွားတယ်။ သုံးပတ် ကြာတော့ bot က တွေ့ပြီး data ဖျက်ပြီး ပိုက်ဆံ တောင်းတဲ့ message ထားခဲ့တယ်။ Hardening review ကို လစဉ် လုပ်ခဲ့ရင် ဒီပေါက်ကို တွေ့ခဲ့မှာ။ Setting တွေက အချိန်နဲ့အမျှ ယိုယွင်းတတ်တယ် — review က ပြန်တင်းကျပ်ပေးတာ။

---

## Lesson 3 — Least Privilege Audit: Users, Keys and Cloud Access

**Least privilege — လိုသလောက်ပဲ အခွင့်ပေးတာ။** User တစ်ယောက်၊ service တစ်ခု၊ API key တစ်ခုက သူ့အလုပ်အတွက် လိုတဲ့ အခွင့်ပဲ ရှိရမယ်၊ ပိုမရှိရဘူး။ ဘာကြောင့်လဲဆိုတော့ account တစ်ခု ဖောက်ခံရရင် တိုက်ခိုက်သူက အဲဒီ account ရဲ့ အခွင့်အကုန် ရသွားလို့ပဲ။ Read-only key ဖောက်ခံရရင် data ဖတ်လို့ပဲ ရတယ်၊ admin key ဖောက်ခံရရင် စနစ်တစ်ခုလုံး သွားပြီ။ Week 21 IAM မှာ သင်ခဲ့တဲ့ concept ကို ဒီမှာ audit အဖြစ် လက်တွေ့ လုပ်မယ်။

**User audit** — Server မှာ user account ဘယ်နှစ်ခု ရှိလဲ၊ ဘယ်သူတွေ sudo ရလဲ၊ မသုံးတော့တဲ့ account တွေ ရှိလား။ ဝန်ထမ်း ထွက်သွားရင် account ပိတ်ဖို့ မေ့တတ်ကြတယ် (Week 28 exam ကို မှတ်မိလား)။ Service တွေက root အဖြစ် run နေလား — app ကို root နဲ့ run ရင် app ဖောက်ခံရတာနဲ့ server တစ်ခုလုံး ရသွားတယ်။ App တိုင်းကို သီးသန့် user အနည်းငယ်အခွင့်နဲ့ run ပါ။

**Key/token audit** — SSH authorized_keys ထဲမှာ ဘယ်သူ့ key တွေ ရှိလဲ (မသိတဲ့ key တွေ့ရင် အရေးကြီးတယ်), API key တွေ ဘယ်မှာ ရှိလဲ, ဘယ်အခွင့်တွေ ပေးထားလဲ, မသုံးတော့တဲ့ key တွေ ရှိလား။ Cloudflare API token ဆိုရင် DNS ပြင်ဖို့ token ကို account တစ်ခုလုံး အခွင့် မပေးရ — zone တစ်ခုတည်းအတွက်ပဲ ကန့်သတ်ပါ။ **Key တိုင်းအတွက် မေးပါ — ဒါက ဘာလုပ်ဖို့လဲ၊ အခွင့် လျှော့လို့ရလား၊ မသုံးတော့ရင် ဖျက်လို့ရလား။**

**Cloud audit** — AWS IAM user တွေ၊ access key တွေ (မသုံးတာ ဖျက်), root account ကို 2FA ဖွင့်ထားလား, security group တွေ (0.0.0.0/0 နဲ့ SSH ဖွင့်ထားတာ ရှိလား — ဒါက အန္တရာယ်ကြီးတယ်), S3 bucket တွေ public ဖြစ်နေလား။ Cloud console မှာ audit လုပ်တာက server audit နဲ့ အတူတူ အရေးကြီးတယ် — cloud account ဖောက်ခံရရင် server အကုန် သွားပြီ။ **2FA ကို cloud, GitHub, email အကုန်မှာ ဖွင့်ထားပါ** — email က password reset ရဲ့ သော့ပဲ။

**Audit ကို ပုံမှန် လုပ်ပါ။** တစ်ခါလုပ်ပြီး ပြီးတာ မဟုတ်ဘူး — လစဉ် ဒါမှမဟုတ် သုံးလတစ်ခါ checklist နဲ့ စစ်ပါ။ Audit ရလဒ်ကို စာရင်းထုတ်ပြီး ပြင်ရမယ့်ဟာကို အရေးကြီးစဉ် စီပါ — public DB port, မသိတဲ့ key, 2FA မရှိတဲ့ admin account တွေက အရင် ပြင်ရမယ့်ဟာ။ ပြင်ပြီးရင် ပြန်စစ်ပြီး အတည်ပြုပါ။

### Audit Questions (ask for every account/key)
- What is this for?
- Who/what uses it? Still needed?
- Can the permission be smaller?
- Is 2FA on (for human accounts)?
- When was it last used / rotated?

### Commands and Task Cards
```bash
getent passwd | awk -F: '$3 >= 1000 {print $1, $3}'
getent group sudo
cat ~/.ssh/authorized_keys | cut -c1-60
sudo find / -perm -4000 -type f 2>/dev/null | head -20
```
- `getent passwd | awk -F: '$3 >= 1000 {print $1, $3}'` — ပုံမှန် user account တွေ (UID 1000+) စာရင်းပြတယ်။ Expected output: ကိုယ် သိတဲ့ user တွေပဲ ရှိရမယ်။ မသိတဲ့ user တွေ့ရင် စုံစမ်းပါ။ Common failure: မရှိဘူး — read-only။ `nobody` လို system user က UID ကြီးတတ်တယ်၊ အဲဒါက ပုံမှန်ပဲ။
- `getent group sudo` — sudo အခွင့်ရှိသူတွေ ပြတယ်။ Expected output: `sudo:x:27:username` လိုမျိုး — ကိုယ် သိတဲ့သူတွေပဲ ပါရမယ်။ မသိတဲ့သူ ပါရင် အရေးကြီးတဲ့ လက္ခဏာ။ Common failure: တချို့ distro မှာ group နာမည်က `wheel` ဖြစ်တယ်။
- `cat ~/.ssh/authorized_keys | cut -c1-60` — ကိုယ့် account ကို login ဝင်လို့ရတဲ့ SSH key တွေ ပြတယ် (အစပိုင်း ၆၀ လုံးပဲ — အပြည့် မပြတာ လုံခြုံရေးအတွက် ကောင်းတယ်)။ Expected output: ကိုယ့် key တွေပဲ ရှိရမယ်၊ comment မှာ ဘယ်စက်က key လဲ ပါတတ်တယ်။ မသိတဲ့ key တွေ့ရင် ချက်ချင်း စုံစမ်းပါ — ဒါက ဖောက်ဝင်ထားတဲ့ လက္ခဏာ ဖြစ်နိုင်တယ်။ Common failure: file မရှိရင် key login မသုံးထားဘူး ဆိုတဲ့ အဓိပ္ပာယ်။
- `sudo find / -perm -4000 -type f 2>/dev/null | head -20` — SUID file တွေ ရှာတယ် — run ရင် file ပိုင်ရှင် (များသောအားဖြင့် root) အခွင့်နဲ့ run တဲ့ program တွေ။ Expected output: `/usr/bin/sudo`, `/usr/bin/passwd` လို ပုံမှန် system program တွေပဲ ရှိရမယ်။ မသိတဲ့ SUID file (ဥပမာ /tmp ထဲမှာ) တွေ့ရင် ဖောက်ဝင်ထားတဲ့ backdoor ဖြစ်နိုင်တယ်။ Common failure: ကြာနိုင်တယ် — head နဲ့ ကန့်သတ်ထားတယ်။

Real life case — Company တစ်ခုမှာ ထွက်သွားတဲ့ ဝန်ထမ်းရဲ့ AWS access key က တစ်နှစ် ကြာအောင် အသက်ဝင်နေသေးတယ်။ သူက မကောင်းတာ မလုပ်ပေမယ့် key က သူ့ laptop ဟောင်းမှာ ရှိနေတာ ကိုယ်တိုင် အန္တရာယ်ပဲ။ Audit လုပ်မှ တွေ့ပြီး ဖျက်လိုက်ရတယ်။ မသုံးတဲ့ အခွင့်က အန္တရာယ် သက်သက်ပဲ — အကျိုး မရှိဘူး။

---

## Lesson 4 — Detection: Logs, Alerts and Knowing Something Is Wrong

**ကာကွယ်မှုက လုံလောက်တာ မဟုတ်ဘူး — သိဖို့လည်း လိုတယ်။** ဖောက်ခံရပြီး လပေါင်းများစွာ မသိဘဲ နေတာက အဖြစ်များတယ်။ Detection ဆိုတာ ပုံမှန်မဟုတ်တာကို မြင်အောင် လုပ်တာ — log စောင့်ကြည့်တာ၊ alert ထားတာ၊ ပုံမှန် အခြေအနေကို သိထားတာ။ Week 5 မှာ "ကိုယ့် nginx/xray ပုံမှန်ပုံစံကို ရင်းနှီးအောင် လုပ်ထား" လို့ သင်ခဲ့တာ ဒီအတွက်ပဲ — ပုံမှန်ကို သိမှ ပုံမှန်မဟုတ်တာကို မြင်တယ်။

**စောင့်ကြည့်ရမယ့် လက္ခဏာတွေ** — မသိတဲ့ process (အထူးသဖြင့် CPU စားနေတာ), မသိတဲ့ user/key, login အောင်မြင်မှု မသိတဲ့ IP ကနေ, file တွေ ပြောင်းလဲမှု (config, cron job အသစ်), network traffic ပုံမှန်မဟုတ်တာ (server က မသိတဲ့နေရာကို data ပို့နေတာ), disk ပြည့်လာတာ (log/miner ကြောင့်)။ Cron job အသစ် တွေ့ရင် သတိထားပါ — တိုက်ခိုက်သူက persistence (ပြန်ဝင်လို့ရအောင်) အတွက် cron/backdoor ထားတတ်တယ်။

**Log တွေကို server အပြင်မှာ သိမ်းပါ။** တိုက်ခိုက်သူက server ထဲ ဝင်ပြီးရင် log တွေကို ဖျက်ပစ်တတ်တယ် — သက်သေ ဖျောက်ဖို့။ Log ကို တခြား server/service ဆီ ပို့ထားရင် (centralized logging, Week 32) တိုက်ခိုက်သူက အဲဒါကို မထိနိုင်ဘူး။ အနည်းဆုံးတော့ log rotation နဲ့ ကြာကြာ သိမ်းထားပြီး ပုံမှန် ကြည့်တဲ့ အလေ့အကျင့် လုပ်ပါ။

**Alert ထားပါ** — SSH login အောင်မြင်တိုင်း အသိပေးတာ, fail2ban ban လုပ်တိုင်း, disk/CPU ပုံမှန်မဟုတ်ရင်, service ကျရင် (Week 13 Uptime Kuma / monitoring)။ Alert က များလွန်းရင် လျစ်လျူရှုသွားတတ်တယ် (Week 13 ကို မှတ်မိလား) — အရေးကြီးတာကိုပဲ alert လုပ်ပါ: အောင်မြင်တဲ့ login (မသိတဲ့ IP), DLQ/queue ပုံမှန်မဟုတ်တာ, disk 90% ကျော်တာ။

**File integrity — file တွေ ပြောင်းသွားလား စစ်တာ။** Config file တွေ၊ binary တွေရဲ့ checksum (hash) ကို မှတ်ထားပြီး ပုံမှန် နှိုင်းကြည့်ရင် တစ်ယောက်ယောက် ပြင်ထားတာ သိနိုင်တယ်။ Git ထဲမှာ config ထားထားရင် (configuration as code) `git diff` နဲ့ ပြောင်းလဲမှု မြင်ရတယ်။ Package manager က file တွေ မှန်လား စစ်ပေးနိုင်တယ် (`debsums` လို tool)။ အခြေခံ အဆင့်အနေနဲ့ — **ကိုယ့် config တွေကို Git ထဲထား၊ server ပေါ်က file က Git နဲ့ မတူရင် စုံစမ်းပါ**။

### Signs Something Is Wrong
- Unknown process eating CPU
- Unknown user, key, or cron job
- Successful login from unknown IP
- Config files changed without you
- Server sending traffic to unknown places

### Commands and Task Cards
```bash
sudo crontab -l; ls -la /etc/cron.d/
ps aux --sort=-%cpu | head -10
sudo ss -tunap | grep ESTAB | head -20
find /etc /usr/local/bin -mtime -7 -type f 2>/dev/null | head -20
```
- `sudo crontab -l; ls -la /etc/cron.d/` — Root ရဲ့ cron job တွေနဲ့ system cron file တွေ ပြတယ်။ Expected output: ကိုယ် သိတဲ့ job တွေပဲ ရှိရမယ်။ မသိတဲ့ cron job (အထူးသဖြင့် မသိတဲ့ script ကို download/run လုပ်တာ) တွေ့ရင် persistence backdoor ဖြစ်နိုင်တယ်။ Common failure: `no crontab for root` ဆိုရင် root cron မရှိဘူး — ပုံမှန်ပဲ။
- `ps aux --sort=-%cpu | head -10` — CPU အစားဆုံး process တွေ ပြတယ် (Week 5)။ Expected output: ကိုယ် သိတဲ့ process တွေ (nginx, xray, app) အပေါ်မှာ ရှိရမယ်။ မသိတဲ့ နာမည်၊ ထူးဆန်းတဲ့ နေရာက run နေတဲ့ process (/tmp ထဲက လိုမျိုး) က လက္ခဏာပဲ။ Common failure: မရှိဘူး — read-only။
- `sudo ss -tunap | grep ESTAB | head -20` — အခု ချိတ်ထားတဲ့ network connection တွေ ပြတယ်။ Expected output: ကိုယ် သိတဲ့ connection တွေ (user တွေ၊ Cloudflare, database)။ Server က မသိတဲ့ IP ကို ဆက်တိုက် ချိတ်နေရင် data ခိုးပို့နေတာ ဒါမှမဟုတ် miner pool ကို ချိတ်နေတာ ဖြစ်နိုင်တယ်။ Common failure: sudo မပါရင် process နာမည် မမြင်ရဘူး။
- `find /etc /usr/local/bin -mtime -7 -type f 2>/dev/null | head -20` — ပြီးခဲ့တဲ့ ၇ ရက်အတွင်း ပြောင်းထားတဲ့ system file တွေ ရှာတယ်။ Expected output: ကိုယ် ပြင်ခဲ့တာတွေ ဒါမှမဟုတ် update ကြောင့် ပြောင်းတာတွေ။ ကိုယ် မပြင်ဘဲ config ပြောင်းထားတာ တွေ့ရင် စုံစမ်းပါ။ Common failure: update လုပ်ထားရင် file အများကြီး ပေါ်လာမယ် — update ရက်နဲ့ တိုက်ကြည့်ပါ။

Real life case — Server CPU က ညတိုင်း 100% ဖြစ်နေတယ်၊ မနက်ဆို ပုံမှန် ပြန်ဖြစ်တယ်။ Log ကြည့်တော့ ညသန်းခေါင်မှာ cron job တစ်ခုက မသိတဲ့ program ကို run နေတယ် — crypto miner ပဲ၊ တိုက်ခိုက်သူက လူတွေ မကြည့်တဲ့ အချိန်မှာ run အောင် ထားခဲ့တာ။ CPU graph ကို ပုံမှန် ကြည့်တဲ့ အလေ့အကျင့်က ဒါကို ဖမ်းမိစေတယ်။

---

## Lesson 5 — Guided Lab: Audit Your Own System and Write the Response Plan

ဒီ lab မှာ **ကိုယ့် စနစ်ကို security audit လုပ်ပြီး စာရင်းထုတ်မယ်** — lab server နဲ့ ကိုယ့် production စနစ်ကို read-only စစ်တာ (setting မပြောင်းဘဲ ကြည့်တာက လုံခြုံတယ်)။ ပြင်ရမယ့်ဟာ တွေ့ရင် စာရင်းထဲ ထည့်ပြီး တစ်ခုချင်း သတိထားပြင်ပါ။ သူများ စနစ်ကို လုံးဝ မစစ်ရ။

Audit အဆင့်တွေ — (၁) Port တွေ: `ss -tlnp` + firewall + cloud security group။ (၂) SSH: password login, fail2ban, authorized_keys။ (၃) User/sudo စာရင်း။ (၄) Update အခြေအနေ + reboot လိုလား။ (၅) Cron job တွေ၊ မသိတဲ့ process။ (၆) Cloud/GitHub/email 2FA။ (၇) Backup offsite ရှိလား၊ restore စမ်းဖူးလား။ တစ်ခုချင်းကို pass/fail မှတ်ပြီး fail တွေကို အရေးကြီးစဉ် စီပါ။

**Incident response plan — ဖောက်ခံရရင် ဘာလုပ်မလဲ ကြိုရေးထားပါ။** အဆင့်တွေ — (၁) **Contain**: server ကို network ကနေ ခွဲထုတ် (ဒါပေမယ့် power မပိတ်ရ — memory ထဲက သက်သေ ပျောက်သွားမယ်), တိုက်ခိုက်သူ ဆက်ဝင်လို့ မရအောင် လုပ်။ (၂) **Preserve evidence**: log တွေ ကူးထား, ဘာတွေ တွေ့လဲ မှတ်ထား (အချိန်နဲ့တကွ)။ (၃) **Eradicate**: backdoor တွေ ဖယ် — ဒါပေမယ့် အကောင်းဆုံးက server ကို အသစ်ပြန်ဆောက်ပြီး သန့်တဲ့ backup က restore လုပ်တာပဲ (ဖောက်ခံရတဲ့ server ကို "ရှင်းပြီး" ဆက်သုံးတာက အန္တရာယ်ရှိတယ် — ဖုံးထားတဲ့ backdoor ကျန်နိုင်တယ်)။ (၄) **Rotate secrets**: password/key/token အကုန် လဲ။ (၅) **Notify**: user တွေကို အသိပေး (data ပါသွားရင် ရိုးသားစွာ ပြောပါ)။ (၆) **Learn**: ဘယ်က ဝင်သွားလဲ ရှာပြီး အဲဒီပေါက်ကို ပိတ်။

**ဖောက်ခံရတဲ့ server ကို ပြန်မသုံးသင့်တဲ့ အကြောင်း** — တိုက်ခိုက်သူက backdoor တွေ အများကြီး ဖုံးထားနိုင်တယ် (cron, SUID file, SSH key, ပြင်ထားတဲ့ binary)။ အကုန် ရှာတွေ့ဖို့ ခက်တယ်။ သန့်တဲ့ ပုံစံက — server အသစ် ဆောက် (hardening checklist နဲ့), data ကို သန့်တဲ့ backup က restore, secret အကုန် လဲ, ပြီးမှ traffic လွှဲ။ ဒါကြောင့် backup + IaC (Terraform/Ansible) က security ရဲ့ အစိတ်အပိုင်း ဖြစ်နေတာ — ပြန်ဆောက်ရတာ လွယ်ရင် incident က ကြောက်စရာ နည်းသွားတယ်။

ပြီးရင် **audit စာရင်းနဲ့ response plan ကို linux-notes repo ထဲ commit** လုပ်ပါ — ဒါပေမယ့် secret/key/IP အသေးစိတ်ကို မထည့်ရ (repo က private ဖြစ်နေရင်တောင် အလေ့အကျင့်ကောင်းအဖြစ် မထည့်ရ)။ "SSH key-only: pass, DB port public: fail → ပြင်ပြီး" လို ပုံစံပဲ ရေးပါ။

### Incident Response (in order)
1. Contain — isolate from network, do not power off
2. Preserve — copy logs, note times and findings
3. Eradicate — rebuild clean, restore from clean backup
4. Rotate — all passwords, keys, tokens
5. Notify — tell users honestly if data was involved
6. Learn — find the entry point, close it

### Commands and Task Cards
```bash
ssh root@203.0.113.10
sudo ss -tlnp && sudo ufw status
sudo sshd -T | grep -i passwordauthentication; getent group sudo; last -n 5
git add . && git commit -m "week 51 security audit" && git push
```
- `ssh root@203.0.113.10` — Lab server ထဲ ဝင်တယ် (ဥပမာ IP — ကိုယ့် lab IP နဲ့ အစားထိုး)။ `hostname` နဲ့ lab ဟုတ်မဟုတ် အတည်ပြုပါ။ Audit command တွေကို lab မှာ အရင် စမ်းပြီး production မှာ read-only စစ်ပါ။ Common failure: production ကို audit လုပ်ရင် setting မပြောင်းဘဲ ကြည့်တာပဲ လုပ်ပါ — ပြင်တာကို သီးသန့် အချိန်မှာ တစ်ခုချင်း လုပ်ပါ။
- `sudo ss -tlnp && sudo ufw status` — Port နဲ့ firewall ကို တစ်ခါတည်း စစ်တယ်။ Expected output: listening port စာရင်းနဲ့ firewall rule တွေ — နှစ်ခု ကိုက်ရမယ်၊ မလိုတဲ့ port ဖွင့်မထားရဘူး။ Audit စာရင်းထဲ pass/fail မှတ်ပါ။ Common failure: ufw မရှိရင် Module 1 က နည်းအတိုင်း တင်ပါ။
- `sudo sshd -T | grep -i passwordauthentication; getent group sudo; last -n 5` — SSH setting, sudo user, နောက်ဆုံး login တွေကို တစ်ခါတည်း စစ်တယ်။ Expected output: `passwordauthentication no`, ကိုယ် သိတဲ့ sudo user, ကိုယ့် IP က login တွေ။ တစ်ခုခု ပုံမှန်မဟုတ်ရင် စာရင်းထဲ အရေးကြီးအဖြစ် မှတ်ပါ။ Common failure: command တွေကို `;` နဲ့ ဆက်ထားတယ် — တစ်ခုခု fail ရင် ကျန်တာ ဆက်ရတယ်။
- `git add . && git commit -m "week 51 security audit" && git push` — Audit စာရင်းနဲ့ response plan ကို linux-notes repo ထဲ commit + push လုပ်တယ် (ကိုယ့် computer က repo မှာ)။ Secret/key/IP အသေးစိတ် မပါတာ အရင် စစ်ပါ။ Expected output: commit + push အောင်မြင်။ Common failure: audit file ထဲမှာ တကယ့် key ပါသွားတာ — push မလုပ်ခင် file ကို ပြန်ဖတ်ပါ။

Real life case — Incident ဖြစ်တဲ့ အချိန်မှာ လူက ထိတ်လန့်နေတယ် — ကြိုရေးထားတဲ့ plan ရှိရင် အဆင့်လိုက် လုပ်ရုံပဲ။ Plan မရှိရင် ထိတ်လန့်ပြီး server ကို restart လုပ်မိတာ (သက်သေ ပျောက်), log ဖျက်မိတာ ဖြစ်တတ်တယ်။ Plan က အေးအေးဆေးဆေး ဖြစ်စေတယ်။

---

## Exam Cases
> Case: server မှာ မသိတဲ့ process တစ်ခု run နေတာ တွေ့တယ်။ ဘာလုပ်မလဲ အစဉ်လိုက်။

ချက်ချင်း kill မလုပ်ရ — အရင် စုံစမ်းပါ: process က ဘာလဲ (ps, parent, ဘယ်နေရာက run နေလဲ), CPU/network သုံးနေလား, ဘယ်အချိန်က စတာလဲ, cron/user/key အသစ် ရှိလား။ သက်သေ (log) သိမ်းပါ။ ဖောက်ခံရတာ သေချာရင် contain လုပ်, secret လဲ, server အသစ်ပြန်ဆောက်ပြီး သန့်တဲ့ backup က restore လုပ်ဖို့ စဉ်းစားပါ။ User ကို အသိပေးရမလား ဆိုတာပါ ပါပါစေ။

> Case: Cloudflare ရှေ့က ခံထားပေမယ့် origin server ကို တိုက်ရိုက် တိုက်ခိုက်ခံနေရတယ်။ ဘာဖြစ်နိုင်လဲ၊ ဘယ်လို ပြင်မလဲ။

Origin IP ပေါက်သွားတာ ဖြစ်နိုင်တယ် — DNS မှတ်တမ်း အဟောင်း, email header, တိုက်ရိုက် IP နဲ့ ဝင်လို့ရနေတာ စစ်ပါ။ Origin firewall မှာ Cloudflare IP တွေကပဲ လက်ခံအောင် ကန့်သတ်ပါ။ လိုရင် origin IP အသစ် ပြောင်းပါ။ Cloudflare ကို ကျော်လို့ရနေရင် ကာကွယ်မှုက အလကား ဖြစ်နေတာ ရှင်းပြပါ။

> Case: ဝန်ထမ်းတစ်ယောက် ထွက်သွားပြီး သုံးလ ကြာမှ သူ့ SSH key က server မှာ ရှိနေသေးတာ တွေ့တယ်။ ဘာလုပ်မလဲ၊ နောက်မဖြစ်အောင် ဘယ်လို လုပ်မလဲ။

Key ကို ချက်ချင်း ဖျက်ပါ၊ သူ့ account/token တွေ အကုန် စစ်ပြီး ပိတ်ပါ၊ log မှာ သူ့ key နဲ့ ဝင်ခဲ့တာ ရှိလား စစ်ပါ။ နောက်အတွက် offboarding checklist (account/key/token ပိတ်ဖို့ စာရင်း) နဲ့ ပုံမှန် audit လုပ်ဖို့ စဉ်းစားပါ။ Least privilege က ထိခိုက်မှုကို ဘယ်လို လျှော့ပေးခဲ့လဲ ရှင်းပြပါ။

---

## Practice Tasks
- Listening port + process ပြတဲ့ command (hint: sudo ပါရင် process နာမည် မြင်ရတယ်)
- SSH password login setting စစ်တဲ့ command အစ (hint: config ထက် ပိုမှန်တယ်)
- sudo အခွင့်ရှိသူတွေ ပြတဲ့ command (hint: group စာရင်း)
- နောက်ဆုံး login တွေ ပြတဲ့ command (hint: login မှတ်တမ်း)
- အလုပ်အတွက် လိုသလောက်ပဲ အခွင့်ပေးတဲ့ principle (hint: အခွင့် နည်းလေ ကောင်းလေ)
- ဖောက်ခံရရင် ပထမအဆင့် (network က ခွဲထုတ်) (hint: power မပိတ်ရ)
- ပေါက်သွားတဲ့ key ကို လဲပစ်တာကို ခေါ်တဲ့ စကားလုံး (hint: ဖျက်ရုံ မလုံလောက်)

## Review Questions
- SSH brute force ကို အကောင်းဆုံး ကာကွယ်နည်းက?
- DDoS ကို ဘယ်လို ကာကွယ်လဲ?
- Key ကို GitHub public repo ထဲ တင်မိသွားရင်?
- SSH setting ပြင်တဲ့အခါ အရေးအကြီးဆုံး စည်းကမ်းက?
- Database port ကို internet ဘက် ဖွင့်ထားရင်?
- Least privilege ဆိုတာ?
- authorized_keys ထဲမှာ မသိတဲ့ key တွေ့ရင်?
- 2FA ကို ဘယ်မှာ ဖွင့်ရမလဲ?
- Log ကို server အပြင်မှာ သိမ်းသင့်တဲ့ အကြောင်းက?
- မသိတဲ့ cron job တွေ့ရင် ဘာဖြစ်နိုင်လဲ?
- ဖောက်ခံရတာ သိတာနဲ့ ပထမဆုံး လုပ်ရမှာက?
- ဖောက်ခံရတဲ့ server ကို ရှင်းပြီး ဆက်သုံးသင့်လား?

---

## Cheat Sheet
```bash
ss -tlnp   # listening port + process
ufw status verbose   # firewall rule တွေ
sshd -T | grep passwordauthentication   # SSH password login စစ်
fail2ban-client status sshd   # ban ထားတဲ့ IP တွေ
getent group sudo   # sudo user တွေ
cat ~/.ssh/authorized_keys   # လက်ခံထားတဲ့ key တွေ
last -n 10   # နောက်ဆုံး login တွေ
journalctl -u ssh | grep -c "Failed password"   # brute force အကြိမ်ရေ
```
- Attack surface လျှော့ပါ — မလိုတဲ့ port/service/account ပိတ်
- Key-only SSH + fail2ban + 2FA အကုန်နေရာ + update ပုံမှန်
- Least privilege — မသုံးတဲ့ အခွင့်က အန္တရာယ် သက်သက်
- Incident: contain → preserve → rebuild clean → rotate → notify → learn
