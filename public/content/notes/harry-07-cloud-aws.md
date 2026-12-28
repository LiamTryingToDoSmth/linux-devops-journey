# Module 7 — Cloud Computing: AWS the Harry Way

> Harry Yan Track · Module 7 of 18 · Sources: Harry Yan blog article [59](https://harryyan.uk/article59.html) + book chapter "Cloud Computing: Amazon Web Services" (table of contents only) · Extension material marked where blog doesn't cover.

## Why This Module Exists

Harry Yan ရဲ့ blog မှာ AWS service တစ်ခုချင်းစီကို tutorial လို ရှင်းထားတာ မရှိပါဘူး။
ဒီ module က အဲဒီ gap ကို ဖြည့်တာပါ — ဒါကြောင့် အများစုက extension ဖြစ်ပါတယ်။
ဒါပေမယ့် Harry ရဲ့ အတွေးအခေါ်ကတော့ အလယ်ဗဟိုမှာ ရှိပါတယ်။
Article 59 မှာ သူ ပြောတဲ့ အဓိကအချက်က cloud native tooling ဆိုတာ cloud နဲ့ တိုက်ရိုက် မဆိုင်ဘဲ၊
software operation ကို software နဲ့ပဲ လုပ်တဲ့ DevOps အရွေ့ကနေ ပေါက်ဖွားလာတဲ့ အသီးအပွင့် ဖြစ်တယ်ဆိုတာပါ။
ဆိုလိုတာက AWS ကို သင်တာက console button တွေ မှတ်ဖို့ မဟုတ်ပါဘူး။
"လူ လက်နဲ့ လုပ်နေတဲ့ operation အလုပ်တွေကို software/API နဲ့ အစားထိုးရင် ဘာတွေ ပြောင်းသွားလဲ"
ဆိုတဲ့ မေးခွန်းကို နားလည်ဖို့ပါ။
သူ့စာအုပ် *The Journey to DevOps* ရဲ့ AWS chapter ခေါင်းစဉ်တွေကလည်း ဒီ direction ကိုပဲ ပြပါတယ် —
service models, compute, storage, S3 events, IAM, ပြီးတော့ cultural shifts။
Service နာမည်တွေ မဟုတ်ဘဲ concept တွေ အရင် လာတာပါ။
William အတွက် ဒါက အထူး အရေးကြီးပါတယ်။
မင်းက Vultr Singapore ပေါ်မှာ Safe Route VPN production run နေပြီး Cloudflare Workers/DNS/Tunnel သုံးနေပြီးသားပါ။
ဒါကြောင့် AWS ကို "အသစ်စက်စက် ကမ္ဘာ" လို မသင်ဘဲ၊
မင်း သိပြီးသား Vultr/Cloudflare concept တွေနဲ့ map လုပ်ပြီး သင်ပါမယ်။
Vultr VPS တစ်လုံးက EC2 instance နဲ့ နီးစပ်တယ်၊
Cloudflare DNS က Route 53 နဲ့ နီးစပ်တယ်၊
Cloudflare Workers က Lambda/serverless နဲ့ နီးစပ်တယ် — ဒါပေမယ့် အတိအကျ တူတာ မဟုတ်ပါဘူး။
ကွာခြားချက်တွေကိုပါ မြင်အောင် လုပ်ပါမယ်၊ အဲဒီကွာခြားချက်တွေကပဲ interview နဲ့ production မှာ အမှတ်ရစေတာပါ။
နောက်ဆုံး သတိပေးချက် တစ်ခုက — AWS ကို စမ်းတာက ပိုက်ဆံ ကုန်နိုင်ပါတယ်။
ဒီ module မှာ cost trap တွေကို theory နဲ့ တစ်တန်းတည်း ထားပြီး သင်ပါမယ်။

## How Harry Sees It

Harry ရဲ့ decision framework ကို ဒီ module အတွက် ဒီလို ချုပ်နိုင်ပါတယ်။

- **Operate software with software** — operation အလုပ်ကို လူ လက်နဲ့ ထပ်ခါထပ်ခါ လုပ်နေရရင် အဲဒါ design ပြဿနာပါ။ Cloud API ဆိုတာ အဲဒီအလုပ်တွေကို program နဲ့ လုပ်ခွင့်ပေးတဲ့ တံခါးပါ။
- **One shared goal, measured** — dev က feature များများ၊ ops က failure လုံးဝ မရှိ ဆိုပြီး ရည်မှန်းချက် ကွဲရင် system အားနည်းတယ်။ SLA ကနေ SLO ခွာပြီး error budget နဲ့ နှစ်ဖက်လုံး အမှားလုပ်ခွင့် မျှသုံးရတယ်။
- **Monitoring before automation** — အလိုအလျောက် ပြင်မယ့် software မရေးခင် traffic, resource, network metric တွေ အရင် မြင်ရမယ်။ မမြင်ရတာကို automate လုပ်ရင် အမှားကို မြန်မြန် လုပ်မိတာပဲ ဖြစ်မယ်။
- **Immutability and self-healing** — server ထဲ SSH ဝင်ပြီး လက်နဲ့ ပြင်တာက delay နဲ့ error ကို ဖိတ်ခေါ်တယ်။ အသစ် အစားထိုးလို့ ရတဲ့ ပုံစံ (replace, don't repair) က ပိုခိုင်တယ်။
- **Principles over tools** — AWS service နာမည် ၂၀၀ ကျော် မှတ်စရာ မလိုဘူး။ Compute, storage, network, identity ဆိုတဲ့ အခြေခံ လေးခုကို နားလည်ရင် service အသစ်တွေက အဲဒီအပေါ်မှာ တည်ထားတဲ့ variation တွေပဲ ဖြစ်နေတာ မြင်လာမယ်။
- **Trade-offs with numbers** — "managed service သုံးရင် လွယ်တယ်" ဆိုတာ မလုံလောက်ဘူး။ တစ်လ ဘယ်လောက်၊ egress ဘယ်လောက်၊ လူ အချိန် ဘယ်လောက် သက်သာလဲ ဆိုပြီး ကိန်းဂဏန်းနဲ့ ပြောရမယ်။

ဒီ framework နဲ့ AWS ကို ကြည့်ရင် မေးခွန်းက ပြောင်းသွားတယ်။
"EC2 ဘယ်လို launch လုပ်လဲ" မဟုတ်တော့ဘဲ
"ဒီ workload ကို ငါ ကိုယ်တိုင် run မလား၊ managed ပေးမလား၊ serverless ပေးမလား — ဘာတွေ လဲလှယ်ရလဲ" ဖြစ်သွားတယ်။

## Theory in Depth

### Service Models: IaaS, PaaS, Serverless, SaaS

Book chapter ရဲ့ ပထမဆုံး topic က service models ပါ။ အဓိက idea က "ဘယ်အလွှာအထိ vendor က တာဝန်ယူလဲ" ဆိုတာပါ။

- **IaaS (Infrastructure as a Service)** — vendor က hardware, hypervisor, network အခြေခံ ပေးတယ်။ OS က စပြီး မင်း တာဝန်။ EC2 နဲ့ Vultr VPS က ဒီအမျိုးအစားပါ။ Control အများဆုံး၊ toil လည်း အများဆုံး။
- **PaaS (Platform as a Service)** — runtime/platform ကို vendor က စီမံတယ်။ မင်းက code နဲ့ config ပဲ ပေးရတယ်။ Elastic Beanstalk, App Runner လို service တွေ။ Patching လျော့တယ်၊ ဒါပေမယ့် platform ရဲ့ ကန့်သတ်ချက်ထဲ ဝင်ရတယ်။
- **Serverless / FaaS** — server ဆိုတာ မမြင်ရဘူး၊ event ရောက်မှ function run တယ်၊ run တဲ့ အချိန်/ memory အတွက်ပဲ ပိုက်ဆံ ပေးရတယ်။ Lambda နဲ့ Cloudflare Workers က ဒီပုံစံပါ။ Scale-to-zero ရတယ်၊ ဒါပေမယ့် cold start, execution time limit, state မထားနိုင်တာ စတဲ့ ကန့်သတ်ချက်တွေ ရှိတယ်။
- **SaaS (Software as a Service)** — software တစ်ခုလုံး vendor က run ပေးတယ်။ Gmail, Google Sheets လိုမျိုးပါ။ William ရဲ့ school admin system မှာ Sheets/Apps Script သုံးတာက SaaS အပေါ် တည်ဆောက်တာပါ။

ဒီ spectrum ပေါ်မှာ ရွေ့လေလေ control လျော့လေလေ၊ operational toil လျော့လေလေ ဖြစ်ပါတယ်။
မှားတတ်တဲ့ အတွေးက "serverless က အမြဲ အကောင်းဆုံး" ဆိုတာပါ။
VPN node လို long-lived connection, kernel-level networking လိုတဲ့ workload က Lambda မှာ run လို့ မရပါဘူး။
အဲဒါက IaaS လိုတဲ့ workload ပါ — မင်းရဲ့ Vultr ရွေးချယ်မှုက မှန်တဲ့ အကြောင်းရင်းက ဒါပါပဲ။
ပြောင်းပြန်အနေနဲ့ subscription key issue လုပ်တဲ့ API လို request နည်းနည်း၊ burst ဖြစ်တတ်တဲ့ အလုပ်က Workers/serverless နဲ့ ကိုက်ပါတယ်။

### Compute: Virtual Machines vs Containers (Extension — beyond Harry's blog)

EC2 instance ဆိုတာ hypervisor ပေါ်က VM တစ်လုံးပါ။ Guest OS ကိုယ်ပိုင် ရှိတယ်၊ boot ကြာချိန် မိနစ်ပိုင်း ရှိတယ်၊ isolation ခိုင်တယ်။
Container ကတော့ host kernel ကို မျှသုံးတဲ့ process ပါ (Module 8 မှာ အသေးစိတ် လာပါမယ်)။
AWS မှာ container run ဖို့ ရွေးချယ်စရာ သုံးဆင့် ရှိပါတယ်။

- **EC2 ပေါ်မှာ ကိုယ်တိုင် Docker/Kubernetes** — control အပြည့်၊ patching/scaling ကိုယ့်တာဝန်။
- **ECS/EKS** — orchestrator ကို AWS က စီမံပေးတယ်။ EKS က Kubernetes control plane ကို AWS က run ပေးတာ၊ node တွေကတော့ မင်း စီမံရသေးတယ် (Fargate ဆိုရင် node ပါ မမြင်ရတော့ဘူး)။
- **Fargate / App Runner** — container ပေးလိုက်၊ server မမြင်ရတော့ဘူး။ ဈေးက EC2 ထက် ပိုများတတ်ပေမယ့် toil လျော့တယ်။

Instance type နာမည်တွေကို ဖတ်တတ်ဖို့ လိုပါတယ်။
`t3.micro` ဆိုရင် `t` က burstable general purpose family, `3` က generation, `micro` က size ပါ။
`c` က compute-optimized, `m` က general, `r` က memory-optimized ပါ။
Burstable (t family) က CPU credit စနစ်နဲ့ သွားတယ် — ပုံမှန် နည်းနည်း သုံးပြီး တစ်ခါတလေ burst လုပ်လို့ရတယ်၊ credit ကုန်ရင် throttle ဖြစ်တယ်။
VPN node လို CPU အမြဲ သုံးနေတဲ့ workload ကို t family မှာ ထားရင် credit ကုန်ပြီး နှေးသွားနိုင်တယ်။
ဒါက Vultr မှာလည်း အလားတူ သဘောတရား ရှိပါတယ် — shared CPU plan နဲ့ dedicated CPU plan ကွာတာပါ။

### Storage: Block, File, Object

Book chapter က storage ကို သုံးမျိုးခွဲပါတယ်။ ဒီခွဲခြားမှုက အလွန် အရေးကြီးပါတယ်။

- **Block storage (EBS)** — virtual hard disk ပါ။ EC2 မှာ attach လုပ်ပြီး filesystem format လုပ်ရတယ်။ Database, OS disk အတွက်။ Instance တစ်ခုတည်းက mount လုပ်တာ ပုံမှန်ပါ။ gp3 volume က ဈေးသက်သာပြီး IOPS/throughput ကို size နဲ့ မဆိုင်ဘဲ သီးခြား ညှိလို့ရတယ် (အကြမ်းဖျင်း $0.08/GB-month ဝန်းကျင်၊ region အလိုက် ကွာတယ်)။
- **File storage (EFS)** — NFS shared filesystem ပါ။ Instance အများကြီးက တစ်ပြိုင်တည်း mount လုပ်လို့ရတယ်။ ဒါပေမယ့် EBS ထက် ဈေးကြီးပြီး latency ပိုများတယ်။
- **Object storage (S3)** — file မဟုတ်ဘူး၊ object ပါ။ Bucket ထဲမှာ key နဲ့ သိမ်းတယ်၊ HTTP API နဲ့ ဖတ်ရေးတယ်၊ filesystem လို folder အစစ်အမှန် မရှိဘူး (prefix ပဲ ရှိတယ်)။ Durability အလွန်မြင့်အောင် design လုပ်ထားပြီး ဈေးသက်သာတယ် (Standard အကြမ်းဖျင်း $0.023/GB-month ဝန်းကျင်)။ Cloudflare R2 က ဒီအမျိုးအစားပါ — ကွာခြားချက်က R2 က egress fee မယူတာပါ။

S3 event ဆိုတာ book chapter ရဲ့ သီးခြား topic တစ်ခုပါ။
Object အသစ် တက်လာရင် (ဥပမာ ပုံ upload) S3 က Lambda ကို trigger လုပ်ပြီး thumbnail လုပ်တာမျိုး၊
ဒါမှမဟုတ် queue (SQS) ထဲ message ထည့်တာမျိုး လုပ်လို့ရပါတယ်။
ဒါက "event-driven architecture" ရဲ့ အခြေခံ pattern ပါ — polling လုပ်ပြီး စစ်နေစရာ မလိုဘဲ ဖြစ်ရပ်ဖြစ်မှ အလုပ် စတယ်။
Harry ရဲ့ secret rotation operator (MCSO) အကြောင်းမှာလည်း polling အစား event-driven ကို ရွေးခဲ့တဲ့ အတွေးနဲ့ တူပါတယ်။

### VPC Networking (Extension — beyond Harry's blog)

ဒါက Harry ကိုယ်တိုင် တစ်ချိန်က ရုန်းကန်ခဲ့ရတဲ့ အပိုင်းပါ။
Digest ထဲက သူ့ဇာတ်လမ်းအရ sponsored GCP training မှာ VPC networking (routes, NACL, source NAT) က သူ့ကို အနိုင်ယူခဲ့လို့ ထွက်ခဲ့ရဖူးတယ်။
နှစ်နှစ်လောက်ကြာတော့ အဲဒီ material က လွယ်သွားတယ်လို့ သူ ပြန်ပြောပါတယ်။
ဆိုလိုတာက ဒီအပိုင်းက ခက်တာ ပုံမှန်ပါ — ဒါပေမယ့် ကျော်လို့ ရပါတယ်။

- **VPC** — ကိုယ်ပိုင် private network ပါ။ CIDR block တစ်ခု ရွေးရတယ်၊ ဥပမာ `10.0.0.0/16` ဆိုရင် IP ၆၅,၅၃၆ လုံး ရတယ်။
- **Subnet** — VPC ကို Availability Zone (AZ) အလိုက် ခွဲထားတဲ့ အပိုင်းပါ။ Public subnet ဆိုတာ route table မှာ Internet Gateway ကို route ရှိတဲ့ subnet၊ private subnet ဆိုတာ မရှိတဲ့ subnet ပါ။ "Public/private" က subnet ရဲ့ property မဟုတ်ဘဲ route table ရဲ့ အခြေအနေပါ — ဒါကို နားလည်ရင် VPC တစ်ဝက် နားလည်ပြီ။
- **Route table** — packet ဘယ်သွားမလဲ ဆုံးဖြတ်တဲ့ စည်းမျဉ်းစာရင်းပါ။ အရှည်ဆုံး prefix match (longest prefix match) နဲ့ အလုပ်လုပ်တယ်။
- **Internet Gateway (IGW)** — public subnet ကနေ internet ထွက်ဖို့ တံခါးပါ။
- **NAT Gateway** — private subnet က resource တွေက internet ကို outbound ထွက်လို့ရအောင် (ဥပမာ package update) လုပ်ပေးတယ်၊ inbound တိုက်ရိုက် ဝင်လို့ မရဘူး။ **Cost trap:** NAT Gateway က တစ်နာရီ ခန့်မှန်း $0.045 + data processing fee ရှိလို့ တစ်လ ထားရုံနဲ့ $၃၂ ဝန်းကျင် ကုန်နိုင်တယ်။ Lab မှာ မေ့ထားခဲ့ရင် bill တက်မယ်။
- **Security Group (SG)** — instance ENI အဆင့်မှာ ကပ်တဲ့ stateful firewall ပါ။ Allow rule ပဲ ရှိတယ်၊ return traffic က အလိုအလျောက် ခွင့်ပြုတယ်။
- **NACL** — subnet အဆင့်မှာ ကပ်တဲ့ stateless firewall ပါ။ Allow/Deny နှစ်မျိုးလုံး ရှိတယ်၊ rule number အစဉ်လိုက် စစ်တယ်၊ return traffic အတွက် ephemeral port ကို သီးခြား ခွင့်ပြုရတယ်။

SG vs NACL ကွာခြားချက်က exam မှာရော production မှာပါ ခဏခဏ လာပါတယ်။
နေ့စဉ်အလုပ်မှာ SG ကို အဓိက သုံးပြီး NACL ကို subnet-level guardrail အနေနဲ့ပဲ သုံးတာ များပါတယ်။
Vultr နဲ့ map လုပ်ရင် Vultr firewall က SG နဲ့ နီးစပ်ပြီး၊ Cloudflare က မင်းရဲ့ origin ကို ကာကွယ်တာက WAF/reverse proxy အဆင့် ဖြစ်လို့ မတူပါဘူး။

### Core Services Map (Extension — beyond Harry's blog)

- **EC2** — VM။ Vultr instance နဲ့ တိုက်ရိုက် map ဖြစ်တယ်။
- **EBS** — VM ရဲ့ disk။ Vultr block storage နဲ့ တူတယ်။
- **S3** — object storage။ Cloudflare R2 နဲ့ တူတယ် (egress pricing ကွာတယ်)။
- **RDS** — managed relational database (MySQL/PostgreSQL စသည်)။ Backup, patching, failover (Multi-AZ) ကို AWS က လုပ်ပေးတယ်။ ကိုယ်တိုင် EC2 မှာ Postgres run တာထက် ဈေးပိုများပေမယ့် ည ၃ နာရီ disk ပြည့်တဲ့ ပြဿနာ လျော့တယ်။
- **ALB (Application Load Balancer)** — Layer 7 load balancer၊ HTTP path/host အလိုက် routing လုပ်တယ်၊ health check နဲ့ unhealthy target ကို ဖယ်တယ်။ တစ်လ အခြေခံခ ခန့်မှန်း $၁၆–၁၈ + usage။ Cloudflare က edge မှာ လုပ်ပေးတဲ့ အလုပ်ရဲ့ origin-side version လို့ မြင်လို့ရတယ်။
- **Route 53** — DNS + health-check-based routing။ Cloudflare DNS နဲ့ map ဖြစ်တယ်၊ ဒါပေမယ့် Cloudflare က proxy/CDN/WAF ပါ ပါလာပြီး Route 53 က DNS သက်သက် အဓိကပါ။
- **Lambda** — serverless function။ Cloudflare Workers နဲ့ map ဖြစ်တယ်၊ ဒါပေမယ့် Workers က edge isolate ပုံစံ၊ Lambda က container/VM-based execution environment ပုံစံ ဖြစ်လို့ cold start နဲ့ runtime limit တွေ ကွာတယ်။

### IAM: Users, Groups, Roles, and Policy Evaluation (Extension — beyond Harry's blog)

Book chapter က IAM user/group/role ကို topic အဖြစ် ထည့်ထားပါတယ်။ အသေးစိတ် mechanism က extension ပါ။

- **User** — လူတစ်ယောက် ဒါမှမဟုတ် app တစ်ခုအတွက် long-term identity ပါ။ Access key တွေက long-lived ဖြစ်လို့ ပေါက်ကြားရင် အန္တရာယ် ကြီးတယ်။
- **Group** — user တွေကို စုပြီး policy တစ်ခါတည်း ပေးဖို့ပါ။
- **Role** — ယာယီ ငှားသုံးတဲ့ identity ပါ။ EC2 instance က S3 ဖတ်ချင်ရင် access key ကို disk ပေါ် ထားမယ့်အစား role attach လုပ်တယ်၊ temporary credential က အလိုအလျောက် rotate ဖြစ်တယ်။ **ဒါက အရေးအကြီးဆုံး IAM habit ပါ — key မသိမ်းဘဲ role သုံးပါ။**
- **Policy** — JSON document ပါ။ Effect (Allow/Deny), Action, Resource, Condition တွေ ပါတယ်။

Policy evaluation ရဲ့ စည်းမျဉ်းက ရိုးရှင်းပါတယ်။
Default က implicit deny (ခွင့်မပြုထားရင် မရဘူး)။
Explicit Deny တစ်ခုခု ရှိရင် Allow ဘယ်လောက်ရှိရှိ Deny က နိုင်တယ်။
Allow ရှိပြီး Deny မရှိမှ ခွင့်ပြုတယ်။
ဒီ သုံးချက်ကို သိရင် "permission ပေးထားပါလျက် ဘာလို့ မရတာလဲ" ဆိုတဲ့ ပြဿနာ အများစုကို ရှင်းနိုင်တယ် —
အဖြေက များသောအားဖြင့် explicit deny ဒါမှမဟုတ် resource-based policy နဲ့ identity-based policy နှစ်ခုလုံး ကိုက်ရမယ့် အခြေအနေပါ။
Root account ကို နေ့စဉ် မသုံးရဘူး၊ MFA ဖွင့်ပြီး သိမ်းထားရမယ်။

### Shared Responsibility and Cultural Shifts

Shared responsibility model က "cloud က လုံခြုံတယ်" ဆိုတာ တစ်ဝက်ပဲ မှန်ကြောင်း ပြောတာပါ။
AWS က "security **of** the cloud" (data center, hypervisor, hardware) ကို တာဝန်ယူပြီး
မင်းက "security **in** the cloud" (data, IAM config, SG rule, patching — IaaS ဆိုရင်) ကို တာဝန်ယူရတယ်။
S3 bucket ကို public ဖွင့်မိပြီး data ပေါက်တာက AWS အမှား မဟုတ်ဘူး၊ config အမှားပါ။
Service model အပေါ် တက်လေလေ မင်းတာဝန် လျော့လေလေ ဖြစ်ပေမယ့် data နဲ့ identity တာဝန်က ဘယ်တော့မှ မပျောက်ပါဘူး။

Cultural shift ဆိုတာ book chapter ရဲ့ နောက်ဆုံး topic ပါ။
Cloud မှာ server ကို "pet" လို မွေးမြူစောင့်ရှောက်တာ မဟုတ်ဘဲ "cattle" လို အစားထိုးလို့ရတဲ့ အရာလို သဘောထားရတယ်။
Server တစ်လုံး သေရင် ပြင်ဖို့ မကြိုးစားဘဲ အသစ် launch လုပ်တယ်။
ဒါက Harry ရဲ့ immutability အတွေးနဲ့ တိုက်ရိုက် ဆက်စပ်ပါတယ်။
William ရဲ့ production VPS က လက်ရှိမှာ pet ပုံစံ ဖြစ်နေနိုင်တယ် — အဲဒါက အမှား မဟုတ်ပါဘူး၊ scale နဲ့ ကိုက်တဲ့ ရွေးချယ်မှုပါ။
ဒါပေမယ့် "ဒီ server ပျက်ရင် ဘယ်လောက် မြန်မြန် ပြန်ဆောက်နိုင်လဲ" ဆိုတဲ့ မေးခွန်းကို အမြဲ မေးထားသင့်တယ်။

### Cost Traps (Extension — beyond Harry's blog)

AWS bill shock က beginner တိုင်း ကြုံဖူးတဲ့ အရာပါ။ အဓိက trap တွေက —

- **မေ့ထားတဲ့ resource** — NAT Gateway, ALB, Elastic IP (မသုံးဘဲ ထားရင် ခ), EBS snapshot တွေ။
- **Egress (data transfer out)** — internet ကို data ထွက်တာ ခန့်မှန်း $0.09/GB ဝန်းကျင် က စတယ်။ VPN workload က egress အများကြီး သုံးလို့ AWS မှာ VPN run ရင် Vultr ထက် အများကြီး ဈေးကြီးနိုင်တယ်။ ဒါက မင်းရဲ့ Vultr ရွေးချယ်မှု မှန်ကန်ကြောင်း ကိန်းဂဏန်းနဲ့ ပြတဲ့ ဥပမာပါ။
- **Region ကွာခြားချက်** — Singapore region နဲ့ US region ဈေး မတူဘူး။ Latency အတွက် Singapore ကောင်းပေမယ့် ဈေး စစ်ရမယ်။
- **Free tier အထင်မှား** — free tier က အချိန်အကန့်အသတ်/usage အကန့်အသတ် ရှိတယ်၊ အကန့်အသတ် ကျော်တာနဲ့ ပိုက်ဆံ စဖြတ်တယ်။ လက်ရှိ terms ကို account ဖွင့်ချိန်မှာ သေချာ ဖတ်ပါ။
- **Budget alarm မရှိခြင်း** — $1 budget alarm ကို ပထမဆုံး နေ့မှာပဲ ထားရမယ်။ ဒါက lab ရဲ့ step 1 ပါ။

## Real-Life Cases

**Harry ရဲ့ VPC ဇာတ်လမ်း။** Cloud networking က သူ့ကို training ကနေ ထွက်စေခဲ့ဖူးတယ်။
ဒါပေမယ့် နောက်ပိုင်းမှာ multi-cloud mesh အတွက် Anthos ကို ရွေးချယ်နိုင်တဲ့ အဆင့်ထိ ရောက်သွားတယ်။
သင်ခန်းစာက — route table နဲ့ NAT ကို ပထမအကြိမ် မရှင်းတာက အရည်အချင်း မဟုတ်ဘူး၊ အတွေ့အကြုံ မရှိသေးတာပါ။

**William ရဲ့ VPN mapping။** Safe Route VPN က IaaS (Vultr) + edge/serverless (Cloudflare Workers) + DNS/proxy (Cloudflare) ဆိုပြီး
service model သုံးခုကို ပေါင်းသုံးနေပြီးသားပါ။
AWS နဲ့ ပြန်ပြောရင် EC2 + Lambda + Route 53/CloudFront ပုံစံပါ။
ဒါပေမယ့် egress pricing ကြောင့် AWS version က ဈေး အများကြီး ပိုကြီးမယ်။
"Cloud ကြီးက အမြဲ ကောင်းတယ်" မဟုတ်ဘဲ workload နဲ့ pricing model ကိုက်ဖို့က အဓိကပါ။

**School system mapping။** Student records ကို Sheets မှာ ထားတာက SaaS ရွေးချယ်မှုပါ။
ကျောင်းအတွက် server patch လုပ်ပေးမယ့်သူ မရှိရင် SaaS က မှန်တဲ့ အဖြေပါ။
ဒါပေမယ့် data ကြီးလာရင်၊ query ရှုပ်လာရင် RDS လို managed database ကို ရွေ့ဖို့ စဉ်းစားရမယ်။
အဲဒီအချိန်မှာ မေးရမှာက "database technology ဘာလဲ" မဟုတ်ဘဲ "backup/restore ကို ဘယ်သူ တာဝန်ယူမလဲ" ပါ။

## What Would Harry Ask Here?

1. ဒီ workload ကို ကိုယ်တိုင် run နေတာက control လိုလို့လား၊ အကျင့်ပါနေလို့လား?
2. Server တစ်လုံး သေသွားရင် လူ မပါဘဲ ဘယ်လောက် မြန်မြန် ပြန်ပေါ်လာမလဲ?
3. Egress နဲ့ managed service fee တွေ ပါပြီးသား တစ်လ ကုန်ကျစရိတ် အစစ်က ဘယ်လောက်လဲ?
4. Access key တွေ ဘယ်နေရာတွေမှာ သိမ်းထားလဲ — role နဲ့ အစားထိုးလို့ ရလား?
5. ဒီ resource ကို မေ့ထားခဲ့ရင် တစ်လ ဘယ်လောက် ကုန်မလဲ? Budget alarm ရှိလား?
6. Monitoring မရှိဘဲ automate လုပ်နေတာလား? Failure ကို ဘယ်လို မြင်ရမလဲ?
7. ဒါက pet လား cattle လား — ပြင်မှာလား အစားထိုးမှာလား?

## Lab — Do It on Your Lab VPS

ဒီ lab က နှစ်ပိုင်းပါ — AWS account ကို လုံခြုံအောင် setup လုပ်တာ (optional, ပိုက်ဆံ သတိထား) နဲ့
lab VPS ပေါ်မှာ concept mapping လေ့ကျင့်တာ (အခမဲ့) ပါ။
Production Singapore VPS မှာ ဘာမှ မပြောင်းပါနဲ့ — read-only ကြည့်တာပဲ လုပ်ပါ။

**Part A — AWS account safety first (optional)**

Prerequisite: email တစ်ခု၊ payment card (AYA Mastercard လို)၊ ဖုန်း MFA app။
Free tier terms က ပြောင်းတတ်လို့ signup page မှာ လက်ရှိ terms ကို အရင် ဖတ်ပါ။

1. AWS account ဖွင့်ပြီး root user အတွက် MFA ကို ချက်ချင်း ဖွင့်ပါ။
2. Billing → Budgets မှာ $1 monthly budget တစ်ခု ဆောက်ပြီး email alert ထားပါ။
   Expected: budget status က "OK" ပြပြီး alert threshold က 80%/100% မှာ ရှိတယ်။
3. IAM မှာ admin permission ရှိတဲ့ user တစ်ခု သီးခြား ဆောက်ပြီး console login ကို အဲဒီ user နဲ့ပဲ သုံးပါ။ Root ကို ပြန် မသုံးပါနဲ့။
4. (Optional) S3 bucket တစ်ခု `example.com` ပုံစံ နာမည်မျိုးနဲ့ ဆောက်ပြီး file သေးသေးတစ်ခု တင်ကြည့်ပါ၊ ပြီးရင် ဖျက်ပါ။
   Expected: object ကို console မှာ မြင်ရတယ်၊ public URL နဲ့ ဖွင့်ရင် Access Denied ရတယ် (default က private ဖြစ်လို့ပါ)။
5. Lab ပြီးတိုင်း Billing dashboard မှာ charge $0.00 ဖြစ်မဖြစ် စစ်ပါ။ NAT Gateway/ALB ကို ဒီ lab မှာ လုံးဝ မဆောက်ပါနဲ့။

**Part B — Mapping exercise on the lab VPS (free, do this one for sure)**

1. Lab VPS ထဲ SSH ဝင်ပါ။
   `ssh user@203.0.113.10`
   Expected: shell prompt ရတယ်။ (IP က sanitized example ပါ၊ ကိုယ့် lab IP သုံးပါ။)
2. Route table ကို ကြည့်ပါ — ဒါက VPC route table ရဲ့ Linux version ပါ။
   `ip route`
   Expected: `default via ...` ဆိုတဲ့ default route တစ်ကြောင်း တွေ့ရတယ်။ ဒါက public subnet ရဲ့ IGW route နဲ့ သဘောတရား တူတယ်။
3. Listening port တွေကို ကြည့်ပါ — ဒါက Security Group rule နဲ့ နှိုင်းယှဉ်ဖို့ပါ။
   `ss -tlnp`
   Expected: SSH port 22 နဲ့ တခြား service port တွေ စာရင်း ထွက်လာတယ်။ SG မှာဆိုရင် ဒီ port တွေကိုပဲ allow လုပ်ထားသင့်တယ်။
4. Disk ကို ကြည့်ပါ — EBS volume နဲ့ map လုပ်ပါ။
   `df -h`
   Expected: root filesystem ရဲ့ size/used/avail ကို မြင်ရတယ်။
5. စာရွက်ပေါ်မှာ ဇယားဆွဲပါ — Vultr instance = EC2, Vultr firewall = Security Group, Cloudflare DNS = Route 53, Workers = Lambda, R2 = S3။
   တစ်ခုချင်းစီအတွက် "ဘာကွာလဲ" တစ်ကြောင်း ရေးပါ။

**Production read-only variant:** Production VPS မှာ `ip route` နဲ့ `ss -tlnp` ကို ကြည့်ရုံပဲ လုပ်ပြီး
ဘယ် port တွေ public ဖွင့်ထားလဲ မှတ်ပါ။ ဘာမှ မပြောင်းပါနဲ့။

## Exam — Think Like Harry

1. **Scenario:** VPN node ကို AWS EC2 Singapore မှာ ရွေ့ဖို့ အကြံရတယ်။ User ၅၀၀၊ တစ်လ egress 5 TB ခန့်မှန်း။ ရွေ့သင့်လား?
   Answer: Egress ခန့်မှန်း 5,000 GB × ~$0.09 ≈ $450/month ဝန်းကျင် ဖြစ်နိုင်ပြီး instance ခ မပါသေးဘူး။ Vultr ရဲ့ bandwidth allowance နဲ့ ယှဉ်ရင် အများကြီး ကြီးတယ်။ Latency/reliability အကျိုးက ဒီဈေးကို တန်လား ကိန်းဂဏန်းနဲ့ ပြနိုင်မှ ရွေ့ပါ။ မပြနိုင်ရင် မရွေ့ပါနဲ့။

2. **Scenario:** Private subnet က EC2 က internet ကို package update အတွက် ထွက်မရဘူး။ SG မှာ outbound allow all ထားတယ်။ ဘာစစ်မလဲ?
   Answer: Route table မှာ NAT Gateway ကို default route ရှိမရှိ အရင် စစ်ပါ။ Private subnet မှာ IGW route မရှိတာ ပုံမှန်ပါ၊ NAT မရှိရင် outbound internet မရဘူး။ NACL outbound/ephemeral port ကိုလည်း စစ်ပါ။

3. **Scenario:** App က S3 ဖတ်ဖို့ access key ကို EC2 disk ပေါ် `.env` file ထဲ ထားထားတယ်။ Harry က ဘာပြောမလဲ?
   Answer: Key က long-lived ဖြစ်ပြီး ပေါက်ရင် အကုန် ပါသွားမယ်။ IAM role attach လုပ်ပြီး temporary credential သုံးပါ၊ key ကို rotate/ဖျက်ပါ။ Secret ကို image/file ထဲ မထည့်ရဘူး။

4. **Scenario:** S3 bucket ထဲ ပုံ တက်တိုင်း thumbnail လုပ်ချင်တယ်။ EC2 တစ်လုံး အမြဲ run ထားပြီး polling လုပ်မလား?
   Answer: မလုပ်ပါနဲ့။ S3 event → Lambda trigger က event-driven ဖြစ်ပြီး ပုံ မတက်တဲ့အချိန် ကုန်ကျစရိတ် နီးပါး သုညပါ။ Polling server က toil နဲ့ cost နှစ်ခုလုံး ပိုတယ်။

5. **Scenario:** "AWS သုံးထားလို့ လုံခြုံတယ်" လို့ team က ပြောတယ်။ ဘာပြန်မေးမလဲ?
   Answer: Shared responsibility — AWS က cloud ရဲ့ security၊ မင်းက cloud ထဲက security။ SG rule, IAM policy, S3 bucket policy, patching တွေက မင်းတာဝန်ပါ။ ဘယ်သူ ဘာတာဝန်ယူလဲ စာရင်း ထုတ်ပြခိုင်းပါ။

## Checklist

- [ ] IaaS/PaaS/serverless/SaaS ကို ဥပမာတစ်ခုစီနဲ့ ရှင်းပြနိုင်တယ်
- [ ] Block/file/object storage ကွာခြားချက်နဲ့ S3 event pattern ကို သိတယ်
- [ ] Public/private subnet က route table ကြောင့် ဖြစ်တာ ရှင်းပြနိုင်တယ်
- [ ] SG (stateful, allow-only) နဲ့ NACL (stateless, allow/deny) ကို ခွဲခြားနိုင်တယ်
- [ ] IAM user/group/role နဲ့ explicit deny က နိုင်တဲ့ စည်းမျဉ်းကို သိတယ်
- [ ] Access key အစား role သုံးရတဲ့ အကြောင်းရင်းကို ရှင်းပြနိုင်တယ်
- [ ] NAT Gateway, ALB, egress cost trap တွေကို ကိန်းဂဏန်းနဲ့ ခန့်မှန်းနိုင်တယ်
- [ ] Vultr/Cloudflare service တွေကို AWS equivalent နဲ့ map လုပ်နိုင်တယ်

## Sources and Further Reading

- Harry Yan — [Cloud native and DevOps (article 59)](https://harryyan.uk/article59.html)
- Harry Yan — *The Journey to DevOps*, chapter "Cloud Computing: Amazon Web Services" (table of contents) — https://leanpub.com/thejourneytodevops
- Harry Yan — [Why I blog in Burmese](https://harryyan.uk/why-i-blog-in-burmese) (context for his teaching style)
- Extension reading: AWS Shared Responsibility Model and VPC documentation (official AWS docs), AWS Pricing Calculator — always verify current prices and free-tier terms before creating resources.
