# Week 22 Notes — VPC — Your Private Network in the Cloud
24 – 30 May 2027 · Cloud & Cloud Networking

## Goal
Cloud ထဲမှာ ကိုယ်ပိုင် private network ဆောက်ခြင်း။ ဒီအပတ်မှာ cloud ထဲမှာ ကိုယ်ပိုင် private network ဆောက်တဲ့ VPC ကို သင်မယ် — public/private subnet ခွဲနည်း၊ CIDR နဲ့ IP range တွက်နည်း၊ route table၊ internet gateway နဲ့ NAT gateway ကွာခြားချက်၊ security group နဲ့ NACL ကွာခြားချက်တွေ ပါမယ်။ ⚠️ Cost သတိပေးချက် — VPC/subnet/route table/security group က အခမဲ့ ဖြစ်ပေမယ့် NAT gateway က တစ်နာရီ + data ပမာဏအလိုက် ပိုက်ဆံ ဖြတ်တယ်၊ lab မှာ NAT gateway ကို မဆောက်ပါနဲ့ (သဘောတရားပဲ သင်မယ်)။ EC2 စမ်းရင် Week 21 အတိုင်း free-tier label စစ်ပြီး lab ပြီးတာနဲ့ terminate လုပ်ပါ။


---

## Lesson 1 — VPC and CIDR: Your Own Address Space

**VPC (Virtual Private Cloud)** ဆိုတာ AWS cloud ထဲမှာ ကိုယ့်အတွက် သီးခြား ခွဲပေးထားတဲ့ private network ပဲ။ ကိုယ့် အိမ်ခြံဝင်းလိုပဲ — အတွင်းမှာ server တွေ (EC2)၊ database တွေ ထားတယ်၊ အပြင်နဲ့ ချိတ်တဲ့ တံခါး (internet gateway) ကို ကိုယ်က ထိန်းတယ်။ Account ဆောက်ရင် **default VPC** တစ်ခု အသင့် ပါလာတယ် — စမ်းသပ်ဖို့ အဆင်ပြေပေမယ့် production အတွက် ကိုယ်ပိုင် VPC ကို design လုပ်ပြီး ဆောက်တာ စံပဲ။ VPC က region တစ်ခုအတွင်းမှာ နေတယ်။

VPC ဆောက်ရင် **CIDR block** နဲ့ IP range သတ်မှတ်ရတယ်။ CIDR notation ကို ပြန်နွှေးပါ — `10.0.0.0/16` ဆိုရင် ပထမ 16 bit က network အပိုင်း ပုံသေ၊ ကျန်တဲ့ 16 bit က host အတွက် — IP စုစုပေါင်း 65,536 ခု ရတယ်။ `/24` ဆိုရင် host bit 8 ခု — IP 256 ခု။ Private IP range တွေက `10.0.0.0/8`၊ `172.16.0.0/12`၊ `192.168.0.0/16` — VPC အတွက် ဒီထဲက တစ်ခုကို သုံးရတယ်။ ပုံမှန် ရွေးချယ်မှုက VPC အတွက် `10.0.0.0/16`၊ subnet တွေအတွက် `10.0.1.0/24`၊ `10.0.2.0/24` စသဖြင့် ခွဲတာပဲ။

CIDR တွက်နည်း လက်တွေ့ — `/24` subnet မှာ IP 256 ခု ရှိပေမယ့် AWS က subnet တိုင်းမှာ IP 5 ခု ကြိုယူထားတယ် (network၊ router၊ DNS၊ future use၊ broadcast) — ဒါကြောင့် သုံးလို့ရတာ 251 ခု။ Subnet အရွယ်အစား ရွေးတဲ့အခါ ဒါကို ထည့်တွက်ပါ။ နောက်ပြီး VPC CIDR ကို ဆောက်ပြီးရင် အလွယ်တကူ ပြောင်းလို့မရဘူး — နောင်မှာ တခြား network တွေနဲ့ ချိတ်ဖို့ (VPN/peering) စဉ်းစားရင် IP range မထပ်အောင် အစကတည်းက စီစဉ်ပါ။ ကိုယ့် VPN server တွေရဲ့ private range နဲ့ မထပ်အောင် သတိထားပါ။

VPC အတွင်းမှာ **subnet** တွေ ခွဲတယ် — subnet ဆိုတာ VPC IP range ရဲ့ အပိုင်းတစ်ခုဖြစ်ပြီး **AZ တစ်ခုအတွင်းမှာ** နေတယ်။ ဥပမာ — `10.0.1.0/24` က AZ-a မှာ၊ `10.0.2.0/24` က AZ-b မှာ။ App ကို AZ နှစ်ခုက subnet နှစ်ခုမှာ ခွဲထားရင် AZ တစ်ခု ကျလည်း ကျန်တစ်ခုက ဆက် run နိုင်တယ် (Week 20/21 HA)။ Subnet က public လား private လား ဆိုတာ subnet ကိုယ်တိုင်က သတ်မှတ်တာ မဟုတ်ဘူး — **route table** က သတ်မှတ်တာ (Module 2/3)။

VPC ရဲ့ အခြေခံ အစိတ်အပိုင်းမြေပုံ — VPC (ခြံဝင်း) → subnet တွေ (အခန်းတွေ၊ AZ အလိုက်) → route table (လမ်းညွှန် ဆိုင်းဘုတ်) → internet gateway (အပြင် တံခါး) → NAT gateway (အတွင်းကနေ အပြင် ထွက်ဖို့ တစ်လမ်းမောင်း တံခါး) → security group (server တစ်ခုချင်းစီရဲ့ တံခါးစောင့်) → NACL (subnet အဆင့် တံခါးစောင့်)။ ဒီမြေပုံကို မှတ်ထားရင် ဒီအပတ် တစ်ခုလုံး ရှင်းသွားမယ်။ Lab မှာ ဒါတွေကို ကိုယ်တိုင် ဆောက်ကြည့်မယ် (NAT gateway ကလွဲလို့ — cost ကြောင့်)။

