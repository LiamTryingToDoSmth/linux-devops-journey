# Data Systems in Depth — Storage, CAP and Scale

**Deep Theory · Related weeks: 14, 18, 19, 20, 47, 49, 50 · Teachers: Harry Yan and Thet Khine**

Database ကို "data သိမ်းတဲ့နေရာ" လို့ မြင်နေသရွေ့ system design က မျက်နှာပြင်အဆင့်မှာပဲ ရပ်နေမယ်။ တကယ်တော့ database တိုင်းက trade-off တွေရဲ့ စုစည်းမှုပဲ — write မြန်ချင်ရင် read နှေးနိုင်တယ်၊ availability မြင့်ချင်ရင် consistency လျှော့ရနိုင်တယ်၊ scale ကြီးချင်ရင် complexity တက်လာတယ်။ ဒီ trade-off တွေကို mechanism အဆင့်ကနေ မြင်တတ်မှ "ဘယ် database သုံးရမလဲ" ဆိုတဲ့ မေးခွန်းကို အဖြေမှန် ပေးနိုင်မယ်။

ဒီ note မှာ အလွှာသုံးလွှာ ဆင်းကြည့်မယ်။ ပထမ — disk ပေါ်မှာ data ကို ဘယ်လို စီစဉ်သိမ်းလဲ (B-Tree vs LSM-Tree)။ ဒုတိယ — server အများကြီး ခွဲသိမ်းရင် ဘာတွေ ဖြစ်လာလဲ (CAP, replication, sharding)။ တတိယ — application ဘက်က database နဲ့ ဘယ်လို ဆက်ဆံရလဲ (connection pooling, caching, queues)။ နောက်ဆုံးမှာ နံပါတ်နဲ့ တွက်တဲ့ back-of-envelope အလေ့အကျင့်ကို ထည့်ထားတယ်၊ ဘာလို့လဲဆိုတော့ system design ဆိုတာ ခံစားချက်မဟုတ်ဘဲ arithmetic မို့လို့ပဲ။

---

## B-Tree vs LSM-Tree: Two Ways to Organize Data on Disk

Database ရဲ့ အခြေခံဆုံး မေးခွန်းက ဒါပဲ — record တစ်ခုကို ဘယ်လို မြန်မြန် ရှာမလဲ၊ အသစ်တစ်ခုကို ဘယ်လို မြန်မြန် ရေးမလဲ။ အဖြေ နှစ်မျိုး ရှိပြီး နှစ်ခုလုံးက နေရာတိုင်းမှာ သုံးနေတယ်။

**B-Tree** က သစ်ပင်ပုံစံ structure ပဲ။ Data ကို စာမျက်နှာ (page) တွေအဖြစ် ခွဲပြီး အမြဲတမ်း အစဉ်လိုက် စီထားတယ်။ Record ရှာရင် အမြစ်ကနေ အရွက်အထိ အဆင့်အနည်းငယ်ပဲ ဆင်းရတယ် — record သန်းချီရှိလည်း page အနည်းငယ်ပဲ ဖတ်ရတယ်။ ဒါကြောင့် read အတွက် အရမ်းကောင်းတယ်။ PostgreSQL, MySQL (InnoDB), SQLite တို့ရဲ့ အခြေခံက B-Tree ပဲ။

ဒါပေမယ့် write လုပ်တဲ့အခါ B-Tree က နေရာအတိအကျကို သွားပြင်ရတယ်။ Page ပြည့်နေရင် နှစ်ပိုင်းခွဲရတယ် (page split)၊ အဲဒါက parent page ကိုပါ ထိခိုက်နိုင်တယ်။ Random write များရင် disk ပေါ်မှာ နေရာအနှံ့ လိုက်ရေးနေရတယ်။

**LSM-Tree** (Log-Structured Merge-Tree) က ဆန့်ကျင်ဘက် အတွေးပဲ။ Write လာရင် memory ထဲက **memtable** ထဲ အရင်ထည့်တယ်၊ ပြည့်သွားရင် disk ပေါ်ကို အစဉ်လိုက် ဖိုင် (SSTable) အဖြစ် တစ်ခါတည်း ချရေးတယ်။ Sequential write ဖြစ်လို့ အရမ်းမြန်တယ်။ နောက်ကွယ်မှာ **compaction** process က ဖိုင်တွေကို ပေါင်းပြီး duplicate တွေ ရှင်းပေးတယ်။ Cassandra, RocksDB, LevelDB တို့ရဲ့ အခြေခံက ဒါပဲ။

