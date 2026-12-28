# Week 21 Notes — Cloud Basics — AWS, EC2, S3 and IAM
17 – 23 May 2027 · Cloud & Cloud Networking

## Goal
VPS ထက် ကြီးတဲ့ cloud စနစ်ကို စတင် နားလည်။ ဒီအပတ်မှာ VPS ထက် ကြီးတဲ့ cloud စနစ်ကို စတင် နားလည်မယ် — AWS ရဲ့ EC2 (cloud server)၊ S3 (file storage)၊ IAM (ဘယ်သူ ဘာလုပ်လို့ရလဲ)၊ region/AZ၊ cost ထိန်းနည်းတွေ ပါမယ်။ ⚠️ Cost သတိပေးချက် — AWS က သုံးသလောက် ပိုက်ဆံ ဖြတ်တယ်၊ မေ့ထားတဲ့ resource က bill တက်စေတယ်။ Lab မစခင် budget alert အရင် ထား၊ free-tier eligible လား console မှာ အတည်ပြု၊ lab ပြီးတာနဲ့ resource တွေ ဖျက်ပါ။ Account မရှိသေးရင် Module 1 ရဲ့ အဆင့်တွေအတိုင်း အရင် ဆောက်ပါ — card လိုအပ်ပြီး အတည်ပြုချက် ကြာနိုင်တယ်။


---

## Lesson 1 — What Cloud Is: Regions and Availability Zones

**Cloud** ဆိုတာ သူများ၏ data center ထဲက computer/storage/network ကို internet ကနေ ငှားသုံးတာပဲ။ VPS နဲ့ ကွာတာက — VPS က server တစ်လုံး ငှားတာ၊ cloud က server၊ storage၊ database၊ load balancer၊ DNS စတဲ့ **service အမျိုးမျိုး** ကို API/console ကနေ စက္ကန့်ပိုင်းအတွင်း ဆောက်/ဖျက် လို့ရပြီး သုံးတဲ့ အချိန်/ပမာဏအလိုက် ပိုက်ဆံ ပေးရတာ။ AWS က အကြီးဆုံး cloud provider ဖြစ်ပြီး service ရာနဲ့ချီ ရှိတယ် — အကုန် သိစရာ မလိုဘူး၊ အခြေခံ EC2/S3/IAM/VPC ကနေ စပါ။

**Shared responsibility model** — cloud provider က hardware/data center/network ကို တာဝန်ယူတယ်၊ ကိုယ်က ကိုယ့် data၊ config၊ permission၊ OS patch ကို တာဝန်ယူရတယ်။ EC2 server မှာ password အားနည်းလို့ hack ခံရရင် အဲဒါ ကိုယ့်တာဝန်။ S3 bucket ကို public ဖွင့်မိလို့ data ပေါက်ရင်လည်း ကိုယ့်တာဝန်။ Cloud က လုံခြုံရေး အကုန် လုပ်ပေးတာ မဟုတ်ဘူး — **အောက်ခံကို သူတို့၊ အပေါ်ပိုင်းကို ကိုယ်** ဆိုတဲ့ ခွဲဝေမှုပဲ။

**Region** ဆိုတာ ကမ္ဘာ့ ဒေသတစ်ခုမှာ ရှိတဲ့ data center အစုပဲ — ဥပမာ Singapore region (ap-southeast-1)၊ Tokyo region (ap-northeast-1)၊ US East (us-east-1)။ Resource ဆောက်ရင် region ရွေးရတယ်၊ user နဲ့ နီးတဲ့ region က ပိုမြန်တယ် (Yangon အတွက် Singapore က နီးတယ်)။ Region တစ်ခုချင်းစီက သီးခြား ဖြစ်တယ် — Singapore မှာ ဆောက်ထားတဲ့ EC2 ကို Tokyo console မှာ မမြင်ရဘူး။ **Console မှာ region မှားနေလို့ resource ပျောက်သွားပြီ ထင်တာ** က beginner အမှား အများဆုံးပဲ — အပေါ်ညာဘက်က region ကို အမြဲ စစ်ပါ။

**Availability Zone (AZ)** ဆိုတာ region တစ်ခုအတွင်းက သီးခြား data center တစ်ခုချင်းစီပဲ — ဥပမာ Singapore region မှာ AZ သုံးခု ရှိတယ်။ AZ တွေက power/network သီးခြား ဖြစ်ပေမယ့် အချင်းချင်း မြန်တဲ့ network နဲ့ ချိတ်ထားတယ်။ App ကို AZ နှစ်ခုမှာ ခွဲထားရင် data center တစ်ခု ကျသွားလည်း ကျန် AZ က ဆက် run နိုင်တယ် — ဒါက Week 20 HA ရဲ့ cloud ပုံစံပဲ။ နောက် အပတ်တွေ VPC/ALB/RDS မှာ subnet ကို AZ အလိုက် ခွဲတာ မြင်ရမယ်။

**Account ဆောက်နည်း (prerequisite)** — ကိုယ့် computer browser ကနေ aws.amazon.com ကို သွားပြီး "Create an AWS Account" ကို နှိပ်ပါ။ Email၊ account နာမည်၊ password ထည့်ပါ။ ဆက်ပြီး ဆက်သွယ်ရန် အချက်အလက်၊ payment card (အတည်ပြုဖို့ လိုတယ်၊ free tier သုံးလည်း card တောင်းတယ်)၊ phone verification (SMS/voice code) အဆင့်တွေ လုပ်ရမယ်။ ပြီးရင် support plan က Basic (free) ရွေးပါ။ Account အသစ်တွေအတွက် free tier ပုံစံက ပြောင်းလဲနိုင်လို့ console ထဲက **Free Tier** page မှာ ကိုယ့် account က ဘာတွေ အခမဲ့ ရလဲ အရင် စစ်ပါ။ ⚠️ Card ထည့်ရတာမို့ ကိုယ် ထိန်းချုပ်တဲ့ card ပဲ သုံးပြီး budget alert ကို lab မစခင် အရင် ထားပါ (Module 5)။

