# Containers and Kubernetes — There Is No Magic

**Deep Theory · Related weeks: 15, 29, 33, 34, 37, 40 · Teacher: Harry Yan**

Docker command တွေ ရိုက်တတ်ရုံနဲ့ container ကို နားလည်ပြီလို့ မဆိုနိုင်ဘူး။ `docker run` ရိုက်လိုက်ရင် အထဲမှာ ဘာဖြစ်သွားလဲ၊ Kubernetes က Pod တစ်ခုသေရင် ဘာလို့ အသစ်ပြန်ပေါ်လာလဲ၊ service mesh က ဘာလို့ latency ထပ်တိုးစေလဲ — ဒါတွေကို mechanism အဆင့်ထိ ဆင်းကြည့်မှ production မှာ ပြဿနာတက်တဲ့အခါ ခန့်မှန်းနေရတာမျိုး မဖြစ်တော့ဘူး။

ဒီ note ရဲ့ အဓိက အတွေးတစ်ခုတည်းက ဒါပဲ — container ဆိုတာ မှော်အတတ်မဟုတ်ဘူး၊ Linux kernel ရဲ့ feature အနည်းငယ်ကို ထုပ်ပိုးထားတဲ့ process တစ်ခုပဲ။ Kubernetes ဆိုတာလည်း မှော်မဟုတ်ဘူး၊ desired state နဲ့ actual state ကို အမြဲနှိုင်းပြီး ကွာဟချက်ကို ပြင်ပေးနေတဲ့ control loop တွေရဲ့ စုစည်းမှုပဲ။ ဒီနှစ်ချက်ကို တကယ်မြင်သွားရင် tool အသစ်တွေ ပေါ်လာတိုင်းလည်း မကြောက်တော့ဘူး — အောက်က mechanism က အတူတူပဲမို့လို့။

Harry Yan က ဒီအကြောင်းကို အလွှာချပြီး ရှင်းပြတဲ့ ပုံစံနဲ့ ရေးထားတယ်။ သူ့ရဲ့ တိုတိုနဲ့ မှတ်ရလွယ်တဲ့ စကားတစ်ခွန်းက — "There is no magic." (Harry Yan) ဆိုတာပဲ။ အောက်က အပိုင်းတွေက သူ့ article တွေကို ကိုယ့်စကားနဲ့ ပြန်ရှင်းထားတာ ဖြစ်ပြီး မူရင်းတွေကို Sources မှာ link ပေးထားတယ်။

---

## A Container Is Just a Process

VM တစ်ခုဆိုရင် hypervisor ပေါ်မှာ guest OS တစ်ခုလုံး (kernel အပါအဝင်) run နေတာ။ Container ကတော့ အဲဒီလို မဟုတ်ဘူး — host ရဲ့ kernel ကိုပဲ အားလုံး မျှသုံးပြီး process တစ်ခုကို "ကိုယ့်ကမ္ဘာသီးသန့် ရှိသလို" ထင်အောင် လိမ်ထားတာ။ အဲဒီအလိမ်ကို လုပ်ပေးတာက အစိတ်အပိုင်း သုံးခုပဲ။

- **Namespaces** — process မြင်ရတဲ့ မြင်ကွင်းကို ကန့်သတ်တာ။ PID namespace ကြောင့် container ထဲမှာ ကိုယ့် process က PID 1 လို့ မြင်ရပေမယ့် host ပေါ်မှာတော့ PID 48213 လို နံပါတ်ကြီး ဖြစ်နေတယ်။ Network namespace ကြောင့် ကိုယ်ပိုင် IP၊ ကိုယ်ပိုင် port space ရတယ် — container နှစ်ခုလုံး port 80 သုံးလို့ရတာ ဒါကြောင့်။ Mount namespace က filesystem မြင်ကွင်းကို ခွဲတယ်၊ UTS namespace က hostname ကို ခွဲတယ်။
- **cgroups** — process သုံးခွင့်ရှိတဲ့ resource ကို ကန့်သတ်တာ။ Memory limit 512MB ပေးထားရင် ကျော်သွားတာနဲ့ kernel ရဲ့ OOM killer က အဲဒီ container ထဲက process ကိုပဲ သတ်ပစ်တယ်၊ host တစ်ခုလုံး မသေဘူး။ CPU limit ကလည်း အလားတူပဲ — quota ကုန်ရင် throttle လုပ်ခံရပြီး နှေးသွားတယ်၊ သေတော့ မသေဘူး။
- **rootfs** — process ရဲ့ `/` လို့ ထင်တဲ့ directory tree။ Image ထဲမှာ ပါတဲ့ file တွေက ဒီ tree ထဲမှာ ရှိနေတာ။ `chroot`/`pivot_root` ဆိုတဲ့ ရှေးဟောင်း mechanism ကို အခြေခံထားတယ်။