Real life case — company တစ်ခုက VPC ကို `10.0.0.0/24` (IP 256 ခု) ပဲ ဆောက်ထားပြီး နောက်ပိုင်း server တွေ တိုးလာတော့ IP ကုန်သွားတယ်။ VPC CIDR ကို ချဲ့ဖို့ ခက်လို့ VPC အသစ် ဆောက်ပြီး ရွှေ့ရတဲ့ အလုပ်ကြီး ဖြစ်သွားတယ်။ သင်ခန်းစာ — VPC ကို အစမှာ ကြီးကြီး (`/16`) ဆောက်ထားပါ၊ IP က အခမဲ့ ဖြစ်ပြီး နောင်မှ ချဲ့ရတာ ခက်တယ်။ Subnet တွေကိုလည်း ကြီးလာမယ့် အရွယ်အစားနဲ့ စီစဉ်ပါ။

### Commands and Tasks
```bash
aws ec2 describe-vpcs --region ap-southeast-1 --query "Vpcs[].[VpcId,CidrBlock,IsDefault]" --output table
aws ec2 describe-subnets --region ap-southeast-1 --query "Subnets[].[SubnetId,VpcId,CidrBlock,AvailabilityZone]" --output table
python3 -c "import ipaddress; n=ipaddress.ip_network('10.0.0.0/16'); print(n.num_addresses); print(list(n.subnets(new_prefix=24))[:3])"
aws ec2 create-vpc --cidr-block 10.0.0.0/16 --region ap-southeast-1
```
- `aws ec2 describe-vpcs --region ap-southeast-1 --query "Vpcs[].[VpcId,CidrBlock,IsDefault]" --output table` — Region ထဲက VPC စာရင်း ကြည့်တယ် — default VPC ပါမယ်။ Expected output: VPC ID၊ CIDR block၊ default ဟုတ်/မဟုတ် ဇယား။ Common failure: region မှားရင် တခြား VPC တွေ မြင်ရမယ် — ap-southeast-1 ဖြစ်တာ စစ်ပါ။
- `aws ec2 describe-subnets --region ap-southeast-1 --query "Subnets[].[SubnetId,VpcId,CidrBlock,AvailabilityZone]" --output table` — Subnet စာရင်းကို CIDR နဲ့ AZ ပါ ကြည့်တယ်။ Expected output: subnet တစ်ခုချင်းစီရဲ့ CIDR နဲ့ AZ ဇယား။ Common failure: subnet အများကြီး မြင်ရရင် default VPC ရဲ့ subnet တွေ ဖြစ်နိုင်တယ် — VpcId ကို ကြည့်ပြီး ခွဲပါ။
- `python3 -c "import ipaddress; n=ipaddress.ip_network('10.0.0.0/16'); print(n.num_addresses); print(list(n.subnets(new_prefix=24))[:3])"` — CIDR တွက်တာကို python နဲ့ စမ်းကြည့်တယ် — /16 မှာ IP ဘယ်နှခု ရှိလဲ၊ /24 subnet တွေ ဘယ်လို ခွဲလဲ။ Expected output: 65536 နဲ့ 10.0.0.0/24၊ 10.0.1.0/24၊ 10.0.2.0/24 စာရင်း။ Common failure: python3 မရှိရင် lab server မှာ run ပါ။ ဒါက ကိုယ့် computer/lab မှာ လုပ်တဲ့ တွက်ချက်မှုပဲ၊ AWS ကို မထိဘူး။
- `aws ec2 create-vpc --cidr-block 10.0.0.0/16 --region ap-southeast-1` — CLI ကနေ VPC ဆောက်တဲ့ ပုံစံ (console နဲ့ ဆောက်လည်း ရတယ်)။ Expected output: VpcId ပါတဲ့ JSON။ Common failure: CIDR ထပ်နေရင် error ပြမယ်။ VPC ဆောက်တာ အခမဲ့ ပဲ။ ဆောက်ပြီးရင် tag Name=lab-vpc ထည့်ပါ။

---

## Lesson 2 — Public vs Private Subnets

**Public subnet** ဆိုတာ internet ကနေ တိုက်ရိုက် ဝင်လို့ရတဲ့ subnet ပဲ — route table မှာ internet gateway (IGW) ဆီ သွားတဲ့ route ရှိပြီး အထဲက server တွေမှာ public IP ရှိတယ်။ Web server၊ load balancer လိုမျိုး အပြင်က ဝင်ရမယ့် အရာတွေကို ဒီမှာ ထားတယ်။ **Private subnet** ဆိုတာ internet ကနေ တိုက်ရိုက် ဝင်လို့မရတဲ့ subnet — IGW route မရှိဘူး၊ server တွေမှာ private IP ပဲ ရှိတယ်။ Database၊ app server အတွင်းပိုင်းတွေကို ဒီမှာ ထားတယ်။

ဘာကြောင့် ခွဲတာလဲ — **defense in depth** (အလွှာလိုက် ကာကွယ်ခြင်း) ပဲ။ Database ကို private subnet မှာ ထားရင် internet က attacker က database port ကို တိုက်ရိုက် စမ်းလို့တောင် မရဘူး — network အဆင့်မှာကတည်းက ပိတ်ထားတာ။ App server ကနေပဲ database ကို ချိတ်လို့ရအောင် security group နဲ့ ထပ်ကာတယ်။ တစ်လွှာ ပေါက်သွားလည်း နောက်တစ်လွှာ ရှိနေသေးတယ်။ Week 23 RDS lab က ဒီပုံစံကို အတိအကျ သုံးမယ်။

ပုံမှန် design ပုံစံ (three-tier) — **Public subnet** (AZ-a, AZ-b): load balancer၊ bastion host။ **Private app subnet** (AZ-a, AZ-b): app server တွေ။ **Private data subnet** (AZ-a, AZ-b): database။ Traffic စီးဆင်းပုံက — user → LB (public) → app (private) → database (private data)။ အဆင့်တိုင်းက နောက်အဆင့်ကိုပဲ ချိတ်လို့ရပြီး အပြင်ကနေ အတွင်းကို ကျော်ဝင်လို့မရဘူး။ ဒီပုံစံက cloud architecture ရဲ့ စံပဲ။

