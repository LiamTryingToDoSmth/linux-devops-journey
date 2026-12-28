# Week 49 Notes — Message Queues + Async Systems
29 Nov–5 Dec 2027 · Big Production

## Goal
Async ရှင်းပြတတ်၊ worker ဆောက်တတ်၊ queue ရွေးတတ်ရမယ်။ ✅ Async ရှင်းပြတတ် ✅ Worker ဆောက်တတ် ✅ Queue ရွေးတတ်။ Lab: queue + worker အသေး တစ်ခု ဆောက်။

> ⚠️ Safety rule — Lab ကို lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ။ Redis container ကို lab မှာတောင် password မပါဘဲ internet ဘက် port မဖွင့်ရ — ဒီ lab မှာ port ကို localhost (127.0.0.1) မှာပဲ ချိတ်ထားတယ်၊ အဲဒီအတိုင်း ထားပါ။ Production queue ကို မထိရ။

---

## Lesson 1 — Why Async: Synchronous vs Asynchronous Work

**Synchronous (sync) ဆိုတာ စောင့်နေရတာ။** User က order တင်တယ် → server က database ထဲ သိမ်းတယ် → email ပို့တယ် (၃ စက္ကန့် ကြာတယ်) → ပြီးမှ "order ရပြီ" လို့ ပြန်ဖြေတယ်။ User က ၃ စက္ကန့် စောင့်ရတယ်။ Email server နှေးနေရင် site တစ်ခုလုံး နှေးသွားတယ်။ Email ပို့တာ fail ရင် order ပါ fail သလို ဖြစ်သွားတတ်တယ် — တကယ်က order က အောင်မြင်ပြီးသား။

**Asynchronous (async) ဆိုတာ တန်းစီထားပြီး နောက်မှ လုပ်တာ။** User က order တင်တယ် → server က database ထဲ သိမ်းတယ် → "email ပို့ရန်" ဆိုတဲ့ message ကို queue ထဲ ထည့်တယ် → ချက်ချင်း "order ရပြီ" လို့ ပြန်ဖြေတယ်။ နောက်ကွယ်က worker က queue က message ကို ယူပြီး email ပို့တယ်။ User က မစောင့်ရဘူး၊ email နှေးလည်း site မနှေးဘူး။ **Queue ဆိုတာ အလုပ်စာရင်း တန်းစီထားတဲ့ နေရာ** — စားသောက်ဆိုင်က order ticket တွေ ချိတ်ထားတဲ့ တန်းလိုပဲ၊ စားဖိုမှူးက တစ်ခု�ျင်း ယူချက်တယ်။

**ဘယ်အလုပ်တွေကို queue ထဲ ထည့်သင့်လဲ** — နှေးတဲ့အလုပ် (email/SMS ပို့၊ image resize၊ PDF/report ထုတ်၊ video process)၊ fail ရင် ပြန်စမ်းလို့ရတဲ့အလုပ်၊ user က ချက်ချင်း အဖြေ မလိုတဲ့အလုပ်။ **မထည့်သင့်တာ** — user က ချက်ချင်း သိရမယ့်အရာ (login မှန်လား၊ payment အောင်မြင်လား၊ stock ရှိသေးလား)။ ဒါတွေကို queue ထဲ ထည့်ရင် user က အဖြေ မရဘဲ ဖြစ်နေမယ်။ စည်းကမ်း — **user စောင့်စရာ မလိုရင် queue၊ ချက်ချင်း အဖြေလိုရင် sync**။

**Queue ရဲ့ အကျိုးကျေးဇူး သုံးခု** — (၁) **Speed**: user က မြန်မြန် အဖြေရတယ်။ (၂) **Spike ခံနိုင်မှု**: sale day မှာ order ၁၀ ဆ တက်လာရင် queue က တန်းရှည်သွားရုံပဲ၊ server မကျဘူး — worker တွေက ဖြည်းဖြည်း လိုက်လုပ်တယ်။ ဒါကို **buffering / load leveling** လို့ ခေါ်တယ်။ (၃) **Failure ခွဲခြားမှု**: email service ကျသွားရင် message တွေက queue ထဲမှာ စောင့်နေတယ်၊ service ပြန်တက်ရင် ဆက်ပို့တယ် — data မပျောက်ဘူး။

**တန်ဖိုးလည်း ရှိတယ် — complexity။** Queue ထည့်ရင် စနစ်အသစ် တစ်ခု ထိန်းရမယ် (broker), worker တွေ run ထားရမယ်, message ပျောက်တာ/ထပ်တာ ကိုင်တွယ်ရမယ်, "email ရောက်ပြီလား" ဆိုတာ ချက်ချင်း မသိရတော့ဘူး (eventual consistency)။ ဒါကြောင့် **မလိုအပ်ဘဲ queue မသုံးရ** — တစ်နေ့ကို email ၁၀ စောင်ပဲ ပို့တဲ့ site က sync နဲ့ လုံလောက်တယ်။ ပြဿနာ တကယ်ရှိမှ (နှေးတယ်၊ spike မှာ ကျတယ်) queue ထည့်ပါ။

| Work | Sync or Queue? | Why |
|---|---|---|
| Login check | Sync | User က ချက်ချင်း အဖြေလိုတယ် |
| Send order email | Queue | နှေးတယ်၊ နောက်ကျလို့ ရတယ် |
| Resize uploaded image | Queue | CPU စားတယ်၊ user စောင့်စရာ မလို |
| Payment result | Sync | အောင်မြင်/မအောင်မြင် ချက်ချင်း သိရမယ် |