ဒါကို လက်တွေ့ စစ်လို့ရတယ်။ Lab server မှာ container တစ်ခု run ပြီး host ဘက်က `ps aux` ရိုက်ကြည့်ရင် အဲဒီ process ကို host ရဲ့ process စာရင်းထဲမှာ ပုံမှန် process တစ်ခုအနေနဲ့ မြင်ရမယ်။ Container ထဲက `ps aux` ကတော့ process အနည်းငယ်ပဲ ပြမယ်။ Process က တစ်ခုတည်း၊ မြင်ကွင်းက နှစ်မျိုး — ဒါပဲ container ရဲ့ လျှို့ဝှက်ချက်က။

ဒီ mechanism ကနေ အရေးကြီးတဲ့ အကျိုးဆက်တွေ ထွက်လာတယ်။ Kernel က မျှသုံးနေတာမို့ container ထဲက kernel bug တစ်ခုက host တစ်ခုလုံးကို ထိခိုက်နိုင်တယ် — VM လောက် isolation မခိုင်ဘူး။ Linux container ကို Windows ပေါ်မှာ တိုက်ရိုက် run လို့မရတာလည်း ဒါကြောင့်ပဲ၊ Linux kernel လိုအပ်လို့။ နောက်ပြီး container စတာက VM စတာထက် အများကြီး မြန်တယ် — OS boot လုပ်စရာ မလိုဘဲ process တစ်ခုစရုံပဲမို့လို့ millisecond အဆင့်နဲ့ ပြီးတယ်။

ဥပမာ — ကိုယ့် VPN panel ကို container နဲ့ run ထားတယ်ဆိုပါစို့။ Panel က နှေးနေတယ်လို့ user တွေ ပြောလာရင် "container ကြောင့် နှေးတာ" လို့ ယေဘုယျ မပြောဘဲ ခွဲကြည့်ရမယ်။ cgroup CPU quota ကုန်လို့ throttle ဖြစ်နေတာလား၊ memory limit နီးကပ်လို့ GC ခဏခဏ run နေတာလား၊ ဒါမှမဟုတ် process ကိုယ်တိုင်က CPU စားနေတာလား။ Mechanism သိရင် မေးခွန်းက တိကျသွားတယ်။

---

## Image Layers and Copy-on-Write

Container image ဆိုတာ file တစ်ခုတည်း မဟုတ်ဘူး — layer တွေ ထပ်ထားတဲ့ stack တစ်ခု။ Dockerfile ရဲ့ instruction တစ်ကြောင်းချင်းစီ (များသောအားဖြင့်) က layer တစ်ခု ဖြစ်လာတယ်။ Base OS layer၊ package install လုပ်တဲ့ layer၊ ကိုယ့် code copy လုပ်တဲ့ layer စသဖြင့်။

Layer တွေက **read-only** ဖြစ်ပြီး content နဲ့ hash လုပ်ထားတယ်။ ဒါကြောင့် image နှစ်ခုက base layer တူရင် disk ပေါ်မှာ တစ်ခုတည်း သိမ်းပြီး မျှသုံးတယ် — pull လုပ်တဲ့အခါလည်း ရှိပြီးသား layer ကို ပြန် download မလုပ်ဘူး။ Container run တဲ့အခါ အပေါ်ဆုံးမှာ writable layer ပါးပါးလေး တစ်ခု ထပ်တင်တယ်။ Process က file တစ်ခု ပြင်ချင်ရင် read-only layer က file ကို writable layer ဆီ အရင် copy လုပ်ပြီးမှ ပြင်တယ် — ဒါကို **copy-on-write (CoW)** လို့ ခေါ်တယ်။ Container ဖျက်လိုက်ရင် writable layer လည်း ပျောက်သွားတယ်၊ ဒါကြောင့် container ထဲမှာ ရေးထားတဲ့ data က အမြဲတမ်း မခံတာ — volume သီးသန့် လိုတာ ဒါကြောင့်ပဲ။

