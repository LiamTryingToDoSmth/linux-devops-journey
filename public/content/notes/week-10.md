# Week 10 Notes — HTTPS + Firewall
1–7 Mar 2027 · Production Running

## Goal
ဒီအပတ်မှာ certificate နဲ့ site ကို လုံခြုံအောင်၊ firewall နဲ့ ပိတ်သင့်တာ ပိတ်အောင် သင်မယ်။ အပတ်ကုန်ရင် HTTPS တင်တတ်၊ renewal စစ်တတ်၊ UFW rule ရေးတတ်ရမယ်။ Lab server ($1/month lab VPS) မှာပဲ လေ့ကျင့်ပါ — firewall lock ကျနိုင်လို့ production မှာ လုံးဝ မစမ်းရ။

> Safety rule — ဒီအပတ် lab ကို **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ Production server မှာ စမ်းသပ်မှု လုံးဝ မလုပ်ရ။ Command မရိုက်ခင် ကိုယ် ဘယ် machine ပေါ်မှာ ရှိလဲ (ကိုယ့် computer လား၊ lab server လား) အရင် စစ်ပါ။

---

## Lesson 1 — TLS Basics: What a Certificate Proves

HTTP က စာသားအတိုင်း ပို့တာ — လမ်းမှာ ဘယ်သူမဆို ဖတ်လို့ရတယ်၊ ပြင်လို့ရတယ်။ **HTTPS** က HTTP ကို **TLS** နဲ့ encrypted လုပ်ထားတာ — လမ်းမှာ ဖတ်လို့မရဘူး၊ ပြင်ရင် သိတယ်။ Browser မှာ သော့ခလောက် ပုံ ပေါ်တာက ဒါပဲ။ ဒီအပတ်မှာ HTTPS တင်နည်းနဲ့ firewall ပိတ်နည်း သင်မယ်။

**Certificate** က နှစ်ခု သက်သေပြတယ် — ၁) ဒီ server က တကယ် ဒီ domain ရဲ့ ပိုင်ရှင်ပဲ (အတုမဟုတ်ဘူး)၊ ၂) encrypted ချိတ်ဆက်ဖို့ public key က ဒါပဲ။ Certificate ကို **Certificate Authority (CA)** ဆိုတဲ့ ယုံကြည်ရတဲ့ အဖွဲ့က လက်မှတ်ထိုးပေးတယ်။ Browser တွေမှာ CA စာရင်း ကြိုပါပြီးသား — လက်မှတ် မှန်ရင် သော့ခလောက် ပြတယ်၊ မှားရင်/သက်တမ်းကုန်ရင် သတိပေးစာမျက်နှာ ပြပြီး user တွေ ထွက်ပြေးတယ်။

Certificate မှာ **သက်တမ်း** ပါတယ် — Let's Encrypt cert က ရက် ၉၀ ပဲ ခံတယ်။ သက်တမ်းကုန်ရင် site က browser မှာ error ပြပြီး user တွေ ဝင်လို့မရတော့ဘူး။ ဒါကြောင့် **auto-renewal** က အရေးကြီးတယ် (Module 3) — လက်နဲ့ မှတ်ပြီး သက်တမ်းတိုးနေရင် တစ်နေ့ မေ့ပြီး site ကျမယ်။

**Private key** က certificate နဲ့ အတွဲပဲ — server ပေါ်မှာပဲ ရှိရမယ်၊ ဘယ်သူ့ကိုမှ မပေးရ၊ Git ထဲ လုံးဝ မထည့်ရ (Week 1 SSH private key လိုပဲ)။ Private key ပေါက်ကြားရင် သူများက ကိုယ့် site အတု လုပ်လို့ရတယ်။ File permission က 600 ဖြစ်ရမယ် (Week 4)။

HTTPS ချိတ်ဆက်ပုံ အကျဉ်း — browser က server ကို certificate တောင်း၊ CA လက်မှတ် စစ်၊ domain ကိုက်လား စစ်၊ သက်တမ်း စစ်၊ အားလုံး မှန်ရင် encrypted key တွေ ဖလှယ်ပြီး နောက်ပိုင်း data အကုန် encrypted ပို့တယ်။ ဒီအဆင့်တွေထဲက တစ်ခုခု မှားရင် browser က ရပ်ပြီး သတိပေးတယ် — user ကို ကာကွယ်တာပဲ။

### Key Points

- HTTPS = HTTP + TLS encryption
- Certificate = ပိုင်ရှင် အစစ် + public key သက်သေ
- CA က လက်မှတ်ထိုးပေး၊ browser က စစ်
- သက်တမ်း ပါတယ် — auto-renewal လိုတယ်
- Private key = 600၊ Git ထဲ လုံးဝ မထည့်ရ

### Commands Step by Step

```bash
curl -I https://example.com/
echo | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null | grep -E "subject|issuer|NotAfter"
curl -v https://example.com/ 2>&1 | grep -iE "ssl|certificate|expire"
```

