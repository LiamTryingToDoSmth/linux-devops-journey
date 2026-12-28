# Week 09 Notes — Web Stack + Reverse Proxy
22–28 Feb 2027 · Production Running

## Goal
ဒီအပတ်မှာ browser request ကို nginx က လက်ခံပြီး app ဆီ ပို့ပေးတဲ့ ပုံစံကို သင်မယ်။ အပတ်ကုန်ရင် HTTP status code ဖတ်တတ်၊ nginx config ရေးတတ်၊ reverse proxy ဆောက်ပြီး 502 ကို ရှာပြင်တတ်ရမယ်။ Lab server ($1/month lab VPS) မှာပဲ လေ့ကျင့်ပါ။

> Safety rule — ဒီအပတ် lab ကို **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ Production server မှာ စမ်းသပ်မှု လုံးဝ မလုပ်ရ။ Command မရိုက်ခင် ကိုယ် ဘယ် machine ပေါ်မှာ ရှိလဲ (ကိုယ့် computer လား၊ lab server လား) အရင် စစ်ပါ။

---

## Lesson 1 — HTTP Basics: Request, Response, Status Codes

Browser မှာ site ဖွင့်လိုက်ရင် နောက်ကွယ်မှာ **HTTP request** တစ်ခု သွားတယ် — "GET /index.html" လို တောင်းဆိုချက်။ Server က **HTTP response** ပြန်ပေးတယ် — status code၊ header တွေ၊ ပြီးတော့ page အကြောင်းအရာ။ ဒီ request/response အတွဲက web ရဲ့ အခြေခံပဲ။ HTTPS က ဒီအတိုင်းပဲ ဒါပေမယ့် encrypted လုပ်ထားတာ (နောက်အပတ်)။

**Method** တွေ — **GET** က တောင်းယူတာ (page ကြည့်)၊ **POST** က ပို့တာ (form တင်၊ login)၊ PUT/DELETE က ပြင်/ဖျက်။ Browser address bar မှာ ရိုက်တာက GET ပဲ။ API တွေမှာ method က အရေးကြီးတယ် — GET နဲ့ data ဖျက်လို့မရဘူး ဆိုတဲ့ စည်းကမ်းမျိုး။

**Status code** က အဖြေရဲ့ အကျဉ်းချုပ် — **200** OK (အောင်မြင်)၊ **301/302** redirect (တခြားနေရာ သွား)၊ **403** Forbidden (ခွင့်မပြု)၊ **404** Not Found (မရှိ)၊ **500** Internal Server Error (app ပျက်)၊ **502** Bad Gateway (reverse proxy နောက်က app မဖြေ)၊ **503** Service Unavailable (ခဏ မရနိုင်)။ ပထမဂဏန်းက အမျိုးအစား — 2xx အောင်မြင်၊ 3xx redirect၊ 4xx ကိုယ့်အမှား (client)၊ 5xx server အမှား။

**Header** တွေက request/response နဲ့အတူ ပါတဲ့ အချက်အလက် အပိုတွေ — Host (ဘယ် domain ကို တောင်းတာလဲ)၊ User-Agent (ဘာ browser လဲ)၊ Content-Type (data အမျိုးအစား)၊ Set-Cookie (login မှတ်ထားဖို့)။ `curl -I` နဲ့ header တွေ မြင်ရတယ် (Week 8)။ Host header က အရေးကြီးတယ် — server တစ်လုံးမှာ site အများကြီး ထားပြီး ဘယ် site ပြမလဲ ဆိုတာ Host က ဆုံးဖြတ်တယ် (virtual host)။

Request တစ်ခု ခရီးစဉ် အပြည့်အစုံ — ၁) DNS က domain → IP (Week 8)၊ ၂) အဲဒီ IP ရဲ့ port 80/443 ကို TCP ချိတ်၊ ၃) HTTP request ပို့ (GET + Host header)၊ ၄) nginx က လက်ခံပြီး file ပြန် ဒါမှမဟုတ် app ဆီ လွှဲ၊ ၅) Response ပြန်လာ၊ browser က ပြတယ်။ ဒီအပတ်မှာ အဆင့် ၄ ကို ကိုယ်တိုင် ဆောက်မယ်။

### Key Points

- HTTP = request/response အတွဲ
- GET တောင်း၊ POST ပို့
- 200/403/404/500/502/503 မှတ်ထား
- 2xx အောင်မြင်၊ 4xx client၊ 5xx server
- Host header က virtual host ဆုံးဖြတ်

### Commands Step by Step

```bash
curl -I http://example.com/
curl -v http://127.0.0.1/ 2>&1 | head -30
curl -o /dev/null -s -w "%{http_code}\n" http://127.0.0.1/notfound
```

- `curl -I http://example.com/` — example.com ကို header ပဲ တောင်းတယ်။ Expected output: `HTTP/1.1 200 OK` နဲ့ Content-Type, Date စတဲ့ header တွေ။ Common failure: internet မရရင် timeout ပြမယ် — lab server ကနေ ရိုက်တာ သေချာအောင် လုပ်ပါ။
  Parts: `curl -I` = header ပဲ တောင်းပါ · `http://example.com/` = တောင်းမယ့် လိပ်စာ
