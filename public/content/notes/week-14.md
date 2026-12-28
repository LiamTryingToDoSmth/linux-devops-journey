# Week 14 Notes — Database Basics + Secrets
29 Mar–4 Apr 2027 · Docker & Automation

## Goal
App တိုင်းရဲ့ နောက်မှာ database ရှိတယ်။ အပတ်ကုန်ရင် — ✅ DB ဆောက်၊ query ရေးတတ်၊ ✅ user permission ခွဲတတ်၊ ✅ secrets လုံခြုံအောင် ထား။

> ⚠️ Safety rule — **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ Lab password က သီးသန့် ဖြစ်ရမယ် — production secret ကို lab မှာ လုံးဝ မသုံးရ၊ secret ကို chat/AI ကို မပြရ (`xxx` လို့ mask လုပ်ပါ)။

---

## Lesson 1 — PostgreSQL: Install, First Database, First User

### Theory: What a Database Is
**Database** က data ကို စနစ်တကျ သိမ်းပြီး မြန်မြန် ရှာ/ပြင်/ဖျက်နိုင်အောင် လုပ်ပေးတဲ့ program။ **PostgreSQL** (Postgres) နဲ့ **MariaDB/MySQL** က အသုံးအများဆုံး နှစ်ခု — ဒီအပတ်မှာ PostgreSQL သင်မယ်၊ အယူအဆတွေက MariaDB မှာလည်း အတူတူပဲ။

| အရာ | အဓိပ္ပာယ် |
|---|---|
| **Table** | စာရင်းဇယား (ဥပမာ users) |
| **Row** | မှတ်တမ်းတစ်ခု (user တစ်ယောက်) |
| **Column** | အချက်အလက် အမျိုးအစား တစ်ခု (name, email) |

### Theory: The postgres Admin User
PostgreSQL က `postgres` ဆိုတဲ့ system user နဲ့ run ပြီး အဲဒီ user က database admin (**superuser**) ပဲ။ Admin အဖြစ် ဝင်ဖို့က `sudo -u postgres psql` — `psql` က command-line tool။ Local socket ကနေ peer authentication နဲ့ ဝင်တာမို့ password မေးစရာ မလိုဘူး။

> App ကို `postgres` superuser နဲ့ **လုံးဝ မချိတ်ရ**။ App အတွက် သီးသန့် user ဆောက်ပြီး သူ့ database တစ်ခုတည်းကိုပဲ အခွင့်ပေးပါ (**least privilege**)။ App ထိခိုက်ရင်တောင် သူ့ database တစ်ခုတည်းပဲ ထိမယ်။

### Commands: Install and Create
```bash
sudo apt update && sudo apt install postgresql -y
systemctl status postgresql
sudo -u postgres psql
```
psql ထဲမှာ —
```sql
CREATE DATABASE myapp;
CREATE USER myapp_user WITH PASSWORD 'change-me-example';
\l      -- database စာရင်း
\du     -- user စာရင်း
\q      -- ထွက်
```
- SQL command တိုင်းက **semicolon (;) နဲ့ ဆုံးရမယ်** — မေ့ရင် psql က ဆက်စောင့်နေမယ်၊ `;` ရိုက်ပြီး Enter နှိပ်ပါ။
- Backslash command (`\l`, `\du`, `\q`) တွေက psql ရဲ့ ကိုယ်ပိုင် command၊ SQL မဟုတ်ဘူး။
- `'change-me-example'` က ဥပမာပဲ — တကယ့် password ကို ခန့်မှန်းရခက်အောင် လုပ်ပြီး secret အဖြစ် ထားပါ (Lesson 4)။
- PostgreSQL က RAM စားတယ် — lab ပြီးရင် `sudo systemctl stop postgresql` နဲ့ ရပ်ထားလို့ရတယ်။

Real life case — app က database ကို superuser နဲ့ ချိတ်ထားတယ်။ SQL injection အားနည်းချက် ရှိတော့ attacker က database အကုန်လုံး ဖျက်ပစ်နိုင်တယ်။ App user သီးသန့် ခွဲထားခဲ့ရင် ထိခိုက်မှုက app တစ်ခုတည်းမှာပဲ ကန့်သတ်နေမှာ။ Least privilege က ထိခိုက်မှု ကန့်သတ်တဲ့ နံရံပဲ။

---

## Lesson 2 — Basic SQL: Tables, INSERT, SELECT