### Commands and Task Cards
```bash
docker --version
docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7-alpine
docker ps
docker exec lab-redis redis-cli PING
```
- `docker --version` — Lab server မှာ Docker ရှိလား အရင် စစ်ပါ (SSH ဝင်ပြီးမှ run ပါ — `ssh root@203.0.113.10` ဥပမာ IP၊ ကိုယ့် lab IP နဲ့ အစားထိုး)။ Expected output: `Docker version 24.x.x, build ...` လိုမျိုး။ Common failure: `command not found` ဆိုရင် Docker မတင်ရသေးဘူး — Week 15 နည်းအတိုင်း တင်ပါ၊ ဒါမှမဟုတ် `apt update && apt install docker.io -y` နဲ့ တင်ပြီး `systemctl enable --now docker` run ပါ။
- `docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7-alpine` — Redis container ကို queue broker အဖြစ် စတယ် (lab server မှာ)။ Expected output: container ID ရှည်ရှည် တစ်ကြောင်း။ ပထမဆုံးအကြိမ်မှာ image ကို download လုပ်လို့ ကြာနိုင်တယ်။ Common failure: `port is already allocated` ဆိုရင် 6379 ကို တခြားဟာ သုံးနေတယ် — `docker ps` နဲ့ စစ်ပါ။ သတိ — `127.0.0.1:` ကို မဖြုတ်ရ၊ ဖြုတ်ရင် Redis က internet ကနေ ဝင်လို့ရသွားမယ် (password မရှိလို့ အန္တရာယ်ကြီးတယ်)။
- `docker ps` — Run နေတဲ့ container စာရင်း ပြတယ်။ Expected output: lab-redis ကြောင်း၊ STATUS က `Up ...`၊ PORTS မှာ `127.0.0.1:6379->6379/tcp`။ Common failure: lab-redis မပါရင် container ကျသွားတာ — `docker logs lab-redis` နဲ့ အကြောင်း ကြည့်ပါ။
- `docker exec lab-redis redis-cli PING` — Redis အသက်ရှင်လား စစ်တယ်။ Expected output: `PONG`။ Common failure: `Connection refused` ဆိုရင် container မတက်သေးတာ ဒါမှမဟုတ် ကျသွားတာ — `docker ps` နဲ့ `docker logs lab-redis` စစ်ပါ။

Real life case — E-commerce site တစ်ခုမှာ order တင်တိုင်း email ပို့တာ ၃ စက္ကန့် ကြာလို့ user တွေ စိတ်ဆိုးနေတယ်။ Email ပို့တာကို queue ထဲ ရွှေ့လိုက်တော့ order page က ချက်ချင်း ပြန်ဖြေတယ်၊ email က စက္ကန့်အနည်းငယ် နောက်ကျပြီး ရောက်တယ် — user က သတိတောင် မထားမိဘူး။ Exam case 1 က ဒါပဲ။

---

## Lesson 2 — Queue Concepts: Producer, Broker, Consumer, Ack

**အခေါ်အဝေါ် လေးခု** — **Producer** = message ကို queue ထဲ ထည့်တဲ့သူ (web server)။ **Broker** = queue ကို သိမ်းထားတဲ့ စနစ် (Redis, RabbitMQ, Kafka)။ **Consumer / Worker** = queue က message ယူပြီး အလုပ်လုပ်တဲ့သူ။ **Message** = အလုပ်အကြောင်း အချက်အလက် (ဥပမာ `{"type":"send_email","to":"user@example.com","order":123}`)။ Message ထဲမှာ အလုပ်လုပ်ဖို့ လိုတဲ့ အချက်အလက်ပဲ ထည့်ပါ — password/secret လုံးဝ မထည့်ရ (queue ထဲမှာ ကြာကြာ ရှိနေတတ်လို့)။

**Ack (acknowledgement) က အရေးအကြီးဆုံး concept ပဲ။** Worker က message ယူတယ် → အလုပ်လုပ်တယ် → ပြီးမှ broker ကို "ပြီးပြီ" (ack) လို့ ပြောတယ် → broker က message ကို ဖျက်တယ်။ Worker က အလုပ်လုပ်နေတုန်း ကျသွားရင် ack မရလို့ broker က message ကို နောက် worker ကို ပြန်ပေးတယ် — အလုပ် မပျောက်ဘူး။ ဒါကို **at-least-once delivery** လို့ ခေါ်တယ် — message က အနည်းဆုံး တစ်ခါ ရောက်မယ်၊ ဒါပေမယ့် **နှစ်ခါ ရောက်နိုင်တယ်** (worker က email ပို့ပြီးမှ ack မပို့ခင် ကျသွားရင် နောက် worker က email ထပ်ပို့မယ်)။

**Idempotency — နှစ်ခါ လုပ်လည်း ရလဒ် အတူတူ ဖြစ်အောင် လုပ်တာ။** At-least-once ကြောင့် worker က message တစ်ခုတည်းကို နှစ်ခါ ရနိုင်တယ်။ ဒါကြောင့် အလုပ်ကို ထပ်လုပ်လည်း အန္တရာယ် မရှိအောင် design လုပ်ရတယ် — ဥပမာ email ပို့ပြီးရင် database မှာ `email_sent=true` မှတ်ထားပြီး worker က အရင် စစ်တယ်၊ ပို့ပြီးသားဆိုရင် ကျော်သွားတယ်။ Payment လို အလုပ်မှာ idempotency key သုံးတယ်။ **Queue သုံးရင် idempotent worker ရေးရမယ် — ဒါက စည်းကမ်းပဲ။**

