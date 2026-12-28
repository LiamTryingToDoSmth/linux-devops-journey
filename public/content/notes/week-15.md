# Week 15 Notes — Docker Basics
5–11 Apr 2027 · Docker & Automation

## Goal
App ကို container ထဲထည့်ပြီး ဘယ်နေရာမှာမဆို run လို့ရအောင် သင်မယ်။ အပတ်ကုန်ရင် — ✅ container run/ရပ်/ကြည့် တတ်၊ ✅ volume/port ရှင်းပြတတ်၊ ✅ compose file ရေးတတ်။

> ⚠️ Safety rule — **lab server ($1/month lab VPS) မှာပဲ** လုပ်ပါ။ RAM နည်းလို့ `nginx:alpine` လို ပေါ့တဲ့ image ပဲ သုံးပါ။ Database port ကို public လုံးဝ မဖွင့်ရ။

---

## Lesson 1 — Image vs Container: Your First Docker Run

### Theory: What Docker Solves
**Docker** က app နဲ့ သူလိုအပ်တဲ့ library/config အကုန်လုံးကို **container** ဆိုတဲ့ သီးသန့်အထုပ်ထဲ ထည့်ပြီး ဘယ် server မှာမဆို အတူတူ run လို့ရအောင် လုပ်ပေးတယ်။ "ကိုယ့်စက်မှာတော့ ရတယ်၊ server မှာ မရဘူး" ဆိုတဲ့ ပြဿနာကို ဖြေရှင်းတာပဲ။

VM နဲ့ မတူဘူး — VM က OS တစ်ခုလုံး အသစ်တင်တာ (လေးတယ်)၊ container က host ရဲ့ kernel ကိုပဲ မျှသုံးပြီး process ကို သီးသန့် ခွဲထားတာ (ပေါ့တယ်၊ စက္ကန့်ပိုင်းနဲ့ စတယ်)။ Container ဆိုတာ အထူးခွဲထားတဲ့ process တစ်ခုပဲ (Week 5)။

### Theory: Image vs Container
| အရာ | အဓိပ္ပာယ် |
|---|---|
| **Image** | ပုံစံခွက် (template) — program file လိုမျိုး |
| **Container** | အဲဒီပုံစံခွက်ကနေ run နေတဲ့ အကောင် — process လိုမျိုး |

Image တစ်ခုကနေ container အများကြီး run လို့ရတယ်။ Image နာမည်မှာ tag ပါတယ် — `nginx:alpine` (alpine = သေးငယ်တဲ့ version)။ Tag မပါရင် `latest` လို့ ယူဆတယ် — production မှာ version အတိအကျ သတ်မှတ်တာ ပိုကောင်းတယ် (latest က ပြောင်းသွားနိုင်လို့)။

### Theory: Installing Docker (Lab Server)
```bash
sudo apt update && sudo apt install docker.io -y
sudo systemctl enable --now docker
docker run hello-world
docker images
docker ps -a
```
- `docker` command ကို sudo မပါဘဲ သုံးချင်ရင် `sudo usermod -aG docker $USER` ပြီးရင် logout/login ပြန်လုပ်ရမယ်။ Lab မှာ root ဆိုရင် တန်းသုံးလို့ရတယ်။
- ⚠️ **Docker group ထဲက user က root နဲ့ အတူတူလောက် အခွင့်ရှိတယ်** (container ကနေ host ကို ဝင်လို့ရလို့) — ယုံကြည်ရတဲ့သူပဲ ထည့်ပါ။
- `permission denied` ဆိုရင် group ထဲ မပါသေးတာ။ `Cannot connect to the Docker daemon` ဆိုရင် service မစသေးတာ။
- Image တွေ disk စားတယ် — `docker system df` နဲ့ စစ်၊ `docker image prune` နဲ့ ရှင်း။ Lab မလုပ်ခင် `free -h` + `df -h` အရင် စစ်။

Real life case — app ကို ကိုယ့်စက်မှာ စမ်းပြီး server ပေါ် တင်တော့ library version မတူလို့ မရဘူး။ Docker နဲ့ ထုပ်ပိုးထားရင် နှစ်နေရာလုံးမှာ အတူတူ run တယ်။ n8n၊ Uptime Kuma လို tool အများစုက Docker နဲ့ တင်ဖို့ ညွှန်းထားတာ ဒါကြောင့်ပဲ။