ဒီ structure ကနေ လက်တွေ့ စည်းကမ်းတွေ ထွက်လာတယ်။

- **Cache-friendly ordering** — မပြောင်းလဲတဲ့ အရာတွေကို အရင်ထား၊ ခဏခဏ ပြောင်းတဲ့ code ကို နောက်ဆုံးမှ copy လုပ်ပါ။ Code တစ်ကြောင်း ပြင်တိုင်း package install layer တစ်ခုလုံး ပြန် build လုပ်နေရရင် Dockerfile အစီအစဉ် မှားနေတာ။
- **Multi-stage build** — build လုပ်ဖို့ လိုတဲ့ compiler၊ SDK တွေကို final image ထဲ မထည့်ပါနဲ့။ Image သေးသွားရုံမက attack surface လည်း နည်းသွားတယ်။
- **Pin by digest** — `nginx:latest` ဆိုတာ နာမည်ပဲ၊ မနက်ဖြန် တခြား content ကို ညွှန်းနေနိုင်တယ်။ Production မှာ digest (`@sha256:...`) နဲ့ pin လုပ်ထားရင် run နေတာ အတိအကျ ဘာလဲ သေချာတယ်။
- **Promote, don't rebuild** — staging မှာ test လုပ်ပြီးသား image ကိုပဲ production ကို ပို့ပါ။ Environment အလိုက် ပြန် build လုပ်ရင် test လုပ်ခဲ့တာနဲ့ run နေတာ မတူတော့ဘူး။

ဥပမာ — image size 1.2GB ဖြစ်နေလို့ deploy နှေးနေတယ်ဆိုပါစို့။ အကြောင်းရင်းက များသောအားဖြင့် build tool တွေ၊ cache တွေ၊ မလိုတဲ့ package တွေ final layer တွေထဲ ပါသွားလို့ပဲ။ Multi-stage ခွဲလိုက်တာနဲ့ 80MB လောက်ထိ ကျသွားတတ်တယ်။ ဒါက "optimization trick" မဟုတ်ဘူး၊ layer mechanism ကို နားလည်လို့ ရလာတဲ့ အဖြေပဲ။

---

## PID 1, Signals and Graceful Shutdown

Container ထဲမှာ ပထမဆုံး စတဲ့ process က PID 1 ဖြစ်တယ်။ Host ပေါ်မှာ PID 1 က systemd ဖြစ်ပြီး သူ့မှာ အထူးတာဝန် နှစ်ခု ရှိတယ် — signal တွေကို မှန်မှန် လက်ခံဖို့နဲ့ parent သေသွားတဲ့ orphan process တွေရဲ့ exit status ကို ကောက်ယူ (reap) ပေးဖို့။ Container ထဲက ကိုယ့် app က PID 1 ဖြစ်သွားရင် ဒီတာဝန်တွေက သူ့အပေါ် ကျလာတယ်၊ ဒါပေမယ့် app အများစုက ဒါအတွက် ရေးထားတာ မဟုတ်ဘူး။

ပြဿနာ နှစ်မျိုး ဖြစ်တတ်တယ်။

