# Week 17 Notes — Load Balancing Basics
19–25 Apr 2027 · Load Balancing & HA

## Goal
Traffic ကို server အများကြီးဆီ ခွဲပို့ပြီး တစ်လုံးကျလည်း ဆက် run တတ်အောင် သင်မယ်။ အပတ်ကုန်ရင် — ✅ L4/L7 ခွဲတတ်၊ ✅ LB config ရေးတတ်၊ ✅ health check ရှင်းပြတတ်။

> ⚠️ Safety rule — **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ Backend port တွေကို public မဖွင့်ရ — LB ကနေပဲ ဝင်ပါ။

---

## Lesson 1 — Why Load Balancing: L4 vs L7

### Theory: The Problem
Server တစ်လုံးတည်းက user များလာရင် မနိုင်တော့ဘူး၊ ပြီးတော့ အဲဒီတစ်လုံး ကျသွားရင် service တစ်ခုလုံး ကျတယ် (**single point of failure**)။ **Load balancer (LB)** က user request တွေကို server အများကြီး (**backend** တွေ) ဆီ ခွဲပို့ပေးတဲ့ အရှေ့က တံခါးစောင့်ပဲ။

အကျိုး နှစ်ခု —
1. **Scale** — server ထပ်ထည့်ရင် ပိုများတဲ့ traffic ခံနိုင်တယ်။
2. **High availability (HA)** — တစ်လုံး ကျလည်း ကျန်တဲ့ဟာတွေက ဆက် run တယ်။

### Theory: L4 vs L7
| | L4 (transport) | L7 (application) |
|---|---|---|
| ဘာကြည့်လဲ | Port/IP အဆင့်ပဲ | HTTP path/header/cookie |
| ဥပမာ ဆုံးဖြတ်ချက် | TCP connection ကို ခွဲပို့ | `/api` ကို app server၊ `/images` ကို static server |
| အားသာချက် | မြန်တယ်၊ protocol မရွေး (TCP/UDP) | ပိုဉာဏ်ကောင်း၊ TLS termination ရတယ် |
| သင့်တော်တာ | VPN၊ database လို TCP traffic | Website/API traffic |

VPN အတွက်ဆိုရင် — user တွေကို server အများကြီးဆီ ခွဲတာက L4 အယူအဆနဲ့ ဆက်စပ်တယ် (DNS နဲ့ ခွဲတာ အပါအဝင်)။

### Theory: Stateless Apps
LB နောက်က app server တွေက တစ်ခုနဲ့တစ်ခု အစားထိုးလို့ရရမယ်။ User session ကို server တစ်လုံးရဲ့ memory ထဲမှာပဲ သိမ်းထားရင် နောက် request က တခြား server ဆီ ရောက်တဲ့အခါ session ပျောက်သွားမယ်။ ဖြေရှင်းနည်း — session ကို database/Redis လို မျှသုံးတဲ့နေရာမှာ သိမ်း၊ ဒါမှမဟုတ် cookie ထဲ ထည့်။ **LB တင်တာက server ထပ်ထည့်ရုံ မဟုတ်ဘူး — app ကိုလည်း stateless ဖြစ်အောင် စဉ်းစားရတယ်။**

### Theory: The Load Balancer Itself
Backend တွေ အများကြီး ရှိပေမယ့် LB တစ်လုံးတည်း ကျသွားရင် အကုန် ကျတယ် — LB ကိုယ်တိုင်က SPOF ဖြစ်နိုင်တယ်။ Production မှာ LB နှစ်လုံး ထားပြီး တစ်ခုကျရင် နောက်တစ်ခု လွှဲယူတဲ့ ပုံစံ (active-passive) သုံးတယ်၊ ဒါမှမဟုတ် cloud provider ရဲ့ managed LB သုံးတယ် (ထိန်းစရာ မလိုဘူး၊ ဒါပေမယ့် ပိုက်ဆံ ကုန်တယ်)။ Lab မှာတော့ LB တစ်လုံးနဲ့ပဲ အယူအဆကို လေ့ကျင့်မယ် — ကန့်သတ်ချက်ကို သိထားပါ။

