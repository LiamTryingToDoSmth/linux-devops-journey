# Week 53 Notes — Final Exam + 2027 Review
27 Dec 2027–2 Jan 2028 · Big Production

## Goal
တစ်နှစ်စာ ပြီးမြောက်၊ final exam ဖြေပြီး၊ 2028 plan ရှိရမယ်။ ✅ တစ်နှစ်စာ ပြီးမြောက် ✅ Final exam ဖြေပြီး ✅ 2028 plan ရှိ။ Lab: final exam ဖြေ၊ 2028 plan ရေး။

> ⚠️ Safety rule — Exam case တွေကို lab server ($1/month lab VPS) မှာပဲ လက်တွေ့ စမ်းပါ — production မှာ တမင် မဖျက်ရ။ Portfolio/README မှာ secret, တကယ့် IP/domain အသေးစိတ်, user data မထည့်ရ — sanitized ဥပမာ (example.com, 203.0.113.10) ပဲ သုံးပါ။

---

## Lesson 1 — Final Exam Part 1: Linux and Networking Cases

**Final exam က အလွတ်ကျက်တာ မစစ်ဘူး — စဉ်းစားပုံကို စစ်တာ။** Production case တစ်ခုပေးပြီး "ဘာအရင် စစ်မလဲ, ဘယ် command နဲ့, တွေ့ရင် ဘာလုပ်မလဲ" လို့ မေးတာ။ အဖြေကောင်းရဲ့ ပုံစံက အမြဲတူတယ် — (၁) လက္ခဏာကို အတည်ပြု (တကယ် ဖြစ်နေလား, ဘယ်သူ ထိခိုက်လဲ)။ (၂) အလွှာလိုက် စစ် (network → service → app → database)။ (၃) တိုင်း/စောင့်ကြည့် (log, metric) — ခန့်မှန်း မလုပ်ရ။ (၄) အသေးဆုံး ပြင်ဆင်မှု အရင် လုပ်။ (၅) ပြန်စစ်ပြီး မှတ်တမ်းထား။ ဒီပုံစံကို case တိုင်းမှာ သုံးပါ။

**Linux case တွေ ပြန်နွှေးပါ** — CPU 100% (Week 5: uptime, top, ps, kill အစဉ်), disk ပြည့် (Week 11: df -h, du, log/inode), service မတက် (Week 6–7: systemctl status, journalctl), permission ပြဿနာ (Week 4: ls -l, chmod 600), process ပြန်ပြန်ပေါ်လာ (systemd restart policy), zombie process (parent ကို ရှင်း)။ Command တွေကို အလွတ်ရဖို့ထက် **ဘယ်အချိန် ဘယ်ဟာ သုံးမလဲ** သိဖို့ အရေးကြီးတယ်။

**Networking case တွေ** — site မတက် (Week 8: dig DNS စစ်, ss -tlnp port စစ်, curl -I, service စစ် — အစဉ်လိုက်), 502 Bad Gateway (Week 9: nginx က app ကို မရောက်တာ — app ကျလား, port မှားလား), HTTPS cert သက်တမ်းကုန် (Week 10: renewal စစ်), private subnet က internet မရ (Week 22: NAT gateway လို), DB ကို internet က ဝင်လို့ရ (Week 23/51: security group ပြင်)။ **အလွှာလိုက် စစ်တဲ့ အလေ့အကျင့်** က ဒီ case တွေရဲ့ အဖြေပဲ — DNS လား, network လား, service လား, app လား ခွဲပါ။

**Exam ဖြေတဲ့ နည်းလမ်း** — case တစ်ခုချင်းကို အချိန် ၁၀ မိနစ် ပေးပြီး အသံထွက် ဖြေကြည့်ပါ (interview ပုံစံ) ဒါမှမဟုတ် ရေးချပါ။ အဖြေ/guide ကို မကြည့်ခင် ကိုယ့်အဖြေ အရင် ပြီးအောင် လုပ်ပါ။ မဖြေနိုင်တာကို မှတ်ထားပါ — ဒါက အားနည်းချက် စာရင်း ဖြစ်လာပြီး 2028 plan ထဲ ဝင်သွားမယ်။ **မသိတာကို သိသလို မဖြေရ** — interview မှာလည်း အတူတူပဲ, "ဒါကို မသိဘူး, ဒါပေမယ့် ဒီလို ရှာမယ်" ဆိုတဲ့ အဖြေက လိမ်ဖြေတာထက် အမှတ် ပိုရတယ်။

**Lab မှာ လက်တွေ့ စမ်းပါ** — case တွေထဲက နှစ်ခုကို lab server မှာ တမင် ဖြစ်အောင်လုပ်ပြီး ပြင်ကြည့်ပါ (ဥပမာ nginx config မှားအောင်လုပ်ပြီး log က error ရှာ, disk စားတဲ့ file ဆောက်ပြီး du နဲ့ ရှာဖျက်)။ လက်နဲ့ လုပ်ဖူးတာက စာဖတ်တာထက် ကြာကြာ မှတ်မိတယ်။ Production မှာ လုံးဝ မလုပ်ရ။

### The Answer Pattern (every case)
1. Confirm the symptom — who is affected, since when
2. Check layer by layer — DNS → network → service → app → DB
3. Measure — logs and metrics, do not guess
4. Smallest fix first
5. Verify and write it down

