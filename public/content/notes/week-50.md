# Week 50 Notes — Database Scaling in Depth
6–12 Dec 2027 · Big Production

## Goal
Index ရှင်းပြတတ်၊ slow query ရှာတတ်၊ scaling အဆင့် သိရမယ်။ ✅ Index ရှင်းပြတတ် ✅ Slow query ရှာတတ် ✅ Scaling အဆင့် သိ။ Lab: slow query တစ်ခုကို index နဲ့ မြန်အောင် လုပ်။

> ⚠️ Safety rule — Lab ကို lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ။ PostgreSQL container ရဲ့ password ကို lab အတွက်ပဲ သုံးတဲ့ အတု password ထားပါ (တကယ့် password မသုံးရ)၊ port ကို localhost မှာပဲ ချိတ်ထားပါ။ Production DB မှာ EXPLAIN ANALYZE ကို write query နဲ့ မစမ်းရ (တကယ် run သွားတယ်)။

---

## Lesson 1 — Indexes Under the Hood: B-Tree and Sequential Scan

**Index ဆိုတာ စာအုပ်ရဲ့ မာတိကာ (index page) ပဲ။** စာအုပ်ထဲမှာ စကားလုံးတစ်ခု ရှာချင်ရင် စာမျက်နှာတိုင်းကို မဖတ်ဘဲ နောက်က index ကို ကြည့်ပြီး စာမျက်နှာ နံပါတ်ကို တန်းသွားတယ်။ Database index လည်း အတူတူပဲ — column တစ်ခုရဲ့ တန်ဖိုးတွေကို စီထားတဲ့ စာရင်းနဲ့ row နေရာကို ညွှန်းထားတယ်။ Index မရှိရင် DB က row တိုင်းကို တစ်ကြောင်းချင်း ဖတ်ရတယ် — ဒါကို **sequential scan (seq scan)** လို့ ခေါ်တယ်။ Row ၁၀၀ ပဲ ရှိရင် မြန်ပေမယ့် row သန်းချီ ရှိရင် စက္ကန့်ချီ ကြာသွားမယ်။

**B-tree — index ရဲ့ အတွင်းပိုင်း။** Index အများစုက B-tree ဆိုတဲ့ သစ်ပင်ပုံစံ structure သုံးတယ် — အမြစ်ကနေ အကိုင်းတွေ ခွဲပြီး တန်ဖိုးတွေကို စီထားတယ်။ ရှာတဲ့အခါ အဆင့်တိုင်းမှာ ရွေးချယ်စရာ တစ်ဝက် ကျသွားလို့ row သန်းချီရှိလည်း အဆင့် ၃–၄ ဆင့်နဲ့ တွေ့တယ် (logarithmic)။ ဥပမာ — ဖုန်းစာအုပ်မှာ နာမည်ရှာသလိုပဲ၊ အက္ခရာစဉ်အတိုင်း ခုန်သွားလို့ရတယ်။ ဒါကြောင့် index ရှိတဲ့ query က row တိုးလာလည်း သိပ်မနှေးဘူး။

**Index ရဲ့ တန်ဖိုး (cost) လည်း ရှိတယ်။** Index က disk နေရာ စားတယ်၊ ပြီးတော့ **write တိုင်းမှာ index ကိုပါ update လုပ်ရတယ်** — INSERT/UPDATE/DELETE တိုင်းမှာ index စာရင်းကိုလည်း ပြင်ရလို့ write နှေးသွားတယ်။ Index ၁၀ ခု ရှိတဲ့ table က write တိုင်းမှာ ၁၀ နေရာ ပြင်ရတယ်။ ဒါကြောင့် "column တိုင်းမှာ index ထား" ဆိုတာ မှားတယ် — **ရှာတဲ့ (WHERE/JOIN/ORDER BY မှာ သုံးတဲ့) column တွေမှာပဲ index ထားပါ**။ Primary key မှာ index က အလိုအလျောက် ရှိပြီးသား။

**Composite index — column အများကြီး ပေါင်းထားတဲ့ index။** `CREATE INDEX ON orders (user_id, created_at)` ဆိုရင် user တစ်ယောက်ရဲ့ order တွေကို အချိန်စဉ်အတိုင်း ရှာတာ မြန်တယ်။ အစဉ် အရေးကြီးတယ် — (user_id, created_at) index က user_id သက်သက် ရှာတာကိုလည်း ကူညီပေမယ့် created_at သက်သက် ရှာတာကိုတော့ မကူညီဘူး (ဖုန်းစာအုပ်မှာ နာမည်အရင် စီထားရင် ဖုန်းနံပါတ်နဲ့ ရှာလို့မရသလိုပဲ)။ **Selectivity** — တန်ဖိုး အမျိုးမျိုး များတဲ့ column (email, user_id) က index အတွက် ကောင်းတယ်၊ တန်ဖိုး နှစ်မျိုးပဲ ရှိတဲ့ column (true/false) က index ထားလည်း သိပ်မထူးဘူး။

**Index ထားတိုင်း DB က သုံးချင်မှ သုံးမယ်။** Table သေးရင် seq scan က ပိုမြန်လို့ DB ရဲ့ **query planner** က index ကို ကျော်သွားတတ်တယ် — ဒါက ပုံမှန်ပဲ၊ planner က ကုန်ကျစရိတ်ကို ခန့်မှန်းပြီး အသက်သာဆုံး လမ်းကို ရွေးတာ။ Row ရဲ့ တစ်ဝက်လောက် ပြန်ရမယ့် query (ဥပမာ `WHERE status='active'` က row ၈၀%) ဆိုရင်လည်း seq scan က ပိုသက်သာတယ်။ ဒါကြောင့် "index ထားပြီးပြီ၊ ဘာကြောင့် မသုံးလဲ" ဆိုရင် EXPLAIN နဲ့ planner ရဲ့ ဆုံးဖြတ်ချက်ကို ကြည့်ရတယ် (Module 2)။