```bash
curl -s http://localhost:8080
for i in 1 2 3 4 5; do curl -s http://localhost:8080; echo; done
```
Request အများကြီး ပို့ပြီး ဘယ် backend က တုံ့ပြန်လဲ ကြည့်တာ — ဒီအပတ်တစ်လျှောက် သုံးမယ့် စမ်းသပ်နည်း။ အတူတူပဲ ထွက်နေရင် backend တစ်ခုတည်းပဲ run နေတာ ဒါမှမဟုတ် sticky session ဖြစ်နေတာ။

Real life case — sale day မှာ traffic က ပုံမှန်ထက် ၁၀ ဆ တက်လာတယ်။ Server တစ်လုံးတည်းနဲ့ run နေတဲ့ site က ကျသွားတယ်။ LB နောက်မှာ backend ၄ လုံး ထားပြီး sale မတိုင်ခင် ထပ်တိုးထားတဲ့ site က ဆက် run နေတယ်။ ကွာခြားချက်က server အရွယ်အစား မဟုတ်ဘူး — ခွဲပို့တဲ့ ဖွဲ့စည်းပုံ ရှိမရှိပဲ။

---

## Lesson 2 — nginx as a Load Balancer: Upstream and proxy_pass

### Theory: Upstream — The Backend List
Week 7 nginx reverse proxy ကိုပဲ တိုးချဲ့တာ။ **Upstream** ဆိုတာ backend server စာရင်းကို နာမည်ပေးထားတဲ့ အစု —
```nginx
upstream app_servers {
    server 127.0.0.1:8081;
    server 127.0.0.1:8082;
}

server {
    listen 8080;
    location / {
        proxy_pass http://app_servers;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```
`proxy_pass` က upstream နာမည်ကို ညွှန်းလိုက်ရင် nginx က request တွေကို အလှည့်ကျ ခွဲပို့တယ်။ Reverse proxy တစ်ခုတည်းကနေ LB ဖြစ်သွားတာ ဒါပဲ။

### Theory: Where Backends Live
Lab မှာ backend နှစ်ခုကို Docker container အဖြစ် run မယ် (Week 15 compose)။ Production မှာတော့ backend တွေက သီးသန့် server တွေ ဖြစ်ပြီး private network နဲ့ ချိတ်ထားတယ် — **backend port တွေကို public မဖွင့်ရ**၊ LB ကနေပဲ ဝင်ရမယ်။

### Theory: Headers and TLS Termination
- `proxy_set_header X-Real-IP $remote_addr;` — backend က user ရဲ့ တကယ့် IP သိဖို့။ မထည့်ရင် backend log ထဲမှာ IP အကုန်လုံးက LB ရဲ့ IP ပဲ ဖြစ်နေမယ်။
- **TLS termination** — HTTPS ကို LB မှာပဲ ဖြတ်ပြီး backend တွေဆီ HTTP နဲ့ ပို့တာ။ Certificate ကို တစ်နေရာတည်းမှာ စီမံရလို့ လွယ်တယ်။ Backend တွေက private network ထဲမှာ ရှိရမယ် (HTTP က encrypt မလုပ်ထားလို့)။ Lab မှာတော့ HTTP ပဲ သုံးမယ်။

### Commands: Check, Reload, Test Backends First
```bash
docker compose ps                  # lb/app1/app2 running ဖြစ်ရမယ်
docker exec lb nginx -t            # config syntax စစ်
docker exec lb nginx -s reload     # connection မပြတ်ဘဲ config အသစ် သွင်း
cat ~/lb-lab/nginx.conf            # config ပြန်ကြည့်
curl -s http://localhost:8081      # backend 1 တိုက်ရိုက် စမ်း
curl -s http://localhost:8082      # backend 2 တိုက်ရိုက် စမ်း
```
- Config ပြင်ပြီးတိုင်း `nginx -t` အရင်၊ ပြီးမှ reload — Week 7/12 စည်းကမ်းနဲ့ အတူတူပဲ။
- LB မစမ်းခင် backend တွေ ကောင်းတာ အရင် အတည်ပြုပါ။