- `curl -v http://127.0.0.1/ 2>&1 | head -30` — ကိုယ့် nginx ကို verbose mode နဲ့ တောင်းတယ် — request/response header အကုန် မြင်ရတယ်။ Expected output: `> GET / HTTP/1.1` (ပို့တာ)၊ `< HTTP/1.1 200 OK` (ပြန်ရတာ) ကြောင်းတွေ။ Common failure: nginx မတင်ထား/run မနေရင် Connection refused — Module 2 မှာ တင်မယ်။
  Parts: `curl -v` = အသေးစိတ် ပြပါ · `http://127.0.0.1/` = localhost · `2>&1 | head -30` = အစောပိုင်း ၃၀ ကြောင်း
- `curl -o /dev/null -s -w "%{http_code}\n" http://127.0.0.1/notfound` — မရှိတဲ့ page တောင်းပြီး status code ပဲ ထုတ်တယ်။ Expected output: `404`။ Common failure: 200 ပြရင် nginx config က မရှိတဲ့ page ကိုပါ index ပြန်ပေးနေတာ ဖြစ်နိုင်တယ်။
  Parts: `curl -o /dev/null -s` = အကြောင်းအရာ မပြ၊ တိတ်တိတ်နေ · `-w "%{http_code}\n"` = status code ပဲ ထုတ်ပါ

### Real Life Case

Real life case — site ဖွင့်ရင် 502 Bad Gateway ပြတယ်။ Status code ကိုက အရိပ်အမြွက် ပေးနေတာ — nginx (gateway) က အသက်ရှင်တယ် ဒါပေမယ့် နောက်က app က မဖြေဘူး။ 404 ဆိုရင် nginx/app က အလုပ်လုပ်တယ် ဒါပေမယ့် တောင်းတဲ့ page မရှိဘူး။ 403 ဆိုရင် permission ပြဿနာ။ Status code ဖတ်တတ်ရင် ပြဿနာ ဘယ်အလွှာမှာ ရှိလဲ တန်းသိတယ်။ ဒီအပတ် exam case က 502 ပဲ။

---

## Lesson 2 — nginx as a Web Server: Virtual Hosts

**nginx** က web server — HTTP request လက်ခံပြီး file ပြန်ပေးတယ် ဒါမှမဟုတ် app ဆီ လွှဲပေးတယ်။ **Prerequisite** — lab server မှာ nginx မတင်ထားသေးရင် `sudo apt update && sudo apt install nginx -y` နဲ့ တင်ပါ (root ဆိုရင် sudo မလို)။ တင်ပြီးရင် `systemctl is-active nginx` က active ပြရမယ်၊ browser/curl နဲ့ lab IP ကို ဖွင့်ရင် "Welcome to nginx" page မြင်ရမယ်။

nginx config နေရာတွေ — အဓိက file က `/etc/nginx/nginx.conf`၊ site တစ်ခုချင်းစီ config က `/etc/nginx/sites-available/` ထဲမှာ ထားပြီး ဖွင့်ချင်ရင် `/etc/nginx/sites-enabled/` ထဲ symlink ချိတ်တယ် (Week 2 symlink!)။ sites-available မှာ ရှိရုံနဲ့ အသက်မဝင်ဘူး — sites-enabled မှာ link ရှိမှ nginx က ဖတ်တယ်။ Site ပိတ်ချင်ရင် link ဖျက်ရုံပဲ၊ file ကျန်နေတယ်။

**Virtual host (server block)** — site တစ်ခုရဲ့ config အပိုင်း။ အဓိက စာကြောင်းတွေ — `listen 80;` (port 80 မှာ နားထောင်)၊ `server_name example.com;` (ဒီ domain အတွက်)၊ `root /var/www/html;` (file တွေ ထားတဲ့ folder)၊ `index index.html;` (folder တောင်းရင် ပြမယ့် file)။ Request လာရင် nginx က Host header ကို server_name နဲ့ တိုက်ပြီး ကိုက်တဲ့ server block ကို သုံးတယ်။

ကိုယ့် page တင်နည်း — `/var/www/html/index.html` ကို ပြင်ပြီး ကိုယ့်စာသား ရေးပါ။ Permission သတိ — /var/www က admin နေရာမို့ sudo နဲ့ nano ဖွင့်ရမယ်။ ပြင်ပြီးရင် curl နဲ့ စမ်းပါ။ File permission က 644 ဖြစ်ရမယ် (Week 4) — nginx worker က www-data user အဖြစ် run တာမို့ လူတိုင်းဖတ်လို့ရမှ ပြနိုင်မယ်။ 403 Forbidden ပြရင် permission ကို အရင် သံသယဝင်ပါ။