| Scan type | How it works | When |
|---|---|---|
| Seq scan | Read every row | Small table, or most rows match |
| Index scan | B-tree lookup, then fetch rows | Selective WHERE on indexed column |
| Index only scan | Answer from index alone | Query needs only indexed columns |

### Commands and Task Cards
```bash
docker run -d --name lab-pg -e POSTGRES_PASSWORD=labpass123 -p 127.0.0.1:5432:5432 postgres:16-alpine
docker exec -it lab-pg psql -U postgres -c "SELECT version();"
docker exec -it lab-pg psql -U postgres -c "CREATE TABLE users (id serial PRIMARY KEY, email text, name text);"
docker exec -it lab-pg psql -U postgres -c "INSERT INTO users (email, name) SELECT 'user' || i || '@example.com', 'User ' || i FROM generate_series(1, 200000) AS i;"
```
- `docker run -d --name lab-pg -e POSTGRES_PASSWORD=labpass123 -p 127.0.0.1:5432:5432 postgres:16-alpine` — PostgreSQL container ကို lab server မှာ စတယ်။ Expected output: container ID။ `labpass123` က lab အတွက် အတု password ပဲ — တကယ့် password မသုံးရ။ Port ကို localhost မှာပဲ ချိတ်ထားတယ်။ Common failure: lab VPS RAM နည်းရင် တခြား container တွေ အရင် ရပ်ပါ။ စတက်ဖို့ စက္ကန့်အနည်းငယ် စောင့်ပါ။
- `docker exec -it lab-pg psql -U postgres -c "SELECT version();"` — PostgreSQL ထဲ ဝင်ပြီး version စစ်တယ်။ Expected output: `PostgreSQL 16.x ...` စာကြောင်း။ Common failure: `connection refused` ဆိုရင် container မတက်သေးဘူး — ခဏစောင့်ပြီး `docker logs lab-pg` ကြည့်ပါ။
- `docker exec -it lab-pg psql -U postgres -c "CREATE TABLE users (id serial PRIMARY KEY, email text, name text);"` — users table ဆောက်တယ် — id က primary key (index အလိုအလျောက် ပါတယ်), email/name က index မရှိ။ Expected output: `CREATE TABLE`။ Common failure: table ရှိပြီးသားဆိုရင် error ပြမယ် — `DROP TABLE users;` နဲ့ ဖျက်ပြီး ပြန်ဆောက်ပါ (lab မှာပဲ!)။
- `docker exec -it lab-pg psql -U postgres -c "INSERT INTO users (email, name) SELECT 'user' || i || '@example.com', 'User ' || i FROM generate_series(1, 200000) AS i;"` — Data အတု row ၂၀၀၀၀၀ ထည့်တယ်။ Expected output: `INSERT 0 200000`။ ကြာချိန် စက္ကန့်အနည်းငယ်။ Common failure: lab VPS disk/RAM နည်းရင် ကြာနိုင်တယ် — 200000 ကို 50000 လျှော့ပြီး စမ်းပါ။ Production မှာ ဒါမျိုး လုံးဝ မလုပ်ရ။

Real life case — User စာရင်း page က user ၁၀၀၀၀ ရောက်တော့ ၅ စက္ကန့် ကြာလာတယ်။ `WHERE email = '...'` နဲ့ ရှာတဲ့ query မှာ email column မှာ index မရှိလို့ row တိုင်း ဖတ်နေတာ။ Index တစ်ခု ထည့်လိုက်တော့ ၅ မီလီစက္ကန့် ဖြစ်သွားတယ်။ DB scale ပြဿနာ အများစုရဲ့ အဖြေက ဒီလို ရိုးရှင်းတယ် — server အကြီး ဝယ်စရာ မလိုဘူး။

---

## Lesson 2 — Finding Slow Queries: EXPLAIN ANALYZE

**EXPLAIN — query ကို DB က ဘယ်လို run မလဲ ကြိုပြတာ။** `EXPLAIN SELECT ...` လို့ ရိုက်ရင် planner ရဲ့ အစီအစဉ် (plan) ကို ပြတယ် — seq scan လား index scan လား၊ row ဘယ်နှစ်ခု ခန့်မှန်းလဲ၊ ကုန်ကျစရိတ် (cost) ဘယ်လောက်လဲ။ Query ကို တကယ် မ run ဘူး။ **EXPLAIN ANALYZE** ကတော့ တကယ် run ပြီး တကယ့် ကြာချိန်နဲ့ row အရေအတွက်ပါ ပြတယ် — ဒါက အမှန်ဆုံး အဖြေ။ သတိ — ANALYZE ပါရင် query က တကယ် run သွားတယ်၊ DELETE/UPDATE နဲ့ production မှာ မစမ်းရ။

**Plan ဖတ်နည်း အခြေခံ** — `Seq Scan on users` မြင်ရင် row တိုင်း ဖတ်နေတာ၊ table ကြီးရင် ဒါက ပြဿနာ။ `Index Scan using ...` မြင်ရင် index သုံးနေတာ ကောင်းတယ်။ `actual time=0.05..12.3` က ကြာချိန် (မီလီစက္ကန့်)၊ `rows=1` က ပြန်ရတဲ့ row။ `Filter:` နဲ့ `Rows Removed by Filter` က ဖတ်ပြီး ပယ်လိုက်ရတဲ့ row အရေအတွက် — ဒါ များနေရင် index လိုနေတာ။ Plan ကို အောက်ကနေ အပေါ် ဖတ်ရတယ် (အတွင်းဆုံး အရင် run တယ်)။