---

## Lesson 2 — Running Containers: run, logs, exec, stop

### Theory: Detached, Named, Restartable
```bash
docker run -d --name web nginx:alpine
docker ps
docker logs web
docker logs -f web          # live လိုက်ကြည့် (Ctrl+C နဲ့ ထွက်)
docker exec -it web sh      # container ထဲ shell ဝင် (exit နဲ့ ထွက်)
docker stop web
docker start web
docker rm web               # ရပ်ပြီးမှ ဖျက်လို့ရ (rm -f က အတင်း ဖျက်)
docker stats                # CPU/RAM live (top လိုပဲ)
```
- `-d` = detached (background မှာ run၊ terminal ပြန်ရ)။ `--name` ပေးတာ စီမံရလွယ်တယ်။
- `name is already in use` ဆိုရင် အဟောင်း ဖျက်ပါ (`docker rm web`) ဒါမှမဟုတ် နာမည် ပြောင်းပါ။
- Alpine image မှာ bash မပါတတ်လို့ `sh` သုံးတယ်။
- Container အထဲမှာ ပြင်တာတွေက container ဖျက်ရင် **ပျောက်သွားမယ်** — data အတွက် volume သုံးရတယ် (Lesson 3)။

### Theory: Logs First, Always
Container ရပ်သွားရင် ပထမဆုံး လုပ်ရမှာက `docker logs` ကြည့်တာ — error အကြောင်းရင်းက အဲဒီမှာ ရှိတယ်။ `docker ps -a` မှာ STATUS က `Exited` ဆိုရင် ရပ်သွားတာ။

### Theory: Restart Policy and Resource Limits
- `--restart unless-stopped` — server reboot လုပ်ရင်တောင် container အလိုအလျောက် ပြန်တက်တယ်။ Production app တွေအတွက် မရှိမဖြစ် (systemd service လိုပဲ)။
- `--memory=256m` — RAM ကန့်သတ်ထားရင် container တစ်ခုက RAM အကုန် စားပစ်တာ ကာကွယ်တယ်။ RAM နည်းတဲ့ lab မှာ အသုံးဝင်တယ်။
- `docker stop` က SIGTERM ပို့တာ (Week 5) — app က မတုံ့ပြန်ရင် ၁၀ စက္ကန့်ကြာရင် Docker က အတင်း သတ်ပစ်တယ်။

Real life case — container က စပြီး ချက်ချင်း ရပ်သွားတယ်၊ `docker ps` မှာ မမြင်ရဘူး။ `docker ps -a` မှာ Exited၊ `docker logs` ကြည့်တော့ config file မတွေ့တဲ့ error။ **Container ပြဿနာတိုင်းရဲ့ ပထမအဆင့်က logs ပဲ။**

---

## Lesson 3 — Ports and Volumes: Reaching In, Keeping Data

### Theory: Port Mapping
Container က သီးသန့် network ထဲမှာ ရှိလို့ အပြင်ကနေ တိုက်ရိုက် မရောက်ဘူး။ `-p 8080:80` ဆိုရင် host port 8080 ကို container port 80 ဆီ ချိတ်ပေးတယ်။

> အစဉ်က **host:container** — ပြောင်းပြန် မှတ်မိတာ အဖြစ်များတယ်။ Host port က လွတ်နေရမယ် — တခြား service သုံးနေရင် `port is already allocated` error ပြမယ်။

```bash
docker run -d --name web -p 8080:80 nginx:alpine
curl http://localhost:8080     # Welcome to nginx! ရရမယ်
```
`Connection refused` ဆိုရင် container မစသေးတာ ဒါမှမဟုတ် port mapping မှားတာ — `docker ps` မှာ PORTS column စစ်ပါ။

> ⚠️ **Port mapping က firewall ကို ကျော်တတ်တယ်** — `-p 8080:80` လုပ်လိုက်ရင် အဲဒီ port က internet ဘက် ဖွင့်သွားနိုင်တယ်။ Localhost ပဲ ဖွင့်ချင်ရင် `-p 127.0.0.1:8080:80` လို့ ရေးပါ။ Database container ဆိုရင် port ကို public လုံးဝ မဖွင့်ရ (Week 14 စည်းကမ်း)။

