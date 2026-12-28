# Week 25 Notes — Terraform Intro
14–20 Jun 2027 · Infrastructure as Code

## Goal
Server ကို လက်နဲ့နှိပ်မဆောက်ဘဲ **code နဲ့ ဆောက်**တဲ့ Infrastructure as Code (IaC) ကို Terraform နဲ့ စသင်မယ်။ အပတ်ကုန်ရင် — ✅ IaC ရှင်းပြတတ်, ✅ Terraform install လုပ်တတ်, ✅ provider/resource/state သိ, ✅ plan ဖတ်ပြီး apply လုပ်တတ်, ✅ destroy နဲ့ သန့်ရှင်းတတ်ရမယ်။

> ⚠️ Cost + secret warning — ဆောက်တဲ့ EC2 က ပိုက်ဆံကုန်နိုင်တယ်, lab ပြီးတာနဲ့ `terraform destroy` လုပ်ပါ။ **Access key ကို code/Git/chat ထဲ လုံးဝ မထည့်ရ။**

---

## Lesson 1 — What Infrastructure as Code Is

### Theory: The Problem with Clicking
Week 24 မှာ 3-tier ကို လက်နဲ့ဆောက်ခဲ့တယ် — အဆင့်များတယ်, တစ်ခုမေ့ရင် ပျက်တယ်, နောက်တစ်ခါ အတူတူ ပြန်ဆောက်ဖို့ မှတ်မိဖို့ခက်တယ်, ဘယ်သူ ဘာပြင်ခဲ့လဲ မှတ်တမ်းမရှိဘူး။

### Theory: What IaC Gives You
- **Repeatable** — dev/staging/prod ပုံစံတူ ဆောက်လို့ရ
- **Reviewable** — Git PR မှာ အရင်ကြည့်ပြီး approve လုပ်လို့ရ
- **Recoverable** — ပျက်ရင် code ကနေ အကုန် ပြန်ဆောက်လို့ရ
- **Documented** — code ကိုယ်တိုင်က documentation

### Theory: Declarative vs Imperative
Bash script (Week 16) က imperative — "ဒါလုပ်, ပြီးရင် ဒါလုပ်"။ Terraform က **declarative** — "နောက်ဆုံး အခြေအနေက ဒီလိုဖြစ်ရမယ်" လို့ ရလဒ်ကို ပြောတယ်, ဘယ်လိုရောက်မလဲ Terraform က စဉ်းစားတယ်။ လိုချင်တဲ့ အခြေအနေ vs လက်ရှိ အခြေအနေ နှိုင်းပြီး ကွာခြားချက်ကိုပဲ ပြင်တယ်။

### Theory: Terraform vs Ansible
Terraform က infrastructure **ဆောက်** (VPC, EC2, RDS), Ansible (Week 27) က server ထဲမှာ **configure** လုပ် (package, config)။ နှစ်ခု ပေါင်းသုံးတာ ပုံမှန်။ Terraform က AWS/Azure/GCP/Cloudflare အကုန်ရတယ်။

```bash
terraform version    # install လုပ်ပြီးလား စစ်
git status           # IaC code ကို Git ထဲထားဖို့ repo အခြေအနေ
```
`command not found` ဆိုရင် install မလုပ်ရသေး ဒါမှမဟုတ် PATH ထဲ မပါတာ။

Real life case — admin ထွက်သွားတော့ production ဘယ်လိုဆောက်ထားလဲ ဘယ်သူမှ မသိတော့ဘူး။ IaC ရှိရင် repo ဖတ်ရုံနဲ့ စနစ်တစ်ခုလုံး မြင်ရတယ်။

---

## Lesson 2 — Install Terraform and Write Your First Config

### Theory: Install on Windows (Your Own Computer)
1. `winget install Hashicorp.Terraform` — ဒါမှမဟုတ် terraform.io/downloads က zip download, ဖြည်, folder ကို PATH ထဲထည့်
2. Terminal **အသစ်**ဖွင့်ပြီး `terraform version` စစ်