Private subnet ထဲက server က internet ကို **ထွက်ဖို့** လိုရင် (software update ဆွဲတာ၊ API ခေါ်တာ) **NAT gateway** ကို public subnet မှာ ထားပြီး route ကို အဲဒီဆီ ညွှန်းရတယ် — Module 3 မှာ အသေးစိတ် သင်မယ်။ NAT က အတွင်းကနေ အပြင် ထွက်ခွင့်ပေးပေမယ့် အပြင်ကနေ အတွင်း ဝင်ခွင့် မပေးဘူး။ ဒါပေမယ့် NAT gateway က **ပိုက်ဆံ ဖြတ်တယ်** (နာရီအလိုက် + data) — lab မှာ မဆောက်ပါနဲ့၊ သဘောတရားပဲ နားလည်ထားပါ။

အရေးကြီး အမှားအယွင်း — subnet နာမည်မှာ "public" လို့ ရေးထားရုံနဲ့ public မဖြစ်ဘူး၊ **route table မှာ IGW route ရှိမှ** public ဖြစ်တယ်။ နာမည်က လူ ဖတ်ဖို့ပဲ။ ဒါကြောင့် ပြဿနာ ရှာရင် နာမည်ကို မယုံဘဲ route table ကို စစ်ရတယ်။ နောက်တစ်ခုက — public subnet ထဲမှာ ရှိပေမယ့် public IP မရှိတဲ့ server က internet ကနေ ဝင်လို့မရဘူး။ Public ဖြစ်ဖို့ အချက် နှစ်ခု လိုတယ် — IGW route + public IP။

Real life case — database server ကို public subnet မှာ ထားပြီး security group မှာ database port ကို 0.0.0.0/0 ဖွင့်ထားမိတယ်။ Bot တွေက port ကို ရှာတွေ့ပြီး password စမ်းတာ ခံရတယ်။ ပြင်နည်းက database ကို private subnet ကို ရွှေ့ပြီး app server ကနေပဲ ချိတ်ခွင့် ပေးတာ။ Network အဆင့်မှာ ပိတ်ထားရင် password အားနည်းရင်တောင် အပြင်က စမ်းလို့မရဘူး။ Exam case (private subnet က update ဆွဲမရ) ကလည်း ဒီအကြောင်းရဲ့ နောက်တစ်မျက်နှာပဲ။

### Commands and Tasks
```bash
aws ec2 describe-route-tables --region ap-southeast-1 --query "RouteTables[].{Id:RouteTableId,Vpc:VpcId,Routes:Routes[].DestinationCidrBlock}" --output table
aws ec2 describe-internet-gateways --region ap-southeast-1 --output table
aws ec2 create-subnet --vpc-id vpc-0123456789abcdef0 --cidr-block 10.0.1.0/24 --availability-zone ap-southeast-1a --region ap-southeast-1
```
- `aws ec2 describe-route-tables --region ap-southeast-1 --query "RouteTables[].{Id:RouteTableId,Vpc:VpcId,Routes:Routes[].DestinationCidrBlock}" --output table` — Route table တွေနဲ့ သူတို့ရဲ့ destination စာရင်း ကြည့်တယ်။ Expected output: route table ID နဲ့ destination CIDR တွေ။ Common failure: output ရှုပ်ရင် console VPC → Route Tables မှာ ကြည့်ပါ။ 0.0.0.0/0 route ရှိပြီး target က igw- ဆိုရင် public subnet ဖြစ်တယ်။
- `aws ec2 describe-internet-gateways --region ap-southeast-1 --output table` — Internet gateway တွေ ဘာရှိလဲ၊ ဘယ် VPC နဲ့ တွဲထားလဲ စစ်တယ်။ Expected output: IGW ID နဲ့ attachment အခြေအနေ။ Common failure: IGW မရှိရင် public subnet က internet ထွက်လို့မရဘူး — ဆောက်ပြီး VPC နဲ့ တွဲရမယ်။
- `aws ec2 create-subnet --vpc-id vpc-0123456789abcdef0 --cidr-block 10.0.1.0/24 --availability-zone ap-southeast-1a --region ap-southeast-1` — Public subnet ဆောက်တဲ့ CLI ပုံစံ (VPC ID က ဥပမာ — တကယ့် ID နဲ့ အစားထိုးပါ)။ Expected output: SubnetId ပါတဲ့ JSON။ Common failure: CIDR က VPC range အပြင် ဖြစ်ရင် error ပြမယ်။ Subnet ဆောက်ရုံနဲ့ public မဖြစ်သေးဘူး — IGW route လိုသေးတယ်။

---

## Lesson 3 — Route Tables: IGW vs NAT Gateway

**Route table** ဆိုတာ subnet ထဲက traffic က ဘယ်လမ်းသွားမလဲ ဆုံးဖြတ်တဲ့ လမ်းညွှန် ဆိုင်းဘုတ်ပဲ။ Route တစ်ခုချင်းစီမှာ destination (ဘယ်ကို သွားမလဲ၊ CIDR) နဲ့ target (ဘယ်ကနေ သွားမလဲ) ပါတယ်။ ဥပမာ — `10.0.0.0/16 → local` (VPC အတွင်း traffic က အတွင်းမှာပဲ သွား)၊ `0.0.0.0/0 → igw-xxxx` (ကျန်တဲ့ အကုန် internet gateway ကနေ ထွက်)။ **0.0.0.0/0** ဆိုတာ "အခြား နေရာအားလုံး" ဆိုတဲ့ default route ပဲ။ Subnet တိုင်းက route table တစ်ခုနဲ့ တွဲထားရတယ်။

Route ရွေးချယ်မှုက **longest prefix match** စည်းကမ်းနဲ့ အလုပ်လုပ်တယ် — destination နဲ့ အတိအကျ အကိုက်ဆုံး (prefix အရှည်ဆုံး) route ကို ရွေးတယ်။ `10.0.1.0/24` ဆီ သွားတဲ့ traffic က `10.0.0.0/16 → local` ကို ရွေးပြီး `0.0.0.0/0 → igw` ကို မရွေးဘူး — /16 က /0 ထက် ပိုတိကျလို့။ ဒီစည်းကမ်းက internet routing တစ်ခုလုံးရဲ့ အခြေခံပဲ။ Route table မှာ local route က အမြဲ ရှိပြီး ဖျက်လို့မရဘူး — VPC အတွင်း ဆက်သွယ်မှုက အမြဲ အလုပ်လုပ်တယ်။