ဒါပေမယ့် read လုပ်တဲ့အခါ LSM က memtable ရော SSTable အများကြီးပါ လိုက်ရှာရနိုင်တယ်။ Bloom filter လို နည်းနဲ့ "ဒီဖိုင်ထဲမှာ မရှိဘူး" ဆိုတာကို မြန်မြန် သိနိုင်အောင် လုပ်ထားပေမယ့် B-Tree လောက် read မတည်ငြိမ်ဘူး။

ရွေးချယ်မှုက workload ပေါ် မူတည်တယ်။

| Workload | ပိုသင့်တော်တာ | အကြောင်းရင်း |
|---|---|---|
| Read များ၊ update များ (ကျောင်းသား record, order) | B-Tree | Point lookup မြန်ပြီး တည်ငြိမ်တယ် |
| Write အရမ်းများ၊ append ပုံစံ (log, metrics, message) | LSM-Tree | Sequential write နဲ့ throughput မြင့်တယ် |
| Range query များ (ရက်စွဲအလိုက် စာရင်း) | နှစ်ခုလုံး ရတယ် | နှစ်ခုလုံးက data ကို အစဉ်လိုက် သိမ်းထားလို့ |

ဥပမာ — ကျောင်းရဲ့ ကျောင်းသား record system ဆိုရင် read/update က အဓိကမို့ B-Tree (PostgreSQL/MySQL) က မှန်တယ်။ ဒါပေမယ့် VPN server ရဲ့ connection log ကို စက္ကန့်တိုင်း ထောင်ချီ ရေးနေရရင် LSM အခြေခံ system က ပိုခံနိုင်တယ်။ "ဘယ် database က အကောင်းဆုံးလဲ" ဆိုတဲ့ မေးခွန်းက မှားတယ် — "ငါ့ workload က read-heavy လား write-heavy လား" က မှန်တဲ့ မေးခွန်းပဲ။

---

## WAL, Write Amplification and the Cost of Durability

Database က "save လုပ်ပြီးပြီ" လို့ ပြောလိုက်ရင် server မီးပြတ်သွားရင်တောင် data မပျောက်ရဘူး — ဒါကို **durability** လို့ ခေါ်တယ်။ ဒါပေမယ့် data ကို သူ့နေရာအတိအကျ (B-Tree page) ထဲ တန်းရေးတာက နှေးတယ်။ ဖြေရှင်းနည်းက **Write-Ahead Log (WAL)** ပဲ — ပြောင်းလဲမှုတိုင်းကို အရင်ဆုံး log file ရဲ့ အဆုံးမှာ အစဉ်လိုက် ချရေးတယ် (sequential write၊ မြန်တယ်)၊ ပြီးမှ နောက်ကွယ်မှာ တကယ့်နေရာကို အေးအေးဆေးဆေး ပြင်တယ်။ Server crash ဖြစ်ရင် restart လုပ်တဲ့အခါ WAL ကို ပြန်ဖတ်ပြီး မပြီးသေးတဲ့ အလုပ်တွေကို ပြန်လုပ်ပေးတယ်။

ဒီနေရာမှာ **write amplification** ဆိုတဲ့ အယူအဆ ဝင်လာတယ် — application က 1KB ရေးလိုက်ပေမယ့် disk ပေါ်မှာ တကယ်ရေးရတာက 10KB ဖြစ်နေတာမျိုး။ WAL ထဲ တစ်ခါရေး၊ page ထဲ တစ်ခါရေး၊ index တွေထဲ ထပ်ရေး၊ LSM ဆိုရင် compaction မှာ ထပ်ခါထပ်ခါ ပြန်ရေး။ Amplification မြင့်လေ disk သက်တမ်း တိုလေ၊ throughput ကျလေပဲ။ SSD တွေမှာ ဒါက တကယ့် ကုန်ကျစရိတ် ဖြစ်လာတယ်။