### Theory: Volumes — Data That Survives
Container ထဲက file တွေက container ဖျက်လိုက်ရင် ပျောက်သွားတယ်။ **Volume** က container အပြင်မှာ data သိမ်းတဲ့နေရာ — container ဖျက်ပြီး အသစ် run ရင်တောင် data ကျန်တယ်။

| အမျိုးအစား | ပုံစံ | ဘယ်အခါ သုံး |
|---|---|---|
| **Named volume** | `-v mydata:/data` | Database/app data (Docker က စီမံပေးတယ်) |
| **Bind mount** | `-v /home/user/site:/usr/share/nginx/html` | ကိုယ်ပြင်နေတဲ့ config/static file |

```bash
docker volume create mydata
docker run -d --name app -v mydata:/data nginx:alpine
docker volume ls
```
- Bind mount မှာ host path က absolute ဖြစ်ရမယ်။ Folder မရှိရင် Docker က ဆောက်ပေးတယ် (root ပိုင်ရှင်နဲ့ ဖြစ်သွားတတ်လို့ permission သတိထား)။
- Container အတွင်း path က app က တကယ် သုံးတဲ့နေရာ ဖြစ်ရမယ် — app documentation မှာ data path စစ်ပါ။
- Volume က `docker volume rm` နဲ့ သီးသန့် ဖျက်မှ ပျောက်တယ်။ Backup လုပ်ရင် volume data ကိုပါ ထည့်ရမယ်။

> စည်းကမ်း — **data ရှိတဲ့ container တိုင်းမှာ volume ပါရမယ်**။ Run မလုပ်ခင် "ဒီ container ဖျက်ရင် ဘာပျောက်မလဲ" လို့ အမြဲ မေးပါ။ **Container က ယာယီ၊ volume က အမြဲ။**

Real life case — n8n ကို Docker နဲ့ တင်ပြီး workflow တွေ အများကြီး ဆောက်ထားတယ်၊ volume မပါဘူး။ Container update လုပ်လိုက်တော့ workflow အကုန် ပျောက်သွားတယ်။ Volume ပါခဲ့ရင် ကျန်နေမှာ။

---

## Lesson 4 — Docker Compose: Many Services, One File

### Theory: One File for Everything
Container အများကြီး (app + database + nginx) ကို `docker run` အရှည်ကြီးတွေနဲ့ တစ်ခုချင်း run ရတာ ခက်ပြီး မေ့လွယ်တယ်။ **Docker Compose** က service အကုန်လုံးကို `compose.yaml` file တစ်ခုထဲမှာ ရေးထားပြီး `docker compose up -d` တစ်ချက်နဲ့ အကုန် စပေးတယ်။ File က Git ထဲ ထည့်ထားလို့ရတယ် (secret မပါရင်) — configuration as code ပဲ။

### Theory: Anatomy of a Compose File
```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8080:80"
    volumes:
      - web_data:/usr/share/nginx/html
    restart: unless-stopped
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - db_data:/var/lib/postgresql/data
    restart: unless-stopped
volumes:
  web_data:
  db_data:
```
- YAML format မို့ **indent (space) က အရေးကြီးတယ်** — tab မသုံးရ၊ space ၂ ခုစီ။
- Secret ကို file ထဲ တိုက်ရိုက် မရေးရ — `.env` file ကနေ `${DB_PASSWORD}` လို့ ဖတ်ခိုင်းပါ (Week 14)။
- Service တွေက **နာမည်နဲ့ အချင်းချင်း ချိတ်**လို့ရတယ် — app က database ကို `db:5432` လို့ ချိတ်တယ်။ DB port ကို host ဘက် ဖွင့်စရာ မလိုဘူး။

### Theory: Reading an n8n Compose File
n8n ပုံစံက — image `n8nio/n8n`၊ port `127.0.0.1:5678:5678` (localhost ပဲ — အပြင်က ဝင်ချင်ရင် nginx reverse proxy ကနေတစ်ဆင့်)၊ volume `n8n_data:/home/node/.n8n` (workflow data — volume မပါရင် ပျောက်မယ်)။ ဒီပုံစံကို ဖတ်တတ်ရင် tool တိုင်းရဲ့ compose file ကို နားလည်နိုင်တယ်။

