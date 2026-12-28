# Week 01 Notes — Lab Setup + SSH
28 Dec 2026 – 3 Jan 2027 · Linux, Cloud and DevOps

## This Week's Goal
ကိုယ်ပိုင် lab မှာ ကြောက်စရာမရှိ စမ်းလို့ရအောင် အရင်ဆောက်မယ်။ အပတ်ကုန်ရင် —
- ✅ Lab server အသင့်ဖြစ်
- ✅ SSH key နဲ့ ဝင်တတ်
- ✅ GitHub repo မှာ ပထမ commit ပြီး

---

## Lesson 1 — Build Your Lab Server

### Theory: What Is a Server?
Server ဆိုတာ request တွေကို ဖြေပေးတဲ့ computer တစ်ခုပဲ။ အထဲမှာ **kernel** က hardware (CPU, RAM, disk, network) နဲ့ program တွေကြား အလယ်ကနေ စီမံပေးတယ်။ Program တွေက hardware ကို တိုက်ရိုက် မထိဘူး၊ kernel ကို တောင်းရတယ်။ ဒါကို **kernel space vs user space** လို့ ခေါ်တယ်။ Linux က ဒီ kernel ရဲ့ နာမည်ပဲ — ကမ္ဘာ့ server အများစု Linux ပေါ်မှာ run နေတာ ဒါကြောင့်ပဲ။ မင်းရဲ့ VPN server မှာလည်း xray နဲ့ nginx က user space program တွေ၊ အောက်မှာ Linux kernel က အလုပ်လုပ်ပေးနေတာ။

### Why a Separate Lab?
**Rule one: production ပေါ်မှာ ဘယ်တော့မှ မစမ်းရ။**

Real life case တွေ —
- Firewall rule တစ်ခု မှားထည့်မိပြီး ကိုယ့်ကိုယ်ကိုပါ lockout လုပ်မိတယ်။ Server ထဲ ပြန်ဝင်လို့မရတော့ဘူး။
- xray config မှားပြီး push လိုက်တာ user အားလုံး တစ်ပြိုင်နက် ပြတ်ကျသွားတယ်။
- Company ကြီးတွေမှာ production, staging, dev ဆိုပြီး environment ခွဲထားတာ ဒါကြောင့်ပဲ။

Lab မှာဆိုရင် ပျက်လည်း ဘာမှမဖြစ်ဘူး။ ဖျက်ပြီး ပြန်ဆောက်လိုက်ရုံပဲ။ သင်ယူဖို့ အကောင်းဆုံးနေရာက ပျက်လို့ရတဲ့နေရာပဲ။

### Steps
- VPS provider တစ်ခုမှာ အသေးဆုံး Ubuntu lab VPS တစ်လုံး ဖွင့် (ဥပမာ $1/month plan)၊ နာမည်ကို `lab` လို့ပေး
- Region ရွေးရင် ကိုယ်နဲ့ နီးတဲ့နေရာ — latency နည်းအောင်
- OS image ဆိုတာ ကြိုဆောက်ထားတဲ့ disk snapshot တစ်ခုပဲ၊ server အသစ်က အဲဒီ snapshot ကနေ စတယ်

---

## Lesson 2 — Log In with SSH

### Theory: What Is SSH?
SSH (Secure Shell) ဆိုတာ အဝေးက server ကို encrypted လမ်းကြောင်းကနေ ထိန်းချုပ်တဲ့နည်း။ မင်းရဲ့ computer က **client**၊ server ဘက်မှာ နားထောင်နေတာက **SSH server (sshd)**၊ ပုံမှန် **port 22** မှာ နားထောင်တယ်။

ဝင်တဲ့နည်း နှစ်မျိုးရှိတယ် —
1. **Password** — အားနည်းတယ်။ Bot တွေက server အသစ် online တက်ပြီး မိနစ်ပိုင်းအတွင်း port 22 ကို scan လုပ်ပြီး password မှန်းဖို့ ကြိုးစားကြတယ်။
2. **SSH key** — ဒါက သုံးရမယ့်နည်း။