- `curl -I https://example.com/` — HTTPS site ကို header တောင်းတယ်။ Expected output: `HTTP/2 200` နဲ့ header တွေ။ Common failure: certificate ပြဿနာ ရှိရင် curl က error ပြပြီး ရပ်သွားမယ် — အဲဒါကိုက စစ်ဆေးနည်း တစ်ခု။
  Parts: `curl -I` = header တောင်းပါ · `https://example.com/` = HTTPS လိပ်စာ
- `echo | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null | grep -E "subject|issuer|NotAfter"` — Certificate အချက်အလက် စစ်တယ် — ဘယ်သူ့အတွက်လဲ (subject), ဘယ်သူ ထုတ်ပေးလဲ (issuer), ဘယ်တော့ ကုန်မလဲ (NotAfter)။ Expected output: သုံးကြောင်းလောက်။ Common failure: output မထွက်ရင် openssl မတင်ထားတာ ဖြစ်နိုင်တယ် — `sudo apt install openssl -y`။
  Parts: `openssl s_client` = TLS ချိတ်ဆက်မှု စစ်တဲ့ tool · `-connect example.com:443` = ချိတ်မယ့် server:port · `| grep -E "..."` = လိုတဲ့ ကြောင်းပဲ ထုတ်
- `curl -v https://example.com/ 2>&1 | grep -iE "ssl|certificate|expire"` — TLS ချိတ်ဆက်မှု အသေးစိတ်ထဲက certificate ကြောင်းတွေ ထုတ်တယ်။ Expected output: SSL version, certificate အချက်တွေ။ Common failure: grep ကြောင့် ကြောင်း မတွေ့ရင် `-v` output အကုန် ကြည့်ပါ။
  Parts: `curl -v` = အသေးစိတ် ပြပါ · `| grep -iE` = certificate ကြောင်း စစ်ထုတ်

### Real Life Case

Real life case — site က မနေ့က အကောင်း၊ ဒီနေ့ browser မှာ "Your connection is not private" ပြနေတယ်။ Server က run နေတုန်းပဲ၊ ဒါပေမယ့် certificate သက်တမ်း ကုန်သွားတာ။ User တွေက site hack ခံရတယ်လို့ ထင်ပြီး မဝင်တော့ဘူး။ Cert သက်တမ်းကို စောင့်ကြည့်ပြီး auto-renewal ထားတာက ဒီပြဿနာကို ကာကွယ်တယ်။ ဒီအပတ် exam case က ဒါပဲ။

---

## Lesson 2 — Let's Encrypt: Free Certificates with certbot

**Let's Encrypt** က အခမဲ့ certificate ထုတ်ပေးတဲ့ CA ပဲ။ **certbot** ဆိုတဲ့ tool က certificate တောင်း၊ nginx config ပြင်၊ သက်တမ်းတိုး အကုန် အလိုအလျောက် လုပ်ပေးတယ်။ **Prerequisite အရေးကြီးတယ်** — တကယ့် certificate ရဖို့ ၁) ကိုယ်ပိုင် domain ရှိရမယ်၊ ၂) အဲဒီ domain ရဲ့ DNS A record က ကိုယ့် server IP ကို ညွှန်းနေရမယ် (Week 8 dig နဲ့ စစ်)၊ ၃) port 80 က internet ကနေ ဝင်လို့ရရမယ် (Let's Encrypt က domain ပိုင်ဆိုင်မှု စစ်ဖို့ HTTP နဲ့ လာစစ်တယ်)။

**ကုန်ကျစရိတ် သတိ** — certificate က အခမဲ့ပဲ ဒါပေမယ့် domain က ပိုက်ဆံ ကုန်တယ် (တစ်နှစ် ဒေါ်လာ အနည်းငယ်)။ Lab အတွက် domain အသစ် မဝယ်ပါနဲ့ — ကိုယ့်မှာ domain ရှိပြီးသားဆိုရင် subdomain တစ်ခု (ဥပမာ lab.example.com ပုံစံ) ကို lab server ဆီ ညွှန်းပြီး စမ်းလို့ရတယ်။ Domain မရှိရင် Module 5 မှာ **self-signed certificate** နဲ့ lab လုပ်မယ် — browser က သတိပေးမယ် ဒါပေမယ့် အလုပ်လုပ်ပုံကို သင်လို့ရတယ်။

certbot တင်နည်း — `sudo apt update && sudo apt install certbot python3-certbot-nginx -y` (lab server မှာ)။ ပြီးရင် `sudo certbot --nginx -d lab.example.com` (ကိုယ့် domain နဲ့ အစားထိုး) — certbot က မေးခွန်းတွေ မေးမယ် (email, terms သဘောတူ), domain စစ်မယ်, certificate ယူမယ်, nginx config ကို HTTPS အတွက် ပြင်ပေးမယ်, HTTP ကနေ HTTPS ကို redirect လုပ်မလား မေးမယ်။

