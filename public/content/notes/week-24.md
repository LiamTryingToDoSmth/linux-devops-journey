# Week 24 Notes — 3-Tier Architecture Capstone
7–13 Jun 2027 · Cloud & Cloud Networking

## Goal
Week 21–23 က EC2, VPC, ALB, RDS တွေကို **3-tier architecture** အဖြစ် ပေါင်းဆောက်မယ် — public LB → private app → private DB, AZ နှစ်ခုမှာ ခွဲပြီး HA လုပ်မယ်။ အပတ်ကုန်ရင် — ✅ diagram ဆွဲတတ်, ✅ တစ်ဆင့်ချင်း ဆောက်ပြီး စစ်တတ်, ✅ app တစ်လုံး ချိုးစမ်းပြီး HA မြင်တတ်, ✅ peering vs Transit Gateway ရှင်းပြတတ်ရမယ်။

> ⚠️ Cost warning — ALB, EC2, RDS Multi-AZ, NAT gateway က ပိုက်ဆံကုန်တယ်။ Budget alert (Week 21) အရင်စစ်, အသေးဆုံး size သုံး, **lab ပြီးတာနဲ့ အကုန်ဖျက်**။ မသေချာရင် diagram + console ကြည့်တဲ့ အဆင့်နဲ့ ရပ်လို့ရတယ်။

---

## Lesson 1 — Design: Public LB, Private App, Private DB

### Theory: The Three Tiers
- **Web tier** — user တိုက်ရိုက်ထိတဲ့ အပိုင်း (ဒီမှာတော့ ALB)
- **Application tier** — logic run တဲ့ app server တွေ
- **Data tier** — database

ခွဲရတဲ့ အကြောင်း — tier တစ်ခုချင်း သီးခြား scale လို့ရ, သီးခြား ပိတ်လို့ရ (DB ကို internet က မမြင်ရ), တစ်ခုပျက်ရင် ကျန်တာ မကျ။

### Theory: Traffic Flow
```
User browser → DNS (example.com) → ALB (public subnet, 443)
             → app EC2 x2 (private subnet, 8080)
             → RDS (private subnet, 5432)
```
**User က ALB ကိုပဲ မြင်ရတယ်။** App နဲ့ DB မှာ public IP မရှိ, internet က တိုက်ရိုက် ဝင်မရ။ အလွှာတိုင်းမှာ တံခါးတစ်ခု — **defense in depth**။

### Theory: CIDR Plan First
| Subnet | CIDR | AZ |
|---|---|---|
| public | 10.0.1.0/24 | a |
| public | 10.0.2.0/24 | b |
| private app | 10.0.11.0/24 | a |
| private app | 10.0.12.0/24 | b |
| private DB | 10.0.21.0/24 | a |
| private DB | 10.0.22.0/24 | b |

VPC = `10.0.0.0/16`။ စာရွက်ပေါ်မှာ အရင်ဆွဲပြီးမှ ဆောက်ပါ။

### Theory: Two AZs = HA
AZ တစ်ခုလုံး ကျရင်တောင် ကျန် AZ က app + DB standby က ဆက် run နေတယ်။ **Tier တိုင်းမှာ အနည်းဆုံး နှစ်ခု, AZ မတူတဲ့နေရာ** — တစ်ခုတည်းရှိရင် SPOF (Week 20)။

### Theory: Security Group Chain
- ALB SG: internet ကနေ 443
- App SG: **ALB SG ကနေပဲ** app port
- DB SG: **app SG ကနေပဲ** 5432

IP မဟုတ်ဘဲ SG ကို ညွှန်းတာ — server တိုးလည်း rule မပြင်ရ။

```bash
aws ec2 describe-availability-zones --region ap-southeast-1 --query 'AvailabilityZones[].ZoneName'
dig +short example.com     # DNS အဖြေ (ALB ဆိုရင် IP အများကြီး)
```
Common failure — `Unable to locate credentials` ဆိုရင် `aws configure` အရင်လုပ် (access key ကို မမျှရ)။

Real life case — app နဲ့ DB port ကို public ဖွင့်ထားမိလို့ scanner တွေ တိုက်ရိုက်ထိုးနေတာ တွေ့ရတယ်။ 3-tier ပြောင်းလိုက်တော့ internet က မြင်ရတာ ALB တစ်ခုတည်းပဲ။