Config ပြင်ပြီးတိုင်း အစဉ်က — **၁) `sudo nginx -t` နဲ့ စစ်၊ ၂) `sudo systemctl reload nginx` နဲ့ reload** (Week 6/7)။ Restart မလိုဘူး၊ reload က user မထိခိုက်ဘူး။ nginx -t fail ရင် reload မလုပ်ပါနဲ့ — အဟောင်းက ဆက် အလုပ်လုပ်နေမယ်၊ အမှားကို အရင် ပြင်ပါ။

### Key Points

- nginx config — sites-available + sites-enabled symlink
- Server block — listen/server_name/root/index
- Web root ပုံမှန် /var/www/html
- 403 = permission သံသယဝင် (644)
- nginx -t → reload အစဉ်

### Commands Step by Step

```bash
sudo apt update && sudo apt install nginx -y
ls -l /etc/nginx/sites-enabled/
cat /etc/nginx/sites-enabled/default
echo "<h1>Hello from my lab</h1>" | sudo tee /var/www/html/index.html
sudo nginx -t && sudo systemctl reload nginx
```

- `sudo apt update && sudo apt install nginx -y` — Lab server မှာ nginx တင်တယ် (ရှိပြီးသားဆိုရင် ကျော်သွားမယ်)။ Expected output: install ပြီးတဲ့ ကြောင်းတွေနဲ့ nginx အလိုအလျောက် စသွားမယ်။ Root ဆိုရင် sudo ဖြုတ်ပါ။ Common failure: port 80 ကို တခြား program ကိုင်ထားရင် nginx စလို့မရဘူး — `sudo ss -tlnp | grep :80` နဲ့ စစ်ပါ။
  Parts: `sudo apt update` = package စာရင်း အသစ်ယူပါ · `apt install nginx -y` = nginx တင်ပါ
- `ls -l /etc/nginx/sites-enabled/` — ဖွင့်ထားတဲ့ site config တွေ ပြတယ်။ Expected output: `default -> /etc/nginx/sites-available/default` လို symlink ကြောင်း။ Common failure: ဘာမှ မရှိရင် site တစ်ခု​မှ မဖွင့်ထားဘူး — symlink ချိတ်ရမယ်။
  Parts: `ls -l` = အသေးစိတ် ပြ · `/etc/nginx/sites-enabled/` = ဖွင့်ထားတဲ့ site တွေ