Real life case — app server တစ်လုံးတည်း မနိုင်တော့လို့ နောက်တစ်လုံး ထပ်ထည့်တယ်၊ ဒါပေမယ့် user တွေက ပထမတစ်လုံးဆီပဲ ဆက်သွားနေတယ် (DNS က တစ်လုံးတည်းကို ညွှန်းထားလို့)။ LB ကို အရှေ့မှာ ထားမှ request တွေက နှစ်လုံးလုံးဆီ ခွဲရောက်တယ်။ **Server ထပ်ထည့်ရုံနဲ့ မရဘူး — ခွဲပို့တဲ့သူ လိုတယ်။**

---

## Lesson 3 — Balancing Algorithms: Round-Robin, Least-Connections, Sticky

### Theory: The Algorithms
| Algorithm | ဘယ်လို ခွဲလဲ | ဘယ်အခါ ကောင်း |
|---|---|---|
| **Round-robin** (default) | အလှည့်ကျ တစ်ခုချင်း (1,2,1,2) | Backend တူ၊ request အလေးချိန် တူ |
| **Least-connections** (`least_conn;`) | လက်ရှိ connection အနည်းဆုံး server ဆီ | Request ကြာချိန် ကွာ၊ connection ကြာကြာ ထိန်း (VPN) |
| **Weight** (`weight=3`) | အလေးချိန်အလိုက် အချိုးကျ | Server အရွယ်အစား မတူ |
| **ip_hash** (sticky) | User IP အလိုက် server တစ်လုံးတည်းဆီ အမြဲ | Session ကို server memory ထဲ သိမ်းတဲ့ app အဟောင်း |

```nginx
upstream app_servers {
    least_conn;
    server 127.0.0.1:8081 weight=3;
    server 127.0.0.1:8082;
}
```

### Theory: Sticky Sessions Are a Workaround
`ip_hash` ရဲ့ အားနည်းချက် — ခွဲဝေမှု မညီညာနိုင်ဘူး (IP တစ်ခုတည်းနောက်မှာ user အများကြီး ရှိနေရင် server တစ်လုံးတည်း လေးသွားမယ်)၊ backend ကျရင် session ပျောက်တယ်။ ရေရှည်မှာ **stateless app** က ပိုကောင်းတယ် (Lesson 1) — sticky က ယာယီ ဖြေရှင်းချက်ပဲ။

> Algorithm ထက် အရေးကြီးတာက **health check** (Lesson 4) နဲ့ **monitoring** (Week 13) ပဲ — ခွဲပို့နည်း မှန်ပေမယ့် ကျတဲ့ server ဆီ ပို့နေရင် အသုံးမဝင်ဘူး။

```bash
grep -A3 upstream ~/lb-lab/nginx.conf
for i in $(seq 1 10); do curl -s http://localhost:8080; echo; done | sort | uniq -c
docker stats
```
Request ၁၀ ခါ ပို့ပြီး backend တစ်ခုချင်း ဘယ်နှစ်ခါ တုံ့ပြန်လဲ ရေတွက်တာ — ခွဲဝေမှု ညီလား စစ်တာ (5 နဲ့ 5 လောက် ဖြစ်ရမယ်)။ Backend စာမျက်နှာမှာ နာမည် ပါမှ ခွဲရမယ်။

Real life case — VPN server နှစ်လုံးကို round-robin နဲ့ ခွဲထားတယ်၊ ဒါပေမယ့် တစ်လုံးမှာ user တွေ ကြာကြာ ချိတ်ထားပြီး နောက်တစ်လုံးမှာ ခဏပဲ ချိတ်ကြတယ်။ Connection မညီဘဲ တစ်လုံးက လေးနေတယ်။ Least-connections ပြောင်းလိုက်တော့ ခွဲဝေမှု ညီသွားတယ်။ **Algorithm က traffic ပုံစံနဲ့ ကိုက်ရမယ်။**

---

## Lesson 4 — Health Checks: Stop Sending Traffic to Dead Servers

