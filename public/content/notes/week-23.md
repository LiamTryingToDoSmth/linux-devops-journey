# Week 23 Notes — Cloud Services — ALB, RDS and Route 53
31 May – 6 Jun 2027 · Cloud & Cloud Networking

## Goal
Managed service တွေ သုံးပြီး ကိုယ်တိုင် ထိန်းရတာ လျှော့။ ဒီအပတ်မှာ managed service တွေ သုံးပြီး ကိုယ်တိုင် ထိန်းရတာ လျှော့တဲ့ နည်းကို သင်မယ် — ALB/NLB (cloud load balancer)၊ RDS (managed database)၊ Route 53 (DNS)၊ bastion host တွေ ပါမယ်။ ⚠️ Cost သတိပေးချက် အရေးကြီးတယ် — ALB နဲ့ RDS က တစ်နာရီ ဖြတ်ခ ရှိတယ်၊ free tier ကျော်ရင် တစ်လ ထားရင် သိသာတဲ့ ပမာဏ ကျတယ်။ Lab ကို တစ်ထိုင်တည်း လုပ်ပြီး ပြီးတာနဲ့ အစဉ်လိုက် ဖျက်ပါ (ALB → target group → EC2 → RDS)၊ budget alert ရှိတာ အရင် အတည်ပြုပါ။ မသေချာရင် lab ကို console မှာ ကြည့်ရုံ လုပ်ပြီး ဆောက်တာ ရပ်ထားပါ။


---

## Lesson 1 — ALB vs NLB: Layer 7 vs Layer 4

AWS မှာ load balancer အမျိုးအစား အဓိက နှစ်ခု ရှိတယ်။ **ALB (Application Load Balancer)** က **Layer 7** (HTTP/HTTPS အဆင့်) မှာ အလုပ်လုပ်တယ် — URL path (`/api/*` ကို server အစုတစ်ခု၊ `/images/*` ကို နောက်တစ်ခု)၊ host name၊ header တွေကို ကြည့်ပြီး routing ဆုံးဖြတ်နိုင်တယ်။ Web app အတွက် စံ ရွေးချယ်မှုက ALB ပဲ။ HTTPS certificate ကို ALB မှာ တပ်ပြီး TLS ကို ALB မှာတင် အဆုံးသတ်တာ (TLS termination) လုပ်လို့ရတယ်။

**NLB (Network Load Balancer)** က **Layer 4** (TCP/UDP အဆင့်) မှာ အလုပ်လုပ်တယ် — HTTP အကြောင်းအရာကို မကြည့်ဘဲ connection ကို server ဆီ တိုက်ရိုက် လွှဲပေးတယ်။ အရမ်းမြန်ပြီး latency နည်းတယ်၊ static IP ပေးလို့ရတယ်။ သုံးတဲ့နေရာက — HTTP မဟုတ်တဲ့ protocol တွေ (game server၊ MQTT၊ database port)၊ အရမ်းမြန်ဖို့ လိုတဲ့ အခြေအနေ၊ ပုံသေ IP လိုတဲ့ အခြေအနေ။ VPN လို TCP/UDP traffic အတွက် NLB သဘောတရားက ဆိုင်တယ် — ALB က HTTP ပဲ နားလည်လို့ VPN traffic ကို မလွှဲနိုင်ဘူး။

ALB/NLB နှစ်ခုလုံးက **managed service** ဖြစ်တယ် — AWS က LB server တွေကို ထိန်းပေးတယ်၊ AZ အများကြီးမှာ အလိုလို ပျံ့နေတယ်၊ traffic များလာရင် အလိုလို scale လုပ်တယ်။ Week 20 မှာ သင်ခဲ့တဲ့ "LB ကိုယ်တိုင်က SPOF" ပြဿနာကို managed LB က ဖြေရှင်းပေးတယ် — ကိုယ်တိုင် nginx LB နှစ်လုံး ထိန်းစရာ မလိုတော့ဘူး။ အပေးအယူက **cost** ပဲ — ALB/NLB က တစ်နာရီ ဖြတ်ခ + traffic ပမာဏ ဖြတ်ခ ရှိတယ်။

ရွေးချယ်နည်း အကျဉ်း — website/web app/API ဆိုရင် **ALB**၊ HTTP မဟုတ်တဲ့ TCP/UDP ဒါမှမဟုတ် static IP လိုရင် **NLB**။ ALB က path-based routing၊ host-based routing၊ HTTPS termination၊ user authentication integration တွေ ရတယ်။ NLB က မြန်နှုန်း၊ static IP၊ TCP/UDP support ရတယ်။ နှစ်ခုလုံးက target group နဲ့ health check ကို သုံးတယ် (Module 2)။ Lab မှာ ALB ကို သုံးမယ် — web app အတွက် အသုံးအများဆုံးမို့ပဲ။

⚠️ Cost အသေးစိတ် — ALB က run နေတဲ့ နာရီတိုင်း ဖြတ်ပြီး lab ကို တစ်နာရီ လုပ်ရင် cent အနည်းငယ် ပဲ ကျပေမယ့် **မေ့ထားပြီး တစ်လ ထားရင်** ဒေါ်လာ ဆယ်ဂဏန်း ကျသွားမယ်။ Lab မစခင် budget alert စစ်၊ lab ပြီးတာနဲ့ ALB ကို အရင် ဖျက်၊ ပြီးရင် target group/EC2/RDS ကို အစဉ်လိုက် ဖျက်ပါ။ Cleanup ကို lab ရဲ့ အစိတ်အပိုင်းအဖြစ် သတ်မှတ်ပါ။

Real life case — web app တစ်ခုက nginx LB ကို ကိုယ်တိုင် ထိန်းနေရပြီး LB server ကျသွားတိုင်း site တစ်ခုလုံး ကျတယ်။ ALB ကို ရွှေ့လိုက်တော့ LB က AZ နှစ်ခုမှာ အလိုလို ပျံ့နေပြီး health check က ကျတဲ့ app server ကို အလိုလို ဖယ်ပေးတယ်။ ထိန်းရတာ လျော့သွားပေမယ့် လစဉ် ALB cost တစ်ခု တိုးလာတယ် — ဒါက managed service ရဲ့ အပေးအယူပဲ၊ ကိုယ့် အချိန်နဲ့ ငွေ လဲတာပဲ။