နောက်တစ်ချက်က **fsync** ရဲ့ ဈေးနှုန်းပဲ။ Data ကို OS cache ထဲ ရေးရုံနဲ့ မလုံလောက်ဘူး — မီးပြတ်ရင် cache ထဲက data ပျောက်မယ်။ Disk ပေါ် တကယ်ရောက်ပြီလို့ သေချာအောင် fsync ခေါ်ရတယ်၊ ဒါက millisecond အဆင့် ကြာနိုင်တယ်။ Transaction တိုင်းမှာ fsync လုပ်ရင် write throughput က ကန့်သတ်ခံရတယ်။ Database တွေက ဒါကို group commit လို နည်းနဲ့ လျှော့တယ် — transaction အများကြီးကို စုပြီး fsync တစ်ခါတည်း လုပ်တာ။

ဥပမာ — "database က နှေးတယ်" လို့ ပြောလာရင် မေးခွန်းတွေ ခွဲရမယ်။ Disk က random write မှာ ပိတ်နေတာလား၊ fsync စောင့်နေရတာလား၊ index များလွန်းလို့ write amplification တက်နေတာလား။ Mechanism သိရင် မှန်းဆချက် မဟုတ်တော့ဘဲ တိုင်းတာလို့ရတဲ့ မေးခွန်း ဖြစ်သွားတယ်။

---

## CAP Theorem: AP vs CP, and a Common Confusion

Server တစ်လုံးတည်းမှာ data သိမ်းတာက ရိုးရှင်းတယ်။ ဒါပေမယ့် server အများကြီးမှာ copy ခွဲသိမ်းလိုက်တာနဲ့ (**replication**) ပြဿနာအသစ် ပေါ်လာတယ် — server အချင်းချင်း ဆက်သွယ်မှု ပြတ်သွားရင် (**network partition**) ဘာလုပ်မလဲ။

**CAP theorem** က ဒီအခြေအနေမှာ ရွေးချယ်မှု နှစ်ခုပဲ ရှိတယ်လို့ ပြောတယ်။

- **CP (Consistency + Partition tolerance)** — ဆက်သွယ်မှု ပြတ်နေတုန်း အဖြေမှားပေးမယ့်အစား အဖြေမပေးဘဲ နေတယ်။ Data က အမြဲ မှန်နေမယ်၊ ဒါပေမယ့် service က ခဏ ရပ်နေနိုင်တယ်။
- **AP (Availability + Partition tolerance)** — အဖြေတော့ အမြဲပေးတယ်၊ ဒါပေမယ့် data က ဟောင်းနေနိုင်တယ်၊ server နှစ်ခုမှာ အဖြေမတူတာ ဖြစ်နိုင်တယ်။ နောက်မှ ပြန်ညှိတယ် (**eventual consistency**)။

Partition က ဖြစ်ကို ဖြစ်မှာမို့ (network က မယုံကြည်ရဘူး) တကယ့် ရွေးချယ်မှုက C လား A လား ဆိုတာပဲ။

Harry က ဒါကို မြန်မာပြည်က ငွေလွှဲဝန်ဆောင်မှု ပုံစံနဲ့ ရှင်းပြတယ်။ ကိုယ့် account balance ကို စစ်ကြည့်တာမျိုး ဆိုပါစို့ — balance က နည်းနည်းဟောင်းနေတာ ပြဿနာကြီး မဟုတ်ဘူး၊ ဒါပေမယ့် app က လုံးဝ ဖွင့်မရတာက ပိုဆိုးတယ်။ ဒါမျိုး AP က သင့်တော်တယ်။ ဒါပေမယ့် ငွေထုတ်တဲ့ အချိန်မှာတော့ balance အတိအကျကို မသိဘဲ ထုတ်ပေးလိုက်ရင် ငွေနှစ်ခါ ထုတ်မိသွားနိုင်တယ် — ဒီနေရာမှာ CP လိုတယ်၊ မသေချာရင် ရပ်ထားရမယ်။ System တစ်ခုတည်းမှာတောင် operation အလိုက် ရွေးချယ်မှု မတူနိုင်ဘူး ဆိုတာ ဒီဥပမာက ပြတယ်။