**Internet Gateway (IGW)** ဆိုတာ VPC ရဲ့ အပြင် တံခါးပဲ — VPC တစ်ခုမှာ IGW တစ်ခု တွဲလို့ရတယ်၊ အခမဲ့ ဖြစ်တယ်။ Public subnet က traffic က IGW ကနေ internet ကို ထွက်ပြီး အပြင်က traffic ကလည်း IGW ကနေ public IP ရှိတဲ့ server ဆီ ဝင်လာတယ် — **နှစ်လမ်းမောင်း** ပဲ။ IGW က public IP နဲ့ private IP ကြား ဘာသာပြန်ပေးတယ် (NAT လုပ်ပေးတယ်)။ IGW မရှိရင် VPC က internet နဲ့ လုံးဝ မချိတ်ဘူး။

**NAT Gateway** ဆိုတာ private subnet က server တွေ internet ကို **ထွက်ဖို့ပဲ** သုံးတဲ့ တစ်လမ်းမောင်း တံခါးပဲ။ NAT gateway ကို **public subnet** ထဲမှာ ထားပြီး Elastic IP (ပုံသေ public IP) တွဲပေးရတယ်။ Private subnet ရဲ့ route table မှာ `0.0.0.0/0 → nat-xxxx` လို့ ညွှန်းရင် private server က update ဆွဲတာ/API ခေါ်တာ လုပ်လို့ရတယ်၊ ဒါပေမယ့် အပြင်ကနေ private server ကို တိုက်ရိုက် ဝင်လို့မရဘူး။ ⚠️ **Cost** — NAT gateway က တစ်နာရီ ဖြတ်ခ + data ဖြတ်ခ ရှိပြီး တစ်လ ထားရင် သိသာတဲ့ ပမာဏ ကျတယ်။ Lab မှာ **မဆောက်ပါနဲ့** — exam case ကို စာရွက်ပေါ်မှာ ဖြေနိုင်ရင် လုံလောက်တယ်။

Exam case ကို ဒီမှာ ဖြေကြည့်ပါ — private subnet ထဲက server က internet ကို update ဆွဲမရဘူး။ အကြောင်းက private subnet မှာ IGW route မရှိလို့ (ရှိရင် private မဟုတ်တော့ဘူး) နဲ့ NAT gateway route လည်း မရှိလို့ပဲ။ ဖြေရှင်းနည်းက — public subnet မှာ NAT gateway ဆောက်၊ private route table မှာ `0.0.0.0/0 → nat` ထည့်။ ဒါမှမဟုတ် update ကို bastion/proxy ကနေတစ်ဆင့် ဆွဲတာ၊ ဒါမှမဟုတ် VPC endpoint သုံးတာ (S3 လို AWS service အတွက် internet မဖြတ်ဘဲ ချိတ်တာ)။ Cost ကို သတိထားပြီး ရွေးရတယ်။

Real life case — app server ကို private subnet မှာ ထားတာ မှန်ပေမယ့် `apt update` လုပ်လို့မရလို့ admin က စိတ်ရှုပ်သွားတယ်။ အကြောင်းက NAT gateway မရှိလို့ internet ထွက်လမ်း မရှိတာ။ ယာယီနည်းအဖြစ် server ကို public subnet ကို ရွှေ့လိုက်တာက လုံခြုံရေး အဆင့် ကျသွားတယ်။ မှန်တဲ့နည်းက NAT gateway ထည့်တာ (cost ရှိတယ်) ဒါမှမဟုတ် update package တွေကို အတွင်း mirror ကနေ ပေးတာပဲ။ Design ဆုံးဖြတ်ချက်တိုင်းမှာ cost နဲ့ လုံခြုံရေး အပေးအယူ ပါတယ်။

### Commands and Tasks
```bash
aws ec2 describe-route-tables --region ap-southeast-1 --route-table-ids rtb-0123456789abcdef0
aws ec2 describe-nat-gateways --region ap-southeast-1 --output table
ip route
aws ec2 create-internet-gateway --region ap-southeast-1
```
- `aws ec2 describe-route-tables --region ap-southeast-1 --route-table-ids rtb-0123456789abcdef0` — Route table တစ်ခုရဲ့ အသေးစိတ် ကြည့်တယ် (ID က ဥပမာ — describe-route-tables က တကယ့် ID နဲ့ အစားထိုးပါ)။ Expected output: Routes နဲ့ Associations ပါတဲ့ JSON။ Common failure: ID မှားရင် error ပြမယ်။ 0.0.0.0/0 ရဲ့ target က igw-/nat- ဘာလဲ ကြည့်ပါ။
- `aws ec2 describe-nat-gateways --region ap-southeast-1 --output table` — NAT gateway ရှိလား စစ်တယ် — lab မှာ မရှိသင့်ဘူး (cost ကြောင့် မဆောက်ထားဘူး)။ Expected output: အလွတ် ဒါမှမဟုတ် စာရင်း။ Common failure/သတိပေးချက်: NAT gateway တွေ့ရပြီး မလိုတော့ရင် ဖျက်ပါ — တစ်နာရီ ဖြတ်ခ ဆက်တက်နေမယ်။ Elastic IP ကိုပါ လွှတ်ပေးဖို့ သတိရပါ။
- `ip route` — Lab server ရဲ့ ကိုယ်ပိုင် routing table ကို ကြည့်တယ် — VPC route table သဘောတရားနဲ့ တူတယ်။ Expected output: default via <gateway> ကြောင်းနဲ့ local network ကြောင်းတွေ။ Common failure: default route မရှိရင် internet ထွက်လို့မရဘူး။ 0.0.0.0/0 က default route ဆိုတာ ဒီမှာ မြင်ရမယ်။
- `aws ec2 create-internet-gateway --region ap-southeast-1` — Internet gateway ဆောက်တဲ့ CLI ပုံစံ — ဆောက်ပြီးရင် VPC နဲ့ attach လုပ်ရသေးတယ်။ Expected output: InternetGatewayId ပါတဲ့ JSON။ Common failure: attach မလုပ်ရင် public subnet က internet ထွက်လို့မရဘူး။ IGW က အခမဲ့ ပဲ။