**Queue အမျိုးအစားတွေ** — **FIFO queue** = အရင်ဝင်တာ အရင်ထွက် (ပုံမှန် queue)။ **Priority queue** = အရေးကြီးတာ အရင်လုပ် (password reset email က newsletter ထက် အရင်)။ **Pub/Sub** = message တစ်ခုကို စိတ်ဝင်စားသူ အကုန်လုံး ရတယ် (order တင်ရင် email service ရော analytics ရော သိတယ်)။ **Topic / stream** = message တွေကို မှတ်တမ်းအဖြစ် သိမ်းထားပြီး နောက်မှ ပြန်ဖတ်လို့ရတယ် (Kafka ရဲ့ ပုံစံ)။ အစမှာ FIFO နဲ့ လုံလောက်တယ်။

**Message ကို ဘယ်မှာ သိမ်းလဲ** — Broker က memory ထဲမှာပဲ သိမ်းရင် broker restart လုပ်ရင် message ပျောက်တယ်။ Disk ပေါ် သိမ်းတဲ့ (persistence/durable) broker က restart ပြီးလည်း message ကျန်တယ်။ Redis က အစမှာ memory ပဲ — lab အတွက် ရပေမယ့် production email queue အတွက်ဆိုရင် persistence ဖွင့်ထားတဲ့ broker (RabbitMQ durable queue, Redis AOF) လိုတယ်။ "Message ပျောက်လို့ ရလား" ဆိုတဲ့ မေးခွန်းက broker ရွေးချယ်မှုကို ဆုံးဖြတ်တယ်။

### The Ack Flow
1. Producer puts message in queue
2. Worker takes message (not deleted yet)
3. Worker does the job
4. Worker sends ack → broker deletes message
5. Worker crashes before ack → broker gives message to another worker

### Commands and Task Cards
```bash
docker exec lab-redis redis-cli LPUSH email-queue 'send_email:user@example.com:order-123'
docker exec lab-redis redis-cli LLEN email-queue
docker exec lab-redis redis-cli RPOP email-queue
docker exec lab-redis redis-cli LRANGE email-queue 0 -1
```
- `docker exec lab-redis redis-cli LPUSH email-queue 'send_email:user@example.com:order-123'` — Producer အဖြစ် message တစ်ခု queue ထဲ ထည့်တယ် (LPUSH = list ရဲ့ ဘယ်ဘက်က ထည့်)။ Expected output: `(integer) 1` — queue ထဲမှာ message ၁ ခု ရှိတယ်။ Common failure: quote မေ့ရင် shell က စာသားကို ခွဲပစ်မယ် — message ကို single quote နဲ့ ပတ်ပါ။
- `docker exec lab-redis redis-cli LLEN email-queue` — Queue ထဲမှာ message ဘယ်နှစ်ခု စောင့်နေလဲ ကြည့်တယ်။ Expected output: `(integer) 1`။ ဒါက monitoring အတွက် အရေးကြီးဆုံး နံပါတ် — queue ရှည်လာနေရင် worker က မလိုက်နိုင်ဘူး ဆိုတဲ့ အဓိပ္ပာယ်။ Common failure: queue နာမည် မှားရင် 0 ပြမယ် — နာမည် အတိအကျ စစ်ပါ။
- `docker exec lab-redis redis-cli RPOP email-queue` — Consumer အဖြစ် message တစ်ခု ယူတယ် (RPOP = ညာဘက်က ထုတ် — LPUSH နဲ့ တွဲရင် FIFO ဖြစ်တယ်)။ Expected output: `"send_email:user@example.com:order-123"`။ သတိ — RPOP က ယူတာနဲ့ ဖျက်ပစ်တယ်၊ ack စနစ် မရှိဘူး (worker ကျရင် message ပျောက်မယ်)။ Lab မှာ concept နားလည်ဖို့ပဲ သုံးတာ — production မှာတော့ ack ပါတဲ့ နည်း (Module 3) သုံးရတယ်။ Common failure: queue အလွတ်မှာ RPOP လုပ်ရင် `(nil)` ပြမယ်။
- `docker exec lab-redis redis-cli LRANGE email-queue 0 -1` — Queue ထဲက message အကုန်ကို မယူဘဲ ကြည့်တယ်။ Expected output: message စာရင်း (အလွတ်ဆိုရင် `(empty array)`)။ Common failure: `0 -1` မေ့ရင် syntax error ပြမယ် — 0 က အစ၊ -1 က အဆုံး ဆိုတဲ့ အဓိပ္ပာယ်။

Real life case — Worker က email ပို့ပြီးတာနဲ့ server restart ဖြစ်သွားတယ်၊ ack မရောက်လိုက်ဘူး။ Broker က message ကို ပြန်ပေးတော့ user က email နှစ်စောင် ရတယ်။ ဒါက bug မဟုတ်ဘူး — at-least-once ရဲ့ သဘာဝပဲ။ Idempotent worker (ပို့ပြီးသား စစ်တာ) နဲ့ ကာကွယ်ရတယ်။

---

## Lesson 3 — Workers, Retries and the Dead Letter Queue

**Worker ဆိုတာ queue ကို စောင့်ကြည့်နေတဲ့ program ပဲ။** ပုံစံက ရိုးရှင်းတယ် — loop တစ်ခု: message ယူ → အလုပ်လုပ် → ack ပို့ → နောက်တစ်ခု ယူ။ Message မရှိရင် စောင့်နေတယ် (blocking pop — CPU မစားဘူး)။ Worker ကို systemd service ဒါမှမဟုတ် container အဖြစ် run ထားရတယ် (Week 6/15) — ကျသွားရင် အလိုအလျောက် ပြန်တက်အောင်။ Worker ကို လက်နဲ့ terminal မှာ run ထားပြီး SSH ပြတ်သွားရင် worker သေသွားမယ် (Week 5 SIGHUP ကို မှတ်မိလား)။