---

## Lesson 2 — Build Part 1: VPC, Subnets, Routes, ALB

### Theory: Build Order
VPC → subnet ၆ ခု → IGW attach → public route table (`0.0.0.0/0 → IGW`) → private route table (default route မရှိ) → SG ၃ ခု → ALB + target group။ **Network အရင်, server နောက်။**

### Theory: Public vs Private
**Route table က ဆုံးဖြတ်တယ်**, subnet နာမည်က မဟုတ်ဘူး။ Public = IGW route ရှိ, private = မရှိ။ App update အတွက် NAT gateway လိုနိုင်ပေမယ့် **NAT က နာရီကြေး ကုန်တယ်** — lab မှာ မဆောက်ဘဲ ကြိုပြင်ထားတဲ့ image သုံးတာ သက်သာတယ်။

### Theory: ALB and Health Checks
- Internet-facing ALB ကို public subnet **နှစ်ခုလုံး**မှာ ထား
- Listener (80/443) → **target group** (app စာရင်း + health check)
- Health check: GET `/health` စက္ကန့် ၃၀ တိုင်း, 200 ဆိုရင် healthy
- ALB က healthy target ဆီပဲ ပို့တယ် — app ကျရင် အလိုအလျောက် ဖယ်ထုတ်တယ်

> အဖြစ်အများဆုံး lab အမှား — health path က 404 ပြန်လို့ target unhealthy, ALB က 503 ပြတာ။

```bash
aws ec2 create-vpc --cidr-block 10.0.0.0/16 --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=lab-3tier}]'
aws ec2 create-subnet --vpc-id vpc-0abc123 --cidr-block 10.0.1.0/24 --availability-zone ap-southeast-1a
aws ec2 describe-route-tables --filters Name=vpc-id,Values=vpc-0abc123
aws elbv2 describe-target-health --target-group-arn arn:aws:elasticloadbalancing:...:targetgroup/lab-app/abc123
```
(ID/ARN တွေ ဥပမာ — တကယ့် တန်ဖိုးတွေ သုံးပါ။) CIDR ထပ်ရင် `InvalidSubnet.Conflict` — plan နဲ့ ပြန်တိုက်။ Target unhealthy reason: `Target.Timeout` = SG ပိတ်ထား, `ResponseCodeMismatch` = health path မှား။

Real life case — NAT gateway တွေ မေ့ဖျက်ထားလို့ bill တက်လာတယ်။ Traffic မရှိလည်း နာရီကြေး ကောက်နေတာ။ Cleanup က lab ရဲ့ အစိတ်အပိုင်းပဲ။

---

## Lesson 3 — Build Part 2: App Servers and RDS

### Theory: App Tier
- EC2 နှစ်လုံး, AZ မတူတဲ့ private app subnet တွေမှာ, **public IP မပေး**
- App SG: ALB SG ကနေပဲ app port
- SSH က bastion/SSM ကနေတစ်ဆင့် (Week 23) — private server ကို တိုက်ရိုက် မဝင်ရ
- DB အချက်အလက်ကို **environment variable** နဲ့ ပေး, code/Git ထဲ မထည့်ရ (Week 14)

### Theory: RDS Tier
- DB subnet group = private DB subnet နှစ်ခု
- **Multi-AZ** ဖွင့် (primary + standby တခြား AZ မှာ)
- **PubliclyAccessible = No** — အရေးကြီးဆုံး setting
- DB SG: app SG ကနေပဲ 5432
- အသေးဆုံး size, lab ပြီးရင် snapshot မယူဘဲ ဖျက်

### Theory: Verify Layer by Layer
1. App ထဲကနေ `nc -vz <rds-endpoint> 5432` — DB port ရောက်လား
2. Target group healthy ဖြစ်လား
3. ALB DNS ကို `curl` — app အဖြေ ရလား
4. App တစ်လုံး ရပ်ကြည့် — ALB က ကျန်တစ်လုံးနဲ့ ဆက်ဖြေလား