အရေးကြီးတဲ့ သတိထားချက်တစ်ခု — **ACID ရဲ့ consistency နဲ့ CAP ရဲ့ consistency က မတူဘူး**။ ACID consistency ဆိုတာ transaction ပြီးရင် database ရဲ့ စည်းကမ်းတွေ (ဥပမာ balance အနှုတ် မဖြစ်ရ) မပျက်ဘူး ဆိုတာ။ CAP consistency ဆိုတာ server အားလုံးက တစ်ပြိုင်တည်း အဖြေအတူတူ ပေးတယ် ဆိုတာ။ စကားလုံး တူပေမယ့် အဓိပ္ပာယ် မတူဘူး — Thet Khine က အမြဲ သတိပေးတဲ့ "definition မှားရင် category မှားတယ်" ဆိုတဲ့ အချက်ရဲ့ နမူနာပဲ။

နောက်ထပ် သိမ်မွေ့တဲ့ အချက်က **monotonic reads** လိုမျိုး အာမခံချက်တွေပဲ။ AP system မှာတောင် user တစ်ယောက်က data အသစ်ကို မြင်ပြီးမှ အဟောင်းကို ပြန်မြင်ရတာမျိုး မဖြစ်သင့်ဘူး — အချိန်နောက်ပြန်သွားသလို ခံစားရတယ်။ ဒါကြောင့် "eventual consistency" ဆိုတိုင်း ဘာအာမခံချက်မှ မရှိဘူးလို့ မဆိုလိုဘူး၊ ဘယ်အဆင့်ထိ အာမခံလဲ ဆိုတာကို တိတိကျကျ မေးရမယ်။

---

## Connection Pooling and Caching: The Cost of a Connection

Thet Khine ရဲ့ ရှင်းပြချက်တစ်ခုက ဒီနေရာမှာ အတိအကျပဲ — database connection ဆိုတာ တကယ်တော့ **TCP connection တစ်ခု + authentication** ပဲ။ TCP handshake၊ ပြီးရင် database က user/password စစ်၊ session state တည်ဆောက် — ဒါတွေက millisecond ဆယ်ဂဏန်း ကြာနိုင်တယ်။ Query ကိုယ်တိုင်က 1ms ပဲ ကြာတဲ့ အလုပ်အတွက် connection ဖွင့်တာက 20ms ကြာနေရင် အဓိပ္ပာယ် မရှိဘူး။

ဒါကြောင့် **connection pool** သုံးတယ် — connection အနည်းငယ်ကို ကြိုဖွင့်ထားပြီး request တွေက အလှည့်ကျ ငှားသုံး၊ ပြီးရင် ပြန်အပ်တယ်။ Pool က connection တွေကို health-check လုပ်ပေးတယ်၊ သေနေတဲ့ connection ကို ဖယ်ပေးတယ်။

Pool size ကို မှန်မှန် ရွေးတာက သိမ်မွေ့တယ်။ နည်းလွန်းရင် request တွေက connection စောင့်နေရပြီး queue တက်လာတယ်။ များလွန်းရင်တော့ database ဘက်မှာ connection တစ်ခုချင်းစီက memory နဲ့ process/thread ကုန်ကျစရိတ် ရှိလို့ database ကိုယ်တိုင် လေးသွားတယ်။ ယေဘုယျ စည်းကမ်းက pool size ကို database ရဲ့ CPU core အရေအတွက်နဲ့ နီးနီးစပ်စပ် ထားတာ — core 4 ခုရှိတဲ့ database ကို connection 200 ပေးထားလည်း တစ်ပြိုင်တည်း တကယ် run နိုင်တာက 4 ခုလောက်ပဲ၊ ကျန်တာက စောင့်နေရင်း context switching ကုန်ကျစရိတ် တက်လာတယ်။

