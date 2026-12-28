# Week 26 Notes — Terraform in Depth
21–27 Jun 2027 · Infrastructure as Code

## Goal
Terraform ကို အဖွဲ့နဲ့ အလုပ်လုပ်လို့ရအောင် စနစ်ချမယ် — variable, module, remote state, drift။ အပတ်ကုန်ရင် — ✅ module တစ်ခုနဲ့ dev/prod ဆောက်တတ်, ✅ S3 remote state + lock setup လုပ်တတ်, ✅ drift ရှာပြီး ဖြေရှင်းတတ်ရမယ်။

> ⚠️ Cost warning — dev+prod EC2 နှစ်လုံး ကုန်ကျမယ်။ အသေးဆုံး size သုံး, lab ပြီးတာနဲ့ နှစ်ခုလုံး destroy လုပ်ပါ။

---

## Lesson 1 — Variables: Stop Hardcoding Values

### Theory: Why Variables
Hardcoding (တန်ဖိုး တိုက်ရိုက်ရေး) ဆိုရင် dev/prod အတွက် code ကူးရတယ်, ကူးထားတဲ့ code တွေ ကြာရင် ကွဲသွားတယ်။ **Variable** နဲ့ code တစ်ခု, တန်ဖိုး မတူတာနဲ့ environment နှစ်ခု။

```hcl
variable "instance_type" {
  type        = string
  default     = "t3.micro"
  description = "EC2 size for this environment"
}
# use it: instance_type = var.instance_type
```

### Theory: tfvars Files
Environment တန်ဖိုးတွေကို `dev.tfvars` / `prod.tfvars` ခွဲထားပြီး `-var-file` နဲ့ ရွေးသုံးတယ်။ **Secret ပါတဲ့ tfvars ကို Git ထဲ မထည့်ရ။** Secret မဟုတ်တာ (size, CIDR) ဆိုရင် ထည့်လို့ရ။

### Theory: Validation and Locals
- `validation` block — တန်ဖိုး စည်းကမ်း (ဥပမာ env က dev/prod ပဲ), မှားရင် plan မှာတင် error (fail fast)
- `locals` — code အထဲမှာ တွက်တဲ့ တန်ဖိုး (နာမည်ပုံစံ, tag အစုံ), `local.common_tags` လို့ သုံး
- **Variable = အပြင်က ပေး, local = အထဲမှာ တွက်**

```bash
terraform plan -var="instance_type=t3.small"
terraform plan -var-file=prod.tfvars
terraform console        # expression စမ်းတွက်တဲ့ shell (ဘာမှ မဆောက်)
```
Apply မလုပ်ခင် plan မှာ env tag မှန်လား အမြဲ စစ် — dev ထင်ပြီး prod ထိမိတာ အန္တရာယ်အကြီးဆုံး။

Real life case — prod code ကူးပြီး dev ဆောက်တာ, နောက် prod မှာ SG ပြင်ပေမယ့် dev မှာ မေ့သွားလို့ environment တွေ ကွဲပြီး "dev မှာ အလုပ်လုပ်တယ်" ပြဿနာ ဖြစ်လာတယ်။

---

## Lesson 2 — Modules: Reuse the Pattern

### Theory: What a Module Is
Function လိုပဲ — input (variable) ပေး, အထဲမှာ resource ဆောက်, output ပြန်ပေး။ "VPC + subnet + SG" ပုံစံကို module လုပ်ထားရင် dev/prod နှစ်ခုလုံး ခေါ်သုံးရုံပဲ။

```
modules/vpc/
  main.tf        # resources
  variables.tf   # inputs
  outputs.tf     # outputs
```
```hcl
module "vpc" {
  source = "./modules/vpc"
  cidr   = "10.0.0.0/16"
  env    = "dev"
}
# use output: module.vpc.vpc_id
```
Module အထဲကို အပြင်က တိုက်ရိုက် မထိရ — variable/output တံခါးကနေပဲ။

### Theory: Registry Modules
registry.terraform.io က အသင့်သုံး module တွေ (ဥပမာ `terraform-aws-modules/vpc/aws`)။ စမ်းပြီးသား, feature စုံတယ် ဒါပေမယ့် **version pin လုပ်ထားရမယ်** — မလုပ်ရင် သူများ update က ကိုယ့် code ပျက်စေနိုင်တယ်။ Beginner ဆိုရင် ကိုယ်ပိုင် module အသေးကနေ စပါ။

### Theory: Module Design Rules
- တစ်ခုတည်းသော အလုပ်ကို ကောင်းကောင်းလုပ်
- Variable တိုင်းမှာ description + sensible default
- Output လိုတာပဲ ထုတ်ပေး
- **Module ထည့်တိုင်း `terraform init` ပြန်ရိုက်** — မရိုက်ရင် "module not installed"

```bash
mkdir -p modules/vpc
terraform init
terraform plan -var-file=dev.tfvars
terraform state list     # module.vpc.aws_vpc.this လို လိပ်စာတွေ
```