Real life case — beginner တစ်ယောက်က EC2 server ဆောက်ပြီး နောက်နေ့ console မှာ ရှာမတွေ့လို့ လန့်သွားတယ်။ အကြောင်းက console region က us-east-1 ဖြစ်နေပြီး server က ap-southeast-1 (Singapore) မှာ ဆောက်ထားတာ။ Region ပြောင်းလိုက်တော့ server က ရှိနေတယ် — ဒါပေမယ့် တစ်ညလုံး run နေလို့ bill အနည်းငယ် တက်သွားတယ်။ သင်ခန်းစာ နှစ်ခု — region ကို အမြဲ စစ်ပါ၊ မလိုတဲ့ resource ကို ချက်ချင်း ရပ်/ဖျက်ပါ။

### Commands and Tasks
```bash
aws --version
aws sts get-caller-identity
aws ec2 describe-regions --query "Regions[].RegionName" --output table
```
- `aws --version` — ကိုယ့် computer ဒါမှမဟုတ် lab server မှာ AWS CLI တင်ထားလား စစ်တယ်။ Expected output: aws-cli/2.x.x လို version ကြောင်း။ Common failure: command not found ဆိုရင် AWS CLI တင်ရမယ် — Windows ဆိုရင် AWS website က MSI installer download လုပ်ပြီး install လုပ်ပါ၊ lab Ubuntu ဆိုရင် notes ထဲက အဆင့်တွေ လိုက်ပါ။
- `aws sts get-caller-identity` — ကိုယ် ဘယ် AWS account/user အဖြစ် ချိတ်ထားလဲ စစ်တယ် — lab မစခင် အမြဲ အရင် စစ်ပါ။ Expected output: Account ID၊ UserId၊ Arn ပါတဲ့ JSON။ Common failure: Unable to locate credentials ဆိုရင် `aws configure` မလုပ်ရသေးတာ (Module 2)။ Account ID ကို သူများကို မပြပါနဲ့။
- `aws ec2 describe-regions --query "Regions[].RegionName" --output table` — သုံးလို့ရတဲ့ region စာရင်း ကြည့်တယ်။ Expected output: ap-southeast-1 စတဲ့ region နာမည်တွေ ဇယားနဲ့။ Common failure: credentials မရှိရင် error ပြမယ် — Module 2 အရင် လုပ်ပါ။ ကိုယ့် lab အတွက် ap-southeast-1 (Singapore) ကို သုံးပါ။

---

## Lesson 2 — IAM: Who Can Do What

**IAM (Identity and Access Management)** ဆိုတာ AWS မှာ ဘယ်သူက ဘာလုပ်လို့ရလဲ ထိန်းတဲ့ စနစ်ပဲ။ အခြေခံ အစိတ်အပိုင်းတွေ — **User** (လူ ဒါမှမဟုတ် app အတွက် identity)၊ **Group** (user အစု)၊ **Policy** (ခွင့်ပြုချက် စာရွက် — ဥပမာ S3 ဖတ်လို့ရတယ်၊ EC2 ဖျက်လို့မရဘူး)၊ **Role** (service/server က ခဏ ငှားသုံးတဲ့ permission)။ Account ဆောက်တုန်းက ရတဲ့ **root user** က အကုန် လုပ်လို့ရတဲ့ အကောင့် — နေ့တိုင်း မသုံးရ၊ MFA ဖွင့်ပြီး သိမ်းထားရမယ်။

**Least privilege** စည်းကမ်း — လိုအပ်တဲ့ permission အနည်းဆုံးပဲ ပေးပါ။ Lab အတွက် admin user ဆောက်တာ အဆင်ပြေပေမယ့် production app အတွက် S3 bucket တစ်ခုပဲ ဖတ်ခွင့် ပေးတာမျိုး လုပ်ရတယ်။ အကြောင်းက — key ပေါက်သွားရင် attacker က ရထားတဲ့ permission အထိပဲ လုပ်လို့ရတယ်။ AdministratorAccess key ပေါက်ရင် account တစ်ခုလုံး ပါသွားပြီး crypto mining server တွေ ဆောက်လို့ bill ထောင်ချီ တက်တဲ့ case တွေ တကယ် ရှိတယ်။

**Prerequisite အဆင့်တွေ (console မှာ)** — ၁) Root user နဲ့ login ဝင်ပြီး IAM service ကို သွားပါ။ ၂) Root အတွက် MFA ဖွင့်ပါ (phone authenticator app လိုတယ် — Google Authenticator/Authy တင်ထားပါ)။ ၃) IAM user အသစ် ဆောက်ပါ (ဥပမာ နာမည် lab-admin)၊ console access + programmatic access (access key) ပေးပါ။ ၄) Lab အတွက် AdministratorAccess policy တွဲပါ (သင်ယူဖို့ အဆင်ပြေအောင်၊ production မှာ ဒီလို မလုပ်ရ)။ ၅) Access key ID နဲ့ secret access key ကို download/ကူးထားပါ — **secret က တစ်ခါပဲ ပြတယ်**၊ password manager ထဲ သိမ်းပါ၊ chat/code/repo ထဲ လုံးဝ မထည့်ရ။

**AWS CLI ချိတ်နည်း** — ကိုယ့် computer terminal (Windows ဆိုရင် PowerShell/Windows Terminal၊ lab server ဆိုရင် SSH session) မှာ `aws configure` ရိုက်ပါ။ မေးတာတွေက — Access Key ID၊ Secret Access Key၊ Default region (ap-southeast-1 ထည့်ပါ)၊ Default output format (json ထည့်ပါ)။ ပြီးရင် `aws sts get-caller-identity` နဲ့ စစ်ပါ။ Key တွေက ~/.aws/credentials file ထဲ သိမ်းသွားတယ် — ဒီ file ကို သူများကို မပြရ၊ GitHub ကို မ push ရ။