- **Signal မရောက်တာ** — Dockerfile မှာ `CMD python app.py` လို့ shell form နဲ့ ရေးရင် PID 1 က shell ဖြစ်သွားပြီး `docker stop` က ပို့တဲ့ SIGTERM က shell ဆီပဲ ရောက်တယ်၊ app ဆီ မရောက်ဘူး။ 10 စက္ကန့် စောင့်ပြီးမှ SIGKILL နဲ့ အတင်းသတ်ခံရတယ် — connection တွေ ချက်ချင်းပြတ်၊ data တစ်ဝက်တစ်ပျက် ဖြစ်နိုင်တယ်။ Exec form `CMD ["python", "app.py"]` သုံးရင် app က PID 1 တိုက်ရိုက် ဖြစ်ပြီး signal ရတယ်။
- **Zombie တွေ စုလာတာ** — app က child process တွေ ဖန်တီးပြီး exit status မကောက်ရင် zombie တွေ စုလာတယ်။ PID 1 က reap မလုပ်ပေးရင် ဒါတွေ ပျောက်မသွားဘူး။

ဖြေရှင်းနည်းက **init process** ပါးပါးလေး တစ်ခုကို PID 1 နေရာမှာ ထားတာ — `tini` လိုမျိုး၊ ဒါမှမဟုတ် Docker ရဲ့ `--init` flag။ သူက signal ကို app ဆီ forward လုပ်ပေးပြီး zombie တွေကို reap လုပ်ပေးတယ်။ Kubernetes မှာလည်း အလားတူပဲ — Pod ရပ်တဲ့အခါ SIGTERM အရင်ပို့ပြီး grace period စောင့်တယ်၊ app က signal ကို လျစ်လျူရှုရင် SIGKILL လာမယ်။

ဥပမာ — deploy လုပ်တိုင်း user connection တွေ ရုတ်တရက် ပြတ်တယ်ဆိုပါစို့။ အကြောင်းရင်းက load balancer မဟုတ်ဘဲ app က SIGTERM ကို မကိုင်တွယ်လို့ grace period ကုန်မှ အတင်းသတ်ခံရတာ ဖြစ်နိုင်တယ်။ Graceful shutdown ဆိုတာ feature တစ်ခု မဟုတ်ဘူး၊ PID 1 mechanism ရဲ့ တောင်းဆိုချက်ပဲ။

---

## Security Boundaries: Capabilities and Seccomp

Container က process တစ်ခုပဲ ဖြစ်နေသေးတာမို့ သူ့ရဲ့ လုံခြုံရေးက "process ကို kernel ဆီ ဘာတွေ တောင်းခွင့်ပေးမလဲ" ဆိုတဲ့ မေးခွန်းပဲ ဖြစ်တယ်။ အလွှာ သုံးခု ရှိတယ်။

- **Capabilities** — root ရဲ့ အခွင့်အရေးအားလုံးကို တစ်ခုတည်း မပေးဘဲ အပိုင်းပိုင်း ခွဲထားတာ။ ဥပမာ `NET_ADMIN` က network interface ပြင်ခွင့်၊ `SYS_TIME` က system clock ပြင်ခွင့်။ Container တွေက default အနေနဲ့ capability အနည်းငယ်ပဲ ရတယ်။ `--privileged` flag ကတော့ အကုန်လုံး ဖွင့်ပေးလိုက်တာ — host ကို လက်လှမ်းမီသလောက် ဖြစ်သွားလို့ production မှာ မသုံးသင့်ဘူး။
- **Seccomp** — process က ခေါ်ခွင့်ရှိတဲ့ **syscall** တွေကို စစ်ထုတ်တာ။ App တစ်ခုက ပုံမှန်အားဖြင့် syscall ရာချီထဲက အနည်းငယ်ပဲ သုံးတယ်။ မလိုတဲ့ syscall တွေ (ဥပမာ kernel module တင်တဲ့ `init_module`) ကို ပိတ်ထားရင် attacker က app ကို ထိန်းချုပ်မိရင်တောင် kernel ဆီ တက်လှမ်းဖို့ လမ်းနည်းသွားတယ်။
- **SELinux / AppArmor** — file နဲ့ resource တွေကို ဘယ် process က ဘယ်လို ထိခွင့်ရှိလဲ ဆိုတဲ့ policy။ Seccomp က "ဘယ် syscall ခေါ်ခွင့်ရှိလဲ"၊ ဒါတွေက "ဘယ် file ကို ထိခွင့်ရှိလဲ" — မေးခွန်း မတူဘူး။