**Caching** ကလည်း အလားတူ trade-off ပဲ။ ခဏခဏ ဖတ်တဲ့ data ကို memory ထဲ (Redis လိုမျိုး) ထားရင် database load ကျပြီး response မြန်လာတယ်။ ဒါပေမယ့် cache က data အဟောင်း ပြနိုင်တယ် (**stale**)၊ data ပြောင်းတဲ့အခါ cache ကို ဘယ်လို ရှင်းမလဲ (**invalidation**) ဆိုတာ computer science မှာ နာမည်ကြီး ခက်တဲ့ ပြဿနာပဲ။ နောက်ပြီး လူကြိုက်များတဲ့ key တစ်ခု expire ဖြစ်သွားရင် request ထောင်ချီက တစ်ပြိုင်တည်း database ဆီ ပြေးသွားတဲ့ **cache stampede** ဖြစ်နိုင်တယ်။

ဥပမာ — ကျောင်းရဲ့ timetable page ကို လူတိုင်း ခဏခဏ ဖွင့်ကြည့်နေတယ်ဆိုပါစို့။ Timetable က တစ်ပတ်မှ တစ်ခါလောက် ပြောင်းတာမို့ cache ထားတာ အရမ်းတန်တယ်။ ဒါပေမယ့် ကျောင်းသား အမှတ်စာရင်းလို ပြောင်းလဲမှုကို ချက်ချင်း မြင်ရမယ့် data ကိုတော့ cache ကြာကြာ မထားသင့်ဘူး။ Cache ဆုံးဖြတ်ချက်တိုင်းမှာ "data က ဘယ်လောက် ဟောင်းလို့ရလဲ" ဆိုတဲ့ မေးခွန်းကို အရင် ဖြေရမယ်။

---

## Replication, Sharding and Multi-Region: RTO and RPO

Data ကြီးလာပြီး user များလာရင် အဆင့်ဆင့် တိုးချဲ့ရတယ်။ အဆင့်တိုင်းမှာ ဈေးနှုန်း ရှိတယ်။

**Replication** — data copy ကို server အများကြီးမှာ ထားတာ။ Read ကို replica တွေဆီ ခွဲပေးလို့ read scale တက်တယ်၊ primary သေသွားရင် replica တစ်ခုက တက်လာနိုင်တယ်။ ဒါပေမယ့် write က primary ဆီကိုပဲ သွားရသေးတယ်၊ replica တွေက နောက်ကျနေနိုင်တယ် (**replication lag**) — write လုပ်ပြီး ချက်ချင်း replica ကနေ ဖတ်ရင် ကိုယ်ရေးထားတာ မမြင်ရတာ ဖြစ်နိုင်တယ်။

**Sharding** — data ကိုယ်တိုင်ကို အပိုင်းပိုင်း ခွဲပြီး server အသီးသီးမှာ ထားတာ။ ဥပမာ user ID အလိုက် ခွဲတာ၊ region အလိုက် ခွဲတာ။ Write scale တက်လာတယ်၊ ဒါပေမယ့် shard တွေကို ဖြတ်ပြီး query လုပ်တာ ခက်သွားတယ်၊ shard တစ်ခုက အလုပ်အရမ်းများပြီး ကျန်တာက အားနေတဲ့ **hot shard** ပြဿနာ ဖြစ်နိုင်တယ်၊ နောက်ပြီး နောက်မှ shard key ပြောင်းချင်ရင် အရမ်းခက်တယ်။ ဒါကြောင့် sharding က နောက်ဆုံး လက်နက်ပဲ၊ အရင်ဆုံး vertical scaling နဲ့ replication နဲ့ လုံလောက်အောင် ကြိုးစားသင့်တယ်။

**Multi-region** — data ကို နိုင်ငံ/region အများကြီးမှာ ထားတာ။ User နဲ့ နီးလို့ latency ကျတယ်၊ region တစ်ခု တစ်ခုလုံး ပျက်သွားရင်တောင် ဆက်အလုပ်လုပ်နိုင်တယ်။ ဒါပေမယ့် region အချင်းချင်း data ညှိတာက အလင်းအမြန်နှုန်းရဲ့ ကန့်သတ်ချက်နဲ့ ထိတယ် — ရန်ကုန်ကနေ စင်ကာပူကို အသွားအပြန် latency ကိုက ဆယ်ဂဏန်း millisecond ရှိတယ်။ Synchronous replication လုပ်ရင် write တိုင်း နှေးမယ်၊ asynchronous လုပ်ရင် data ပျောက်နိုင်တဲ့ window ရှိမယ်။