### Commands and Tasks
```bash
aws elbv2 describe-load-balancers --region ap-southeast-1 --query "LoadBalancers[].[LoadBalancerName,Type,State.Code]" --output table
aws elbv2 describe-target-groups --region ap-southeast-1 --output table
aws elbv2 create-load-balancer --name lab-alb --type application --subnets subnet-0123456789abcdef0 subnet-0123456789abcdef1 --region ap-southeast-1
```
- `aws elbv2 describe-load-balancers --region ap-southeast-1 --query "LoadBalancers[].[LoadBalancerName,Type,State.Code]" --output table` — Load balancer စာရင်း အမျိုးအစား/state နဲ့ ကြည့်တယ်။ Expected output: နာမည်/type (application/network)/state ဇယား ဒါမှမဟုတ် အလွတ်။ Common failure: region မှားရင် အလွတ်ပြမယ်။ Lab အစမှာ baseline မှတ်ထားပြီး ပြီးရင် အကြွင်း စစ်ပါ။
- `aws elbv2 describe-target-groups --region ap-southeast-1 --output table` — Target group စာရင်း ကြည့်တယ်။ Expected output: target group နာမည်/protocol/port ဇယား။ Common failure: ALB ဖျက်ပြီးလည်း target group ကျန်နေတတ်တယ် — cleanup မှာ နှစ်ခုလုံး ဖျက်ပါ (target group က cost မရှိပေမယ့် အကြွင်း မထားသင့်ဘူး)။
- `aws elbv2 create-load-balancer --name lab-alb --type application --subnets subnet-0123456789abcdef0 subnet-0123456789abcdef1 --region ap-southeast-1` — ALB ဆောက်တဲ့ CLI ပုံစံ (subnet ID တွေက ဥပမာ — public subnet နှစ်ခုရဲ့ တကယ့် ID နဲ့ အစားထိုးပါ)။ Expected output: ARN/DNS ပါတဲ့ JSON။ Cost သတိ — ALB က ဆောက်တာနဲ့ တစ်နာရီ ဖြတ်ခ စတက်တယ်၊ lab ပြီးတာနဲ့ ဖျက်ပါ။ Common failure: subnet က AZ တစ်ခုတည်းမှာ ဆိုရင် error ပြမယ်။

---

## Lesson 2 — Target Groups and Health Checks

**Target group** ဆိုတာ LB က traffic ပို့မယ့် server အစုပဲ — EC2 instance တွေ၊ IP တွေ၊ ဒါမှမဟုတ် container တွေ ဖြစ်နိုင်တယ်။ ALB ရဲ့ **listener** က port (ဥပမာ 80/443) မှာ နားထောင်ပြီး rule အလိုက် target group ဆီ ပို့တယ် — ဥပမာ `/api/*` က api-target-group၊ ကျန်တာက web-target-group။ Target group တစ်ခုချင်းစီမှာ ကိုယ်ပိုင် health check setting ရှိတယ်။

**Health check** က target တစ်ခုချင်းစီကို အချိန်မှန် တောင်းကြည့်တယ် — ပုံမှန်အားဖြင့် HTTP GET `/health` ဒါမှမဟုတ် `/` ကို တောင်းပြီး 200 ပြန်လာမှ ကျန်းမာတယ်လို့ သတ်မှတ်တယ်။ Setting တွေက — interval (ဘယ်နှစ် စက္ကန့်တိုင်း စစ်မလဲ)၊ timeout၊ healthy threshold (ဘယ်နှစ် ခါ အောင်မြင်မှ ပြန်ထည့်မလဲ)၊ unhealthy threshold (ဘယ်နှစ် ခါ ကျမှ ဖယ်မလဲ)။ Week 20 failover ရဲ့ detection အဆင့်က ဒါပဲ — interval တိုရင် မြန်မြန် သိပေမယ့် server ကို ဝန်ပိုစေတယ်။

Health check endpoint design — `/health` က ရိုးရှင်းပြီး မြန်ရမယ်၊ ဒါပေမယ့် အဓိပ္ပာယ် ရှိရမယ်။ Server အသက်ရှင်ရုံ ပြန်ဖြေတာက အခြေခံပဲ။ Database ချိတ်မိလားပါ စစ်ရင် ပိုမှန်ပေမယ့် database ခဏ နှေးတာနဲ့ app server အကုန် unhealthy ဖြစ်ပြီး site တစ်ခုလုံး ကျသွားနိုင်တယ်။ ပုံမှန် အလေ့အကျင့်က — LB health check က app အသက်ရှင်လား ပဲ စစ်ပြီး database ပြဿနာကို monitoring/alert နဲ့ သီးခြား စစ်တာပဲ။

**Deregistration delay / connection draining** — server တစ်ခုကို target group က ဖယ်လိုက်ရင် (deploy/update အတွက်) လက်ရှိ connection တွေကို ပြီးအောင် စောင့်ပေးတဲ့ အချိန်ပဲ။ ဒါမရှိရင် update လုပ်တိုင်း user connection တွေ ပြတ်သွားမယ်။ **Sticky session** ကိုလည်း target group မှာ ဖွင့်လို့ရတယ် — Week 18 မှာ သင်ခဲ့သလို ယာယီနည်းပဲ ဖြစ်ပြီး shared session store က ပိုကောင်းတယ် ဆိုတာ သတိရပါ။

ပြဿနာ ရှာနည်း — ALB က 502/503 ပြန်လာရင် အကြောင်းအများစုက target တွေ unhealthy ဖြစ်နေတာ ဒါမှမဟုတ် target မရှိတာပဲ။ စစ်ရမှာတွေက — target group health status (console/CLI)၊ app server က port မှာ နားထောင်နေလား၊ security group က ALB SG ကနေ app port ကို ခွင့်ပြုထားလား၊ health check path က မှန်လား (404 ပြန်နေရင် unhealthy ဖြစ်မယ်)။ ဒီအစဉ်နဲ့ စစ်ရင် အကြောင်းရင်း တွေ့မယ်။