### Theory: Why Health Checks Matter
**Health check** က backend ကောင်းသေးလား စစ်ပြီး မကောင်းရင် traffic မပို့တော့တဲ့ စနစ်။ ဒါမရှိရင် ကျသွားတဲ့ backend ဆီ request တွေ ဆက်ရောက်ပြီး user တစ်ဝက်လောက် error မြင်နေရမယ်။

> "တစ်ခါတလေ ရတယ်၊ တစ်ခါတလေ မရဘူး" ဆိုတဲ့ report က LB နောက်က backend တစ်လုံး ကျပြီး health check မရှိတဲ့ လက္ခဏာ အတိအကျပဲ။

### Theory: Passive vs Active
- **Passive** — တကယ့် user request တွေ ပျက်တာကို ကြည့်ပြီး ဆုံးဖြတ်တာ။ nginx open-source က ဒီနည်းပဲ —
  ```nginx
  upstream app_servers {
      server 127.0.0.1:8081 max_fails=3 fail_timeout=30s;
      server 127.0.0.1:8082 max_fails=3 fail_timeout=30s;
  }
  ```
  ၃၀ စက္ကန့်အတွင်း ၃ ခါ ပျက်ရင် အဲဒီ backend ကို ၃၀ စက္ကန့် ရှောင်ထားတယ်။
- **Active** — LB ကိုယ်တိုင် ပုံမှန် စစ်ဆေးတဲ့ request ပို့နေတာ။ **HAProxy** က ဒါကို ကောင်းကောင်း လုပ်တယ် (`option httpchk` + `check`)။ ပိုမြန်မြန် သိတယ်။

### Theory: HAProxy and the /health Endpoint
HAProxy က LB အတွက် သီးသန့် ဆောက်ထားတဲ့ tool၊ active health check က သူ့အားသာချက် —
```
backend app_servers
    option httpchk GET /health
    server app1 127.0.0.1:8081 check
    server app2 127.0.0.1:8082 check
```
App မှာ `/health` endpoint ထားတာ အလေ့အကျင့်ကောင်း — database ချိတ်မိလား အပါအဝင် စစ်ပြီး ကောင်းမှ 200 ပြန်ပေးတာ။ ဒီအပတ်မှာ config ကို ဖတ်နားလည်ရုံပဲ — lab က nginx နဲ့ လုပ်မယ်။

### Theory: Failover and Headroom
Backend တစ်လုံး ကျသွားရင် ကျန်တဲ့ဟာတွေက traffic အကုန် ယူရတယ်။ Backend ၂ လုံးမှာ တစ်လုံး ကျရင် ကျန်တစ်ခုက **၂ ဆ ခံနိုင်ရမယ်** — မခံနိုင်ရင် နှစ်လုံးလုံး ကျသွားမယ် (**cascade failure**)။ HA ဆိုတာ server အပို ထားတာတင် မဟုတ်ဘူး — **အပိုစွမ်းအား (headroom)** ပါ ထားရတာ။

ပြန်ကောင်းလာတဲ့ backend ကို LB က အလိုအလျောက် ပြန်ပို့ပေးတယ် (fail_timeout ကုန်ရင် ဒါမှမဟုတ် health check အောင်မြင်ရင်)။ Production LB တွေမှာ ဖြည်းဖြည်းချင်း ပြန်ထည့်တဲ့ (slow start) option ရှိတယ် — cache မရှိသေးတဲ့ server ကို traffic အကုန် ချက်ချင်း ပို့ရင် လေးသွားနိုင်လို့။

### Commands: Break It and Watch
```bash
docker compose stop app1                          # backend 1 ပိတ်ပြီး failover စမ်း
for i in $(seq 1 10); do curl -s http://localhost:8080; echo; done
docker compose logs lb --tail 20                  # upstream error တွေ ကြည့်
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080   # 200=ကောင်း 502=backend မရောက်
docker compose start app1                         # ပြန်စ — fail_timeout ကုန်အောင် စောင့်ရနိုင်
```
ပထမ request တချို့ ပျက်နိုင်တယ် — passive check က သတိထားမိဖို့ အချိန်လိုတယ်။ ပြီးရင် app2 ကပဲ တုံ့ပြန်နေရမယ်။