**Role သဘောတရား** — EC2 server က S3 ကို ဖတ်ဖို့ လိုရင် access key ကို server ပေါ် ကူးထည့်တာ မဟုတ်ဘဲ IAM role ကို server မှာ တွဲပေးတယ်။ Server က ယာယီ credential ကို AWS ကနေ အလိုလို ရပြီး သက်တမ်းကုန်ရင် အသစ် ရတယ် — key ပေါက်တဲ့ အန္တရာယ် နည်းတယ်။ ဒါက cloud ရဲ့ ကောင်းတဲ့ အလေ့အကျင့်ပဲ — **လူအတွက် user + MFA၊ machine အတွက် role၊ key ကို code ထဲ လုံးဝ မထည့်ရ**။

Real life case — developer တစ်ယောက်က AWS access key ကို GitHub public repo ထဲ မှားပြီး push မိတယ်။ မိနစ်ပိုင်းအတွင်း bot တွေက key ကို ရှာတွေ့ပြီး region အမျိုးမျိုးမှာ mining server တွေ ဆောက်လိုက်လို့ bill က ထောင်ချီ တက်သွားတယ်။ AWS က သတိပေးပြီး bill ကို လျှော့ပေးတတ်ပေမယ့် အမြဲ မဟုတ်ဘူး။ သင်ခန်းစာ — key ကို code/repo/chat ထဲ လုံးဝ မထည့်ရ၊ ပေါက်သွားရင် ချက်ချင်း deactivate လုပ်ပြီး အသစ် ထုတ်ပါ၊ budget alert ထားပါ။

### Commands and Tasks
```bash
aws configure
aws sts get-caller-identity
aws iam list-users --output table
ls -l ~/.aws/
```
- `aws configure` — AWS CLI ကို ကိုယ့် IAM user key နဲ့ ချိတ်တယ် — Access Key ID၊ Secret၊ region (ap-southeast-1)၊ output (json) မေးမယ်။ Expected output: မေးခွန်းလေးခု ဖြေပြီးရင် prompt ပြန်ရမယ်။ Common failure: secret ကို မှားကူးရင် နောက် command တွေမှာ SignatureDoesNotMatch error ပြမယ် — IAM console ကနေ key အသစ် ထုတ်ပြီး ပြန်လုပ်ပါ။ Secret ကို screen မှာ သူများကို မပြပါနဲ့။
- `aws sts get-caller-identity` — ချိတ်ထားတဲ့ account/user ကို အတည်ပြုတယ်။ Expected output: Account/UserId/Arn JSON။ Arn ထဲမှာ ကိုယ့် IAM user နာမည် ပါရမယ် (root မဟုတ်ရဘူး)။ Common failure: root Arn ပြနေရင် root key သုံးနေတာ — IAM user key နဲ့ ပြန်ချိတ်ပါ။
- `aws iam list-users --output table` — Account ထဲက IAM user စာရင်း ကြည့်တယ်။ Expected output: user နာမည်/ဆောက်တဲ့ ရက်စွဲ ဇယား။ Common failure: AccessDenied ဆိုရင် ကိုယ့် user မှာ IAM permission မရှိတာ — lab admin ဆိုရင် ရရမယ်။
- `ls -l ~/.aws/` — CLI credential file တွေ ဘယ်မှာ ရှိလဲ၊ permission ဘယ်လိုလဲ စစ်တယ်။ Expected output: credentials နဲ့ config file၊ permission 600 ဖြစ်သင့်တယ်။ Common failure: folder မရှိရင် aws configure မလုပ်ရသေးတာ။ credentials file အကြောင်းအရာကို cat နဲ့ မပြပါနဲ့ — secret ပါတယ်။

---

## Lesson 3 — EC2: Cloud Servers

**EC2 (Elastic Compute Cloud)** ဆိုတာ cloud ထဲက virtual server ပဲ — ကိုယ့် VPS နဲ့ သဘောတရား တူတယ်၊ ဒါပေမယ့် အမျိုးအစား (instance type) အများကြီး ရှိပြီး မိနစ်ပိုင်းအတွင်း ဆောက်/ဖျက် လို့ရတယ်။ Instance type နာမည်ဖတ်နည်း — `t3.micro` ဆိုရင် t က family (general purpose, burstable)၊ 3 က generation၊ micro က အရွယ်အစား (vCPU/RAM ပမာဏ)။ Lab အတွက် t3.micro/t2.micro လို အသေးဆုံးကို သုံးပါ — region/account အလိုက် free-tier eligible ဖြစ်မဖြစ် console မှာ label ကို အတည်ပြုပါ။

**AMI (Amazon Machine Image)** ဆိုတာ server ရဲ့ OS template ပဲ — Ubuntu 24.04၊ Amazon Linux စသဖြင့် ရွေးရတယ်။ Lab အတွက် Ubuntu ကို ရွေးပါ (ကိုယ် ရင်းနှီးတဲ့ apt/systemd အတိုင်း သုံးလို့ရတယ်)။ **Key pair** ဆိုတာ SSH ဝင်ဖို့ key အတွဲပဲ — console မှာ ဆောက်ရင် private key (.pem file) ကို download ရတယ်၊ **တစ်ခါပဲ ရတယ်**၊ လုံခြုံတဲ့နေရာ သိမ်းပြီး permission 400 ထားပါ။ ကိုယ့် ရှိပြီးသား SSH public key ကိုလည်း import လုပ်လို့ရတယ်။

