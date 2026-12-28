# Week 27 Notes — Ansible: Configure Many Servers
28 Jun–4 Jul 2027 · Infrastructure as Code

## Goal
Server အများကြီးကို တစ်ပုံစံတည်း အလိုအလျောက် configure လုပ်တဲ့ **Ansible** ကို သင်မယ်။ Week 12 hardening checklist ကို playbook ပြောင်းပြီး lab server နှစ်လုံးမှာ run မယ်။ အပတ်ကုန်ရင် — ✅ inventory/playbook ရေးတတ်, ✅ idempotency ရှင်းပြတတ်, ✅ အများကြီးကို တစ်ပြိုင်နက် လုံခြုံစွာ ပြင်တတ်ရမယ်။

> ⚠️ Lab server မှာပဲ စမ်းပါ။ Hardening playbook က lockout ဖြစ်စေနိုင်တယ် — အစဉ်မှန်အောင် လုပ်ပါ။

---

## Lesson 1 — Ansible Basics: Inventory and Playbook

### Theory: Terraform Builds, Ansible Configures
Terraform က server **ဆောက်**, Ansible က ဆောက်ပြီးသား server ထဲမှာ package တင်, config ပြင်, service ထိန်း။

### Theory: Agentless over SSH
Target server မှာ agent တင်စရာမလို — **SSH ကနေပဲ** အလုပ်လုပ်တယ်။ Control node မှာ Ansible တင်ထားပြီး SSH key နဲ့ ဝင်တယ်။ Target မှာ Python လိုတယ် (Ubuntu မှာ default ပါ)။

### Theory: Inventory = Server List
```ini
[lab]
lab1 ansible_host=203.0.113.10 ansible_user=ubuntu
lab2 ansible_host=203.0.113.11 ansible_user=ubuntu
```
(IP တွေ ဥပမာ — ကိုယ့် lab တန်ဖိုး သုံးပါ။) Password/secret ကို inventory/Git ထဲ မထည့်ရ — SSH key သုံးပါ။

### Theory: Playbook = Task List (YAML)
```yaml
- name: Harden lab servers
  hosts: lab
  become: true
  tasks:
    - name: Install ufw and fail2ban
      ansible.builtin.apt:
        name: [ufw, fail2ban]
        state: present
        update_cache: true
```
Play မှာ `hosts` (ဘယ်အုပ်စု), `become` (sudo), `tasks` (အလုပ်စာရင်း)။ Task တိုင်းမှာ **module** တစ်ခု — "nginx တင်ထားရမယ်" လို့ state ကို ပြောတာ။

### Theory: Install (Control Node)
Windows ဆိုရင် WSL ဒါမှမဟုတ် lab server ပေါ်မှာ တင်ပါ။
```bash
sudo apt update && sudo apt install ansible -y
ansible --version
ansible -i inventory.ini all -m ping     # pong ပြန်ရမယ်
ansible-inventory -i inventory.ini --list
```
Ping fail ရင် လက်နဲ့ SSH အရင်စစ် — လက်နဲ့ မရရင် Ansible လည်း မရဘူး။

Real life case — server ၂၀ လုံး patch တင်ရတာ playbook တစ်ခါ run ရုံနဲ့ ပြီးပြီး fail တဲ့ အလုံး report မှာ မြင်ရတယ်။

---

## Lesson 2 — Tasks and Modules in Practice

### Theory: Common Modules
| Module | အလုပ် |
|---|---|
| `apt` | package တင်/ဖျက် |
| `copy` / `template` | file ကူး / variable ပါတဲ့ config ဆောက် |
| `service` / `systemd` | service စတင်/ရပ်/enable |
| `user` / `file` | user ဆောက် / folder+permission |
| `lineinfile` | file ထဲ စာကြောင်း တစ်ကြောင်း ပြင် |
| `ufw` | firewall rule |

`state: present/absent/latest` — လိုချင်တဲ့ အခြေအနေကို ပြောတာ (declarative)။

### Theory: YAML Rules
- **Indent က အရေးကြီး** — space နဲ့ indent, tab မသုံးရ
- `-` = list item, `key: value` = dictionary (colon နောက် space လို)
- Error ဆိုရင် message ထဲက line ရဲ့ indent အရင်စစ်

### Theory: Variables, Facts, Templates
`vars:` နဲ့ variable သတ်မှတ်, `{{ var }}` လို့ သုံး။ **Facts** က Ansible က အလိုအလျောက် စုပေးတဲ့ server အချက်အလက် (OS, IP, hostname)။ Template (`.j2`) က variable/fact ကို config file ထဲ ဖြည့်ပေးတယ် — server တစ်ခုချင်း config မတူတာ ဒီလိုလုပ်။

### Theory: Handlers
Config task က `notify: Restart nginx` လို့ ပြောထားရင် အဲဒီ task **ပြောင်းလဲမှု ရှိမှသာ** handler က play အဆုံးမှာ တစ်ခါ run တယ်။ Config ၃ ခု ပြင်လည်း restart တစ်ခါပဲ။