### Under the hood: public-key cryptography
Key pair တစ်စုံမှာ နှစ်ခုပါတယ် —
- **Public key** = သော့ခလောက်။ Server ပေါ်မှာ တပ်ထားတယ်။ လူတိုင်းမြင်လို့ရတယ်၊ ပြဿနာမရှိဘူး။
- **Private key** = သော့တံ။ မင်းရဲ့ computer ထဲမှာပဲ ရှိရမယ်။ **ဘယ်သူ့ကိုမှ မပေးရ၊ GitHub ပေါ် မတင်ရ။**

ဝင်တဲ့အခါ server က challenge တစ်ခု ပို့တယ်၊ မင်းရဲ့ private key ကပဲ အဲဒါကို ဖြေနိုင်တယ်။ Private key ကိုယ်တိုင်က network ပေါ် ဘယ်တော့မှ မသွားဘူး။ ဒါကြောင့် လမ်းမှာ ခိုးဖမ်းလို့ မရဘူး။

Real life case — developer တစ်ယောက် private key ကို GitHub public repo ထဲ တင်မိတယ်။ မိနစ်ပိုင်းအတွင်း bot က တွေ့ပြီး server ထဲ ဝင်သွားတယ်။ Key ပေါက်ရင် သော့ခလောက် အကုန် လဲရတယ်။

### Does the Server Side Need SSH Setup?
မေးခွန်းကောင်းပဲ။ အဖြေက — **တစ်ဝက်စီ လိုတယ်။**

| ဘယ်ဘက်မှာ | ဘာရှိရမလဲ | ဘယ်သူ လုပ်ပေးလဲ |
|---|---|---|
| Server ဘက် | SSH server (sshd) run နေရမယ် + မင်းရဲ့ **public key** က `~/.ssh/authorized_keys` ထဲမှာ ရှိရမယ် | VPS provider အများစုက Ubuntu image မှာ sshd ကို ကြိုတင်ထားပြီး၊ server ဆောက်ချိန်မှာ မင်းရွေးတဲ့ public key ကို authorized_keys ထဲ ထည့်ပေးတယ် |
| မင်းရဲ့ computer ဘက် | **Private key** ရှိရမယ် | `ssh-keygen` နဲ့ ကိုယ်တိုင် ဆောက်ရတယ် |

ဆိုလိုတာက — server ဘက်မှာ sshd က အသင့်ပါပြီးသား၊ မင်း လက်နဲ့ setup လုပ်စရာ မလိုဘူး။ ဒါပေမယ့် မင်းရဲ့ **public key ကို server က သိထားဖို့** လိုတယ်။ Server ဆောက်တုန်းက key ရွေးပေးလိုက်ရင် ပြီးပြီ။ မရွေးခဲ့ရင် password နဲ့ တစ်ခါဝင်ပြီး public key ကို `~/.ssh/authorized_keys` ထဲ ကိုယ်တိုင် ထည့်ရတယ် (`ssh-copy-id` ဆိုတဲ့ command ရှိတယ်)။

ဥပမာ — အိမ်သော့ခလောက်က အိမ်မှာ တပ်ထားပြီးသား (server ဘက်)၊ သော့တံကတော့ မင်းလက်ထဲမှာ ရှိရမယ် (computer ဘက်)။ နှစ်ခုလုံး ရှိမှ တံခါး ပွင့်တယ်။

### Commands
ကိုယ့် computer မှာ key ဆောက် —
```bash
ssh-keygen -t ed25519
```
- `-t ed25519` = key အမျိုးအစား။ ed25519 က ခေတ်မီပြီး လုံခြုံတယ်။
- File နှစ်ခု ထွက်လာမယ် — `~/.ssh/id_ed25519` (private, လျှို့ဝှက်) နဲ့ `~/.ssh/id_ed25519.pub` (public, မျှဝေလို့ရ)