နောက်ပြီး အခြေခံ စည်းကမ်းတွေ — container ကို **non-root user** နဲ့ run ပါ၊ filesystem ကို **read-only** ထားပြီး ရေးဖို့လိုတဲ့ နေရာကိုပဲ volume ပေးပါ၊ **secret ကို image ထဲ လုံးဝ မထည့်ပါနဲ့** (layer history ထဲမှာ ကျန်နေပြီး image ရသူတိုင်း ထုတ်ကြည့်လို့ရတယ်)၊ image ကို build တဲ့အချိန်ရော run နေတုန်းပါ **CVE scan** လုပ်ပါ။

ဥပမာ — VPN service က network interface ဖန်တီးဖို့ လိုတယ်ဆိုပါစို့။ လွယ်တဲ့နည်းက `--privileged` ပေးလိုက်တာ၊ မှန်တဲ့နည်းက လိုအပ်တဲ့ capability (`NET_ADMIN` လိုမျိုး) ကိုပဲ တိတိကျကျ ပေးတာ။ ကွာခြားချက်က attacker တစ်ယောက် အဲဒီ container ကို ရသွားရင် host တစ်ခုလုံး ရသွားမလား၊ ကန့်သတ်ထားတဲ့ အခွင့်အရေးပဲ ရမလား ဆိုတာပဲ။

---

## Why Kubernetes Exists: The Reconciliation Loop

Container တစ်ခုကို လက်နဲ့ run တာက လွယ်တယ်။ ဒါပေမယ့် server အများကြီးပေါ်မှာ container ရာချီကို run ရ၊ သေရင် ပြန်စ၊ traffic များရင် အရေအတွက် တိုး၊ version အသစ် တင်ရင် တစ်ခုချင်း အစားထိုး၊ ဘယ် container က ဘယ် server ပေါ်မှာ ရှိလဲ မှတ်ထား — ဒါတွေကို လူက လက်နဲ့ လိုက်လုပ်နေရင် မဖြစ်နိုင်တော့ဘူး။ **Orchestration** ဆိုတာ ဒီအလုပ်တွေကို software ကို လွှဲပေးတာပဲ။

Kubernetes ရဲ့ အမြစ်က Google ရဲ့ အတွင်းပိုင်း system တွေဖြစ်တဲ့ **Borg** နဲ့ Omega ဆီက လာတယ်။ Google က server သိန်းချီကို နှစ်ပေါင်းများစွာ ဒီလိုပဲ စီမံခဲ့ပြီး အဲဒီအတွေ့အကြုံကို ပြန်ထုတ်ပေးထားတာ Kubernetes ပဲ။ ဒါကြောင့် သူ့ရဲ့ design က "server အများကြီး၊ failure က ပုံမှန်" ဆိုတဲ့ ယူဆချက်ပေါ်မှာ တည်ထားတယ်။

အဓိက အတွေးက **declarative + reconciliation** ပဲ။ Imperative ပုံစံက "container ၃ ခု စပါ" လို့ အမိန့်ပေးတာ။ Declarative ပုံစံက "replica ၃ ခု ရှိနေရမယ်" လို့ **desired state** ကို ကြေညာတာ။ ပြီးရင် **controller** ဆိုတဲ့ loop က အမြဲ လည်နေတယ် — actual state ကို ကြည့်၊ desired နဲ့ နှိုင်း၊ ကွာရင် ပြင်။ Pod တစ်ခု သေသွားရင် actual က ၂ ခု ဖြစ်သွားလို့ controller က အသစ်တစ်ခု ဖန်တီးတယ်။ ဘယ်သူကမှ "ပြန်စပါ" လို့ အမိန့် မပေးခဲ့ဘူး — ကွာဟချက်ကို မြင်ပြီး loop က ပြင်လိုက်တာပဲ။

ဒီပုံစံက Terraform နဲ့ GitOps မှာလည်း အတူတူပဲ ပေါ်လာတယ် — desired state ကို code ထဲမှာ ကြေညာ၊ system က actual ကို အဲဒီအတိုင်း ဖြစ်အောင် အမြဲ ပြင်နေစေ။ Tool မတူပေမယ့် အတွေးက တစ်ခုတည်း။