Under the hood — certbot က **ACME challenge** လုပ်တယ်။ Let's Encrypt က "ဒီ domain ကို မင်း တကယ် ထိန်းချုပ်နိုင်တာ သက်သေပြပါ — ဒီစာသားကို http://domain/.well-known/acme-challenge/... မှာ တင်ပြပါ" လို့ ပြောတယ်။ certbot က အဲဒီ file ကို တင်ပေးတယ်၊ Let's Encrypt က လာဖတ်ပြီး မှန်ရင် certificate ထုတ်ပေးတယ်။ ဒါကြောင့် DNS နဲ့ port 80 က အရင် မှန်နေရတာ။

Certificate file တွေ နေရာ — `/etc/letsencrypt/live/<domain>/` အောက်မှာ `fullchain.pem` (certificate) နဲ့ `privkey.pem` (private key)။ nginx config မှာ `ssl_certificate` နဲ့ `ssl_certificate_key` ကြောင်းတွေ certbot က ထည့်ပေးတယ်။ ဒီ file တွေကို လက်နဲ့ မပြင်ပါနဲ့ — certbot က စီမံတယ်။

### Key Points

- Let's Encrypt = အခမဲ့ CA၊ certbot = အလိုအလျောက် tool
- Prerequisite — domain + DNS မှန် + port 80 ဖွင့်
- ACME challenge = domain ပိုင်ဆိုင်မှု သက်သေပြ
- Cert နေရာ /etc/letsencrypt/live/<domain>/
- Domain မရှိရင် self-signed နဲ့ lab လုပ်

### Commands Step by Step

```bash
sudo apt update && sudo apt install certbot python3-certbot-nginx -y
dig +short lab.example.com
sudo certbot --nginx -d lab.example.com
sudo certbot certificates
```

- `sudo apt update && sudo apt install certbot python3-certbot-nginx -y` — certbot နဲ့ nginx plugin တင်တယ် (lab server မှာ)။ Expected output: install ပြီးတဲ့ ကြောင်းတွေ။ Root ဆိုရင် sudo ဖြုတ်ပါ။ Common failure: package နာမည် မှားရင် apt error ပြမယ် — အပေါ်က အတိုင်း အတိအကျ ရိုက်ပါ။
  Parts: `sudo apt update` = package စာရင်း အသစ်ယူပါ · `apt install certbot python3-certbot-nginx -y` = certbot + nginx plugin တင်ပါ
- `dig +short lab.example.com` — Domain က lab server IP ကို ညွှန်းနေလား certbot မတိုင်ခင် စစ်တယ် (ကိုယ့် domain နဲ့ အစားထိုးပါ)။ Expected output: lab server ရဲ့ public IP။ Common failure: ဘာမှ မထွက်/IP မှားရင် DNS record အရင် ပြင်ပါ — certbot က fail ဖြစ်မှာ သေချာတယ်။
  Parts: `dig +short` = DNS အဖြေတို · `lab.example.com` = စစ်မယ့် domain (ဥပမာ)
- `sudo certbot --nginx -d lab.example.com` — Certificate တောင်းပြီး nginx ကို HTTPS အတွက် ပြင်ပေးတယ် (ကိုယ့် domain နဲ့ အစားထိုးပါ — domain မရှိရင် ဒီ command ကို မရိုက်ပါနဲ့၊ Module 5 self-signed lab ကို လုပ်ပါ)။ Expected output: မေးခွန်းတွေ ဖြေပြီးရင် `Congratulations!` နဲ့ certificate နေရာ ပြမယ်။ Common failure: DNS/port 80 မမှန်ရင် challenge fail ဖြစ်မယ် — error ကြောင်း ဖတ်ပါ။
  Parts: `sudo certbot` = admin အခွင့်နဲ့ certbot · `--nginx` = nginx config ကို ပြင်ပေးပါ · `-d lab.example.com` = domain နာမည် (ဥပမာ)
- `sudo certbot certificates` — ရှိတဲ့ certificate တွေနဲ့ သက်တမ်းကုန်မယ့် ရက် ပြတယ်။ Expected output: domain, expiry date, ကျန်တဲ့ ရက်အရေအတွက်။ Common failure: certificate မရှိသေးရင် ဘာမှ မပြဘူး။
  Parts: `sudo certbot certificates` = certificate စာရင်း + သက်တမ်း

### Real Life Case

Real life case — certbot run တာ fail ဖြစ်တယ်၊ error က "DNS problem: NXDOMAIN"။ Domain ရဲ့ A record က မရှိသေးတာ ဒါမှမဟုတ် မှားနေတာ။ `dig +short domain` နဲ့ အရင် စစ်ပြီး DNS မှန်မှ certbot run ရင် အောင်မြင်တယ်။ နောက်တစ်မျိုး — Cloudflare proxy ဖွင့်ထားပြီး challenge က ပိတ်မိနေတာ။ Error ကြောင်းကို ဖတ်ပြီး အကြောင်းရင်း ခွဲခြားတာ အရေးကြီးတယ်။

---

## Lesson 3 — Certificate Renewal: Never Let It Expire