> ⚠️ n8n က RAM 500MB+ စားနိုင်တယ် — $1 lab မှာ မနိုင်ရင် မတင်ဘဲ file ကို ဖတ်နားလည်ရုံပဲ လုပ်ပါ။

### Commands: Compose Lifecycle
```bash
docker compose version       # compose ရှိလား စစ်
docker compose up -d         # service အကုန် စ (compose.yaml ရှိတဲ့ folder ကနေ)
docker compose ps            # အခြေအနေ
docker compose logs -f       # log အားလုံး live (service နာမည် ထည့်ပြီး စစ်ထုတ်လို့ရ)
docker compose down          # ရပ် + container ဖျက် — volume ကျန်တယ်
```
> ⚠️ **`docker compose down -v` က volume ပါ ဖျက်တယ် — data အကုန် ပျောက်မယ်။** `-v` တစ်လုံးက data နဲ့ မရှိခြင်းကြား ကွာခြားချက်ပဲ။ သေချာမှ သုံးပါ။

- Compose မရှိရင် `sudo apt install docker-compose-plugin -y` ဒါမှမဟုတ် distro package တင်ပါ။
- YAML parse error ဆိုရင် indent စစ်ပါ — space သုံးထားလား၊ tab မပါဘူးလား။

Real life case — admin က `docker compose down -v` ကို `down` နဲ့ မှားပြီး run မိတယ်။ Volume ပါ ပျောက်သွားပြီး database data အကုန် ဆုံးရှုံးတယ်။ Compose command run တိုင်း ဘာပါသွားမလဲ စဉ်းစားပါ — backup ရှိရင် ပြန်ဆယ်နိုင်တယ် (Week 13)။

---

## Lesson 5 — Guided Lab: nginx and an App with Compose
**Lab server ($1/month lab VPS) မှာပဲ လုပ်ပါ။** Service နှစ်ခု — `web` (nginx, host port 8080) နဲ့ `app` (nginx, host port 8081, volume နဲ့)။ အရင် `free -h` + `df -h` စစ်ပါ၊ PostgreSQL ရပ်ထားတာ သေချာပါစေ (Week 14)။

### Step 1 — Prepare the Folder
```bash
ssh root@203.0.113.10   # ဥပမာ IP
hostname                # lab ဟုတ်လား အတည်ပြု
mkdir -p ~/compose-lab && cd ~/compose-lab
```

### Step 2 — Write compose.yaml
```bash
nano compose.yaml
```
```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8080:80"
    restart: unless-stopped
  app:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8081:80"
    volumes:
      - app_data:/usr/share/nginx/html
    restart: unless-stopped
volumes:
  app_data:
```
Indent က space ၂ ခုစီ၊ tab လုံးဝ မသုံးရ။ Ctrl+O save, Ctrl+X ထွက်။

### Step 3 — Start and Test
```bash
docker compose up -d
docker compose ps
curl http://localhost:8080
curl http://localhost:8081
```
Port ထပ်နေရင် Lesson 3 က web/app container ကို `docker rm -f web app` နဲ့ အရင် ရှင်းပါ။

### Step 4 — Prove the Volume Survives
```bash
docker compose exec app sh -c 'echo "hello volume" > /usr/share/nginx/html/index.html'
curl http://localhost:8081        # hello volume ရရမယ်
docker compose down               # container ဖျက် (volume ကျန်)
docker volume ls                  # app_data ကျန်လား စစ်
docker compose up -d
curl http://localhost:8081        # hello volume ကျန်နေရမယ်!
```
ဒါက ဒီအပတ်ရဲ့ အရေးအကြီးဆုံး သင်ခန်းစာ — container ဖျက်လိုက်ပေမယ့် volume data ကျန်နေတာ ကိုယ်တိုင် မြင်ရမယ်။ Exam case 1 ရဲ့ လက်တွေ့အဖြေပဲ။

### Step 5 — Commit and Clean Up
compose.yaml ကို (secret မပါ) linux-notes repo ထဲ ထည့်ပြီး မှတ်တမ်းနဲ့အတူ commit + push လုပ်ပါ။ RAM ပြန်လွတ်ချင်ရင် `docker compose down` လုပ်ထားပါ — volume ကျန်နေမယ်၊ နောက်အပတ် load balancing lab မှာ ပြန်သုံးမယ်။
```bash
git add .
git commit -m "week 15 docker compose lab"
git push
```