သတိထားရမှာက Kubernetes က အမြဲ မလိုဘူး ဆိုတာပဲ။ Server တစ်လုံး၊ service အနည်းငယ်ဆိုရင် Docker Compose ဒါမှမဟုတ် systemd က ပိုရိုးရှင်းပြီး ပိုယုံကြည်ရတယ်။ Kubernetes ရဲ့ တန်ဖိုးက scale နဲ့ failure handling လိုအပ်လာမှ ပေါ်တာ။ "ဘာလို့ ဒီ tool ရှိတာလဲ" ကို သိရင် "ငါ့အတွက် လိုလား" ကို ကိုယ်တိုင် ဆုံးဖြတ်နိုင်တယ် — ဒါက Harry ရဲ့ history ကနေ သင်ယူတဲ့ ပုံစံပဲ။

---

## From Sidecar to eBPF: The Service Mesh Evolution

Microservice တွေ များလာတဲ့အခါ service အချင်းချင်း ပြောဆိုမှုမှာ လိုအပ်ချက်တွေ ထပ်လာတယ် — retry၊ timeout၊ circuit breaker၊ mTLS encryption၊ traffic ခွဲဝေမှု။ ဒါတွေကို service တိုင်းရဲ့ code ထဲ ထည့်ရေးရင် language တိုင်း၊ team တိုင်းမှာ ထပ်ခါထပ်ခါ ရေးရတယ်။

အဆင့်ဆင့် ပြောင်းလဲလာပုံက ဒီလိုပဲ။

- **Library** — ပထမဆုံး ကြိုးစားမှုက shared library အနေနဲ့ ထည့်တာ။ ပြဿနာက library update လုပ်ချင်ရင် service အားလုံး ပြန် deploy လုပ်ရတယ်၊ language မတူရင် library လည်း မတူဘူး။
- **Sidecar proxy** — service ဘေးမှာ proxy process တစ်ခု တွဲထားပြီး traffic အားလုံး သူ့ဆီက ဖြတ်ခိုင်းတာ (iptables နဲ့ လမ်းကြောင်းလွှဲတယ်)။ Code မပြင်ရဘဲ policy ပြောင်းလို့ရတယ်။ ဒါပေမယ့် **mesh tax** ရှိတယ် — request တိုင်းက proxy နှစ်ခု (ထွက်ဘက်၊ ဝင်ဘက်) ကို ဖြတ်ရလို့ latency millisecond အနည်းငယ် တိုးတယ်၊ CPU/memory လည်း Pod တိုင်းမှာ ထပ်ကုန်တယ်။ Service ရာချီဆိုရင် ဒီ tax က မသေးဘူး။
- **eBPF** — packet ကို user space proxy ဆီ မပို့ဘဲ kernel ထဲမှာပဲ လမ်းကြောင်းပြင်တာ။ ပိုမြန်တယ်၊ resource နည်းတယ်။ ဒါပေမယ့် L7 အဆင့် အလုပ် (HTTP header ကြည့်တာ၊ TLS terminate လုပ်တာ) က kernel ထဲမှာ လုပ်ဖို့ မသင့်တော်ဘူး — ဒါကြောင့် အနာဂတ်က hybrid ဖြစ်ဖို့များတယ်၊ L4 ကို eBPF၊ L7 ကို proxy။

သင်ခန်းစာက mesh ကို "ခေတ်မီလို့" မတင်ဖို့ပဲ။ Service အနည်းငယ်ပဲ ရှိရင် mesh tax က အကျိုးထက် ကြီးနိုင်တယ်။ နံပါတ်နဲ့ တွက်ကြည့်ပြီးမှ ဆုံးဖြတ်ရမယ် — latency budget ဘယ်လောက်ရှိလဲ၊ proxy က ဘယ်လောက် စားမလဲ။

### Reading a Container Problem by Layer

Production မှာ container ပြဿနာ တက်လာရင် အလွှာအလိုက် ခွဲစစ်တဲ့ အလေ့အကျင့်က အသုံးဝင်တယ်။