**Slow query ရှာတဲ့ နည်းလမ်း** — ခန့်မှန်းမနေရ၊ တိုင်းပါ။ PostgreSQL မှာ `pg_stat_statements` extension က query တိုင်းရဲ့ စုစုပေါင်း ကြာချိန်နဲ့ အကြိမ်ရေကို မှတ်ထားတယ် — "အကြိမ်ရေ × ကြာချိန်" အများဆုံး query က အရင် ပြင်ရမယ့်ဟာ။ တစ်ခါတည်း ၁၀ စက္ကန့် ကြာတဲ့ query ထက် တစ်ခါကို ၁၀၀ မီလီစက္ကန့် ကြာပြီး တစ်နေ့ကို အကြိမ် သန်းချီ run တဲ့ query က DB ကို ပိုဝန်ပိစေတယ်။ Slow query log (`log_min_duration_statement`) နဲ့ ကြာတဲ့ query တွေကို log ထဲ ထုတ်ထားလို့လည်း ရတယ်။

**N+1 query ပြဿနာ** — app က list တစ်ခုကို query တစ်ခု ယူပြီး item တစ်ခုချင်းအတွက် နောက် query တစ်ခု ထပ်ထုတ်တာ။ ဥပမာ order ၁၀၀ ကို ယူပြီး order တစ်ခုချင်းရဲ့ user ကို သီးသန့် query ထုတ်ရင် query ၁၀၁ ခု ဖြစ်သွားတယ်။ DB က မြန်ပေမယ့် အသွားအပြန် ၁၀၁ ခါ ကြာတယ်။ ဖြေရှင်းနည်းက JOIN နဲ့ တစ်ခါတည်း ယူတာ ဒါမှမဟုတ် eager loading။ ဒါက DB ပြဿနာ မဟုတ်ဘဲ app ပြဿနာ — index ထည့်လို့ မရဘူး။

**Query ပြင်တဲ့ အစဉ်** — (၁) တိုင်းပါ (ဘယ် query က အနှေးဆုံးလဲ)။ (၂) EXPLAIN ANALYZE နဲ့ plan ကြည့်ပါ။ (၃) Index လိုရင် ထည့်ပါ၊ N+1 ဆိုရင် app ပြင်ပါ၊ မလိုတဲ့ column တွေ ယူနေရင် လျှော့ပါ (`SELECT *` အစား လိုတာပဲ)။ (၄) ပြန်တိုင်းပါ — မြန်သွားတာ အတည်ပြုပါ။ **မတိုင်းဘဲ မပြင်ရ** — ခန့်မှန်းပြီး index ထည့်တာက write ကို နှေးစေရုံပဲ ဖြစ်တတ်တယ်။

### Reading an EXPLAIN ANALYZE Plan
- `Seq Scan` on a big table = likely problem
- `Index Scan` = good sign
- `actual time` = real milliseconds
- `Rows Removed by Filter` high = index would help
- Read the plan bottom-up (innermost runs first)

### Commands and Task Cards
```bash
docker exec -it lab-pg psql -U postgres -c "EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'user150000@example.com';"
docker exec -it lab-pg psql -U postgres -c "CREATE INDEX idx_users_email ON users (email);"
docker exec -it lab-pg psql -U postgres -c "EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'user150000@example.com';"
docker exec -it lab-pg psql -U postgres -c "\d users"
```
- `docker exec -it lab-pg psql -U postgres -c "EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'user150000@example.com';"` — Index မရှိဘဲ email နဲ့ ရှာတဲ့ query ရဲ့ plan ကြည့်တယ်။ Expected output: `Seq Scan on users` နဲ့ `Rows Removed by Filter: 199999`၊ ကြာချိန် ဆယ်ဂဏန်း မီလီစက္ကန့်။ Common failure: email ကို quote မပတ်ရင် error ပြမယ် — single quote သုံးပါ။
- `docker exec -it lab-pg psql -U postgres -c "CREATE INDEX idx_users_email ON users (email);"` — Email column မှာ index ဆောက်တယ်။ Expected output: `CREATE INDEX`။ Row ၂၀၀၀၀၀ အတွက် စက္ကန့်အနည်းငယ် ကြာမယ်။ Common failure: production table အကြီးမှာ ဒီလိုဆောက်ရင် write တွေ ပိတ်သွားနိုင်တယ် — production မှာတော့ `CREATE INDEX CONCURRENTLY` သုံးရတယ် (lock မချဘူး)။ Lab မှာတော့ ပုံမှန် ဆောက်လို့ ရတယ်။
- `docker exec -it lab-pg psql -U postgres -c "EXPLAIN ANALYZE SELECT * FROM users WHERE email = 'user150000@example.com';"` — Index ဆောက်ပြီးနောက် အတူတူ query ကို ပြန်တိုင်းတယ်။ Expected output: `Index Scan using idx_users_email` နဲ့ ကြာချိန် ၁ မီလီစက္ကန့်အောက် — အဆ ၅၀ လောက် မြန်သွားတာ မြင်ရမယ်။ Common failure: planner က seq scan ပဲ သုံးနေသေးရင် `ANALYZE users;` run ပြီး statistics update လုပ်ပါ။
- `docker exec -it lab-pg psql -U postgres -c "\d users"` — Table structure ကြည့်တယ် — column တွေ၊ index တွေ စာရင်း။ Expected output: column ဇယားနဲ့ `Indexes:` အောက်မှာ primary key index နဲ့ idx_users_email။ Common failure: `\d` က psql command ပဲ၊ SQL မဟုတ်ဘူး — semicolon မလိုဘူး။

Real life case — DB CPU 100% ဖြစ်နေလို့ server အကြီး ဝယ်ဖို့ စဉ်းစားနေတယ်။ pg_stat_statements ကြည့်လိုက်တော့ query တစ်ခုက စုစုပေါင်း အချိန်ရဲ့ ၈၀% စားနေပြီး အဲဒီ query မှာ index မရှိဘူး။ Index တစ်ခု ထည့်လိုက်တော့ CPU 20% ကျသွားတယ်။ တိုင်းတာက ပိုက်ဆံ သက်သာစေတယ်။