---

## Exam Cases
> Case 1: container restart လုပ်လိုက်တာ data ပျောက်သွားတယ်။ ဘာကြောင့်လဲ၊ ဘယ်လို ကာကွယ်မလဲ။

Container အတွင်း data က ဘာကြောင့် ယာယီလဲ စဉ်းစားပါ။ Volume အမျိုးအစား နှစ်ခုနဲ့ ဘယ်ဟာ ဘယ်အခါ သုံးမလဲ၊ backup ထဲမှာ volume data ဘယ်လို ထည့်မလဲ စဉ်းစားပါ။

> Case 2: docker compose up လုပ်တော့ service တစ်ခု exited ဖြစ်နေတယ်၊ website မတက်ဘူး။ ဘာတွေ အစဉ်လိုက် စစ်မလဲ။

docker compose ps နဲ့ logs ကို အရင် ကြည့်ပုံ စဉ်းစားပါ။ Port ထပ်တာ၊ YAML indent မှားတာ၊ env variable မရှိတာ စတဲ့ အကြောင်းရင်းတွေကို ခွဲခြားပုံ စဉ်းစားပါ။

> Case 3: admin က docker compose down -v run မိလို့ database volume ပျောက်သွားတယ်။ ပြန်ဆယ်နည်း နဲ့ နောက်မဖြစ်အောင် ကာကွယ်နည်း ပြောပါ။

Volume backup ရှိလား အရင် စစ်ပုံ စဉ်းစားပါ။ down နဲ့ down -v ကွာခြားချက်၊ အန္တရာယ်ရှိတဲ့ command တွေအတွက် အလေ့အကျင့် (မလုပ်ခင် စဉ်းစား၊ backup စစ်) စဉ်းစားပါ။

---

## Cheat Sheet
```bash
sudo apt install docker.io -y            # Docker တင် (lab မှာ)
docker run hello-world                   # Docker အလုပ်လုပ်လား စမ်း
docker images                            # image စာရင်း
docker ps -a                             # container အကုန် (ရပ်နေတာပါ)
docker run -d --name web -p 8080:80 nginx:alpine   # background run + port ချိတ်
docker logs web                          # container log (ပြဿနာဆို အရင် ဒါ)
docker exec -it web sh                   # container ထဲ shell ဝင်
docker stop web                          # ယဉ်ကျေးစွာ ရပ် (SIGTERM)
docker stats                             # CPU/RAM live
docker volume create mydata              # named volume ဆောက်
docker volume ls                         # volume စာရင်း
docker compose up -d                     # service အကုန် စ
docker compose ps                        # service အခြေအနေ
docker compose logs -f                   # log live
docker compose down                      # ရပ်/ဖျက် — volume ကျန်
# docker compose down -v                 # ⚠️ volume ပါ ဖျက် — data ပျောက်!
```
- Image = ပုံစံခွက်၊ container = run နေတဲ့ အကောင်
- Port mapping အစဉ်က **host:container**၊ localhost ပဲ ချိတ်ချင်ရင် `127.0.0.1:8080:80`
- **Container က ယာယီ၊ volume က အမြဲ** — data ရှိတဲ့ container တိုင်းမှာ volume ပါရမယ်
- ပြဿနာဆို `docker logs` အရင် ကြည့်
- Docker group = root နဲ့ နီးစပ်တဲ့ အခွင့် — ယုံကြည်ရတဲ့သူပဲ ထည့်

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[How Computers Really Run Your Code](#/deep/how-computers-run)** — Command တစ်ခုရိုက်တိုင်း အောက်ခြေမှာ process တစ်ခု မွေးလာပြီး syscall တွေနဲ့ kernel ကို စကားပြောနေတာပါ။ ဒီ mechanism ကို မြင်ရင် terminal က magic မဟုတ်တော့ဘူး။
- **[Containers and Kubernetes — There Is No Magic](#/deep/containers-kubernetes)** — Container ဆိုတာ process တစ်ခုကို namespace/cgroup နဲ့ ခြံခတ်ထားတာပါ၊ VM အသေးစားမဟုတ်ဘူး။ Kubernetes ကလည်း reconciliation loop တစ်ခုပဲ — desired state နဲ့ actual state ကွာဟချက်ကို အမြဲပိတ်နေတာ။