| Symptom | Layer to check first | Example question |
|---|---|---|
| Container ခဏခဏ restart ဖြစ်နေတယ် | Process / PID 1 | Exit code က ဘာလဲ၊ OOM kill ခံရတာလား |
| Response နှေးတယ်၊ CPU က မပြည့်ဘူး | cgroups | CPU quota ကြောင့် throttle ဖြစ်နေတာလား |
| Deploy လုပ်တိုင်း connection ပြတ်တယ် | Signals | SIGTERM က app ဆီ တကယ်ရောက်ရဲ့လား |
| Image pull က အရမ်းကြာတယ် | Image layers | Layer size နဲ့ cache အစီအစဉ် မှန်ရဲ့လား |
| Pod က Pending မှာ ကျန်နေတယ် | Kubernetes scheduler | Resource request က node capacity ထက် ကြီးနေတာလား |
| Service အချင်းချင်း ခေါ်တာ နှေးတယ် | Mesh / network | Sidecar tax လား၊ တကယ့် downstream latency လား |

ဒီဇယားရဲ့ အချက်က tool command မဟုတ်ဘူး — ပြဿနာကို အလွှာခွဲပြီး မေးခွန်းတိတိကျကျ မေးတတ်တဲ့ အလေ့အကျင့်ပဲ။ အဲဒါက mechanism နားလည်မှုရဲ့ လက်တွေ့ အသီးအပွင့်ပဲ။

---

## How the Teachers Think

Harry Yan ရဲ့ စဉ်းစားပုံက အလွှာချဆင်းတာပဲ။ Container လို့ ပြောရင် သူက Docker command မှာ မရပ်ဘဲ namespace၊ cgroup၊ rootfs၊ PID 1 အထိ ဆင်းတယ်။ Kubernetes လို့ ပြောရင် YAML မှာ မရပ်ဘဲ Borg သမိုင်းနဲ့ reconciliation loop အထိ ပြန်သွားတယ်။ ဒါက tool ကို မှတ်တာမဟုတ်ဘဲ mechanism ကို နားလည်တာ ဖြစ်လို့ tool ပြောင်းသွားလည်း အသိက ကျန်နေတယ်။

ဒုတိယ အလေ့အကျင့်က **နံပါတ်နဲ့ ဈေးဖြတ်တာ**ပဲ။ Mesh ကောင်းတယ်လို့ မပြောဘဲ latency tax က millisecond ဘယ်လောက်၊ CPU millicore ဘယ်လောက်လို့ တွက်ပြတယ်။ တတိယက **history က design ကို ရှင်းပြတယ်** ဆိုတာပဲ — library ကနေ sidecar၊ sidecar ကနေ eBPF ဘာလို့ ပြောင်းလာလဲ သိရင် လက်ရှိ tool ရဲ့ အားနည်းချက်ကိုပါ မြင်ရတယ်။

William အတွက် ဒီပုံစံက အထူးသင့်တော်တယ်။ VPN လုပ်ငန်းမှာ traffic လမ်းကြောင်း၊ latency၊ process behavior တွေက နေ့တိုင်း ထိတွေ့နေရတဲ့ အရာတွေမို့လို့ container/Kubernetes သီအိုရီက စာအုပ်ထဲက အရာမဟုတ်ဘဲ ကိုယ့်အလုပ်နဲ့ တိုက်ရိုက် ဆက်နေတယ်။

---

## Real-Life Case

Sanitized ဥပမာတစ်ခု စဉ်းစားကြည့်ပါ။ Team တစ်ခုက panel service ကို container နဲ့ run ထားတယ်။ Deploy လုပ်တိုင်းမှာ user တွေ connection ပြတ်တယ်လို့ တိုင်တယ်၊ ဒါပေမယ့် log မှာ error မရှိဘူး။ စစ်ကြည့်တော့ Dockerfile က shell form CMD သုံးထားလို့ SIGTERM က app ဆီ မရောက်ဘူး၊ grace period ကုန်မှ SIGKILL နဲ့ သတ်ခံရပြီး connection အားလုံး ရုတ်တရက် ပြတ်တာ ဖြစ်နေတယ်။ Exec form ပြောင်းပြီး app မှာ graceful shutdown ထည့်လိုက်တာနဲ့ ပြဿနာ ပျောက်သွားတယ်။