```bash
aws ec2 run-instances --image-id ami-0abc123 --instance-type t3.micro --subnet-id subnet-0abc123 --security-group-ids sg-0abc123 --no-associate-public-ip-address
nc -vz db.example.internal 5432
curl -s http://lab-alb-123456.ap-southeast-1.elb.amazonaws.com/health
aws rds describe-db-instances --query 'DBInstances[].{id:DBInstanceIdentifier,public:PubliclyAccessible,multiAZ:MultiAZ}'
```
`nc` timeout = SG/route ပြဿနာ, refused = ရောက်ပေမယ့် DB နားမထောင်နေ။ RDS public true ဖြစ်နေရင် ချက်ချင်း ပြင်။

### Theory: When an AZ Dies
AZ-a ကျရင် — ALB node တစ်ခု ကျန်, app တစ်လုံး ကျန်, RDS က standby ကို failover (endpoint နာမည် မပြောင်း)။ Site ဆက်တက်နေတယ်။ **တစ်ခုခု ကျတာက ပုံမှန်, စနစ်တစ်ခုလုံး ကျတာက design အမှား။**

Real life case — app တစ်လုံး disk ပြည့်ပြီး ကျသွားတယ်, health check က ဖယ်ထုတ်လိုက်လို့ user မသိလိုက်ဘူး။ Server တစ်လုံးတည်းဆိုရင် ဒါက downtime ပဲ။

---

## Lesson 4 — VPC Peering Intro and Transit Gateway

### Theory: VPC Peering
VPC နှစ်ခုကို private အဖြစ် တိုက်ရိုက် ချိတ်တာ။ Peering accept ပြီးရင် **route table နှစ်ဖက်လုံး**မှာ တစ်ဖက် CIDR ဆီ route ထည့်ရတယ် — မထည့်ရင် traffic မသွား။

### Theory: Peering Limits
- CIDR ထပ်နေရင် ချိတ်မရ
- **Transitive မဖြစ်** — A-B, B-C ရှိရင် A က C ကို မရောက်
- VPC ၁၀ ခု = peering ၄၅ တွဲ — scale မဖြစ်

### Theory: Transit Gateway
အလယ်မှာ hub တစ်ခု, VPC တိုင်းက TGW နဲ့ တစ်ခါပဲ ချိတ်။ Office network ကိုလည်း VPN နဲ့ ချိတ်လို့ရ။ ဒါပေမယ့် **TGW က ပိုက်ဆံကုန်တယ်** — lab မှာ ဆောက်စရာမလို, concept သိရင် လုံလောက်။

| အခြေအနေ | ရွေးချယ်မှု |
|---|---|
| VPC နှစ်ခုတည်း, ရိုးရှင်း | Peering |
| VPC အများကြီး, တိုးဖို့ရှိ, office ပါ | Transit Gateway |

```bash
aws ec2 create-vpc-peering-connection --vpc-id vpc-0aaa111 --peer-vpc-id vpc-0bbb222
aws ec2 accept-vpc-peering-connection --vpc-peering-connection-id pcx-0abc123
aws ec2 create-route --route-table-id rtb-0abc123 --destination-cidr-block 10.1.0.0/16 --vpc-peering-connection-id pcx-0abc123
```
Accept လုပ်ပြီး ပြီးပြီထင်တာ အဖြစ်အများဆုံး အမှား — route က အဓိက။

Real life case — peering နဲ့ ချိတ်လာတာ VPC ၁၅ ခုရောက်တော့ route table တွေ ရှုပ်ပွသွားတယ်, TGW ပြောင်းမှ ရှင်းသွားတယ်။

---

## Lesson 5 — Guided Lab: Build, Diagram, Break, Clean Up

> ⚠️ Budget alert စစ်, အသေးဆုံး size သုံး, ဒီနေ့ ဆောက်ရင် ဒီနေ့ ဖျက်။

### Step 1 — Draw the Diagram
VPC, subnet ၆ ခု, SG chain, traffic flow မြှားတွေ စာရွက်ပေါ်မှာ ဆွဲ။

### Step 2 — Build the Network
VPC → subnet → IGW → route table → SG။ NAT **မဆောက်**ပါနဲ့ (cost)။

### Step 3 — Build DB, App, ALB
RDS Multi-AZ private → app EC2 နှစ်လုံး private (AZ မတူ) → ALB + target group, healthy စောင့်ကြည့်။

### Step 4 — Verify Layer by Layer
```bash
nc -vz db.example.internal 5432
curl -s http://lab-alb-123456.ap-southeast-1.elb.amazonaws.com/health
```