ဒီနေရာမှာ နံပါတ်နှစ်ခုနဲ့ စဉ်းစားရတယ်။

- **RTO (Recovery Time Objective)** — ပျက်သွားရင် ဘယ်လောက်အကြာမှာ ပြန်ကောင်းရမလဲ။ 5 မိနစ်လား၊ 4 နာရီလား။
- **RPO (Recovery Point Objective)** — data ဘယ်လောက်ထိ ပျောက်လို့ရလဲ။ နောက်ဆုံး 1 မိနစ်စာလား၊ 1 ရက်စာလား။

RTO/RPO ကို တင်းကျပ်လေ ကုန်ကျစရိတ် မြင့်လေပဲ။ ကျောင်းရဲ့ record system အတွက် RPO 1 ရက်၊ RTO 4 နာရီက လုံလောက်နိုင်ပေမယ့် ငွေလွှဲ system အတွက်တော့ RPO က စက္ကန့်အဆင့်ပဲ ဖြစ်ရမယ်။ "Backup ရှိတယ်" လို့ ပြောရုံနဲ့ မလုံလောက်ဘူး — restore လုပ်တာ တကယ် စမ်းဖူးလား၊ ဘယ်လောက်ကြာလဲ ဆိုတာပါ သိရမယ်။

---

## Queues, Kafka and Back-of-Envelope Arithmetic

အလုပ်တချို့က ချက်ချင်း ပြီးစရာ မလိုဘူး — email ပို့တာ၊ report ထုတ်တာ၊ notification ပို့တာမျိုးတွေ။ ဒါတွေကို request ထဲမှာ တန်းလုပ်ရင် user က စောင့်နေရတယ်၊ တစ်ခုခု fail ရင် request တစ်ခုလုံး fail တယ်။ **Queue** က ဒါကို ခွဲထုတ်ပေးတယ် — အလုပ်ကို queue ထဲ ထည့်လိုက်၊ worker တွေက နောက်ကွယ်မှာ တစ်ဖြေးဖြေး လုပ်သွားမယ်။ Traffic ရုတ်တရက် တက်လာရင်လည်း queue က **load absorber** အဖြစ် ကြားခံ ပေးထားတယ်။

**Kafka** က queue ရဲ့ အဆင့်မြင့် ပုံစံပဲ။ Message တွေကို **partition** တွေအဖြစ် ခွဲထားပြီး partition တစ်ခုအတွင်းမှာ အစဉ်လိုက် အာမခံတယ်။ Consumer တွေက ကိုယ့်အမြန်နှုန်းနဲ့ ကိုယ် ဖတ်တယ်၊ ဖတ်ပြီးသား message ကို ချက်ချင်း မဖျက်ဘဲ သိမ်းထားလို့ consumer အသစ်က အစကနေ ပြန်ဖတ်လို့ရတယ် — ဒါက **event sourcing** လို ပုံစံတွေရဲ့ အခြေခံပဲ။ Replication နဲ့ acks setting တွေက "message ပျောက်နိုင်လား၊ duplicate ဖြစ်နိုင်လား" ဆိုတာကို ဆုံးဖြတ်တယ်။ Exactly-once ဆိုတာ မှော်မဟုတ်ဘူး — duplicate ကို လက်ခံပြီး consumer ဘက်မှာ dedupe လုပ်တဲ့ ဒီဇိုင်းနဲ့ ရအောင် လုပ်ထားတာ များတယ်။

အခု အရေးကြီးဆုံး အလေ့အကျင့် — **back-of-envelope arithmetic**။ System design မဆွဲခင် နံပါတ်နဲ့ အရင် တွက်ကြည့်ပါ။

- Message တစ်ခုက 2KB၊ တစ်စက္ကန့်ကို message 10,000 လာတယ်ဆိုပါစို့။
- Bandwidth = 10,000 × 2KB = 20MB/s။
- တစ်ရက်စာ = 20MB × 86,400 စက္ကန့် ≈ 1.7TB/day။
- Replication 3 ဆိုရင် disk က 5TB/day ကျော် လိုမယ်၊ 30 ရက် သိမ်းရင် 150TB ကျော်။