Real life case — backend တစ်လုံး ကျသွားတယ်၊ health check မရှိလို့ user တစ်ဝက်က error မြင်နေရတယ် (တစ်ခါခြား တစ်ခါ ပျက်နေတာ)။ Health check ရှိခဲ့ရင် user တွေ သတိတောင် မထားမိမှာ။

---

## Lesson 5 — Guided Lab: Two Backends Behind One Load Balancer
**Lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ။** Service သုံးခု — `app1`/`app2` (nginx:alpine, နာမည်ပါ စာမျက်နှာ) နဲ့ `lb` (nginx LB, host port 8080)။ RAM သက်သာအောင် alpine ပဲ သုံးမယ်။

### Step 1 — Backend Pages
```bash
ssh root@203.0.113.10   # ဥပမာ IP
hostname                # lab ဟုတ်လား အတည်ပြု
mkdir -p ~/lb-lab/app1 ~/lb-lab/app2
echo "Hello from app1" > ~/lb-lab/app1/index.html
echo "Hello from app2" > ~/lb-lab/app2/index.html
```
နာမည် မတူတာ သတိထားပါ — ဘယ် backend တုံ့ပြန်လဲ ခွဲရဖို့။

### Step 2 — LB Config (nginx.conf)
```bash
nano ~/lb-lab/nginx.conf
```
```nginx
upstream app_servers {
    server app1:80 max_fails=3 fail_timeout=30s;
    server app2:80 max_fails=3 fail_timeout=30s;
}

server {
    listen 80;
    location / {
        proxy_pass http://app_servers;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```
Compose network ထဲမှာ backend တွေကို service နာမည်နဲ့ ညွှန်းလို့ရတယ် (`app1:80`)။ Semicolon မေ့တာ အဖြစ်များတယ်။

### Step 3 — Compose File
```bash
nano ~/lb-lab/compose.yaml
```
```yaml
services:
  app1:
    image: nginx:alpine
    volumes:
      - ./app1:/usr/share/nginx/html:ro
    restart: unless-stopped
  app2:
    image: nginx:alpine
    volumes:
      - ./app2:/usr/share/nginx/html:ro
    restart: unless-stopped
  lb:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8080:80"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      - app1
      - app2
    restart: unless-stopped
```
Backend တွေရဲ့ port ကို host ဘက် **မဖွင့်ထားတာ** သတိထားပါ — LB ကနေပဲ ဝင်ရမယ် (production စည်းကမ်း)။ Indent က space ၂ ခုစီ။

### Step 4 — Start and Verify Balancing
```bash
cd ~/lb-lab && docker compose up -d
docker compose ps
docker exec lb nginx -t
for i in $(seq 1 10); do curl -s http://localhost:8080; done | sort | uniq -c
```
app1 နဲ့ app2 တစ်ခုချင်း ၅ ခါစီလောက် ဖြစ်ရမယ်။ Port 8080 ထပ်နေရင် Week 15 lab ကို အရင် `docker compose down` လုပ်ပါ။

### Step 5 — Kill a Backend and Watch Failover
```bash
docker compose stop app1
for i in $(seq 1 10); do curl -s http://localhost:8080; echo; done
docker compose logs lb --tail 20
docker compose start app1
# fail_timeout (30s) ကုန်အောင် စောင့်ပြီး curl ပြန်စမ်း — app1 ပြန်ပါလာရမယ်
```
ပထမ request တချို့ ပျက်နိုင်တယ် (passive check)၊ ပြီးရင် app2 ကပဲ တုံ့ပြန်နေရမယ်။ ဒီအပြုအမူကို ကိုယ်တိုင် မြင်ဖူးမှ production မှာ "တစ်ခါတလေ ပျက်တယ်" report ကို နားလည်မယ်။

### Step 6 — Commit and Clean Up
compose.yaml + nginx.conf ကို (secret မပါ) linux-notes repo ထဲ ထည့်ပြီး မှတ်တမ်းနဲ့အတူ commit + push လုပ်ပါ။ RAM ပြန်လွတ်ချင်ရင် `docker compose down` လုပ်ထားပါ။
```bash
git add .
git commit -m "week 17 load balancer lab"
git push
```

