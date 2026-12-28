# Week 28 Notes — Secrets + Policy + Review
5–11 Jul 2027 · Infrastructure as Code

## Goal
လုံခြုံရေးကို စနစ်အဖြစ် တည်ဆောက်မယ် — secret store + rotation, IAM least-privilege, Terraform+Ansible ပေါင်းပြီး code ကနေ ပြန်ဆောက်။ အပတ်ကုန်ရင် — ✅ secret ဘယ်မှာ ထားရမလဲ ရှင်းပြတတ်, ✅ IAM policy ဖတ်တတ်, ✅ အကုန်ဖျက်ပြီး code ကနေပဲ ပြန်ဆောက်တတ်ရမယ်။

> ⚠️ Secret တန်ဖိုးအစစ်ကို code/Git/chat/screenshot ထဲ လုံးဝ မထည့်ရ။

---

## Lesson 1 — Secrets Management: Where Passwords Belong

### Theory: What a Secret Is
Password, API key, access key, private key, DB credential — ပေါက်ကြားရင် အန္တရာယ်ရှိတဲ့ တန်ဖိုးတွေ။ မေးခွန်းသုံးခု ဖြေနိုင်ရမယ် — **ဘယ်မှာ သိမ်း, ဘယ်သူ ယူလို့ရ, ဘယ်လို rotate**။

### Theory: Where Secrets Must Never Go
- Git repo (private ဖြစ်လည်း — history ထဲမှာ ထာဝရ ကျန်တယ်)
- Code file, chat/email, screenshot
- Docker image ထဲ bake လုပ်တာ

> ပေါက်သွားရင် ဖျက်ရုံနဲ့ မလုံလောက် — **secret ကိုယ်တိုင်ကို rotate ရတယ်**။

### Theory: Secret Stores / Vault
AWS Secrets Manager, SSM Parameter Store, HashiCorp Vault, GitHub Actions secrets — အတွေးအခေါ် အတူတူ:
- Encrypted ဖြစ်တယ်
- ယူခွင့် permission နဲ့ ကန့်သတ်လို့ရ
- ဘယ်သူ ယူသွားလဲ audit log ရှိတယ်
- Rotate လုပ်လို့ရ

App က runtime မှာ store ကနေ ယူတယ်, code ထဲမှာ မရှိဘူး။

### Theory: Rotation
Secret ကို ပုံမှန် ပြောင်းပေးတာ။ ပေါက်ကြားတာ မသိလိုက်ရင်တောင် အဟောင်း သက်တမ်းကုန်တယ်။ **ဝန်ထမ်း ထွက်ရင် သူသိတဲ့ secret အကုန် rotate။** Secrets Manager က DB password ကို အလိုအလျောက် rotate လုပ်ပေးနိုင်တယ်။

### Theory: Least Privilege for Secrets
App တစ်ခုက သူ့ DB password ပဲ ယူလို့ရရမယ်။ လူက prod secret နေ့တိုင်း မလိုရင် ယူခွင့် မပေးရ။

```bash
aws secretsmanager list-secrets --query 'SecretList[].Name'   # နာမည်ပဲ, တန်ဖိုး မပါ
aws ssm get-parameter --name /lab/app/db-host --with-decryption
git log -p -S "password" --oneline | head    # history ထဲ ပါခဲ့ဖူးလား စစ်
```
တန်ဖိုး terminal မှာ ပေါ်ရင် screenshot/chat ထဲ မထည့်ရ။ History မှာ တွေ့ရင် rotate လုပ်ရမယ်။

Real life case — ဝန်ထမ်း ထွက်သွားတယ်, secret store + rotation ရှိရင် secret အကုန် rotate + account ပိတ်ရုံပဲ။ မရှိရင် ဘယ် secret ဘယ်မှာ ရှိလဲ လိုက်ရှာရပြီး တစ်ခုမေ့ကျန်ရင် အပေါက် ကျန်ခဲ့တယ်။

---

## Lesson 2 — IAM Policy: Least Privilege in Practice

### Theory: Policy Structure
```json
{
  "Effect": "Allow",
  "Action": ["s3:GetObject"],
  "Resource": ["arn:aws:s3:::example-bucket/*"]
}
```
`Effect` (Allow/Deny), `Action` (ဘာလုပ်လို့ရ), `Resource` (ဘယ်အပေါ်မှာ)။

### Theory: Wildcard Danger
`Action: "*"`, `Resource: "*"` = admin, အကုန်လုပ်လို့ရ။ Credential ပေါက်ရင် attacker က အကုန်လုပ်လို့ရတယ်။ **လိုတဲ့ action ကိုပဲ, လိုတဲ့ resource ပေါ်မှာပဲ။**

