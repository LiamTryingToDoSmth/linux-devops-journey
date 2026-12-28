# Module 17 — Resilient Networking and Service Mesh

> Harry Yan Track · Module 17 of 18 · Sources: Harry Yan blog articles [4](https://harryyan.uk/article4.html), [5](https://harryyan.uk/article5.html), [54](https://harryyan.uk/article54.html), [63](https://harryyan.uk/article63.html) · Extension material marked where blog doesn't cover.

## Why This Module Exists

Monolith ခေတ်မှာ feature တွေက application တစ်ခုတည်းထဲမှာ ရှိတယ်။ Data လိုချင်ရင် database join လုပ်လိုက်ရုံ၊ ဒါမှမဟုတ် service method ကို တိုက်ရိုက် ခေါ်လိုက်ရုံပဲ။ Network က ကြားထဲ မပါတဲ့အတွက် fail စရာ နေရာ နည်းတယ်။
Microservice ခေတ်မှာ feature တွေကို သီးခြား application တွေ ခွဲလိုက်တယ်။ User service၊ cart service၊ warehouse service စသဖြင့် ဖြစ်လာတယ်။ Language နဲ့ framework တောင် တူဖို့ မလိုတော့ဘူး။
Data layer ကိုပါ ခွဲလိုက်တဲ့အတွက် cart service က အသက်ပြည့်မပြည့် စစ်ချင်ရင် users service ဆီ network ပေါ်က ဆက်သွယ်ပြီး data တောင်းရတယ်။ Click တစ်ချက်က service လေးငါးခုကို ဖြတ်သွားရနိုင်တယ်။
Harry ရဲ့ အဓိက အချက်က network communication က ၁၀၀ ရာခိုင်နှုန်း reliable ဘယ်တော့မှ မဖြစ်ဘူးဆိုတာပဲ။ OSI layer ခုနစ်လွှာရဲ့ ဘယ်အလွှာမှာမဆို error တက်ပြီး communication ပြတ်သွားနိုင်တယ်။
ကိန်းနဲ့ ကြည့်ပါ။ Service တစ်ခုချင်းစီရဲ့ availability က ၉၉.၉ ရာခိုင်နှုန်း ရှိတယ်ထား။ Request တစ်ခုက service ငါးခုကို အစဉ်လိုက် ဖြတ်ရရင် စုစုပေါင်း availability က 0.999^5 ဖြစ်ပြီး ၉၉.၅ ရာခိုင်နှုန်း ဝန်းကျင်ပဲ ကျန်တယ်။ တစ်နှစ်မှာ downtime နာရီ ၄၄ နာရီ ဝန်းကျင် ဖြစ်သွားတယ်။
ဒါကြောင့် microservice ရေးရင် network failure ကို ခြွင်းချက်လို့ မမြင်ဘဲ ပုံမှန် အခြေအနေလို့ မြင်ပြီး design ထဲမှာ ထည့်တွက်ရတယ်။ ဒီ module က အဲဒီ design ရဲ့ အခြေခံ concept လေးခုကနေ service mesh၊ eBPF၊ client-side load balancing အထိ သွားမယ်။
William အတွက် ဒါက VPN service နဲ့ တိုက်ရိုက် ဆိုင်တယ်။ User ကနေ Worker၊ Worker ကနေ origin၊ origin ကနေ panel ဆိုတဲ့ hop တိုင်းက latency နဲ့ failure point ဖြစ်တယ်။ Hop များလေ ကြာလေ၊ ကျဖို့ နေရာ များလေပဲ။

## How Harry Sees It

Harry ရဲ့ resilient networking viewpoint ကို framework အဖြစ် ချုံ့ရင် ဒီလိုရတယ်။
- ပထမ — network failure ကို ပုံမှန်လို့ သဘောထားပါ။ East-west traffic များတဲ့ architecture မှာ failure ဖြစ်နိုင်ခြေက monolith ထက် အဆပေါင်းများစွာ ပိုများတယ်။
- ဒုတိယ — technical concern တွေကို business code ထဲ မရောပါနဲ့။ Load balancing၊ circuit breaking၊ discovery၊ rate limiting တွေက business feature မဟုတ်ဘူး။ ဒါတွေကို သီးသန့် layer တစ်ခုအဖြစ် ခွဲထုတ်လိုက်တာက service mesh ရဲ့ မူလအစ ဖြစ်တယ်။
- တတိယ — concept ကို နားလည်ရင် tool က configuration ပဲ။ Istio ဖြစ်ဖြစ် Linkerd ဖြစ်ဖြစ် အခြေခံ concept လေးခုကို နားလည်ပြီးရင် လေ့လာဖို့ မခက်တော့ဘူး။
- စတုတ္ထ — mesh က အလကား မရဘူး။ Latency tax၊ CPU tax၊ memory tax ကို ကိန်းနဲ့ တွက်ပြီး ပေးရတာ တန်မတန် ဆုံးဖြတ်ရတယ်။
- ပဉ္စမ — load balancing decision ကို client နဲ့ နီးနိုင်သမျှ နီးအောင် ထားပါ။ Decision ချတဲ့နေရာ ဝေးလေ information ဟောင်းလေ၊ balance မဖြစ်လေပဲ။
ဒီ framework က tool ရွေးဖို့တင် မဟုတ်ဘူး၊ mesh လိုမလို ဆိုတဲ့ မေးခွန်းကိုပါ ဖြေပေးတယ်။

## Theory in Depth

### Concept 1 — Client-Side Load Balancing

သမားရိုးကျ load balancer မှာ proxy software တစ်ခုက backend server တွေ register လုပ်ထားပြီး request ရောက်လာရင် algorithm တစ်ခုခုနဲ့ အလှည့်ကျ ဖြန့်ပေးတယ်။ ဒါကို server-side load balancing လို့ ခေါ်တယ်။ Control က အလယ်မှာ ရှိတယ်။
Client-side load balancing က ပြောင်းပြန်ဖြစ်တယ်။ Client က သူဆက်သွယ်လို့ရမယ့် server စာရင်းကို သိပြီး အကောင်းဆုံး backend ကို ကိုယ်တိုင် ရွေးပို့တယ်။ ဥပမာ latency အနည်းဆုံး server ကို ရွေးတာမျိုး ဖြစ်တယ်။
အားနည်းချက်က centralized control မရှိတဲ့အတွက် client တွေက server တစ်ခုတည်းဆီ request တွေ စုပုံပို့ပြီး အဲဒီ backend ကျသွားအောင် လုပ်နိုင်တယ်။ အားသာချက်က client တစ်ခုချင်းစီမှာ သူတို့အတွက် performance အကောင်းဆုံး server ကို ရွေးခွင့် ရှိတယ်။
သမိုင်းအရ ဒီ technical concern တွေကို reusable library ရေးပြီး ဖြေရှင်းခဲ့ကြတယ်။ Netflix ရဲ့ Ribbon က client-side load balancing အတွက် နာမည်ကြီး Java library ဖြစ်တယ်။
ပြဿနာက library ပုံစံမှာ business code နဲ့ technical code ရောသွားတာဖြစ်တယ်။ တစ်ပိုင်းပိုင်းမှာ အပြောင်းအလဲ ရှိတိုင်း အစအဆုံး ပြန် build၊ test၊ release လုပ်ရတယ်။ နောက်ပြီး ကိုယ်သုံးတဲ့ language မှာ လိုချင်တဲ့ library မရှိရင် ခက်ပြန်တယ်။ C# သုံးထားပေမယ့် library က Java မှာပဲ ရှိတာမျိုး ဖြစ်နိုင်တယ်။

### Concept 2 — Circuit Breaking

အိမ်တွေမှာ breaker တပ်ကြတယ်။ လျှပ်စစ်ပစ္စည်းတစ်ခုခု အပူရှော့ဖြစ်ပြီး current က မစီးသင့်တဲ့နေရာက ဖြတ်စီးနေရင် breaker ကျပြီး current ကို ဖြတ်ပစ်လိုက်တယ်။ အပူလွန်ပြီး မီးလောင်တာ မဖြစ်တော့ဘူး။
Microservice မှာလည်း breaker လိုတယ်။ Cart service က users service ဆီ request ပို့ပြီး fail သွားရင် retry လုပ်မယ်။ ဒါပေမယ့် ဘယ်နှကြိမ် ကြိုးစားမလဲ limit ရှိရမယ်။
ဥပမာ လေးကြိမ် limit ဆိုရင် လေးကြိမ်ထိ ကြိုးစားကြည့်လို့မှ မရသေးရင် breaker trip ရမယ်။ ဘာမှ မထူးတာကို ဆက်ပို့နေရင် တစ်ဖက် server က ပြုံ့ရောက်လာတဲ့ request တွေကနေ ရုန်းမထွက်နိုင်အောင် ဖြစ်သွားမယ်။
Circuit break လိုက်ပြီးရင် ဘယ်လောက်ကြာကြာ break မလဲ circuit timeout ရှိရတယ်။ အဲဒီကာလ ကျော်ရင် request ပမာဏ နည်းနည်းပဲ လွှတ်ပေးပြီး breaker ကို ပြန်ပိတ်သင့်မပိတ်သင့် ဆုံးဖြတ်ရတယ်။ ဒါကို half-open state လို့ ခေါ်တယ်။
Breaker ကျနေတုန်းမှာ cache ထဲက data ပြန်ပေးတာ၊ default value ပြန်ပေးတာက ကောင်းတဲ့ practice ဖြစ်တယ်။ အရေးကြီးတာက မရမှန်းသိသိနဲ့ downstream ကို ဆက်မခေါ်ဖို့ပဲ။
ဘယ် error code တွေကိုပဲ retry မလဲဆိုတာလည်း အရေးကြီးတယ်။ HTTP 500 ကို retry တာက ဖြစ်သင့်ပေမယ့် 404 ကို ပြန် try တာက အဓိပ္ပါယ် မရှိဘူး။ Request ကိုယ်တိုင်က မှားနေတာဖြစ်လို့ retry လုပ်လည်း အတူတူပဲ ပြန်လာမယ်။
Circuit breaker အတွက် Netflix ရဲ့ Hystrix က နာမည်ကြီး Java library ဖြစ်ခဲ့တယ်။

### Concept 3 — Service Discovery

Service discovery က လမ်းညွှန်စာအုပ်လိုပဲ။ ဘယ် service ဘယ်မှာ ရှိတယ်ဆိုတဲ့ အချက်အလက်တွေကို query လို့ရတဲ့ software ဖြစ်တယ်။
Monolith ခေတ်မှာ traffic များလာရင် ပိုကြီးတဲ့ server ပေါ် ပြောင်း run တဲ့ vertical scaling နဲ့ ဖြေရှင်းခဲ့ကြတယ်။ CPU လေးကနေ ခြောက်၊ memory 4GB ကနေ 8GB တိုးတာမျိုး ဖြစ်တယ်။
Horizontal scaling က instance တွေ ပွားထုတ်တာဖြစ်ပေမယ့် monolith မှာ feature တစ်ခုတည်းကို ကွက် scale လို့ မရဘူး။ Session နဲ့ cache တွေကို local မှာ သိမ်းထားတဲ့ stateful design ကလည်း horizontal scaling နဲ့ မကိုက်ဘူး။
Microservice နဲ့ cloud native ခေတ်မှာ stateless design ကို ပိုသုံးလာတဲ့အတွက် horizontal scaling ကောင်းလာပေမယ့် IP address နဲ့ port တွေ အတည်တကျ မရှိတော့ဘူး။ အခု users service အတွက် server ၁၀ လုံး ရှိပေမယ့် ခဏနေ ၅ လုံးပဲ ကျန်တာ ဖြစ်နိုင်တယ်။
ဖြေရှင်းနည်းက instance တွေကို discovery server မှာ register လုပ်စေပြီး ဆက်သွယ်ချင်တဲ့ upstream service တွေက endpoint တွေ query လုပ်တာဖြစ်တယ်။ Users service replica လေးခု register ထားရင် cart က query လိုက်တာနဲ့ endpoint လေးခု ရလာမယ်။
Netflix ရဲ့ Eureka က service discovery အတွက် သုံးနိုင်တဲ့ Java library ဖြစ်တယ်။ Kubernetes မှာတော့ ဒီအလုပ်ကို DNS နဲ့ EndpointSlice object တွေက လုပ်ပေးတယ်။

### Concept 4 — API Gateway

Microservice တစ်ခုစီက သူတို့ဆီ ရောက်လာမယ့် request တွေကို validate လုပ်ဖို့ လိုတယ်။ Application layer မှာ JWT နဲ့ စစ်တာဖြစ်စေ၊ transport layer မှာ TLS နဲ့ စစ်တာဖြစ်စေ identity ကို validate လုပ်နိုင်တယ်။
Rate limiting လို့ခေါ်တဲ့ throttling လည်း လုပ်ထားဖို့ လိုတယ်။ ဒါတွေက inbound အတွက်တင် မဟုတ်ဘူး၊ outbound မှာလည်း လိုတယ်။ ကိုယ်ဆက်သွယ်မယ့် server က စိတ်ချရလား identity စစ်ရမယ်၊ rate limit ရှိရင် သူ့ limit ကို လိုက်နာရမယ်။
Netflix ရဲ့ Zuul က API gateway library ဖြစ်ခဲ့တယ်။ ဒါပေမယ့် library ပုံစံရဲ့ ပြဿနာက အပေါ်မှာ ပြောခဲ့တဲ့အတိုင်း coupling ဖြစ်တယ်။

### The Sidecar: From Library to Proxy

ဖြေရှင်းနည်းက ဒီ feature တွေကို သီးသန့် application တစ်ခုအဖြစ် ရေးပြီး main app နဲ့ တွဲပေးလိုက်တာဖြစ်တယ်။ အဲဒီ application ကို proxy လို့ ခေါ်ပြီး main app ရဲ့ traffic အဝင်အထွက်ကို proxy က တဆင့် ဖြတ်သွားစေတယ်။ ဒါကို sidecar pattern လို့ ခေါ်တယ်။
Proxy က service discovery၊ client-side load balancing၊ circuit breaker၊ rate limiting တွေအပြင် request ပမာဏ၊ ပျမ်းမျှ latency၊ fail နေတဲ့ request ရာခိုင်နှုန်း စတဲ့ metric တွေပါ ပေးနိုင်တယ်။
Traffic က proxy က တဆင့် ဘယ်လို ဖြတ်သွားလဲ ကြည့်ပါ။ App က HTTP GET request ပို့ဖို့ HTTP client က destination ဆီ TCP socket ဖွင့်ပြီး byte တွေ ရေးလိုက်တယ်။
ဒါပေမယ့် iptables တွေက အဲဒီ traffic ကို proxy ဆီ route ပေးဖို့ rule တွေ ထည့်ရေးထားရင် တကယ်တမ်း ရောက်သွားတာက လိုချင်တဲ့ destination ဆီ မဟုတ်ဘဲ proxy ဖြစ်လိမ့်မယ်။ App ကိုယ်တိုင်က proxy ရှိနေတာတောင် သိစရာ မလိုဘူး။
Proxy က byte တွေကို ဖတ်ပြီး HTTP/1 လား HTTP/2 လား protocol ဖမ်းတယ်။ Destination endpoint တွေ ရအောင် service discovery registry ကို query လုပ်တယ်။ Load balancing algorithm နဲ့ endpoint တစ်ခု ရွေးတယ်။ Circuit break ဖို့ လိုရင် break တယ်။ TLS handshake စပြီး encryption လုပ်တယ်။ Retry ဖို့ လိုရင် budget ရှိသလောက် try တယ်။ Response ကို main app စောင့်နေတဲ့ port ဆီ TCP stream အဖြစ် ပြန်ပို့ပေးတယ်။
ဒါက service mesh ရဲ့ သဘောတရားပဲ ဖြစ်တယ်။ Istio နဲ့ Linkerd က ဒီ feature တွေကို လက်တွေ့ လုပ်ပေးနိုင်တဲ့ software တွေ ဖြစ်တယ်။
Istio က Google၊ IBM၊ Lyft သုံးကုမ္ပဏီ ပေါင်းရေးတဲ့ project ဖြစ်ပြီး အသုံးအများဆုံး mesh project ဖြစ်တယ်။ Linkerd က သူ့ထက် အများကြီး ပိုသေးပြီး lightweight ဖြစ်တယ်။ Harry ကိုယ်တိုင်က Linkerd ပိုသုံးတယ်လို့ ပြောတယ်။
Concept တွေကို နားလည်ပြီးရင် Istio ဖြစ်ဖြစ် Linkerd ဖြစ်ဖြစ် လေ့လာဖို့ မခက်တော့ဘူး။ Tool က configuration ဖြစ်သွားတယ်။

### mTLS Inside the Mesh

Module 16 မှာ ပြောခဲ့တဲ့ mTLS က mesh ထဲမှာ အလိုအလျောက် ရလာတဲ့ အရာဖြစ်တယ်။ Sidecar proxy က TLS handshake ကို app အစား လုပ်ပေးတဲ့အတွက် app code မှာ certificate စီမံစရာ မလိုဘူး။
ပထမဆုံး mesh Linkerd version 1 မှာ mTLS ပါမလာခဲ့ဘူး။ Istio က စမိတ်ဆက်ပေးခဲ့ပြီး Linkerd version 2 မှာ ပါလာတယ်။
mTLS ပါတော့ service အချင်းချင်း ကြားမှာ authentication ရော authorization ပါ လုပ်နိုင်သွားတယ်။ ဘယ် service တွေကသာ ဘယ် service ကို ခေါ်ခွင့်ရှိတယ်ဆိုတာမျိုး endpoint အလိုက် ပိတ်လို့ရသွားတယ်။
ဒါက network အတွင်းပိုင်းဆိုပြီး မယုံတဲ့ zero-trust သဘောတရားရဲ့ လက်တွေ့ အကောင်အထည်ဖော်မှု ဖြစ်တယ်။ Cloud backbone ကြီးက secure ဖြစ်တယ်ပြောလည်း ကိုယ့် traffic ကို ကိုယ် encrypt လုပ်ရတယ်။

### The Mesh Tax: Pricing the Sidecar

Proxy hop အပို ပါလာတဲ့အတွက် performance ဘယ်လောက် ထိခိုက်နိုင်လဲ ဆိုတာ မေးသင့်တဲ့ မေးခွန်းဖြစ်တယ်။ Harry က ဒါကို ကိန်းနဲ့ ဖြေတယ်။
TCP connection state ကို application container မှာရော proxy container မှာပါ ထိန်းရမယ်။ Kernel buffer နှစ်စုံစာ လိုမယ်။ နှစ်ကြိမ် parse လုပ်ရမယ်။ Network stack ကို နှစ်ခါ ဖြတ်ရမယ်။ လိုအပ်ရင် app နဲ့ proxy ကြား packet reassembly ပြန်လုပ်ရမယ်။
Latency ဘက်က ကြည့်ရင် request တစ်ခုကို 2-3 ms ဝန်းကျင် ပိုတိုးသွားစေနိုင်တယ်။ ဒါပေမယ့် ကောင်းတဲ့အချက်က kube-proxy က တဆင့် NAT လုပ်စရာ မလိုဘဲ bypass လို့ရသွားတယ်။
Article 54 မှာ benchmark data ကို ပိုပြင်းပြင်း ပြထားတယ်။ 200 rps ရှိတဲ့ application တစ်ခုရဲ့ tail latency benchmark မှာ 20 ms ဝန်းကျင် ရှိတဲ့ request တစ်ခုက Linkerd mesh နဲ့ဆိုရင် 90 ms လောက် ဖြစ်သွားပြီး overhead 70 ms ရှိတယ်။ Istio နဲ့ဆိုရင် 220 ms လောက် ဖြစ်သွားပြီး overhead 200 ms အထိ တက်သွားတာ တွေ့ရတယ်။
ဒီ benchmark က application က service ဘယ်နှစ်ခုကို span ရလဲ၊ routing rule တွေ ဘယ်လောက် ရှုပ်ထွေးလဲဆိုတဲ့အပေါ် မူတည်ပြီး ပြောင်းနိုင်တယ်။ ဒါပေမယ့် request တိုင်းအတွက် latency tax ပေးနေရတယ်ဆိုတဲ့ အချက်ကို သိထားဖို့ လိုတယ်။
Resource ဘက်မှာ traffic နဲ့ network policy ပမာဏ သင့်တင့်ပြီး pod ၁၀၀ လောက် ရှိတဲ့ cluster မှာ vCPU 2-10 နဲ့ memory 2-8G လောက် သုံးရနိုင်တယ်လို့ တွက်ထားရမယ်။
Proxy ရဲ့ performance ကို bare-metal နီးနီး ရအောင် garbage collector မပါတဲ့ C၊ C++၊ Rust လို system language တွေ ရွေးသုံးသင့်တယ်။ Istio ရဲ့ proxy Envoy က C++ သုံးထားပြီး Linkerd က Rust သုံးထားတယ်။
Istio မှာ Ambient Mesh ဆိုပြီး daemonset တွေ သုံးပြီး shared proxy သဘောနဲ့ resource usage လျှော့ချဖို့ ကြိုးစားလာတာ တွေ့ရတယ်။ ဒါပေမယ့် ဒါက security ဘက်ကို အားနည်းသွားစေပြန်တယ်။ Security boundary က pod-level မှာ မဟုတ်တော့ဘဲ node-level ကို ရောက်သွားတဲ့ trade-off ရှိတယ်။

### eBPF and XDP: Moving the Fast Path into the Kernel

Article 54 က နောက်တစ်ဆင့်ကို သွားတယ်။ Sidecar overhead ကို လျှော့ချဖို့ daemon-based mesh တွေဆီ ပြန်လည်ဖို့ ကြိုးစားလာကြတယ်။ Sidecar တွေကို pod တစ်ခုချင်းစီမှာ မထည့်တော့ဘဲ node တစ်ခုချင်းစီမှာ ထားတဲ့ design ဖြစ်တယ်။
လာမယ့် ဆယ်စုနှစ်မှာ အဖြေက eBPF-powered mesh တွေ ဖြစ်လာမယ်လို့ Harry က ယူဆတယ်။ eBPF ဆိုတာ kernel module ရေးစရာ မလိုဘဲ kernel space ထဲ code run လို့ရစေတဲ့ kernel API ဖြစ်တယ်။
အလုပ်လုပ်ပုံက trigger-based ဖြစ်တယ်။ Packet တွေ ရောက်လာရင် အသိပေးပါဆိုပြီး register လုပ်ထားရင် NIC ကို packet ရောက်လာတဲ့အခါ network driver က eBPF program ကို အရင် လှမ်းအသိပေးတယ်။
eBPF က iptables လုပ်နေကျ packet filter လုပ်တာ၊ forward လုပ်တာ၊ drop ပစ်တာတွေအပြင် packet ဖတ်တာ၊ ပြင်တာ၊ အသစ်ဆောက်တာတွေပါ လုပ်လို့ရတယ်။
Kernel module တွေ ဘာလို့ မသုံးလဲဆိုရင် အကြောင်းနှစ်ခု ရှိတယ်။ ပထမ portability ဖြစ်တယ်။ Kernel module တွေက kernel version နဲ့ configuration တွေနဲ့ tight coupling ဖြစ်နေတဲ့အတွက် port လုပ်ဖို့ မလွယ်ဘူး။ eBPF API က backward compatibility ရော cross-distro portability ပါ အာမခံတယ်။
ဒုတိယ safety ဖြစ်တယ်။ Kernel module က kernel လုပ်လို့ရသမျှ အကုန် လုပ်လို့ရတယ်။ Bug တစ်ခုက pod တွေ တန်းစီတင်ထားတဲ့ node တစ်ခုလုံးကို ဆွဲချသွားနိုင်တယ်။
eBPF မှာတော့ constraint တွေ များတယ်။ Unbounded loop သုံးလို့ မရဘူး။ Stack ပေါ်မှာ local variable သိမ်းဖို့ 512 bytes ပဲ ခွင့်ပြုတယ်။ Random memory access မရဘူး။ 512 bytes ထက် ပိုသိမ်းချင်ရင် KV ပုံစံ eBPF map ရှိတယ်။ ဒါကြောင့် eBPF program တစ်ခု safe ဖြစ်မဖြစ် kernel က ကြိုစစ်လို့ရတယ်။
Kubernetes ပေါ်မှာ packet path က ဒီလိုသွားတယ်။ CNI plugin က pod တစ်ခုအတွက် network namespace တစ်ခု ဆောက်တယ်။ Namespace တစ်ခုကို host ပေါ်မှာ veth အတွဲတစ်ခုနဲ့ ကိုယ်စားပြုတယ်။ Veth ဆိုတာ တကယ့် physical NIC လိုပဲ kernel က pretending လုပ်ပြီး ဆောက်ထားတဲ့ virtual interface ဖြစ်တယ်။ အဲဒီ veth အတွဲက memory ပေါ်မှာပဲ ရှိတယ်။
Host ရဲ့ NIC ကို packet ရောက်လာတဲ့အခါ NIC driver က L2 ethernet frame တွေကို metadata ထည့်ပြီး xdp_md struct တွေအဖြစ် ဆောက်၊ eBPF XDP program ကို ပေးလိုက်တယ်။
eBPF program က XDP_REDIRECT action နဲ့ ပြန်ခေါ်ပေးရင် NIC driver က packet တွေကို pod ရဲ့ veth ထဲ forward လုပ်ဖို့ dev_queue_xmit ကို ခေါ်လိုက်တယ်။ Veth က memory ပေါ်မှာပဲ ရှိတဲ့အတွက် forward လုပ်တယ်ဆိုတာ sk_buff တွေကို memory ပေါ် ဟိုကနေ ဒီ ရွှေ့လိုက်တဲ့ သဘောပဲ။
Veth driver က pod ရဲ့ eth0 ဆီ skb တွေ queue ပေးလိုက်ပြီး kernel က byte stream ဆောက်ပြီး application နားထောင်နေတဲ့ socket ဆီ ပို့ပေးလိုက်တယ်။ ဒီ process အစအဆုံးမှာ iptables ကို မဖြတ်လိုက်ရဘူး။

### Why eBPF Cannot Replace the Sidecar Entirely

eBPF က performance ကောင်းရင် ဘာလို့ sidecar mesh တွေပဲ ဆက်သုံးနေကြသေးလဲ ဆိုတဲ့ မေးခွန်း ရှိတယ်။ အဖြေက eBPF က application protocol တွေကို ကောင်းကောင်း handle မလုပ်နိုင်လို့ပဲ။
Kernel ထဲမှာ eBPF လုပ်လို့ရတဲ့ limitation က တင်းကျပ်လွန်းတယ်။ 512 bytes ကန့်သတ်ချက်၊ exhaustive code path စတာတွေကြောင့် L7 feature တွေ ပေးဖို့ မဖြစ်နိုင်ဘူး။
TLS handshake နဲ့ SSL termination ကို eBPF ထဲမှာပဲ လုပ်ဖို့ဆိုတာ မဖြစ်နိုင်ဘူး။ Retry နဲ့ circuit breaking လို stateful session သဘောပါတဲ့ feature တွေကလည်း trigger-based သွားတဲ့ eBPF နဲ့ မကိုက်ဘူး။
ဒီ limitation တွေက technology ကြောင့် မဟုတ်ဘဲ kernel space ကို ကာကွယ်ဖို့ ထားရတဲ့ security check တွေ ဖြစ်တဲ့အတွက် အနာဂတ်မှာလည်း အများကြီး ပြောင်းလာဖို့ မရှိဘူး။
ဒါပေမယ့် hybrid ပုံစံက အလားအလာ များတယ်။ TLS၊ authentication၊ authorization စတဲ့ identity feature တွေ၊ retry၊ circuit breaking စတဲ့ resiliency feature တွေကို sidecar က လုပ်ပြီး L3/L4 routing ကို eBPF က လုပ်တာမျိုး ဖြစ်တယ်။
အဲဒီလိုဆိုရင် request တစ်ခုအတွက် kernel traversal နှစ်ခါ သက်သာသွားမယ်။ Calico၊ Cilium စတဲ့ CNI plugin တွေက L4 routing ကိုပါ တာဝန်ယူလာနိုင်ကြပြီး DaemonSet သုံးပြီး eBPF map တွေကို up-to-date ဖြစ်အောင် maintain လုပ်ပေးကြတယ်။

### Why Client-Side Load Balancing: kube-proxy and the HTTP/2 Problem

Article 63 က client-side load balancing ဘာလို့ လိုအပ်တာလဲ ဆိုတာကို နက်နက်နဲနဲ ရှင်းပြတယ်။
Kubernetes မှာ service တစ်ခုရဲ့ နောက်က backend pod တွေကို ဆက်သွယ်တဲ့အခါ client pod တွေက virtual IP ကိုပဲ သိဖို့ လိုတယ်။ DNS ကနေ resolve ဖြစ်လာတဲ့ virtual IP ဆီ သွားမယ့် packet တွေက kernel ဆီ ရောက်တယ်။
Kernel က iptables rule တွေ ဖတ်ပြီး backend pod တစ်ခုရဲ့ IP နဲ့ destination NAT လုပ်ပေးလိုက်တယ်။ အဲဒီ rule တွေကို ရေးနေတာက kube-proxy ဆိုတဲ့ component ဖြစ်တယ်။ Node တိုင်းပေါ်မှာ kube-proxy ရှိဖို့ လိုပေမယ့် data path ထဲမှာတော့ kube-proxy ကိုယ်တိုင် မပါဘူး။
ဆိုတော့ Kubernetes networking က service၊ kernel၊ iptables၊ kube-proxy လေးခု ပေါင်းပြီး stateful network load balancer အဖြစ် အလုပ်လုပ်နေတဲ့ design ဖြစ်တယ်။
ပြဿနာက built-in load balancing က connection level မှာ ဖြစ်နေတာပဲ။ Request တစ်ခုကို connection တစ်ကြောင်းနှုန်း ဆောက်သွားရင် balance ဖြစ်ကောင်း ဖြစ်နိုင်တယ်။ ဒါပေမယ့် TCP handshake နဲ့ teardown တွေက resource စျေးကြီးတဲ့အတွက် HTTP/1.1 မှာ keep-alive connection သုံးကြတယ်။
Keep-alive က connection ကို reuse လုပ်နိုင်ပေမယ့် request-response cycle တွေက sequential ပဲ ဖြစ်တယ်။ Response ပြန်မရောက်သေးဘဲ နောက် request ပို့လို့ မရဘူး။ Pipelining နဲ့ဆိုရင် ပို့ထားလို့ရပေမယ့် server ဘက်မှာ response တွေကို order အတိုင်း ပြန်ရတဲ့အတွက် ရှေ့ဆုံး request က heavyweight ဖြစ်နေရင် head-of-line ပြဿနာ ဖြစ်တယ်။
HTTP/2 မှာ ဒါတွေကို ဖြေရှင်းလာခဲ့တယ်။ Binary frame သုံးလိုက်တဲ့အတွက် transport က ပိုကျစ်လစ် ပိုမြန်လာတယ်။ Frame stream တစ်ခုထဲက frame တွေကို ID တပ်ပေးလိုက်တဲ့အတွက် request တွေကို order စောင့်စရာ မလိုဘဲ parallelism အစစ် ရတယ်။
ဒါပေမယ့် Kubernetes က connection level မှာ load balance လုပ်တဲ့အတွက် gRPC လို HTTP/2 သုံးထားတဲ့ protocol တွေမှာ တိုင်ပတ်တော့တယ်။ Client နှစ်ခုက backend နှစ်ခုကို HTTP/2 connection တစ်ခုစီ ဖွင့်ပြီး gRPC call တွေ ပို့နေမယ်ဆိုရင် demand ပိုများတဲ့ client ကို serve နေရတဲ့ backend က overload ပိုဖြစ်နေမယ်။ Balance မဖြစ်တော့ဘူး။
ကိန်းနဲ့ မြင်ကြည့်ပါ။ Client A က တစ်စက္ကန့်ကို request ၁၀၀၀ ပို့ပြီး client B က ၁၀ ပဲ ပို့တယ်။ Connection level မှာ တစ်ယောက်တစ်ခု ရတဲ့အတွက် backend တစ်ခုက ၁၀၀၀ ကို ခံရပြီး နောက်တစ်ခုက ၁၀ ပဲ ခံရတယ်။ Request level မှာ balance လုပ်မှ နှစ်ခုလုံး ၅၀၅ စီ ရမယ်။
ဖြေရှင်းနည်းက load balancing ကို client နဲ့ နီးနိုင်သမျှ နီးအောင် push ထားတာဖြစ်တယ်။ Client က backend တစ်ခုအတွက် healthy IP တွေ အကုန်လုံး ရမှ ဖြစ်မယ်။
Kubernetes မှာ backend IP တွေ အကုန် လိုချင်ရင် API server ကနေ endpoint နဲ့ endpoint slice object တွေကို query လုပ်လိုက်ရုံပဲ။ ဒါပေမယ့် weight နဲ့ priority တွေ ပါမလာတဲ့အတွက် client ကိုယ်တိုင်က performance-based load balancing လုပ်ရတယ်။
ရွေးချယ်စရာ နှစ်ခု ရှိတယ်။ Application level မှာပဲ weight နဲ့ saturation တွက်မလား၊ mesh layer သုံးပြီး offload လုပ်မလား ဖြစ်တယ်။
Mesh သုံးလိုက်ရင် latency၊ error rate စတဲ့ traffic metric တွေအပေါ် မူတည်ပြီး weight တွက်ပေးနိုင်တယ်။ ဒါပေမယ့် application ကပဲ သိနိုင်မယ့် query weight၊ node အလိုက် resource variation စတာတွေကို ထည့်မစဉ်းစားနိုင်တဲ့အတွက် fine-grained route decision တွေ ချလို့မရဘူး။
နောက်ပြီး mesh control plane မှာ Envoy နဲ့ linkerd2-proxy တို့ မြင်ရတဲ့ saturation က global မဟုတ်တဲ့ local view ဖြစ်တယ်။ ကိုယ့်ဆီက မြင်ရတဲ့ အခြေအနေပဲ ဖြစ်ပြီး cluster တစ်ခုလုံးရဲ့ အခြေအနေ မဟုတ်ဘူး။

### Headless Services, Warm-Up, and Graceful Shutdown

Simplicity ကို control နဲ့ trade လုပ်ပြီး application level option ကို ရွေးမယ်ဆိုရင် headless service သုံးနိုင်တယ်။ Backend service ကို query လိုက်ရင် သူ့ကို back ထားတဲ့ multiple A record တွေ ရလာမယ်။
Client pod တွေက အဲဒီ record တွေထဲက သင့်တော်မယ့် subset ကို ရွေးပြီး ကိုယ့် system ရဲ့ nature အတွက် optimal အဖြစ်ဆုံး load balancing လုပ်လို့ရတယ်။
Streaming service တစ်ခုအတွက် headless service သုံးခဲ့တဲ့ Harry ရဲ့ အတွေ့အကြုံအရ ကောင်းတဲ့အချက် သုံးခု ရှိတယ်။
ပထမ client တွေက backend တွေကို predictable နဲ့ deterministic ဖြစ်အောင် ချိတ်လို့ရသွားတယ်။ Intermediate layer တွေရဲ့ implementation အပေါ် မှီခိုဖို့ မလိုတော့ဘူး။
ဒုတိယ backend pod က traffic လက်ခံဖို့ ready မဖြစ်သေးခင် initialization နဲ့ handshake တွေ ကြိုလုပ်လို့ရသွားတယ်။ အဲဒီ streaming service က Netty ပေါ်မှာ ရေးထားတဲ့အတွက် JVM warm-up လုပ်ရပြီး local database ကိုလည်း startup မှာ populate လုပ်ရတယ်။
ဒီအချိန်အတွင်းမှာ readiness check က ready ဖြစ်ဦးမှာ မဟုတ်ပေမယ့် client တွေနဲ့ handshake ကြိုလုပ်ထားနိုင်တယ်။ Subset algorithm အပေါ် မူတည်ပြီး backend တစ်ခုက client စုစုပေါင်းရဲ့ ၇၀ ကနေ ၉၀ ရာခိုင်နှုန်းလောက်မှာ ပါနေဖို့ သေချာတဲ့အတွက် handshake ကို ready ဖြစ်တဲ့အထိ စောင့်ပြီး delay လိုက်တာက resource ဖြုန်းရာ ကျလိမ့်မယ်။ Tail latency လည်း တက်နိုင်တယ်။
တတိယ graceful shutdown မှာ ပိုပြီး fine-grained control ရတယ်။ Backend pod တစ်ခုက deletion mark ရပြီဆိုတာနဲ့ endpoint slice ထဲက ဖြုတ်ခံရတယ်။ Client က ဒါကို aware မဖြစ်ဘူးဆိုရင် remediation logic မရှိတဲ့အတွက် ကျန်နေတဲ့ backend pod တွေပေါ် ဝန်ပိစေလိမ့်မယ်။
Backend ဆီက explicit shutdown notice ရခဲ့မယ်ဆိုရင် client က ရွေးလို့ရတယ်။ Planned shutdown ဥပမာ rollout ဆိုရင် client က subset ပြန်တွက်နိုင်တယ်။ Unplanned shutdown ဥပမာ crash ဆိုရင်တော့ scaling layer က capacity ပြန်မဖြည့်ပေးနိုင်သေးခင် client ကိုယ်တိုင်က backpressure လုပ်ပြီး အရေးမကြီးတဲ့ query တွေ drop ပစ်တာ၊ ပို aggressive ဖြစ်တဲ့ throttling လုပ်တာ စသဖြင့် လိုလိမ့်မယ်။

### Timeouts, Retries, Bulkheads: Budget Math (Extension — beyond Harry's blog)

ဒီ အပိုင်းက extension ဖြစ်တယ်။ Harry ရဲ့ circuit breaker အကြောင်းကို ကိန်းနဲ့ ပိုချဲ့ထားတာဖြစ်တယ်။
Timeout ကို အဆင့်တိုင်းမှာ ထားပါ။ Client timeout က downstream timeout တွေရဲ့ စုစုပေါင်းထက် တိုနေရင် request က အမြဲ fail နေမယ်။ ဥပမာ client က ၅ စက္ကန့် စောင့်ပြီး downstream သုံးခုက တစ်ခုကို ၃ စက္ကန့်စီ စောင့်ရင် စုစုပေါင်း ၉ စက္ကန့် ဖြစ်သွားပြီး client က အရင် လက်လျှော့သွားမယ်။
Retry budget ကို တွက်ပါ။ Service တစ်ခုက တစ်စက္ကန့်ကို request ၁၀၀ လက်ခံနိုင်ပြီး client တွေက တစ်ခုကို သုံးကြိမ်စီ retry လုပ်ရင် downstream ကျတဲ့အခါ load က ၄၀၀ အထိ တက်သွားနိုင်တယ်။ Retry က ပြန်ထဖို့ ကြိုးစားနေတဲ့ service ကို ပိုပြီး ဖိထားသလို ဖြစ်သွားတယ်။
ဒါကြောင့် retry ကို စုစုပေါင်း request ရဲ့ ရာခိုင်နှုန်းတစ်ခုအဖြစ် ကန့်သတ်တဲ့ retry budget ပုံစံ သုံးကြတယ်။ ဥပမာ မူလ request ရဲ့ ၁၀ ရာခိုင်နှုန်းထက် ပိုပြီး retry မလုပ်ရဘူးဆိုတဲ့ စည်းကမ်းမျိုး ဖြစ်တယ်။
Exponential backoff နဲ့ jitter ထည့်ပါ။ Client အားလုံးက တစ်ချိန်တည်း retry လုပ်ရင် thundering herd ဖြစ်ပြီး ပြန်ထလာတဲ့ service ကို ချက်ချင်း ပြန်ချသွားနိုင်တယ်။ Jitter က retry အချိန်တွေကို ကျပန်း ဖြန့်ပေးတယ်။
Bulkhead က သင်္ဘောရဲ့ အခန်းခွဲထားတဲ့ ပုံစံကနေ လာတာဖြစ်တယ်။ Connection pool တွေကို downstream အလိုက် ခွဲထားရင် တစ်ခု ကျသွားတဲ့အခါ သူ့ pool ပဲ ပြည့်သွားပြီး တခြား service တွေဆီ သွားမယ့် request တွေက ဆက်သွားနိုင်သေးတယ်။ Pool တစ်ခုတည်း မျှသုံးရင် ကျတဲ့ downstream တစ်ခုက thread အကုန်လုံးကို ဆွဲထားပြီး system တစ်ခုလုံး ရပ်သွားနိုင်တယ်။

### When Mesh Is Overkill for William's Scale (Extension — beyond Harry's blog)

ဒီ အပိုင်းလည်း extension ဖြစ်တယ်။ William ရဲ့ လက်ရှိ scale မှာ service mesh က လိုမလို ဆုံးဖြတ်ဖို့ ဖြစ်တယ်။
Mesh က တန်ဖိုးရှိလာတာက service အရေအတွက် များလာပြီး team တွေ များလာတဲ့အခါဖြစ်တယ်။ Service ဆယ်ခုအောက်၊ team တစ်ခုတည်းဆိုရင် mesh ရဲ့ operational cost က အကျိုးထက် ပိုများတတ်တယ်။
William ရဲ့ setup မှာ Worker၊ origin VPS၊ panel ဆိုပြီး အစိတ်အပိုင်း သုံးခုလောက်ပဲ ရှိတယ်။ ဒီနေရာမှာ mesh ထည့်တာက latency tax နဲ့ complexity ကို အလကား ပေးရတာဖြစ်တယ်။
အစားထိုး လုပ်သင့်တာတွေက Cloudflare ကို gateway အဖြစ် သုံးတာ၊ Worker မှာ rate limiting ထည့်တာ၊ origin ဆီ သွားတဲ့အခါ timeout နဲ့ retry budget သတ်မှတ်တာ၊ health check နဲ့ monitoring ထားတာတွေ ဖြစ်တယ်။
Mesh concept တွေကို သိထားတာက တန်ဖိုးရှိတယ်။ ဘာလို့လဲဆိုတော့ Cloudflare ကိုယ်တိုင်က ကိုယ့်အစား mesh အလုပ်တွေ လုပ်ပေးနေတာ ဖြစ်တယ်။ Concept နားလည်ရင် Cloudflare setting တွေကို ဘာကြောင့် ချရလဲ သိလာတယ်။
စည်းကမ်းက ဒီလိုပဲ။ ပြဿနာ မရှိသေးဘဲ tool မထည့်ပါနဲ့။ Service များလာပြီး mTLS၊ traffic splitting၊ observability ကို app တိုင်းမှာ လိုက်ထည့်ရတာ ပင်ပန်းလာတဲ့နေ့က mesh စဉ်းစားရမယ့်နေ့ ဖြစ်တယ်။

## Real-Life Cases

Harry ရဲ့ streaming service case က headless service ရဲ့ တန်ဖိုးကို ပြတယ်။ JVM warm-up နဲ့ local database populate လုပ်ရတဲ့ backend တွေမှာ readiness မဖြစ်သေးခင် handshake ကြိုလုပ်နိုင်တာက tail latency ကို သိသိသာသာ လျှော့ချပေးတယ်။
နောက်တစ်ခု သူ့ ledger architecture case ဖြစ်တယ်။ Generic load-balancer retry တွေက overload ကို ပိုဆိုးသွားစေခဲ့ပြီး retry မှာ quota နဲ့ backend propagation status လိုတယ်ဆိုတာ သင်ခန်းစာ ရခဲ့တယ်။ Module 17 ရဲ့ retry budget extension က အဲဒီ scar ကနေ လာတာဖြစ်တယ်။
William ရဲ့ VPN မှာ user တွေ Singapore origin ဆီ တိုက်ရိုက် ချိတ်နေတဲ့ ပုံစံကို စဉ်းစားပါ။ Origin တစ်လုံးတည်း ကျသွားရင် user အကုန် ပြတ်သွားတယ်။ ဒါက single point of failure ဖြစ်တယ်။
Client-side load balancing သဘောတရားကို VPN app ထဲမှာ သုံးလို့ရတယ်။ App က server စာရင်းကို သိပြီး latency အနည်းဆုံး server ကို ရွေးချိတ်တာ၊ တစ်ခု ကျရင် နောက်တစ်ခုဆီ failover လုပ်တာမျိုးက mesh မလိုဘဲ ရတဲ့ resilience ဖြစ်တယ်။
School system မှာတော့ Apps Script နဲ့ Sheets က downstream service တွေ ဖြစ်တယ်။ Sheets API က rate limit ထိရင် retry ကို backoff နဲ့ လုပ်ပြီး circuit breaker သဘောမျိုး ခဏ ရပ်ထားတာက system ကို ဆက်လည်စေတယ်။

## What Would Harry Ask Here?

- ဒီ request က service ဘယ်နှစ်ခုကို ဖြတ်သွားရလဲ။ တစ်ခုချင်းစီရဲ့ availability ကို မြှောက်ကြည့်ပြီးပြီလား။
- Downstream တစ်ခု ကျသွားရင် ကိုယ့် system က ဘာလုပ်မလဲ။ ဆက်ခေါ်နေမှာလား၊ breaker trip မှာလား။
- Retry လုပ်နေတာက ပြန်ထဖို့ ကြိုးစားနေတဲ့ service ကို ကူညီနေတာလား၊ ဖိထားနေတာလား။
- Load balancing decision ကို ဘယ်နေရာမှာ ချတာလဲ။ Client နဲ့ နီးလား၊ ဝေးလား။
- HTTP/2 ဒါမှမဟုတ် gRPC သုံးနေရင် connection-level balancing က balance ဖြစ်ပါ့မလား။
- Mesh ထည့်ရင် latency tax ဘယ်လောက် ပေးရမလဲ။ အဲဒီ tax ကို ပေးရတာ တန်တဲ့ ပြဿနာ တကယ် ရှိလား။
- Service တစ်ခု shutdown လုပ်တဲ့အခါ client တွေက သိလား။ Graceful shutdown ကို စမ်းကြည့်ပြီးပြီလား။
- ဒီ technical concern ကို app code ထဲ ထည့်မလား၊ သီးသန့် layer ခွဲထုတ်မလား။

## Lab — Do It on Your Lab VPS

ဒီ lab ကို lab VPS ပေါ်မှာပဲ လုပ်ပါ။ Production ပေါ်မှာ မစမ်းပါနဲ့။ Docker ရှိဖို့ လိုတယ်၊ မရှိရင် အရင် သွင်းပါ။
အရင်ဆုံး lab VPS ကို ဝင်ပါ။
```bash
ssh user@203.0.113.10
```
ဝင်ပြီးရင် backend သုံးခု run ကြည့်ပါ။ တစ်ခုချင်းစီက ကိုယ့် hostname ကို ပြန်ပြောတဲ့ tiny server ဖြစ်တယ်။
```bash
docker run -d --name backend1 -p 8081:80 example.com/whoami:latest
```
Container ID ထွက်လာမယ်။ နောက်နှစ်ခုကိုလည်း run ပါ။
```bash
docker run -d --name backend2 -p 8082:80 example.com/whoami:latest
```
```bash
docker run -d --name backend3 -p 8083:80 example.com/whoami:latest
```
သုံးခုလုံး run နေလား စစ်ပါ။
```bash
docker ps
```
Backend သုံးခု Up လို့ ပြရမယ်။ တစ်ခုချင်းစီကို curl နဲ့ ခေါ်ကြည့်ပါ။
```bash
curl http://203.0.113.10:8081
```
Hostname တစ်ခုခု ပြန်လာမယ်။ ဒါက service discovery စာရင်းထဲက endpoint တစ်ခုကို တိုက်ရိုက် ခေါ်တာဖြစ်တယ်။
နောက်တစ်ဆင့်က client-side load balancing ကို shell နဲ့ အတုလုပ်ကြည့်တာဖြစ်တယ်။ Endpoint စာရင်းထဲက ကျပန်း ရွေးခေါ်ပါ။
```bash
for i in 1 2 3 4 5 6; do curl -s http://203.0.113.10:808$((RANDOM % 3 + 1)); echo; done
```
Hostname တွေ မတူဘဲ ပြန်လာတာ မြင်ရမယ်။ ဒါက client ကိုယ်တိုင် endpoint ရွေးတဲ့ သဘောတရားရဲ့ အရိုးရှင်းဆုံး ပုံစံဖြစ်တယ်။
နောက်တစ်ဆင့်က circuit breaker သဘောကို စမ်းတာဖြစ်တယ်။ Backend တစ်ခုကို ရပ်လိုက်ပါ။
```bash
docker stop backend2
```
ရပ်သွားကြောင်း message ထွက်လာမယ်။ အဲဒီ endpoint ကို ခေါ်ကြည့်ပါ။
```bash
curl -m 2 -i http://203.0.113.10:8082
```
Connection refused ဒါမှမဟုတ် timeout ဖြစ်တာ မြင်ရမယ်။ Timeout မပါဘဲ curl ကို run ရင် ဘယ်လောက် ကြာကြာ စောင့်နေမလဲ စမ်းကြည့်ပါ။ Timeout သတ်မှတ်တာက resilience ရဲ့ ပထမဆုံး စည်းကမ်းဖြစ်တယ်။
Retry budget ကို လက်တွေ့ မြင်ဖို့ fail နေတဲ့ endpoint ကို အကြိမ်များများ ခေါ်ကြည့်ပါ။
```bash
time for i in $(seq 1 10); do curl -s -m 1 http://203.0.113.10:8082; done
```
အချိန် ဘယ်လောက် ကုန်သွားလဲ ကြည့်ပါ။ Retry ဆယ်ကြိမ်က user ကို ဆယ်စက္ကန့် စောင့်ခိုင်းသလို ဖြစ်သွားနိုင်တယ်။
Backend ကို ပြန် run ပါ။
```bash
docker start backend2
```
နောက်ဆုံးအဆင့်အနေနဲ့ iptables rule တွေ ကြည့်ပါ။ Sidecar က traffic ကို ဘယ်လို ဖမ်းလဲဆိုတာ နားလည်ဖို့ ဖြစ်တယ်။
```bash
sudo iptables -t nat -L -n
```
Docker က ဆောက်ထားတဲ့ NAT rule တွေ မြင်ရမယ်။ Mesh မှာ sidecar က ဒီလို rule တွေနဲ့ traffic ကို proxy ဆီ လွှဲပေးတာဖြစ်တယ်။
Lab ပြီးရင် container တွေ ရှင်းပါ။
```bash
docker rm -f backend1 backend2 backend3
```
Production အတွက် read-only variant အနေနဲ့ origin ရဲ့ response time ကို မှတ်တမ်းတင်တာ၊ Worker log မှာ error rate ကြည့်တာပဲ လုပ်ပါ။ Production traffic ကို စမ်းသပ်ဖို့ မသုံးပါနဲ့။

## Exam — Think Like Harry

မေးခွန်း ၁ — gRPC service တစ်ခုမှာ backend pod လေးခု ရှိပေမယ့် တစ်ခုက အမြဲ overload ဖြစ်နေပြီး ကျန်တာတွေ အားနေတယ်။ ဘာဖြစ်နေတာလဲ။
<details><summary>Answer guidance</summary>
Kubernetes ရဲ့ L4 load balancing က connection level မှာ ဖြစ်နေပြီး gRPC က HTTP/2 multiplexing သုံးတဲ့အတွက် connection တစ်ခုထဲမှာ request အများကြီး သွားနေတယ်။ Demand များတဲ့ client ကို ရတဲ့ backend က overload ဖြစ်တယ်။ ဖြေရှင်းနည်းက client-side load balancing ဒါမှမဟုတ် mesh နဲ့ request level မှာ balance လုပ်တာဖြစ်တယ်။
</details>

မေးခွန်း ၂ — Downstream service တစ်ခု ကျသွားတဲ့အခါ upstream က retry တွေ အများကြီး ပို့ပြီး downstream က ပြန်မထနိုင်တော့ဘူး။ ဘယ် mechanism တွေ လိုလဲ။
<details><summary>Answer guidance</summary>
Circuit breaker က fail များလာရင် trip ပြီး ဆက်မခေါ်ဘဲ ခဏ ရပ်ရမယ်။ Retry budget က စုစုပေါင်း retry ပမာဏကို ကန့်သတ်ရမယ်။ Exponential backoff နဲ့ jitter က retry တွေ တစ်ချိန်တည်း စုမလာအောင် ဖြန့်ပေးရမယ်။ Breaker ကျနေတုန်း cache ဒါမှမဟုတ် default value ပြန်ပေးတာ ကောင်းတယ်။
</details>

မေးခွန်း ၃ — Team က service သုံးခုပဲ ရှိသေးပေမယ့် Istio ထည့်ချင်နေတယ်။ Harry က ဘာမေးမလဲ။
<details><summary>Answer guidance</summary>
Mesh tax ကို ပေးရတာ တန်တဲ့ ပြဿနာ တကယ် ရှိလား မေးမယ်။ Latency overhead၊ resource usage၊ operational complexity ကို ကိန်းနဲ့ တွက်ပြခိုင်းမယ်။ Service နည်းသေးရင် gateway၊ timeout၊ retry budget၊ monitoring နဲ့ လုံလောက်နိုင်တယ်။ Concept ကို သိထားပြီး ပြဿနာ ပေါ်လာမှ tool ထည့်ဖို့ ပြောမယ်။
</details>

မေးခွန်း ၄ — eBPF mesh က sidecar ထက် မြန်ရင် ဘာလို့ sidecar ကို လုံးဝ ဖယ်လို့ မရသေးတာလဲ။
<details><summary>Answer guidance</summary>
eBPF ရဲ့ constraint တွေက တင်းကျပ်တယ်။ Stack 512 bytes၊ bounded loop စတာတွေကြောင့် L7 feature တွေ၊ TLS handshake၊ retry နဲ့ circuit breaking လို stateful feature တွေ လုပ်လို့ မရဘူး။ ဒါကြောင့် hybrid ပုံစံ ဖြစ်လာတယ်။ L3/L4 routing ကို eBPF က လုပ်ပြီး identity နဲ့ resiliency ကို sidecar က လုပ်တယ်။
</details>

မေးခွန်း ၅ — Backend pod တစ်ခု rollout လုပ်တဲ့အခါ client တွေမှာ error တက်လာတယ်။ Graceful shutdown မှာ ဘာလစ်ဟာနေလဲ။
<details><summary>Answer guidance</summary>
Pod က deletion mark ရပြီး endpoint slice က ဖြုတ်ခံရပေမယ့် client တွေက မသိသေးဘဲ ဆက်ခေါ်နေတာ ဖြစ်နိုင်တယ်။ Explicit shutdown notice၊ connection draining၊ readiness probe ကို အရင် ပိတ်ပြီး ခဏ စောင့်တာတွေ လိုတယ်။ Headless service နဲ့ client-side awareness ရှိရင် planned shutdown မှာ subset ပြန်တွက်နိုင်ပြီး unplanned မှာ backpressure လုပ်နိုင်တယ်။
</details>

## Checklist

- [ ] Request တစ်ခု ဖြတ်ရတဲ့ service အရေအတွက်နဲ့ availability မြှောက်ကြည့်ပြီးပြီ
- [ ] Downstream တိုင်းအတွက် timeout သတ်မှတ်ထားတယ်
- [ ] Retry မှာ limit၊ backoff၊ jitter၊ budget ပါတယ်
- [ ] Circuit breaker ဒါမှမဟုတ် အလားတူ ကာကွယ်မှု ရှိတယ်
- [ ] Load balancing က request level မှာ ဖြစ်မဖြစ် စစ်ပြီးပြီ
- [ ] Service discovery က endpoint အပြောင်းအလဲကို လိုက်နိုင်တယ်
- [ ] Mesh tax ကို ကိန်းနဲ့ တွက်ပြီး လိုမလို ဆုံးဖြတ်ပြီးပြီ
- [ ] Graceful shutdown ကို lab မှာ စမ်းပြီးပြီ

## Sources and Further Reading

- Harry Yan — [Resilient networking for microservices](https://harryyan.uk/article4.html)
- Harry Yan — [mTLS and service mesh](https://harryyan.uk/article5.html)
- Harry Yan — [How eBPF-powered mesh works](https://harryyan.uk/article54.html)
- Harry Yan — [Why client-side load balancing is needed](https://harryyan.uk/article63.html)
- Harry Yan — [The Journey to DevOps (book)](https://leanpub.com/thejourneytodevops)