Real life case — ALB တင်ပြီးမှ site က 503 ပြနေတယ်။ App server တွေက run နေပြီး တိုက်ရိုက် တောင်းရင် အလုပ်လုပ်တယ်။ စစ်ကြည့်တော့ health check path က `/health` ဖြစ်နေပေမယ့် app မှာ အဲဒီ endpoint မရှိလို့ 404 ပြန်နေပြီး target အကုန် unhealthy ဖြစ်နေတာ။ Health check path ကို `/` ပြောင်းလိုက်တော့ target တွေ healthy ဖြစ်ပြီး site ပြန်တက်လာတယ်။ သင်ခန်းစာ — 503 ဆိုရင် target health ကို အရင် စစ်ပါ။

### Commands and Tasks
```bash
aws elbv2 describe-target-health --region ap-southeast-1 --target-group-arn arn:aws:elasticloadbalancing:ap-southeast-1:123456789012:targetgroup/lab-tg/0123456789abcdef
curl -s -o /dev/null -w "%{http_code}\n" http://lab-alb-123456789.ap-southeast-1.elb.amazonaws.com/
for i in 1 2 3 4; do curl -s http://lab-alb-123456789.ap-southeast-1.elb.amazonaws.com/; done
aws elbv2 register-targets --target-group-arn arn:aws:elasticloadbalancing:ap-southeast-1:123456789012:targetgroup/lab-tg/0123456789abcdef --targets Id=i-0123456789abcdef0 --region ap-southeast-1
```
- `aws elbv2 describe-target-health --region ap-southeast-1 --target-group-arn arn:aws:elasticloadbalancing:ap-southeast-1:123456789012:targetgroup/lab-tg/0123456789abcdef` — Target group ထဲက target တွေရဲ့ health status ကြည့်တယ် (ARN က ဥပမာ — describe-target-groups က တကယ့် ARN နဲ့ အစားထိုးပါ)။ Expected output: target ID နဲ့ healthy/unhealthy state JSON။ Common failure: ARN မှားရင် error ပြမယ်။ Unhealthy ဆိုရင် reason ကို ကြည့်ပါ။
- `curl -s -o /dev/null -w "%{http_code}\n" http://lab-alb-123456789.ap-southeast-1.elb.amazonaws.com/` — ALB DNS နာမည်ကနေ site ကို တောင်းကြည့်တယ် (DNS နာမည်က ဥပမာ — console က တကယ့် ALB DNS နဲ့ အစားထိုးပါ)။ Expected output: 200။ Common failure: 503 ဆိုရင် target unhealthy/မရှိ၊ 502 ဆိုရင် target က အဖြေ မှားပြန်နေတာ။ Target health ကို အရင် စစ်ပါ။
- `for i in 1 2 3 4; do curl -s http://lab-alb-123456789.ap-southeast-1.elb.amazonaws.com/; done` — ALB ကို လေးခါ တောင်းပြီး backend server အလှည့်ကျ ပြောင်းလား ကြည့်တယ် (DNS က ဥပမာ)။ Expected output: server နာမည်/hostname အလှည့်ကျ ပြောင်းနေတာ (app က hostname ပြရင်)။ Common failure: အမြဲ တစ်ခုတည်း ပြန်လာရင် sticky ဖွင့်ထားတာ ဒါမှမဟုတ် target တစ်ခု unhealthy ဖြစ်နေတာ။
- `aws elbv2 register-targets --target-group-arn arn:aws:elasticloadbalancing:ap-southeast-1:123456789012:targetgroup/lab-tg/0123456789abcdef --targets Id=i-0123456789abcdef0 --region ap-southeast-1` — EC2 instance ကို target group ထဲ ထည့်တဲ့ CLI ပုံစံ (ARN နဲ့ instance ID က ဥပမာ)။ Expected output: ဘာမှ မပြဘူး (အောင်မြင်)။ Common failure: instance က တခြား VPC မှာ ဆိုရင် error ပြမယ်။ Health check အောင်မြင်မှ traffic ရမယ်။

---

## Lesson 3 — RDS: Managed Database in a Private Subnet

**RDS (Relational Database Service)** ဆိုတာ AWS က ထိန်းပေးတဲ့ managed database ပဲ — MySQL၊ PostgreSQL စတဲ့ engine တွေ ရွေးလို့ရတယ်။ AWS က လုပ်ပေးတာတွေက — server ထိန်းတာ၊ OS/database patch တင်တာ၊ အလိုအလျောက် backup (နေ့တိုင်း snapshot + point-in-time recovery)၊ failover အတွက် standby replica (Multi-AZ)။ ကိုယ်က လုပ်ရတာက — schema/data၊ query၊ permission၊ security group config ပဲ။ ကိုယ်တိုင် EC2 မှာ database တင်ထိန်းတာနဲ့ ယှဉ်ရင် အလုပ် အများကြီး လျော့တယ်။

**Multi-AZ** ဆိုတာ RDS ကို AZ နှစ်ခုမှာ primary + standby အဖြစ် ထားတာပဲ — primary ကျသွားရင် AWS က standby ကို အလိုလို promote လုပ်ပြီး DNS endpoint က အဲဒီဆီ ညွှန်းသွားတယ် (failover က မိနစ်ပိုင်း ကြာတတ်တယ်)။ Week 20 replication/failover သဘောတရားကို managed ပုံစံနဲ့ ရတာ။ **Read replica** က သီးခြားပဲ — read ဝန် ခွဲဖို့ replica ထပ်ထည့်တာ။ Multi-AZ က HA အတွက်၊ read replica က scale အတွက် — မရောပါနဲ့။