- `cat /etc/nginx/sites-enabled/default` — Default site config ဖတ်တယ် — listen, root, index, server_name ကြောင်းတွေ ရှာကြည့်ပါ။ Expected output: server { ... } block တစ်ခု။ Common failure: မရှိဘူး — ဒါပေမယ့် comment (#) ကြောင်းတွေ များတယ်၊ # မပါတဲ့ ကြောင်းတွေပဲ အသက်ဝင်တယ်။
  Parts: `cat` = file ပြပါ · `/etc/nginx/sites-enabled/default` = default site config
- `echo "<h1>Hello from my lab</h1>" | sudo tee /var/www/html/index.html` — ကိုယ့် page စာသားကို index.html ထဲ ရေးတယ်။ Expected output: ရေးလိုက်တဲ့ စာကြောင်း ပြန်ပေါ်လာမယ်။ ပြီးရင် `curl http://127.0.0.1/` နဲ့ စမ်းပါ။ Common failure: sudo မပါရင် permission denied — tee ကို sudo နဲ့ run ထားတာ သတိထားပါ။
  Parts: `echo "..."` = စာသား ထုတ်ပါ · `| sudo tee` = admin အခွင့်နဲ့ file ထဲ ရေးပါ · `/var/www/html/index.html` = web root က index file
- `sudo nginx -t && sudo systemctl reload nginx` — Config စစ်ပြီး အောင်မြင်မှ reload လုပ်တယ်။ Expected output: `syntax is ok` + `test is successful`၊ reload က တိတ်နေမယ်။ Common failure: nginx -t fail ရင် reload မလုပ်ဘဲ ရပ်သွားမယ် (&& ကြောင့်) — error ကြောင်းက file+စာကြောင်း ပြောပြမယ်။
  Parts: `sudo nginx -t` = config စစ်ပါ · `&&` = အောင်မြင်မှ နောက်ဟာ · `systemctl reload nginx` = config ပြန်ဖတ်ပါ

### Real Life Case

Real life case — site အသစ် တင်ပြီး config ရေးပြီးပြီ ဒါပေမယ့် ဖွင့်ရင် default page ပဲ ပေါ်နေတယ်။ အကြောင်းရင်း အဖြစ်အများဆုံးက sites-enabled မှာ symlink မချိတ်ထားတာ — config က sites-available ထဲမှာပဲ ရှိနေပြီး nginx က မဖတ်ဘူး။ `ls -l /etc/nginx/sites-enabled/` နဲ့ စစ်တာ ပထမအဆင့်ပဲ။

---

## Lesson 3 — Location Blocks, Logs and Troubleshooting

Server block ထဲမှာ **location block** တွေက URL လမ်းကြောင်း အလိုက် အပြုအမူ ခွဲပေးတယ်။ `location / { ... }` က လမ်းကြောင်း အကုန်လုံး၊ `location /api/ { ... }` က /api/ နဲ့ စတဲ့ လမ်းကြောင်းတွေ။ nginx က အရှည်ဆုံး ကိုက်ညီတဲ့ location ကို ရွေးတယ်။ Reverse proxy (Module 4) က location block ထဲမှာပဲ ရေးရတာ။

Static file ပြတဲ့ ပုံစံ — `try_files $uri $uri/ =404;` ဆိုတာ "တောင်းတဲ့ file ရှိရင် ပြ၊ folder ဆိုရင် index ပြ၊ မရှိရင် 404 ပြန်" လို့ ဆိုလိုတယ်။ ဒီစာကြောင်းကို default config မှာ မြင်ရမယ်။ SPA (React လို) site တွေမှာတော့ `try_files $uri /index.html;` လို ရေးပြီး လမ်းကြောင်းအကုန်ကို index ဆီ ပို့တယ်။

nginx log နှစ်ခု ပြန်မှတ်ပါ (Week 7) — **access.log** က request တိုင်း တစ်ကြောင်း (IP, အချိန်, တောင်းတဲ့ လမ်းကြောင်း, status code, size)၊ **error.log** က ပြဿနာတွေ။ Troubleshooting အစဉ် — site ပြဿနာ ဖြစ်ရင် access.log မှာ status code ကြည့် (404 လား 502 လား)၊ error.log မှာ အကြောင်းရင်း ရှာ။ `sudo tail -f /var/log/nginx/access.log` နဲ့ live ကြည့်ရင်း curl ပို့တာ လေ့ကျင့်ပါ။

အဖြစ်များတဲ့ error တွေ — `bind() to 0.0.0.0:80 failed (98: Address already in use)` က port 80 ကို တခြားသူ ကိုင်ထားတာ (nginx နှစ်ခု run နေတာ ဖြစ်တတ်)။ `permission denied` က file permission။ `unknown directive` က config စာလုံးပေါင်း မှားတာ။ Error ကြောင်းတိုင်းမှာ အကြောင်းရင်း ပါတယ် — သေချာ ဖတ်ပါ။

Config ကို အပိုင်းခွဲထားတဲ့ အလေ့အကျင့် — site တစ်ခုချင်းစီကို file တစ်ခုစီ ခွဲရေးပြီး sites-available ထဲ ထားတာ။ ပြဿနာ ဖြစ်ရင် အဲဒီ site ကိုပဲ ပိတ်လို့ရတယ် (symlink ဖျက် + reload)၊ ကျန်တဲ့ site တွေ မထိခိုက်ဘူး။ ဒါက production admin တွေ လုပ်တဲ့ ပုံစံပဲ။

### Key Points

- Location block = လမ်းကြောင်း အလိုက် အပြုအမူ
- try_files = file ရှိရင် ပြ၊ မရှိရင် 404
- access.log = status code၊ error.log = အကြောင်းရင်း
- Site တစ်ခုချင်း file ခွဲရေး
- Error ကြောင်းကို သေချာ ဖတ်

### Commands Step by Step

```bash
sudo tail -20 /var/log/nginx/access.log
sudo grep " 404 " /var/log/nginx/access.log | tail -10
sudo ss -tlnp | grep nginx
```

- `sudo tail -20 /var/log/nginx/access.log` — Access log နောက်ဆုံး ၂၀ ကြောင်း ပြတယ်။ Expected output: IP, အချိန်, "GET / HTTP/1.1", status code ပါတဲ့ ကြောင်းတွေ။ Common failure: ဘာမှ မရှိရင် request မလာသေးတာ — curl နဲ့ အရင် ပို့ကြည့်ပါ။
  Parts: `sudo tail -20` = နောက်ဆုံး ၂၀ ကြောင်း · `/var/log/nginx/access.log` = access log
- `sudo grep " 404 " /var/log/nginx/access.log | tail -10` — 404 ပြန်ခဲ့တဲ့ request နောက်ဆုံး ၁၀ ခု ထုတ်တယ်။ Expected output: 404 ပါတဲ့ ကြောင်းတွေ (မရှိရင် ဘာမှ မထွက်)။ Common failure: quote ထဲက space တွေ အရေးကြီးတယ် — status code ကို သီးသန့် ရှာဖို့။
  Parts: `grep " 404 "` = 404 status ရှာပါ · `| tail -10` = နောက်ဆုံး ၁၀
- `sudo ss -tlnp | grep nginx` — nginx ဘယ် port တွေမှာ နားထောင်နေလဲ ပြတယ်။ Expected output: `0.0.0.0:80` ပါတဲ့ ကြောင်း (master + worker)။ Common failure: ဘာမှ မထွက်ရင် nginx run မနေဘူး — systemctl status စစ်ပါ။
  Parts: `sudo ss -tlnp` = listening port + process · `| grep nginx` = nginx ပဲ စစ်ထုတ်

### Real Life Case

Real life case — site က တချို့ page တွေ ရတယ်၊ တချို့က 404 ပြတယ်။ Access log ကြည့်တော့ 404 ဖြစ်တဲ့ လမ်းကြောင်းတွေမှာ ပုံစံတစ်ခု တွေ့တယ် — /api/ နဲ့ စတာတွေပဲ။ Location block မှာ /api/ အတွက် proxy setting ပျောက်နေတာ။ Log က ပုံစံကို ပြပေးတယ်၊ config က အကြောင်းရင်းကို ပြတယ်။

---

## Lesson 4 — Reverse Proxy: nginx in Front, App Behind

**Reverse proxy** ဆိုတာ nginx က ရှေ့ကနေ request လက်ခံပြီး နောက်ကွယ်က app ဆီ လွှဲပေးတာ၊ app အဖြေကို user ဆီ ပြန်ပေးတယ်။ User က nginx ကိုပဲ မြင်တယ်၊ app ကို တိုက်ရိုက် မမြင်ဘူး။ ကိုယ့် subscription setup ကို စဉ်းစားကြည့် — frontend က ရှေ့မှာ၊ တကယ့် service က နောက်မှာ။ ဒီပုံစံက production web ရဲ့ အခြေခံပဲ။

ဘာကြောင့် ဒီလို လုပ်လဲ — ၁) App ကို 127.0.0.1 မှာပဲ နားထောင်ခိုင်းပြီး အပြင်က တိုက်ရိုက် ဝင်မရအောင် လုံခြုံရေး၊ ၂) HTTPS ကို nginx မှာပဲ ထိန်းပြီး app က ရိုးရိုး HTTP ပဲ ပြောရတယ် (နောက်အပတ်)၊ ၃) Site အများကြီးကို port 80/443 တစ်ခုတည်းကနေ domain အလိုက် ခွဲပို့နိုင်တယ်၊ ၄) App ကျရင် nginx က 502 ပြပြီး log ရေးပေးတယ်။