Certificate သက်တမ်း ရက် ၉၀ ဆိုတော့ သက်တမ်းတိုးတာ ပုံမှန် အလုပ် ဖြစ်လာတယ်။ certbot တင်လိုက်ရင် **systemd timer** တစ်ခု အလိုအလျောက် ပါလာတယ် — `certbot.timer` က တစ်နေ့ နှစ်ခါ စစ်ပြီး သက်တမ်း ကုန်ခါနီး (ရက် ၃၀ အတွင်း) ဆိုရင် အလိုအလျောက် တိုးပေးတယ်။ ကိုယ်က ဘာမှ လုပ်စရာ မလိုဘူး — ဒါပေမယ့် အလုပ်လုပ်နေလား စစ်တတ်ရမယ်။

Timer စစ်နည်း — `systemctl status certbot.timer` (active လား၊ နောက်တစ်ခါ ဘယ်တော့ run မလဲ)၊ `systemctl list-timers` (timer အကုန် စာရင်း)။ Week 6 မှာ သင်ခဲ့တဲ့ unit အမျိုးအစားထဲက .timer က ဒါပဲ။ Timer က service ကို အချိန်ဇယားနဲ့ စပေးတာ — cron ရဲ့ systemd version လို့ မှတ်လို့ရတယ်။

**Dry-run စမ်းနည်း** — `sudo certbot renew --dry-run` က တကယ် မတိုးဘဲ စမ်းကြည့်တာ။ Renewal လမ်းကြောင်း အလုပ်လုပ်လား ကြိုစစ်ဖို့ အကောင်းဆုံးနည်း။ Site အသစ် တင်ပြီးတိုင်း ဒါကို တစ်ခါ run ကြည့်ပါ။ Fail ဖြစ်ရင် အကြောင်းရင်း ရှာပြင်ပါ — သက်တမ်းကုန်တဲ့နေ့မှ သိရင် နောက်ကျပြီ။

Renewal fail ဖြစ်တဲ့ အကြောင်းတွေ — DNS ပြောင်းသွားတာ (domain က တခြား server ညွှန်းနေပြီ)၊ port 80 ကို firewall ပိတ်လိုက်တာ၊ nginx config ပျက်နေတာ၊ Cloudflare setting ပြောင်းသွားတာ။ ဒါကြောင့် renewal ကို စောင့်ကြည့်ဖို့ လိုတယ် — အနည်းဆုံး `certbot certificates` နဲ့ ကျန်ရက် စစ်တဲ့ အလေ့အကျင့်၊ နောက်ပိုင်း monitoring (Week 13) မှာ alert ထားမယ်။

HTTP ကနေ HTTPS redirect — certbot က မေးတဲ့အခါ redirect ရွေးထားရင် http:// နဲ့ ဝင်လာသူကို https:// ဆီ အလိုအလျောက် ပို့ပေးတယ် (301 status)။ ဒါက ကောင်းတဲ့ အလေ့အကျင့်ပဲ — user က http ရိုက်မိလည်း လုံခြုံတဲ့ လမ်းကြောင်း ရောက်သွားတယ်။

### Key Points

- certbot.timer က auto-renewal လုပ်ပေး
- systemctl status certbot.timer နဲ့ စစ်
- --dry-run နဲ့ ကြိုစမ်း
- Fail အကြောင်း — DNS/port 80/config ပြောင်းသွားတာ
- HTTP → HTTPS redirect က ကောင်းတဲ့ အလေ့အကျင့်

### Commands Step by Step

```bash
systemctl status certbot.timer
sudo certbot renew --dry-run
systemctl list-timers --all | head -20
```

- `systemctl status certbot.timer` — Auto-renewal timer အခြေအနေ ပြတယ်။ Expected output: `Active: active (waiting)` နဲ့ နောက် run မယ့် အချိန်။ Common failure: timer မရှိရင် certbot package က timer မတင်ထားတာ — cron နဲ့ renew လုပ်ဖို့ စီစဉ်ရမယ်။
  Parts: `systemctl status` = အခြေအနေ ပြပါ · `certbot.timer` = renewal timer unit
- `sudo certbot renew --dry-run` — Renewal ကို စမ်းကြည့်တယ် (တကယ် မတိုးဘူး)။ Expected output: `Congratulations, all simulated renewals succeeded` လို ကြောင်း။ Common failure: fail ဖြစ်ရင် error ကြောင်းက အကြောင်းရင်း ပြောပြမယ် — DNS/port 80/nginx config စစ်ပါ။
  Parts: `sudo certbot renew` = သက်တမ်းတိုးပါ · `--dry-run` = စမ်းကြည့်ရုံပဲ
- `systemctl list-timers --all | head -20` — Timer အကုန် စာရင်းပြတယ် — နောက် run မယ့် အချိန်နဲ့တကွ။ Expected output: certbot.timer, logrotate.timer စတဲ့ ကြောင်းတွေ။ Common failure: မရှိဘူး။
  Parts: `systemctl list-timers` = timer စာရင်း · `--all` = အကုန်ပြ

### Real Life Case