### Theory: Identity, Resource, and Roles
- Identity-based policy — user/role မှာ တပ် ("ဒီလူ ဘာလုပ်လို့ရ")
- Resource-based policy — resource မှာ တပ် ("ဒီ bucket ကို ဘယ်သူ ဝင်လို့ရ")
- **IAM role** — EC2 app က S3 ယူချင်ရင် key ကို server ပေါ် မထားဘဲ role တပ်ပေး, credential အလိုအလျောက် rotate

### Theory: Deny Wins
Explicit Deny က Allow ကို အမြဲ နိုင်တယ် — guardrail အဖြစ် သုံးတယ် (ဥပမာ "prod DB ဖျက်တာ လုံးဝ မရ")။ Policy ဖတ်ရင် Deny ကို အရင်ရှာ။

```bash
aws iam list-attached-user-policies --user-name lab-user
aws iam get-policy-version --policy-arn arn:aws:iam::123456789012:policy/lab-readonly --version-id v1
aws sts get-caller-identity    # ငါ ဘယ်သူလဲ, ဘယ် account လဲ
```
`AdministratorAccess` တွေ့ရင် တကယ် လိုလား မေးခွန်းထုတ်ပါ။ (ARN/account တွေ ဥပမာ။)

Real life case — app server ပေါ် admin key ထားထားတာ ပေါက်သွားပြီး attacker က server ဆောက်, DB ဖျက်ပစ်တယ်။ Role + least-privilege ဆိုရင် ထိခိုက်မှု ကန့်သတ်ထားပြီးသား ဖြစ်မှာ။

---

## Lesson 3 — IaC Review: Rebuild Everything from Code

### Theory: The Whole System
**Terraform ဆောက် + Ansible configure + secret store ထဲ + least-privilege permission** = စနစ်တစ်ခုလုံး code ကနေ ပြန်ဆောက်လို့ရ။

| Git repo ထဲမှာ ရှိရမယ် | မရှိရ |
|---|---|
| Terraform code, playbook, inventory, README | Secret, state file, private key |

Secret က store ထဲ, state က S3 ထဲ, credential က IAM role/configure ထဲ။

### Theory: Why Test the Rebuild
မစမ်းဖူးရင် တကယ် ပြန်ဆောက်လို့ရလား မသေချာဘူး (မစမ်းတဲ့ backup က backup မဟုတ် — Week 13)။ Destroy လုပ်ပြီး ပြန်ဆောက်ကြည့်ရင် လက်နဲ့လုပ်ခဲ့တာတွေ ပေါ်လာတယ်။

### Theory: README Contents
Prerequisite, ဆောက်ပုံ အစဉ်, environment ခွဲပုံ, secret ဘယ်မှာ ရှိလဲ (နေရာ, တန်ဖိုး မဟုတ်), destroy ပုံ, cost သတိပေးချက်။

### Theory: Review Checklist
- Secret code/Git ထဲ ရှိလား
- State remote + lock ရှိလား
- Plan မဖတ်ဘဲ apply လုပ်သလား
- Playbook idempotent ဖြစ်လား
- IAM wildcard ရှိလား
- Dev/prod ခွဲထားလား
- Destroy လုပ်ပြီး ပြန်ဆောက်ဖူးလား

```bash
git ls-files | grep -E "tfstate|tfvars|pem|key"    # ဘာမှ မပြရင် ကောင်း
terraform -chdir=environments/dev plan
ansible-playbook -i inventory.ini hardening.yml --check
```

Real life case — IaC ရှိတဲ့ company က စနစ်ပျက်တာကို နာရီပိုင်းအတွင်း ပြန်ဆောက်နိုင်ခဲ့တယ်, လက်နဲ့ဆောက်ထားတဲ့ company က ရက်နဲ့ချီ ကြာတယ်။

---

## Lesson 4 — Policy Checks and Guardrails (Intro)

### Theory: Policy as Code
စည်းကမ်းကို code အဖြစ် ရေးပြီး အလိုအလျောက် စစ်/ရပ်ပစ်တာ — "bucket public မလုပ်ရ", "SSH 0.0.0.0/0 မဖွင့်ရ", "instance size ကန့်သတ် (cost)"။ လူ မှတ်မိဖို့ မလိုဘဲ စနစ်က ကာကွယ်ပေးတယ်။

### Theory: Tools
- `terraform validate` — syntax ပဲ
- `tflint` — code အရည်အသွေး
- `checkov` / `tfsec` — လုံခြုံရေး scanner (public bucket, open SG, encryption မပါ)

Week 30 CI/CD မှာ pipeline ထဲ ထည့်မယ်။

### Theory: Three Guardrail Layers
1. **Prevent** — မဖြစ်ခင် ရပ်ပစ် (policy check, IAM Deny)
2. **Detect** — ဖြစ်ပြီးမှ ရှာ (drift check, Access Analyzer, bill alert)
3. **Correct** — အလိုအလျောက် ပြင် (playbook ထပ် run)