### Step 5 — Break It on Purpose
```bash
aws ec2 stop-instances --instance-ids i-0abc123
curl -s http://lab-alb-123456.ap-southeast-1.elb.amazonaws.com/
```
Site ဆက်တက်နေရင် HA အလုပ်လုပ်နေပြီ။ Instance ပြန်စပြီး healthy ပြန်ဖြစ်တာ ကြည့်။

### Step 6 — Clean Up and Commit
အစဉ်: ALB → target group → EC2 → RDS (snapshot မယူဘဲ) → SG → subnet → IGW → VPC။ Billing မှာ ကျန်တာ ရှိလား စစ်, diagram + မှတ်စု commit လုပ်။
```bash
aws elbv2 delete-load-balancer --load-balancer-arn arn:aws:elasticloadbalancing:...:loadbalancer/app/lab-alb/abc123
git add . && git commit -m "week 24 3-tier notes" && git push
```

---

## Exam Cases
> Case 1: interview မှာ 3-tier architecture ကို whiteboard မှာ ဆွဲပြခိုင်းတယ်။ ဘယ်လို ရှင်းပြမလဲ?

Traffic flow ကို မြှားနဲ့ အရင်ဆွဲ။ Tier တိုင်း ဘယ် subnet, AZ နှစ်ခု ဘာကြောင့်, SG chain ဘယ်သူက ဘယ်သူ့ကို ဝင်လို့ရ ရှင်းပြ။ တစ်ခုခု ကျရင် ဘာဖြစ်မလဲ ထည့်ပြော။

> Case 2: ALB က 503 ပြနေတယ်, app server တွေက run နေတယ်။ ဘာတွေ အစဉ်လိုက် စစ်မလဲ?

Target health + reason အရင်ကြည့်။ Health path 200 ပြန်လား, app SG က ALB ကနေ ဖွင့်ထားလား, app တကယ် နားထောင်နေလား။ Instance run နေတာနဲ့ app ကျန်းမာတာ မတူဘူး။

> Case 3: Peering accept လုပ်ပြီးပေမယ့် private IP နဲ့ ping မရဘူး။ ဘာလိုနေလဲ?

Route table နှစ်ဖက်လုံး route ရှိလား, SG က တစ်ဖက် CIDR ကနေ ဖွင့်ထားလား, CIDR ထပ်နေလား စစ်ပါ။

---

## Cheat Sheet
```bash
aws ec2 describe-availability-zones --region ap-southeast-1   # AZ စာရင်း
dig +short example.com                                        # DNS အဖြေ တိုတို
aws ec2 create-vpc --cidr-block 10.0.0.0/16                   # VPC ဆောက်
aws ec2 create-subnet --vpc-id <id> --cidr-block 10.0.1.0/24 --availability-zone <az>
aws ec2 describe-route-tables --filters Name=vpc-id,Values=<id>   # public/private စစ်
aws elbv2 describe-target-health --target-group-arn <arn>     # target healthy လား
nc -vz db.example.internal 5432                               # DB port ရောက်လား
curl -s http://<alb-dns>/health                              # ALB ကနေ app စမ်း
aws rds describe-db-instances                                 # RDS public/multiAZ စစ်
aws ec2 stop-instances --instance-ids i-0abc123               # HA စမ်းဖို့ တစ်လုံးရပ်
```
- 3-tier = public ALB → private app (AZ x2) → private DB (Multi-AZ)
- Public/private ကို **route table** က ဆုံးဖြတ်တယ်
- SG chain: internet→ALB, ALB SG→app, app SG→DB
- Health check fail = ALB က အလိုအလျောက် ဖယ်ထုတ်
- Peering က transitive မဖြစ် — VPC များရင် Transit Gateway
- Lab ပြီးရင် **အကုန်ဖျက်**, bill စစ်

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Software Design — Coupling, Layers and Quality](#/deep/software-design)** — Advanced ဆိုတာ framework အသစ်မဟုတ်ဘူး — coupling နည်းအောင်၊ cohesion မြင့်အောင် design လုပ်နိုင်တာပါ။ ဒီအပတ် ဆောက်တာတွေကို အဲဒီမျက်လုံးနဲ့ ပြန်ကြည့်ပါ။