Real life case — မနက်ဖြန် cert သက်တမ်းကုန်မယ်၊ renewal fail ဖြစ်နေတယ်။ စစ်ကြည့်တော့ ပြီးခဲ့တဲ့လက firewall မှာ port 80 ပိတ်လိုက်တာ — ACME challenge က ဝင်လို့မရတော့ဘူး။ Port 80 ပြန်ဖွင့် (redirect အတွက်လည်း လိုတယ်)၊ `certbot renew --dry-run` အောင်မြင်၊ တကယ် renew လုပ်လိုက်တော့ အချိန်မီ ပြီးသွားတယ်။ ဒီအပတ် exam case က ဒါပဲ။

---

## Lesson 4 — UFW Firewall: Open Only What You Need

**Firewall** က network တံခါးစောင့်ပဲ — ဘယ် port ကို ဘယ်သူ ဝင်လို့ရလဲ ဆုံးဖြတ်တယ်။ စည်းကမ်းက ရှင်းတယ် — **လိုတဲ့ port ပဲ ဖွင့်၊ ကျန်တာ အကုန် ပိတ်**။ Web server ဆိုရင် 80/443 ဖွင့်၊ SSH အတွက် 22 ဖွင့် (ဒါမှမဟုတ် ကိုယ့် IP တစ်ခုတည်းကိုပဲ ခွင့်ပြု)၊ ကျန်တာ ပိတ်။ App port 8000 ကို အပြင် မဖွင့်ရ — nginx ကနေပဲ ဝင်ရမယ် (Week 9)။

**UFW (Uncomplicated Firewall)** က Ubuntu ရဲ့ လွယ်တဲ့ firewall tool။ **အရေးအကြီးဆုံး သတိ — UFW ကို enable မလုပ်ခင် SSH port ကို အရင် allow လုပ်ပါ!** မဟုတ်ရင် ကိုယ့်ကိုယ်ကို server အပြင် lock ချမိပြီး SSH ဝင်လို့မရတော့ဘူး။ အစဉ်က — ၁) `sudo ufw allow OpenSSH` (ဒါမှမဟုတ် `allow 22`)၊ ၂) လိုတဲ့ port တွေ allow (80, 443)၊ ၃) `sudo ufw enable`၊ ၄) `sudo ufw status verbose` နဲ့ စစ်။ **Lab မှာပဲ အရင် လေ့ကျင့်ပါ** — lock ကျရင်တောင် lab မို့လို့ ပြဿနာ မကြီးဘူး။

Default policy — UFW enable လုပ်ရင် default က **incoming deny** (အဝင်အကုန် ပိတ်၊ allow လုပ်ထားတာပဲ ဝင်), **outgoing allow** (အထွက် အကုန် ခွင့်ပြု — apt update, DNS မေးတာ ရဖို့)။ ဒါက မှန်တဲ့ ပုံစံပဲ။ Rule တွေကို `sudo ufw status numbered` နဲ့ နံပါတ်နဲ့တကွ ကြည့်ပြီး `sudo ufw delete <နံပါတ်>` နဲ့ ဖျက်လို့ရတယ်။

SSH လုံခြုံရေး ထပ်တိုးနည်း — SSH port ကို ပြောင်းတာ (22 အစား 2222 လို) က brute-force ကြိုးစားမှုကို လျှော့ပေးတယ် ဒါပေမယ့် တကယ့် လုံခြုံရေးက **password login ပိတ်ပြီး key ပဲ သုံးတာ** (Week 1 က key သုံးနေပြီးသား)။ Port ပြောင်းရင် UFW မှာ port အသစ်ကို အရင် allow လုပ်ပြီးမှ sshd config ပြင်ပါ — အစဉ် မှားရင် lock ကျမယ်။ ဒါကို Week 12 hardening မှာ အပြည့်အစုံ လုပ်မယ်၊ ဒီအပတ်မှာ အတွေးပဲ မှတ်ထားပါ။

Cloud firewall သတိ — VPS provider/cloud မှာလည်း firewall ရှိတတ်တယ် (security group)။ Server ထဲမှာ UFW ဖွင့်ထားပေမယ့် cloud firewall က ပိတ်ထားရင် အပြင်က ဝင်လို့မရဘူး။ Port မရတဲ့ ပြဿနာ ရှာရင် နှစ်နေရာလုံး စစ်ရတယ် — server UFW နဲ့ provider dashboard။

### Key Points

- လိုတဲ့ port ပဲ ဖွင့်၊ ကျန်တာ ပိတ်
- အစဉ် — allow SSH → allow web → enable → status
- Default — incoming deny, outgoing allow
- App port အပြင် မဖွင့်ရ
- Cloud firewall ကိုလည်း စစ်ရ

### Commands Step by Step

```bash
sudo ufw status verbose
sudo ufw allow OpenSSH
sudo ufw allow 80 && sudo ufw allow 443
sudo ufw enable
sudo ufw status numbered
```