### Theory: Creating a Table
```sql
CREATE TABLE users (id SERIAL PRIMARY KEY, name TEXT, email TEXT);
```
- `id SERIAL PRIMARY KEY` — အလိုအလျောက် တိုးတဲ့ မှတ်ပုံတင်နံပါတ်၊ row တိုင်းမှာ ထူးခြားရမယ်။
- Type တွေ — `TEXT` စာသား၊ `INTEGER` ကိန်းပြည့်၊ `BOOLEAN` true/false၊ `TIMESTAMP` အချိန်။ Type မှန်အောင် ရွေးတာက data အမှား ကာကွယ်တယ်။

### Theory: INSERT and SELECT
```sql
INSERT INTO users (name, email) VALUES ('Aung Aung', 'aung@example.com');
SELECT * FROM users;
SELECT name, email FROM users WHERE id = 1;
SELECT * FROM users ORDER BY id DESC LIMIT 10;
```
- id ကို မထည့်ဘူး — SERIAL က အလိုအလျောက် ပေးတယ်။ စာသားကို single quote (') နဲ့ ဝိုင်းရတယ်။
- `*` = column အကုန်။ **WHERE က စစ်ထုတ်တဲ့ အပိုင်း** — မပါရင် row အကုန် ပြန်လာမယ်။
- `INSERT 0 1` = row ၁ ခု ထည့်ပြီးပြီ။ Table မရှိရင် `relation does not exist` — `\dt` နဲ့ table စာရင်း စစ်။

### Theory: UPDATE and DELETE — Handle With Care
```sql
UPDATE users SET email = 'new@example.com' WHERE id = 1;
DELETE FROM users WHERE id = 1;
```
> ⚠️ **WHERE မေ့ရင် row အကုန်လုံး ပြောင်း/ပျောက်သွားမယ်။** စည်းကမ်း — UPDATE/DELETE မလုပ်ခင် တူညီတဲ့ WHERE နဲ့ **SELECT အရင် run** ပြီး ဘယ် row တွေ ထိမလဲ ကြည့်ပါ။ ပြီးတော့ backup ရှိလား စစ်ပါ (Week 13)။

### Theory: SQL Injection in One Paragraph
App code က database ကို SQL မေးခွန်းတွေ ပို့နေတာ။ User input ကို SQL ထဲ တိုက်ရိုက် ဆက်ထည့်ရင် **SQL injection** ဖြစ်တယ် — attacker က input ထဲမှာ SQL code ထည့်ပြီး data ခိုးတာ/ဖျက်တာ လုပ်နိုင်တယ်။ မှန်တဲ့နည်းက parameterized query (app framework တွေက လုပ်ပေးတယ်) — အခုအဆင့်မှာ အယူအဆကို သိထားရင် လုံလောက်ပြီ။

Real life case — admin က `DELETE FROM users;` လို့ WHERE မပါဘဲ run မိတယ် (တစ်ယောက်တည်း ဖျက်ချင်တာ)။ User အကုန် ပျောက်သွားတယ်။ SELECT နဲ့ အရင် စမ်းခဲ့ရင် ဒါ မဖြစ်ဘူး။ **WHERE က အသက်ပဲ။**

---

## Lesson 3 — Permissions and Connecting an App Safely

### Theory: GRANT
User ဆောက်ပြီးရုံနဲ့ database ကို သုံးလို့ မရသေးဘူး — အခွင့်ပေးရတယ်။
```sql
GRANT ALL PRIVILEGES ON DATABASE myapp TO myapp_user;
GRANT ALL ON ALL TABLES IN SCHEMA public TO myapp_user;
```
အခွင့် မပေးထားရင် app က `permission denied` ပြမယ် — bug မဟုတ်ဘူး၊ လုံခြုံရေး အလုပ်လုပ်နေတာ။

### Theory: Connection Strings Are Secrets
App က connection string ပုံစံနဲ့ ချိတ်တယ် —
```
postgresql://myapp_user:PASSWORD@localhost:5432/myapp
```
Password ပါလို့ **secret** ပဲ — code ထဲ တိုက်ရိုက် မရေးရ၊ env variable ကနေ ဖတ်ရမယ် (Lesson 4)။ App နဲ့ DB က server တစ်လုံးတည်းမှာ ဆိုရင် host က `localhost` ပဲ။

### Theory: Never Expose the Database
> ⚠️ PostgreSQL port 5432 ကို internet ဘက် **လုံးဝ မဖွင့်ရ**။ Bot တွေက password ခန့်မှန်းပြီး ဝင်ဖို့ ကြိုးစားမယ်။ Default က localhost မှာပဲ နားထောင်တယ် — မပြောင်းပါနဲ့။ အဝေးက ကြည့်ချင်ရင် SSH tunnel သုံးပါ (Week 13 လိုပဲ)။

**pg_hba.conf** က ဘယ်သူ ဘယ်ကနေ ဘယ်လို ဝင်လို့ရလဲ သတ်မှတ်တဲ့ file။ `peer` က system user နာမည်နဲ့ တိုက်စစ်တာ၊ `scram-sha-256` က password စစ်တာ။ `trust` (password မစစ်ဘဲ ဝင်ခွင့်ပေး) ကို **လုံးဝ မထားရ**။ ပြင်ပြီးရင် `sudo systemctl reload postgresql`။

### Commands: Verify and Back Up
```bash
ss -tlnp | grep 5432                 # 127.0.0.1:5432 ဆိုရင် လုံခြုံ
psql -h localhost -U myapp_user -d myapp   # app user အဖြစ် ဝင်စမ်း
sudo -u postgres pg_dump myapp > ~/myapp-backup-2027-03-29.sql   # DB backup
```
Connection ပြဿနာ စစ်နည်း အစဉ်လိုက် — ၁) service run နေလား၊ ၂) port နားထောင်နေလား၊ ၃) user/password မှန်လား (psql နဲ့ ဝင်စမ်း)၊ ၄) GRANT ပေးထားလား။ Error ကို သေချာ ဖတ်ပါ — `password authentication failed` / `permission denied` / `connection refused` က အကြောင်းရင်း မတူဘူး။