**Scale လုပ်တာ လွယ်တယ် — worker တိုးရုံပဲ။** Queue ရှည်လာရင် worker ၁ ခုကနေ ၅ ခု တိုးလိုက်ရင် အလုပ် ၅ ဆ မြန်သွားတယ် (အလုပ်တွေက တစ်ခုနဲ့တစ်ခု မဆိုင်ရင်)။ ဒါက stateless app ကို scale လုပ်တဲ့ ပုံစံနဲ့ အတူတူပဲ (Week 18)။ ဒါပေမယ့် worker အရမ်းများရင် database/email service ကို ဝန်ပိစေတယ် — downstream က ခံနိုင်သလောက်ပဲ တိုးပါ။

**Retry — fail ရင် ပြန်စမ်းတာ။** Email service ခဏ ကျသွားရင် worker က ချက်ချင်း လက်လျှော့မယ့်အစား ခဏစောင့်ပြီး ပြန်စမ်းသင့်တယ်။ **Exponential backoff** — စောင့်ချိန်ကို တိုးတိုးသွားတာ (၁ စက္ကန့်၊ ၂၊ ၄၊ ၈...)။ ချက်ချင်း အကြိမ်ကြိမ် ပြန်စမ်းရင် ကျပြီးသား service ကို ပိုဝန်ပိစေတယ်။ Retry အကြိမ်ရေကို ကန့်သတ်ထားပါ (ဥပမာ ၅ ကြိမ်) — အဆုံးမရှိ ပြန်စမ်းနေရင် queue ပိတ်သွားမယ်။

**Dead Letter Queue (DLQ) — အကြိမ်ကြိမ် fail တဲ့ message တွေ သွားတဲ့နေရာ။** Message တစ်ခုက data မှားနေလို့ (ဥပမာ email လိပ်စာ မမှန်) ဘယ်တော့မှ အောင်မြင်မှာ မဟုတ်ဘူး။ ဒါကို **poison message** လို့ ခေါ်တယ်။ Retry ကုန်သွားရင် DLQ ထဲ ရွှေ့ထားပြီး လူက နောက်မှ စစ်ကြည့်တယ် — ဘာကြောင့် fail လဲ၊ ပြင်ပြီး ပြန်ထည့်မလား၊ ဖျက်မလား။ DLQ မရှိရင် poison message က queue ကို ထာဝရ ပိတ်ထားမယ်။ DLQ ထဲ message ဝင်လာရင် alert ပို့အောင် လုပ်ထားပါ။

**Monitoring — queue ကို စောင့်ကြည့်ရမယ်။** အရေးကြီးတဲ့ metric တွေ — queue depth (စောင့်နေတဲ့ message အရေအတွက်), oldest message age (အဟောင်းဆုံး message က ဘယ်လောက် စောင့်နေပြီလဲ), worker error rate, DLQ size။ Queue depth က ဆက်တိုက် တက်နေရင် worker မလောက်ဘူး ဒါမှမဟုတ် downstream ကျသွားပြီ။ Alert threshold ထားပါ (Week 13/32) — ဥပမာ queue depth 1000 ကျော်ရင် ဒါမှမဟုတ် oldest message ၁၀ မိနစ် ကျော်ရင် အသိပေးပါ။

### Retry with Backoff (example)
- Try 1: fail → wait 1s
- Try 2: fail → wait 2s
- Try 3: fail → wait 4s
- Try 4: fail → wait 8s
- Try 5: fail → move to DLQ + alert

### Commands and Task Cards
```bash
cat > worker.sh <<'EOF'
#!/bin/bash
while true; do
  msg=$(docker exec lab-redis redis-cli --raw BRPOP email-queue 5 | tail -n 1)
  if [ -n "$msg" ]; then echo "processing: $msg"; sleep 1; echo "done: $msg"; fi
done
EOF
chmod +x worker.sh && ./worker.sh
docker exec lab-redis redis-cli LPUSH email-queue 'send_email:a@example.com:order-1' 'send_email:b@example.com:order-2' 'send_email:c@example.com:order-3'
docker exec lab-redis redis-cli LLEN email-queue
```
- `cat > worker.sh <<'EOF'
#!/bin/bash
while true; do
  msg=$(docker exec lab-redis redis-cli --raw BRPOP email-queue 5 | tail -n 1)
  if [ -n "$msg" ]; then echo "processing: $msg"; sleep 1; echo "done: $msg"; fi
done
EOF` — Worker script ဆောက်တယ် (lab server မှာ) — BRPOP နဲ့ message စောင့်ယူတယ် (၅ စက္ကန့် timeout), ရရင် process လုပ်တယ် (ဒီနေရာမှာ email ပို့မယ့်အစား echo ပဲ လုပ်ထားတယ်)။ Expected output: ဘာမှ မပြဘူး (file ဆောက်ပြီးသား)။ Common failure: `<<'EOF'` ကို မှားရိုက်ရင် script ပျက်မယ် — တစ်ကြောင်းချင်း သေချာ ကူးပါ။ ဒါက သင်ယူဖို့ ရိုးရှင်းတဲ့ ပုံစံ — production worker က ack/retry/DLQ ပါရမယ်။
- `chmod +x worker.sh && ./worker.sh` — Worker ကို run တယ်။ Expected output: message မရှိသေးရင် ဘာမှ မပြဘဲ စောင့်နေမယ်။ တခြား terminal မှာ message ထည့်လိုက်ရင် `processing: ...` နဲ့ `done: ...` ပေါ်လာမယ်။ ရပ်ချင်ရင် Ctrl+C။ Common failure: `Permission denied` ဆိုရင် chmod +x မေ့တာ။ SSH ပြတ်ရင် worker သေမယ် — production မှာ systemd/container နဲ့ run ရတယ်။
- `docker exec lab-redis redis-cli LPUSH email-queue 'send_email:a@example.com:order-1' 'send_email:b@example.com:order-2' 'send_email:c@example.com:order-3'` — တခြား terminal တစ်ခုကနေ message ၃ ခု တစ်ပြိုင်တည်း ထည့်တယ် (producer အဖြစ်)။ Expected output: `(integer) 3` ဒါမှမဟုတ် queue ထဲ ရှိပြီးသားနဲ့ ပေါင်းတဲ့ နံပါတ်။ Worker terminal မှာ တစ်ခုချင်း process လုပ်သွားတာ မြင်ရမယ်။ Common failure: worker terminal မှာပဲ ရိုက်မိရင် worker ကို Ctrl+C နဲ့ ရပ်လိုက်မိမယ် — terminal အသစ် ဖွင့်ပါ (SSH session အသစ်)။
- `docker exec lab-redis redis-cli LLEN email-queue` — Queue depth စစ်တယ် — worker လုပ်ပြီးရင် 0 ပြန်ဖြစ်ရမယ်။ Expected output: `(integer) 0`။ Common failure: နံပါတ် ဆက်တိုက် တက်နေရင် worker က မလိုက်နိုင်တာ ဒါမှမဟုတ် သေသွားတာ — worker terminal ကို စစ်ပါ။ ဒါက monitoring ရဲ့ အခြေခံ metric ပဲ။

