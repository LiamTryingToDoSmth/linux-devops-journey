# Module 8 — Containers in Depth: Namespaces to OCI

> Harry Yan Track · Module 8 of 18 · Sources: Harry Yan blog articles [16](https://harryyan.uk/article16.html), [62](https://harryyan.uk/article62.html), [55](https://harryyan.uk/article55.html) + book Docker chapter (table of contents: engine/runtime/OCI/multi-stage) · Extension material marked where blog doesn't cover.

## Why This Module Exists

Article 16 မှာ Harry က developer တိုင်း Docker လေ့လာထားဖို့ လိုတယ်လို့ ပြောပါတယ်။
အကြောင်းရင်းက server ထဲ ဝင်ပြီး npm, composer, Node, JRE တွေ လိုက်သွင်းပြီး app run တဲ့ ခေတ်က ကုန်သွားလို့ပါ။
ဒါပေမယ့် article 62 မှာတော့ သူက အဆင့်တစ်ဆင့် ပိုနက်သွားတယ်။
London က SRE interview တစ်ခုမှာ "container ဆိုတာ ဘာလဲ" လို့ မေးတော့
သူက ice-breaker အဖြေ လိုချင်တာလား၊ advocate အဖြေ လိုချင်တာလား အရင် ပြန်မေးခဲ့တယ်လို့ ရေးထားပါတယ်။
ပြီးတော့ process ကနေ စပြီး namespace, cgroup, rootfs, capability, seccomp, SELinux, union filesystem အထိ အလွှာလိုက် ဆင်းပြခဲ့တယ်။
ဒီ module က အဲဒီ နက်နဲတဲ့ အဖြေကို William အတွက် ပြန်ဖွင့်ပြတာပါ။
`docker run` ရိုက်တတ်ရုံနဲ့ မလုံလောက်ပါဘူး။
Container တစ်ခု OOM kill ခံရရင် ဘာလို့လဲ၊ SIGTERM မရောက်ရင် ဘာလို့လဲ၊ image ကြီးနေရင် ဘာလို့လဲ —
ဒီမေးခွန်းတွေရဲ့ အဖြေက mechanism ထဲမှာပဲ ရှိပါတယ်။
William အတွက် ဒါက လက်တွေ့ အသုံးဝင်ပါတယ်။
Safe Route VPN ရဲ့ 3x-ui panel ကို container နဲ့ run တာဖြစ်ဖြစ်၊ school system ကို နောင်မှာ containerize လုပ်တာဖြစ်ဖြစ်၊
mechanism သိရင် debug လုပ်တဲ့ မေးခွန်းတွေက တိကျလာမယ်။
"Container ကြောင့် နှေးတာ" ဆိုတဲ့ ယေဘုယျ စကားအစား
"cgroup CPU quota ကုန်လို့ throttle ဖြစ်နေတာလား" ဆိုတဲ့ တိကျတဲ့ မေးခွန်း ဖြစ်လာမယ်။

## How Harry Sees It

- **First principles first** — container ဆိုတဲ့ စကားလုံးကို ခဏ ဖယ်ပြီး process ကနေ စစဉ်းစားပါ။ Software run တယ်ဆိုတာ process တစ်ခု ဖြစ်လာတာပါ။ Container က အဲဒီ process ကို ပတ်ပတ်လည် ကာထားတဲ့ စည်းမျဉ်းတွေပဲ ဖြစ်တယ်။
- **No magic** — Docker က မှော် မဟုတ်ဘူး။ Linux kernel ရဲ့ feature အနည်းငယ် (namespace, cgroup) နဲ့ filesystem packaging ကို command တစ်ကြောင်းနဲ့ သုံးလို့ရအောင် ထုပ်ပိုးထားတာပါ။
- **Isolation plus immutability** — VM ခေတ်က ဒီနှစ်ခုနဲ့ ပြဿနာ ဖြေရှင်းခဲ့တယ်။ Container က အဲဒီ idea ကိုပဲ overhead နည်းနည်းနဲ့ ပြန်လုပ်တာပါ။
- **Anti-patterns are part of the skill** — Docker သုံးတတ်ဖို့တင် မဟုတ်ဘဲ ဘယ်လို မသုံးရဘူးလဲ သိမှ backfire မဖြစ်ဘူးလို့ article 55 က စပါတယ်။
- **Principles over tools** — Docker က runtime တွေထဲက တစ်ခုပဲ ဖြစ်လာပြီ။ Podman (rootless/security), CRI-O (orchestration/performance) စသဖြင့် ရွေးချယ်စရာတွေ ရှိတယ်။ Concept သိရင် tool ပြောင်းတာ မခက်ဘူး။

## Theory in Depth

### A Container Is a Process

Executable တစ်ခု run လိုက်ရင် OS က memory ထဲ တင်တယ်၊ ID (PID) ပေးတယ်၊
register/stack/heap/environment ပြင်ဆင်ပြီး kernel scheduler က CPU core ပေါ် နေရာချပေးတယ်။
ဒါက process ပါ။ Container ဆိုတာ အဲဒီ process ကိုပဲ အထူး စည်းမျဉ်းတွေနဲ့ ကာထားတာပါ။
ပြဿနာ နှစ်ခုကို ဖြေရှင်းဖို့ပါ။
ပထမက security — process တစ်ခုရဲ့ bug ဒါမှမဟုတ် compromise က တခြား process တွေကို ဆွဲချနိုင်တယ်။
ဒုတိယက operational burden — app တစ်ခုက Node 18 လို၊ နောက်တစ်ခုက Node 20 လို ဆိုရင်
တစ်လုံးတည်းသော server ပေါ်မှာ dependency hell ဖြစ်တယ်၊ machine:host:port bookkeeping က manual labor ဖြစ်လာတယ်။
VM ခေတ်မှာ process တစ်ခုကို VM တစ်လုံး ပေးပြီး isolate လုပ်ခဲ့တယ်။
Jenkins node မှာ JDK အတိအကျ၊ Hadoop node မှာ JRE version အတိအကျ ထည့်ပြီး disk image snapshot ယူထားလိုက်တယ်။
Immutability ရသွားပေမယ့် VM တိုင်းမှာ guest OS overhead ရှိတယ်၊ bootstrap/transport ကြာတယ်၊ portability အားနည်းတယ်။
Container က အဲဒီ overhead ကို ဖယ်ပြီး isolation/immutability ကို ထိန်းထားဖို့ ကြိုးစားတာပါ။

### Namespaces: Separate Views of the Same Kernel

Namespace က process မြင်ရတဲ့ မြင်ကွင်းကို ခွဲပေးပါတယ်။ Kernel က တစ်ခုတည်း၊ မြင်ကွင်းက အများကြီးပါ။

- **PID namespace** — container ထဲမှာ ကိုယ့် process က PID 1 လို့ မြင်ရတယ်။ Host ပေါ်မှာတော့ PID 48213 လို နံပါတ်ကြီး ဖြစ်နေတယ်။
- **Network namespace** — ကိုယ်ပိုင် network interface, IP, port space ရတယ်။ Container နှစ်ခုလုံး port 80 သုံးလို့ရတာ ဒါကြောင့်ပါ။
- **Mount namespace** — filesystem မြင်ကွင်း ခွဲတယ်။ Container ရဲ့ `/` က host ရဲ့ `/` မဟုတ်ဘူး။
- **UTS namespace** — hostname သီးခြား ထားလို့ရတယ်။
- **IPC namespace** — shared memory/message queue တွေ ခွဲတယ်။
- **User namespace** — container ထဲက root (UID 0) ကို host ပေါ်က unprivileged UID နဲ့ map လုပ်တယ်။ Rootless container ရဲ့ အခြေခံပါ။
- **Cgroup namespace / Time namespace** — နောက်ပိုင်း ထပ်လာတဲ့ ခွဲခြားမှုတွေပါ။

အရေးကြီးတဲ့ အကျိုးဆက်က — kernel ကို မျှသုံးနေလို့ kernel bug တစ်ခုက host တစ်ခုလုံးကို ထိခိုက်နိုင်တယ်။
VM လောက် isolation မခိုင်ပါဘူး။
Linux container ကို Windows kernel ပေါ် တိုက်ရိုက် run လို့ မရတာလည်း ဒါကြောင့်ပါ။

### Cgroups: Resource Governing, Not Isolation

Harry က အလေးပေး ခွဲပြထားပါတယ် — cgroup က resource isolation မဟုတ်ဘဲ resource constraining/governing ပါ။
Process တစ်ခု CPU ဘယ်လောက်၊ memory ဘယ်လောက်၊ disk IOPS ဘယ်လောက်ပဲ သုံးခွင့်ရှိလဲ သတ်မှတ်တာပါ။

- **Memory limit** — 512 MB ပေးထားပြီး ကျော်သွားရင် kernel OOM killer က အဲဒီ cgroup ထဲက process ကို သတ်ပစ်တယ်။ Host တစ်ခုလုံး မသေဘူး။ Container exit code 137 (128 + SIGKILL 9) က OOM ရဲ့ လက္ခဏာ ဖြစ်တတ်တယ်။
- **CPU limit/quota** — quota ကုန်ရင် throttle ဖြစ်ပြီး နှေးသွားတယ်၊ သေတော့ မသေဘူး။ "App နှေးတယ် ဒါပေမယ့် CPU graph က 100% မပြဘူး" ဆိုရင် throttling ကို သံသယ ဝင်ပါ။
- **CPU shares/weight** — contention ဖြစ်ချိန်မှာ ဘယ်သူ ဦးစားပေး ရမလဲ ဆိုတဲ့ အချိုးပါ။ Limit နဲ့ မတူပါဘူး။
- **PIDs limit** — fork bomb ကာကွယ်ဖို့ process အရေအတွက် ကန့်သတ်တာပါ။

Cgroup v2 မှာ controller တွေ တစ်နေရာတည်း စုသွားပြီး hierarchy က ပိုရှင်းလာပါတယ်။
Lab မှာ `/sys/fs/cgroup/` အောက်ကို ကြည့်ပြီး ကိုယ့် container ရဲ့ limit ကို တိုက်ရိုက် စစ်လို့ရပါတယ်။

### Rootfs Bootstrap and PID 1

Article 62 ရဲ့ အလယ်ဗဟို mechanism က ဒီလိုပါ။
App ကို run ချင်ရင် လိုအပ်တဲ့ runtime (ဥပမာ JRE), library (glibc), filesystem အခြေခံ (`/dev/null`, `/tmp`, `/proc`) အားလုံးကို tarball တစ်ခုတည်း package ထုတ်တယ်။
Destination node ကို ပို့တယ်။
Runtime က host OS ပေါ်မှာ child process တစ်ခု clone လုပ်ပြီး namespace ဆောက်တယ်။
Tarball ကို ဖြည်ပြီး filesystem ပြင်တယ်၊ အဲဒါကို rootfs အသစ်အဖြစ် ချိန်းပြီး host rootfs အဟောင်းကို unmount လုပ်တယ် (pivot_root)။
Cgroup သတ်မှတ်တယ်၊ မလိုတဲ့ capability တွေ drop လုပ်တယ်၊ seccomp profile ဆင်တယ်၊ SELinux label ထားတယ်။
နောက်ဆုံးမှာ application process ကို exec လုပ်ပြီး bootstrapping process (PID 1) နေရာမှာ အစားထိုးလိုက်တယ်။

PID 1 မှာ အထူးတာဝန် နှစ်ခု ရှိပါတယ် — signal တွေ မှန်မှန် လက်ခံဖို့နဲ့ orphan process တွေရဲ့ exit status ကို reap လုပ်ဖို့ပါ။
App အများစုက ဒီအတွက် ရေးထားတာ မဟုတ်ပါဘူး။
Dockerfile မှာ shell form `CMD python app.py` လို့ ရေးရင် PID 1 က shell ဖြစ်သွားပြီး
`docker stop` ရဲ့ SIGTERM က shell ဆီပဲ ရောက်တယ်၊ app ဆီ မရောက်ဘူး။
10 စက္ကန့် စောင့်ပြီး SIGKILL နဲ့ အတင်း သတ်ခံရတယ် — connection တွေ ချက်ချင်း ပြတ်တယ်။
ဖြေရှင်းနည်းက exec form `CMD ["python", "app.py"]` သုံးတာ၊ ဒါမှမဟုတ် `tini` လို init process ကို PID 1 ထားတာ (`docker run --init`) ပါ။
Deploy လုပ်တိုင်း user connection ပြတ်တဲ့ ပြဿနာ အများစုက load balancer မဟုတ်ဘဲ ဒီ PID 1 mechanism ပါ။

### Capabilities, Seccomp, and Mandatory Access Control

Root ဆိုတဲ့ အခွင့်အာဏာကို Linux က capability အပိုင်းပိုင်း ခွဲထားပါတယ်။
ဥပမာ `CAP_NET_BIND_SERVICE` က port 1024 အောက် bind လုပ်ခွင့်၊
`CAP_SYS_ADMIN` က အလွန် ကျယ်ပြန့်ပြီး အန္တရာယ် ကြီးတဲ့ capability ပါ။
Container default မှာ capability အနည်းငယ်ပဲ ပေးထားပြီး ကျန်တာ drop လုပ်ထားပါတယ်။
`--privileged` flag က ဒီကာကွယ်မှုတွေ အားလုံး ဖယ်ပစ်တာမို့ production မှာ အထူး သတိထားရမယ်။

Seccomp က syscall အဆင့်မှာ စစ်ထုတ်တာပါ။
Process က ခေါ်ခွင့်ရှိတဲ့ system call စာရင်းကို ကန့်သတ်ထားတယ်။
ဥပမာ container ထဲက app က `mount` syscall ခေါ်စရာ မလိုရင် ပိတ်ထားလို့ရတယ်။
Capability drop လုပ်ထားတဲ့ကြားက အန္တရာယ်ရှိတဲ့ syscall လာရင် seccomp က ဖမ်းတယ်။
SELinux/AppArmor ကတော့ file/process label အပေါ် အခြေခံတဲ့ mandatory access control ပါ။
Harry ရဲ့ အလွှာစဉ်က ဒီလိုပါ — namespace (မြင်ကွင်း) → cgroup (resource) → capability drop (အခွင့်) → seccomp (syscall) → SELinux (label ACL)။
တစ်လွှာ ပေါက်ရင် နောက်တစ်လွှာက တားဖို့ defense in depth ပါ။

### Union Filesystem, Layers, and Copy-on-Write

Image ဆိုတာ file တစ်ခုတည်း မဟုတ်ဘဲ layer stack တစ်ခုပါ။
Union filesystem (ဥပမာ overlay2) က filesystem အများကြီးကို view တစ်ခုတည်း အဖြစ် overlay လုပ်ပေးတယ်။
Layer တိုင်းက read-only ဖြစ်ပြီး SHA256 content-addressable ပါ — content တူရင် hash တူတယ်။
ဒါကြောင့် image နှစ်ခုက base layer တူရင် disk ပေါ်မှာ တစ်ခုတည်း သိမ်းပြီး မျှသုံးတယ်၊ pull လုပ်ရင်လည်း ရှိပြီးသား layer ကို ပြန် download မလုပ်ဘူး။
Container run တဲ့အခါ အပေါ်ဆုံးမှာ writable layer ပါးပါးလေး တစ်ခု ထပ်တင်တယ်။
File ပြင်ချင်ရင် read-only layer က file ကို writable layer ဆီ အရင် copy လုပ်ပြီးမှ ပြင်တယ် — copy-on-write (CoW) ပါ။
Performance အကျိုးဆက်က — read လုပ်ရင် layer တွေ အပေါ်ကနေ အောက် traverse ဆင်းရှာရတယ်၊
write ပထမအကြိမ်မှာ file တစ်ခုလုံး copy လုပ်ရလို့ နှေးနိုင်တယ်။
Database data ကို container writable layer ထဲ ထားတာ မှားတဲ့ အကြောင်းရင်း တစ်ခုက ဒါပါ (volume သုံးရမယ်)။
Container ဖျက်လိုက်ရင် writable layer လည်း ပျောက်တယ်။

### Engine, Runtime, and OCI (Book Chapter Topics)

Book Docker chapter ရဲ့ ခေါင်းစဉ်တွေက engine/runtime/OCI/multi-stage ပါ။

- **Docker Engine / daemon (dockerd)** — image build, container lifecycle, network/volume စီမံတဲ့ အပေါ်အလွှာပါ။ CLI က daemon နဲ့ API နဲ့ စကားပြောတယ်။
- **containerd** — image pull, container run ကို စီမံတဲ့ runtime အလယ်အလွှာပါ။ Kubernetes ကလည်း containerd ကို သုံးတာ များတယ်။
- **runc** — OCI runtime spec အတိုင်း namespace/cgroup ဆောက်ပြီး process ကို တကယ် စပေးတဲ့ အောက်ဆုံးအလွှာပါ။
- **OCI (Open Container Initiative)** — image format နဲ့ runtime အတွက် စံနှုန်းပါ။ OCI ကြောင့် Docker နဲ့ build လုပ်တဲ့ image ကို Podman/CRI-O/Kubernetes မှာ run လို့ရတယ်။ Tool lock-in ကို စံနှုန်းက ဖြေရှင်းထားတာပါ။
- **Multi-stage build** — build stage မှာ compiler/SDK သုံးပြီး final stage မှာ artifact ပဲ copy ထည့်တယ်။ Image သေးတယ်၊ attack surface နည်းတယ်။

### Anti-Patterns from Article 55

1. **မလိုတာ မထည့်ပါနဲ့** — compiler, linter, test file, package manager cache တွေ final image ထဲ မပါစေနဲ့။ Image သေးရင် pull မြန်တယ်၊ registry storage သက်သာတယ်၊ attack surface နည်းတယ်။
2. **Layer cache အတွက် အစီအစဉ်** — မပြောင်းလဲတဲ့ layer ကို အရင်ထား၊ code copy ကို နောက်ဆုံးထား။ Checksum မကိုက်တဲ့ layer က စပြီး နောက်ပိုင်း cache မသုံးတော့ဘူး။
3. **Reproducible build** — Dockerfile ကို ဘယ်နှစ်ကြိမ် run run တူညီတဲ့ output ထွက်ရမယ်။ Base image နဲ့ package version တွေ pin လုပ်ပါ။ Build ထဲမှာ download/upload လုပ်တာက CI ရဲ့ အလုပ်ပါ၊ Docker build က CI pipeline မဟုတ်ဘူး။
4. **Promote, don't rebuild** — test ပြီးသား `app:v1.0.0` image ကိုပဲ staging/production ကို promote လုပ်ပါ။ ပြန် build ရင် test လုပ်ခဲ့တာနဲ့ run နေတာ တူမယ်လို့ အာမခံချက် မရှိတော့ဘူး။
5. **Pin by digest** — tag က immutable မဟုတ်ဘူး။ `app:dev` ကို တခြား pipeline က overwrite လုပ်နိုင်တယ်။ Production မှာ `@sha256:...` digest နဲ့ pin လုပ်ပါ။
6. **Non-root user** — container root က host root မဟုတ်ပေမယ့် container ထဲမှာ root ပါ။ Filesystem/process tree ကို ထိန်းချုပ်နိုင်လို့ confused deputy ပြဿနာ ဖြစ်လာနိုင်တယ်။
7. **CVE scanning** — build time တင် မဟုတ်ဘဲ runtime မှာပါ ပုံမှန် scan လုပ်ပါ။ မနေ့က သန့်တဲ့ image က ဒီနေ့ CVE အသစ်နဲ့ အန္တရာယ် ရှိလာနိုင်တယ်။
8. **Secret မထည့်ပါနဲ့** — config/secret ကို image ထဲ bake လုပ်ရင် rotation တိုင်း rebuild လုပ်ရမယ်၊ environment အလိုက် tuning ပြောင်းလို့ မရတော့ဘူး။ Runtime မှာ secret manager ကနေ ပေးပါ။

### Networking, Volumes, Compose, Registry (Extension — beyond Harry's blog)

- **Bridge network (default)** — container တွေက private IP ရပြီး host က NAT လုပ်ပေးတယ်။ Port publish (`-p 8080:80`) လုပ်မှ အပြင်က ဝင်လို့ရတယ်။
- **Host network** — network namespace မခွဲဘဲ host network ကို တိုက်ရိုက် သုံးတယ်။ Performance ကောင်းပေမယ့် port conflict နဲ့ isolation လျော့တယ်။ VPN node လို networking အထူး လိုတဲ့ workload မှာ သုံးတတ်တယ်။
- **None network** — network လုံးဝ မရှိဘူး။ Batch job တွေအတွက် အလုံခြုံဆုံးပါ။
- **User-defined bridge** — container နာမည်နဲ့ DNS resolve လုပ်လို့ရတယ်။ Compose က ဒါကို အလိုအလျောက် ဆောက်ပေးတယ်။
- **Volumes** — named volume က Docker စီမံတဲ့ persistent storage ပါ။ Bind mount က host path ကို တိုက်ရိုက် ချိတ်တာပါ (dev မှာ အဆင်ပြေတယ်၊ production မှာ permission ပြဿနာ ဖြစ်တတ်တယ်)။ tmpfs က memory ထဲ ထားပြီး container သေရင် ပျောက်တယ်။
- **Compose** — multi-container app ကို YAML တစ်ခုတည်းနဲ့ ကြေညာတာပါ။ Single host အတွက် ကောင်းတယ်၊ ဒါပေမယ့် multi-host orchestration မဟုတ်ဘူး။ အဲဒါက Kubernetes ရဲ့ အလုပ်ပါ (Module 9)။
- **Registry mechanics** — push/pull က layer အလိုက် လုပ်တယ်။ ရှိပြီးသား layer ကို ပြန် မပို့ဘူး။ Tag က manifest ကို ညွှန်းတဲ့ နာမည်ပဲ ဖြစ်ပြီး digest က content hash အစစ်ပါ။ Private registry သုံးရင် image ကို ကိုယ့် control အောက် ထားနိုင်တယ်။

### Image Supply Chain (Extension — beyond Harry's blog)

Image တစ်ခုက supply chain တစ်ခုပါ — base image ဘယ်ကလာလဲ၊ package တွေ ဘယ်ကလာလဲ၊ build လုပ်တာ ဘယ်သူလဲ။
SBOM (Software Bill of Materials) က image ထဲ ပါတဲ့ package စာရင်းပါ။
Image signing (ဥပမာ cosign) က "ဒီ image ကို ငါတို့ CI ကပဲ build လုပ်ခဲ့တာ" လို့ သက်သေပြတာပါ။
အခြေခံ habit သုံးခုက — official/distroless base image သုံးပါ၊ version pin လုပ်ပါ၊ scan ပုံမှန် လုပ်ပါ။

## Real-Life Cases

**Harry ရဲ့ interview case။** Mesos သုံးနေဆဲ data center ရှိတဲ့ company က containerized workload ကို migrate လုပ်ချင်တယ်။
သူတို့ စစ်တာက Docker command မှတ်မိလား မဟုတ်ဘဲ container mechanism ကို နက်နက်နဲနဲ သိလား ဆိုတာပါ။
Senior level ဆိုတာ ဒါပါပဲ — tool သုံးတတ်တာက အခြေခံ၊ mechanism ရှင်းပြနိုင်တာက senior လက္ခဏာပါ။

**William ရဲ့ VPN panel။** 3x-ui panel ကို container နဲ့ run ထားရင် စစ်စရာ စာရင်းက —
memory limit ပေးထားလား (OOM kill ဖြစ်ရင် panel ကျ�မယ်)၊
data volume မှာ ရှိလား (container ဖျက်ရင် user config ပျောက်မလား)၊
root နဲ့ run နေလား၊ image tag က `latest` လား digest pin လုပ်ထားလား ဆိုတာတွေပါ။
Production မှာ ဒါတွေကို read-only စစ်ကြည့်ရုံပဲ လုပ်ပါ၊ ပြောင်းချင်ရင် maintenance window မှာပဲ လုပ်ပါ။

**School system အနာဂတ်။** Student records app ကို containerize လုပ်ရင်
multi-stage build နဲ့ image သေးအောင် လုပ်တာ၊ database data ကို volume မှာ ထားတာ၊
secret (DB password) ကို image ထဲ မထည့်ဘဲ environment/secret file နဲ့ ပေးတာတွေက တိုက်ရိုက် အသုံးဝင်လာမယ်။

## What Would Harry Ask Here?

1. ဒီ container ထဲက process က PID 1 ဖြစ်နေလား၊ SIGTERM ကို ကိုင်တွယ်တတ်လား?
2. Memory/CPU limit ပေးထားလား — မပေးထားရင် container တစ်ခုက host တစ်ခုလုံးကို ဆွဲချနိုင်လား?
3. Image ထဲမှာ runtime အတွက် မလိုတဲ့ ဘာတွေ ပါနေလဲ? Size က ဘယ်လောက်လဲ?
4. Tag နဲ့ run နေတာလား digest နဲ့ pin လုပ်ထားတာလား?
5. Secret က image ထဲမှာ ရှိနေလား — rotation လုပ်ရင် rebuild လုပ်ရမလား?
6. Data က writable layer ထဲမှာလား volume မှာလား — container ဖျက်ရင် ဘာပျောက်မလဲ?
7. Root နဲ့ run နေရတဲ့ အကြောင်းရင်း အစစ်က ဘာလဲ?

## Lab — Do It on Your Lab VPS

Prerequisite: $1 lab VPS (Ubuntu/Debian), SSH access, အနည်းဆုံး RAM 1 GB ခန့်။
Production VPS မှာ ဒီ lab ကို မလုပ်ပါနဲ့။

1. Docker ရှိမရှိ စစ်ပါ။
   `docker --version`
   Expected: version နံပါတ် ထွက်လာတယ်။ မရှိရင် official install script/docs အတိုင်း သွင်းပါ၊ ပြီးရင် `sudo usermod -aG docker $USER` လုပ်ပြီး ပြန် login ဝင်ပါ။
2. Alpine container တစ်ခု run ပြီး အထဲက မြင်ကွင်းကို ကြည့်ပါ။
   `docker run --rm alpine sh -c 'id; hostname; ps aux'`
   Expected: `uid=0(root)`၊ container ID က hostname ဖြစ်နေတယ်၊ process စာရင်းမှာ PID 1 က `sh` ဖြစ်နေတယ်။
3. Host ဘက်ကနေ အဲဒီ process ကို ရှာကြည့်ပါ (terminal နှစ်ခု သုံးပါ)။
   `docker run -d --name sleeper alpine sleep 300`
   Expected: container ID ရှည်ရှည် တစ်ခု ထွက်လာတယ်။
4. Host ပေါ်မှာ process ကို စစ်ပါ။
   `ps aux | grep 'sleep 300'`
   Expected: host PID နံပါတ်ကြီးနဲ့ process ကို မြင်ရတယ် — process တစ်ခုတည်း၊ မြင်ကွင်း နှစ်မျိုးပါ။
5. Memory limit စမ်းပါ။
   `docker run --rm --memory=64m alpine sh -c 'cat /sys/fs/cgroup/memory.max'`
   Expected: `67108864` (64 MB ကို bytes နဲ့) ထွက်လာတယ်။
6. Capability drop နဲ့ read-only filesystem စမ်းပါ။
   `docker run --rm --cap-drop=ALL --read-only alpine sh -c 'touch /test.txt; echo exit:$?'`
   Expected: read-only filesystem error ထွက်ပြီး exit code က 0 မဟုတ်ဘူး။
7. Multi-stage build နမူနာ တစ်ခု ဆောက်ပါ။ `Dockerfile` ဖိုင် ရေးပါ —
   Stage 1 မှာ `FROM golang:alpine AS build` နဲ့ binary ဆောက်၊
   Stage 2 မှာ `FROM alpine` နဲ့ binary ပဲ copy ထည့်ပြီး non-root user နဲ့ run ပါ။
   `docker build -t hello-lab .`
   Expected: build အောင်မြင်ပြီး final image size ကို `docker images hello-lab` နဲ့ စစ်ရင် MB အနည်းငယ်ပဲ ရှိတယ်။
8. သန့်ရှင်းရေး လုပ်ပါ။
   `docker rm -f sleeper`
   Expected: container name ပြန်ထွက်လာပြီး `docker ps` မှာ မရှိတော့ဘူး။

**Production read-only variant:** `docker ps` နဲ့ `docker inspect <panel-container>` ကို ကြည့်ပြီး
memory limit, user, image digest, volume mount တွေကို မှတ်ပါ။ ဘာမှ restart မလုပ်ပါနဲ့။

## Exam — Think Like Harry

1. **Scenario:** Container က ခဏခဏ exit code 137 နဲ့ သေနေတယ်။ ဘာဖြစ်နိုင်လဲ၊ ဘယ်လို စစ်မလဲ?
   Answer: 137 = 128+9 (SIGKILL)၊ အများအားဖြင့် cgroup memory limit ကျော်လို့ OOM kill ပါ။ `docker inspect` မှာ OOMKilled flag စစ်ပါ၊ memory usage graph ကြည့်ပါ၊ limit တိုးမလား app memory leak ပြင်မလား ဆုံးဖြတ်ပါ။

2. **Scenario:** `docker stop` လုပ်တိုင်း 10 စက္ကန့် ကြာပြီး connection တွေ အတင်း ပြတ်တယ်။
   Answer: PID 1 က shell ဖြစ်နေတာ ဒါမှမဟုတ် app က SIGTERM မကိုင်တာပါ။ Exec form CMD သုံးပါ၊ `--init` (tini) ထည့်ပါ၊ app မှာ graceful shutdown handler ရေးပါ။

3. **Scenario:** Image size 1.4 GB ဖြစ်နေပြီး deploy နှေးတယ်။ ဘာတွေ စစ်မလဲ?
   Answer: Build tool/cache/test file တွေ final image ထဲ ပါနေလား စစ်ပါ။ Multi-stage build ခွဲပါ၊ `.dockerignore` သုံးပါ၊ layer အစီအစဉ် ပြင်ပြီး cache hit မြှင့်ပါ။

4. **Scenario:** Production မှာ `app:latest` run ထားတယ်။ မနက်ဖြန် ဘာဖြစ်နိုင်လဲ?
   Answer: `latest` tag ကို pipeline အသစ်က overwrite လုပ်လိုက်ရင် မစမ်းရသေးတဲ့ image က production ကို ရောက်သွားနိုင်တယ်။ Digest pin လုပ်ပြီး promote-don't-rebuild ကျင့်သုံးပါ။

5. **Scenario:** Database container ကို ဖျက်ပြီး အသစ် run လိုက်တာ data အကုန် ပျောက်သွားတယ်။
   Answer: Data က writable layer ထဲမှာ ရှိနေခဲ့တာပါ။ Named volume သုံးပါ၊ backup/restore ကို စမ်းသပ်ထားပါ။ Container က disposable ဖြစ်ရမယ်၊ data က မဖြစ်ရဘူး။

## Checklist

- [ ] Container က namespace/cgroup/rootfs နဲ့ ကာထားတဲ့ process ဖြစ်တာ ရှင်းပြနိုင်တယ်
- [ ] Namespace အမျိုးအစားတွေနဲ့ မြင်ကွင်း ခွဲပုံကို သိတယ်
- [ ] Memory limit ကျော်ရင် OOM kill (137)၊ CPU quota ကုန်ရင် throttle ဖြစ်တာ ခွဲခြားနိုင်တယ်
- [ ] PID 1 တာဝန်၊ exec form CMD၊ tini အသုံးကို သိတယ်
- [ ] Capability, seccomp, SELinux/AppArmor အလွှာတွေကို ရှင်းပြနိုင်တယ်
- [ ] Layer/CoW mechanism နဲ့ cache-friendly Dockerfile အစီအစဉ်ကို သိတယ်
- [ ] Engine/containerd/runc/OCI အလွှာတွေကို ခွဲခြားနိုင်တယ်
- [ ] Article 55 anti-pattern ၈ ခုကို ကိုယ့် image မှာ စစ်ဆေးနိုင်တယ်

## Sources and Further Reading

- Harry Yan — [Every developer should learn Docker (article 16)](https://harryyan.uk/article16.html)
- Harry Yan — [What is a container — a must read for seniors (article 62)](https://harryyan.uk/article62.html)
- Harry Yan — [Docker anti-patterns (article 55)](https://harryyan.uk/article55.html)
- Harry Yan — *The Journey to DevOps*, Docker chapter (engine/runtime/OCI/multi-stage, table of contents) — https://leanpub.com/thejourneytodevops
- Extension reading: OCI runtime/image specifications, Docker documentation on resource constraints and networking (official docs).