Real life case — developer က လွယ်အောင် port 5432 ကို internet ဘက် ဖွင့်ပြီး password အားနည်းတာ ထားတယ်။ ရက်ပိုင်းအတွင်း bot က ဝင်ပြီး data အကုန် ဖျက်ပြီး ransom note ထားခဲ့တယ်။ **Database က localhost မှာပဲ ရှိရမယ်** — ညှိနှိုင်းလို့မရတဲ့ စည်းကမ်း။

---

## Lesson 4 — Secrets: Passwords, Env Variables and Git

### Theory: The Three Rules
**Secret** ဆိုတာ password/API key/token/private key စတဲ့ သိသွားရင် အန္တရာယ်ရှိတဲ့ အချက်အလက်။
1. Code ထဲ တိုက်ရိုက် မရေးရ။
2. **Git ထဲ လုံးဝ မထည့်ရ** — public repo ဆိုရင် ကမ္ဘာတစ်ခုလုံး မြင်ရတယ်၊ private ဆိုရင်တောင် history ထဲမှာ ထာဝရ ကျန်နေတယ်။
3. လိုတဲ့သူပဲ သိရမယ် — chat/email နဲ့ မပို့ရ၊ AI ကိုတောင် မပြရ၊ `xxx` လို့ mask လုပ်ပါ။

### Theory: The .env Pattern
Server ပေါ်မှာ `.env` file ဆောက်ပြီး ရေးထားတယ် (xxx က mask) —
```
DATABASE_URL=postgresql://myapp_user:xxx@localhost:5432/myapp
```
- `.env` ကို `chmod 600` လုပ်ပြီး ပိုင်ရှင်ပဲ ဖတ်လို့ရအောင် ထား (Week 4)။
- Repo ထဲမှာ `.env.example` (password မပါတဲ့ ပုံစံ) ပဲ ထည့်ပါ။
- `.env` ကို `.gitignore` ထဲ ထည့်ထားပါ — project စစချင်း ပထမဆုံး လုပ်ရမယ့် အရာထဲမှာ ပါတယ်။

> ⚠️ File ကို **commit လုပ်ပြီးမှ** gitignore ထည့်ရင် အလုပ်မလုပ်ဘူး (history ထဲ ရောက်သွားပြီ)။ `git status` မှာ `.env` ပေါ်နေရင် တန်းရပ်ပြီး gitignore အရင် ပြင်ပါ။

### Theory: When a Secret Leaks
GitHub public repo ထဲ password တင်မိသွားရင် —
1. **Password ကို ချက်ချင်း rotate** (အသစ် ပြောင်း၊ အဟောင်းကို အသုံးမဝင်အောင် လုပ်) — **အရင်ဆုံး ဒါ**။
2. App config မှာ အသစ် ထည့်။
3. ပြီးမှ repo ကနေ ရှင်း။
4. Log တွေမှာ အလွဲသုံးထားတာ ရှိလား စစ်။