### Commands and Task Cards
```bash
Task: Answer 3 Linux cases out loud (CPU 100%, disk full, service down) — 10 minutes each
Task: Answer 3 networking cases (site down, 502, cert expired) layer by layer
ssh root@203.0.113.10
sudo nginx -t; sudo journalctl -u nginx -n 20 --no-pager
```
- `Task: Answer 3 Linux cases out loud (CPU 100%, disk full, service down) — 10 minutes each` — Case တစ်ခုချင်းကို အဖြေ မကြည့်ဘဲ အသံထွက် ဖြေပါ: ဘာအရင် စစ်မလဲ, ဘယ် command, တွေ့ရင် ဘာလုပ်မလဲ။ Expected result: အစဉ်လိုက် ဖြေနိုင်တဲ့ case ၃ ခု, မရတာကို မှတ်ထားတဲ့ စာရင်း။ Common failure: command နာမည်ပဲ ချပြောတာ — အစဉ်နဲ့ အကြောင်းကို ပြောပါ။
- `Task: Answer 3 networking cases (site down, 502, cert expired) layer by layer` — DNS → network → service → app အလွှာလိုက် စစ်တဲ့ ပုံစံနဲ့ ဖြေပါ။ Expected result: case တိုင်းမှာ ဘယ်အလွှာက ပြဿနာလဲ ခွဲပြနိုင်ရမယ်။ Common failure: အလွှာ ကျော်ပြီး တန်းပြင်တာ — အရင် ခွဲပါ, ပြီးမှ ပြင်။
- `ssh root@203.0.113.10` — Lab server ထဲ ဝင်ပြီး case နှစ်ခုကို လက်တွေ့ စမ်းဖို့ ပြင်ဆင်တယ် (ဥပမာ IP — ကိုယ့် lab IP နဲ့ အစားထိုး, hostname နဲ့ lab ဟုတ်မဟုတ် အတည်ပြု)။ Expected output: lab prompt။ Common failure: production မှာ စမ်းမိတာ — hostname စစ်တာ မမေ့ရ။
- `sudo nginx -t; sudo journalctl -u nginx -n 20 --no-pager` — Lab မှာ nginx config စစ်ပြီး log ကြည့်တဲ့ အလေ့အကျင့် ပြန်နွှေးတယ်။ Expected output: `syntax is ok` / `test is successful` နဲ့ log ကြောင်းတွေ။ Config ကို တမင် မှားအောင်လုပ်ပြီး (lab မှာပဲ) error message က ဘယ်ဖိုင် ဘယ်ကြောင်း ညွှန်ပြတာ ကြည့်ပါ, ပြီးရင် ပြန်ပြင်ပါ။ Common failure: nginx မတင်ထားရင် command not found — Week 9 နည်းအတိုင်း တင်ပါ, ဒါမှမဟုတ် တခြား service နဲ့ စမ်းပါ။

Real life case — Interview မှာ "site ကျသွားတယ်, ဘာလုပ်မလဲ" လို့ မေးရင် အဖြေကောင်းတဲ့သူက command စာရင်း မချဘူး — "အရင် ဘယ်သူ ထိခိုက်လဲ အတည်ပြုမယ်, ပြီးရင် DNS, load balancer, app, DB အလွှာလိုက် စစ်မယ်, log နဲ့ metric ကြည့်ပြီး..." လို့ အစဉ်လိုက် ပြောတယ်။ စဉ်းစားပုံက အမှတ်ပဲ။

---

## Lesson 2 — Final Exam Part 2: Cloud, Containers and Kubernetes Cases

**Cloud case တွေ** — bill ၅ ဆ တက် (Week 21: ဘယ် resource က စားနေလဲ billing ခွဲကြည့်, မေ့ထားတဲ့ resource ရှာ), private subnet က update ဆွဲမရ (Week 22: NAT gateway), DB public ဖြစ်နေ (Week 23/51: security group + private subnet), 3-tier diagram ဆွဲပြ (Week 24: LB public, app/DB private, AZ နှစ်ခု)။ Cloud case တွေမှာ **cost နဲ့ security ကို အမြဲ ထည့်စဉ်းစားပါ** — ဒါက cloud engineer ရဲ့ အလေ့အကျင့်ပဲ။

**Container/Kubernetes case တွေ** — container restart လုပ်တာ data ပျောက် (Week 15: volume မရှိတာ), pod CrashLoopBackOff (log ကြည့်, config/secret မှားတာ, probe fail), pod Pending (resource မလောက်, node မရှိ), image ကြီးပြီး deploy နှေး (Week 29: multi-stage), deploy အသစ် error တက် (Week 30: rollback လား fix forward လား — error အတိုင်းအတာနဲ့ ဆုံးဖြတ်)။ `kubectl describe pod` နဲ့ `kubectl logs` က K8s ပြဿနာ ရှာတဲ့ ပထမဆုံး tool နှစ်ခုပဲ — Events အပိုင်းကို ဖတ်တတ်ရမယ်။

**CI/CD + IaC case တွေ** — secret ကို GitHub တင်မိ (Week 14/51: rotate အရင်, ပြီးမှ ရှင်း), Terraform apply နှစ်ယောက် တစ်ပြိုင်တည်း (Week 26: remote state + lock), config drift (plan နဲ့ ရှာ), cron job မရွန် (Week 16: log, PATH, permission စစ်), queue ပိတ် (Week 49: worker/downstream/poison message), DB CPU 100% (Week 50: scaling ladder)။ ဒီ case တွေက capstone နဲ့ ဆက်စပ်နေတယ် — ကိုယ့် capstone အတွေ့အကြုံနဲ့ ချိတ်ဖြေပါ။