**Security group** ဆိုတာ EC2 အတွက် firewall ပဲ — ဘယ် port ကို ဘယ် IP ကနေ ဝင်ခွင့်ပေးမလဲ သတ်မှတ်တယ် (Week 22 မှာ အသေးစိတ်)။ Lab မှာ SSH (port 22) ကို **ကိုယ့် IP ကနေပဲ** ဖွင့်ပါ၊ 0.0.0.0/0 (လူတိုင်း) မဖွင့်ပါနဲ့ — internet ပေါ်က bot တွေက SSH port ကို အမြဲ စမ်းနေတယ်။ Web server စမ်းရင် port 80 ကို ဖွင့်ပါ။ Default security group ကို မသုံးဘဲ lab အတွက် သီးခြား ဆောက်တာ အလေ့အကျင့်ကောင်းပဲ။

**Storage (EBS volume)** — EC2 ရဲ့ disk က EBS ဆိုတဲ့ network storage ဖြစ်ပြီး instance ရပ်ထားလည်း disk က ကျန်နေပြီး ပိုက်ဆံ ဆက်ဖြတ်တယ်။ Instance ကို **stop** လုပ်တာနဲ့ **terminate** (ဖျက်တာ) ကွာတယ် — stop က ခဏ ရပ်ထားတာ (compute bill ရပ်တယ်၊ disk bill ကျန်တယ်)၊ terminate က အပြီးတိုင် ဖျက်တာ (disk ကိုပါ ဖျက်ဖို့ ရွေးလို့ရတယ်)။ Lab ပြီးရင် terminate လုပ်ပါ၊ stop ထားပြီး မေ့ထားရင် disk bill တက်နေမယ်။

**Cost သတိပေးချက်** — EC2 က run နေတဲ့ အချိန်အလိုက် ဖြတ်တယ်။ Free tier ကျော်သွားရင် t3.micro က တစ်နာရီ cent အနည်းငယ် ပဲ ဖြစ်ပေမယ့် မေ့ထားရင် လချီ စုသွားမယ်။ Public IPv4 address အတွက်လည်း ဖြတ်တတ်တယ်။ စည်းကမ်း — ဆောက်ခါနီး console မှာ ခန့်မှန်း cost ကို ကြည့်၊ lab ပြီးတာနဲ့ terminate လုပ်၊ နောက်နေ့ Billing console မှာ စစ်။ ဒီ အလေ့အကျင့်က cloud engineer တိုင်းရဲ့ အခြေခံပဲ။

Real life case — ကျောင်းသားတစ်ယောက်က lab အတွက် EC2 ဆောက်ပြီး stop လုပ်ထားလိုက်တယ်၊ terminate မလုပ်ဘူး။ လအနည်းငယ်ကြာတော့ EBS disk နဲ့ public IP အတွက် bill အနည်းငယ် စုပြီး တက်လာတယ်။ ပမာဏ မကြီးပေမယ့် "မေ့ထားတဲ့ resource က ပိုက်ဆံစားတယ်" ဆိုတဲ့ သင်ခန်းစာပဲ။ နောက်တစ်မျိုး — SSH port ကို 0.0.0.0/0 ဖွင့်ထားပြီး password login ဖွင့်ထားလို့ bot တွေ ဝင်စမ်းတာ ခံရတယ်။ ကိုယ့် IP ပဲ ဖွင့်ပြီး key login ပဲ သုံးပါ။

### Commands and Tasks
```bash
aws ec2 describe-instances --region ap-southeast-1 --query "Reservations[].Instances[].{Id:InstanceId,Type:InstanceType,State:State.Name,IP:PublicIpAddress}" --output table
chmod 400 ~/Downloads/lab-key.pem
ssh -i ~/Downloads/lab-key.pem ubuntu@203.0.113.10
aws ec2 terminate-instances --region ap-southeast-1 --instance-ids i-0123456789abcdef0
```
- `aws ec2 describe-instances --region ap-southeast-1 --query "Reservations[].Instances[].{Id:InstanceId,Type:InstanceType,State:State.Name,IP:PublicIpAddress}" --output table` — Singapore region မှာ EC2 instance တွေ ဘာရှိလဲ စာရင်းကြည့်တယ်။ Expected output: instance ID/type/state/IP ဇယား (မရှိရင် အလွတ်)။ Common failure: region မှားရင် အလွတ်ပြမယ် — ဆောက်ထားတဲ့ region နဲ့ တူလား စစ်ပါ။ Lab မစခင်နဲ့ ပြီးရင် ဒီ command နဲ့ အကြွင်းအကျန် စစ်ပါ။
- `chmod 400 ~/Downloads/lab-key.pem` — Download လုပ်ထားတဲ့ EC2 private key file ရဲ့ permission ကို ကိုယ်ပဲ ဖတ်လို့ရအောင် ထားတယ် (path က ဥပမာ — ကိုယ့် file path နဲ့ အစားထိုးပါ)။ Expected output: ဘာမှ မပြဘူး (အောင်မြင်)။ Common failure: SSH က "permissions too open" လို့ ငြင်းရင် ဒီ command လိုနေတာ။ Windows မှာ ဆိုရင် file properties ကနေ permission ပြင်ရတတ်တယ်။
- `ssh -i ~/Downloads/lab-key.pem ubuntu@203.0.113.10` — EC2 instance ထဲ SSH ဝင်တယ် (203.0.113.10 က ဥပမာ public IP — console က တကယ့် IP နဲ့ အစားထိုးပါ၊ Ubuntu AMI ဆိုရင် user က ubuntu)။ Expected output: Ubuntu welcome message နဲ့ prompt။ Common failure: timeout ဆိုရင် security group မှာ port 22 ကို ကိုယ့် IP ဖွင့်မထားတာ၊ permission denied ဆိုရင် key/user မှားနေတာ။
- `aws ec2 terminate-instances --region ap-southeast-1 --instance-ids i-0123456789abcdef0` — Lab instance ကို အပြီးတိုင် ဖျက်တယ် (instance ID က ဥပမာ — describe-instances က တကယ့် ID နဲ့ အစားထိုးပါ)။ Expected output: current state shutting-down ပြတဲ့ JSON။ Common failure: ID မှားရင် error ပြမယ်။ ⚠️ Terminate က ပြန်ယူလို့မရဘူး — lab instance ဖြစ်တာ သေချာမှ run ပါ။