```bash
ansible -i inventory.ini web -a "uptime"                    # ad-hoc
ansible-playbook -i inventory.ini site.yml --check          # dry-run
ansible-playbook -i inventory.ini site.yml                  # တကယ် run
ansible-doc apt                                             # module documentation
```
PLAY RECAP မှာ ok/changed/failed ကို server တစ်ခုချင်း မြင်ရတယ်။

Real life case — config ပြင်တာ ပြောင်းတဲ့ server တွေမှာပဲ nginx restart ဖြစ်ပြီး မပြောင်းတဲ့ server မထိခိုက်ဘူး။

---

## Lesson 3 — Idempotency: Run It Twice, Same Result

### Theory: What Idempotency Means
Playbook နှစ်ခါ run လည်း ရလဒ်တူ, ဒုတိယအခါ မလိုအပ်တဲ့ ပြောင်းလဲမှု မရှိ။ ပထမအခါ `changed`, ဒုတိယအခါ `ok`။ **ဒုတိယအခါ PLAY RECAP မှာ `changed=0` က သက်သေ။**

### Theory: Why It Matters
- တစ်ဝက် fail ရင် ပြင်ပြီး ထပ် run လို့ရ (ပြီးသား ထပ်မဖြစ်)
- Drift ဖြစ်တဲ့ server ကို playbook ထပ် run ရင် ပုံမှန်ပြန်ဖြစ်
- Server အသစ်/အဟောင်း ပုံစံတူ ထားလို့ရ

### Theory: What Breaks Idempotency
`command`/`shell` module — run တိုင်း ထပ်လုပ်ပြီး အမြဲ changed ပြတယ်။
```yaml
# bad: appends a line on every run
- ansible.builtin.shell: echo "x" >> /etc/file
```
**Module ရှိရင် module သုံး**, shell က နောက်ဆုံးနည်းလမ်း။ သုံးရမယ်ဆိုရင် `creates:` / `changed_when:` နဲ့ idempotent ဖြစ်အောင်လုပ်။

### Theory: Declarative State
"apt install ရိုက်" (imperative) vs "state: present ဖြစ်ရမယ်" (declarative)။ Terraform နဲ့ အတွေးအခေါ် အတူတူ — ကွာခြားချက်ကိုပဲ ပြင်တယ်။

```bash
ansible-playbook -i inventory.ini site.yml           # ပထမအခါ: changed ရှိ
ansible-playbook -i inventory.ini site.yml           # ဒုတိယအခါ: changed=0 ဖြစ်ရမယ်
ansible-playbook -i inventory.ini site.yml --diff    # ဘာပြောင်းမလဲ အသေးစိတ်
```
Diff မှာ secret ပါနိုင်တယ် — output မမျှရ။

Real life case — playbook ကို နေ့တိုင်း cron run ထားတဲ့ team က config drift ကို အလိုအလျောက် ပြန်ပြင်နေတယ်။ Idempotent မဖြစ်ရင် ဒီလိုလုပ်လို့မရဘူး။

---

## Lesson 4 — Automate Hardening from Week 12

### Theory: Checklist Becomes Code
Week 12 hardening ကို playbook ပြောင်းရင် server အသစ်တိုင်း တစ်ပုံစံတည်း လုံခြုံ, မေ့ကျန်စရာမရှိ, Git မှာ မှတ်တမ်းကျန်။

### Theory: Task Order
1. apt update + upgrade
2. Package တင် (ufw, fail2ban)
3. Admin user + sudo + **SSH key တင်**
4. SSH config ပြင် (PasswordAuthentication no) + handler နဲ့ sshd restart
5. UFW rule (SSH ဖွင့်) → ပြီးမှ UFW enable
6. fail2ban enable + start

### Theory: Lockout Danger
> **SSH key မတင်ဘဲ password ပိတ်ရင်, UFW SSH rule မထည့်ဘဲ enable လုပ်ရင် ကိုယ့်ကိုယ်ကို ပိတ်မိမယ်။**

ကာကွယ်ပုံ — အစဉ်မှန်, `--check --diff` အရင်ကြည့်, `--limit` တစ်လုံးစမ်း, ဒုတိယ SSH session ဖွင့်ထား, lab မှာ အရင်စမ်း။ Production မှာ ပထမဆုံး မစမ်းရ။

### Theory: Variables and Roles
Admin username, SSH port ကို variable ထား။ Public key ကို file ကနေ ဖတ်တင် (`lookup('file', ...)`) — **private key ကို playbook/Git ထဲ လုံးဝ မထည့်ရ**။ Playbook ကြီးလာရင် **role** အဖြစ် ထုပ်လို့ရ (Terraform module နဲ့ အတွေးအခေါ် တူ)။