- `sudo ufw status verbose` — UFW အခြေအနေနဲ့ rule တွေ ပြတယ်။ Expected output: `Status: inactive` (မဖွင့်ရသေး) ဒါမှမဟုတ် active + rule စာရင်း။ Common failure: ufw command မရှိရင် `sudo apt install ufw -y` နဲ့ တင်ပါ (Ubuntu မှာ ပါပြီးသား ဖြစ်တတ်)။
  Parts: `sudo ufw status verbose` = firewall အခြေအနေ အသေးစိတ်
- `sudo ufw allow OpenSSH` — SSH port (22) ကို ခွင့်ပြုတယ် — **enable မလုပ်ခင် ဒါကို အရင် လုပ်ပါ!** Expected output: `Rule added`။ Common failure: OpenSSH profile မရှိရင် `sudo ufw allow 22` နဲ့ နံပါတ်နဲ့ ရိုက်ပါ။
  Parts: `sudo ufw allow` = ခွင့်ပြုတဲ့ rule ထည့်ပါ · `OpenSSH` = SSH service profile (port 22)
- `sudo ufw allow 80 && sudo ufw allow 443` — Web port နှစ်ခု ခွင့်ပြုတယ် (HTTP + HTTPS)။ Expected output: `Rule added` နှစ်ခါ။ Common failure: မရှိဘူး — ဒါပေမယ့် app port (8000) ကို allow မလုပ်ပါနဲ့၊ nginx ကနေပဲ ဝင်ရမယ်။
  Parts: `ufw allow 80` = HTTP ခွင့်ပြု · `&& ufw allow 443` = HTTPS ခွင့်ပြု
- `sudo ufw enable` — Firewall ကို ဖွင့်တယ်။ Expected output: SSH ပြတ်နိုင်ကြောင်း သတိပေးပြီး `y` နှိပ်ခိုင်းမယ် — SSH allow လုပ်ထားတာ သေချာမှ y နှိပ်ပါ။ `Firewall is active and enabled on system startup` ပြရင် အောင်မြင်ပြီ။ Common failure: SSH allow မလုပ်ထားဘဲ enable လုပ်ရင် lock ကျမယ် — provider console ကနေ ပြင်ရမယ်။
  Parts: `sudo ufw enable` = firewall ဖွင့်ပါ
- `sudo ufw status numbered` — Rule တွေကို နံပါတ်နဲ့တကွ ပြတယ် — ဖျက်ချင်ရင် နံပါတ်နဲ့ ဖျက်ဖို့။ Expected output: [1] 22/tcp ALLOW, [2] 80/tcp ALLOW စတဲ့ ကြောင်းတွေ။ Common failure: မရှိဘူး။
  Parts: `sudo ufw status numbered` = နံပါတ်ပါ rule စာရင်း

### Real Life Case

Real life case — admin က UFW enable လုပ်လိုက်တယ် ဒါပေမယ့် SSH allow မလုပ်ထားဘူး။ ချက်ချင်း SSH ပြတ်သွားပြီး ပြန်ဝင်လို့မရတော့ဘူး။ Provider dashboard ရဲ့ console ကနေ ဝင်ပြီး ပြင်ရတယ် — အချိန်ကုန်၊ စိတ်ဖိစီးမှု များတယ်။ အစဉ်မှန်မှန် (allow SSH အရင်) လုပ်ရင် ဒီပြဿနာ လုံးဝ မဖြစ်ဘူး။

---

## Lesson 5 — Guided Lab: HTTPS and Firewall on the Lab

ဒီ lab က lab server မှာပဲ လုပ်ပါ — firewall lock ကျနိုင်လို့ production မှာ လုံးဝ မလုပ်ရ။ ရည်ရွယ်ချက် — HTTPS တင်ပြီး UFW နဲ့ မလိုတဲ့ port တွေ ပိတ်ဖို့။ Domain ရှိရင် certbot လမ်း၊ မရှိရင် self-signed လမ်း — နှစ်လမ်းလုံး အောက်မှာ ပေးထားတယ်။

**လမ်း A — domain ရှိရင်** — subdomain တစ်ခုကို lab IP ဆီ ညွှန်း (DNS A record), `dig +short` နဲ့ စစ်, Module 2 အတိုင်း certbot run, `curl -I https://domain/` က 200 ပြတာ စစ်, `certbot renew --dry-run` အောင်မြင်တာ စစ်။ **လမ်း B — domain မရှိရင် self-signed** — `sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/lab.key -out /etc/ssl/certs/lab.crt -subj "/CN=lab"` နဲ့ certificate ကိုယ်တိုင် ဆောက်, nginx config မှာ listen 443 ssl + ssl_certificate ကြောင်းတွေ ထည့်, nginx -t + reload, `curl -k https://127.0.0.1/` နဲ့ စမ်း (-k က self-signed ကို လက်ခံခိုင်းတာ — lab မှာပဲ သုံးပါ)။