---

## Lesson 3 — Connection Pooling and Caching Reads

**Connection က ဈေးကြီးတယ်။** Database connection တစ်ခုက memory စားတယ် (PostgreSQL မှာ connection တစ်ခုက process တစ်ခု)၊ ဖွင့်ရတာလည်း ကြာတယ်။ App server ၁၀ လုံးက တစ်ခုချင်း connection ၁၀၀ စီ ဖွင့်ထားရင် DB မှာ connection ၁၀၀၀ ဖြစ်သွားပြီး DB က connection ထိန်းရတာနဲ့တင် ဝန်ပိသွားတယ် — "too many connections" error က ဒီက လာတာ။ User တိုးလာရင် ဒီပြဿနာက query နှေးတာထက် အရင် ရောက်လာတတ်တယ်။

**Connection pooling — connection တွေကို မျှသုံးတာ။** Pooler (PgBouncer လို) က DB ရှေ့မှာ နေပြီး connection အနည်းငယ်ကိုပဲ DB နဲ့ ဖွင့်ထားတယ်၊ app တွေက pooler ကို ချိတ်ပြီး အလှည့်ကျ ငှားသုံးတယ်။ App ၁၀၀၀ က ချိတ်ထားပေမယ့် DB ဘက်မှာ connection ၅၀ ပဲ ရှိတယ်။ Query က မီလီစက္ကန့်ပိုင်းပဲ ကြာတာမို့ မျှသုံးလို့ ရတယ်။ **Pool size က ကြီးတိုင်း မကောင်းဘူး** — DB CPU core အရေအတွက်ရဲ့ အနည်းငယ် အဆလောက်ပဲ ထားရတယ် (core ၄ ခုဆိုရင် pool ၂၀–၅၀)။ Pool ကြီးလွန်းရင် DB က context switching နဲ့ နှေးသွားတယ်။

**Caching reads — ထပ်ခါထပ်ခါ ဖတ်တာကို သိမ်းထား။** တစ်ခါမှ မပြောင်းတဲ့ data (product list, config) ကို query တိုင်း DB ကို မမေးဘဲ Redis/memory ထဲ သိမ်းထားရင် DB ဝန် အများကြီး ကျသွားတယ် (Week 19 cache ကို မှတ်မိလား)။ ဒါပေမယ့် cache invalidation က ခက်တယ် — data ပြောင်းသွားရင် cache အဟောင်းက မှားနေမယ်။ TTL (သက်တမ်း) ထားပြီး အချိန်တန်ရင် အသစ်ယူတဲ့ နည်းက အရိုးရှင်းဆုံးပဲ။ **Cache က DB ပြဿနာကို ဖုံးထားတာလည်း ဖြစ်နိုင်တယ်** — slow query ကို cache နဲ့ ဖုံးမယ့်အစား index နဲ့ အရင် ပြင်ပါ။

**Read/write ခွဲခြားမှု စတင်ခြင်း** — App ရဲ့ query အများစုက read (SELECT) ပဲ၊ write က နည်းတယ်။ ဒီအချက်က နောက် module ရဲ့ read replica အတွက် အခြေခံပဲ။ ကိုယ့် app မှာ read:write အချိုးကို တိုင်းကြည့်ပါ — 95:5 လောက်ဆိုရင် read ကို ခွဲထုတ်တာက အကျိုးအများဆုံး ဖြစ်မယ်။ Write များတဲ့ app (logging, sensor data) ဆိုရင်တော့ နည်းလမ်း မတူဘူး။

**Scaling အဆင့်တွေ အစဉ်လိုက်** — (၁) Query/index ပြင် (အသက်သာဆုံး၊ အကျိုးအများဆုံး)။ (၂) Connection pooling။ (၃) Cache။ (၄) DB server ကြီးတာ (vertical scaling — RAM/CPU တိုး)။ (၅) Read replica (Module 4)။ (၆) Sharding (နောက်ဆုံး)။ **အဆင့်ကျော်ပြီး sharding ကို တန်းသွားတာ အမှားအများဆုံးပဲ** — အဆင့် ၁–၃ နဲ့ ပြဿနာ အများစု ပြီးသွားတယ်။

### Scaling Ladder (in order)
1. Fix queries + indexes
2. Connection pooling (PgBouncer)
3. Cache hot reads (Redis + TTL)
4. Bigger DB server (vertical)
5. Read replicas
6. Sharding (last resort)