Terraform က ကိုယ့် computer မှာ run ပြီး cloud ကို API ကနေ လှမ်းဆောက်တာ။ Lab server မှာ run စရာမလို။

### Theory: AWS Credentials
`aws configure` လုပ်ပြီးသားဆိုရင် Terraform က `~/.aws/credentials` ကို အလိုအလျောက် သုံးတယ်။ မလုပ်ရသေးရင် IAM user (root မဟုတ်) ရဲ့ access key ဆောက်ပြီး ထည့်ပါ။ **Key ကို code/Git/chat ထဲ လုံးဝ မထည့်ရ။**

### Theory: Project Layout
```bash
mkdir tf-lab && cd tf-lab
```
`main.tf` (HCL language) —
```hcl
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}
provider "aws" { region = "ap-southeast-1" }
```

### Theory: Providers
Provider က Terraform ကို cloud API နဲ့ စကားပြောတတ်အောင် လုပ်ပေးတဲ့ plugin။ `terraform init` က provider ကို `.terraform/` folder ထဲ download လုပ်တယ်။

### Theory: .gitignore First
```
.terraform/
*.tfstate
*.tfstate.backup
*.tfvars
```
State နဲ့ secret ပါတဲ့ file ကို Git ထဲ **မထည့်ရ**။ `.terraform.lock.hcl` ကိုတော့ ထည့်ပါ (version lock)။

```bash
winget install Hashicorp.Terraform
aws configure
terraform init       # provider download, ဘာမှ မဆောက်သေး
```
Install ပြီးပေမယ့် terminal အဟောင်းမှာ မတွေ့ရင် terminal အသစ်ဖွင့်ပါ။

Real life case — access key ကို main.tf ထဲရေးပြီး public repo တင်မိတာ, bot တွေက မိနစ်အတွင်း တွေ့ပြီး mining server ဆောက်လို့ bill အကြီးကြီး တက်လာတယ်။

---

## Lesson 3 — Provider, Resource and State

### Theory: Resource Blocks
```hcl
resource "aws_instance" "lab" {
  ami           = "ami-0abc123"   # example only - find your region's AMI
  instance_type = "t3.micro"
  tags = { Name = "tf-lab" }
}
```
ပထမ string = အမျိုးအစား, ဒုတိယ = ကိုယ်ပေးတဲ့ နာမည်။ AMI ID က region အလိုက် ကွဲတယ်။

### Theory: State File
`terraform.tfstate` က Terraform ရဲ့ **မှတ်ဉာဏ်** — code ထဲက `aws_instance.lab` က တကယ့် `i-0abc123` နဲ့ ချိတ်ထားတာ ဒီမှာ မှတ်တယ်။ State မရှိရင် ရှိပြီးသား server ကို မမှတ်မိဘဲ အသစ်ထပ်ဆောက်မယ်။ **State ကို လက်နဲ့ မပြင်ရ, မဖျက်ရ။**

State ထဲမှာ DB password လို secret တွေ plain text ပါနိုင်တယ် — Git public repo ထဲ မထည့်ရ။ Week 26 မှာ S3 remote state သင်မယ်။

### Theory: References and Dependency Graph
```hcl
resource "aws_subnet" "public" {
  vpc_id = aws_vpc.main.id
}
```
Reference ကနေ Terraform က **dependency graph** ဆောက်ပြီး အစဉ် စီစဉ်တယ် — VPC အရင်, subnet နောက်, EC2 နောက်။ ဖျက်ရင် အစဉ်ပြောင်းပြန်။

### Theory: Outputs
```hcl
output "server_ip" { value = aws_instance.lab.public_ip }
```
Secret ပါရင် `sensitive = true` ထည့်ပါ။