```bash
ansible-galaxy init hardening
ansible-playbook -i inventory.ini hardening.yml --check --diff
ansible-playbook -i inventory.ini hardening.yml --limit lab1
ssh -i ~/.ssh/id_ed25519 admin@203.0.113.10    # key နဲ့ ဝင်ရလား စစ် (ဥပမာ)
```

Real life case — လက်နဲ့ harden လုပ်တဲ့ team က fail2ban မေ့သွားတဲ့ server ကို brute-force တိုက်ခိုက်ခံရတယ်။ Automation ရဲ့ တန်ဖိုးက မြန်တာထက် **မေ့မကျန်တာ**။

---

## Lesson 5 — Guided Lab: Harden Two Lab Servers

လိုအပ်ချက် — lab server နှစ်လုံး, SSH key ချိတ်ပြီး, control node မှာ Ansible တင်ပြီး။ Production မှာ မလုပ်ရ။

### Step 1 — Inventory and Ping
```bash
ansible -i inventory.ini lab -m ping    # နှစ်လုံးလုံး pong
```

### Step 2 — Write the Playbook
`hardening.yml` ကို Lesson 4 အစဉ်အတိုင်း ရေး။ YAML indent သတိထား။

### Step 3 — Check, Limit, Run
```bash
ansible-playbook -i inventory.ini hardening.yml --check --diff
ansible-playbook -i inventory.ini hardening.yml --limit lab1
# verify SSH in a new session first, then:
ansible-playbook -i inventory.ini hardening.yml
```

### Step 4 — Idempotency and Commit
```bash
ansible-playbook -i inventory.ini hardening.yml    # changed=0 ဖြစ်ရမယ်
git add . && git commit -m "week 27 ansible hardening" && git push
```
Changed ရှိနေရင် ဘယ် task လဲ ရှာပြင်။ Secret/private key မပါတာ စစ်။

---

## Exam Cases
> Case 1: server ၂၀ လုံးမှာ package တစ်ခု update လုပ်ရမယ်။ လက်နဲ့ ဝင်မပြင်ဘဲ ဘယ်လိုလုပ်မလဲ?

Inventory + apt module playbook, --check အရင်ကြည့်, တစ်လုံး limit စမ်း, အကုန် run, fail report မှာ မြင်ရ။

> Case 2: playbook run တိုင်း changed ပြပြီး service restart ဖြစ်နေတယ်။ ဘာဖြစ်နေပြီး ဘယ်လို ပြင်မလဲ?

Idempotent မဖြစ်တဲ့ task (shell, timestamp template) ရှာ, module သုံး ဒါမှမဟုတ် creates/changed_when ထည့်, handler ဘာကြောင့် အမြဲခေါ်ခံနေရလဲ စစ်။

> Case 3: hardening playbook run ပြီးနောက် SSH ဝင်မရတော့ဘူး။ ဘာဖြစ်နိုင်ပြီး နောက်တစ်ခါ ဘယ်လို ကာကွယ်မလဲ?

Key မတင်ဘဲ password ပိတ်မိ / UFW SSH rule မထည့်ဘဲ enable။ ကာကွယ်ပုံ: အစဉ်မှန်, check/diff, limit စမ်း, ဒုတိယ session, lab အရင်။

---

## Cheat Sheet
```bash
ansible -i inventory.ini all -m ping                          # SSH/Python စစ် (pong)
ansible -i inventory.ini web -a "uptime"                      # ad-hoc command
ansible-playbook -i inventory.ini site.yml --check --diff     # dry-run + diff
ansible-playbook -i inventory.ini site.yml                    # တကယ် run
ansible-playbook -i inventory.ini site.yml --limit lab1       # တစ်လုံးတည်း စမ်း
ansible-doc apt                                               # module documentation
ansible-inventory -i inventory.ini --list                     # inventory စစ်
ansible-galaxy init hardening                                 # role skeleton
```
- Inventory = server စာရင်း, playbook = အလုပ်စာရင်း, module = အလုပ်လုပ်တဲ့ အပိုင်း
- Agentless — SSH ကနေပဲ, agent တင်စရာမလို
- **Idempotency** — ဒုတိယအခါ changed=0 ဖြစ်ရမယ်
- Module ရှိရင် module သုံး, shell က နောက်ဆုံးနည်းလမ်း
- Hardening အစဉ်: key အရင် → password ပိတ်, SSH rule အရင် → UFW enable

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[DevOps Philosophy — Operate Software with Software](#/deep/devops-philosophy)** — DevOps ရဲ့ အရင်းခံက software ကို software နဲ့ operate လုပ်တာပါ။ SLO/error budget နဲ့ စဉ်းစားရင် 'လုံးဝ မပျက်စေရ' ဆိုတဲ့ မဖြစ်နိုင်တဲ့ ရည်မှန်းချက်အစား တိုင်းတာလို့ရတဲ့ ယုံကြည်မှု ရလာတယ်။