**DB subnet group** — RDS ကို ထားမယ့် private subnet အစုကို သတ်မှတ်ရတယ်၊ AZ အနည်းဆုံး နှစ်ခုက subnet တွေ ပါရတယ် (Multi-AZ အတွက်)။ RDS ကို **private subnet မှာပဲ** ထားပါ၊ **Publicly accessible = No** ထားပါ။ Security group မှာ database port (PostgreSQL 5432/MySQL 3306) ကို **app server SG ကနေပဲ** ခွင့်ပြုပါ၊ 0.0.0.0/0 လုံးဝ မဖွင့်ပါနဲ့။ Exam case (database ကို internet က ဝင်လို့ရနေတယ်) က ဒီစည်းကမ်း ချိုးဖောက်ထားတာပဲ။

⚠️ **Cost** — RDS က instance အရွယ်အစားအလိုက် တစ်နာရီ ဖြတ်ခ + storage ဖြတ်ခ ရှိတယ်။ Free tier မှာ အသေးဆုံး instance က လအနည်းငယ် အခမဲ့ ရတတ်ပေမယ့် account/region အလိုက် ကွဲတယ် — console မှာ label စစ်ပါ။ Multi-AZ ဖွင့်ရင် cost က နှစ်ဆ နီးပါး တက်တယ် — lab မှာ Multi-AZ **မဖွင့်ပါနဲ့**။ Lab ပြီးရင် RDS ကို delete လုပ်ပါ (final snapshot မေးရင် lab အတွက် skip ရွေးပါ၊ snapshot က cost ဆက်ရှိတယ်)။

App က RDS ကို ချိတ်ပုံ — RDS endpoint DNS နာမည် (ဥပမာ `lab-db.abc123.ap-southeast-1.rds.amazonaws.com`)၊ port၊ database နာမည်၊ username/password နဲ့ ချိတ်တယ်။ Password ကို code ထဲ မထည့်ဘဲ environment variable/secrets manager ကနေ ဖတ်ပါ။ RDS က private subnet မှာ ရှိလို့ ကိုယ့် computer ကနေ တိုက်ရိုက် ချိတ်လို့မရဘူး — bastion host ကနေတစ်ဆင့် ဝင်ရတယ် (Module 4) ဒါမှမဟုတ် app server ကနေပဲ ချိတ်ရတယ်။ ဒါက အဆင်မပြေသလို ထင်ရပေမယ့် လုံခြုံရေးအတွက် တမင် လုပ်ထားတာပဲ။

Real life case — exam case အတိုင်းပဲ၊ database ကို internet ကနေ တိုက်ရိုက် ဝင်လို့ရနေတယ်။ စစ်ကြည့်တော့ RDS က public subnet မှာ ရှိပြီး Publicly accessible = Yes၊ security group မှာ DB port ကို 0.0.0.0/0 ဖွင့်ထားတာ။ Bot တွေက password စမ်းနေပြီ။ ပြင်နည်းက — RDS ကို private subnet ကို ရွှေ့ (ဒါမှမဟုတ် snapshot ကနေ private မှာ ပြန်ဆောက်)၊ publicly accessible ပိတ်၊ SG source ကို app SG ပဲ ခွင့်ပြု၊ password အသစ် ပြောင်း။ Network အဆင့်မှာ ပိတ်ထားတာက အကောင်းဆုံး ကာကွယ်မှုပဲ။

### Commands and Tasks
```bash
aws rds describe-db-instances --region ap-southeast-1 --query "DBInstances[].[DBInstanceIdentifier,Engine,DBInstanceStatus,PubliclyAccessible]" --output table
aws rds describe-db-subnet-groups --region ap-southeast-1 --output table
dig +short lab-db.abc123.ap-southeast-1.rds.amazonaws.com
aws rds create-db-instance --db-instance-identifier lab-db --db-instance-class db.t3.micro --engine postgres --master-username labadmin --allocated-storage 20 --db-subnet-group-name lab-db-subnets --no-publicly-accessible --region ap-southeast-1
```
- `aws rds describe-db-instances --region ap-southeast-1 --query "DBInstances[].[DBInstanceIdentifier,Engine,DBInstanceStatus,PubliclyAccessible]" --output table` — RDS instance စာရင်းနဲ့ publicly accessible ဟုတ်/မဟုတ် စစ်တယ်။ Expected output: နာမည်/engine/status/False ဇယား။ Common failure/အန္တရာယ်: PubliclyAccessible က True ဆိုရင် internet က ဝင်လို့ရနေတာ — ချက်ချင်း ပြင်ပါ။ Lab အစမှာ baseline မှတ်ထားပါ။
- `aws rds describe-db-subnet-groups --region ap-southeast-1 --output table` — DB subnet group တွေ ကြည့်တယ် — private subnet တွေ ဟုတ်/မဟုတ်၊ AZ နှစ်ခု ပါလား စစ်ပါ။ Expected output: subnet group နာမည်နဲ့ subnet စာရင်း။ Common failure: subnet group မရှိရင် RDS ဆောက်လို့မရဘူး — private subnet နှစ်ခုနဲ့ အရင် ဆောက်ပါ။
- `dig +short lab-db.abc123.ap-southeast-1.rds.amazonaws.com` — RDS endpoint က ဘယ် IP ကို ညွှန်းလဲ စစ်တယ် (endpoint က ဥပမာ — console က တကယ့် endpoint နဲ့ အစားထိုးပါ)။ Expected output: private IP (10.0.x.x) ပြန်လာရမယ်။ Common failure: public IP ပြန်လာရင် publicly accessible ဖြစ်နေနိုင်တယ် — SG နဲ့ setting စစ်ပါ။ VPC အပြင်ကနေ မေးရင် private IP ကို မြင်ရပေမယ့် ချိတ်လို့မရဘူး။
- `aws rds create-db-instance --db-instance-identifier lab-db --db-instance-class db.t3.micro --engine postgres --master-username labadmin --allocated-storage 20 --db-subnet-group-name lab-db-subnets --no-publicly-accessible --region ap-southeast-1` — RDS ဆောက်တဲ့ CLI ပုံစံ အကျဉ်း (password ကို ဒီမှာ မထည့်ထားဘူး — console မှာ ဆောက်တာ ပိုလုံခြုံတယ်၊ password ကို command history ထဲ မထားရ)။ Cost သတိ — RDS က တစ်နာရီ ဖြတ်ခ ရှိတယ်၊ အသေးဆုံး class သုံး၊ Multi-AZ မဖွင့်ရ၊ ပြီးတာနဲ့ delete လုပ်ပါ။ Common failure: subnet group မရှိရင် error ပြမယ်။