**Design case တွေ** — "user သန်းချီ site ကို ဘယ်လို design လုပ်မလဲ" လို မေးခွန်းမျိုးမှာ အစဉ်က — requirement မေး (user ဘယ်နှစ်ယောက်, read/write အချိုး), ရိုးရှင်းတဲ့ design က စပြီး bottleneck တွေ့မှ အပိုင်း ထည့် (LB, cache, replica, queue), SPOF ရှာ, cost ခန့်မှန်း။ **အစကတည်းက အကြီးဆုံး design မဆွဲရ** — လိုအပ်ချက်နဲ့ ကိုက်အောင် ကြီးထွားတဲ့ design က အဖြေကောင်းပဲ (Week 49/50 ရဲ့ complexity သင်ခန်းစာ)။

**ကိုယ့် အားနည်းချက် မြေပုံ ထုတ်ပါ** — Part 1 + Part 2 case တွေမှာ မဖြေနိုင်တာကို အမျိုးအစား ခွဲပါ (Linux / network / cloud / K8s / DB / security)။ ဘယ်အမျိုးအစားမှာ အများဆုံး မှားလဲ ကြည့်ပါ — ဒါက 2028 plan ရဲ့ ပထမဆုံး ဦးစားပေး ဖြစ်လာမယ်။ အားနည်းချက် သိတာက အားနည်းတာ မဟုတ်ဘူး — မြေပုံ ရှိတာပဲ။

### Design Answer Order
1. Ask requirements (users, read/write ratio)
2. Start simple (LB → app → DB)
3. Add parts only at bottlenecks (cache, replica, queue)
4. Find SPOFs
5. Estimate cost

### Commands and Task Cards
```bash
Task: Answer 3 cloud cases (bill spike, private subnet, public DB) with cost + security in mind
kubectl describe pod -l app=capstone | tail -30
Task: Do one design case — draw a system for 1M users, starting simple
Task: Build your weak-area map from both exam parts
```
- `Task: Answer 3 cloud cases (bill spike, private subnet, public DB) with cost + security in mind` — Case တစ်ခုချင်းကို အသံထွက် ဖြေပါ — cost နဲ့ security ကို ထည့်စဉ်းစားပါ။ Expected result: အစဉ်လိုက် ဖြေနိုင်တဲ့ case ၃ ခု။ Common failure: technical အဖြေပဲ ပေးပြီး cost/security မေ့တာ — cloud case မှာ ဒီနှစ်ခု အမြဲ ပါရမယ်။
- `kubectl describe pod -l app=capstone | tail -30` — Pod အသေးစိတ်ရဲ့ Events အပိုင်း ကြည့်တဲ့ အလေ့အကျင့် ပြန်နွှေးတယ် (capstone cluster ရှိသေးရင်, မရှိရင် local kind မှာ pod အသေး run ပြီး စမ်းပါ)။ Expected output: Events ကြောင်းတွေ — image pull, probe, scheduling အကြောင်း။ Common failure: cluster မရှိရင် connection error — kind cluster အသစ် ဆောက်ပြီး nginx pod တစ်ခု run ကြည့်ပါ။
- `Task: Do one design case — draw a system for 1M users, starting simple` — စာရွက်ပေါ်မှာ design ဆွဲပါ: requirement ခန့်မှန်း, ရိုးရှင်းတဲ့ ပုံစံက စ, bottleneck အလိုက် cache/replica/queue ထည့်, SPOF မှတ်, cost ခန့်မှန်း။ Expected result: diagram တစ်ခုနဲ့ အဆင့်လိုက် ရှင်းပြချက်။ Common failure: အစကတည်းက အကြီးဆုံး design ဆွဲတာ — ကြီးထွားတဲ့ ပုံစံကို ပြပါ။
- `Task: Build your weak-area map from both exam parts` — မဖြေနိုင်တဲ့ case တွေကို အမျိုးအစား ခွဲပြီး ရေတွက်ပါ။ Expected result: အားနည်းဆုံး အမျိုးအစား ၁–၂ ခု ရှင်းရှင်း မြင်ရမယ် — 2028 plan ရဲ့ ဦးစားပေး။ Common failure: အကုန် အားနည်းတယ်လို့ ခံစားတာ — ဂဏန်းနဲ့ ခွဲကြည့်ရင် ပုံစံ ပေါ်လာတယ်။

Real life case — Design interview မှာ candidate တစ်ယောက်က အစကတည်းက Kafka + sharding + multi-region ဆွဲပြတယ်။ Interviewer က "user ၁၀၀၀ ပဲ ရှိသေးရင် ဘာလို့ ဒါတွေ လိုတာလဲ" လို့ မေးတော့ မဖြေနိုင်ဘူး။ ရိုးရှင်းက စပြီး ကြီးထွားတဲ့ design ကို ပြနိုင်တဲ့သူက အမှတ် ရတယ်။

---

## Lesson 3 — Reviewing the Year: Checklists and Notes Cleanup