Real life case — Email worker က ညသန်းခေါင်မှာ ကျသွားတယ်၊ ဘယ်သူမှ မသိဘူး။ မနက်ရောက်တော့ queue ထဲမှာ email ၅၀၀၀ စောင့်နေတယ်။ Queue depth alert ရှိခဲ့ရင် ၁၀ မိနစ်အတွင်း သိခဲ့မှာ။ Queue သုံးရင် monitoring က မရှိမဖြစ်ပဲ။

---

## Lesson 4 — RabbitMQ vs Kafka: Choosing (and Not Using)

**RabbitMQ — classic message queue။** Message ကို queue ထဲ ထည့်တယ်၊ worker က ယူတယ်၊ ack ရရင် ဖျက်တယ်။ Routing က အားကောင်းတယ် — message အမျိုးအစားအလိုက် queue အမျိုးမျိုး ပို့လို့ရတယ် (email queue, image queue သီးသန့်)။ Priority, retry, DLQ အကုန် ပါတယ်။ **အလုပ်တန်းစီဖို့ (task queue)** အတွက် အကောင်းဆုံး ရွေးချယ်မှုပဲ — email, image processing, report ထုတ်တာလို အလုပ်တွေ။

**Kafka — message stream / event log။** Message ကို ဖျက်မပစ်ဘဲ log အဖြစ် သိမ်းထားတယ် (ရက်သတ္တပတ်ချီ)။ Consumer အများကြီးက ကိုယ့်အရှိန်နဲ့ ကိုယ် ဖတ်လို့ရတယ်၊ အဟောင်းကို ပြန်ဖတ်လို့လည်း ရတယ် (replay)။ တစ်စက္ကန့်ကို message သိန်းချီ ကိုင်တွယ်နိုင်တယ်။ **Event streaming** အတွက် — user activity မှတ်တမ်း၊ analytics၊ စနစ်အများကြီးကို event မျှဝေဖို့။ ဒါပေမယ့် ထိန်းရတာ ခက်တယ်၊ resource စားတယ် — သေးတဲ့ စနစ်အတွက် overkill ပဲ။

**Redis queue — ရိုးရှင်းတဲ့ ရွေးချယ်မှု။** Redis ကို cache အဖြစ် သုံးပြီးသားဆိုရင် list/stream ကို queue အဖြစ် သုံးလို့ရတယ် — စနစ်အသစ် မထည့်ရဘူး။ ဒါပေမယ့် ack/retry/DLQ ကို ကိုယ်တိုင် ဆောက်ရတယ်၊ persistence ကို သေချာ ပြင်ရတယ်။ သေးတဲ့ အလုပ်အတွက် ရတယ်၊ ကြီးလာရင် RabbitMQ ကို ရွှေ့ပါ။ **Cloud managed queue** (AWS SQS လို) — broker ကို cloud က ထိန်းပေးတယ်၊ ကိုယ် မထိန်းရဘူး၊ သုံးသလောက် ပေးရတယ်။ Cloud ပေါ်မှာ ရှိပြီးသားဆိုရင် ဒါက အလွယ်ဆုံးပဲ (ဒါပေမယ့် vendor lock-in ရှိတယ်)။

**ရွေးချယ်တဲ့ မေးခွန်းတွေ** — (၁) အလုပ်တန်းစီတာလား (task)၊ event မှတ်တမ်းလား (stream)? Task ဆိုရင် RabbitMQ/SQS၊ stream ဆိုရင် Kafka။ (၂) Message ပျောက်လို့ ရလား? မရရင် durable broker လိုတယ်။ (၃) တစ်စက္ကန့် message ဘယ်နှစ်ခု? ရာဂဏန်းဆိုရင် ဘာသုံးသုံး ရတယ်၊ သိန်းဂဏန်းဆိုရင် Kafka။ (၄) ဘယ်သူ ထိန်းမှာလဲ? အဖွဲ့သေးရင် managed (SQS) ဒါမှမဟုတ် ရိုးရှင်းတာ (Redis/RabbitMQ) ရွေးပါ။