Firewall အပိုင်း — Module 4 အစဉ်အတိုင်း လုပ်ပါ — `sudo ufw allow OpenSSH`, `allow 80`, `allow 443`, `sudo ufw enable`, `sudo ufw status verbose`။ Enable လုပ်ပြီးရင် **SSH session အသစ် တစ်ခု ထပ်ဖွင့်ပြီး ဝင်လို့ရတာ စစ်ပါ** (လက်ရှိ session ကို မပိတ်သေးဘဲ) — ဒါက lock မကျတာ သေချာစေတဲ့ နည်းပဲ။ ပြီးရင် `curl -I http://127.0.0.1/` နဲ့ web ရတာ စစ်။

စမ်းသပ်ချက် — app port 8000 ကို အပြင် IP ကနေ curl ပို့ကြည့်ပါ (ကိုယ့် computer ကနေ `curl http://<lab-IP>:8000/` — lab IP ကို ကိုယ့်ဟာနဲ့ အစားထိုး)။ Firewall က ပိတ်ထားလို့ timeout/refused ပြရမယ် — ဒါက ကောင်းတဲ့ ရလဒ်ပဲ။ nginx ကနေတစ်ဆင့် (port 80) ကတော့ ရနေရမယ်။

Lab ပြီးရင် ရလဒ်ကို linux-notes repo ထဲ ရေးပြီး commit + push လုပ်ပါ — သုံးခဲ့တဲ့ လမ်း (A/B), certificate သက်တမ်းကုန်မယ့် ရက်, UFW rule စာရင်း, ဒီအပတ် cheat-sheet။

### Key Points

- Lab = HTTPS (certbot/self-signed) + UFW
- Domain မရှိရင် self-signed၊ ပိုက်ဆံ မကုန်ရ
- UFW အစဉ် + session အသစ် စမ်းတာ
- App port အပြင် ပိတ်ထားတာ စစ်
- ရလဒ်ကို linux-notes ထဲ commit လုပ်

### Commands Step by Step

```bash
sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/lab.key -out /etc/ssl/certs/lab.crt -subj "/CN=lab"
curl -k -I https://127.0.0.1/
sudo ufw status verbose
ssh root@203.0.113.10
```

- `sudo openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/lab.key -out /etc/ssl/certs/lab.crt -subj "/CN=lab"` — Self-signed certificate ဆောက်တယ် (လမ်း B — domain မရှိမှ)။ Expected output: key ဆောက်တဲ့ စာကြောင်းတွေ။ ပြီးရင် `sudo chmod 600 /etc/ssl/private/lab.key` နဲ့ private key ကို ကာကွယ်ပါ။ Common failure: folder မရှိရင် error ပြမယ် — /etc/ssl/private က ရှိပြီးသား ဖြစ်တတ်တယ်။
  Parts: `openssl req -x509` = self-signed cert ဆောက်ပါ · `-days 365` = သက်တမ်း ၃၆၅ ရက် · `-keyout .../lab.key` = private key နေရာ · `-out .../lab.crt` = certificate နေရာ
- `curl -k -I https://127.0.0.1/` — Self-signed HTTPS ကို စမ်းတယ် (-k က သတိပေးချက်ကို ကျော်ခိုင်းတာ — lab မှာပဲ)။ Expected output: `HTTP/1.1 200 OK`။ Common failure: Connection refused ဆိုရင် nginx က 443 မှာ နားမထောင်သေးတာ — config မှာ listen 443 ssl ပါလား စစ်ပြီး reload လုပ်ပါ။
  Parts: `curl -k -I` = cert စစ်တာ ကျော်ပြီး header တောင်း · `https://127.0.0.1/` = localhost HTTPS
- `sudo ufw status verbose` — Firewall rule အကုန် စစ်တယ်။ Expected output: Status active, default deny incoming, 22/80/443 ALLOW ကြောင်းတွေ။ Common failure: rule ပိုနေရင် `sudo ufw status numbered` ကြည့်ပြီး မလိုတာ ဖျက်ပါ။
  Parts: `sudo ufw status verbose` = firewall အခြေအနေ အသေးစိတ်
- `ssh root@203.0.113.10` — SSH session အသစ် ဖွင့်ပြီး lock မကျတာ စစ်တယ် (ကိုယ့် lab IP နဲ့ အစားထိုး — **လက်ရှိ session ကို မပိတ်သေးဘဲ** တခြား terminal မှာ ရိုက်ပါ)။ Expected output: ပုံမှန် login ရရမယ်။ Common failure: ဝင်မရရင် လက်ရှိ session ကနေ UFW rule ပြင်ပါ — ဒါကြောင့် session အဟောင်းကို မပိတ်ခိုင်းတာ။
  Parts: `ssh root@203.0.113.10` = lab server ထဲ အသစ် ဝင်ပါ (ဥပမာ IP)

### Real Life Case

Real life case — ဒီ lab က production site တင်တဲ့ အဆင့်တွေရဲ့ အတုပဲ — HTTPS, auto-renewal, firewall။ Lab မှာ လက်မြန်အောင် လေ့ကျင့်ထားရင် production မှာ lock ကျတာ, cert fail ဖြစ်တာ မရှိဘဲ ချောချောမွေ့မွေ့ လုပ်နိုင်မယ်။