### Commands and Task Cards
```bash
docker exec -it lab-pg psql -U postgres -c "SHOW max_connections;"
docker exec -it lab-pg psql -U postgres -c "SELECT count(*) FROM pg_stat_activity;"
docker exec -it lab-pg psql -U postgres -c "SELECT pg_size_pretty(pg_total_relation_size('users'));"
docker exec -it lab-pg psql -U postgres -c "SELECT indexname, pg_size_pretty(pg_relation_size(indexname::regclass)) FROM pg_indexes WHERE tablename='users';"
```
- `docker exec -it lab-pg psql -U postgres -c "SHOW max_connections;"` — DB က လက်ခံနိုင်တဲ့ connection အများဆုံး ကြည့်တယ်။ Expected output: `100` (PostgreSQL default)။ App တွေက ဒီထက် ပိုချိတ်ဖို့ ကြိုးစားရင် error ရမယ်။ Common failure: မရှိသလောက်ပဲ — ဒါပေမယ့် max_connections ကို အရမ်းတိုးတာက အဖြေ မဟုတ်ဘူး (connection တိုင်းက memory စားတယ်), pooling က အဖြေပဲ။
- `docker exec -it lab-pg psql -U postgres -c "SELECT count(*) FROM pg_stat_activity;"` — အခု ဖွင့်ထားတဲ့ connection အရေအတွက် ကြည့်တယ်။ Expected output: ဂဏန်းအသေး (၅ လောက်)။ Production မှာ ဒီနံပါတ် max_connections နား ကပ်နေရင် pooling လိုနေပြီ။ Common failure: မရှိဘူး — ဒါက read-only စစ်ဆေးမှုပဲ။
- `docker exec -it lab-pg psql -U postgres -c "SELECT pg_size_pretty(pg_total_relation_size('users'));"` — users table ရဲ့ စုစုပေါင်း အရွယ်အစား (index ပါပြီး) ကြည့်တယ်။ Expected output: `25 MB` လိုမျိုး။ Index က နေရာ ဘယ်လောက် စားလဲ ခန့်မှန်းလို့ရတယ်။ Common failure: table နာမည် မှားရင် error ပြမယ်။
- `docker exec -it lab-pg psql -U postgres -c "SELECT indexname, pg_size_pretty(pg_relation_size(indexname::regclass)) FROM pg_indexes WHERE tablename='users';"` — users table ရဲ့ index တစ်ခုချင်း အရွယ်အစား ကြည့်တယ်။ Expected output: primary key index နဲ့ idx_users_email ရဲ့ size တွေ။ Index က table size ရဲ့ သိသာတဲ့ အပိုင်း ဖြစ်နေတာ မြင်ရမယ် — ဒါက index ရဲ့ တန်ဖိုးပဲ။ Common failure: quote တွေ မှားရင် syntax error — တစ်ကြောင်းလုံး သေချာ ကူးပါ။

Real life case — Sale day မှာ app server တွေ တိုးလိုက်တော့ DB က "too many connections" error ပေးပြီး site ကျသွားတယ်။ Query တွေ မြန်နေပေမယ့် connection ကုန်သွားတာ။ PgBouncer ထည့်ပြီး pool size ကို ၅၀ ထားလိုက်တော့ app server ဘယ်နှစ်လုံး တိုးတိုး DB connection က ၅၀ ပဲ ရှိတော့တယ်။

---

## Lesson 4 — Replication, Read Replicas and Sharding (Last Resort)

**Replication — data ကို server အများကြီးမှာ ကူးထားတာ။** **Primary** (leader) က write အကုန် လက်ခံတယ်၊ **replica** (follower) တွေက primary ရဲ့ ပြောင်းလဲမှုတွေကို လိုက်ကူးတယ်။ Week 20 မှာ အခြေခံ သင်ခဲ့ပြီးသား — ဒီ module မှာ နက်နက်နဲနဲ သွားမယ်။ Replica က read query တွေ ဖြေပေးနိုင်တယ် — ဒါကို **read replica** လို့ ခေါ်တယ်။ Read ကို replica တွေဆီ ခွဲပို့ရင် primary ရဲ့ ဝန် ကျသွားတယ်။

**Replication lag — replica က နောက်ကျနေတာ။** Primary မှာ write လုပ်ပြီး replica ကို ကူးဖို့ အချိန် အနည်းငယ် (မီလီစက္ကန့်ကနေ စက္ကန့်ချီ) ကြာတယ်။ User က profile ပြင်ပြီး ချက်ချင်း ပြန်ကြည့်ရင် replica က အဟောင်းကို ပြနိုင်တယ် — "ပြင်လိုက်တာ မပေါ်ဘူး" ဆိုတဲ့ ပြဿနာ။ ဒါကို **eventual consistency** လို့ ခေါ်တယ်။ ဖြေရှင်းနည်း — ကိုယ်တိုင် ပြင်ထားတာကို ချက်ချင်း ဖတ်ရမယ့် နေရာမှာ primary က ဖတ်ပါ၊ ကျန်တဲ့ read တွေကို replica က ဖတ်ပါ။ Lag ကို monitoring နဲ့ စောင့်ကြည့်ရတယ် — lag ကြီးလာရင် replica က မလိုက်နိုင်တော့ဘူး။

**Failover — primary ကျရင် replica က ဝင်ယူတာ။** Managed DB (AWS RDS Multi-AZ လို) က ဒါကို အလိုအလျောက် လုပ်ပေးတယ်။ ကိုယ်တိုင် ထိန်းရတဲ့ DB မှာ failover က ခက်ပြီး အမှားများတယ် (split-brain — primary နှစ်ခု ဖြစ်သွားတာ)။ ဒါကြောင့် production DB အတွက် managed service က တန်တယ် (Week 23 RDS ကို မှတ်မိလား)။ Replica က backup မဟုတ်ဘူး ဆိုတာလည်း မှတ်ထားပါ — primary မှာ data မှားဖျက်မိရင် replica မှာလည်း ဖျက်သွားတယ်။ Backup က သီးသန့် လိုတယ် (Week 13)။

**Sharding — data ကို ခွဲပြီး server အများကြီးမှာ သိမ်းတာ။** ဥပမာ user_id အလိုက် ခွဲတာ — user 1–1M က shard A, 1M–2M က shard B။ Write ဝန်ကို ခွဲလို့ရတယ်၊ data အရမ်းကြီးလာရင် ဒါက တစ်ခုတည်းသော နည်းလမ်း ဖြစ်လာတယ်။ ဒါပေမယ့် **complexity အရမ်းတက်တယ်** — shard တွေကို ဖြတ်ပြီး JOIN လုပ်လို့မရဘူး၊ shard တစ်ခုက ပြည့်သွားရင် ပြန်ခွဲရတာ (rebalancing) ခက်တယ်၊ transaction တွေ ပျက်တယ်။ **Sharding က နောက်ဆုံးနည်းလမ်းပဲ** — index, pooling, cache, replica, server အကြီးနဲ့ မရတော့မှ စဉ်းစားပါ။ Company အများစုက sharding မလိုဘဲ အများကြီး ကြီးလို့ရတယ်။