---

## Lesson 4 — S3: File Storage in the Cloud

**S3 (Simple Storage Service)** ဆိုတာ file တွေကို **object** အဖြစ် သိမ်းတဲ့ storage ပဲ — Week 18 မှာ သင်ခဲ့တဲ့ object storage ရဲ့ AWS ပုံစံ။ File တွေကို **bucket** ဆိုတဲ့ ပုံးထဲမှာ ထားတယ်၊ bucket နာမည်က **ကမ္ဘာလုံးဆိုင်ရာ တစ်ခုတည်း (globally unique)** ဖြစ်ရတယ် — `my-bucket` လို နာမည်က တခြားသူ ယူထားပြီးသား ဖြစ်နိုင်လို့ ကိုယ့်နာမည်ပါ ထည့်ပါ (ဥပမာ `lab-files-example-2027`)။ Folder ဆိုတာ တကယ်တော့ key နာမည်ထဲက prefix ပဲ — `photos/cat.jpg` ဆိုတဲ့ key တစ်ခုပဲ ရှိတယ်။

S3 က **region** တစ်ခုမှာ နေတယ် (bucket ဆောက်ရင် region ရွေးရတယ်) ဒါပေမယ့် data က အဲဒီ region ရဲ့ AZ အများကြီးမှာ အလိုလို ကူးထားပေးလို့ ခံနိုင်ရည် အရမ်းမြင့်တယ်။ သုံးတဲ့ ပုံစံတွေ — website static file တွေ host လုပ်တာ၊ upload file တွေ သိမ်းတာ (Week 18 shared storage)၊ backup တွေ ထားတာ၊ log တွေ စုတာ။ Cost က သိမ်းထားတဲ့ ပမာဏ (GB-လ) နဲ့ request အရေအတွက်အလိုက် ဖြတ်တယ် — lab file အနည်းငယ်က cent ပိုင်းပဲ ကျတယ်၊ ဒါပေမယ့် မေ့ထားရင် ဆက်ဖြတ်နေမယ်။

**Public vs private** — S3 bucket က default **private** ဖြစ်တယ်၊ ဒါက ကောင်းတယ်။ Bucket ကို public ဖွင့်မိရင် internet က လူတိုင်း file တွေ ဖတ်လို့ရသွားမယ် — data ပေါက်တဲ့ case အများစုက ဒီအမှားပဲ။ Website static file အတွက်ဆိုရင် bucket ကို public မဖွင့်ဘဲ CloudFront (CDN) ကနေတစ်ဆင့် ပေးတာ စံနည်းပဲ။ Lab မှာ bucket ကို private အတိုင်းထားပြီး CLI နဲ့ပဲ တင်/ချ စမ်းပါ။ Console မှာ "Block Public Access" ကို ဖွင့်ထားပါ။

**Versioning** ဖွင့်ထားရင် file ကို ထပ်ရေးတိုင်း/ဖျက်တိုင်း အဟောင်း version က ကျန်နေပြီး ပြန်ယူလို့ရတယ် — backup အတွက် အသုံးဝင်တယ်၊ ဒါပေမယ့် storage cost တက်တယ်။ **Lifecycle rule** က file အဟောင်းတွေကို အလိုလို ဖျက်တာ/ဈေးသက်သာတဲ့ storage class ကို ရွှေ့တာ လုပ်ပေးတယ်။ အခုအဆင့်မှာ သဘောတရား သိထားရင် လုံလောက်တယ် — lab မှာ versioning ဖွင့်ကြည့်ပြီး file နှစ်ခါ တင်ကြည့်ပါ။

App နဲ့ ချိတ်ပုံ — app server က S3 ကို IAM role နဲ့ ချိတ်ပြီး SDK ကနေ file တင်/ဖတ်တယ် (Module 2 role သဘောတရား)။ User upload လုပ်ရင် file က S3 ထဲ သွားပြီး database ထဲမှာ S3 key/URL ပဲ သိမ်းတယ် — Week 18 ရဲ့ shared storage design က အတိအကျ ဒါပဲ။ Presigned URL ဆိုတာက သက်တမ်းတိုတဲ့ လက်မှတ်ထိုး URL ပေးပြီး user ကို S3 ကနေ တိုက်ရိုက် download/upload လုပ်ခိုင်းတာ — app server ကို ဖြတ်စရာ မလိုလို့ မြန်တယ်။

Real life case — company တစ်ခုက backup file တွေကို S3 bucket ထဲ ထားပြီး မှားပြီး public ဖွင့်မိတယ်။ Search engine/bot တွေက ရှာတွေ့ပြီး customer data ပေါက်သွားတယ်။ S3 ကိုယ်တိုင်က လုံခြုံတယ်၊ config မှားတာက ပြဿနာ — shared responsibility model ရဲ့ ဥပမာပဲ။ သင်ခန်းစာ — Block Public Access ဖွင့်ထားပါ၊ bucket policy ကို မပြောင်းခင် နှစ်ခါ စစ်ပါ၊ public လိုရင် CDN ကနေတစ်ဆင့် ပေးပါ။