Server ထဲ ဝင် —
```bash
ssh root@<lab-server-ip>
```
- `root` = ဝင်မယ့် user၊ `@` နောက်က server ရဲ့ IP address
- ပထမဆုံးအကြိမ်မှာ fingerprint မေးမယ် — ဒါက "ဒီ server က တကယ့် မင်းရဲ့ server ဟုတ်ရဲ့လား" ဆိုတာ စစ်တာ။ ကြားကနေ တစ်ယောက်ယောက် ဝင်လိမ်တဲ့ **man-in-the-middle** တိုက်ခိုက်မှုကို ကာကွယ်ဖို့။ Fingerprint ပြောင်းသွားရင် သတိထားရမယ်။

ဝင်ပြီးရင် စစ်ကြည့် —
```bash
hostname   # ဒီ server ရဲ့ နာမည်
whoami     # ငါ ဘယ် user အဖြစ် ဝင်နေလဲ
pwd        # ငါ အခု ဘယ် folder ထဲမှာလဲ
ls -la     # ဒီ folder ထဲမှာ ဘာတွေရှိလဲ (အသေးစိတ်)
```

---

## Lesson 3 — GitHub Cheat-Sheet Repo

### Theory: What Is Git?
Git က **version control** — file တွေ ပြောင်းလဲမှုတိုင်းကို snapshot အဖြစ် မှတ်ထားပေးတယ်။ Commit တစ်ခုဆိုတာ "ဒီအချိန်မှာ file တွေက ဒီပုံစံ" ဆိုတဲ့ save point တစ်ခုပဲ၊ message နဲ့တကွ။

Real life case — ညသန်းခေါင် server ပေါ်မှာ config လက်နဲ့ ပြင်လိုက်တယ်၊ မှတ်တမ်းမရှိဘူး။ နောက်နေ့ site ကျတယ်၊ ဘာပြောင်းခဲ့မှန်း ဘယ်သူမှ မမှတ်မိဘူး။ Git ထဲမှာ config ထားရင် ဘာပြောင်းခဲ့လဲ၊ ဘယ်တုန်းကလဲ အကုန် ပြန်ကြည့်လို့ရတယ်၊ အရင်ပုံစံ ပြန်ချလို့လည်း ရတယ်။

- **Local repo** = မင်းရဲ့ computer ထဲက မိတ္တူ
- **Remote (GitHub)** = အွန်လိုင်းပေါ်က မိတ္တူ
- `push` = local ကနေ GitHub ကို တင်၊ `clone` = GitHub ကနေ local ကို ချ

### Commands
```bash
git clone <repo-url>        # linux-notes repo ကို ချ
cd linux-notes              # folder ထဲ ဝင်
echo "# Linux Notes" > README.md
git add .                   # ပြောင်းထားတာ အကုန် stage လုပ်
git commit -m "first notes" # snapshot သိမ်း
git push                    # GitHub ကို တင်
```

**အရေးကြီးတဲ့ အလေ့အကျင့်** — သင်သမျှ command ကို cheat-sheet repo ထဲမှာ ကိုယ့်စကားနဲ့ ရေးပြီး commit လုပ်ပါ။ Chat ထဲက မှတ်စုက ပျောက်သွားတယ်၊ Git ထဲက မှတ်စုက မပျောက်ဘူး။

---

## This Week's Lab
1. Lab VPS ထဲ SSH key နဲ့ ဝင်
2. `hostname`, `whoami`, `pwd` ရိုက်ပြ
3. Notes repo မှာ ဒီအပတ် သင်တာတွေ ရေးပြီး commit + push လုပ်

## Exam Cases
> Networking ကို ထိမယ့် command တစ်ခု စမ်းချင်တယ်။ Production မှာလား၊ lab မှာလား။ ဘာကြောင့်လဲ။ ရွေးမှားရင် user တွေ ဘာဖြစ်နိုင်လဲ အတိအကျ ပြောပါ။