**အရေးအကြီးဆုံး သင်ခန်းစာ — မလိုအပ်ဘဲ မသုံးရ။** Kafka က နာမည်ကြီးလို့ သေးတဲ့ site မှာ တင်လိုက်ရင် ထိန်းရတဲ့ ဝန်က အကျိုးထက် ကြီးသွားမယ်။ Database table တစ်ခုကို queue အဖြစ် သုံးတာတောင် (job table + worker က poll လုပ်တာ) သေးတဲ့ စနစ်အတွက် လုံလောက်တတ်တယ်။ **Complexity က ရန်သူပဲ** — ပြဿနာနဲ့ ကိုက်တဲ့ အသေးဆုံး ဖြေရှင်းနည်းကို ရွေးပါ။ Interview မှာ ဒီအချက်ကို ပြောနိုင်ရင် အမှတ် ရတယ်။

| Need | Choose | Why |
|---|---|---|
| Email / image tasks | RabbitMQ or SQS | Task queue, ack, DLQ built in |
| Event stream, replay, huge volume | Kafka | Log storage, many consumers |
| Small job, Redis already there | Redis list/stream | No new system to run |
| Tiny site, few jobs | DB job table | Simplest thing that works |

### Commands and Task Cards
```bash
docker run -d --name lab-rabbit -p 127.0.0.1:5672:5672 -p 127.0.0.1:15672:15672 rabbitmq:3-management-alpine
docker logs lab-rabbit --tail 20
curl -s -u guest:guest http://127.0.0.1:15672/api/overview | head -c 300
docker stop lab-rabbit && docker rm lab-rabbit
```
- `docker run -d --name lab-rabbit -p 127.0.0.1:5672:5672 -p 127.0.0.1:15672:15672 rabbitmq:3-management-alpine` — RabbitMQ ကို management UI ပါတဲ့ image နဲ့ lab မှာ စတယ်။ Expected output: container ID။ စတက်ဖို့ စက္ကန့် ၃၀ လောက် ကြာနိုင်တယ်။ Common failure: lab VPS RAM နည်းရင် (512MB) RabbitMQ + Redis နှစ်ခု တစ်ပြိုင်တည်း လေးနိုင်တယ် — Redis ကို အရင် ရပ်ပါ (`docker stop lab-redis`)။ Port တွေကို localhost မှာပဲ ချိတ်ထားတယ် — internet ဘက် မဖွင့်ရ (default password က လူတိုင်း သိတယ်)။
- `docker logs lab-rabbit --tail 20` — RabbitMQ တက်လာပြီလား စစ်တယ်။ Expected output: `Server startup complete` လို စာကြောင်း ပါရမယ်။ Common failure: အဲဒီစာကြောင်း မပါသေးရင် ခဏစောင့်ပြီး ပြန်ကြည့်ပါ — RabbitMQ က စတက်တာ နှေးတယ်။
- `curl -s -u guest:guest http://127.0.0.1:15672/api/overview | head -c 300` — Management API ကနေ RabbitMQ အခြေအနေ စစ်တယ် (lab server အတွင်းကနေပဲ — guest account က localhost ကနေပဲ ရတယ်)။ Expected output: JSON အစပိုင်း (`{"management_version":...}`)။ Common failure: connection refused ဆိုရင် RabbitMQ မတက်သေးဘူး — log ပြန်ကြည့်ပါ။ Production မှာ guest account ကို ပိတ်ပြီး password အသစ် ထားရတယ်။
- `docker stop lab-rabbit && docker rm lab-rabbit` — Lab ပြီးရင် RabbitMQ container ကို ရပ်ပြီး ဖျက်တယ် — lab VPS resource ပြန်လွတ်အောင်။ Expected output: `lab-rabbit` နှစ်ခါ ပြမယ်။ Common failure: နာမည် မှားရင် error ပြမယ် — `docker ps -a` နဲ့ စစ်ပါ။

Real life case — Startup တစ်ခုက user ၁၀၀၀ ပဲ ရှိသေးဘဲ Kafka cluster ဆောက်လိုက်တယ်။ ထိန်းရတာ ခက်ပြီး engineer အချိန် အကုန် အဲဒီမှာ ကုန်သွားတယ်။ တကယ်လိုတာက email queue အသေးတစ်ခုပဲ — RabbitMQ ဒါမှမဟုတ် SQS နဲ့ တစ်ရက်တည်း ပြီးမှာ။ Tool က ပြဿနာထက် ကြီးနေရင် မှားနေပြီ။

---

## Lesson 5 — Guided Lab: Build a Small Queue and Worker

ဒီ lab မှာ **queue + worker အသေး တစ်ခုလုံး ကိုယ်တိုင် ဆောက်မယ်** — lab server မှာ Redis broker, producer script, worker script နှစ်ခု။ ရည်ရွယ်ချက်က concept တွေကို လက်နဲ့ ထိတွေ့ဖို့ပဲ: message ထည့်၊ queue depth ကြည့်၊ worker က တစ်ခုချင်း လုပ်တာ မြင်၊ worker ကို သတ်ပြီး message ကျန်တာ စစ်။ Production မှာ လုံးဝ မလုပ်ရ။

အဆင့်တွေ — (၁) SSH ဝင်ပြီး lab server ဟုတ်မဟုတ် hostname နဲ့ အတည်ပြု။ (၂) Redis container စပြီး PING စစ်။ (၃) Producer အဖြစ် message ၅ ခု ထည့်၊ LLEN နဲ့ queue depth ၅ ဖြစ်တာ ကြည့်။ (၄) Worker run ပြီး တစ်ခုချင်း process လုပ်သွားတာ ကြည့်။ (၅) Worker ကို ကြားမှာ ရပ်ပြီး (Ctrl+C) queue ထဲ message ကျန်တာ စစ် — ပြန်စရင် ဆက်လုပ်တာ ကြည့်။ (၆) သန့်ရှင်းရေး — container ရပ်/ဖျက်၊ notes commit။