File ဖျက်ရုံနဲ့ မလုံလောက်ဘူး — history ထဲမှာ ကျန်နေတယ်၊ bot တွေက public repo တွေကို စက္ကန့်ပိုင်းအတွင်း scan လုပ်ပြီး secret ရှာနေတယ်။ **Rotate က အရင်၊ ရှင်းတာက နောက်။**

### Commands: Generate, Ignore, Protect, Check
```bash
openssl rand -base64 24        # random password ထုတ် (password manager ထဲ သိမ်း)
echo '.env' >> .gitignore      # ကိုယ့်စက် project folder မှာ
chmod 600 .env                 # server ပေါ်မှာ ပိုင်ရှင်ပဲ ဖတ်/ရေး
git status                     # commit မလုပ်ခင် .env ပေါ်နေလား စစ်
```
- Password ကို လူ ခန့်မှန်းတဲ့ စကားလုံး မသုံးဘဲ random string သုံးပါ။ Service တစ်ခုချင်းစီအတွက် သီးသန့်။
- `.env` ပေါ်နေရင် `git rm --cached .env` လိုနိုင်တယ်၊ password rotate ကိုလည်း စဉ်းစားပါ။

Real life case — DB password ပါတဲ့ config file ကို GitHub public repo ထဲ တင်မိတယ်။ မိနစ်ပိုင်းအတွင်း bot က တွေ့ပြီး database ထဲ ဝင်သွားတယ်။ File ချက်ချင်း ဖျက်လိုက်ပေမယ့် history ထဲမှာ ကျန်နေပြီး bot က ကူးယူပြီးသား။ Rotate ချက်ချင်း လုပ်ခဲ့ရင် ထိခိုက်မှု နည်းမှာ။

---

## Lesson 5 — Guided Lab: Database, App User and a Safe .env
**Lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ။** Lab password က `openssl rand -base64 24` နဲ့ ထုတ်ပြီး password manager ထဲ သိမ်းပါ — production password လုံးဝ မသုံးရ။

### Step 1 — Install and Create
```bash
ssh root@203.0.113.10   # ဥပမာ IP
hostname                # lab ဟုတ်လား အတည်ပြု
sudo apt update && sudo apt install postgresql -y
sudo -u postgres psql
```
```sql
CREATE DATABASE myapp;
CREATE USER myapp_user WITH PASSWORD 'xxx';   -- တကယ့် lab password ကို ကိုယ်ပဲ ထည့်ပါ
GRANT ALL PRIVILEGES ON DATABASE myapp TO myapp_user;
\c myapp
CREATE TABLE users (id SERIAL PRIMARY KEY, name TEXT, email TEXT);
GRANT ALL ON ALL TABLES IN SCHEMA public TO myapp_user;
INSERT INTO users (name, email) VALUES ('Aung Aung', 'aung@example.com');
SELECT * FROM users;
\q
```

### Step 2 — Connect as the App User and Verify Safety
```bash
psql -h localhost -U myapp_user -d myapp   # password နဲ့ ဝင်စမ်း၊ SELECT စမ်း၊ \q ထွက်
ss -tlnp | grep 5432                       # 127.0.0.1 ပဲ ဖြစ်ရမယ်
```
App user က တခြား database ကို ဝင်လို့မရတာ စမ်းကြည့်ပါ — least privilege အလုပ်လုပ်လား။

### Step 3 — Create a Safe .env
```bash
nano .env        # DATABASE_URL=postgresql://myapp_user:xxx@localhost:5432/myapp
chmod 600 .env
ls -l .env       # -rw------- ဖြစ်ရမယ်
```
ကိုယ့်စက် project တစ်ခုမှာ `.gitignore` ထဲ `.env` ထည့်ပြီး `git status` မှာ မပေါ်တာ အတည်ပြုပါ။

### Step 4 — Back Up and Stop
```bash
sudo -u postgres pg_dump myapp > ~/myapp-backup-2027-03-29.sql
ls -lh ~/myapp-backup-2027-03-29.sql
sudo systemctl stop postgresql   # RAM ပြန်လွှတ် (နောက်အပတ် Docker အတွက်)
```

### Step 5 — Commit Notes (Masked)
မှတ်တမ်းကို linux-notes repo ထဲ ရေးပြီး commit + push လုပ်ပါ — **password ကို လုံးဝ မရေးရ**၊ `xxx` လို့ mask လုပ်ပါ။
```bash
git add .
git commit -m "week 14 database and secrets notes"
git push
```

---

## Exam Cases
> Case 1: DB password ကို GitHub public repo ထဲ တင်မိသွားတယ်။ အခု ဘာလုပ်ရမလဲ။