Real life case — client တိုင်းအတွက် ပုံစံတူ ဆောက်ရတဲ့ company က module လုပ်ထားတော့ client အသစ်ဆိုရင် variable ပြောင်းပြီး apply ရုံပဲ, နာရီပိုင်းအတွင်း ပြီးတယ်။

---

## Lesson 3 — Remote State in S3 with Locking

### Theory: Why Local State Fails for Teams
စက်ပျက်ရင် state ပျောက်, အဖွဲ့သားတိုင်းမှာ state ကွဲ, နှစ်ယောက် တစ်ပြိုင်နက် apply လုပ်ရင် state ပျက်နိုင်။ **Remote state** က state ကို S3 မှာ မျှဝေသိမ်းတယ်။

### Theory: S3 Backend Setup
1. S3 bucket ဆောက် (versioning ဖွင့်, encryption ဖွင့်, public access ပိတ်) — bucket ကို လက်နဲ့ သီးခြား အရင်ဆောက် (chicken-and-egg)
2. Code မှာ backend block ရေး:
```hcl
terraform {
  backend "s3" {
    bucket       = "my-tf-state-example"   # example - use your unique name
    key          = "dev/terraform.tfstate"
    region       = "ap-southeast-1"
    use_lockfile = true
  }
}
```
3. `terraform init -migrate-state` နဲ့ state ရွှေ့

### Theory: Locking
တစ်ယောက် apply လုပ်နေတုန်း နောက်တစ်ယောက် စောင့်ရအောင် lock ချတယ်။ အရင်က DynamoDB, အခုက S3 `use_lockfile` ရတယ်။ **Lock မပါဘဲ အဖွဲ့နဲ့ အလုပ်မလုပ်ရ။**

### Theory: Separate State per Environment
Dev/prod state **သီးခြား** (key မတူ, folder မတူ)။ မျှသုံးရင် dev apply က prod ဖျက်ပစ်နိုင်တယ်။

```bash
aws s3api create-bucket --bucket my-tf-state-example --region ap-southeast-1 --create-bucket-configuration LocationConstraint=ap-southeast-1
aws s3api put-bucket-versioning --bucket my-tf-state-example --versioning-configuration Status=Enabled
terraform init -migrate-state
terraform force-unlock LOCK_ID    # သတိထား - ဘယ်သူမှ မလုပ်နေတာ သေချာမှ
```
Bucket နာမည် ထပ်ရင် `BucketAlreadyExists` — unique နာမည် ရွေးပါ။ State ကို text editor နဲ့ တိုက်ရိုက် မပြင်ရ။

Real life case — နှစ်ယောက် တစ်ချိန်တည်း apply, lock မရှိလို့ state ပျက်, ပြန်ပြင်ဖို့ နာရီနဲ့ချီ ကြာတယ်။ Lock ရှိရင် "state locked, စောင့်ပါ" message ပဲ မြင်ရမှာ။

---

## Lesson 4 — Drift: When Reality and Code Disagree

### Theory: What Drift Is
Code မှာ ရေးထားတာနဲ့ တကယ့် cloud အခြေအနေ ကွဲသွားတာ။ အဖြစ်အများဆုံး — console မှာ လက်နဲ့ ပြင်လိုက်တာ ("အရေးပေါ်မို့ SG ခဏဖွင့်လိုက်တယ်")။

### Theory: Finding Drift
`terraform plan` ကိုယ်တိုင်က drift detector — code မပြင်ဘဲ plan မှာ အပြောင်းအလဲ ပြရင် drift ပဲ။
```bash
terraform plan -refresh-only    # တိုက်စစ်ရုံပဲ, ဘာမှ မပြင်
```

### Theory: Fixing Drift
ရွေးချယ်မှု နှစ်ခု —
1. **Code ကို ပြင်** — လက်နဲ့ပြင်ထားတာ မှန်ရင် code မှာ အဲဒီအတိုင်း ရေး
2. **Apply နဲ့ ပြန်ပြင်** — မှားတာ/ယာယီဆိုရင် code အတိုင်း ပြန်ဖြစ်အောင်လုပ်

"ဘယ်ဟာက မှန်တဲ့ အခြေအနေလဲ" ကို အဖွဲ့နဲ့ ဆုံးဖြတ် — တစ်ယောက်တည်း မဆုံးဖြတ်နဲ့။

### Theory: Preventing Drift
- စည်းကမ်း: console မှာ လက်နဲ့ မပြင်ရ (အရေးပေါ်ဆိုရင် ပြင်ပြီးတာနဲ့ code မှာ ပြန်ရေး)
- IAM write permission ကန့်သတ်
- CI မှာ drift check schedule run ပြီး alert ပို့ (Week 30)

### Theory: Import
လက်နဲ့ဆောက်ထားတဲ့ resource ကို IaC အောက် ထည့်တာ — code မှာ block အရင်ရေးပြီး `terraform import` နဲ့ state ထဲ ထည့်, plan နဲ့ ကိုက်လား စစ်။