Config က location block ထဲမှာ `proxy_pass http://127.0.0.1:8000;` တစ်ကြောင်းပဲ အဓိက။ ဒါပေမယ့် header တွေ ထပ်ထည့်ရတယ် — `proxy_set_header Host $host;` (မူရင်း domain ပြောဖို့)၊ `proxy_set_header X-Real-IP $remote_addr;` (user ရဲ့ တကယ့် IP)၊ `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`၊ `proxy_set_header X-Forwarded-Proto $scheme;` (http လား https လား)။ ဒါတွေ မပါရင် app က user IP အဖြစ် 127.0.0.1 ကိုပဲ မြင်နေမယ် — log နဲ့ rate-limit ပျက်မယ်။

**Prerequisite app** — lab မှာ စမ်းဖို့ app အသေးတစ်ခု လိုတယ်။ Python က Ubuntu မှာ ပါပြီးသား ဖြစ်တတ်တယ် — `python3 --version` နဲ့ စစ်ပါ၊ မရှိရင် `sudo apt install python3 -y`။ `python3 -m http.server 8000 --bind 127.0.0.1` က လက်ရှိ folder ကို port 8000 မှာ ပြပေးတဲ့ အသေးစား web server ပဲ — စမ်းဖို့ လုံလောက်တယ်။ ဒါကို background မှာ run ပြီး (Week 5 `&`) nginx ကနေ proxy လုပ်မယ်။

502 ပြဿနာ ရှာနည်း — ၁) App ကိုယ်တိုင် ရလား `curl http://127.0.0.1:8000/` နဲ့ တိုက်ရိုက် စမ်း၊ ၂) မရရင် app ကျတာ (systemctl/log)၊ ၃) ရရင် nginx config/log စစ် (`error.log` မှာ `connect() failed` ကြောင်း ရှာ)။ ဒီခွဲခြားနည်းက exam case ရဲ့ အဖြေပဲ — **proxy ကို အပြစ်မတင်ခင် app ကို တိုက်ရိုက် စမ်း**။

### Key Points

- Reverse proxy = nginx ရှေ့၊ app နောက်
- proxy_pass http://127.0.0.1:8000
- Header လေးခု — Host/X-Real-IP/X-Forwarded-For/X-Forwarded-Proto
- 502 ဆိုရင် app ကို တိုက်ရိုက် အရင် စမ်း
- App က 127.0.0.1 ပဲ၊ အပြင်က nginx ကနေပဲ ဝင်

### Commands Step by Step

```bash
python3 --version
cd /tmp && python3 -m http.server 8000 --bind 127.0.0.1 &
curl -I http://127.0.0.1:8000/
sudo nano /etc/nginx/sites-available/app
sudo ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/app && sudo rm /etc/nginx/sites-enabled/default && sudo nginx -t && sudo systemctl reload nginx
```

- `python3 --version` — Python ရှိလား စစ်တယ်။ Expected output: `Python 3.x.x`။ Common failure: command not found ဆိုရင် `sudo apt install python3 -y` နဲ့ lab မှာ တင်ပါ။
  Parts: `python3 --version` = Python version ပြပါ
