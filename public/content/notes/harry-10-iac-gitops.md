# Module 10 — Infrastructure as Code and GitOps

> Harry Yan Track · Module 10 of 18 · Sources: Harry Yan blog articles [19](https://harryyan.uk/article19.html), [12](https://harryyan.uk/article12.html), [27](https://harryyan.uk/article27.html) + book chapter on Terraform (HCL, providers, resources, state, locks, variables, locals, outputs, ECS hands-on) from *The Journey to DevOps* · Extension material marked where the blog doesn't cover.

## Why This Module Exists
Harry Yan က Terraform အကြောင်း မပြောခင် cloud platform တွေရဲ့ သမိုင်းကနေ စပြောတယ်။ အကြောင်းက ရှင်းတယ် — သမိုင်းကို မသိရင် "IaC = Infrastructure as Code" ဆိုတဲ့ စာလုံးအရှည်လောက်ပဲ သိပြီး ပြီးသွားမယ်၊ tool က ဘာပြဿနာကို ဖြေရှင်းဖို့ ပေါ်လာတာလဲ မသိတော့ ဘယ်အချိန်မှာ မသုံးသင့်ဘူးလဲ ဆိုတာပါ မသိတော့ဘူး။

မင်းရဲ့ Safe Route VPN ကို ပြန်ကြည့်ပါ။ Singapore Vultr VPS တစ်လုံး၊ Cloudflare DNS record တွေ၊ Workers၊ 3x-ui panel ထဲက inbound တွေ — ဒါတွေအားလုံး dashboard မှာ click နှိပ်ပြီး ဆောက်ထားတာတွေ ဖြစ်နိုင်တယ်။ မင်းတစ်ယောက်တည်း၊ server တစ်လုံးတည်းဆိုရင် အဲဒါ အဆင်ပြေတယ်။ ဒါပေမယ့် မေးခွန်းသုံးခု မေးကြည့်ပါ —

1. Server ပျက်သွားရင် အတိအကျ အဲဒီအတိုင်း ပြန်ဆောက်ဖို့ ဘယ်လောက်ကြာမလဲ။ မှတ်ထားတဲ့ note ရှိလား။
2. "ဒီ firewall rule ကို ဘယ်တုန်းက ဘယ်သူ ဘာကြောင့် ထည့်ခဲ့တာလဲ" ဆိုတာ ပြန်ရှာလို့ရလား။
3. ဒုတိယ server တစ်လုံး (ဥပမာ Japan region) ထပ်ဆောက်ရင် ပထမလုံးနဲ့ တူအောင် လုပ်နိုင်မယ်လို့ အာမခံနိုင်လား။

သုံးခုလုံး "မသေချာဘူး" ဆိုရင် ဒီ module က မင်းအတွက်ပဲ။ IaC ဆိုတာ infrastructure ကို code အဖြစ် ရေးထားပြီး၊ အဲဒီ code ကနေ machine က ဆောက်ပေးတဲ့ စနစ်ပါ။ GitOps ဆိုတာ အဲဒီ code ကို Git ထဲမှာ source of truth အဖြစ် ထားပြီး၊ system ကိုယ်တိုင်က Git ထဲက အခြေအနေနဲ့ လက်ရှိအခြေအနေကို အမြဲ ညှိပေးနေတဲ့ စနစ်ပါ။

## How Harry Sees It
Harry ရဲ့ framework ကို သုံးချက်နဲ့ မှတ်ထားပါ။

**ပထမ — cloud ဆိုတာ နောက်ကွယ်မှာ API server တွေပဲ။** AWS, GCP, Azure ဆိုတာ မှော်မဟုတ်ဘူး။ VM ဆောက်ချင်ရင် `/instances` လို endpoint ကို API request ပို့ရတယ်။ Console UI ဆိုတာ အဲဒီ API တွေကို click နှိပ်လို့ရအောင် အုပ်ထားတဲ့ မျက်နှာပြင်သက်သက်ပဲ။ ဒါကို နားလည်ရင် "dashboard မှာ နှိပ်တာ" နဲ့ "code ကနေ ဆောက်တာ" က အတူတူ API ကိုပဲ ခေါ်နေတာမှန်း မြင်လာမယ်။ ကွာခြားချက်က ဘယ်သူက ခေါ်တာလဲ — လူက လက်နဲ့လား၊ program က စနစ်တကျလား ဆိုတာပဲ။

**ဒုတိယ — codability။** Infrastructure ကို code အဖြစ် ဖော်ပြနိုင်လိုက်တာနဲ့ code ရဲ့ အကျိုးကျေးဇူးတွေ အကုန်ရလာတယ်။ Version control လုပ်လို့ရတယ် (Git history မှာ ဘယ်သူ ဘာပြောင်းခဲ့လဲ မြင်ရတယ်)။ Review လုပ်လို့ရတယ် (pull request မှာ firewall rule အသစ်ကို မတင်ခင် စစ်လို့ရတယ်)။ Test လုပ်လို့ရတယ်။ အရေးအကြီးဆုံးက automation လုပ်လို့ရသွားတယ် — စာသားနဲ့ ရေးထားတဲ့ "Team=Backend tag နဲ့ VM ဆောက်ခဲ့တယ်" ဆိုတဲ့ မှတ်တမ်းကို computer က ဘာမှ လုပ်ပေးလို့မရဘူး၊ ဒါပေမယ့် `tags = { Team = "Backend" }` လို့ code နဲ့ ရေးထားရင် program က အဲဒါကို ဖတ်ပြီး VM တကယ် ဆောက်ပေးနိုင်တယ်။ Code မှာ မှော်မရှိဘူး၊ token တစ်ခုချင်းစီမှာ အဓိပ္ပါယ် အတိအကျ သတ်မှတ်ထားလို့ပဲ။

**တတိယ — declarative interface။** ဒါက Terraform ကို တခြား tool တွေနဲ့ ကွဲထွက်စေတဲ့ အချက်လို့ Harry က ပြောတယ်။ Imperative ဆိုတာ "ဒီအဆင့်တွေ လုပ်ပါ" လို့ ညွှန်ကြားတာ (bash script လိုမျိုး)။ Declarative ဆိုတာ "နောက်ဆုံးမှာ ဒီအခြေအနေ ဖြစ်နေရမယ်" လို့ ကြေညာတာ။ ကြားက အဆင့်တွေကို tool ကိုယ်တိုင် တွက်ချက်ပြီး လုပ်ပေးတယ်။ ဒီ အတွေးအခေါ်ဟာ Kubernetes မှာရော GitOps မှာပါ ပြန်ပြန်ပေါ်လာတဲ့ Harry ရဲ့ အဓိက theme တစ်ခုပဲ — desired state ကို ကြေညာ၊ system က reconcile လုပ်စေ။

နောက်ပြီး Harry ရဲ့ toil အမြင် — secret rotation လို နေ့စဉ် လက်နဲ့ လုပ်နေရတဲ့ အလုပ်တွေနဲ့ အချိန်ကုန်နေတာဟာ platform engineer ရဲ့ အလုပ်မဟုတ်ဘူး။ အဲဒီ toil ကို ဖယ်ရှားဖို့ သူကိုယ်တိုင် MCSO ဆိုတဲ့ tool ရေးခဲ့တယ် (article 27)။ IaC နဲ့ GitOps ကိုလည်း အဲဒီ မျက်စိနဲ့ ကြည့်ပါ — click နှိပ်ရတဲ့ toil ကို code နဲ့ အစားထိုးတာ။

## Theory in Depth
### Cloud APIs, SDKs, and Why Terraform Exists
အစောပိုင်း cloud မှာ ပြဿနာက ဒီလိုပါ။ AWS ရဲ့ team တစ်ခုချင်းစီ (EC2 team, S3 team စသဖြင့်) က ကိုယ့် API ကို ကိုယ်ရေးတယ်။ Standard မရှိဘူး၊ architecture မျိုးစုံ ရောနေတယ်။ သုံးရတဲ့ သူအတွက် ခက်တယ်။ AWS က ဒါကို SDK (Software Development Kit) တွေနဲ့ ဖြေရှင်းတယ် — နောက်ကွယ် API တွေကို language အမျိုးမျိုးကနေ တိုတိုရှင်းရှင်း ခေါ်လို့ရအောင် အုပ်ပေးထားတဲ့ library တွေ။ AWS CLI ကိုယ်တိုင်ကတောင် အရင်က Python SDK ကို အုပ်ထားတာပဲ။

ဒါပေမယ့် SDK က သုံးတတ်ဖို့ programming သိရမယ်၊ cloud တစ်ခုချင်းစီရဲ့ SDK က မတူဘူး။ Terraform ရဲ့ အဖြေက Harry ပြောတဲ့ ပထမ ထောက်တိုင်ပဲ — **ဘယ် cloud ပဲလာလာ၊ ဘယ် resource ပဲလာလာ၊ create/read/update/delete (CRUD) လုပ်တဲ့ နည်းက တစ်နည်းတည်း ရှိရမယ်။** VM ပဲဖြစ်ဖြစ် bucket ပဲဖြစ်ဖြစ်၊ Vultr ပဲဖြစ်ဖြစ် Cloudflare ပဲဖြစ်ဖြစ်၊ မင်းရေးရတဲ့ ပုံစံက အတူတူပဲ။ နောက်ကွယ်မှာ ဘယ် SDK ကို သုံးထားလဲ မင်းသိဖို့ မလိုဘူး။

Mechanism က ဒီလိုအလုပ်လုပ်တယ်။ Terraform က HCL (HashiCorp Configuration Language) ဆိုတဲ့ DSL (Domain-Specific Language) ကို parse လုပ်တယ်။ ဘယ် resource တွေ ရှိရမလဲ ဆိုတာ map လုပ်တယ်။ ပြီးရင် သက်ဆိုင်ရာ provider plugin ကနေတဆင့် cloud API ကို ခေါ်တယ်။ Provider ဆိုတာ Terraform core နဲ့ cloud API ကြားက ဘာသာပြန် plugin ပါ — AWS provider, Cloudflare provider, Vultr provider စသဖြင့် တစ်ခုချင်းစီ သီးသန့်ရှိတယ်။

### Declarative CRUD and the Plan-Apply Loop
Declarative ရဲ့ အလုပ်လုပ်ပုံကို အဆင့်လိုက် ကြည့်ပါ။

1. မင်းက desired state ကို HCL နဲ့ ရေးတယ် — "ဒီ VM တစ်လုံး၊ ဒီ size၊ ဒီ region မှာ ရှိရမယ်"။
2. `terraform plan` က လက်ရှိ state (state file ထဲက မှတ်တမ်း) နဲ့ desired state ကို နှိုင်းယှဉ်ပြီး diff ထုတ်တယ် — ဘာတွေ create မယ်၊ ဘာတွေ update မယ်၊ ဘာတွေ destroy မယ်။
3. မင်းက plan ကို ဖတ်ပြီး သဘောတူမှ `terraform apply` က API တွေ တကယ် ခေါ်တယ်။
4. Apply ပြီးရင် state file ကို update လုပ်တယ်။

ဒီ plan-apply loop က အဓိက safety mechanism ပဲ။ Dashboard မှာ click နှိပ်တာက ချက်ချင်း ဖြစ်သွားတယ်၊ ပြန်ကြည့်စရာ မရှိဘူး။ Plan က "ဘာဖြစ်သွားမလဲ" ကို မဖြစ်ခင် ပြတယ်။ ဥပမာ VM size ပြောင်းလိုက်တာ plan မှာ "destroy and recreate" လို့ ပြရင် — production VM ဆိုရင် အဲဒါ downtime ဆိုတာ မင်း ကြိုသိပြီး ရပ်လို့ရတယ်။

Idempotency ဆိုတာလည်း ဒီနေရာမှာ အရေးကြီးတယ်။ တူညီတဲ့ config ကို apply နှစ်ခါ လုပ်ရင် ဒုတိယအကြိမ်မှာ "No changes" လို့ ပြရမယ်။ ဘာလို့လဲဆိုတော့ desired state နဲ့ လက်ရှိ state တူနေပြီမို့လို့။ Bash script တွေမှာ ဒီ property မရှိတတ်ဘူး — script ကို နှစ်ခါ run ရင် resource နှစ်ခု ဖြစ်သွားတာမျိုး ဖြစ်တတ်တယ်။

### State: The Source of Truth and Its Dangers
State file (`terraform.tfstate`) က Terraform ရဲ့ မှတ်ဉာဏ်ပါ။ "ငါဆောက်ထားတဲ့ VM ရဲ့ ID က ဘယ်လောက်လဲ၊ IP က ဘာလဲ" ဆိုတာတွေ မှတ်ထားတယ်။ Plan တွက်တဲ့အခါ Terraform က state ထဲက မှတ်တမ်းကို အရင် ဖတ်ပြီး၊ cloud API ကို refresh လုပ်ပြီး လက်ရှိအခြေအနေအမှန်ကို စစ်တယ်၊ ပြီးမှ desired state နဲ့ နှိုင်းယှဉ်တယ်။

State ကို ပျောက်ရင် ဘာဖြစ်မလဲ။ Cloud ပေါ်မှာ VM က တကယ် ရှိနေသေးတယ်၊ ဒါပေမယ့် Terraform က သူ ဆောက်ထားမှန်း မသိတော့ဘူး။ Plan လုပ်ရင် VM အသစ် ထပ်ဆောက်မယ်လို့ ပြမယ်။ ဒါကြောင့် state ကို —

- **Git ထဲ မထည့်ရ** (secret တွေ ပါနိုင်တယ်၊ conflict ဖြစ်နိုင်တယ်)။
- **Remote backend မှာ သိမ်းပါ** — S3 + DynamoDB lock, Terraform Cloud, ဒါမှမဟုတ် Cloudflare R2 လိုမျိုး။ Team နဲ့ အလုပ်လုပ်ရင် မဖြစ်မနေ။
- **Locking ရှိရမယ်** — လူနှစ်ယောက် တစ်ပြိုင်နက် apply လုပ်ရင် state ပျက်နိုင်တယ်။ Backend lock က တစ်ယောက် apply လုပ်နေတုန်း နောက်တစ်ယောက်ကို စောင့်ခိုင်းတယ်။

နောက်ထပ် အရေးကြီးတဲ့ concept က **drift** ပါ။ တစ်ယောက်ယောက်က dashboard မှာ လက်နဲ့ firewall rule တစ်ခု ထည့်လိုက်ရင် လက်ရှိအခြေအနေက code ထဲက desired state နဲ့ ကွဲသွားတယ် — အဲဒါ drift ပဲ။ နောက် plan မှာ Terraform က အဲဒီ ကွဲလွဲမှုကို ပြပြီး apply လုပ်ရင် code အတိုင်း ပြန်ပြင်ပစ်မယ်။ Drift ကို ပုံမှန် စစ်ဖို့ `terraform plan` ကို schedule နဲ့ run ပြီး diff ရှိရင် alert ပေးတဲ့ practice ရှိတယ်။ စည်းကမ်းကတော့ ရှင်းတယ် — **IaC သုံးပြီဆိုရင် dashboard မှာ လက်နဲ့ မပြင်ရ၊ code ကနေပဲ ပြင်ရမယ်။** မဟုတ်ရင် code က လိမ်နေတဲ့ မှတ်တမ်း ဖြစ်သွားမယ်။

### HCL Building Blocks from the Book Chapter
Harry ရဲ့ စာအုပ် Terraform chapter မှာ ဒီ အခြေခံ အစိတ်အပိုင်းတွေကို ECS (AWS container service) ပေါ်မှာ လက်တွေ့ ဆောက်ပြရင်း သင်တယ်။ တစ်ခုချင်းစီကို မှတ်ထားပါ။

| Block | အဓိပ္ပါယ် | ဥပမာ |
|---|---|---|
| `terraform` | version နဲ့ backend သတ်မှတ်ချက် | `required_version = ">= 1.5"` |
| `provider` | ဘယ် cloud ကို ဘယ် region/credential နဲ့ ချိတ်မလဲ | `provider "aws" { region = "ap-southeast-1" }` |
| `resource` | ဆောက်မယ့် အရာ | `resource "aws_instance" "web" { ... }` |
| `data` | ရှိပြီးသား အရာကို ဖတ်ရုံဖတ်တာ | `data "aws_ami" "ubuntu" { ... }` |
| `variable` | အပြင်က ထည့်ပေးရတဲ့ input | `variable "instance_type" { default = "t3.micro" }` |
| `locals` | config ထဲမှာ တွက်ချက်ထားတဲ့ တန်ဖိုး | `locals { name = "vpn-${var.env}" }` |
| `output` | apply ပြီးရင် ပြန်ပြမယ့် တန်ဖိုး | `output "ip" { value = aws_instance.web.public_ip }` |
| `module` | ပြန်သုံးလို့ရအောင် ထုပ်ထားတဲ့ config အစု | `module "vpc" { source = "./modules/vpc" }` |

Variable နဲ့ locals ကွာခြားချက် — variable က အပြင်က ပြောင်းလို့ရတဲ့ knob၊ locals က အထဲမှာ တွက်ထုတ်တဲ့ ကြားခံတန်ဖိုး။ Output က နောက် system တွေ (ဥပမာ Ansible inventory, DNS record) ကို တန်ဖိုး လက်ဆင့်ကမ်းဖို့။ ECS hands-on မှာဆိုရင် cluster, task definition, service, load balancer စတဲ့ resource တွေ အချင်းချင်း reference လုပ်ပုံကို မြင်ရမယ် — `aws_ecs_service` က `aws_ecs_cluster.main.id` ကို ညွှန်းတာမျိုး။ ဒီ reference တွေကနေ Terraform က dependency graph ဆောက်ပြီး ဘယ်ဟာကို အရင် ဆောက်ရမလဲ သူ့ဘာသာ စီစဉ်တယ်။ မင်းက အစီအစဉ် ရေးပေးစရာ မလိုဘူး — declarative ရဲ့ အကျိုးပဲ။

### Push vs Pull: The GitOps Divide
Article 12 မှာ Harry က CD pipeline နှစ်မျိုးကို ခွဲပြတယ်။

**Push model** — CI pipeline က deploy လုပ်ချင်တဲ့ server ကို SSH ဝင်ပြီး ဒါမှမဟုတ် cloud API ခေါ်ပြီး deploy လုပ်တယ်။ Deployment logic ကို bash script တွေနဲ့ ကိုယ့်ဘာသာ ရေးရတယ်။ အားသာချက်က flexible ဖြစ်တယ်၊ 100% control ရှိတယ်။ အားနည်းချက်က **state မရှိဘူး** — fire and forget ပဲ။ API ခေါ်လိုက်တယ်၊ script run လိုက်တယ်၊ ပြီးပြီ။ Server ရောက်မှ crash သွားလား၊ service down သွားလား pipeline က မသိဘူး။

**Pull model (GitOps)** — cluster ထဲမှာ agent တစ်ခု (ArgoCD, Flux) က အမြဲ run နေပြီး Git repo ကို စောင့်ကြည့်နေတယ်။ Git ထဲက desired state နဲ့ cluster ထဲက လက်ရှိအခြေအနေ ကွဲရင် agent ကိုယ်တိုင် ပြန်ညှိတယ် (reconcile)။ မှားသွားရင် retry လုပ်တယ်။ Manifest အသစ် ရောက်လာရင် အလိုအလျောက် deploy လုပ်တယ်။ Deployment logic ကို bash နဲ့ ရေးစရာ မလိုဘူး။

| အချက် | Push | Pull (GitOps) |
|---|---|---|
| ဘယ်သူက စလုပ်တာလဲ | CI pipeline က အပြင်ကနေ | Cluster ထဲက agent က အတွင်းကနေ |
| Credential ဘယ်မှာရှိလဲ | CI ထဲမှာ cluster admin key ထားရတယ် | Agent က Git ကို read-only ဖတ်ရုံပဲ |
| Drift ပြင်ပေးလား | မပြင်ဘူး၊ နောက် deploy အထိ စောင့်ရတယ် | အမြဲ စောင့်ကြည့်ပြီး ပြန်ပြင်တယ် |
| Rollback | Pipeline ပြန် run ရတယ် | Git revert တစ်ခု လုပ်ရုံပဲ |
| Audit | Pipeline log တွေ လိုက်ရှာရတယ် | Git history ကိုယ်တိုင်က audit log |

Credential အချက်ကို သတိထားပါ။ Push model မှာ CI system ထဲမှာ production ကို ဖျက်နိုင်တဲ့ key ထားရတယ် — CI ကို hack ခံရရင် production ပါ ပါသွားတယ်။ Pull model မှာ agent က Git ကို ဖတ်ရုံပဲ၊ အပြင်က ဘယ်သူကမှ cluster ထဲ ဝင်လာလို့ မရဘူး။ ဒါက security အရ ကြီးမားတဲ့ ကွာခြားချက်ပါ။

### The MCSO Story: Secret Rotation as Toil
Article 27 မှာ Harry က သူ ဘာလို့ MCSO ဆိုတဲ့ Kubernetes secrets operator ကို ရေးခဲ့လဲ ရှင်းပြတယ်။ ဒါက IaC/GitOps အတွေးအခေါ်ကို secret တွေဆီ ဆက်ချဲ့တဲ့ ဥပမာကောင်းပါ။

ပြဿနာက ဒီလိုပါ။ Secret (password, token, API key) တွေကို central store (AWS Secrets Manager လိုမျိုး) မှာ လုံခြုံအောင် သိမ်းလို့ရတယ်၊ rotate (အသစ်လဲတာ) လည်း လုပ်လို့ရတယ်။ ဒါပေမယ့် အဲဒါက ပြဿနာရဲ့ တစ်ဝက်ပဲ။ Rotate လုပ်ပြီးတိုင်း secret အသစ်ကို runtime environment ထဲ update လုပ်ရမယ်၊ application တွေက အသစ်ကို refresh ဖြစ်အောင် restart/rollout လုပ်ရမယ်။ ဒီ အလုပ်ရှုပ်တဲ့ အပိုင်းကို Ops ကပဲ အမြဲ ခံရတယ်။

ရှိပြီးသား tool တွေ (External Secrets Operator လိုမျိုး) က polling သုံးတယ် — ဥပမာ ၅ စက္ကန့်တစ်ခါ secret store ကို သွားမေးနေတာ။ Secret နည်းရင် ကိစ္စမရှိဘူး။ ဒါဇင်နဲ့ချီလာရင် resource ဖြုန်းတယ်၊ traffic noise ဖြစ်တယ်၊ rate limit ထိနိုင်တယ်။ Healthcare/finance လို ၁၀ စက္ကန့်အတွင်း refresh ဖြစ်ရမယ့် စနစ်တွေမှာ aggressive polling ကလွဲလို့ အဖြေမရှိသလို ဖြစ်နေတယ်။

Harry ရဲ့ အဖြေက **event-driven** ပါ။ MCSO က rotation ဖြစ်မှသာ secret store ကို query လုပ်တယ်။ Kubernetes native ဖြစ်လို့ တစ်ယောက်ယောက် Secret ကို လက်နဲ့ ပြင်သွားရင် store ထဲက တန်ဖိုးအတိုင်း ပြန် reconcile လုပ်ပေးတယ်။ Secret ပြောင်းသွားရင် Deployment တွေကိုပါ rollout လုပ်ပေးတယ်။ Multi-cluster ကိုလည်း Kubernetes ရဲ့ native watch (long polling HTTP) နဲ့ lightweight ဖြစ်အောင် လုပ်ထားတယ် — ArgoCD လို အပြင်ကနေ push နေတာ မဟုတ်ဘူး။

ဒီနေရာက သင်ခန်းစာက tool နာမည်မဟုတ်ဘူး။ **Polling vs event-driven, push vs pull, imperative vs declarative** — ဒီ ဒွိဟတွေက DevOps တစ်ခုလုံးမှာ ထပ်ခါထပ်ခါ ပေါ်လာတယ်။ ဘယ် model က ဘယ်အခြေအနေမှာ မှန်လဲ ဆုံးဖြတ်နိုင်တာက senior ဖြစ်လာတာပဲ။

### Ansible vs Terraform, Modules, and Policy (Extension — beyond Harry's blog)
Blog မှာ မပါတဲ့ ဖြည့်စွက်ချက်တွေပါ။

**Ansible vs Terraform** — နှစ်ခုလုံး IaC လို့ ခေါ်ပေမယ့် အလုပ်မတူဘူး။ Terraform က infrastructure ကို **ဆောက်**တယ် (VM, network, DNS record — cloud API တွေကနေတဆင့်)။ Ansible က ဆောက်ပြီးသား machine ထဲ **ဝင် configure** လုပ်တယ် (package install, config file ရေး, service restart — SSH ကနေတဆင့်)။ Terraform က declarative + state ရှိတယ်။ Ansible က procedural အဆင့်တွေ ရေးရပေမယ့် task တစ်ခုချင်းစီက idempotent ဖြစ်အောင် ဒီဇိုင်းလုပ်ထားတယ်။ လက်တွေ့မှာ နှစ်ခုတွဲသုံးတာ များတယ် — Terraform က VM ဆောက်၊ output က IP ကို Ansible inventory ထဲ ထည့်၊ Ansible က xray + nginx configure လုပ်။ မင်းရဲ့ VPN အတွက်ဆို ဒီ တွဲလုံးက အတိအကျပဲ။

**Modules** — config တွေ များလာရင် module အဖြစ် ထုပ်ပါ။ "VPN node တစ်လုံး" ဆိုတဲ့ module တစ်ခုရေးထားရင် Singapore, Japan, Germany node တွေကို variable သုံးလေးခု ပြောင်းရုံနဲ့ ဆောက်လို့ရတယ်။ Module က function နဲ့ တူတယ် — input (variable), အထဲက logic (resource တွေ), output။ စည်းကမ်း — နှစ်ခါ copy-paste လုပ်မိပြီဆိုရင် module ထုတ်ဖို့ စဉ်းစားပါ။ သုံးခါဆိုရင် မဖြစ်မနေ ထုတ်ပါ။

**Policy as code** — "firewall မှာ 0.0.0.0/0 ကနေ SSH ဖွင့်ခွင့် မရှိ" "VM အားလုံး tag ပါရမယ်" ဆိုတဲ့ စည်းမျဉ်းတွေကို လူက review မှာ လိုက်စစ်မယ့်အစား code နဲ့ စစ်တာ။ OPA/Conftest, Checkov, tfsec လို tool တွေက plan ကို ဖတ်ပြီး စည်းမျဉ်း ချိုးဖောက်ရင် CI မှာ fail လုပ်ပေးတယ်။ Team ကြီးလာမှ လိုတာ၊ တစ်ယောက်တည်းဆိုရင် plan ကို သေချာဖတ်တဲ့ အကျင့်က အရင်လာတယ်။

**Secrets management** — secret ကို Git ထဲ plain text လုံးဝ မထည့်ရ။ ရွေးချယ်စရာတွေ —

- **SOPS** — file ကို encrypt လုပ်ပြီး Git ထဲ ထည့်ထားတာ။ Key ကို KMS/age နဲ့ စီမံတယ်။ GitOps နဲ့ တွဲသုံးတာ များတယ်။
- **HashiCorp Vault** — central secret store၊ dynamic secret (သုံးခါနီးမှ ထုတ်ပေးပြီး သက်တမ်းကုန်ရင် ပျက်သွားတဲ့ credential) ထုတ်ပေးနိုင်တယ်။ အားကောင်းပေမယ့် operate လုပ်ရတာ လေးတယ်။
- **External Secrets Operator / MCSO** — အပေါ်က MCSO story အတိုင်း၊ cloud secret store ကနေ Kubernetes Secret အဖြစ် sync လုပ်ပေးတာ။

မင်းအဆင့်အတွက် အစီအစဉ်က — အရင်ဆုံး `.gitignore` မှာ `*.tfvars` နဲ့ state file ထည့်၊ secret ကို environment variable ကနေ ပေး။ နောက်မှ SOPS။ Vault က နောက်ဆုံး။

## Real-Life Cases
**Harry ရဲ့ အမာရွတ်များ** — MCSO ကို ရေးဖြစ်တာကိုယ်က အမာရွတ်ပဲ။ Secret rotation toil ကို နေ့တိုင်း ခံရလွန်းလို့ tool ကိုယ်တိုင် ရေးရတဲ့အထိ ဖြစ်ခဲ့တယ်။ နောက်ပြီး သူ့ရဲ့ Argo Project နဲ့ ပတ်သက်တဲ့ အတွေ့အကြုံ — rollout controller တစ်ခု ရေးခဲ့ပေမယ့် maintainer တွေနဲ့ ညှိမရလို့ archive လုပ်လိုက်ရတယ် (article 42 မှာ ပြောထားတယ်)။ သင်ခန်းစာ — ကိုယ့်ဘာသာ tool ရေးတာက နောက်ဆုံးရွေးချယ်မှုဖြစ်သင့်တယ်၊ ရှိပြီးသား ecosystem နဲ့ ညှိရတဲ့ ကုန်ကျစရိတ်က ကြီးတယ်။

**William ရဲ့ VPN mapping** — မင်းရဲ့ Singapore node ကို IaC နဲ့ ပြန်ဆောက်ကြည့်ရင် ဒီလိုဖြစ်မယ်။ Vultr provider နဲ့ VM တစ်လုံး၊ Cloudflare provider နဲ့ DNS record တွေ၊ firewall rule တွေ။ နောက် node ထပ်လိုရင် variable ပြောင်းပြီး apply တစ်ချက်ပဲ။ Server ပျက်ရင် code ကနေ မိနစ်ပိုင်းအတွင်း ပြန်ဆောက်လို့ရတယ် — dashboard မှာ click နှိပ်ပြီး မှတ်မိသလောက် ပြန်လုပ်ရတာနဲ့ ယှဉ်ကြည့်ပါ။ ဒါပေမယ့် သတိထားရမှာက **production ကို IaC ထဲ ချက်ချင်း မသွင်းရ**။ အရင် lab မှာ လေ့ကျင့်၊ ပြီးမှ `terraform import` နဲ့ ရှိပြီးသား resource တွေကို state ထဲ ဆွဲသွင်းပြီး plan မှာ "No changes" ပြတဲ့အထိ ညှိပြီးမှ စသုံးပါ။ Import မလုပ်ဘဲ apply လုပ်ရင် duplicate resource တွေ ထပ်ဆောက်ပစ်နိုင်တယ်။

**School admin mapping** — ကျောင်းရဲ့ student records, timetable system တွေမှာလည်း ဒီအတွေး သုံးလို့ရတယ်။ Apps Script project တွေရဲ့ config, Sheet structure တွေကို code အဖြစ် မှတ်ထားရင် "ဒီ column ကို ဘယ်တုန်းက ဘာကြောင့် ထည့်ခဲ့တာလဲ" ဆိုတာ Git history မှာ ဖြေနိုင်မယ်။ IaC tool အပြည့်အဝ မလိုဘူး၊ အတွေးအခေါ်က အဓိကပဲ — **system ရဲ့ အခြေအနေကို လူ့မှတ်ဉာဏ်ထဲမှာ မထားဘဲ code ထဲမှာ ထား။**

## What Would Harry Ask Here?
1. ဒီ infrastructure ကို dashboard မှာ click နှိပ်ဆောက်တာနဲ့ code နဲ့ ဆောက်တာ — နောက်တစ်နှစ် ကြာတဲ့အခါ ဘယ်ဟာက ပြန်နားလည်ရ လွယ်မလဲ။
2. State file က ဘယ်မှာရှိလဲ၊ ဘယ်သူက access ရလဲ၊ ပျောက်သွားရင် ဘာဖြစ်မလဲ။ Locking ရှိလား။
3. Plan ကို apply မလုပ်ခင် တကယ် ဖတ်ဖြစ်လား။ "Destroy and recreate" ဆိုတဲ့ စာကြောင်းကို မြင်ရင် ရပ်တတ်လား။
4. Push လုပ်နေတာလား pull လုပ်နေတာလား။ CI ထဲမှာ production key ထားရတာ တန်ရဲ့လား။
5. Drift ဖြစ်နေတာ သိနိုင်လား။ Dashboard မှာ လက်နဲ့ ပြင်ထားတာတွေ code ထဲ ပြန်ထည့်ပြီးပြီလား။
6. Secret တွေ ဘယ်မှာရှိလဲ။ Rotate လုပ်ရင် application တွေက အလိုအလျောက် refresh ဖြစ်လား၊ လက်နဲ့ restart လုပ်ရသေးလား။
7. ဒီ tool ကို ကိုယ့်ဘာသာ ရေးဖို့ လိုရဲ့လား၊ ရှိပြီးသား tool ကို configure လုပ်ရုံနဲ့ ရလား။ Toil ကို ဖယ်တာလား၊ toil အသစ် ဖန်တီးတာလား။

## Lab — Do It on Your Lab VPS
ရည်ရွယ်ချက် — cloud credential မလိုဘဲ Terraform ရဲ့ plan-apply-state-drift loop ကို lab VPS ပေါ်မှာ လက်တွေ့ မြင်ရမယ်။ `local_file` resource ကို သုံးမယ် — file ဆောက်တာလည်း resource တစ်ခုပဲ၊ mechanism က VM ဆောက်တာနဲ့ အတူတူပဲ။ Production ပေါ်မှာ လုံးဝ မလုပ်ရ၊ lab VPS မှာပဲ လုပ်ပါ။

**Step 1 — Terraform install လုပ်ပါ။**

```bash
ssh lab
curl -fsSL https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list
sudo apt update && sudo apt install -y terraform
terraform version
```

Expected output — `Terraform v1.x.x` ဆိုပြီး version ပြမယ်။

**Step 2 — Project folder နဲ့ config ရေးပါ။**

```bash
mkdir -p ~/tf-lab && cd ~/tf-lab
cat > main.tf <<'EOF'
terraform {
  required_providers {
    local = { source = "hashicorp/local", version = "~> 2.5" }
  }
}

variable "node_name" { default = "lab-node-01" }
variable "region" { default = "singapore" }

locals { fqdn = "${var.node_name}.example.com" }

resource "local_file" "node_info" {
  filename = "${path.module}/node-info.txt"
  content  = "node=${local.fqdn}\nregion=${var.region}\naddress=203.0.113.10\n"
}

output "node_fqdn" { value = local.fqdn }
EOF
```

**Step 3 — Init, plan, apply လုပ်ပါ။ တစ်ခုချင်း run ပြီး output ဖတ်ပါ။**

```bash
terraform init
```

Expected — provider download ဆွဲပြီး `Terraform has been successfully initialized!` ပြမယ်။

```bash
terraform plan
```

Expected — `Plan: 1 to add, 0 to change, 0 to destroy.` ဆိုပြီး `local_file.node_info` ဆောက်မယ်လို့ ပြမယ်။ ဒီ plan ကို ဖတ်တဲ့ အကျင့်က အဓိကပဲ။

```bash
terraform apply
```

`yes` ရိုက်ပါ။ Expected — `Apply complete!` နဲ့ output မှာ `node_fqdn = "lab-node-01.example.com"` ပြမယ်။

```bash
cat node-info.txt
terraform plan
```

Expected — file ထဲမှာ node info သုံးကြောင်း ရှိမယ်။ ဒုတိယ plan က `No changes.` ပြမယ် — ဒါ idempotency ပဲ။

**Step 4 — State ကို ကြည့်ပါ။**

```bash
terraform state list
terraform show
ls -la terraform.tfstate
```

Expected — `local_file.node_info` ဆိုတဲ့ resource တစ်ခု၊ state ထဲမှာ သူ့ရဲ့ attribute တွေ။ State file က Terraform ရဲ့ မှတ်ဉာဏ်ဆိုတာ ကိုယ်တိုင် မြင်ရမယ်။

**Step 5 — Drift ဖန်တီးပြီး ပြန်ပြင်ပါ။**

```bash
echo "hacked=true" >> node-info.txt
terraform plan
```

Expected — plan က file content ကွဲသွားတာ သိပြီး ပြန်ပြင်မယ်လို့ ပြမယ်။ Dashboard မှာ လက်နဲ့ ပြင်လိုက်တဲ့ drift ကို Terraform က ဒီလိုပဲ ဖမ်းတယ်။

```bash
terraform apply -auto-approve
cat node-info.txt
```

Expected — `hacked=true` ကြောင်း ပျောက်သွားမယ်။ Code က အနိုင်ရတယ် — desired state က source of truth မို့လို့။

**Step 6 — Variable ပြောင်းပြီး update ကို ကြည့်ပါ။**

```bash
terraform plan -var="region=tokyo"
terraform apply -var="region=tokyo" -auto-approve
cat node-info.txt
```

Expected — plan မှာ resource ကို update လုပ်မယ်လို့ ပြပြီး file ထဲ region ပြောင်းသွားမယ်။ Destroy မဟုတ်ဘူး၊ update ပဲ — plan ဖတ်ရင် ခွဲခြားသိတယ်။

**Step 7 — Git ထဲ ထည့်ပြီး GitOps အတွေး လေ့ကျင့်ပါ။**

```bash
cat > .gitignore <<'EOF'
terraform.tfstate
terraform.tfstate.backup
.terraform/
node-info.txt
*.tfvars
EOF
git init && git add . && git commit -m "lab node as code"
git log --oneline
```

State file နဲ့ ထုတ်ထားတဲ့ file က Git ထဲ မပါဘူး၊ code ပဲ ပါတယ်ဆိုတာ သတိထားပါ။ နောက်တစ်ဆင့်အနေနဲ့ — config ပြောင်းပြီး commit လုပ်တိုင်း `terraform plan` အလိုအလျောက် run ပေးတဲ့ CI job တစ်ခု ရေးကြည့်ပါ (Module 11 မှာ GitHub Actions သင်မယ်)။ အဲဒါက GitOps ရဲ့ အစပဲ။

**Step 8 — ရှင်းပါ။**

```bash
terraform destroy -auto-approve
ls
```

Expected — `node-info.txt` ပျောက်သွားမယ်။ Production read-only variant — production server မှာ ဒီ lab ကို မလုပ်ရ။ အဲဒီအစား `terraform plan` ကိုပဲ (apply မလုပ်ဘဲ) run ပြီး drift ရှိမရှိ စစ်တာက read-only လေ့ကျင့်ခန်း ဖြစ်တယ်။

## Exam — Think Like Harry
**Q1.** မင်းရဲ့ VPN node ကို dashboard ကနေ ဆောက်ထားတယ်။ ဒုတိယ node တစ်လုံး တူအောင် ဆောက်ဖို့ လိုလာတယ်။ IaC ထဲ သွင်းဖို့ အဆင့်တွေ ဘယ်လိုစီမလဲ၊ ဘာကို အရင် မလုပ်ရဘူးလဲ။

<details><summary>Answer guidance</summary>
အရင် lab မှာ config ရေးပြီး လေ့ကျင့်ပါ။ Production resource တွေကို `terraform import` နဲ့ state ထဲ ဆွဲသွင်းပြီး plan မှာ "No changes" ပြတဲ့အထိ config ကို ညှိပါ။ Import မလုပ်ဘဲ apply လုပ်ရင် duplicate ထပ်ဆောက်နိုင်တယ် — အဲဒါ အရင် မလုပ်ရတဲ့ အရာ။ ပြီးမှ နောက် node ကို variable ပြောင်းပြီး ဆောက်ပါ။
</details>

**Q2.** Team member တစ်ယောက်က ည ၂ နာရီမှာ incident ဖြစ်လို့ dashboard မှာ firewall rule တစ်ခု အရေးပေါ် ထည့်လိုက်တယ်။ မနက်ကျတော့ ဘာလုပ်ရမလဲ။

<details><summary>Answer guidance</summary>
Rule ကို code ထဲ ပြန်ထည့်ပြီး plan မှာ diff မရှိတော့အောင် လုပ်ရမယ်။ မဟုတ်ရင် နောက် apply မှာ Terraform က အဲဒီ rule ကို ဖျက်ပစ်ပြီး incident ပြန်ဖြစ်မယ်။ အရေးပေါ်မှာ လက်နဲ့ ပြင်တာက မှားတာမဟုတ်ဘူး၊ ပြန်မညှိဘဲ ထားတာက မှားတာ။ Drift detection schedule ရှိရင် ဒါကို အလိုအလျောက် သိနိုင်တယ်။
</details>

**Q3.** CI pipeline က SSH နဲ့ production ကို deploy လုပ်နေတယ်။ GitOps pull model ပြောင်းဖို့ အကြောင်းပြချက် နှစ်ခု ပေးပါ၊ ပြောင်းရင် ပေးရမယ့် ကုန်ကျစရိတ် တစ်ခုလည်း ပေးပါ။

<details><summary>Answer guidance</summary>
အကြောင်းပြချက် — (၁) CI ထဲမှာ production credential ထားစရာ မလိုတော့ဘူး၊ agent က Git ကို read-only ဖတ်ရုံပဲ။ (၂) Drift ကို အမြဲ စောင့်ကြည့်ပြီး ပြန်ပြင်ပေးတယ်၊ rollback က git revert တစ်ခုပဲ။ ကုန်ကျစရိတ် — ArgoCD/Flux ကို operate လုပ်ရတဲ့ complexity အသစ်၊ team က GitOps workflow ကို သင်ရမယ်။ Server တစ်လုံးတည်းဆိုရင် push model က လုံလောက်နိုင်သေးတယ် — Harry ရဲ့ "smallest solution that fits" အတွေးကို သတိရပါ။
</details>

**Q4.** Secret တွေကို ၅ စက္ကန့်တစ်ခါ poll လုပ်နေတဲ့ system မှာ secret အရေအတွက် ၁၀ ခုကနေ ၅၀၀ ဖြစ်သွားတယ်။ ဘာတွေ ဖြစ်လာမလဲ၊ MCSO ရဲ့ အဖြေက ဘာလဲ။

<details><summary>Answer guidance</summary>
Polling traffic က ၅၀ ဆ တက်လာမယ်၊ rate limit ထိနိုင်တယ်၊ resource ဖြုန်းမယ်၊ ဒါပေမယ့် တကယ် rotation ဖြစ်တာ ရှားရှားပါးပါးပဲ — အလုပ်အများစုက "ဘာမှ မပြောင်းဘူး" ဆိုတဲ့ အဖြေအတွက်။ MCSO က event-driven — rotation ဖြစ်မှသာ query လုပ်တယ်၊ ပြီးရင် Secret ကို update လုပ်ပြီး Deployment ကို rollout လုပ်ပေးတယ်။ Polling က ရိုးရှင်းတယ်၊ event-driven က scale မှာ နိုင်တယ်။
</details>

**Q5.** `terraform plan` မှာ production VM က `must be replaced` လို့ ပြနေတယ်။ မင်းပြောင်းခဲ့တာက tag တစ်ခုပဲ။ ဘာလုပ်မလဲ။

<details><summary>Answer guidance</summary>
Apply မလုပ်ဘဲ ရပ်ပါ။ Tag ပြောင်းတာက replace ဖြစ်စရာ မရှိဘူး — provider version ပြောင်းသွားတာလား၊ config မှာ တခြားဟာ ပါနေလား စစ်ပါ။ Plan ကို ဖတ်ပြီး ရပ်တတ်တာက IaC ရဲ့ အဓိက safety ပဲ။ Replace ဆိုတာ destroy + create၊ production VM ဆိုရင် downtime နဲ့ IP ပြောင်းတာအထိ ဖြစ်နိုင်တယ်။
</details>

## Checklist
- [ ] Cloud ဆိုတာ API server တွေ၊ console က မျက်နှာပြင်သက်သက်ဆိုတာ ရှင်းပြနိုင်တယ်
- [ ] Declarative နဲ့ imperative ကွာခြားချက်ကို ဥပမာနဲ့ ပြောနိုင်တယ်
- [ ] Plan-apply loop နဲ့ idempotency ကို lab မှာ ကိုယ်တိုင် မြင်ပြီးပြီ
- [ ] State file ရဲ့ အခန်းကဏ္ဍ၊ remote backend နဲ့ locking ဘာကြောင့် လိုလဲ သိတယ်
- [ ] Drift ဆိုတာ ဘာလဲ၊ dashboard မှာ လက်နဲ့ မပြင်ရတဲ့ စည်းကမ်း သိတယ်
- [ ] Push vs pull (GitOps) ကို credential, drift, rollback သုံးချက်နဲ့ နှိုင်းယှဉ်နိုင်တယ်
- [ ] Secret rotation toil နဲ့ polling vs event-driven trade-off ကို MCSO ဥပမာနဲ့ ရှင်းနိုင်တယ်
- [ ] Lab မှာ Terraform config ရေးပြီး Git ထဲ commit လုပ်ပြီးပြီ၊ state ကို Git ထဲ မထည့်ခဲ့ဘူး

## Sources and Further Reading
- Harry Yan, [Article 19 — What is Terraform](https://harryyan.uk/article19.html) — cloud APIs → SDKs → uniform CRUD, codability, declarative interface.
- Harry Yan, [Article 12 — Modern CD pipelines](https://harryyan.uk/article12.html) — push model vs GitOps pull model, ArgoCD/Flux.
- Harry Yan, [Article 27 — Why I wrote MCSO](https://harryyan.uk/article27.html) — secret rotation toil, event-driven vs polling.
- Harry Yan, *The Journey to DevOps* (book), Terraform chapter — HCL, providers, resources, state, locks, variables, locals, outputs, ECS hands-on: https://leanpub.com/thejourneytodevops
- Extension reading: Terraform documentation on state and backends (developer.hashicorp.com/terraform), ArgoCD and Flux documentation, SOPS and External Secrets Operator project pages.