နောက်ထပ် ဖြစ်ရပ်တစ်ခုက secret ကို Dockerfile ထဲမှာ ENV အနေနဲ့ ထည့်ပြီး build လုပ်မိတာ။ နောက်မှ ဖျက်လိုက်ပေမယ့် အဟောင်း layer ထဲမှာ ကျန်နေတုန်းပဲ၊ image ကို ရသူတိုင်း ထုတ်ကြည့်လို့ရတယ်။ ဒါကြောင့် secret ပေါက်သွားရင် layer ကို ပြင်ရုံနဲ့ မလုံလောက်ဘူး — secret ကိုယ်တိုင်ကို rotate လုပ်ရတယ်။ Layer mechanism ကို နားလည်မှ ဒီဆုံးဖြတ်ချက်က ထွက်လာတာ။

Harry ကိုယ်တိုင် ကြုံခဲ့တဲ့ ဥပမာတစ်ခုကတော့ Kubernetes secret တွေကို polling နဲ့ sync လုပ်နေရတဲ့ toil ပဲ။ သူက အဲဒါကို event-driven operator တစ်ခုအဖြစ် ပြန်ရေးခဲ့တယ် — ပြဿနာကို လက်နဲ့ လိုက်ဖြေရှင်းနေတာထက် mechanism ကို ပြောင်းပစ်တာ။ ဒါလည်း reconciliation အတွေးအခေါ်ရဲ့ လက်တွေ့ အသုံးချမှုပဲ။

---

## Try This

1. **Lab server မှာ container ကို host ဘက်က ကြည့်ပါ** — `docker run -d --name demo nginx` ပြီးရင် host မှာ `ps aux | grep nginx` နဲ့ container ထဲမှာ `docker exec demo ps aux` နှိုင်းကြည့်ပါ။ PID နှစ်မျိုး မြင်ရတာကို ကိုယ့်စကားနဲ့ note ရေးပါ။ (Production မှာ မလုပ်ပါနဲ့။)
2. **Layer cache ကို စမ်းပါ** — Dockerfile သေးသေးလေးတစ်ခု ရေးပြီး build လုပ်ပါ၊ code တစ်ကြောင်း ပြင်ပြီး ပြန် build လုပ်ပါ။ ဘယ် layer တွေ cache ထိပြီး ဘယ်ဟာတွေ ပြန်လုပ်ရလဲ မှတ်ပါ။ ပြီးရင် instruction အစီအစဉ်ကို ပြောင်းပြီး ကွာခြားချက်ကို နှိုင်းပါ။
3. **SIGTERM စမ်းသပ်ပါ** — shell form CMD နဲ့ container တစ်ခု run ပြီး `docker stop` လုပ်ကြည့်ပါ၊ ရပ်ဖို့ ဘယ်လောက်ကြာလဲ တိုင်းပါ။ Exec form ပြောင်းပြီး ထပ်တိုင်းပါ။ ကွာခြားချက်ကို ရှင်းပြနိုင်ရင် PID 1 ကို နားလည်ပြီ။

---

## Sources

ဒီ note က အောက်ပါ Harry Yan ရဲ့ article တွေကို အခြေခံပြီး ကိုယ့်စကားနဲ့ ပြန်ရေးထားတာ ဖြစ်တယ်။ မူရင်းတွေကို ဖတ်ဖို့ တိုက်တွန်းပါတယ်။

- Harry Yan — [Every developer should learn Docker (article 16)](https://harryyan.uk/article16.html)
- Harry Yan — [What is a container (article 62)](https://harryyan.uk/article62.html)
- Harry Yan — [Docker anti-patterns (article 55)](https://harryyan.uk/article55.html)
- Harry Yan — [Time for developers to learn Kubernetes? (article 18)](https://harryyan.uk/article18.html)
- Harry Yan — [Seccomp (article 60)](https://harryyan.uk/article60.html)
- Harry Yan — [eBPF-powered mesh (article 54)](https://harryyan.uk/article54.html)