- `cd /tmp && python3 -m http.server 8000 --bind 127.0.0.1 &` — အသေးစား app server ကို 127.0.0.1:8000 မှာ background စတယ်။ Expected output: `[1] 12345` လို job ကြောင်း။ Common failure: `Address already in use` ဆိုရင် port 8000 ကို တခြားသူ ကိုင်ထားတာ — `jobs` နဲ့ စစ်ပါ။ SSH ပြတ်ရင် ဒီ app သေမယ် (စမ်းဖို့ပဲ မို့လို့ အဆင်ပြေတယ်)။
  Parts: `cd /tmp` = /tmp ထဲ သွားပါ · `python3 -m http.server 8000` = port 8000 မှာ file ပြပေးတဲ့ server · `--bind 127.0.0.1` = localhost မှာပဲ နားထောင် · `&` = background
- `curl -I http://127.0.0.1:8000/` — App ကို တိုက်ရိုက် စမ်းတယ်။ Expected output: `HTTP/1.0 200 OK` နဲ့ Server: SimpleHTTP header။ Common failure: Connection refused ဆိုရင် app မစနေတာ — အပေါ်က command ပြန်ရိုက်ပါ။
  Parts: `curl -I` = header တောင်းပါ · `http://127.0.0.1:8000/` = app လိပ်စာ
- `sudo nano /etc/nginx/sites-available/app` — App အတွက် site config ဆောက်တယ်။ အထဲမှာ ရေးပါ — server { listen 80; server_name _; location / { proxy_pass http://127.0.0.1:8000; proxy_set_header Host $host; proxy_set_header X-Real-IP $remote_addr; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; proxy_set_header X-Forwarded-Proto $scheme; } }။ Ctrl+O, Enter, Ctrl+X။ Common failure: semicolon (;) မေ့ရင် nginx -t fail ဖြစ်မယ် — error ကြောင်းက စာကြောင်း ပြောပြမယ်။
  Parts: `sudo nano` = admin editor · `/etc/nginx/sites-available/app` = site config file
- `sudo ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/app && sudo rm /etc/nginx/sites-enabled/default && sudo nginx -t && sudo systemctl reload nginx` — Site ကို ဖွင့် (symlink), default ကို ပိတ်, config စစ်, reload လုပ်တယ်။ Expected output: `test is successful`။ ပြီးရင် `curl -I http://127.0.0.1/` က app အဖြေ (SimpleHTTP header) ပြရမယ် — proxy အလုပ်လုပ်တဲ့ သက်သေ။ Common failure: default မပိတ်ရင် ဘယ် site ပြမလဲ ရောထွေးနိုင်တယ်။ ပြန်ထားချင်ရင် default symlink ပြန်ချိတ်ပါ။
  Parts: `ln -s .../app .../app` = site ဖွင့်ပါ · `rm .../default` = default site ပိတ်ပါ · `nginx -t && reload` = စစ်ပြီး reload

### Real Life Case

Real life case — subscription link တွေ အလုပ်မလုပ်ဘူး၊ browser မှာ 502 ပြတယ်။ Frontend (proxy) က အသက်ရှင်တယ်၊ နောက်က subscription service က ကျသွားတာ။ Service ကို တိုက်ရိုက် စမ်းကြည့်တော့ connection refused — service ကို ပြန်စလိုက်တော့ 502 ပျောက်သွားတယ်။ Proxy ပုံစံ နားလည်ရင် ဘယ်အလွှာ ကျလဲ တန်းခွဲခြားနိုင်တယ်။

---

## Lesson 5 — Guided Lab: Build the Proxy, Break the App, See the 502

ဒီ lab က lab server မှာပဲ လုပ်ပါ။ ရည်ရွယ်ချက် — reverse proxy အပြည့်အစုံ ဆောက်ပြီး app ကို တမင် ရပ်ကာ 502 ကို ကိုယ်တိုင် မြင်ပြီး ပြန်ပြင်ဖို့။ Exam case ရဲ့ လက်တွေ့ပဲ။

Lab အဆင့်တွေ — ၁) SSH ဝင်ပြီး hostname စစ်၊ nginx + python3 ရှိတာ သေချာအောင် လုပ်၊ ၂) Module 4 အတိုင်း app (python http.server 8000) စ၊ proxy config ဆောက်၊ enable လုပ်၊ nginx -t + reload၊ ၃) `curl -I http://127.0.0.1/` က 200 ပြတာ စစ် (proxy ကနေတစ်ဆင့် app အဖြေ)၊ ၄) app ကို ရပ် (`jobs` ကြည့်ပြီး `kill %1`)၊ ၅) `curl -I http://127.0.0.1/` ထပ်ရိုက် — **502 Bad Gateway** ပေါ်လာမယ်၊ ၆) error.log မှာ `connect() failed` ကြောင်း ရှာ၊ ၇) app ပြန်စ၊ 200 ပြန်ဖြစ်တာ စစ်။