**Partitioning — sharding ရဲ့ ညီအစ်ကို အသေး။** Table တစ်ခုတည်းကို DB အတွင်းမှာပဲ အပိုင်းခွဲတာ (ဥပမာ လအလိုက် log table ခွဲတာ)။ Server တစ်ခုတည်းမှာပဲ ရှိသေးလို့ complexity နည်းတယ်၊ အဟောင်းပိုင်းကို ဖျက်ရတာ လွယ်တယ်။ Data ကြီးလာရင် sharding မတိုင်ခင် partitioning ကို အရင် စဉ်းစားပါ။

| Technique | Solves | Cost / complexity |
|---|---|---|
| Index | Slow queries | Low |
| Pooling | Too many connections | Low |
| Cache | Repeated reads | Medium (invalidation) |
| Read replica | Read load, HA | Medium (lag) |
| Sharding | Write load, huge data | Very high — last resort |

### Commands and Task Cards
```bash
docker exec -it lab-pg psql -U postgres -c "SELECT pg_is_in_recovery();"
docker exec -it lab-pg psql -U postgres -c "SHOW wal_level;"
docker exec -it lab-pg psql -U postgres -c "SELECT count(*) FROM users WHERE email LIKE 'user1%';"
docker exec -it lab-pg psql -U postgres -c "EXPLAIN ANALYZE SELECT count(*) FROM users WHERE email LIKE '%50000%';"
```
- `docker exec -it lab-pg psql -U postgres -c "SELECT pg_is_in_recovery();"` — ဒီ DB က primary လား replica လား စစ်တယ်။ Expected output: `f` (false) — primary ဖြစ်တယ်။ Replica မှာဆိုရင် `t` ပြမယ်။ Common failure: မရှိဘူး — read-only စစ်ဆေးမှုပဲ။ Production မှာ ဘယ် server က primary လဲ သိဖို့ အသုံးဝင်တယ်။
- `docker exec -it lab-pg psql -U postgres -c "SHOW wal_level;"` — Replication အတွက် လိုတဲ့ WAL (write-ahead log) အဆင့် ကြည့်တယ်။ Expected output: `replica` — replication လုပ်လို့ရတဲ့ အဆင့်။ WAL ဆိုတာ ပြောင်းလဲမှုတိုင်းကို အရင် ရေးတဲ့ မှတ်တမ်း — replica က ဒီ WAL ကို လိုက်ဖတ်ပြီး ကူးတာ။ Common failure: မရှိဘူး။
- `docker exec -it lab-pg psql -U postgres -c "SELECT count(*) FROM users WHERE email LIKE 'user1%';"` — Pattern နဲ့ ရှာတဲ့ query — email index က ဒါကို ကူညီမလား စဉ်းစားကြည့်ပါ။ Expected output: ဂဏန်းတစ်ခု (11111 လောက်)။ `user1%` လို အစက တူတဲ့ pattern က index သုံးလို့ရပေမယ့် `%user%` လို အလယ်က ရှာတာက index မသုံးနိုင်ဘူး။ Common failure: `%` က wildcard — quote အတွင်းမှာ ထားပါ။
- `docker exec -it lab-pg psql -U postgres -c "EXPLAIN ANALYZE SELECT count(*) FROM users WHERE email LIKE '%50000%';"` — အလယ်က ရှာတဲ့ pattern ရဲ့ plan ကြည့်တယ်။ Expected output: `Seq Scan` ပြန်ဖြစ်သွားတာ မြင်ရမယ် — index ရှိပေမယ့် ဒီ pattern ကို မကူညီနိုင်ဘူး။ ဒါက index ရဲ့ ကန့်သတ်ချက်ပဲ (ဖုန်းစာအုပ်မှာ နာမည် အလယ်စာလုံးနဲ့ ရှာလို့မရသလိုပဲ)။ Common failure: မရှိဘူး — ဒါက သင်ယူဖို့ စမ်းသပ်ချက်ပဲ။

Real life case — Social app တစ်ခုက user တိုးလာတော့ DB CPU 100% ဖြစ်တယ်။ အရင် index ပြင်တယ် (CPU 60% ကျ), pooling ထည့်တယ်, cache ထည့်တယ်, read replica ၂ ခု ထည့်တယ် — CPU 30% ဖြစ်သွားတယ်။ Sharding လုပ်စရာ မလိုလိုက်ဘူး။ အဆင့်လိုက် သွားတာက ပိုက်ဆံနဲ့ အချိန် သက်သာစေတယ်။

---

## Lesson 5 — Guided Lab: Make a Slow Query Fast

ဒီ lab မှာ **slow query တစ်ခုကို index နဲ့ မြန်အောင် ကိုယ်တိုင် လုပ်မယ်** — တိုင်း၊ ပြင်၊ ပြန်တိုင်း ဆိုတဲ့ လုပ်ငန်းစဉ် အပြည့်အစုံ။ Lab server မှာပဲ လုပ်ပါ။ Module 1–2 မှာ table ဆောက်ပြီး index ထည့်ခဲ့ပြီးသား — ဒီ module မှာ composite index နဲ့ write cost ကို ထပ်စမ်းမယ်။

အဆင့်တွေ — (၁) orders table အတု ဆောက် (user_id, amount, created_at) row ၃၀၀၀၀၀ ထည့်။ (၂) `WHERE user_id = 42 ORDER BY created_at` query ကို EXPLAIN ANALYZE နဲ့ တိုင်း — seq scan + sort မြင်ရမယ်။ (၃) Composite index (user_id, created_at) ဆောက်။ (၄) ပြန်တိုင်း — index scan ဖြစ်ပြီး sort ပျောက်သွားတာ ကြည့်။ (၅) Index size နဲ့ write အချိန် တိုင်းပြီး cost ကို မှတ်။ (၆) သန့်ရှင်းရေး + notes commit။