---

## Lesson 4 — Security Groups vs NACLs: Two Firewalls

**Security Group (SG)** ဆိုတာ server (instance) အဆင့် firewall ပဲ — EC2 instance တစ်ခုချင်းစီမှာ တွဲထားပြီး ဘယ် traffic ဝင်ခွင့်/ထွက်ခွင့် ရှိလဲ သတ်မှတ်တယ်။ Week 21 မှာ SSH ကို ကိုယ့် IP ပဲ ဖွင့်ခဲ့တာ SG rule ပဲ။ SG ရဲ့ ထူးခြားချက်က **stateful** ဖြစ်တာ — ဝင်ခွင့်ပေးထားတဲ့ request ရဲ့ အဖြေ (response) ကို အလိုလို ပြန်ထွက်ခွင့်ပေးတယ်၊ သီးခြား rule မလိုဘူး။ SG မှာ **allow rule ပဲ** ရှိတယ် — deny rule ရေးလို့မရဘူး၊ ခွင့်မပေးထားရင် အလိုလို ပိတ်ပြီးသား။

SG rule မှာ source အဖြစ် IP အစား **တခြား security group** ကို ညွှန်းလို့ရတယ် — ဥပမာ database SG က "app server SG က လာတဲ့ port 5432 traffic ကိုပဲ ခွင့်ပြု" လို့ ရေးလို့ရတယ်။ IP တွေ ပြောင်းသွားလည်း rule က ဆက်အလုပ်လုပ်တယ်။ ဒါက three-tier design ရဲ့ အဓိက နည်းပညာပဲ — LB SG → app SG → DB SG ဆိုပြီး အဆင့်လိုက် ခွင့်ပြုထားတာ။ IP အခြေခံ rule ထက် ဒီနည်းက ထိန်းရလွယ်ပြီး လုံခြုံတယ်။

**NACL (Network ACL)** ဆိုတာ **subnet အဆင့်** firewall ပဲ — subnet တစ်ခုလုံးကို ဝင်တဲ့/ထွက်တဲ့ traffic ကို စစ်တယ်။ SG နဲ့ ကွာတာက — **stateless** ဖြစ်တယ် (response traffic အတွက် သီးခြား rule လိုတယ်၊ ephemeral port တွေ ဖွင့်ရတယ်)၊ **allow နဲ့ deny နှစ်မျိုးလုံး** ရေးလို့ရတယ်၊ rule တွေကို နံပါတ်အစဉ်လိုက် စစ်ပြီး ပထမ ကိုက်တဲ့ rule က ဆုံးဖြတ်တယ်။ Default NACL က အကုန် ခွင့်ပြုထားတယ်။

ဘယ်ဟာ ဘယ်အချိန် သုံးမလဲ — နေ့တိုင်း အလုပ်အတွက် **security group က အဓိက** ပဲ၊ server အလိုက် တိကျတဲ့ rule ရေးရလွယ်တယ်။ NACL က subnet အဆင့်မှာ IP တစ်ခုကို အတိအကျ ပိတ်ချင်တဲ့ အခါ (deny rule လိုတဲ့ အခါ) ဒါမှမဟုတ် အလွှာတစ်ခု ထပ်ကာချင်တဲ့ အခါ သုံးတယ်။ NACL က stateless ဖြစ်လို့ rule မှားရေးရင် traffic ပြတ်သွားတတ်တယ် — သတိနဲ့ သုံးပါ။ Exam အတွက် မှတ်ရမှာက — **SG = instance အဆင့်၊ stateful၊ allow ပဲ။ NACL = subnet အဆင့်၊ stateless၊ allow + deny**။

ပြဿနာ ရှာနည်း — server ကို ချိတ်မရရင် အလွှာလိုက် စစ်ပါ။ ၁) Route table မှန်လား (public ဆိုရင် IGW route ရှိလား)၊ ၂) Security group မှာ port/source ဖွင့်ထားလား၊ ၃) NACL က ပိတ်နေလား (default ဆိုရင် မပိတ်ဘူး)၊ ၄) Server ကိုယ်တိုင်က port မှာ နားထောင်နေလား (`ss -tlnp`)၊ ၅) Server အတွင်း firewall (ufw) က ပိတ်နေလား။ ဒီအစဉ်နဲ့ စစ်ရင် ဘယ်အလွှာမှာ ပိတ်နေလဲ တွေ့မယ်။ အများဆုံး အကြောင်းက SG rule မေ့တာ ဒါမှမဟုတ် ကိုယ့် IP ပြောင်းသွားတာပဲ။

Real life case — admin က EC2 server ဆောက်ပြီး SSH ဝင်လို့မရဘူး။ Server က running ဖြစ်နေတယ်၊ public IP လည်း ရှိတယ်။ စစ်ကြည့်တော့ security group မှာ SSH rule က အိမ်က IP အဟောင်းကို ညွှန်းထားပြီး အခု ရုံးက IP က မတူတော့ဘူး။ SG rule ကို လက်ရှိ IP နဲ့ ပြင်လိုက်တော့ ဝင်လို့ရသွားတယ်။ သင်ခန်းစာ — ချိတ်မရရင် SG ကို အရင် စစ်ပါ၊ ကိုယ့် public IP က ပြောင်းတတ်တယ် ဆိုတာ သတိရပါ။ နောက်တစ်မျိုး — database ကို app က ချိတ်မရတာ DB SG မှာ app SG ကို ခွင့်မပြုထားလို့ ဖြစ်တတ်တယ်။