502 ဖြစ်တဲ့အချိန်မှာ troubleshooting အစဉ်ကို လေ့ကျင့်ပါ — nginx အသက်ရှင်လား (`systemctl is-active nginx`)၊ app တိုက်ရိုက် ရလား (`curl http://127.0.0.1:8000/`)၊ log မှာ ဘာပြောလဲ (`sudo tail /var/log/nginx/error.log`)။ ဒီသုံးချက်က 502 တိုင်းရဲ့ အဖြေပဲ။

ပြီးရင် app ကို service အဖြစ် ပြောင်းတဲ့ အတွေးကို စဉ်းစားပါ — အခု app က background job ပဲ၊ SSH ပြတ်ရင် သေမယ်။ Production မှာဆိုရင် Week 6 လို systemd service ဆောက်ပြီး Restart=on-failure ထည့်ရမယ်။ ဒီအပတ်မှာ အတွေးအဆင့်ပဲ၊ လက်တွေ့က ကိုယ့်အချိန်မှာ စမ်းကြည့်ပါ။

Lab ပြီးရင် ရလဒ်ကို linux-notes repo ထဲ ရေးပြီး commit + push လုပ်ပါ — proxy config အကြောင်းအရာ၊ 200 → 502 → 200 ပြောင်းလဲမှု၊ error.log ကြောင်း၊ ဒီအပတ် cheat-sheet။ Default site ကို ပြန်ထားချင်ရင် symlink ပြန်ချိတ်ပြီး app site link ဖျက်ပါ။

### Key Points

- Lab = proxy ဆောက် → app ရပ် → 502 မြင် → ပြန်ပြင်
- 502 troubleshooting — nginx ရှင်လား၊ app တိုက်ရိုက် ရလား၊ log
- Header က ဘယ်သူ ဖြေလဲ ပြောတယ်
- Production app = systemd service + Restart
- ရလဒ်ကို linux-notes ထဲ commit လုပ်

### Commands Step by Step

```bash
curl -I http://127.0.0.1/
jobs && kill %1
sudo tail -5 /var/log/nginx/error.log
cd /tmp && python3 -m http.server 8000 --bind 127.0.0.1 &
```

- `curl -I http://127.0.0.1/` — Proxy ကနေတစ်ဆင့် app အဖြေ စစ်တယ်။ Expected output: app run နေရင် `200 OK` + SimpleHTTP header၊ app ရပ်ထားရင် `502 Bad Gateway` + Server: nginx header။ Header က ဘယ်သူ ဖြေလဲ ပြောပြတယ်။ Common failure: Connection refused ဆိုရင် nginx ကိုယ်တိုင် ကျနေတာ။
  Parts: `curl -I` = header တောင်းပါ · `http://127.0.0.1/` = nginx လိပ်စာ (port 80)
- `jobs && kill %1` — Background app job ကို ကြည့်ပြီး ရပ်တယ် (502 စမ်းဖို့)။ Expected output: job စာရင်းပြပြီး ရပ်သွားမယ်။ Common failure: job မရှိရင် app က တခြား session မှာ run နေတာ — `pgrep -a http.server` နဲ့ ရှာပြီး PID နဲ့ kill လုပ်ပါ။
  Parts: `jobs` = background job စာရင်း · `kill %1` = job 1 ကို SIGTERM နဲ့ ရပ်
- `sudo tail -5 /var/log/nginx/error.log` — Error log နောက်ဆုံး ၅ ကြောင်း ပြတယ်။ Expected output: `connect() failed (111: Connection refused) while connecting to upstream` ကြောင်း — 502 ရဲ့ အကြောင်းရင်း။ Common failure: ကြောင်း မပေါ်ရင် curl ကို အရင် ပို့ပြီးမှ ကြည့်ပါ။
  Parts: `sudo tail -5` = နောက်ဆုံး ၅ ကြောင်း · `/var/log/nginx/error.log` = error log
- `cd /tmp && python3 -m http.server 8000 --bind 127.0.0.1 &` — App ကို ပြန်စတယ်။ ပြီးရင် `curl -I http://127.0.0.1/` က 200 ပြန်ဖြစ်ရမယ်။ Expected output: job ကြောင်း။ Common failure: port ကိုင်ထားသေးရင် စက္ကန့်အနည်းငယ် စောင့်ပြီး ပြန်စမ်းပါ။
  Parts: `python3 -m http.server 8000` = app ပြန်စ · `--bind 127.0.0.1 &` = localhost + background

### Real Life Case

Real life case — ဒီ lab က production 502 ရဲ့ အတုပဲ။ App ကျတိုင်း user က 502 မြင်တယ်။ Admin က log ဖတ်ပြီး app ကို ပြန်စပေးရင် မိနစ်ပိုင်းအတွင်း ပြန်ကောင်းတယ်။ Restart=on-failure ပါတဲ့ service အဖြစ် app ကို ထားရင် ကိုယ်တိုင် ပြန်တက်လာပြီး user တောင် မသိလိုက်ဘူး။