---

## Lesson 4 — Route 53 and Bastion Hosts

**Route 53** ဆိုတာ AWS ရဲ့ DNS service ပဲ — domain ရဲ့ DNS record တွေ စီမံတယ်၊ health check နဲ့ DNS failover လုပ်လို့ရတယ်၊ geo-routing (user ဒေသအလိုက် မတူတဲ့ အဖြေ ပေးတာ) ရတယ်။ Cloudflare DNS နဲ့ သဘောတရား တူတယ် — domain တစ်ခုကို ဘယ် DNS provider သုံးမလဲ ဆိုတာ ရွေးချယ်မှုပဲ။ AWS အတွင်းမှာ ALB/RDS လို resource တွေနဲ့ ချိတ်ရင် **alias record** သုံးလို့ရတယ် — ALB DNS နာမည်ကို ကိုယ့် domain (ဥပမာ `app.example.com`) နဲ့ ညွှန်းတာ။

DNS record အမျိုးအစား ပြန်နွှေးပါ — **A record** က domain → IPv4၊ **CNAME** က domain → နောက် domain နာမည်၊ **alias** က AWS resource (ALB) → domain ညွှန်းတာ (root domain မှာပါ သုံးလို့ရတယ်)။ Route 53 hosted zone ဆောက်ရင် လစဉ် ဖြတ်ခ အနည်းငယ် + query ဖြတ်ခ ရှိတယ် — lab အတွက် domain အစစ် မလိုဘူး၊ ALB DNS နာမည်နဲ့ပဲ စမ်းလို့ရတယ်။ Domain ဝယ်ထားတာ ရှိရင် DNS ကို Cloudflare မှာပဲ ထားပြီး CNAME နဲ့ ALB ကို ညွှန်းလို့လည်း ရတယ်။

**Bastion host (jump host)** ဆိုတာ public subnet မှာ ထားတဲ့ သေးသေး server တစ်ခုဖြစ်ပြီး private subnet ထဲက server/database ကို ဝင်ဖို့ **တစ်ခုတည်းသော တံခါး** အဖြစ် သုံးတယ်။ Admin က bastion ကို SSH ဝင်ပြီး အဲဒီကနေတစ်ဆင့် private server ကို ဆက်ဝင်တယ်။ Bastion ရဲ့ SG မှာ SSH ကို ကိုယ့် IP ပဲ ဖွင့်ထားပြီး private server တွေရဲ့ SG မှာ SSH ကို bastion SG ကနေပဲ ခွင့်ပြုထားတယ်။ ဒါဆိုရင် private server တွေကို internet က တိုက်ရိုက် စမ်းလို့မရဘဲ admin ကတော့ ဝင်လို့ရတယ်။

SSH jump နည်းက `ssh -J` (ProxyJump) နဲ့ တစ်ကြောင်းတည်း ဝင်လို့ရတယ် — `ssh -J ubuntu@<bastion-IP> ubuntu@<private-IP>` ဆိုရင် SSH က bastion ကို အရင် ချိတ်ပြီး private server ဆီ ဆက်သွားပေးတယ်။ Key တွေကို bastion ပေါ် ကူးမထားပါနဲ့ — ကိုယ့် computer က key ကိုပဲ သုံးပြီး agent forwarding ကိုလည်း သတိနဲ့ သုံးပါ။ Bastion ကိုယ်တိုင်က တိုက်ခိုက်ခံရမယ့် နေရာမို့ patch မှန်မှန် တင်၊ SSH ကို ကိုယ့် IP ပဲ ဖွင့်၊ key login ပဲ သုံးပါ။

အခုခေတ် အစားထိုး နည်းက **AWS Systems Manager Session Manager** ပဲ — bastion server မလိုဘဲ AWS console/CLI ကနေ private instance ကို လုံခြုံစွာ ဝင်လို့ရတယ်၊ SSH port ဖွင့်စရာတောင် မလိုဘူး။ ဒါပေမယ့် bastion သဘောတရားကို နားလည်ထားတာက အခြေခံပဲ — cloud မဟုတ်တဲ့နေရာမှာလည်း သုံးတယ်၊ exam မှာလည်း မေးတယ်။ စည်းကမ်းက အတူတူပဲ — **private resource ကို ဝင်ဖို့ ထိန်းချုပ်ထားတဲ့ တံခါး တစ်ခုတည်းပဲ ရှိရမယ်**။

Real life case — RDS ကို private subnet မှာ ထားလိုက်တော့ admin က ကိုယ့် computer ကနေ database ကို တိုက်ရိုက် ချိတ်လို့မရတော့ဘူး။ အရင်က အဆင်ပြေခဲ့တဲ့ အလုပ်က ခက်သွားတယ်။ ဖြေရှင်းနည်းက bastion host ကနေတစ်ဆင့် SSH tunnel ဖွင့်ပြီး database tool ကို အဲဒီ tunnel ကနေ ချိတ်တာပဲ။ အဆင့်တစ်ခု ပိုလာပေမယ့် database က internet ကနေ လုံးဝ မမြင်ရတော့ဘူး။ လုံခြုံရေးနဲ့ အဆင်ပြေမှု အပေးအယူကို နားလည်ပြီး မှန်တဲ့ ဘက်ကို ရွေးတာက engineer အလုပ်ပဲ။