### Commands and Tasks
```bash
aws ec2 describe-security-groups --region ap-southeast-1 --query "SecurityGroups[].[GroupId,GroupName]" --output table
curl -s https://checkip.amazonaws.com
aws ec2 describe-network-acls --region ap-southeast-1 --query "NetworkAcls[].{Id:NetworkAclId,Default:IsDefault}" --output table
aws ec2 authorize-security-group-ingress --group-id sg-0123456789abcdef0 --protocol tcp --port 22 --cidr 203.0.113.10/32 --region ap-southeast-1
```
- `aws ec2 describe-security-groups --region ap-southeast-1 --query "SecurityGroups[].[GroupId,GroupName]" --output table` — Security group စာရင်း ကြည့်တယ်။ Expected output: SG ID နဲ့ နာမည် ဇယား။ Common failure: region မှားရင် တခြား SG တွေ မြင်ရမယ်။ အသေးစိတ် rule ကြည့်ချင်ရင် --group-ids နဲ့ တစ်ခုချင်း စစ်ပါ။
- `curl -s https://checkip.amazonaws.com` — ကိုယ့် လက်ရှိ public IP ကို စစ်တယ် — SG မှာ SSH ဖွင့်ဖို့ ဒီ IP လိုတယ်။ Expected output: IP address တစ်ကြောင်း။ Common failure: internet မရရင် timeout ဖြစ်မယ်။ IP က ပြောင်းတတ်လို့ SSH ဝင်မရရင် ဒါကို အရင် ပြန်စစ်ပါ။
- `aws ec2 describe-network-acls --region ap-southeast-1 --query "NetworkAcls[].{Id:NetworkAclId,Default:IsDefault}" --output table` — NACL စာရင်းနဲ့ default ဟုတ်/မဟုတ် ကြည့်တယ်။ Expected output: NACL ID ဇယား။ Common failure: output ရှုပ်ရင် console VPC → Network ACLs မှာ ကြည့်ပါ။ Default NACL က အကုန် ခွင့်ပြုထားတယ် — ပြင်ထားမှ ပိတ်တာ။
- `aws ec2 authorize-security-group-ingress --group-id sg-0123456789abcdef0 --protocol tcp --port 22 --cidr 203.0.113.10/32 --region ap-southeast-1` — Security group မှာ SSH ကို ကိုယ့် IP တစ်ခုတည်းကနေ ဖွင့်တဲ့ CLI ပုံစံ (SG ID နဲ့ IP က ဥပမာ — ကိုယ့် SG ID နဲ့ checkip က ရတဲ့ IP/32 နဲ့ အစားထိုးပါ)။ Expected output: JSON အဖြေ။ Common failure: rule ရှိပြီးသားဆိုရင် duplicate error ပြမယ်။ /32 ဆိုတာ IP တစ်ခုတည်း။

---

## Lesson 5 — Guided Lab: Build a VPC With Public and Private Subnets

ဒီ lab က AWS console မှာ ကိုယ်ပိုင် VPC ဆောက်တာပဲ။ Prerequisite — Week 21 account/IAM/budget alert ပြီးထားရမယ်၊ region က ap-southeast-1 (Singapore) ထားပါ။ ⚠️ Cost — VPC/subnet/route table/IGW/security group က **အခမဲ့** ပဲ။ **NAT gateway ကို မဆောက်ပါနဲ့** (တစ်နာရီ ဖြတ်ခ ရှိတယ်)။ EC2 instance စမ်းထည့်ရင် free-tier label စစ်ပြီး lab ပြီးတာနဲ့ terminate လုပ်ပါ။ Lab ပြီးရင် ဆောက်ထားတာတွေ အစဉ်လိုက် ပြန်ဖျက်ပါ။

အဆင့်တွေ (console VPC → Create VPC) — ၁) VPC ဆောက်: နာမည် lab-vpc၊ CIDR `10.0.0.0/16`။ AWS console မှာ "VPC and more" wizard သုံးရင် subnet/route/IGW ကို တစ်ခါတည်း ဆောက်ပေးတယ် — ဒါပေမယ့် NAT gateway ရွေးစရာမှာ **None** ရွေးပါ (cost!)။ ကိုယ်တိုင် တစ်ဆင့်ချင်း ဆောက်တာက ပိုနားလည်စေတယ် — အောက်က အဆင့်တွေက manual ပုံစံပဲ။ ၂) Public subnet ဆောက်: `10.0.1.0/24`၊ AZ-a။ ၃) Private subnet ဆောက်: `10.0.2.0/24`၊ AZ-a (ဒါမှမဟုတ် AZ-b)။

၄) Internet gateway ဆောက်၊ lab-vpc နဲ့ attach လုပ်။ ၅) Public route table ဆောက်/ပြင်: `0.0.0.0/0 → igw` route ထည့်၊ public subnet နဲ့ associate လုပ်။ ၆) Private route table က local route ပဲ ရှိတာ စစ် (internet route မရှိ — ဒါက private ဖြစ်တဲ့ အကြောင်း)။ ၇) Security group ဆောက်: lab-web-sg (HTTP 80 ကို 0.0.0.0/0၊ SSH 22 ကို ကိုယ့် IP ပဲ)။

၈) (ရွေးချယ်ခွင့်) EC2 instance တစ်လုံး public subnet မှာ တင်ပြီး SSH ဝင်ကြည့်၊ private subnet မှာ တင်ရင် public IP မရလို့ တိုက်ရိုက် ဝင်မရတာ သတိထားကြည့် — ဒါက private subnet ရဲ့ အဓိပ္ပာယ်ပဲ (ဝင်ဖို့ bastion လိုတယ်၊ Week 23)။ EC2 တင်ရင် free-tier label စစ်ပြီး ပြီးတာနဲ့ terminate လုပ်ပါ။ ၉) CLI နဲ့ စစ် — describe-vpcs/subnets/route-tables နဲ့ ကိုယ် ဆောက်ထားတာ မြင်ရလား။

**Cleanup အစဉ်** (ပြောင်းပြန်) — EC2 terminate → security group ဖျက် → route table association ဖယ်/ဖျက် → IGW detach + ဖျက် → subnet တွေ ဖျက် → VPC ဖျက်။ အစဉ်မှားရင် "dependency violation" error ပြမယ် — တွဲနေတဲ့ အရာကို အရင် ဖယ်ရတယ် ဆိုတဲ့ အဓိပ္ပာယ်ပဲ။ Cleanup ပြီးရင် describe-vpcs နဲ့ lab-vpc မရှိတော့တာ အတည်ပြုပါ။ ရလဒ်နဲ့ design ပုံကို linux-notes ထဲ commit လုပ်ပါ (account ID/IP အစစ် မထည့်ရ)။