ဒီတွက်ချက်မှုက စက္ကန့် ၃၀ ပဲ ကြာတယ်၊ ဒါပေမယ့် "Kafka သုံးမယ်" ဆိုတဲ့ ဆုံးဖြတ်ချက်ကို "disk ဘယ်လောက်၊ network ဘယ်လောက်၊ ကုန်ကျစရိတ် ဘယ်လောက်" ဆိုတဲ့ တကယ့် မေးခွန်းတွေအဖြစ် ပြောင်းပေးတယ်။ Harry ရဲ့ article တွေမှာ ဒီ arithmetic က အမြဲ ပါတယ် — payload byte ကနေ TB/day အထိ တွက်ပြတာ သူ့ရဲ့ လက်မှတ်ပဲ။ နံပါတ်မပါတဲ့ design က ထင်မြင်ချက်ပဲ ဖြစ်နေသေးတယ်။

နောက်ထပ် ဥပမာတစ်ခု — user 100,000 ရှိပြီး တစ်ယောက်က တစ်ရက်ကို request 20 လုပ်တယ်ဆိုရင် တစ်ရက်ကို request 2 သန်း၊ ပျမ်းမျှ တစ်စက္ကန့်ကို 23 request လောက်ပဲ။ ဒါက server သေးသေးလေး တစ်လုံးနဲ့ အေးအေးဆေးဆေး ခံနိုင်တဲ့ ပမာဏပဲ။ Peak က ပျမ်းမျှရဲ့ 5 ဆ ဆိုရင်တောင် 115 req/s ပဲ ရှိသေးတယ်။ ဒီလိုတွက်ကြည့်မှ "microservice တွေ၊ Kubernetes တွေ လိုပြီ" ဆိုတဲ့ အထင်က မှားနေတာကို မြင်ရတယ် — scale ပြဿနာက တကယ်ရှိမှ ဖြေရှင်းရတာ၊ ကြိုပြီး complexity တင်တာက ကိုယ့်ကိုယ်ကို ဒုက္ခပေးတာပဲ။

---

## How the Teachers Think

Harry Yan က data system ကို trade-off နဲ့ နံပါတ်နဲ့ စဉ်းစားတယ်။ B-Tree vs LSM ဆိုရင် ဘယ်ဟာ "ကောင်း" လဲ မပြောဘဲ write amplification ဘယ်လောက်၊ read latency ဘယ်လောက် တည်ငြိမ်လဲ ဆိုတာနဲ့ နှိုင်းတယ်။ CAP ဆိုရင် သီအိုရီကို မြန်မာပြည်က ငွေလွှဲဥပမာနဲ့ ချိတ်ပြတယ်။ Design တိုင်းမှာ payload ကနေ TB/day အထိ arithmetic ပါတယ်။

Thet Khine က mechanism နဲ့ definition ကို အလေးထားတယ်။ Connection pooling ကို ရှင်းရင် "pool သုံးပါ" မှာ မရပ်ဘဲ connection ဆိုတာ TCP + auth ဖြစ်လို့ ဈေးကြီးတာကို အရင် ပြတယ်။ ACID consistency နဲ့ CAP consistency လို စကားလုံးတူပြီး အဓိပ္ပာယ်မတူတာတွေကို ခွဲခြားတာက သူ့ရဲ့ အမြဲတမ်း အလေ့အကျင့်ပဲ။

နှစ်ယောက်လုံးရဲ့ တူညီချက်က ဒါပဲ — tool နာမည်ကို မမှတ်ဘဲ အောက်က mechanism နဲ့ trade-off ကို နားလည်အောင် လုပ်တာ။ Database အသစ်တစ်ခု ပေါ်လာရင် မေးရမယ့် မေးခွန်းတွေက အတူတူပဲ — storage engine က ဘာလဲ၊ CAP မှာ ဘယ်ဘက်ရပ်လဲ၊ write amplification ဘယ်လောက်လဲ၊ failure ဖြစ်ရင် ဘာဖြစ်မလဲ။

---

## Real-Life Case