**တစ်နှစ်စာ ပြန်ကြည့်ပါ** — Week 1 က lab server ဆောက်တာကနေ capstone အထိ။ Checklist တွေကို ပြန်ဖတ်ပြီး ဘယ်ဟာတွေ တကယ် လုပ်တတ်ပြီလဲ, ဘယ်ဟာတွေ မေ့သွားပြီလဲ မှတ်ပါ။ မေ့တာက ပုံမှန်ပဲ — မသုံးရင် မေ့တယ်။ အရေးကြီးတာက **ဘယ်မှာ ပြန်ရှာရမလဲ သိတာ** — notes ရှိရင် ပြန်နွှေးဖို့ နာရီပိုင်းပဲ ကြာတယ်။ ဒါကြောင့် notes repo က တန်ဖိုးရှိတာ။

**Notes repo ကို သပ်ရပ်အောင် လုပ်ပါ** — folder structure ရှင်းရှင်း (week အလိုက်), README မှာ အညွှန်း (ဘယ် week က ဘာလဲ), cheat sheet တွေ စုထား, မပြီးသေးတဲ့ မှတ်စုတွေ ပြီးအောင် လုပ် ဒါမှမဟုတ် ဖျက်။ Secret/IP အသေးစိတ် ပါသွားတာ ရှိလား စစ်ပါ (Week 51 audit အလေ့အကျင့်)။ Repo က private ဖြစ်နေရင်တောင် သပ်ရပ်တဲ့ repo က portfolio ရဲ့ အစိတ်အပိုင်း ဖြစ်လာနိုင်တယ် — public လုပ်မယ်ဆိုရင် secret စစ်ဆေးမှုက မရှိမဖြစ်ပဲ။

**သင်ယူမှု အကျဉ်းချုပ် ရေးပါ** — တစ်နှစ်အတွင်း ဘာတွေ တတ်လာလဲ စာရင်းချပါ: Linux, networking, Docker, cloud, Terraform, CI/CD, Kubernetes, monitoring, queue, DB scaling, security, capstone။ တစ်ခုချင်းအတွက် သက်သေ (lab/project) ထည့်ပါ။ ဒီစာရင်းက CV update လုပ်ဖို့နဲ့ interview မှာ ပြောဖို့ အခြေခံပဲ (Week 48 skill-match table ကို update လုပ်ပါ)။

**ဘာတွေ အလုပ်ဖြစ်ခဲ့လဲ, ဘာတွေ မဖြစ်ခဲ့လဲ** — သင်ယူနည်းလမ်းကို ပြန်သုံးသပ်ပါ: lab လက်တွေ့ လုပ်တာ အကျိုးရှိလား, notes ရေးတာ ကူညီလား, ဘယ်အပတ်တွေမှာ ခက်ခဲ့လဲ။ ဒီသုံးသပ်ချက်က 2028 plan ကို ပိုကောင်းစေတယ် — အလုပ်ဖြစ်တဲ့ နည်းကို ဆက်သုံး, မဖြစ်တာကို ပြောင်း။ ဥပမာ — video ကြည့်တာထက် lab လုပ်တာက ပိုမှတ်မိတယ်ဆိုရင် 2028 မှာလည်း lab အဓိက ထားပါ။

**ကိုယ့်ကိုယ်ကို အသိအမှတ်ပြုပါ** — တစ်နှစ်လုံး ပုံမှန် သင်ယူပြီး capstone ဆောက်နိုင်တာက သေးတဲ့ အရာ မဟုတ်ဘူး။ Beginner ကနေ production စနစ် ဆောက်/ထိန်း/ဖျက်စမ်းနိုင်တဲ့ အဆင့် ရောက်လာတာ။ ဒါကို မှတ်တမ်းထားပါ — နောက် ခက်တဲ့ အချိန်တွေမှာ ပြန်ဖတ်ဖို့။

### Year Review Outputs
- Checklist review: still know / forgotten / where to re-read
- Notes repo: tidy structure, index README, no secrets
- Skills summary with evidence (update CV table)
- What learning methods worked

### Commands and Task Cards
```bash
git log --oneline | head -20
grep -rniE "password|secret|api[_-]?key" --include="*.md" . | grep -vi "example\|xxx\|rotate\|manager" | head -20
Task: Tidy the notes repo — index README, week folders, cheat sheets together
Task: Write your one-year skills summary with evidence
```
- `git log --oneline | head -20` — Notes repo ရဲ့ commit မှတ်တမ်း ကြည့်တယ် (ကိုယ့် computer က repo မှာ)။ Expected output: တစ်နှစ်စာ commit စာရင်း — တိုးတက်မှုရဲ့ မှတ်တမ်း။ Common failure: repo folder မှားနေရင် error — `pwd` နဲ့ စစ်ပါ။
- `grep -rniE "password|secret|api[_-]?key" --include="*.md" . | grep -vi "example\|xxx\|rotate\|manager" | head -20` — Notes ထဲမှာ secret စကားလုံး ပါသွားတာ ရှိလား စစ်တယ်။ Expected output: ဘာမှ မထွက် ဒါမှမဟုတ် concept ရှင်းပြတဲ့ ကြောင်းတွေပဲ။ တကယ့် secret တန်ဖိုး တွေ့ရင် ဖျက်ပြီး rotate လုပ်ပါ (Week 51)။ Common failure: false positive များတတ်တယ် — တစ်ကြောင်းချင်း ဖတ်ပြီး စစ်ပါ။
- `Task: Tidy the notes repo — index README, week folders, cheat sheets together` — Repo ကို သပ်ရပ်အောင် လုပ်ပါ: README မှာ week အညွှန်း, folder တွေ အစဉ်လိုက်, cheat sheet တွေ တစ်နေရာတည်း။ Expected result: သူစိမ်း တစ်ယောက် ဖွင့်ကြည့်ရင် ၁ မိနစ်အတွင်း နားလည်မယ့် repo။ Common failure: အကုန် ပြန်ရေးဖို့ ကြိုးစားတာ — structure ပဲ ပြင်ပါ, အကြောင်းအရာ မပြောင်းရ။
- `Task: Write your one-year skills summary with evidence` — Skill တစ်ခုချင်းနဲ့ သက်သေ (lab/project) စာရင်း ရေးပါ။ Expected result: CV update နဲ့ interview အတွက် အခြေခံ စာရင်း။ Common failure: tool နာမည်ပဲ ချတာ — သက်သေ ဇာတ်လမ်း ထည့်ပါ (Week 48)။