**Failure စမ်းသပ်ချက်** က lab ရဲ့ အရေးကြီးဆုံး အပိုင်းပဲ — worker ကို message လုပ်နေတုန်း သတ်လိုက်ရင် ဘာဖြစ်လဲ ကိုယ်တိုင် မြင်ရမယ်။ ဒီ ရိုးရှင်းတဲ့ Redis list ပုံစံမှာ BRPOP က ယူတာနဲ့ ဖျက်ပစ်လို့ လုပ်လက်စ message က ပျောက်နိုင်တယ် — ဒါက ack စနစ် ဘာကြောင့် လိုလဲ ဆိုတာကို လက်တွေ့ ပြတာပဲ။ Production broker (RabbitMQ) မှာတော့ ack မရရင် message ပြန်လာတယ်။

**Scale စမ်းသပ်ချက်** — worker နှစ်ခု တစ်ပြိုင်တည်း run ကြည့်ပါ (terminal နှစ်ခုမှာ)။ Message တွေကို နှစ်ယောက် ခွဲလုပ်သွားတာ မြင်ရမယ်။ ဒါက worker တိုးပြီး scale လုပ်တဲ့ အခြေခံပဲ။ ဒါပေမယ့် message တစ်ခုတည်းကို နှစ်ယောက် တစ်ပြိုင်တည်း မရဘူး — broker က တစ်ယောက်ကိုပဲ ပေးတယ်။

ပြီးရင် **linux-notes repo ထဲ commit** လုပ်ပါ — queue depth ပြောင်းလဲမှု၊ worker သတ်လိုက်တုန်း ဘာဖြစ်ခဲ့လဲ၊ ack ဘာကြောင့် လိုလဲ ကိုယ့်စကားနဲ့။ ဒါက interview မှာ ပြောပြနိုင်တဲ့ ဇာတ်လမ်း ဖြစ်လာမယ် — "queue + worker ကိုယ်တိုင် ဆောက်ဖူးတယ်၊ failure ကို စမ်းဖူးတယ်"။

### Lab Steps Checklist
1. SSH in, confirm lab hostname
2. Start Redis, PING check
3. Push 5 messages, check LLEN = 5
4. Run worker, watch it drain the queue
5. Kill worker mid-job, check what remains
6. Run 2 workers, watch them share work
7. Clean up containers, commit notes

### Commands and Task Cards
```bash
ssh root@203.0.113.10
for i in 1 2 3 4 5; do docker exec lab-redis redis-cli LPUSH email-queue "send_email:user$i@example.com:order-$i"; done
./worker.sh
docker stop lab-redis && docker rm lab-redis
```
- `ssh root@203.0.113.10` — Lab server ထဲ ဝင်တယ် (203.0.113.10 က ဥပမာ IP — ကိုယ့် lab IP နဲ့ အစားထိုးပါ၊ ကိုယ့် computer က terminal မှာ run ပါ)။ Expected output: lab server ရဲ့ prompt။ ဝင်ပြီးတာနဲ့ `hostname` ရိုက်ပြီး lab ဟုတ်မဟုတ် အတည်ပြုပါ — production နာမည် ဖြစ်နေရင် တန်းထွက်ပါ။ Common failure: connection timeout ဆိုရင် IP/firewall စစ်ပါ။
- `for i in 1 2 3 4 5; do docker exec lab-redis redis-cli LPUSH email-queue "send_email:user$i@example.com:order-$i"; done` — Producer အဖြစ် message ၅ ခု ထည့်တယ်။ Expected output: `(integer) 1` ကနေ `(integer) 5` အထိ တစ်ကြောင်းချင်း။ ပြီးရင် `LLEN email-queue` က 5 ပြရမယ်။ Common failure: Redis container မရှိရင် error ပြမယ် — Module 1 က docker run command နဲ့ အရင် စပါ။
- `./worker.sh` — Worker ကို run ပြီး queue ကို တစ်ခုချင်း ရှင်းသွားတာ ကြည့်တယ် (Module 3 က script)။ Expected output: `processing:` / `done:` ကြောင်း ၅ စုံ၊ ပြီးရင် စောင့်နေမယ်။ ကြားမှာ Ctrl+C နဲ့ ရပ်ပြီး `LLEN` စစ်ကြည့်ပါ — ကျန်တဲ့ message တွေ ရှိနေရမယ်။ Common failure: worker.sh မရှိရင် Module 3 အဆင့်ကို ပြန်လုပ်ပါ။
- `docker stop lab-redis && docker rm lab-redis` — Lab ပြီးရင် Redis container ကို ရပ်ပြီး ဖျက်တယ်။ Expected output: `lab-redis` နှစ်ခါ။ ပြီးရင် notes ကို linux-notes repo ထဲ commit + push လုပ်ပါ (ကိုယ့် computer က repo မှာ)။ Common failure: container နာမည် မှားရင် `docker ps -a` နဲ့ စစ်ပါ။

Real life case — Interview မှာ "queue သုံးဖူးလား" မေးရင် "ဖတ်ဖူးတယ်" နဲ့ "lab မှာ ဆောက်ပြီး worker ကို သတ်ကြည့်ဖူးတယ်၊ message ပျောက်တာ မြင်ပြီး ack ရဲ့ အရေးပါမှုကို နားလည်သွားတယ်" ဆိုတာ အများကြီး ကွာတယ်။ Lab က အဲဒီဇာတ်လမ်းအတွက် ပဲ။

---

## Exam Cases
> Case: order တင်တိုင်း email ပို့တာ နှေးလို့ site နှေးနေတယ်။ ဘယ်လို ပြင်မလဲ။