Harry ရေးထားတဲ့ notification service ဖြစ်ရပ်က ဒီ note ရဲ့ အချက်အားလုံးကို တစ်နေရာတည်း စုပြတယ်။ Service 200 ကျော်က notification ပို့နေပြီး 16% လောက် ပျောက်နေတယ်၊ retry စံနှုန်းလည်း မရှိဘူး။ ဖြေရှင်းချက်က အဆင့် ၄ ဆင့် ဖြတ်ပြီး တည်ဆောက်ခဲ့ရတယ် — Kafka ကို buffer အဖြစ် သုံးပြီး traffic spike ကို စုပ်ယူတယ်၊ materialized view တွေနဲ့ read ကို မြန်စေတယ်၊ channel အလိုက် fan-out ခွဲတယ်။

ဒါပေမယ့် အရေးကြီးဆုံး သင်ခန်းစာက နောက်ဆုံးမှာပဲ — ဒီ design က scale ကြီးမှ တန်တာ၊ သေးတဲ့ system အတွက်တော့ ဒီလို မတည်ဆောက်ပါနဲ့လို့ သူကိုယ်တိုင် သတိပေးတယ်။ Queue၊ Kafka၊ sharding အားလုံးက ကိရိယာတွေပဲ၊ ပြဿနာ တကယ်ရှိမှ ထုတ်သုံးရတာ။

Sanitized ဥပမာနောက်တစ်ခု — application တစ်ခုက request တိုင်းမှာ database connection အသစ် ဖွင့်နေလို့ response time က 200ms ဖြစ်နေတယ်။ Query ကိုယ်တိုင်က 5ms ပဲ ကြာတာ၊ ကျန်တာက connection ဖွင့်တဲ့ ကုန်ကျစရိတ်ပဲ။ Pool ထည့်လိုက်တာနဲ့ response က 20ms အောက် ကျသွားတယ်။ Code တစ်ကြောင်းမှ မပြောင်းဘဲ mechanism ကို နားလည်လို့ ရလာတဲ့ အဖြေပဲ။

---

## Try This

1. **ကိုယ့် system ကို နံပါတ်နဲ့ တွက်ပါ** — ကိုယ် run နေတဲ့ service တစ်ခုကို ရွေးပြီး user အရေအတွက်၊ တစ်ရက် request အရေအတွက်၊ ပျမ်းမျှ req/s နဲ့ peak req/s ကို တွက်ပါ။ ပြီးရင် အခု သုံးနေတဲ့ architecture က အဲဒီ scale အတွက် ပိုနေလား၊ လိုနေလား ကိုယ့်စကားနဲ့ ရေးပါ။
2. **Query plan ကို ဖတ်ပါ** — Lab မှာ PostgreSQL/MySQL သေးသေးလေး တင်ပြီး table တစ်ခု၊ data အနည်းငယ် ထည့်ပါ။ `EXPLAIN` နဲ့ query plan ကို index မရှိခင်နဲ့ ရှိပြီး နှိုင်းကြည့်ပါ။ B-Tree index က ဘာလုပ်ပေးလိုက်လဲ မြင်ရမယ်။
3. **Pool exhaustion ကို စမ်းပါ** — Lab မှာပဲ pool size ကို 2 လို့ ထားပြီး concurrent request 10 ခု ပို့ကြည့်ပါ။ စောင့်ရတဲ့ အချိန်ကို တိုင်းပါ။ Pool size ကို ပြောင်းပြီး ထပ်တိုင်းပါ။ နံပါတ်တွေကို note ထဲ မှတ်ထားပါ။

---

## Sources

ဒီ note က အောက်ပါ article တွေနဲ့ post ကို အခြေခံပြီး ကိုယ့်စကားနဲ့ ပြန်ရေးထားတာ ဖြစ်တယ်။ မူရင်းတွေကို ဖတ်ဖို့ တိုက်တွန်းပါတယ်။

- Harry Yan — [Database designs to know: B-Tree vs LSM (article 51)](https://harryyan.uk/article51.html)
- Harry Yan — [CAP theorem: AP vs CP (article 52)](https://harryyan.uk/article52.html)
- Harry Yan — [Designing high-throughput systems (article 56)](https://harryyan.uk/article56.html)
- Harry Yan — [Sharding, replication, multi-region DB (article 57)](https://harryyan.uk/article57.html)
- Thet Khine — [Facebook profile](https://facebook.com/thet.khine.587) (connection pooling အကြောင်း post အပါအဝင်)