### Commands and Tasks
```bash
aws s3 mb s3://lab-files-example-2027 --region ap-southeast-1
echo "hello s3" > /tmp/hello.txt && aws s3 cp /tmp/hello.txt s3://lab-files-example-2027/hello.txt
aws s3 ls s3://lab-files-example-2027/
aws s3 cp s3://lab-files-example-2027/hello.txt /tmp/hello-back.txt && cat /tmp/hello-back.txt
aws s3 rb s3://lab-files-example-2027 --force
```
- `aws s3 mb s3://lab-files-example-2027 --region ap-southeast-1` — S3 bucket အသစ် ဆောက်တယ် (နာမည်က ဥပမာ — globally unique ဖြစ်ရလို့ ကိုယ့်နာမည်�/နံပါတ် ထည့်ပြီး ပြောင်းပါ)။ Expected output: make_bucket: lab-files-example-2027။ Common failure: BucketAlreadyExists ဆိုရင် နာမည်ကို တခြားသူ ယူထားပြီးသား — နာမည် ပြောင်းပါ။
- `echo "hello s3" > /tmp/hello.txt && aws s3 cp /tmp/hello.txt s3://lab-files-example-2027/hello.txt` — File တစ်ခု ဆောက်ပြီး S3 bucket ထဲ တင်တယ်။ Expected output: upload: /tmp/hello.txt to s3://... ကြောင်း။ Common failure: AccessDenied ဆိုရင် IAM permission/bucket နာမည် စစ်ပါ။ ဒါက Week 18 upload shared storage ရဲ့ လက်တွေ့ပဲ။
- `aws s3 ls s3://lab-files-example-2027/` — Bucket ထဲက file စာရင်း ကြည့်တယ်။ Expected output: ရက်စွဲ၊ အရွယ်အစား၊ hello.txt ကြောင်း။ Common failure: bucket နာမည် မှားရင် NoSuchBucket error ပြမယ်။ `aws s3 ls` သက်သက်ဆိုရင် bucket အားလုံး စာရင်း ပြတယ်။
- `aws s3 cp s3://lab-files-example-2027/hello.txt /tmp/hello-back.txt && cat /tmp/hello-back.txt` — S3 ကနေ file ပြန်ချပြီး အကြောင်းအရာ စစ်တယ်။ Expected output: download ကြောင်းနဲ့ hello s3 စာသား။ Common failure: key မှားရင် 404 error ပြမယ် — ls နဲ့ key အတိအကျ စစ်ပါ။
- `aws s3 rb s3://lab-files-example-2027 --force` — Lab bucket ကို file တွေနဲ့အတူ ဖျက်တယ်။ Expected output: remove_bucket ကြောင်း။ Common failure: --force မပါဘဲ file ရှိနေရင် BucketNotEmpty error ပြမယ်။ ⚠️ Lab bucket ဖြစ်တာ သေချာမှ run ပါ — ဖျက်ပြီးရင် ပြန်ယူလို့မရဘူး။

---

## Lesson 5 — Controlling Cost and Guided Lab

**Cost ထိန်းခြင်း** က cloud ရဲ့ အရေးကြီးဆုံး အလေ့အကျင့်ပဲ။ ပထမဆုံး လုပ်ရမှာက **budget alert** ထားတာ — console မှာ Billing → Budgets → Create budget → monthly cost budget ကို $5 လို ပမာဏ ထားပြီး email alert ဖွင့်ပါ။ Bill က သတ်မှတ်ထားတဲ့ ရာခိုင်နှုန်း ရောက်ရင် email ပို့ပေးမယ်။ ဒါက lab မစခင် အရင် လုပ်ရမယ့် အဆင့်ပဲ — resource တစ်ခု မေ့ထားမိရင် alert က သတိပေးမယ်။

Bill ကြည့်နည်း — Billing console မှာ လက်ရှိ လ bill၊ service အလိုက် ခွဲခြမ်းမှု (EC2/S3/data transfer)၊ region အလိုက် ကြည့်လို့ရတယ်။ **Cost Explorer** က graph နဲ့ ပြတယ်။ Bill တက်လာရင် စစ်ရမှာတွေက — ဘယ် service လဲ၊ ဘယ် region လဲ၊ မေ့ထားတဲ့ instance/volume/IP ရှိလား၊ data transfer များနေလား။ Exam case (bill ၅ ဆ တက်) ရဲ့ အဖြေက ဒီအစဉ်ပဲ။ သတိထားပါ — bill data က နာရီပိုင်း နောက်ကျတတ်တယ်၊ ချက်ချင်း မပေါ်ဘူး။

**မေ့ထားတဲ့ resource တွေ** က bill ရဲ့ အဓိက တရားခံပဲ — run နေတဲ့ EC2 instance၊ stop ထားပေမယ့် ကျန်နေတဲ့ EBS volume၊ တွဲမထားတဲ့ Elastic IP၊ snapshot အဟောင်းတွေ၊ တခြား region မှာ ဆောက်ထားပြီး မေ့ထားတဲ့ resource တွေ။ ဒါကြောင့် lab ပြီးတိုင်း **cleanup checklist** လုပ်ရတယ် — instance terminate၊ volume ဖျက်၊ bucket ဖျက်၊ region တိုင်းမှာ စစ်။ Tagging (resource တိုင်းမှာ Name/Project tag ထည့်တာ) က ဘယ်ဟာက ဘာအတွက်လဲ ရှာရလွယ်စေတယ်။

**Lab အစဉ်** — ၁) Budget alert အရင် ထား (console)၊ ၂) IAM user + MFA + CLI ချိတ် (Module 2)၊ ၃) `aws sts get-caller-identity` နဲ့ စစ်၊ ၄) EC2 instance တစ်လုံး ဆောက် (Ubuntu၊ t3.micro/t2.micro free-tier label စစ်၊ key pair download၊ security group မှာ SSH ကို ကိုယ့် IP ပဲ ဖွင့်)၊ ၅) SSH ဝင်ပြီး hostname စစ်၊ nginx တင်ပြီး page စမ်းကြည့် (port 80 ဖွင့်ထားရင်)၊ ၆) S3 bucket ဆောက်၊ file တင်/ချ စမ်း၊ ၇) **Cleanup** — instance terminate၊ bucket ဖျက်၊ describe-instances နဲ့ အကြွင်း စစ်၊ ၈) နောက်နေ့ Billing console စစ်။