Real life case — ဒီ lab က Week 23 ALB/RDS design ရဲ့ အုတ်မြစ်ပဲ။ ALB က public subnet နှစ်ခုမှာ၊ EC2 က private/public မှာ၊ RDS က private subnet နှစ်ခုမှာ နေမယ်။ VPC ကို ကိုယ်တိုင် ဆောက်ဖူးရင် အဲဒီ design က စာရွက်ပေါ်က ပုံ မဟုတ်တော့ဘဲ ကိုယ် ဆောက်တတ်တဲ့ အရာ ဖြစ်သွားမယ်။ Production VPC design မှာလည်း ဒီအဆင့်တွေပဲ — CIDR စီစဉ်၊ AZ ခွဲ၊ route ချ၊ SG ကာ၊ cost စစ်။

### Commands and Tasks
```bash
aws ec2 describe-vpcs --region ap-southeast-1 --filters "Name=tag:Name,Values=lab-vpc" --query "Vpcs[].[VpcId,CidrBlock]" --output table
aws ec2 describe-subnets --region ap-southeast-1 --filters "Name=vpc-id,Values=vpc-0123456789abcdef0" --query "Subnets[].[CidrBlock,AvailabilityZone]" --output table
aws ec2 describe-route-tables --region ap-southeast-1 --filters "Name=vpc-id,Values=vpc-0123456789abcdef0" --output table
aws ec2 describe-nat-gateways --region ap-southeast-1 --query "NatGateways[].[NatGatewayId,State]" --output table
aws ec2 delete-vpc --vpc-id vpc-0123456789abcdef0 --region ap-southeast-1
```
- `aws ec2 describe-vpcs --region ap-southeast-1 --filters "Name=tag:Name,Values=lab-vpc" --query "Vpcs[].[VpcId,CidrBlock]" --output table` — Lab VPC ဆောက်ပြီးလား နာမည်နဲ့ စစ်တယ်။ Expected output: VPC ID နဲ့ 10.0.0.0/16။ Common failure: အလွတ်ပြရင် VPC မဆောက်ရသေးတာ ဒါမှမဟုတ် tag နာမည် မတူတာ — describe-vpcs အကုန် ကြည့်ပါ။
- `aws ec2 describe-subnets --region ap-southeast-1 --filters "Name=vpc-id,Values=vpc-0123456789abcdef0" --query "Subnets[].[CidrBlock,AvailabilityZone]" --output table` — Lab VPC ရဲ့ subnet တွေ CIDR/AZ နဲ့ ကြည့်တယ် (VPC ID က ဥပမာ — တကယ့် ID နဲ့ အစားထိုးပါ)။ Expected output: 10.0.1.0/24 နဲ့ 10.0.2.0/24 ကြောင်းတွေ။ Common failure: subnet တစ်ခုပဲ မြင်ရရင် ဒုတိယတစ်ခု မဆောက်ရသေးတာ။
- `aws ec2 describe-route-tables --region ap-southeast-1 --filters "Name=vpc-id,Values=vpc-0123456789abcdef0" --output table` — Lab VPC ရဲ့ route table တွေ စစ်တယ် — public မှာ IGW route ရှိပြီး private မှာ မရှိတာ အတည်ပြုပါ။ Expected output: route table ဇယား။ Common failure: private subnet က public route table နဲ့ တွဲနေရင် private မဟုတ်တော့ဘူး — association ကို စစ်ပါ။
- `aws ec2 describe-nat-gateways --region ap-southeast-1 --query "NatGateways[].[NatGatewayId,State]" --output table` — NAT gateway မဆောက်ထားတာ အတည်ပြုတယ် — cost ကာကွယ်ဖို့။ Expected output: အလွတ် (ဒါမှမဟုတ် deleted state)။ Common failure/သတိပေးချက်: available NAT gateway တွေ့ရင် တစ်နာရီ ဖြတ်ခ တက်နေပြီ — မလိုရင် ချက်ချင်း ဖျက်ပြီး Elastic IP လွှတ်ပါ။
- `aws ec2 delete-vpc --vpc-id vpc-0123456789abcdef0 --region ap-southeast-1` — Lab VPC ကို ဖျက်တဲ့ CLI ပုံစံ (VPC ID က ဥပမာ) — subnet/IGW/SG အကုန် အရင် ဖယ်ပြီးမှ ရမယ်။ Expected output: ဘာမှ မပြဘူး (အောင်မြင်)။ Common failure: DependencyViolation ဆိုရင် တွဲနေတာ ကျန်နေသေးတာ။

---

## Extra Notes and Lab Details
### VPC Design Table (Lab)
| အစိတ်အပိုင်း | CIDR / Setting | AZ | မှတ်ချက် |
|---|---|---|---|
| VPC lab-vpc | 10.0.0.0/16 | Region ap-southeast-1 | IP 65,536 ခု |
| Public subnet | 10.0.1.0/24 | AZ-a | Route: 0.0.0.0/0 → IGW |
| Private subnet | 10.0.2.0/24 | AZ-a (သို့ AZ-b) | Route: local ပဲ |
| Internet gateway | lab-vpc နဲ့ attach | — | အခမဲ့ |
| NAT gateway | **မဆောက်** | — | Cost ရှိလို့ lab မှာ ရှောင် |
| Security group lab-web-sg | 80 ← 0.0.0.0/0, 22 ← ကိုယ့် IP | — | SSH ကို လူတိုင်း မဖွင့်ရ |

### CIDR Quick Table
| CIDR | IP စုစုပေါင်း | AWS subnet မှာ သုံးလို့ရ |
|---|---|---|
| /16 | 65,536 | VPC အတွက် ပုံမှန် |
| /20 | 4,096 | Subnet ကြီး |
| /24 | 256 | 251 (AWS က 5 ခု ကြိုယူ) |
| /28 | 16 | 11 (အသေးဆုံး subnet) |