File ဖျက်ရုံ လုံလောက်လား၊ Git history မှာ ဘာကျန်နေလဲ စဉ်းစားပါ။ Bot တွေ ဘယ်လောက် မြန်မြန် scan လုပ်လဲ စဉ်းစားပါ။ Rotate → config အသစ် → repo ရှင်း → log စစ် ဆိုတဲ့ အစဉ်ကို ရှင်းပြပါ။

> Case 2: app က database ချိတ်မရဘူး၊ error က permission denied ပြတယ်။ ဘာတွေ အစဉ်လိုက် စစ်မလဲ။

Service run နေလား၊ port နားထောင်နေလား၊ user/password မှန်လား၊ GRANT ပေးထားလား ဆိုတဲ့ အစဉ်ကို စဉ်းစားပါ။ Error အမျိုးအစားအလိုက် အကြောင်းရင်း ကွာခြားပုံ စဉ်းစားပါ။

> Case 3: WHERE မေ့ပြီး DELETE run မိလို့ user data အကုန် ပျောက်သွားတယ်။ ပြန်ဆယ်နည်း နဲ့ နောက်မဖြစ်အောင် ကာကွယ်နည်း ပြောပါ။

pg_dump backup ရှိလား၊ restore ဘယ်လို လုပ်မလဲ စဉ်းစားပါ။ SELECT အရင် စမ်းတဲ့ စည်းကမ်း၊ backup အကြိမ်ရေ၊ app user အခွင့် ကန့်သတ်တာတို့ကို စဉ်းစားပါ။

---

## Cheat Sheet
```bash
sudo apt install postgresql -y           # PostgreSQL တင် (lab မှာ)
sudo -u postgres psql                    # admin အဖြစ် psql ဝင်
CREATE DATABASE myapp;                   # database ဆောက်
CREATE USER myapp_user WITH PASSWORD 'xxx';   # app user ဆောက် (xxx = mask)
GRANT ALL PRIVILEGES ON DATABASE myapp TO myapp_user;   # အခွင့်ပေး
\c myapp                                 # database ပြောင်းဝင်
CREATE TABLE users (id SERIAL PRIMARY KEY, name TEXT, email TEXT);
INSERT INTO users (name, email) VALUES ('Aung Aung', 'aung@example.com');
SELECT * FROM users;                     # row အကုန် ပြပါ
SELECT name, email FROM users WHERE id = 1;
UPDATE users SET email = 'new@example.com' WHERE id = 1;   # WHERE မမေ့ရ!
DELETE FROM users WHERE id = 1;          # WHERE မမေ့ရ!
ss -tlnp | grep 5432                     # DB က localhost ပဲလား စစ်
psql -h localhost -U myapp_user -d myapp # app user အဖြစ် ဝင်စမ်း
sudo -u postgres pg_dump myapp > ~/myapp-backup-2027-03-29.sql   # DB backup
openssl rand -base64 24                  # random password ထုတ်
chmod 600 .env                           # .env ကို ပိုင်ရှင်ပဲ ဖတ်/ရေး
echo '.env' >> .gitignore                # .env ကို Git မတင်အောင်
```
- App user သီးသန့် ခွဲ — superuser နဲ့ app မချိတ်ရ (least privilege)
- **WHERE က အသက်** — UPDATE/DELETE မလုပ်ခင် SELECT နဲ့ အရင် စမ်း
- DB port ကို internet ဘက် လုံးဝ မဖွင့်ရ — localhost ပဲ
- Secret ကို Git ထဲ လုံးဝ မထည့်ရ — .env + chmod 600 + .gitignore
- Leak ဖြစ်ရင် **rotate အရင်**၊ ရှင်းတာ နောက်

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Software Design — Coupling, Layers and Quality](#/deep/software-design)** — Advanced ဆိုတာ framework အသစ်မဟုတ်ဘူး — coupling နည်းအောင်၊ cohesion မြင့်အောင် design လုပ်နိုင်တာပါ။ ဒီအပတ် ဆောက်တာတွေကို အဲဒီမျက်လုံးနဲ့ ပြန်ကြည့်ပါ။
- **[Data Systems in Depth — Storage, CAP and Scale](#/deep/data-systems)** — Database ရွေးတာက B-Tree vs LSM လို storage mechanism ကနေ စဉ်းစားရတယ်။ Scale ကိစ္စတိုင်းကို ဂဏန်းနဲ့ တွက်ကြည့်တဲ့ အလေ့အကျင့်က senior နဲ့ junior ကွာခြားချက်ပါ။