အဖြေကို အစဉ်လိုက် စဉ်းစားပြီး ပြောပြပါ — exam က အဖြေတစ်ခုတည်း မဟုတ်ဘဲ စဉ်းစားပုံကိုပါ ကြည့်မယ်။

---

## Extra — Install Git and Connect Your GitHub Account (Step by Step)

Notes repo ကို **ဘယ်နေရာမှာ** ထားမလဲပေါ် မူတည်တယ် —

- **ကိုယ့် computer မှာ** ထားရင် Git ကို computer မှာ install လုပ်ရမယ်။ Server မှာ မလိုဘူး။
- **Lab server ပေါ်မှာ** ထားရင် Git ကို server မှာ install လုပ်ရမယ်။

ဘယ်နေရာမှာပဲ ဖြစ်ဖြစ် GitHub ကို push လုပ်ဖို့ **GitHub account နဲ့ ချိတ်ဖို့** လိုတယ်။ အဆင့်တွေက —

### Step 1 — Install Git (on the Ubuntu Server)
```bash
git --version          # ရှိပြီးသားလား အရင်စစ်
sudo apt update
sudo apt install git -y
```

### Step 2 — Set Your Name and Email
Commit တိုင်းမှာ ဘယ်သူလုပ်တာလဲ မှတ်ဖို့ —
```bash
git config --global user.name "William"
git config --global user.email "your-email@example.com"
```
Email က GitHub account မှာ သုံးတဲ့ email ဖြစ်ရင် commit တွေ ကိုယ့် profile နဲ့ ချိတ်မိတယ်။

### Step 3 — Connect to GitHub (SSH Key Method — Recommended)
ဒါက server ထဲ ဝင်တဲ့ SSH key နဲ့ သဘောတရား အတူတူပဲ၊ ဒါပေမယ့် **key အသစ် သီးသန့်** ဆောက်တာ ကောင်းတယ် (တစ်နေရာပေါက်ရင် အကုန်မပေါက်အောင်) —
```bash
ssh-keygen -t ed25519 -C "your-email@example.com"
cat ~/.ssh/id_ed25519.pub     # public key ကို ကူး
```
ပြီးရင် GitHub website မှာ **Settings → SSH and GPG keys → New SSH key** မှာ အဲဒီ public key ကို paste လုပ်။ Private key ကိုတော့ ဘယ်တော့မှ မမျှဝေရ။

ချိတ်မိလား စစ် —
```bash
ssh -T git@github.com
# If it says "Hi <username>! You have successfully authenticated", it works
```

### Step 4 — Clone the Repo with the SSH Address
```bash
git clone git@github.com:<username>/linux-notes.git
```
HTTPS လိပ်စာ (`https://github.com/...`) သုံးရင် push တိုင်း password အစား **personal access token** တောင်းလိမ့်မယ် — GitHub က password နဲ့ push လုပ်တာ ပိတ်ထားပြီးသား။ ဒါကြောင့် SSH နည်းက ပိုလွယ်တယ်။

---

## Extra — Keeping Lab and Production in Sync, Pushing from Lab to Production

### The Core Idea
Professional တွေက server နှစ်လုံးကို လက်နဲ့ တူအောင် မလုပ်ကြဘူး။ **Config နဲ့ code ကို Git ထဲမှာ ထားပြီး၊ အဲဒီ Git ကနေပဲ နှစ်နေရာလုံးကို ဆောက်တယ်။** ဒါကို "configuration as code" လို့ ခေါ်တယ်။

```
Git repo (config + code + script)
   ├──→ Lab server       (အရင် စမ်း)
   └──→ Production       (အဆင်ပြေမှ တင်)
```