---

## Terminal Practice

1. Header ပဲ တောင်းပြီး status code ကြည့်တဲ့ command — Expected: `curl -I http://example.com/` (Hint: curl -I)
2. nginx config စစ်တဲ့ command — Expected: `sudo nginx -t` (Hint: nginx -t)
3. Config ပြင်ပြီး user မထိဘဲ အသက်ဝင်စေတဲ့ command — Expected: `sudo systemctl reload nginx` (Hint: reload)
4. ဖွင့်ထားတဲ့ site တွေ ကြည့်တဲ့ command — Expected: `ls -l /etc/nginx/sites-enabled/` (Hint: sites-enabled)
5. Site config ကို ဖွင့်တဲ့ command (symlink) — Expected: `sudo ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/app` (Hint: ln -s)
6. App ကို တိုက်ရိုက် စမ်းတဲ့ command — Expected: `curl -I http://127.0.0.1:8000/` (Hint: app လိပ်စာ တိုက်ရိုက်)
7. nginx error log နောက်ဆုံး ကြောင်းတွေ ပြတဲ့ command — Expected: `sudo tail -5 /var/log/nginx/error.log` (Hint: tail error.log)

## Checklist

- [ ] HTTP request/response flow ရှင်းပြတတ်ပြီ
- [ ] 200/403/404/500/502/503 ကွာခြားချက် သိပြီ
- [ ] nginx server block ရေးတတ်ပြီ
- [ ] sites-available/enabled symlink ပုံစံ နားလည်ပြီ
- [ ] Reverse proxy ဆောက်တတ်ပြီ (header တွေပါ)
- [ ] 502 ကို အစဉ်လိုက် ရှာပြင်တတ်ပြီ
- [ ] Proxy ဆောက်၊ app ရပ်ပြီး 502 စမ်း lab ပြီးပြီ
- [ ] ရလဒ်ကို linux-notes repo ထဲ commit + push လုပ်ပြီးပြီ

---

## Exam Cases

### Case 1

> Case: site ဖွင့်ရင် 502 Bad Gateway ပြတယ်။ ဘာဖြစ်နိုင်လဲ၊ ဘယ်လို စစ်မလဲ။

nginx ရှင်လား၊ app ကို တိုက်ရိုက် curl နဲ့ စမ်းပုံ၊ error.log မှာ connect() failed ရှာပုံ အစဉ်လိုက် စဉ်းစားပါ။

### Case 2

> Case: site config ရေးပြီးပြီ ဒါပေမယ့် default page ပဲ ပေါ်နေတယ်။ ဘာစစ်မလဲ။

sites-enabled symlink ရှိလား၊ server_name ကိုက်လား၊ nginx -t + reload လုပ်ပြီးလား စဉ်းစားပါ။

### Case 3

> Case: site က 403 Forbidden ပြနေတယ်။ ဘာဖြစ်နိုင်လဲ။

File permission (644) နဲ့ folder permission၊ www-data user က ဖတ်လို့ရလား၊ error.log ကြောင်း စဉ်းစားပါ။

---

## Cheat Sheet

```bash
curl -I http://example.com/   # header + status code
curl -v http://127.0.0.1/   # request/response အသေးစိတ်
sudo nginx -t   # config စစ်
sudo systemctl reload nginx   # config ပြန်ဖတ် (user မထိ)
ls -l /etc/nginx/sites-enabled/   # ဖွင့်ထားတဲ့ site တွေ
sudo ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/app   # site ဖွင့်
sudo tail -f /var/log/nginx/access.log   # access log live
sudo tail -5 /var/log/nginx/error.log   # error နောက်ဆုံး ၅ ကြောင်း
proxy_pass http://127.0.0.1:8000;   # app ဆီ လွှဲပါ (config ကြောင်း)
proxy_set_header X-Real-IP $remote_addr;   # user IP လွှဲပါ (config ကြောင်း)
curl -I http://127.0.0.1:8000/   # app တိုက်ရိုက် စမ်း
sudo ss -tlnp | grep nginx   # nginx port တွေ
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Networking Internals — Bytes, Latency and Failure](#/deep/networking-internals)** — Network ဆိုတာ byte တွေ အချိန်နဲ့ ပြိုင်ရွေ့နေတာပါ — latency ကို ဂဏန်းနဲ့ တွက်တတ်ရင် 'နှေးတယ်' ဆိုတာ ခံစားချက်မဟုတ်တော့ဘဲ တိုင်းတာလို့ရတဲ့ budget ဖြစ်သွားတယ်။
- **[Software Design — Coupling, Layers and Quality](#/deep/software-design)** — Advanced ဆိုတာ framework အသစ်မဟုတ်ဘူး — coupling နည်းအောင်၊ cohesion မြင့်အောင် design လုပ်နိုင်တာပါ။ ဒီအပတ် ဆောက်တာတွေကို အဲဒီမျက်လုံးနဲ့ ပြန်ကြည့်ပါ။