```bash
cat main.tf            # ဆောက်ခါနီး ပြန်ဖတ်
terraform fmt          # code ပုံစံ စီ
terraform validate     # syntax စစ် (cloud မထိ, အခမဲ့)
terraform state list   # state ထဲက resource စာရင်း
```

Real life case — state file ကို အမှိုက်ထင်ပြီး ဖျက်ပစ်တာ, နောက် apply မှာ server အသစ်တွေ ထပ်ဆောက်ပြီး bill နှစ်ဆ ဖြစ်သွားတယ်။

---

## Lesson 4 — Plan, Apply, and Reading the Diff

### Theory: Plan Symbols
| သင်္ကေတ | အဓိပ္ပာယ် |
|---|---|
| `+` | ဆောက်မယ် |
| `-` | ဖျက်မယ် |
| `~` | ပြင်မယ် |
| `-/+` | ဖျက်ပြီး ပြန်ဆောက်မယ် (replace, downtime ရှိနိုင်) |

နောက်ဆုံးမှာ `Plan: 2 to add, 0 to change, 0 to destroy.`

> **ရွှေစည်းကမ်း — plan ကို မဖတ်ဘဲ apply မလုပ်ရ။** Destroy/replace ပါရင် ဘာကြောင့်လဲ နားလည်မှ ဆက်လုပ်။ `# forces replacement` ကို အထူးသတိထား။

### Theory: Apply
Plan ပြပြီး `yes` ရိုက်မှ တကယ် ဆောက်တယ်။ တစ်ဝက်မှာ fail ရင် ဆောက်ပြီးသားက state မှာ မှတ်ပြီးသား — ပြင်ပြီး apply ထပ်ရိုက်ရင် ကျန်တာပဲ ဆက်လုပ်တယ်။

### Theory: Destroy
ဆောက်ထားသမျှ အကုန် ဖျက်တယ်, ဘာဖျက်မလဲ အရင်ပြပြီး yes တောင်းတယ်။ State ထဲရှိတာပဲ ဖျက်တယ် — လက်နဲ့ဆောက်ထားတာကို မထိဘူး။

### Theory: The Workflow
code ပြင် → `fmt` → `validate` → `plan` (သေချာဖတ်) → `apply` → စစ် → Git commit

```bash
terraform plan       # ဘာဖြစ်မလဲ ကြိုကြည့် (လုံခြုံ, ဘာမှ မဆောက်)
terraform apply      # yes ရိုက်မှ ဆောက်
terraform output     # output တန်ဖိုးတွေ
terraform destroy    # အကုန်ဖျက် (lab အဆုံးမှာ မဖြစ်မနေ)
```
`yes` အစား Enter ပဲ နှိပ်ရင် cancel ဖြစ်တယ် — လုံခြုံရေးအတွက်။

Real life case — plan မဖတ်ဘဲ apply လုပ်တာ AMI ပြောင်းထားမိလို့ production DB replace ဖြစ်ပြီး downtime ဖြစ်သွားတယ်။ Plan မှာ ရှင်းရှင်း ပြထားခဲ့တာ။

---

## Lesson 5 — Guided Lab: Build a Server with Code

> ⚠️ Budget alert စစ်, t3.micro သုံး, lab ပြီးတာနဲ့ destroy လုပ်ပါ။

### Step 1 — Project and Config
```bash
mkdir tf-lab && cd tf-lab && git init
```
`.gitignore` ဆောက်, `main.tf` မှာ VPC (10.0.0.0/16), public subnet (10.0.1.0/24), IGW + route, SG (SSH ကို ကိုယ့် IP /32 ကနေပဲ, 0.0.0.0/0 မဖွင့်ရ), EC2 t3.micro (tag ပါ) ရေး။ AMI ID ကို ကိုယ့် region အတွက် console က ရှာ။

### Step 2 — Init, Format, Validate, Plan
```bash
terraform init && terraform fmt && terraform validate
terraform plan
```
Plan မှာ `+` တွေချည်းပဲ, destroy 0 ဖြစ်ရမယ်။