Email ပို့တာကို sync လမ်းကြောင်းကနေ ခွဲထုတ်ဖို့ စဉ်းစားပါ — order ကို သိမ်းပြီး message ကို queue ထဲ ထည့်၊ user ကို ချက်ချင်း အဖြေပြန်၊ worker က နောက်ကွယ်မှာ email ပို့။ Broker ရွေးချယ်မှု (RabbitMQ/SQS/Redis)၊ ack နဲ့ retry၊ email နှစ်ခါ မပို့အောင် idempotency၊ queue depth monitoring တို့ကို စဉ်းစားပါ။

> Case: queue ထဲမှာ message ၁၀၀၀၀ စောင့်နေပြီး ဆက်တိုက် တက်လာနေတယ်။ ဘာဖြစ်နိုင်လဲ၊ ဘာလုပ်မလဲ။

Worker သေသွားလား၊ downstream (email service/database) ကျသွားလား၊ traffic spike လား ခွဲစစ်ပါ။ Queue depth နဲ့ oldest message age ကို ကြည့်ပါ။ Worker တိုးတာ၊ downstream ပြင်တာ၊ poison message ရှိလား DLQ စစ်တာ စဉ်းစားပါ။ Alert ဘာကြောင့် မလာခဲ့လဲ ဆိုတာကိုပါ ပြန်စစ်ပါ။

> Case: user တစ်ယောက်က order email ကို ၃ စောင် ရတယ်လို့ ပြောတယ်။ ဘာကြောင့် ဖြစ်နိုင်လဲ၊ ဘယ်လို ကာကွယ်မလဲ။

At-least-once delivery ကို စဉ်းစားပါ — worker က email ပို့ပြီးမှ ack မရောက်ခင် ကျသွားရင် message ပြန်လာပြီး ထပ်ပို့တယ်။ Idempotency (ပို့ပြီးသား မှတ်ထားပြီး စစ်တာ) နဲ့ ကာကွယ်ပုံ စဉ်းစားပါ။ Producer က message ကို ထပ်ထည့်မိတာလည်း ဖြစ်နိုင်လား စစ်ပါ။

---

## Practice Tasks
- Redis အသက်ရှင်လား စစ်တဲ့ command (container ထဲမှာ) (hint: PONG ပြန်ရမယ်)
- Queue ထဲ message ထည့်တဲ့ Redis command (hint: list ရဲ့ ဘယ်ဘက်က ထည့်)
- Queue depth ကြည့်တဲ့ Redis command (hint: အရှည်)
- Worker က အလုပ်ပြီးကြောင်း broker ကို ပြောတာကို ခေါ်တဲ့ စကားလုံး (hint: acknowledgement အတို)
- အကြိမ်ကြိမ် fail တဲ့ message တွေ သွားတဲ့နေရာ (အတို) (hint: dead letter queue)
- Message ကို စောင့်ယူတဲ့ blocking Redis command (hint: B = blocking)
- Lab container တွေ သန့်ရှင်းဖို့ Redis ကို ရပ်တဲ့ command (hint: stop + rm)

## Review Questions
- Queue ထဲ ထည့်သင့်တဲ့ အလုပ်က?
- Sale day မှာ traffic ၁၀ ဆ တက်လာရင် queue က ဘာလုပ်ပေးလဲ?
- Queue မသုံးသင့်တဲ့ အခြေအနေက?
- Ack ဆိုတာ ဘာလဲ?
- At-least-once delivery ရဲ့ အဓိပ္ပာယ်က?
- Poison message ဆိုတာ?
- Exponential backoff က ဘာကြောင့် သုံးလဲ?
- Email/image task queue အတွက် အကိုက်ဆုံးက?
- Kafka ကို ဘယ်အချိန် သုံးသင့်လဲ?
- အသေးဆုံး စနစ်အတွက် queue အဖြစ် သုံးလို့ရတာက?
- Worker ကို message လုပ်နေတုန်း သတ်လိုက်ရင် ရိုးရှင်းတဲ့ Redis list queue မှာ?
- Worker နှစ်ခု တစ်ပြိုင်တည်း run ရင်?

---

## Cheat Sheet
```bash
docker run -d --name lab-redis -p 127.0.0.1:6379:6379 redis:7-alpine   # Redis broker (lab, localhost ပဲ)
docker exec lab-redis redis-cli PING   # PONG = အသက်ရှင်
LPUSH email-queue 'msg'   # producer: message ထည့်
LLEN email-queue   # queue depth (monitoring)
BRPOP email-queue 5   # worker: message စောင့်ယူ
ack   # အလုပ်ပြီးကြောင်း broker ကို ပြော
DLQ   # fail အကြိမ်ကြိမ် message တွေ နေရာ
docker stop lab-redis && docker rm lab-redis   # lab သန့်ရှင်းရေး
```
- User စောင့်စရာ မလိုရင် queue၊ ချက်ချင်း အဖြေလိုရင် sync
- At-least-once = နှစ်ခါ ရောက်နိုင်တယ် → worker က idempotent ဖြစ်ရမယ်
- Retry + exponential backoff + DLQ + queue depth alert မရှိရင် queue က အန္တရာယ်
- Task ဆိုရင် RabbitMQ/SQS၊ stream ဆိုရင် Kafka၊ မလိုရင် ဘာမှ မသုံး

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Data Systems in Depth — Storage, CAP and Scale](#/deep/data-systems)** — Database ရွေးတာက B-Tree vs LSM လို storage mechanism ကနေ စဉ်းစားရတယ်။ Scale ကိစ္စတိုင်းကို ဂဏန်းနဲ့ တွက်ကြည့်တဲ့ အလေ့အကျင့်က senior နဲ့ junior ကွာခြားချက်ပါ။