**Composite index က sort ကိုပါ ကူညီတယ်** ဆိုတာ သတိထားကြည့်ပါ — index ထဲမှာ (user_id, created_at) အစဉ်နဲ့ စီထားပြီးသားမို့ DB က ထပ်စီစရာ မလိုဘူး။ Plan မှာ `Sort` အဆင့် ပျောက်သွားတာ မြင်ရမယ်။ ဒါက index design ရဲ့ အနုပညာပဲ — query ပုံစံနဲ့ ကိုက်အောင် index ဆောက်တာ။

**Write cost ကို တိုင်းပါ** — index ရှိတဲ့ table ထဲ row ၁၀၀၀၀ ထပ်ထည့်ပြီး ကြာချိန် မှတ်ပါ၊ index ဖျက်ပြီး ထပ်ထည့်ပြီး နှိုင်းပါ။ ကွာခြားချက် သေးပေမယ့် မြင်ရမယ်။ ဒါက "index အများကြီး ထားရင် write နှေးတယ်" ဆိုတာရဲ့ လက်တွေ့ သက်သေပဲ။

ပြီးရင် **linux-notes repo ထဲ commit** — တိုင်းထားတဲ့ နံပါတ်တွေ (index မတိုင်ခင်/ပြီးနောက် ကြာချိန်), plan ကွာခြားချက်, scaling ladder ကို ကိုယ့်စကားနဲ့။ ဒါက interview ဇာတ်လမ်း ဖြစ်လာမယ် — "slow query ကို EXPLAIN ANALYZE နဲ့ ရှာပြီး composite index နဲ့ X ဆ မြန်အောင် လုပ်ဖူးတယ်"။

### Lab Steps Checklist
1. Create orders table, insert 300k fake rows
2. EXPLAIN ANALYZE the slow query (seq scan + sort)
3. Create composite index (user_id, created_at)
4. EXPLAIN ANALYZE again (index scan, no sort)
5. Measure index size + write cost
6. Clean up, commit notes with numbers

### Commands and Task Cards
```bash
docker exec -it lab-pg psql -U postgres -c "CREATE TABLE orders (id serial PRIMARY KEY, user_id int, amount int, created_at timestamptz); INSERT INTO orders (user_id, amount, created_at) SELECT (random()*1000)::int, (random()*10000)::int, now() - (random()*interval '365 days') FROM generate_series(1, 300000);"
docker exec -it lab-pg psql -U postgres -c "EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 42 ORDER BY created_at;"
docker exec -it lab-pg psql -U postgres -c "CREATE INDEX idx_orders_user_time ON orders (user_id, created_at);"
docker stop lab-pg && docker rm lab-pg
```
- `docker exec -it lab-pg psql -U postgres -c "CREATE TABLE orders (id serial PRIMARY KEY, user_id int, amount int, created_at timestamptz); INSERT INTO orders (user_id, amount, created_at) SELECT (random()*1000)::int, (random()*10000)::int, now() - (random()*interval '365 days') FROM generate_series(1, 300000);"` — orders table ဆောက်ပြီး data အတု row ၃၀၀၀၀၀ ထည့်တယ်။ Expected output: `CREATE TABLE` နဲ့ `INSERT 0 300000`။ ကြာချိန် စက္ကန့်အနည်းငယ်။ Common failure: lab VPS နှေးရင် row ကို 100000 လျှော့ပါ။ Production မှာ လုံးဝ မလုပ်ရ။
- `docker exec -it lab-pg psql -U postgres -c "EXPLAIN ANALYZE SELECT * FROM orders WHERE user_id = 42 ORDER BY created_at;"` — Slow query ကို တိုင်းတယ်။ Expected output: `Seq Scan` + `Sort` အဆင့်တွေ၊ ကြာချိန် ဆယ်ဂဏန်း မီလီစက္ကန့်။ နံပါတ်ကို မှတ်ထားပါ — နှိုင်းဖို့ လိုတယ်။ Common failure: user_id 42 က row မရှိရင် (random မို့) တခြား နံပါတ် စမ်းပါ — row အနည်းငယ် ရှိရမယ်။
- `docker exec -it lab-pg psql -U postgres -c "CREATE INDEX idx_orders_user_time ON orders (user_id, created_at);"` — Composite index ဆောက်တယ်။ Expected output: `CREATE INDEX`။ ပြီးရင် အပေါ်က EXPLAIN ANALYZE ကို ပြန်ရိုက်ပါ — `Index Scan using idx_orders_user_time` ဖြစ်ပြီး Sort အဆင့် ပျောက်သွားရမယ်၊ ကြာချိန် ၁ မီလီစက္ကန့်အောက် ကျသွားရမယ်။ Common failure: plan မပြောင်းရင် `ANALYZE orders;` run ပါ။
- `docker stop lab-pg && docker rm lab-pg` — Lab ပြီးရင် PostgreSQL container ရပ်/ဖျက်တယ်။ Expected output: `lab-pg` နှစ်ခါ။ ပြီးရင် တိုင်းထားတဲ့ နံပါတ်တွေကို linux-notes repo ထဲ commit + push လုပ်ပါ။ Common failure: container နာမည် မှားရင် `docker ps -a` စစ်ပါ။

Real life case — Lab မှာ ကိုယ်တိုင် တိုင်းထားတဲ့ နံပါတ်တွေက interview မှာ အဖိုးတန်တယ် — "index ထည့်ရင် မြန်တယ်" ဆိုတဲ့ စာအုပ်စကားထက် "200000 row မှာ seq scan 45ms ကနေ index scan 0.08ms ဖြစ်သွားတာ ကိုယ်တိုင် တိုင်းဖူးတယ်" ဆိုတာက ပိုယုံကြည်ရတယ်။