### Lab Steps Checklist
1. Region = ap-southeast-1 စစ်၊ budget alert ရှိတာ အတည်ပြု
2. VPC ဆောက် — lab-vpc, 10.0.0.0/16 (wizard သုံးရင် NAT = **None**)
3. Public subnet 10.0.1.0/24 (AZ-a), private subnet 10.0.2.0/24 ဆောက်
4. IGW ဆောက်ပြီး lab-vpc နဲ့ attach လုပ်
5. Public route table — 0.0.0.0/0 → IGW ထည့်၊ public subnet နဲ့ associate
6. Private route table — local ပဲ ရှိတာ စစ် (internet route မရှိ)
7. Security group lab-web-sg — 80 ← 0.0.0.0/0, 22 ← ကိုယ့် IP (`curl -s https://checkip.amazonaws.com`)
8. (ရွေးချယ်ခွင့်) EC2 ကို public subnet မှာ တင် SSH စမ်း — free-tier label စစ်
9. CLI နဲ့ စစ် — describe-vpcs/subnets/route-tables/nat-gateways
10. **Cleanup ပြောင်းပြန် အစဉ်** — EC2 terminate → SG ဖျက် → route ဖယ် → IGW detach/ဖျက် → subnet ဖျက် → VPC ဖျက်
11. Design ပုံကို linux-notes ထဲ commit (account ID/IP အစစ် မထည့်ရ)

### SG vs NACL Table
| | Security Group | NACL |
|---|---|---|
| အဆင့် | Instance (server) | Subnet |
| State | Stateful (response အလိုလို ခွင့်ပြု) | Stateless (response rule သီးခြား လို) |
| Rule | Allow ပဲ | Allow + deny |
| စစ်ပုံ | Rule အားလုံး ကြည့် | နံပါတ်အစဉ်လိုက်၊ ပထမ ကိုက်တာ ဆုံးဖြတ် |
| နေ့တိုင်း သုံးမှု | အဓိက firewall | IP deny / အလွှာ ထပ်ကာ |

---

## Exam Cases
> Case: private subnet ထဲက server က internet ကို update ဆွဲမရဘူး။ ဘာလိုနေလဲ။

Private subnet မှာ IGW route မရှိတာ ပုံမှန် ဖြစ်ကြောင်း စဉ်းစားပါ။ Internet ထွက်ဖို့ public subnet မှာ NAT gateway + Elastic IP ထားပြီး private route table မှာ 0.0.0.0/0 → nat ထည့်ပုံ စဉ်းစားပါ။ Cost သတိပေးချက်၊ security group/NACL/DNS စစ်ပုံ၊ VPC endpoint အစားထိုး နည်းလည်း စဉ်းစားပါ။

> Case: Public subnet မှာ EC2 တင်ထားပေမယ့် SSH ဝင်လို့မရဘူး။ ဘာတွေ အစဉ်လိုက် စစ်မလဲ?

Route table မှာ IGW route ရှိလား၊ IGW attach ဖြစ်လား၊ instance မှာ public IP ရှိလား စဉ်းစားပါ။ Security group မှာ port 22 ကို ကိုယ့် လက်ရှိ IP ဖွင့်ထားလား (checkip နဲ့ စစ်)၊ NACL၊ server အတွင်း sshd/ufw စဉ်းစားပါ။ Timeout နဲ့ connection refused ကွာခြားချက်လည်း စဉ်းစားပါ။

> Case: Database ကို internet ကနေ တိုက်ရိုက် ဝင်လို့ရနေတယ်။ VPC design မှာ ဘာမှားနေလဲ၊ ဘယ်လို ပြင်မလဲ?

Database က public subnet မှာ ရှိနေလား၊ public IP ရှိလား၊ SG မှာ DB port ကို 0.0.0.0/0 ဖွင့်ထားလား စဉ်းစားပါ။ Private subnet ကို ရွှေ့ပြီး DB SG source ကို app SG ပဲ ခွင့်ပြုပုံ စဉ်းစားပါ။ Week 23 RDS မှာ ဒါကို လက်တွေ့ လုပ်မယ်။

---

## Cheat Sheet
```bash
aws ec2 describe-vpcs --region ap-southeast-1 --output table   # VPC စာရင်း + CIDR ကြည့်
aws ec2 describe-subnets --region ap-southeast-1 --output table   # Subnet စာရင်း + CIDR/AZ ကြည့်
aws ec2 describe-route-tables --region ap-southeast-1 --output table   # Route table တွေ စစ် (IGW route ရှိလား)
aws ec2 describe-internet-gateways --region ap-southeast-1 --output table   # IGW နဲ့ attachment စစ်
aws ec2 describe-nat-gateways --region ap-southeast-1 --output table   # NAT gateway စစ် (cost! မလိုရင် ဖျက်)
aws ec2 describe-security-groups --region ap-southeast-1 --output table   # Security group စာရင်း ကြည့်
aws ec2 describe-network-acls --region ap-southeast-1 --output table   # NACL စာရင်း ကြည့်
curl -s https://checkip.amazonaws.com   # ကိုယ့် public IP စစ် (SG rule အတွက်)
ip route   # Lab server routing table ကြည့်
python3 -c "import ipaddress; print(ipaddress.ip_network('10.0.0.0/16').num_addresses)"   # CIDR IP အရေအတွက် တွက်
10.0.0.0/16 = VPC, 10.0.1.0/24 = public, 10.0.2.0/24 = private   # Lab design မြေပုံ
0.0.0.0/0 -> igw = public / 0.0.0.0/0 -> nat = private ထွက်လမ်း   # Route အဓိပ္ပာယ်
```

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Networking Internals — Bytes, Latency and Failure](#/deep/networking-internals)** — Network ဆိုတာ byte တွေ အချိန်နဲ့ ပြိုင်ရွေ့နေတာပါ — latency ကို ဂဏန်းနဲ့ တွက်တတ်ရင် 'နှေးတယ်' ဆိုတာ ခံစားချက်မဟုတ်တော့ဘဲ တိုင်းတာလို့ရတဲ့ budget ဖြစ်သွားတယ်။