---

## Terminal Practice

1. Certificate သက်တမ်း စစ်တဲ့ command — Expected: `sudo certbot certificates` (Hint: certbot certificates)
2. Renewal စမ်းကြည့်တဲ့ command — Expected: `sudo certbot renew --dry-run` (Hint: --dry-run)
3. Auto-renewal timer အခြေအနေ ပြတဲ့ command — Expected: `systemctl status certbot.timer` (Hint: certbot.timer)
4. SSH ကို firewall မှာ ခွင့်ပြုတဲ့ command — Expected: `sudo ufw allow OpenSSH` (Hint: allow OpenSSH)
5. Firewall ဖွင့်တဲ့ command — Expected: `sudo ufw enable` (Hint: ufw enable)
6. Firewall rule နံပါတ်နဲ့တကွ ပြတဲ့ command — Expected: `sudo ufw status numbered` (Hint: status numbered)
7. HTTPS header တောင်းတဲ့ command — Expected: `curl -I https://example.com/` (Hint: curl -I https)

## Checklist

- [ ] Certificate က ဘာသက်သေပြလဲ ရှင်းပြတတ်ပြီ
- [ ] Lab မှာ HTTPS တင်ပြီးပြီ (certbot/self-signed)
- [ ] Renewal dry-run စမ်းပြီးပြီ
- [ ] UFW rule ရေးတတ်ပြီ (SSH အရင် allow)
- [ ] Session အသစ် စမ်းတဲ့ lock ကာကွယ်နည်း သိပြီ
- [ ] မလိုတဲ့ port တွေ ပိတ်ထားတာ စစ်ပြီးပြီ
- [ ] Private key 600 + Git ထဲ မထည့်ရ သိပြီ
- [ ] ရလဒ်ကို linux-notes repo ထဲ commit + push လုပ်ပြီးပြီ

---

## Exam Cases

### Case 1

> Case: မနက်ဖြန် cert သက်တမ်းကုန်မယ်၊ renewal fail ဖြစ်နေတယ်။ ဘာတွေ စစ်မလဲ။

certbot renew --dry-run error ကြောင်း၊ DNS မှန်လား၊ port 80 ဖွင့်ထားလား၊ nginx config မှန်လား အစဉ်လိုက် စဉ်းစားပါ။

### Case 2

> Case: UFW enable လုပ်လိုက်တာ SSH ပြတ်သွားပြီး ပြန်ဝင်မရဘူး။ ဘာဖြစ်ပြီး ဘယ်လို ပြင်မလဲ၊ နောက်တစ်ခါ ဘယ်လို ကာကွယ်မလဲ။

SSH allow မလုပ်ဘဲ enable လုပ်မိတာ စဉ်းစားပါ။ Provider console ကနေ ပြင်ပုံ၊ allow SSH အရင် + session အသစ် စမ်းတဲ့ အလေ့အကျင့် စဉ်းစားပါ။

### Case 3

> Case: site က HTTPS ရတယ် ဒါပေမယ့် app port 8000 ကိုလည်း အပြင်က တိုက်ရိုက် ဝင်လို့ရနေတယ်။ ဘာပြဿနာ၊ ဘယ်လို ပြင်မလဲ။

App က 0.0.0.0 မှာ နားထောင်နေတာ/UFW မှာ 8000 allow ထားတာ စဉ်းစားပါ။ 127.0.0.1 ပြောင်းပုံနဲ့ rule ဖျက်ပုံ စဉ်းစားပါ။

---

## Cheat Sheet

```bash
curl -I https://example.com/   # HTTPS header + status
sudo certbot --nginx -d lab.example.com   # cert တောင်း + nginx ပြင် (ဥပမာ domain)
sudo certbot certificates   # cert စာရင်း + သက်တမ်း
sudo certbot renew --dry-run   # renewal စမ်းကြည့်
systemctl status certbot.timer   # auto-renewal timer စစ်
sudo ufw status verbose   # firewall အခြေအနေ
sudo ufw allow OpenSSH   # SSH ခွင့်ပြု (enable မတိုင်ခင်!)
sudo ufw allow 80 && sudo ufw allow 443   # web port ခွင့်ပြု
sudo ufw enable   # firewall ဖွင့်
sudo ufw status numbered   # rule နံပါတ်နဲ့တကွ
sudo ufw delete <number>   # rule ဖျက်
curl -k -I https://127.0.0.1/   # self-signed စမ်း (lab ပဲ)
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Networking Internals — Bytes, Latency and Failure](#/deep/networking-internals)** — Network ဆိုတာ byte တွေ အချိန်နဲ့ ပြိုင်ရွေ့နေတာပါ — latency ကို ဂဏန်းနဲ့ တွက်တတ်ရင် 'နှေးတယ်' ဆိုတာ ခံစားချက်မဟုတ်တော့ဘဲ တိုင်းတာလို့ရတဲ့ budget ဖြစ်သွားတယ်။