Free tier အကြောင်း သတိထားပါ — account အသစ်/အဟောင်း၊ region အလိုက် free tier စည်းကမ်းက ကွဲနိုင်ပြီး AWS က ပြောင်းလဲတတ်တယ်။ Console မှာ instance ဆောက်ခါနီး **"Free tier eligible"** label ပါလား အတည်ပြုပါ၊ Free Tier page မှာ ကိုယ့် usage ကို စစ်ပါ။ Free tier ကျော်သွားလည်း lab ပမာဏက cent/ဒေါ်လာ အနည်းငယ်ပဲ ကျသင့်ပေမယ့် budget alert က အကာအကွယ်ပဲ။ ⚠️ ပိုက်ဆံ ဖြတ်နိုင်တဲ့ အလုပ်မို့ အဆင့်တိုင်းမှာ cost ကို သတိထားပါ၊ မသေချာရင် ရပ်ပြီး စစ်ပါ။

Real life case — exam case အတိုင်းပဲ၊ AWS bill က ပုံမှန်ထက် ၅ ဆ တက်လာတယ်။ စစ်ကြည့်တော့ တခြား region တစ်ခုမှာ စမ်းသပ်ဖို့ ဆောက်ထားတဲ့ instance ကြီးတစ်လုံး run နေတုန်း ဖြစ်ပြီး budget alert လည်း မထားထားဘူး။ ဖြေရှင်းနည်းက — Billing/Cost Explorer မှာ service/region ခွဲစစ်၊ resource ကို ရှာပြီး ရပ်/ဖျက်၊ budget alert ထား၊ tagging အလေ့အကျင့် လုပ်။ Cloud မှာ resource ဆောက်တာ လွယ်သလောက် ဖျက်ဖို့ မေ့တာလည်း လွယ်တယ် — cleanup က lab ရဲ့ အစိတ်အပိုင်းပဲ။

### Commands and Tasks
```bash
aws ec2 describe-instances --region ap-southeast-1 --query "Reservations[].Instances[].[InstanceId,State.Name]" --output table
aws s3 ls
aws ce get-cost-and-usage --time-period Start=2027-05-01,End=2027-05-31 --granularity MONTHLY --metrics BlendedCost --output table
aws ec2 describe-volumes --region ap-southeast-1 --query "Volumes[].[VolumeId,State,Size]" --output table
```
- `aws ec2 describe-instances --region ap-southeast-1 --query "Reservations[].Instances[].[InstanceId,State.Name]" --output table` — Lab အစမှာ instance အကြွင်း ရှိလား စစ်တယ်။ Expected output: အလွတ် ဒါမှမဟုတ် instance စာရင်း။ Common failure: တခြား region မှာ ကျန်နေနိုင်လို့ region အမျိုးမျိုး စစ်ပါ။ Lab မစခင် baseline သိထားရင် ပြီးရင် cleanup စစ်ရလွယ်တယ်။
- `aws s3 ls` — Bucket အားလုံး စာရင်း ကြည့်တယ် — lab အစမှာ baseline မှတ်ထားပါ။ Expected output: bucket နာမည်တွေ ရက်စွဲနဲ့။ Common failure: credentials မရှိရင် error — Module 2 အရင် လုပ်ပါ။
- `aws ce get-cost-and-usage --time-period Start=2027-05-01,End=2027-05-31 --granularity MONTHLY --metrics BlendedCost --output table` — လအလိုက် cost ကို CLI ကနေ ကြည့်တဲ့ ဥပမာ (ရက်စွဲက ဥပမာ — လက်ရှိ လနဲ့ အစားထိုးပါ)။ Expected output: ပမာဏ ဇယား။ Common failure: Cost Explorer ကို console မှာ အရင် ဖွင့်ထားရတတ်ပြီး data က နာရီပိုင်း နောက်ကျတယ်။ မရရင် Billing console ကို browser မှာ ကြည့်ပါ။
- `aws ec2 describe-volumes --region ap-southeast-1 --query "Volumes[].[VolumeId,State,Size]" --output table` — EBS volume အကြွင်း ရှိလား စစ်တယ် — instance ဖျက်ပြီးလည်း volume ကျန်နေရင် bill တက်တယ်။ Expected output: volume စာရင်း ဒါမှမဟုတ် အလွတ်။ Common failure: state က available ဖြစ်ပြီး instance နဲ့ မတွဲထားရင် မေ့ထားတဲ့ volume ဖြစ်နိုင်တယ် — lab ဟုတ်/မဟုတ် စစ်ပြီးမှ ဖျက်ပါ။

---

## Extra Notes and Lab Details
### Account Setup Checklist (Prerequisite)
1. ကိုယ့် computer browser ကနေ aws.amazon.com → "Create an AWS Account"
2. Email + account နာမည် + password ထည့်
3. ဆက်သွယ်ရန် အချက်အလက် + payment card ထည့် (အတည်ပြုဖို့ လိုတယ်)
4. Phone verification (SMS/voice code) လုပ်
5. Support plan = Basic (free) ရွေး
6. Console ထဲက Free Tier page မှာ ကိုယ့် account ရဲ့ အခမဲ့ ပမာဏ စစ်
7. Root user အတွက် MFA ဖွင့် (authenticator app လိုတယ်)
8. Billing → Budgets မှာ $5 monthly budget + email alert ထား — **lab မစခင်**
9. IAM user ဆောက် (lab-admin) + access key ထုတ်၊ secret ကို password manager ထဲ သိမ်း
10. ကိုယ့် computer မှာ AWS CLI တင် (Windows: MSI installer / Ubuntu: notes အောက်မှာ)
11. `aws configure` — key/secret/region ap-southeast-1/output json ထည့်
12. `aws sts get-caller-identity` — IAM user ဖြစ်တာ အတည်ပြု (root မဟုတ်ရ)