---

## Exam Cases
> Case: user တိုးလာပြီး DB CPU 100% ဖြစ်နေတယ်။ အစဉ်လိုက် ဘာတွေ လုပ်မလဲ။

Scaling ladder အတိုင်း စဉ်းစားပါ — အရင် တိုင်းပါ (pg_stat_statements နဲ့ ဘယ် query က ဝန် အများဆုံးလဲ), EXPLAIN ANALYZE နဲ့ plan ကြည့်, index ပြင်။ ပြီးရင် connection pooling, cache, server အကြီး, read replica အစဉ်လိုက်။ Sharding ကို ဘာကြောင့် နောက်ဆုံးထားရလဲ ရှင်းပြပါ။ တစ်ခုချင်းပြီးတိုင်း ပြန်တိုင်းဖို့ မမေ့ရ။

> Case: index ထည့်ပြီးပေမယ့် query က နှေးနေတုန်းပဲ။ ဘာဖြစ်နိုင်လဲ။

Planner က index သုံးရဲ့လား EXPLAIN နဲ့ စစ်ပါ — pattern က `%...%` လို index မသုံးနိုင်တာလား, row အများစု ပြန်ရလို့ seq scan က ပိုသက်သာနေတာလား, statistics ဟောင်းနေလို့ ANALYZE လိုတာလား စဉ်းစားပါ။ N+1 query ဖြစ်နေတာလား ဆိုတာကိုလည်း စစ်ပါ — index နဲ့ မဆိုင်တဲ့ ပြဿနာ ဖြစ်နိုင်တယ်။

> Case: read replica ထည့်ပြီးမှ user တွေက "profile ပြင်လိုက်တာ မပေါ်ဘူး" လို့ ပြောတယ်။ ဘာကြောင့်လဲ၊ ဘယ်လို ပြင်မလဲ။

Replication lag နဲ့ eventual consistency ကို စဉ်းစားပါ။ ကိုယ်တိုင် ပြင်ထားတာကို ချက်ချင်း ဖတ်တဲ့နေရာမှာ primary က ဖတ်ဖို့၊ ကျန်တဲ့ read ကို replica က ဖတ်ဖို့ စဉ်းစားပါ။ Lag monitoring နဲ့ alert ထားဖို့လည်း ပါပါစေ။

---

## Practice Tasks
- Query plan + တကယ့် ကြာချိန် ပြတဲ့ command အစ (hint: ANALYZE ပါရင် တကယ် run တယ်)
- Row တိုင်း ဖတ်တဲ့ scan ကို ခေါ်တဲ့ စကားလုံး (hint: sequential scan အတို)
- Email column မှာ index ဆောက်တဲ့ SQL (hint: CREATE INDEX နာမည် ON table (column))
- Connection မျှသုံးတဲ့ စနစ်ကို ခေါ်တဲ့ စကားလုံး (hint: PgBouncer က ဥပမာ)
- Read query တွေ ဖြေပေးတဲ့ replica ကို ခေါ်တဲ့ စကားလုံး (hint: primary က write ပဲ)
- Data ကို server အများကြီး ခွဲသိမ်းတာကို ခေါ်တဲ့ စကားလုံး (hint: နောက်ဆုံးနည်းလမ်း)
- Production table အကြီးမှာ lock မချဘဲ index ဆောက်တဲ့ နည်း (hint: CONCURRENTLY ထည့်ပါ)

## Review Questions
- Seq scan ဆိုတာ?
- Index ရဲ့ အားနည်းချက်က?
- EXPLAIN နဲ့ EXPLAIN ANALYZE ကွာခြားချက်က?
- N+1 query ပြဿနာ ဆိုတာ?
- အရင် ပြင်ရမယ့် query က?
- "Too many connections" error ရဲ့ အဖြေက?
- Pool size ကြီးတိုင်း ကောင်းလား?
- Replication lag က ဘာပြဿနာ ဖြစ်စေလဲ?
- Sharding ကို ဘယ်အချိန် လုပ်သင့်လဲ?
- Replica က backup လား?
- Composite index (user_id, created_at) က ဘာကို ကူညီလဲ?
- Slow query ပြင်တဲ့ မှန်တဲ့ အစဉ်က?

---

## Cheat Sheet
```bash
EXPLAIN ANALYZE SELECT ...   # plan + တကယ့် ကြာချိန်
CREATE INDEX idx ON table (column);   # index ဆောက်
CREATE INDEX CONCURRENTLY ...   # production မှာ lock မချ
pg_stat_statements   # ဘယ် query က ဝန် အများဆုံးလဲ
SHOW max_connections;   # connection ကန့်သတ်ချက်
SELECT count(*) FROM pg_stat_activity;   # connection အရေအတွက်
\d table   # table + index စာရင်း
docker stop lab-pg && docker rm lab-pg   # lab သန့်ရှင်းရေး
```
- Index = မာတိကာ — ရှာတာ မြန်တယ်၊ write နှေးတယ်၊ disk စားတယ်
- မတိုင်းဘဲ မပြင်ရ — EXPLAIN ANALYZE က အမှန်ဆုံး အဖြေ
- Scaling ladder: index → pooling → cache → bigger server → replica → sharding (နောက်ဆုံး)
- Replica က backup မဟုတ်၊ lag က eventual consistency ဖြစ်စေတယ်

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Data Systems in Depth — Storage, CAP and Scale](#/deep/data-systems)** — Database ရွေးတာက B-Tree vs LSM လို storage mechanism ကနေ စဉ်းစားရတယ်။ Scale ကိစ္စတိုင်းကို ဂဏန်းနဲ့ တွက်ကြည့်တဲ့ အလေ့အကျင့်က senior နဲ့ junior ကွာခြားချက်ပါ။