### Theory: Reading Scanner Findings
Scanner ပြောတိုင်း အကုန်ပြင်စရာမလို — အန္တရာယ်ကို နားလည်ပြီး ဆုံးဖြတ်။ Public SG/bucket finding ကိုတော့ အမြဲ အလေးထား။

```bash
pip install checkov
checkov -d environments/dev
tflint --init && tflint    # တင်ထားမှ ရမယ်, မရှိရင် ကျော်လို့ရ
```

Real life case — bucket public လုပ်ဖို့ apply ကြိုးစားတာ policy check က ရပ်ပစ်လို့ data ပေါက်ကြားမှု မဖြစ်ခင် ကာကွယ်နိုင်ခဲ့တယ်။

---

## Lesson 5 — Guided Lab: Rebuild from Code Only

> ⚠️ အသေးဆုံး size သုံး, ပြီးတာနဲ့ destroy, bill စစ်။ Secret က store ကနေ ယူတဲ့ ပုံစံ ပါအောင်လုပ်။

### Step 1 — Review Checklist
```bash
git ls-files | grep -E "tfstate|tfvars|pem|key"
checkov -d environments/dev
```

### Step 2 — Destroy Everything
```bash
terraform -chdir=environments/dev destroy
```
Console မှာ ကျန်တာ မရှိတာ စစ်။

### Step 3 — Rebuild from Code
README အတိုင်း: init → plan (ဖတ်) → apply → inventory IP update → ping → playbook → SSH စစ် → playbook ထပ် run (changed=0)။ README မှာ မပါတဲ့ အဆင့် လုပ်ရရင် README ပြင်ရေး။
```bash
terraform -chdir=environments/dev apply
ansible-playbook -i inventory.ini hardening.yml
```

### Step 4 — Practice Rotation
```bash
aws ssm put-parameter --name /lab/app/db-host --value db2.example.internal --type String --overwrite
```
တန်ဖိုးအသစ် ယူသုံးလား စစ်။ ဝန်ထမ်းထွက်ရင် rotate လုပ်ရမယ့် secret စာရင်း ချကြည့်။ (ဥပမာတန်ဖိုးပဲ — တကယ့် secret ကို command history ထဲ မထည့်ရ။)

### Step 5 — Clean Up and Commit
Destroy, bill စစ်, README အပြည့်အစုံနဲ့ commit + push။

---

## Exam Cases
> Case 1: ဝန်ထမ်းတစ်ယောက် ထွက်သွားတယ်၊ သူသိတဲ့ password တွေ အကုန် ရှိသေးတယ်။ ဘာလုပ်မလဲ?

IAM account ပိတ်, secret အကုန် rotate, SSH key ဖယ်, audit log စစ်။ Secret store ရှိရင် ဘာတွေ လွယ်သွားလဲ ထည့်ပြော။

> Case 2: app server ပေါ်မှာ admin access key ထားထားတာ တွေ့တယ်။ ဘာမှားပြီး ဘယ်လို ပြင်မလဲ?

Key ပေါက်ရင် အကုန်လုပ်လို့ရတဲ့ အန္တရာယ်, IAM role + least-privilege ပြောင်း, အဟောင်း key deactivate။

> Case 3: စနစ်တစ်ခုလုံး ပျက်သွားရင် ဘယ်လို ပြန်ဆောက်မလဲ interview မှာ မေးတယ်။

Repo clone, README လိုက်, Terraform apply, Ansible playbook, secret က store ကနေ။ Rebuild စမ်းဖူးထားကြောင်း ထည့်ပြော။

---

## Cheat Sheet
```bash
aws secretsmanager list-secrets                       # secret နာမည်စာရင်း
aws ssm get-parameter --name /lab/app/db-host --with-decryption
aws ssm put-parameter --name /lab/app/db-host --value <v> --type String --overwrite
aws sts get-caller-identity                           # ငါ ဘယ်သူလဲ
aws iam list-attached-user-policies --user-name lab-user
git ls-files | grep -E "tfstate|tfvars|pem|key"       # အန္တရာယ်ရှိတဲ့ file ရှာ
checkov -d environments/dev                           # IaC security scan
```
- Secret က store ထဲ — code/Git/chat ထဲ လုံးဝ မထည့်ရ
- ပေါက်ရင် ဖျက်ရုံနဲ့ မလုံ — **rotate** လုပ်ရတယ်
- Least-privilege: လိုတဲ့ action, လိုတဲ့ resource ပဲ; wildcard က အန္တရာယ်
- EC2 မှာ key အစား **IAM role**
- Explicit Deny က Allow ကို နိုင်တယ်
- Guardrail: prevent → detect → correct