### AWS CLI Install on Ubuntu Lab Server
```bash
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
sudo apt update && sudo apt install -y unzip
unzip awscliv2.zip
sudo ./aws/install
aws --version
```
Windows ဆိုရင် AWS website က AWS CLI MSI installer ကို download လုပ်ပြီး install လုပ်ပါ၊ ပြီးရင် PowerShell အသစ် ဖွင့်ပြီး `aws --version` စစ်ပါ။

### EC2 Lab Steps (Console)
1. Console region ကို ap-southeast-1 (Singapore) ထားတာ စစ်
2. EC2 → Launch instance → နာမည် lab-ec2 ပေး
3. AMI = Ubuntu 24.04, instance type = t3.micro/t2.micro ("Free tier eligible" label စစ်)
4. Key pair အသစ် ဆောက်၊ .pem file download လုပ်ပြီး လုံခြုံအောင် သိမ်း
5. Security group အသစ် — SSH (22) ကို "My IP" ပဲ ဖွင့်၊ HTTP (80) စမ်းချင်ရင် ဖွင့်
6. Launch လုပ်ပြီး instance running ဖြစ်တာ စောင့်၊ public IP မှတ်
7. `chmod 400 lab-key.pem` ပြီးရင် `ssh -i lab-key.pem ubuntu@<public-IP>`
8. `hostname` စစ်၊ လိုရင် nginx တင်ပြီး browser မှာ public IP ဖွင့်ကြည့်
9. **Cleanup**: instance ကို terminate လုပ်၊ volume ကျန်လား စစ်

### Cost Safety Rules
| စည်းကမ်း | အကြောင်းရင်း |
|---|---|
| Budget alert အရင် ထား | မေ့ထားတဲ့ resource ကို သတိပေးဖို့ |
| Free tier label အတည်ပြု | Account/region အလိုက် ကွဲနိုင်တယ် |
| Lab ပြီးတာနဲ့ terminate/ဖျက် | Run နေသလောက်/သိမ်းထားသလောက် ဖြတ်တယ် |
| Region တိုင်း အကြွင်း စစ် | တခြား region မှာ မေ့ထားတတ်တယ် |
| နောက်နေ့ Billing စစ် | Bill data က နာရီပိုင်း နောက်ကျတယ် |
| Key ကို repo/chat ထဲ မထည့်ရ | ပေါက်ရင် mining bill ထောင်ချီ တက်နိုင်တယ် |

---

## Exam Cases
> Case: AWS bill က ပုံမှန်ထက် ၅ ဆ တက်လာတယ်။ ဘာတွေ စစ်မလဲ။

Billing/Cost Explorer မှာ service နဲ့ region အလိုက် ခွဲစစ်ပုံ စဉ်းစားပါ။ မေ့ထားတဲ့ instance/volume/IP/snapshot ရှာပုံ၊ တခြား region တွေ စစ်ပုံ၊ key ပေါက်ပြီး mining server ဆောက်ထားတာ ဖြစ်နိုင်လား စဉ်းစားပါ။ ရပ်/ဖျက်ပြီး budget alert ထားပုံ၊ tagging နဲ့ cleanup အလေ့အကျင့် စဉ်းစားပါ။

> Case: Developer က AWS access key ကို GitHub public repo ထဲ push မိသွားတယ်။ ဘာတွေ ချက်ချင်း လုပ်မလဲ?

Key ကို ချက်ချင်း deactivate/delete လုပ်ပုံ၊ အသစ် ထုတ်ပုံ စဉ်းစားပါ။ အဲဒီ key နဲ့ ဘာ resource တွေ ဆောက်ထားလဲ စစ်ပုံ (region တိုင်း)၊ bill စစ်ပုံ စဉ်းစားပါ။ နောင်မှာ key ကို code ထဲ မထည့်ဘဲ role/environment သုံးပုံ၊ git history ကနေ ဖယ်ရုံနဲ့ မလုံလောက်တဲ့ အကြောင်း စဉ်းစားပါ။

> Case: EC2 instance ကို stop လုပ်ထားပေမယ့် bill က ဆက်တက်နေတယ်။ ဘာကြောင့်လဲ?

Stop လုပ်ရင် compute bill ရပ်ပေမယ့် EBS volume/public IP/snapshot တွေက ဆက်ဖြတ်တာ စဉ်းစားပါ။ တခြား region/service က resource ဖြစ်နိုင်လား စဉ်းစားပါ။ မလိုတော့ရင် terminate + volume ဖျက်ပုံ၊ Billing မှာ service ခွဲစစ်ပုံ စဉ်းစားပါ။

---

## Cheat Sheet
```bash
aws --version   # AWS CLI version စစ်
aws configure   # CLI credential သတ်မှတ် (key/secret/region)
aws sts get-caller-identity   # ငါ ဘယ် account/user လဲ စစ်
aws ec2 describe-regions --output table   # Region စာရင်း ကြည့်
aws ec2 describe-instances --region ap-southeast-1 --output table   # EC2 instance စာရင်း (Singapore)
chmod 400 ~/Downloads/lab-key.pem   # Private key permission ပိတ်
ssh -i ~/Downloads/lab-key.pem ubuntu@203.0.113.10   # EC2 ထဲ SSH ဝင် (IP က ဥပမာ)
aws ec2 terminate-instances --instance-ids i-0123456789abcdef0   # Lab instance ဖျက် (ID က ဥပမာ)
aws s3 mb s3://lab-files-example-2027 --region ap-southeast-1   # Bucket ဆောက် (နာမည် unique ဖြစ်ရမယ်)
aws s3 cp /tmp/hello.txt s3://lab-files-example-2027/hello.txt   # File ကို S3 တင်
aws s3 ls   # Bucket စာရင်း ကြည့်
aws s3 rb s3://lab-files-example-2027 --force   # Lab bucket ဖျက်
aws ec2 describe-volumes --region ap-southeast-1 --output table   # EBS volume အကြွင်း စစ်
```