### Commands and Tasks
```bash
ssh -J ubuntu@203.0.113.10 ubuntu@10.0.2.50
dig +short app.example.com
aws route53 list-hosted-zones --output table
ssh -L 5433:lab-db.abc123.ap-southeast-1.rds.amazonaws.com:5432 -J ubuntu@203.0.113.10 ubuntu@10.0.2.50
```
- `ssh -J ubuntu@203.0.113.10 ubuntu@10.0.2.50` — Bastion ကနေတစ်ဆင့် private server ကို ဝင်တယ် (IP တွေက ဥပမာ — bastion public IP နဲ့ private server IP အစစ်နဲ့ အစားထိုးပါ)။ Expected output: private server ရဲ့ prompt။ Common failure: timeout ဆိုရင် bastion SG/private SG rule စစ်ပါ၊ permission denied ဆိုရင် key/user စစ်ပါ။ Key ကို bastion ပေါ် ကူးမထားပါနဲ့။
- `dig +short app.example.com` — Domain က ဘယ် IP/DNS ကို ညွှန်းနေလဲ စစ်တယ် (app.example.com က ဥပမာ)။ Expected output: IP ဒါမှမဟုတ် ALB DNS နာမည်။ Common failure: အဖြေ မရှိရင် DNS record မရှိတာ ဒါမှမဟုတ် TTL ကြောင့် ပျံ့နေတုန်း။ DNS ပြောင်းပြီးရင် resolver အမျိုးမျိုးက စစ်ပါ (Week 20)။
- `aws route53 list-hosted-zones --output table` — Route 53 hosted zone စာရင်း ကြည့်တယ်။ Expected output: zone နာမည်တွေ ဒါမှမဟုတ် အလွတ်။ Common failure: zone မရှိရင် domain DNS က တခြားနေရာ (Cloudflare လိုမျိုး) မှာ ရှိနေတာ ဖြစ်နိုင်တယ် — အဲဒါလည်း အဆင်ပြေတယ်။ Hosted zone က လစဉ် ဖြတ်ခ ရှိလို့ မလိုရင် မဆောက်ပါနဲ့။
- `ssh -L 5433:lab-db.abc123.ap-southeast-1.rds.amazonaws.com:5432 -J ubuntu@203.0.113.10 ubuntu@10.0.2.50` — Bastion ကနေတစ်ဆင့် RDS ကို SSH tunnel ဖွင့်တယ် — localhost:5433 ကို ချိတ်ရင် tunnel ကနေ RDS ဆီ ရောက်တယ် (endpoint/IP တွေက ဥပမာ)။ Expected output: private server prompt၊ tunnel ပွင့်နေမယ်။ Common failure: port 5433 သုံးနေရင် တခြား port ရွေးပါ။

---

## Lesson 5 — Guided Lab: ALB, Two EC2s and Private RDS

⚠️ ဒီ lab က **cost အရှိဆုံး lab** ပဲ — ALB + EC2 နှစ်လုံး + RDS က တစ်နာရီ ဖြတ်ခ ရှိတယ်။ Prerequisite — Week 21 budget alert + IAM/CLI၊ Week 22 VPC (public/private subnet AZ နှစ်ခု) ပြီးထားရမယ်။ Lab ကို **တစ်ထိုင်တည်း** လုပ်ပြီး ပြီးတာနဲ့ cleanup လုပ်ပါ။ Free tier ရှိရင် EC2/RDS အသေးဆုံးက အခမဲ့ ရတတ်ပေမယ့် ALB က free tier မှာ အကန့်အသတ် ရှိတယ် — console မှာ cost ခန့်မှန်းချက် စစ်ပါ။ မသေချာရင် ဆောက်တာ ရပ်ပြီး အဆင့်တွေကို ဖတ်ရုံ လုပ်ပါ။

အဆင့် ၁ — **EC2 နှစ်လုံး** ကို AZ မတူတဲ့ public subnet နှစ်ခုမှာ တင်ပါ (Ubuntu၊ အသေးဆုံး type၊ free-tier label စစ်)။ တစ်ခုချင်းစီမှာ nginx တင်ပြီး index page မှာ ကိုယ့် hostname ပြအောင် လုပ်ပါ — ALB က အလှည့်ကျ ပို့တာ မြင်ရဖို့။ Security group: HTTP 80 ကို ALB SG ကနေပဲ (ဒါမှမဟုတ် lab အတွက် 0.0.0.0/0 ခဏ)၊ SSH 22 ကို ကိုယ့် IP ပဲ။

အဆင့် ၂ — **Target group** ဆောက်ပါ (HTTP 80၊ health check path `/`)၊ EC2 နှစ်လုံးကို register လုပ်ပါ။ အဆင့် ၃ — **ALB** ဆောက်ပါ (internet-facing၊ public subnet နှစ်ခု၊ listener 80 → target group)။ ALB DNS နာမည် ရလာရင် curl နဲ့ လေးခါ တောင်းပြီး hostname အလှည့်ကျ ပြောင်းတာ ကြည့်ပါ။ Target health က healthy ဖြစ်တာ အတည်ပြုပါ — 503 ဆိုရင် Module 2 အစဉ်နဲ့ စစ်ပါ။

အဆင့် ၄ — **RDS** ကို private subnet နှစ်ခုနဲ့ DB subnet group ဆောက်ပြီး အသေးဆုံး instance တင်ပါ (Multi-AZ **မဖွင့်ပါနဲ့**၊ publicly accessible **No**၊ SG source က EC2 SG ပဲ)။ EC2 တစ်ခုကနေ database ကို ချိတ်ကြည့်ပါ (psql/mysql client တင်ပြီး endpoint ကို ချိတ်)။ ကိုယ့် computer ကနေ တိုက်ရိုက် ချိတ်လို့မရတာ သတိထားကြည့်ပါ — ဒါက private ဖြစ်တဲ့ သက်သေပဲ။

အဆင့် ၅ — **Cleanup (အရေးအကြီးဆုံး)** — အစဉ်က: ALB ဖျက် → target group ဖျက် → EC2 နှစ်လုံး terminate → RDS delete (final snapshot skip) → DB subnet group ဖျက် → security group တွေ ဖျက် → (Week 22 VPC ကို ဆက်ထားမလား ဖျက်မလား ဆုံးဖြတ်)။ CLI နဲ့ အကြွင်း စစ် — describe-load-balancers၊ describe-instances၊ describe-db-instances အလွတ် ဖြစ်ရမယ်။ နောက်နေ့ Billing console စစ်ပါ။ ရလဒ်ကို linux-notes ထဲ commit လုပ်ပါ (account ID/endpoint/password မထည့်ရ)။