Real life case — Notes repo ကို ပြန်ဖွင့်ကြည့်တော့ Week 5 မှာ process တွေ သင်တုန်းက ရေးထားတဲ့ မှတ်စုတွေ တွေ့တယ်။ အဲဒီတုန်းက ခက်ခဲ့တာတွေက အခု လွယ်နေပြီ။ ဒီမြင်ကွင်းက တိုးတက်မှုရဲ့ သက်သေပဲ — မှတ်တမ်း မထားခဲ့ရင် မမြင်ရဘူး။

---

## Lesson 4 — Portfolio and Proof of Work

**Portfolio ဆိုတာ သက်သေ စုစည်းမှုပဲ။** CV က "တတ်တယ်" လို့ ပြောတယ်, portfolio က "ဒီမှာ ကြည့်" လို့ ပြတယ်။ အစိတ်အပိုင်းတွေ — GitHub profile (pin repo + README), capstone repo (diagram + ဆုံးဖြတ်ချက်တွေ + demo video/screenshot), learning post တွေ, notes repo (သပ်ရပ်ပြီး secret မပါ), CV (Week 48 ကို update လုပ်ထား)။ အကုန် အများကြီး မလိုဘူး — **အရည်အသွေး ကောင်းတဲ့ ၃–၄ ခု** က လုံလောက်တယ်။

**Capstone repo README က အရေးအကြီးဆုံး စာမျက်နှာပဲ။** ပါရမယ့်အရာ — ဘာဆောက်ထားလဲ တစ်ပိုဒ်, architecture diagram, ဘာ tool သုံးပြီး ဘာကြောင့် ရွေးလဲ, ဘယ်လို run ရလဲ, failure စမ်းသပ်ချက် ရလဒ် (pod သတ်တာ, rollback), cost နဲ့ teardown မှတ်ချက်, သင်ခန်းစာ။ Screenshot/demo video link ထည့်ပါ။ ဖတ်သူက ၂ မိနစ်အတွင်း "ဒီလူ production စနစ် ဆောက်ဖူးတယ်" လို့ ခံစားရရမယ်။

**Proof of work ကို ပုံမှန် ထုတ်ပါ** — တစ်ပတ် တစ်ခု learning post (Week 48 rhythm) ဆက်လုပ်ပါ။ အလုပ်ရပြီးရင်လည်း ဆက်လုပ်ပါ — နောက်အလုပ်အတွက်, promotion အတွက်, ကိုယ့်တိုးတက်မှုအတွက်။ Post တွေက ကိုယ့်အတွေးကို ရှင်းအောင် လုပ်ပေးတဲ့ အကျိုးလည်း ရှိတယ် — ရှင်းပြနိုင်မှ တကယ် နားလည်တာ။

**CV ကို update လုပ်ပါ** — capstone, skill အသစ်တွေ, သက်သေ ဇာတ်လမ်းတွေနဲ့ Week 48 CV ကို ပြင်ပါ။ Skill-match table ကိုလည်း update လုပ်ပြီး target company စာရင်း ပြန်စစ်ပါ။ အလုပ်လျှောက်တာ ဆက်လုပ်နေရင် tracker ကို ဆက်သုံးပါ — rhythm ကို မဖျက်ရ။

**Reference နဲ့ recommendation** — အတူ အလုပ်လုပ်ဖူးသူ, mentor, community မှာ သိသူတွေဆီက recommendation တောင်းလို့ရတယ် (LinkedIn)။ တောင်းတဲ့အခါ တိတိကျကျ ပြောပါ — ဘယ် project အကြောင်း ရေးပေးစေချင်လဲ။ ကိုယ်ကလည်း သူများကို recommendation ပေးပါ — networking က အပြန်အလှန်ပဲ (Week 48)။

### Portfolio Pieces
- GitHub profile: pinned repos with READMEs
- Capstone repo: diagram, decisions, failure tests, demo
- Learning posts (weekly rhythm)
- Updated CV + skill-match table