### Step 3 — Apply and Verify
```bash
terraform plan -out=lab.tfplan
terraform apply lab.tfplan
terraform state list
terraform output
```
Console မှာ instance run နေတာ စစ်။ SSH key သတ်မှတ်ထားရင် ဝင်ကြည့်။

### Step 4 — Change, Destroy, Commit
Tag တစ်ခု ပြင်, plan မှာ `~` မြင်ရတာ ကြည့်, apply လုပ်။ ပြီးရင် —
```bash
terraform destroy
git add . && git commit -m "week 25 terraform lab" && git push
```
Console/billing မှာ ကျန်တာ မရှိတာ စစ်။ `git status` နဲ့ tfstate/.terraform မပါတာ အတည်ပြု။

---

## Exam Cases
> Case 1: လက်နဲ့ ပြင်ထားတဲ့ config တွေ ဘယ်သူမှ မမှတ်မိတော့ဘူး။ IaC က ဘယ်လို ကူညီမလဲ?

Git history မှာ ဘယ်သူ ဘာပြင်ခဲ့လဲ မြင်ရ, PR review လုပ်လို့ရ, environment ပုံစံတူ ဆောက်လို့ရ, ပျက်ရင် code ကနေ ပြန်ဆောက်လို့ရ — ဥပမာနဲ့ ရှင်းပြ။

> Case 2: plan မှာ production DB က `-/+` forces replacement ပြနေတယ်။ ဘာလုပ်မလဲ?

Apply မလုပ်ဘဲ code diff စစ်, downtime/data အန္တရာယ် စဉ်းစား, backup ရှိလား, maintenance window လိုလား ဆုံးဖြတ်။

> Case 3: access key ကို main.tf ထဲ ရေးပြီး public repo တင်မိသွားတယ်။ အခု ဘာလုပ်ရမလဲ?

Key ချက်ချင်း deactivate + rotate, bill/CloudTrail စစ်, code ကနေ ဖယ်ပြီး credential store သုံး။ Git history ထဲမှာလည်း ကျန်နေတတ်တယ်။

---

## Cheat Sheet
```bash
terraform version       # install စစ်
terraform init          # provider download, project စတင်
terraform fmt           # code ပုံစံ စီ
terraform validate      # syntax စစ် (cloud မထိ)
terraform plan          # ဘာဖြစ်မလဲ ကြိုကြည့် (လုံခြုံ)
terraform apply         # yes ရိုက်မှ တကယ် ဆောက်
terraform output        # output တန်ဖိုးတွေ
terraform state list    # state ထဲက resource တွေ
terraform destroy       # အကုန်ဖျက် (lab အဆုံး)
aws configure           # credential ထည့် (code ထဲ မထည့်ရ)
```
- IaC = infrastructure ကို code အဖြစ် Git ထဲထား
- Declarative = လိုချင်တဲ့ အခြေအနေ ပြော, Terraform က ကွာခြားချက်ပဲ ပြင်
- State = မှတ်ဉာဏ် — မဖျက်ရ, Git မထည့်ရ, secret ပါနိုင်တယ်
- **Plan မဖတ်ဘဲ apply မလုပ်ရ** — `-/+` replace ကို အထူးသတိထား
- Access key ကို code/Git/chat ထဲ လုံးဝ မထည့်ရ

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[DevOps Philosophy — Operate Software with Software](#/deep/devops-philosophy)** — DevOps ရဲ့ အရင်းခံက software ကို software နဲ့ operate လုပ်တာပါ။ SLO/error budget နဲ့ စဉ်းစားရင် 'လုံးဝ မပျက်စေရ' ဆိုတဲ့ မဖြစ်နိုင်တဲ့ ရည်မှန်းချက်အစား တိုင်းတာလို့ရတဲ့ ယုံကြည်မှု ရလာတယ်။