Real life case — ဒီ lab က production web app architecture ရဲ့ အသေးစား ပုံစံပဲ — ALB (public) → app server တွေ (AZ နှစ်ခု) → RDS (private)။ ဒါကို ကိုယ်တိုင် ဆောက်/ဖျက် လုပ်ဖူးရင် cloud architecture ပုံတွေကို ဖတ်တတ်သွားပြီး ကိုယ့် VPN စနစ်ကို cloud ပေါ် ရွှေ့ဖို့ စဉ်းစားတဲ့အခါ အခြေခံ ရှိသွားမယ်။ Cleanup ကို lab ရဲ့ တစ်ဝက်အဖြစ် သတ်မှတ်ပါ — ဆောက်တတ်ရုံ မဟုတ်ဘဲ ဖျက်တတ်တာပါ engineer အရည်အချင်းပဲ။

### Commands and Tasks
```bash
aws elbv2 describe-load-balancers --region ap-southeast-1 --query "LoadBalancers[].[LoadBalancerName,DNSName,State.Code]" --output table
curl -s http://lab-alb-123456789.ap-southeast-1.elb.amazonaws.com/
aws rds describe-db-instances --region ap-southeast-1 --query "DBInstances[].[DBInstanceIdentifier,DBInstanceStatus,PubliclyAccessible]" --output table
aws elbv2 describe-load-balancers --region ap-southeast-1 --output table && aws ec2 describe-instances --region ap-southeast-1 --filters "Name=instance-state-name,Values=running" --output table && aws rds describe-db-instances --region ap-southeast-1 --output table
aws elbv2 delete-load-balancer --load-balancer-arn arn:aws:elasticloadbalancing:ap-southeast-1:123456789012:loadbalancer/app/lab-alb/0123456789abcdef --region ap-southeast-1
```
- `aws elbv2 describe-load-balancers --region ap-southeast-1 --query "LoadBalancers[].[LoadBalancerName,DNSName,State.Code]" --output table` — Lab အစမှာ ALB baseline စစ်ပြီး ဆောက်ပြီးရင် DNS နာမည် ယူတယ်။ Expected output: ALB နာမည်/DNS/state ဇယား။ Common failure: state က provisioning ဆိုရင် ခဏ စောင့်ပါ။ DNS နာမည်ကို curl စမ်းဖို့ သုံးပါ။
- `curl -s http://lab-alb-123456789.ap-southeast-1.elb.amazonaws.com/` — ALB ကနေတစ်ဆင့် app ကို တောင်းကြည့်တယ် (DNS က ဥပမာ — တကယ့် ALB DNS နဲ့ အစားထိုးပါ)။ Expected output: EC2 တစ်ခုရဲ့ hostname ပါတဲ့ page။ လေးခါ တောင်းရင် hostname အလှည့်ကျ ပြောင်းရမယ်။ Common failure: 503 ဆိုရင် target health စစ်ပါ။
- `aws rds describe-db-instances --region ap-southeast-1 --query "DBInstances[].[DBInstanceIdentifier,DBInstanceStatus,PubliclyAccessible]" --output table` — RDS အခြေအနေနဲ့ publicly accessible False ဖြစ်တာ အတည်ပြုတယ်။ Expected output: နာမည်/available/False။ Common failure: status က creating ဆိုရင် မိနစ်အနည်းငယ် စောင့်ပါ။ True ဆိုရင် ချက်ချင်း ပြင်ပါ။
- `aws elbv2 describe-load-balancers --region ap-southeast-1 --output table && aws ec2 describe-instances --region ap-southeast-1 --filters "Name=instance-state-name,Values=running" --output table && aws rds describe-db-instances --region ap-southeast-1 --output table` — Cleanup ပြီးရင် အကြွင်း စစ်တဲ့ အတွဲလိုက် command — ALB၊ running EC2၊ RDS အလွတ် ဖြစ်ရမယ်။ Expected output: ဇယား သုံးခု အလွတ် (ဒါမှမဟုတ် ကိုယ် တမင် ထားထားတာပဲ)။ Common failure: တစ်ခုခု ကျန်နေရင် cost ဆက်တက်နေမယ် — ဖျက်ပါ။ ဒါက lab ရဲ့ နောက်ဆုံး အဆင့်ပဲ။
- `aws elbv2 delete-load-balancer --load-balancer-arn arn:aws:elasticloadbalancing:ap-southeast-1:123456789012:loadbalancer/app/lab-alb/0123456789abcdef --region ap-southeast-1` — Lab ALB ကို ဖျက်တဲ့ CLI ပုံစံ (ARN က ဥပမာ) — cleanup ရဲ့ ပထမဆုံး အဆင့်၊ တစ်နာရီ ဖြတ်ခ ရပ်ဖို့။ Expected output: ဘာမှ မပြဘူး (အောင်မြင်)။ Common failure: ARN မှားရင် error ပြမယ်။ ပြီးရင် target group/EC2/RDS ကို အစဉ်လိုက် ဖျက်ပါ။

---

## Extra Notes and Lab Details
### Architecture Diagram (Lab)
```
User
  |
  v
ALB (public subnet AZ-a + AZ-b, listener 80)
  |
  +--> EC2 #1 (public subnet AZ-a, nginx, hostname ပြတဲ့ page)
  +--> EC2 #2 (public subnet AZ-b, nginx, hostname ပြတဲ့ page)
  |
  v  (SG source = EC2 SG ပဲ)
RDS (private subnet AZ-a + AZ-b, publicly accessible = No, Multi-AZ = No for lab)

Admin --SSH (ကိုယ့် IP ပဲ)--> Bastion (public) --SSH--> Private server / RDS tunnel
```