### Commands and Task Cards
```bash
Task: Write the capstone README (diagram, decisions, failure tests, demo link)
Task: Pin your best 3-4 repos and check each README
Task: Update your CV with capstone and new skills
git add . && git commit -m "week 53 portfolio update" && git push
```
- `Task: Write the capstone README (diagram, decisions, failure tests, demo link)` — Capstone repo ရဲ့ README ကို အပြည့်အစုံ ရေးပါ။ Expected result: ဖတ်သူ ၂ မိနစ်အတွင်း နားလည်မယ့် စာမျက်နှာ။ Common failure: install နည်းပဲ ရေးပြီး ဆုံးဖြတ်ချက်/သင်ခန်းစာ မပါတာ — အဲဒါတွေက အမှတ်ရတဲ့ အပိုင်းပဲ။ Secret/IP အသေးစိတ် မထည့်ရ။
- `Task: Pin your best 3-4 repos and check each README` — GitHub profile မှာ pin လုပ်ပြီး README တစ်ခုချင်း စစ်ပါ။ Expected result: profile က ဆိုင်ခန်း သပ်ရပ်နေမယ်။ Common failure: မပြီးသေးတဲ့ repo pin လုပ်ထားတာ — အကောင်းဆုံးတွေပဲ ပြပါ။
- `Task: Update your CV with capstone and new skills` — Week 48 CV ကို capstone ဇာတ်လမ်း, skill အသစ်တွေနဲ့ update လုပ်ပြီး PDF ပြန်ထုတ်ပါ။ Expected result: လက်ရှိ အဆင့်နဲ့ ကိုက်တဲ့ CV။ Common failure: ဟောင်းနေတဲ့ CV ဆက်ပို့နေတာ — တစ်နှစ်စာ တိုးတက်မှု မပါဘဲ ဖြစ်နေမယ်။
- `git add . && git commit -m "week 53 portfolio update" && git push` — Portfolio update တွေကို GitHub တင်တယ်။ Expected output: commit + push အောင်မြင်။ Common failure: secret ပါသွားတာ — push မလုပ်ခင် `git diff` နဲ့ စစ်ပါ။

Real life case — Hiring manager က CV နှစ်ခု ကြည့်တယ် — တစ်ခုက tool စာရင်း, နောက်တစ်ခုက capstone repo link ပါပြီး diagram, failure test ရလဒ်, demo video ပါတယ်။ ဒုတိယတစ်ခုကို interview ခေါ်တယ်။ Portfolio က CV ကို သက်သေ ဖြစ်စေတာ။

---

## Lesson 5 — Guided Lab: Write Your 2028 Plan

ဒီ lab မှာ **2028 plan ကို ရေးမယ်** — အားနည်းချက် မြေပုံ (Module 2), အလုပ်အခြေအနေ, စိတ်ဝင်စားမှုကို အခြေခံပြီး။ Plan က တိတိကျကျ ဖြစ်ရမယ် — "Kubernetes ပိုသင်မယ်" မဟုတ်ဘဲ "သုံးလအတွင်း CKA exam ဖြေမယ်, တစ်ပတ် ၅ နာရီ လေ့ကျင့်မယ်" လိုမျိုး။ တိုင်းလို့ရတဲ့ ပန်းတိုင်မှ လိုက်လို့ရတယ်။

**ဆက်သင်စရာ ရွေးချယ်စရာတွေ** — Advanced Kubernetes (CKA/CKS certification), security နက်နက်နဲနဲ (pentesting အခြေခံ — ကိုယ့် lab မှာပဲ, cloud security), programming (Python/Go — automation နဲ့ tool ရေးဖို့), SRE (reliability, SLO/error budget), platform engineering, data engineering အခြေခံ။ အကုန် တစ်ပြိုင်တည်း မသင်ရ — **အလုပ်/ရည်မှန်းချက်နဲ့ အကိုက်ဆုံး တစ်ခု နှစ်ခုကို ရွေးပါ**။ Certification က အလုပ်ရှာရာမှာ ကူညီတတ်တယ် (CKA, AWS Solutions Architect လို) — ဒါပေမယ့် လက်တွေ့ skill က အခြေခံပဲ, certificate က သက်သေ ထပ်ဆောင်းရုံပဲ။

**အလုပ်နဲ့ ချိတ်ပါ** — အလုပ်ရပြီးသားဆိုရင် အလုပ်ထဲက ပြဿနာတွေက သင်စရာ ဖြစ်လာတယ် (production အတွေ့အကြုံက lab ထက် တန်ဖိုးရှိတယ်)။ အလုပ်မရသေးရင် Week 48 rhythm (တစ်ပတ် application ၅ ခု, post ၁ ခု, practice) ကို ဆက်လုပ်ပြီး skill ကို ဆက်ဖြည့်ပါ။ နှစ်မျိုးလုံးမှာ **တစ်ပတ် သင်ယူချိန် သတ်မှတ်ပြီး ကာကွယ်ထားပါ** — အလုပ်များလာရင် သင်ယူမှုက ပထမဆုံး ပျောက်သွားတတ်တယ်။

**သုံးလ တစ်ခါ ပြန်စစ်ပါ** — plan ကို သုံးလ တစ်ခါ ပြန်ဖတ်ပြီး တိုးတက်မှု တိုင်းပါ, လိုရင် ပြင်ပါ။ Plan က ကျောက်တုံး မဟုတ်ဘူး — အခြေအနေ ပြောင်းရင် plan လည်း ပြောင်းရတယ်။ အရေးကြီးတာက ဦးတည်ချက် ရှိပြီး ပုံမှန် ရွေ့နေဖို့ပဲ။ တစ်နှစ်စာ ဒီ course ကို ပြီးအောင် လုပ်နိုင်ခဲ့တာက သက်သေပဲ — နောက်နှစ်လည်း ဒီလို လုပ်နိုင်တယ်။