---

## Exam Cases
> Case 1: sale day traffic ၁၀ ဆ တက်လာတယ်။ ဘာတွေ အရင်ကျမလဲ၊ ဘယ်လို ပြင်ဆင်မလဲ။

Server တစ်လုံးတည်းရဲ့ bottleneck (CPU/RAM/network/database) တွေကို စဉ်းစားပါ။ LB + backend ထပ်ထည့်တာ၊ stateless ဖြစ်ဖို့၊ headroom ထားတာ၊ monitoring နဲ့ ကြိုစမ်းတာ (load test) တို့ကို စဉ်းစားပါ။

> Case 2: user တွေက တစ်ခါတလေ error မြင်ရတယ်၊ တစ်ခါတလေ ကောင်းတယ်။ LB နောက်မှာ backend နှစ်လုံး ရှိတယ်။ ဘာဖြစ်နေနိုင်လဲ၊ ဘယ်လို စစ်မလဲ။

Backend တစ်လုံး ကျပြီး health check မရှိတဲ့ ပုံစံကို စဉ်းစားပါ။ LB log၊ backend တစ်ခုချင်း တိုက်ရိုက် စမ်းတာ၊ max_fails/fail_timeout ထည့်တာတို့ကို စဉ်းစားပါ။

> Case 3: backend တွေ ၄ လုံး ရှိပေမယ့် LB က တစ်လုံးတည်းပဲ။ ဒီဖွဲ့စည်းပုံရဲ့ အားနည်းချက်က ဘာလဲ၊ ဘယ်လို ပြင်မလဲ။

LB ကိုယ်တိုင် SPOF ဖြစ်နေတာ စဉ်းစားပါ။ Active-passive LB နှစ်လုံး၊ managed cloud LB ရဲ့ ကုန်ကျစရိတ်နဲ့ အကျိုး၊ DNS failover တို့ကို နှိုင်းယှဉ် စဉ်းစားပါ။

---

## Cheat Sheet
```bash
curl -s http://localhost:8080            # LB တုံ့ပြန်လား စစ်
for i in $(seq 1 10); do curl -s http://localhost:8080; done | sort | uniq -c   # ခွဲဝေမှု ရေတွက်
docker compose ps                        # lb/app1/app2 အခြေအနေ
docker exec lb nginx -t                  # LB config syntax စစ်
docker exec lb nginx -s reload           # config reload (connection မပြတ်)
docker compose stop app1                 # backend ပိတ်ပြီး failover စမ်း
docker compose start app1                # backend ပြန်စ
docker compose logs lb --tail 20         # LB log / upstream error ကြည့်
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080   # status code ပဲ
docker stats                             # backend resource live
```
```nginx
upstream app_servers {
    least_conn;                          # ဒါမှမဟုတ် round-robin (default)
    server app1:80 max_fails=3 fail_timeout=30s;
    server app2:80 max_fails=3 fail_timeout=30s;
}
# location / { proxy_pass http://app_servers; }
```
- L4 = port/IP အဆင့် (VPN/TCP)၊ L7 = HTTP အဆင့် (website/API)
- Backend ကို public မဖွင့်ရ — LB ကနေပဲ ဝင်၊ X-Real-IP header ဖြည့်ပို့
- Algorithm က traffic ပုံစံနဲ့ ကိုက်ရမယ် — connection ကြာရင် least-connections
- Health check မရှိရင် ကျတဲ့ backend ဆီ request ဆက်ရောက်နေမယ်
- HA = server အပို + **headroom** — တစ်လုံးကျရင် ကျန်တာက ခံနိုင်ရမယ်

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Networking Internals — Bytes, Latency and Failure](#/deep/networking-internals)** — Network ဆိုတာ byte တွေ အချိန်နဲ့ ပြိုင်ရွေ့နေတာပါ — latency ကို ဂဏန်းနဲ့ တွက်တတ်ရင် 'နှေးတယ်' ဆိုတာ ခံစားချက်မဟုတ်တော့ဘဲ တိုင်းတာလို့ရတဲ့ budget ဖြစ်သွားတယ်။