### Ways to Keep Them Identical (Step by Step)
1. **အစပိုင်း (အခု အဆင့်)** — လုပ်သမျှ step ကို script/note အဖြစ် ရေးထား။ Lab မှာ run ပြီး အဆင်ပြေရင် အဲဒီ script ကိုပဲ production မှာ run။ လက်နဲ့ ပြန်ရိုက်တာ မဟုတ်ဘဲ script ကို run တာ။
2. **Ansible (Week 27)** — server configure လုပ်တဲ့ step တွေကို playbook အဖြစ် ရေး။ Playbook တစ်ခုတည်းကို lab မှာ အရင် run၊ ပြီးရင် production မှာ run။ နှစ်နေရာလုံး တစ်ပုံစံတည်း ဖြစ်တယ်။
3. **Docker (Week 15)** — app ကို container image အဖြစ် ထုပ်ထား။ Image တစ်ခုတည်းကို lab မှာ စမ်း၊ အဲဒီ image ကိုပဲ production မှာ run။ "ငါ့စက်မှာ အလုပ်လုပ်တယ်" ဆိုတဲ့ ပြဿနာ ပျောက်သွားတယ်။
4. **Terraform (Week 25)** — server/network ကိုယ်တိုင်ကို code နဲ့ ဆောက်။ Lab နဲ့ production က code တစ်ခုတည်းကနေ ထွက်လာတယ်။
5. **CI/CD + GitOps (Week 30, 38)** — Git ကို push လိုက်တာနဲ့ အလိုအလျောက် test လုပ်၊ lab/staging မှာ deploy လုပ်၊ အဆင်ပြေရင် production ကို promote လုပ်။ ဒါက မင်းမေးတဲ့ "lab ကနေ production ကို push" ဆိုတာရဲ့ အပြည့်အစုံ ပုံစံပဲ။

### Watch Out
- **Data က identical မဖြစ်ဘူး၊ မဖြစ်သင့်ဘူး** — production user data ကို lab မှာ အတိအကျ မထားရ (လုံခြုံရေး + privacy)။ Config/code ပဲ တူရမယ်၊ data က သီးသန့်။
- **Secrets မတူဘူး** — lab password/key နဲ့ production password/key ခွဲထားရမယ်။
- **Server state ကို တိုက်ရိုက် sync မလုပ်ရ** — lab server ရဲ့ disk ကို production ပေါ် ကူးချတာမျိုး မလုပ်ကြဘူး။ Code/config ကို Git ကနေ deploy လုပ်တာပဲ လုပ်ကြတယ်။ ဒါမှ ဘာပြောင်းသွားလဲ မှတ်တမ်းရှိပြီး ပြန်လှည့်လို့ (rollback) ရတယ်။
- Production ကို တင်ခါနီး **backup + rollback plan** အမြဲထား။

### Example: Your VPN Setup
xray config ကို Git repo ထဲထား → lab server မှာ Ansible/script နဲ့ deploy လုပ် → ကိုယ်တိုင် connect စမ်း → အဆင်ပြေရင် အဲဒီ commit ကိုပဲ production server ကို deploy လုပ်။ Manual step တွေ ပြန်ရိုက်စရာ မလိုတော့ဘူး၊ မှားရင် အရင် commit ပြန်ချလိုက်ရုံပဲ။

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[How Computers Really Run Your Code](#/deep/how-computers-run)** — Command တစ်ခုရိုက်တိုင်း အောက်ခြေမှာ process တစ်ခု မွေးလာပြီး syscall တွေနဲ့ kernel ကို စကားပြောနေတာပါ။ ဒီ mechanism ကို မြင်ရင် terminal က magic မဟုတ်တော့ဘူး။
- **[Learning How to Learn — From Shallow to Deep](#/deep/learning-how-to-learn)** — 'ငါ မသိသေးဘူး' လို့ သိလာတာက ဆုတ်ယုတ်တာ မဟုတ်ဘူး — competence stage တက်လာတာပါ။ Cognitive load ကို စီမံပြီး deliberate practice လုပ်ရင် နက်ရှိုင်းမှုက စုပုံလာတယ်။