**နောက်ဆုံး မှတ်တမ်း commit လုပ်ပါ** — 2028 plan, exam ရလဒ်, အားနည်းချက် မြေပုံကို linux-notes repo ထဲ commit + push လုပ်ပါ။ ဒါက တစ်နှစ်စာ ခရီးရဲ့ နောက်ဆုံး commit ဖြစ်ပြီး နောက်ခရီးရဲ့ ပထမ commit လည်း ဖြစ်တယ်။

### 2028 Plan Template
- Main goal (measurable, with date):
- Why this goal (job / interest):
- Weekly hours protected:
- First 3 months: topics + lab/project
- Certification target (if any):
- Review date (3 months):

### Commands and Task Cards
```bash
Task: Write your 2028 plan using the template (goal, why, hours, first 3 months)
Task: Pick 1-2 focus areas for 2028 (not everything)
Task: Set your weekly rhythm for 2028 (applications/posts/practice or work + learning)
git add . && git commit -m "week 53 final exam and 2028 plan" && git push
```
- `Task: Write your 2028 plan using the template (goal, why, hours, first 3 months)` — Plan ကို တိုင်းလို့ရတဲ့ ပန်းတိုင်, အကြောင်း, တစ်ပတ် နာရီ, ပထမ သုံးလ အစီအစဉ်နဲ့ ရေးပါ။ Expected result: တစ်မျက်နှာ plan, သုံးလ ကြာရင် တိုးတက်မှု တိုင်းလို့ရမယ်။ Common failure: "ပိုတော်လာမယ်" လို တိုင်းမရတဲ့ ပန်းတိုင် — နံပါတ်နဲ့ ရက် ထည့်ပါ။
- `Task: Pick 1-2 focus areas for 2028 (not everything)` — Advanced K8s / security / programming / SRE ထဲက အလုပ်နဲ့ အကိုက်ဆုံး ၁–၂ ခု ရွေးပြီး အကြောင်း ရေးပါ။ Expected result: ရွေးချယ်မှုနဲ့ အကြောင်း ရှင်းရှင်း။ Common failure: အကုန် သင်ချင်တာ — တစ်ခုကို နက်နက်နဲနဲ တတ်တာက အကုန် နည်းနည်း တတ်တာထက် တန်ဖိုးရှိတယ်။
- `Task: Set your weekly rhythm for 2028 (applications/posts/practice or work + learning)` — တစ်ပတ် rhythm ကို သတ်မှတ်ပါ — အလုပ်မရသေးရင် Week 48 rhythm ဆက်, ရပြီးရင် အလုပ် + သင်ယူချိန် ကာကွယ်။ Expected result: calendar မှာ ထည့်လို့ရတဲ့ အချိန်ဇယား။ Common failure: rhythm မသတ်မှတ်ဘဲ "အားတဲ့အချိန် သင်မယ်" — အဲဒီအချိန် ဘယ်တော့မှ မလာဘူး။
- `git add . && git commit -m "week 53 final exam and 2028 plan" && git push` — Exam ရလဒ်, အားနည်းချက် မြေပုံ, 2028 plan ကို linux-notes repo ထဲ commit + push လုပ်တယ်။ Expected output: commit + push အောင်မြင် — တစ်နှစ်စာ ခရီးရဲ့ နောက်ဆုံး commit။ Common failure: secret ပါသွားတာ — push မလုပ်ခင် စစ်ပါ။

Real life case — Plan မရှိဘဲ သင်နေတဲ့သူက tutorial တစ်ခုကနေ နောက်တစ်ခု ခုန်နေပြီး တစ်နှစ်ကြာတော့ ဘာမှ နက်နက်နဲနဲ မတတ်ဘူး။ ပန်းတိုင် တိတိကျကျ ရှိတဲ့သူက သုံးလအတွင်း certification တစ်ခု ရသွားတယ်။ ဦးတည်ချက်က အရှိန်ထက် အရေးကြီးတယ်။

---

## Exam Cases
> Case: နောက်နှစ် ဒီအချိန်မှာ မင်း ဘယ်နေရာ ရောက်ချင်လဲ။ အဲဒီအတွက် ဘာတွေ လိုမလဲ။

တိတိကျကျ ဖြေပါ — ဘယ် role/အဆင့်, ဘာ skill/certification, ဘယ် project သက်သေ။ အဲဒီနေရာ ရောက်ဖို့ လိုတာတွေကို နောက်ပြန် စီပါ: သုံးလ အဆင့်တွေ, တစ်ပတ် နာရီ, အားနည်းချက် ဖြည့်ဖို့ အစီအစဉ်။ အတားအဆီး ဖြစ်နိုင်တာနဲ့ ကျော်လွှားနည်းကိုပါ ထည့်ပါ။

> Case: production site က ည ၂ နာရီမှာ ကျသွားတယ်, မင်းက on-call။ အစဉ်လိုက် ဘာလုပ်မလဲ။

လက္ခဏာ အတည်ပြု (monitoring/alert, user ထိခိုက်မှု), အလွှာလိုက် စစ် (DNS/LB/app/DB), log/metric တိုင်း, အသေးဆုံး ပြင်ဆင်မှု (rollback အပါအဝင်), ပြန်စစ်, မှတ်တမ်းနဲ့ postmortem ရေးဖို့ စဉ်းစားပါ။ ဆက်သွယ်ရမယ့်သူနဲ့ user ကို အသိပေးဖို့ကိုပါ ပါပါစေ။