### Lab Steps Checklist
1. Budget alert ရှိတာ အတည်ပြု၊ region = ap-southeast-1 စစ်
2. Week 22 VPC မှာ public subnet နှစ်ခု (AZ-a/AZ-b) + private subnet နှစ်ခု ရှိတာ စစ်
3. EC2 နှစ်လုံး တင် (အသေးဆုံး type၊ free-tier label စစ်) — nginx + hostname page
4. Target group ဆောက် (HTTP 80, health check `/`)၊ EC2 နှစ်လုံး register လုပ်
5. ALB ဆောက် (internet-facing၊ public subnet နှစ်ခု၊ listener 80 → target group)
6. ALB DNS ကို curl လေးခါ တောင်း — hostname အလှည့်ကျ ပြောင်းတာ ကြည့်
7. DB subnet group (private subnet နှစ်ခု) ဆောက်
8. RDS တင် — အသေးဆုံး၊ Multi-AZ **No**၊ publicly accessible **No**၊ SG source = EC2 SG
9. EC2 ကနေ RDS ချိတ်ကြည့်၊ ကိုယ့် computer ကနေ တိုက်ရိုက် မရတာ သတိထားကြည့်
10. **Cleanup အစဉ်** — ALB ဖျက် → target group ဖျက် → EC2 terminate → RDS delete (snapshot skip) → DB subnet group ဖျက် → SG ဖျက်
11. CLI နဲ့ အကြွင်း စစ် (ALB/EC2 running/RDS အလွတ်)၊ နောက်နေ့ Billing စစ်
12. ရလဒ်ကို linux-notes ထဲ commit (account ID/endpoint/password မထည့်ရ)

### Cost Warning Table
| Resource | ဖြတ်ခ ပုံစံ | Lab သတိပေးချက် |
|---|---|---|
| ALB | တစ်နာရီ + traffic | ပြီးတာနဲ့ အရင် ဖျက် |
| EC2 | တစ်နာရီ (run နေသလောက်) | အသေးဆုံး type၊ free-tier label စစ် |
| RDS | တစ်နာရီ + storage | Multi-AZ မဖွင့်ရ (cost နှစ်ဆ) |
| NAT gateway | တစ်နာရီ + data | Lab မှာ မဆောက်ရ |
| EBS volume | GB-လ | Terminate ပြီးရင် ကျန်လား စစ် |
| Route 53 zone | လစဉ် + query | မလိုရင် မဆောက်ရ |

### ALB vs NLB Table
| | ALB | NLB |
|---|---|---|
| Layer | 7 (HTTP/HTTPS) | 4 (TCP/UDP) |
| Routing | Path/host/header | Connection တိုက်ရိုက် |
| Static IP | မရ (DNS နာမည်) | ရတယ် |
| သုံးတဲ့နေရာ | Web app/API | TCP/UDP၊ မြန်နှုန်း၊ static IP |

---

## Exam Cases
> Case: database ကို internet ကနေ တိုက်ရိုက် ဝင်လို့ရနေတယ်။ ဘာမှားပြီး ဘယ်လို ပြင်မလဲ။

RDS က public subnet/publicly accessible Yes ဖြစ်နေလား၊ SG မှာ DB port ကို 0.0.0.0/0 ဖွင့်ထားလား စဉ်းစားပါ။ Private subnet ကို ရွှေ့ပုံ၊ publicly accessible ပိတ်ပုံ၊ SG source ကို app SG ပဲ ခွင့်ပြုပုံ၊ password ပြောင်းပုံ စဉ်းစားပါ။ Bastion ကနေတစ်ဆင့် admin ဝင်ပုံလည်း စဉ်းစားပါ။

> Case: ALB တင်ပြီးမှ site က 503 ပြနေတယ်။ App server တွေက run နေတယ်။ ဘာတွေ စစ်မလဲ?

Target group health status ကို အရင် စစ်ပုံ စဉ်းစားပါ။ Health check path က 404 ပြန်နေလား၊ app က port မှာ နားထောင်နေလား၊ SG က ALB SG ကနေ app port ကို ခွင့်ပြုထားလား စဉ်းစားပါ။ Listener rule/target group တွဲထားတာ မှန်လား စဉ်းစားပါ။

> Case: Lab ပြီးသွားပေမယ့် နောက်လမှာ AWS bill က ဒေါ်လာ ဆယ်ဂဏန်း တက်လာတယ်။ ဘာတွေ မေ့ထားနိုင်လဲ၊ ဘယ်လို ကာကွယ်မလဲ?

ALB/RDS/NAT gateway/EBS volume/Elastic IP လို တစ်နာရီ ဖြတ်ခ ရှိတဲ့ resource မေ့ထားနိုင်တာ စဉ်းစားပါ။ Billing/Cost Explorer မှာ service/region ခွဲစစ်ပုံ၊ cleanup checklist နဲ့ အကြွင်း စစ်ပုံ၊ budget alert ထားပုံ စဉ်းစားပါ။

---

## Cheat Sheet
```bash
aws elbv2 describe-load-balancers --region ap-southeast-1 --output table   # ALB/NLB စာရင်း + state ကြည့်
aws elbv2 describe-target-groups --region ap-southeast-1 --output table   # Target group စာရင်း ကြည့်
aws elbv2 describe-target-health --target-group-arn <arn>   # Target health စစ် (503 ဆိုရင် အရင် ဒါ)
curl -s http://lab-alb-123456789.ap-southeast-1.elb.amazonaws.com/   # ALB ကနေ site တောင်း (DNS က ဥပမာ)
aws rds describe-db-instances --region ap-southeast-1 --output table   # RDS စာရင်း + public flag စစ်
aws rds describe-db-subnet-groups --region ap-southeast-1 --output table   # DB subnet group စစ် (private AZ နှစ်ခု)
ssh -J ubuntu@203.0.113.10 ubuntu@10.0.2.50   # Bastion ကနေတစ်ဆင့် private server ဝင်
dig +short app.example.com   # Domain DNS အဖြေ စစ်
aws route53 list-hosted-zones --output table   # Route 53 zone စာရင်း ကြည့်
ALB=L7 HTTP / NLB=L4 TCP-UDP   # LB ရွေးချယ်နည်း
RDS: private subnet + public No + SG source app ပဲ   # Database လုံခြုံရေး စည်းကမ်း
Cleanup: ALB -> TG -> EC2 -> RDS -> subnet group -> SG   # Lab ဖျက်တဲ့ အစဉ် (cost!)
```