```bash
terraform import aws_instance.lab i-0abc123
terraform show           # state အသေးစိတ် (secret ပါနိုင်, မမျှရ)
```

Real life case — ညအရေးပေါ်မှာ SG ကို 0.0.0.0/0 ဖွင့်ပြီး ပြန်ပိတ်ဖို့ မေ့သွားတယ်, နောက်အပတ် drift check မှာ ပေါ်လာမှ တွေ့တယ်။

---

## Lesson 5 — Guided Lab: One Module, Two Environments

> ⚠️ EC2 နှစ်လုံး ကုန်ကျမယ် — အသေးဆုံး size, ပြီးတာနဲ့ နှစ်ခုလုံး destroy။

### Step 1 — Extract the Module
`modules/app/` ဆောက်, VPC/subnet/SG/EC2 ကို ရွှေ့, variable (env, cidr, instance_type) နဲ့ output (instance_id, public_ip) သတ်မှတ်။ `terraform init` + `validate`။

### Step 2 — Two Environments
```
environments/dev/    # t3.micro, 10.0.0.0/16, key=dev/terraform.tfstate
environments/prod/   # t3.small, 10.1.0.0/16, key=prod/terraform.tfstate
modules/app/         # shared module
```
S3 bucket အရင်ဆောက်, versioning ဖွင့်။

### Step 3 — Build and Verify
```bash
terraform -chdir=environments/dev plan
terraform -chdir=environments/dev apply
terraform -chdir=environments/prod plan    # prod tag/size စစ်!
terraform -chdir=environments/prod apply
```

### Step 4 — Create and Fix Drift
Console မှာ dev EC2 tag တစ်ခု လက်နဲ့ ပြောင်း, ပြီးရင် —
```bash
terraform -chdir=environments/dev plan -refresh-only
terraform -chdir=environments/dev apply     # code အတိုင်း ပြန်ဖြစ်
```

### Step 5 — Clean Up and Commit
```bash
terraform -chdir=environments/dev destroy
terraform -chdir=environments/prod destroy
git add . && git commit -m "week 26 terraform modules" && git push
```
Dev destroy က prod ကို မထိတာ သတိထားကြည့် — state ခွဲခြင်းရဲ့ တန်ဖိုး။

---

## Exam Cases
> Case 1: အဖွဲ့သား နှစ်ယောက် တစ်ချိန်တည်း apply လုပ်မိတယ်။ ဘာဖြစ်ပြီး ဘယ်လို ကာကွယ်မလဲ?

Lock မရှိရင် state ပျက်နိုင်။ Remote state + locking က ဒုတိယလူကို စောင့်ခိုင်းတယ်။ force-unlock ကို သတိထားသုံး။

> Case 2: console မှာ လက်နဲ့ ပြင်ထားတာတွေ များလာပြီး code နဲ့ မကိုက်တော့ဘူး။ ဘယ်လို ပြန်ညှိမလဲ?

`-refresh-only` နဲ့ drift စာရင်းထုတ်, တစ်ခုချင်း ဘယ်ဟာမှန်လဲ ဆုံးဖြတ်, code ပြင် ဒါမှမဟုတ် apply နဲ့ ပြန်ပြင်။ နောက်မဖြစ်အောင် permission ကန့်သတ် + drift check schedule။

> Case 3: dev/prod ကို code တစ်ခုတည်းနဲ့ ဆောက်ချင်တယ်, prod ကို dev က မထိစေချင်ဘူး။ Design ဆွဲပြပါ။

Module မျှသုံး, environment folder ခွဲ, tfvars ခွဲ, state key ခွဲ, plan မှာ env tag စစ်တဲ့ အလေ့အကျင့်။

---

## Cheat Sheet
```bash
terraform plan -var="instance_type=t3.small"    # variable တစ်ခု ပေး
terraform plan -var-file=prod.tfvars            # tfvars file နဲ့ plan
terraform init                                  # module ထည့်တိုင်း ပြန်ရိုက်
terraform init -migrate-state                   # state ကို backend အသစ်ဆီ ရွှေ့
terraform plan -refresh-only                    # drift စစ် (မပြင်)
terraform import aws_instance.lab i-0abc123     # ရှိပြီးသားကို state ထဲ ထည့်
terraform -chdir=environments/dev plan          # folder မဝင်ဘဲ plan
terraform force-unlock LOCK_ID                  # lock ဖွင့် (သေချာမှ)
```
- Variable = အပြင်တန်ဖိုး, local = အထဲတွက်ချက်, module = ပြန်သုံးလို့ရတဲ့ အထုပ်
- Remote state (S3 + versioning + lock) — အဖွဲ့နဲ့ အလုပ်လုပ်ဖို့ မဖြစ်မနေ
- Dev/prod state သီးခြား ခွဲထား
- Drift = code vs တကယ့် အခြေအနေ ကွဲတာ — plan က detector
- Prod apply မလုပ်ခင် env tag ကို အမြဲ စစ်