> Case: company တစ်ခုက မင်းကို junior DevOps အဖြစ် ခန့်ပြီး ပထမ အပတ်မှာ "ငါတို့ စနစ်ကို ကြည့်ပြီး အကြံပေးပါ" လို့ ပြောတယ်။ ဘာတွေ စစ်ပြီး ဘယ်လို အကြံပေးမလဲ။

Audit ပုံစံနဲ့ စဉ်းစားပါ — architecture diagram ဆွဲ, SPOF ရှာ, security audit (port, key, 2FA, update), backup/restore စစ်, monitoring/alert ရှိလား, cost ကြည့်။ အကြံကို အရေးကြီးစဉ် စီပြီး အသေးဆုံး အကျိုးအများဆုံး ပြင်ဆင်မှုက စပါ။ အကုန် ပြန်ဆောက်ဖို့ အကြံမပေးရ — ရှိတာကို နားလည်ပြီး တဖြည်းဖြည်း ပြင်ပါ။

---

## Practice Tasks
- Case ဖြေတဲ့ ပထမအဆင့် (hint: လက္ခဏာ အတည်ပြု)
- K8s pod ပြဿနာ စစ်တဲ့ command နှစ်ခုထဲက တစ်ခု (hint: Events ကြည့်)
- တစ်ခုတည်းရှိပြီး ကျရင် အကုန်ကျတဲ့ နေရာ (အတို) (hint: single point of failure)
- သက်သေ စုစည်းမှုကို ခေါ်တဲ့ စကားလုံး (hint: CV ကို သက်သေ ဖြစ်စေ)
- Notes ထဲ secret ရှာတဲ့ command အစ (hint: folder တစ်ခုလုံး ရှာ)
- အားနည်းချက် စာရင်းကို ခေါ်တဲ့ စကားလုံး (hint: အမျိုးအစား အလိုက်)
- နောက်ဆုံး မှတ်တမ်း GitHub တင်တဲ့ command (hint: add + commit ပြီးမှ)

## Review Questions
- Production case ဖြေတဲ့ မှန်တဲ့ အစဉ်က?
- 502 Bad Gateway ဆိုတာ များသောအားဖြင့်?
- Interview မှာ မသိတဲ့ မေးခွန်း မေးရင်?
- Pod CrashLoopBackOff ဆိုရင် ပထမဆုံး ကြည့်ရမှာက?
- Design case မှာ အဖြေကောင်းရဲ့ ပုံစံက?
- Secret ကို GitHub public တင်မိရင် ပထမဆုံး လုပ်ရမှာက?
- Notes repo ကို သပ်ရပ်အောင် လုပ်တဲ့အခါ အရေးအကြီးဆုံးက?
- မေ့သွားတဲ့ skill တွေအတွက် အရေးကြီးတာက?
- Portfolio ရဲ့ အဓိက အလုပ်က?
- Capstone README မှာ အမှတ်ရတဲ့ အပိုင်းက?
- 2028 plan ကောင်းရဲ့ လက္ခဏာက?
- ဆက်သင်စရာကို ဘယ်လို ရွေးမလဲ?

---

## Cheat Sheet
```bash
confirm → layers → measure → smallest fix → verify   # case ဖြေတဲ့ ပုံစံ
kubectl describe pod / kubectl logs   # K8s ပြဿနာ ရှာ
dig / ss -tlnp / curl -I   # network အလွှာလိုက် စစ်
uptime / top / df -h / journalctl   # Linux ပြဿနာ ရှာ
grep -r "secret" notes/   # secret စစ်ဆေးမှု
git log --oneline   # တစ်နှစ်စာ မှတ်တမ်း
git push   # နောက်ဆုံး commit တင်
```
- စဉ်းစားပုံက အမှတ် — လက္ခဏာ အတည်ပြု, အလွှာလိုက် စစ်, တိုင်း, အသေးဆုံး ပြင်, ပြန်စစ်
- မသိတာကို ရိုးသားစွာ ပြောပြီး ရှာနည်း ရှင်းပြပါ
- Portfolio = သက်သေ — capstone README က အရေးအကြီးဆုံး စာမျက်နှာ
- 2028: တိုင်းလို့ရတဲ့ ပန်းတိုင်, focus ၁–၂ ခု, weekly rhythm ကာကွယ်ထား

## Deep Theory — Go Deeper This Week

ဒီအပတ် lesson ကို တိမ်တိမ်လေး မထားဘဲ အတွင်းထဲထိ နားလည်ချင်ရင် Library က Deep Theory note တွေကို ဆက်ဖတ်ပါ — ဆရာ Thet Khine နဲ့ Harry Yan တို့ရဲ့ theory/real-life အတွေ့အကြုံတွေကို အခြေခံထားတယ်။

- **[Learning How to Learn — From Shallow to Deep](#/deep/learning-how-to-learn)** — 'ငါ မသိသေးဘူး' လို့ သိလာတာက ဆုတ်ယုတ်တာ မဟုတ်ဘူး — competence stage တက်လာတာပါ။ Cognitive load ကို စီမံပြီး deliberate practice လုပ်ရင် နက်ရှိုင်းမှုက စုပုံလာတယ်။
