# Module 15 — System Design and Scaling Like a Senior

> Harry Yan Track · Module 15 of 18 · Sources: Harry Yan blog articles [53](https://harryyan.uk/article53.html), [56](https://harryyan.uk/article56.html), [57](https://harryyan.uk/article57.html), [65](https://harryyan.uk/article65.html), [66](https://harryyan.uk/article66.html), [64](https://harryyan.uk/article64.html) · Extension material marked where blog doesn't cover.

## Why This Module Exists

- William ရဲ့ VPN က အခု Singapore node တစ်လုံးတည်းနဲ့ လည်နေတယ်။ user နှစ်ဆ ဖြစ်လာရင် ဘာလုပ်မလဲ။ node ကြီးတာ ပြောင်းမလား၊ node ထပ်ထည့်မလား။ ဒါက system design ရဲ့ ပထမဆုံး မေးခွန်း။
- Harry က ဒီ module ရဲ့ အကြောင်းအရာတွေကို production အတွေ့အကြုံကနေ ရေးထားတာ။ တစ်စက္ကန့် read 2.5 သန်း၊ write ၅ သိန်း ရှိတဲ့ system၊ downtime တစ်ပတ် ၁၂ မိနစ်ကနေ ၁ မိနစ် ကျသွားတဲ့ case၊ notification 16% ပျောက်နေတဲ့ ပြဿနာ။
- ဒါတွေက William ရဲ့ scale ထက် အများကြီး ကြီးတယ်။ ဒါပေမယ့် အတွေးအခေါ်က scale မရွေးဘူး။ senior တစ်ယောက်လို စဉ်းစားတယ်ဆိုတာ tool အများကြီး သိတာ မဟုတ်ဘူး။
- ဂဏန်းတွက်တာ၊ failure mode ကြိုမြင်တာ၊ trade-off ကို ဈေးနှုန်းနဲ့ ပြောနိုင်တာပဲ။ ဒီ module မှာ scaling, high-throughput design, sharding/multi-region, load absorber, notification service, concurrency ကို တစ်ဆက်တည်း ချိတ်ပြမယ်။

## How Harry Sees It

- ပထမ — ဂဏန်းအရင် တွက်၊ architecture နောက်မှ ဆွဲ။ payload 200 bytes၊ compression ပြီးရင် 120 bytes၊ တစ်စက္ကန့် 500K ဆိုရင် တစ်နေ့ 5.18 TB — ဒီလို တွက်နိုင်မှ design က အဓိပ္ပာယ် ရှိတယ်။
- ဒုတိယ — scale မတောင်းဆိုဘဲ distributed system မဆောက်နဲ့။ notification တစ်နေ့ ထောင်ဂဏန်းပဲ ရှိပြီး ordering/lossless မလိုရင် RabbitMQ/SQS queue တစ်ခုက လုံလောက်တယ်။
- သူ့ကိုယ်ပိုင် notification design ကိုတောင် universal solution မဟုတ်ဘူးလို့ သတိပေးထားတယ်။ တတိယ — failure က ပုံမှန်ပဲ၊ ပုံသွင်းထားရမယ်။
- retry ကို quota မရှိဘဲ လုပ်ရင် overload ကို ပိုဆိုးစေတယ်။ load absorber မရှိရင် cascading failure ဖြစ်တယ်။ စတုတ္ထ — ingestion နဲ့ processing ကို ခွဲထုတ်။ throughput 10K/sec ကျော်လာရင် event sourcing ကို စဉ်းစားသင့်ပြီ။
- ပဉ္စမ — concurrency ဆိုတာ language ရဲ့ async/await syntax မဟုတ်ဘူး။ runtime၊ code၊ kernel သုံးခု စနစ်တကျ ပူးပေါင်းအလုပ်လုပ်တဲ့ process တစ်ခုလုံးပဲ။
- နောက်ဆုံး — design ဆုံးဖြတ်ချက်တိုင်းမှာ "ဘာလို့လဲ" နဲ့ "ဘယ်လောက် ကုန်မလဲ" ပါရမယ်။

## Theory in Depth

### Vertical vs Horizontal Scaling

- Vertical scaling ဆိုတာ software အတူတူကို စက်ပိုကောင်းတာပေါ် တင်တာ — CPU ပိုကြမ်း၊ RAM ပိုများ၊ IOPS ပိုများ။ ဥပမာ 3D sketch program နှေးနေရင် CPU ကြမ်းတဲ့စက်ပေါ် ပြောင်းတင်လိုက်တာ အလွယ်ဆုံး အဖြေ။ ဒါပေမယ့် ကန့်သတ်ချက် သုံးခု ရှိတယ်။ တစ်ခု — အဆုံးမရှိ scale up လုပ်လို့မရဘူး။ memory 300 TB လိုပေမယ့် hardware က 250 TB ပဲ ရနိုင်ရင် ပြီးပြီ။
- နှစ်ခု — ဈေးကြီးတယ်။ CPU/memory/storage များလေလေ ပိုက်ဆံ ပိုပေးရလေလေ။ သုံးခု — SPOF (single point of failure)။ စက်ကြီး ကျရင် အကုန် ကုန်ပြီ။ maintenance window ထားပြီး လုပ်ရတာများတယ်၊ live migration လုပ်ရင် memory snapshot နဲ့ storage replication လိုတယ်။ Horizontal scaling ဆိုတာ software ကို စက်အများကြီးပေါ် ပွားပြီး run တာ။
- stateless mindset နဲ့ ဆောက်ထားရင် traffic အလိုက် စက်ထည့်လိုက် လျှော့လိုက် လုပ်လို့ရတယ်၊ uptime မထိခိုက်ဘူး။ ဒါပေမယ့် fleet ဖြစ်လာရင် coordination ပြဿနာ ဝင်လာတယ် — state ဟန်ချက်ညီဖို့၊ တာဝန်ခွဲဖို့၊ version တင်ဖို့။ စက်တစ်လုံးချင်းစီမှာ overhead ရှိလို့ resource အပို ဖြုန်းတီးမှုလည်း ဖြစ်နိုင်တယ်။ containerization နဲ့ orchestration က ဒီပြဿနာတွေကို ထိုက်သင့်သလောက် ဖြေရှင်းပေးတယ်။
- William အတွက် လက်တွေ့က — အရင် vertical (node ကြီးတာ) က ရိုးရှင်းပြီး ဈေးပေါတယ်။ user များလာပြီး တစ်နေရာတည်း ကျရင် အကုန်ကျတဲ့ risk ကြီးလာမှ horizontal (node ထပ်ထည့် + load balancing) ကို သွားသင့်တယ်။

### High-Throughput Systems: Separate Ingestion from Processing

- microservice 80-100 ရှိတဲ့ e-commerce platform ရဲ့ challenge က tracing, mesh, rollout, middleware management။ database bottleneck က write 10K/sec လောက်ထိ database အများစု handle လုပ်နိုင်သေးတယ်။ ဒါပေမယ့် read 2.5M/sec၊ write 500K/sec ရောက်လာရင် challenge အသစ် ဖြစ်သွားပြီ။ အခြေခံအကျဆုံး အချက်က ingestion (လက်ခံတာ) နဲ့ processing (လုပ်တာ) ကို ခွဲထုတ်ပစ်တာ။
- LSM database သုံးရင်တောင် quorum ပြည့်အောင် node အများကြီး ရေးရလို့ network RTT များတယ်။ Ingress → API → Database ဆိုတဲ့ direct persistence ပုံစံနဲ့ 500K/sec သွားရင် request တွေက database ကြောင့် block ဖြစ်နေမယ်။ ဒါကြောင့် event sourcing pattern ကို စဉ်းစားရတယ်။ request တွေကို persistent append-log layer မှာ အရင် log လိုက်ပြီး client ကို ACK ချက်ချင်း ပြန်ပို့တယ်။
- အဲဒီ layer က random I/O မဖြစ်ရဘူး၊ sequential I/O ဖြစ်ရမယ်၊ partitioned ဖြစ်ရမယ်။ ပြီးမှ downstream consumer တွေက log ကို ပြန် stream ပြီး process လုပ်တယ်။ write 100 စီ batch လုပ်ရေးရင် 500K က 5K ဖြစ်သွားတယ် — order of magnitude နှစ်ခု ကျသွားတာ။ ဒါပေမယ့် အရမ်း batch ရင် end-to-end latency တက်လာမယ်။ batch size ကို throughput နဲ့ ချိန်တွက်ရတယ်။

### Kafka Mechanics: Partitions, ISR and Acks

- append-log layer အတွက် လက်တွေ့မှာ Apache Kafka က အသုံးအများဆုံး။ Kinesis, Pub/Sub တို့လည်း ရှိပေမယ့် Kafka ကို လူကြိုက်များစေတာက replayability နဲ့ partition တစ်ခုအတွင်း ordering guarantee။ partition ဆိုတာ parallelism ပဲ — partition များလေလေ producer/consumer throughput ကောင်းလေလေ။ partition key ကို သေချာ ရွေးရမယ်၊ hot key တစ်ခုတည်းမှာ skew ဖြစ်မနေအောင် manage လုပ်ရမယ်။
- hot key ကိုပါ ခွဲလိုက်ရင် per-key ordering ပျက်ပြီး consumer က merge & reorder လုပ်ပေးရမယ်။ key ကို hash ပြီး partition ရွေးတယ် — modulo hashing က rebalance လုပ်ရင် key အကုန်လုံး ရွှေ့ရနိုင်လို့ မကောင်းဘူး။ consistent hashing က ပို stable ဖြစ်တယ်။ broker တစ်လုံးက partition အများကြီး host ထားနိုင်တယ်။ partition တစ်ခုချင်းစီမှာ replica တွေ ရှိတယ်။
- replication factor 3 ဆိုရင် write throughput က ၃ ဆ ဖြစ်သွားတယ် — sizing မှာ ထည့်တွက်ရမယ်။ follower တွေက leader နဲ့ async sync လုပ်တယ်၊ max lag သတ်မှတ်ထားလို့ရတယ်။ lag ကျော်သွားရင် ISR (in-sync replica) စာရင်းကနေ ထုတ်ခံရတယ်။ producer acks သုံးမျိုး ရှိတယ်။
- `acks=0` — confirmation မစောင့်ဘူး၊ အမြန်ဆုံး၊ data loss risk အကြီးဆုံး။ `acks=1` — partition leader ရဲ့ confirmation စောင့်တယ်။ `acks=all` — ISR အကုန် sync ဖြစ်တဲ့ထိ စောင့်တယ်၊ consistency အကောင်းဆုံး၊ performance အဆိုးဆုံး။ စိတ်ဝင်စားစရာက `acks=0` တောင် message က ISR အကုန် commit ဖြစ်မှ consumer မြင်ရလို့ end-to-end latency ကို မကောင်းစေဘူး။
- Kafka ကို Kubernetes ထဲ StatefulSet အဖြစ် ထားစရာ မလိုဘူး၊ သီးခြား VM တွေနဲ့ deploy တာ ပိုကောင်းတယ်လို့ Harry က ပြောတယ်။ producer နဲ့ Kafka ကို data center တစ်ခုတည်း ထားရင် RTT က sub-millisecond ပဲ၊ စိုးရိမ်ရမှာက disk I/O။ storage ရွေးရင် IOPS အတွက် ပိုက်ဆံ မဖြုန်းနဲ့၊ throughput ပဲ လိုတာ — gp3 ကို throughput ထပ်ထည့်ရင် လုံလောက်တယ်။ retention က trade-off — များရင် disk ကုန်တယ်၊ နည်းရင် replay (time travel) လုပ်နိုင်တဲ့ အတိုင်းအတာ နည်းတယ်။
- တစ်နေ့ 10-15 TB က disk ပေါ် ရေရှည် ထားလို့ မကောင်းဘူး၊ S3 လို object storage ဆီ tier လုပ်ရမယ်။

### Sizing Arithmetic: Back of the Envelope

- ဒါက senior skill တစ်ခု၊ လေ့ကျင့်လို့ရတယ်။ OrderSubmitted event payload က JSON နဲ့ 200 bytes လောက် ရှိတယ်။ LZ4/snappy compression နဲ့ 40% သက်သာရင် 120 bytes ကျန်မယ်။ 500K/sec နဲ့ မြှောက်ရင် တစ်စက္ကန့် 60 MB၊ တစ်နာရီ 216 GB၊ တစ်နေ့ 5.18 TB။
- replication factor 3 ထည့်ရင် ၃ ဆ။ consumer group တွေ ပြန် poll တာလည်း ထည့်တွက်ရမယ်။ traffic spike မှာ burst throughput က sustained ထက် အဆများစွာ ပိုနိုင်လို့ NIC bandwidth က 1 Gbps အောက် နည်းလို့မရဘူး။ message format လည်း အရေးကြီးတယ် — 500K/sec မှာ JSON ထက် binary protocol သုံးသင့်တယ်။ Kafka အတွက် Avro + Schema Registry က forward/backward compatible လုပ်ရလွယ်လို့ အသုံးများတယ်။
- buffer tuning လည်း ရှိသေးတယ် — app buffer 1 MB၊ OS buffer 256 KB ဆိုရင် write တစ်ခါပြီး TCP window စောင့်ရမယ်။ sensible ဖြစ်တာက app buffer 256 KB၊ OS socket buffer 1 MB လောက် ထားတာ။ ဘယ်ဟာကိုမှ မျက်လုံးမှိတ် max မလုပ်နဲ့ — app buffer ကြီးရင် tail latency တက်ပြီး GC ပိုအလုပ်လုပ်ရတယ်။ OS buffer ကြီးရင် memory အများကြီး ကုန်တယ်။

### Exactly-Once, CQRS and Materialized Views

- read 2.5M/sec ကို database တိုက်ရိုက် query မလုပ်ဘဲ precomputed aggregate နဲ့ materialized view ကနေ serve လုပ်တယ်။ strongly consistent မဟုတ်တဲ့ system မှာ read-after-write ရဖို့ local cache လိုတယ်။ Kafka ACK ရပြီးတာနဲ့ Redis ကို cache မယ်၊ read လာရင် cache နဲ့ materialized view ကို merge ပြမယ်။ hot key တွေအတွက်တော့ fan-out on read hybrid သုံးတယ်။
- ဥပမာ follower ၉ သိန်း ရှိတဲ့ merchant က promotion လုပ်ရင် feed ၉ သိန်းလုံး update လုပ်ဖို့ write 900K လိုတယ်။ ပုံမှန် 500K/sec နဲ့ ပေါင်းရင် 1,400K/sec ဖြစ်ပြီး order of magnitude တစ်ခု ပိုသွားတယ်။ ဒါကြောင့် hybrid လိုတာ။ domain invariant check read လည်း ရှိတယ် — stock ကျန်သေးလား မကြည့်ဘဲ OrderSubmitted emit လုပ်လို့မရဘူး။ materialized view က stale ဖြစ်နိုင်တယ်၊ stream processor lag ကြောင့်။
- lag ကြီးရင် transactional integrity ပျက်ပြီး compensating intent (OrderFailed, refund, coupon) တွေ လိုက်ထည့်ရမယ်။ consumer lag ကို ကြည့်ပြီး processor scale လုပ်တာ၊ ingress မှာ backpressure ပေးတာ လုပ်ရမယ်။ stream processor က stateful ဖြစ်တယ် (Flink, Kafka Streams)၊ batch processor (Hadoop/MapReduce) က stateless။ processing job နှစ်ခု ရှိတယ် — system-of-record ကို persist လုပ်တာနဲ့ derived dataset (aggregate, materialized view) ထုတ်တာ။
- exactly-once semantics (EOS) က downstream မှာတင် enforce လုပ်လို့မရဘူး။ client ကတည်းက transaction ID ထုတ်လာရမယ်၊ API က client ID + transaction ID အတွဲကို TTL cache ထားရမယ်။ duplicate request လာရင် cache ထဲ တွေ့ပြီး duplicated လို့ ပြန်ပြောနိုင်ရမယ်။ producer retry က ordering ကိုပါ ပျက်စေနိုင်တယ် — batch တစ်ခုချင်းစီအတွက် sequential ID ထုတ်ခိုင်းတာ ပို robust ဖြစ်တယ်။
- event sourcing နဲ့ CQRS က မတူဘူး။ event sourcing က state-changing event တိုင်းကို persist လုပ်တာ။ CQRS က read model နဲ့ write model ကို ခွဲတာ။ တစ်ခုလုပ်လိုက်တာနဲ့ နောက်တစ်ခု အလိုအလျောက် ရတာ မဟုတ်ဘူး။
- CQRS ကို အတိုင်းအတာ အမျိုးမျိုး ခွဲလို့ရတယ် — read replica ပဲ ခွဲတာ၊ denormalized လုပ်ပြီး replicate တာ၊ polyglot database သုံးတာ။ event sourcing ရဲ့ အားသာချက်က analytics အတွက် columnar OLAP (Redshift, ClickHouse, BigQuery) ကို တိုက်ရိုက် feed လုပ်နိုင်တာ။ ETL pipeline သီးခြား ဆောက်စရာ မလိုတော့ဘူး။ နောက်ဆုံးအချက်က monitoring နဲ့ control plane — ACK latency, end-to-end latency, p95/p99/p999 tail latency ကို မပြတ် စောင့်ကြည့်ရမယ်။

### Sharding, Replication and Multi-Region Design

- multi-region database ဆိုတာ database server တွေကို region ၂-၃ ခု ဖြန့်ထားတာ။ design နှစ်မျိုး ရှိတယ် — sharding ကြောင့် multi-region ဖြစ်တာနဲ့ replication ကြောင့် ဖြစ်တာ။ လက်တွေ့မှာ performance နဲ့ reliability အတွက် နှစ်ခုလုံး ပေါင်းသုံးကြတယ်။ sharding ဆိုတာ record တွေကို server ခွဲသိမ်းတာ — primary key အလိုက် ဒါမှမဟုတ် region key အလိုက်။
- ဥပမာ `region = "jp"` ကို Japan server၊ `region = "us"` ကို US server မှာ ထားတာ။ Japan user က Japan backend ကနေ Japan database သုံးရင် latency နည်းတယ်။ US user က Japan လာလည်ရင်းသုံးရင် backend က Japan ဖြစ်ပေမယ့် database က US မှာဆိုတော့ continent ဖြတ်ရပြီး latency ကြီးတယ်။ replication ဆိုတာ data copy ၂-၃ ခု ထားတာ — မြန်မြန် failover လုပ်နိုင်ဖို့နဲ့ traffic ခွဲ serve လုပ်ဖို့။
- leader/follower ပုံစံမှာ leader က write၊ follower က read — CQRS ရဲ့ အခြေခံပုံစံ။ multi-leader နဲ့ leaderless က strongly consistent ဖြစ်ဖို့ ခက်လို့ CP + performance လိုတဲ့ system တွေက single leader ကို ရွေးကြတယ်။ sync replication က latency ပိုများပေမယ့် reliability အာမခံချက် ပိုရှိတယ်။ async က performance ကောင်းပေမယ့် primary ကျပြီး failover လုပ်ရင် record အချို့ ပြတ်ကျန်နိုင်တယ်။
- Harry ရဲ့ design ဥပမာ — Japan, US, UK သုံးနိုင်ငံ၊ region key နဲ့ shard လုပ်ထားတယ်။ region တစ်ခုချင်းစီမှာ primary + တခြား AZ မှာ synchronous replica တစ်ခု ရှိတယ်။ write က နှစ်ခုလုံး confirm မှ ACK ဖြစ်တယ်။ regional RTT က 1-2 ms၊ upper bound 3-5 ms ဆိုတော့ trade-off က မပြောပလောက်ဘူး။ ဒါ့အပြင် async replica တစ်လုံးကို တခြား region မှာ ထပ်ထားတယ် — overall reliability နဲ့ cross-region query အတွက်။
- read ကို အနီးဆုံး regional server ကနေ active-active serve လုပ်တယ်။ cross-region async replication က lag ရှိလို့ stale data ကြုံနိုင်တယ်။ ဒါကြောင့် cross-region query ကို critical / non-critical ခွဲရတယ် — critical ဆို home region က ဖတ်၊ မဟုတ်ရင် local က serve။ write က အမြဲတမ်း active-passive၊ async replica က warm standby အဖြစ် failover အတွက် အသင့်ရှိတယ်။
- routing ပုံစံ သုံးမျိုး ရှိတယ်။ တစ်ခု — client က partition-aware ဖြစ်တာ။ ရိုးရှင်းပြီး scalable ဖြစ်ပေမယ့် failover မှာ config ပြောင်းပြီး rollout လုပ်ရတယ်။ နှစ်ခု — routing layer ထားတာ။ failover မြန်တယ်၊ ဒါပေမယ့် အဲဒီ layer ကိုယ်တိုင် HA ဖြစ်ရမယ်၊ မဟုတ်ရင် SPOF။ သုံးခု — database server ကိုယ်တိုင် internal routing လုပ်တာ။ database technology က support ရမယ်။
- RTO ဆိုတာ ပြန်တက်လာဖို့ ကြာချိန်၊ RPO ဆိုတာ data ဘယ်လောက် ပျောက်နိုင်လဲ ဆိုတဲ့ အတိုင်းအတာ။ primary ကို reach မရတော့ရင် heartbeat နှစ်ခု miss ဖြစ်တာနဲ့ hot standby ဆီ failover လုပ်နိုင်တယ်။ အဲဒီ case မှာ RTO က single-digit seconds၊ RPO က zero။ region တစ်ခုလုံး ကျသွားရင် warm standby ဆီ failover လုပ်ရပြီး RPO က tens of seconds လောက် ရှိမယ်။
- inter-continent RTT က 500 ms လောက် ရှိတာကိုး။ အနှစ်ချုပ်က — scalability အဓိကဆို sharding-first၊ availability/DR အဓိကပြီး read-heavy ဆို replication-first။ fine-grained sharding နဲ့ cross-shard distributed transaction လိုရင် DIY မလုပ်ဘဲ CockroachDB, YugabyteDB, Spanner လို distributed SQL ကို ကြည့်သင့်တယ်။

### Dumb Proxy, Smart Frontend and the Load Absorber

- backend ရှေ့မှာ reverse proxy ခံတဲ့အခါ load balancer (ALB, NLB) ဒါမှမဟုတ် nginx လို software proxy ရွေးလေ့ရှိတယ်။ ဒါတွေက generic software ဖြစ်လို့ coarse-grained load balancing ပဲ ရတယ် — dumb proxy လို့ ခေါ်တယ်။ dumb proxy က edge မှာ ကောင်းတယ် — TLS termination ပြီးရင် အသင့်တော်ဆုံး data center ဆီ route ပေးတာ။ Geo DNS နဲ့တင် မလုံလောက်ဘူး၊ resolver ကြောင့် IP geolocate လုပ်ရ ခက်လို့။
- edge က DC အလိုက် healthcheck လုပ်ပြီး latency-first ဆို အနီးဆုံး၊ throughput-first ဆို underutilized DC ဆီ ပို့တယ်။ traffic က DC ရောက်ပြီးရင် fine-grained load balancing လုပ်မယ့် layer လိုတယ် — အဲဒါကို frontend လို့ ခေါ်တယ်၊ smart proxy။ frontend ရဲ့ တာဝန်တွေက — protocol translation၊ backend တွေနဲ့ proactive handshake နဲ့ healthcheck၊ saturation state ကို နားထောင်ပြီး LB weight အမြဲ တွက်တာ၊ degradation flag ကို respect လုပ်ပြီး rebalance လုပ်တာ၊
- hedging (backend အများကြီးဆီ ပြိုင်ပို့ပြီး ပထမအဖြေရရင် ကျန်တာ cancel တာ)၊ overload ဖြစ်ရင် throttling / non-critical request drop လုပ်ပြီး backpressure ပေးတာ၊ ပြီးတော့ အရေးအကြီးဆုံးက retry — ဒါပေမယ့် propagation status ကို လိုက်နာပြီး per-request, per-process quota ရှိရမယ်။ Harry ရဲ့ ledger case — အရင် architecture က stateless (Java + Redis + MySQL) + dumb proxy။
- ပြဿနာက resiliency မရှိတာ။ dumb proxy ရဲ့ retry က အဖြစ်လောက်ပဲ support နိုင်ပြီး local/global overload ခွဲမရလို့ retry storm ဖြစ်ပြီး overload ပိုဆိုးတယ်။ backend မှာ non-critical read drop လုပ်ပြီး critical write ဦးစားပေးတဲ့ logic ထည့်ထားပေမယ့် cache က serve လုပ်တာနဲ့ shed လုပ်တာ CPU သုံးရတာ သိပ်မကွာတော့ အပို ဖြစ်နေတယ်။ 50K write throughput မှာ DB layer က bottleneck ဖြစ်ပြီး p95/p99 latency spike ကို ထိန်းမရဘူး။ architecture rework အနေနဲ့ event-sourcing CQRS စပြီး stateful backend ဖြစ်လာလို့ smart proxy (ledger frontend) ထည့်ခဲ့တယ်။
- ledger write အတွက် Go producer၊ read အတွက် Java consumer၊ frontend ကို Rust သုံးခဲ့တယ်။ ဒါပေမယ့် frontend က short-lived heap object များလို့ GC က ပြဿနာ မဟုတ်ဘူး၊ Go/Java လည်း စဉ်းစားလို့ရတယ်။ sizing ကို ကြည့်ပါ — traffic peak မဟုတ်ချိန်မှာ 200K throughput အတွက် frontend pod 100 အနည်းဆုံး ထားတယ်။ pod တစ်ခုကို 2K rps ဆိုတာ Rust proxy အတွက် ဘာမှ မဟုတ်ဘူး။
- request တစ်ခုကို 10 microsecond CPU ဆိုတော့ 20 millicore လိုတယ်၊ headroom + 3x spike အတွက် 100m CPU ထားတယ်။ backend latency upper bound 70 ms၊ concurrent request 140၊ request တစ်ခု 10 KB ဆိုရင် memory 15 MB ပဲ လိုတယ်။ stateless ဖြစ်ပြီး resource ဈေးပေါလို့ overprovision လုပ်ထားလို့ရတယ်၊ capacity planning လွယ်တယ်။ ရလဒ်က backend overloaded အခြေအနေမှာ success rate 35% တက်လာတယ်။
- frontend က global view ရှိလို့ client တွေကို backpressure ပေးနိုင်ပြီး backend က 100% နီးပါး optimal performance နဲ့ serve လုပ်နိုင်သွားတယ်။ frontend ကိုယ်တိုင်လည်း overload ဖြစ်နိုင်ပေမယ့် subsystem ရဲ့ load absorber ဖြစ်လို့ 100% fail မသွားအောင် ကာပေးတယ်။ အရင် incident တွေကို ပြန်ကြည့်ရင် load absorb လုပ်မယ့် layer မရှိတာက cascading failure ရဲ့ root cause ဖြစ်နေတယ်။ frontend ထည့်ပြီးနောက် downtime က တစ်ပတ် ပျမ်းမျှ ၁၂ မိနစ်ကနေ ၁ မိနစ် ကျသွားတယ် — 99.88% ကနေ 99.99% နီးပါး။
- relative improvement ဆိုရင် downtime 92% လျော့သွားတာ။

### Building a Notification Service in Four Iterations

- notification က ဒီနေ့ခေတ် application တွေနဲ့ ခွဲမရအောင် ကပ်ပါလာတယ် — Firebase, Mailgun သုံးပြီး push/email ပို့တာ ပုံမှန်ပဲ။ ဒါပေမယ့် notification logic ကို service ထဲမှာပဲ ထည့်ရေးတာက မကောင်းတဲ့ shortcut။ service တစ်ခု နှစ်ခုပဲဆို interface-based implementation က အဆင်ပြေတယ်။ service ဆယ်ချီ လာရင် device token management, user preferences တို့နဲ့ temporal coupling ဖြစ်လာပြီး test ရမယ့်အပိုင်း များလာတယ်။
- Harry တို့ဆီမှာ microservice 200 ကျော် ရှိခဲ့တယ်။ Monzo Bank ဆိုရင် 2,000 လောက် ရှိတယ်။ ထိပ်ဆုံး service ဆယ်ခုက တစ်ရက် ပျမ်းမျှ notification 30K စီ၊ ကျန်တာ အားလုံးပေါင်း 15K။ total က (30,000 × 10) + 15,000 = 315,000 — တစ်ရက် သုံးသိန်းကျော်။ platform throughput 200K/sec၊ တစ်ရက်စာ 17.25B နဲ့ ယှဉ်ရင် ဒါက ကလေးကစားစရာ ပမာဏပဲ။
- ဒါပေမယ့် notification 16% drop ဖြစ်နေတယ်၊ retry/backpressure အတွက် system-wide standard မရှိဘူး။ goal က notification ကို standalone subsystem အဖြစ် ခွဲထုတ်ဖို့။ functional goal သုံးခု — တစ်နေရာတည်းကနေ test/audit လုပ်နိုင်ရမယ်၊ per-user ordering နဲ့ at-least-once ဖြစ်ရမယ်၊ throttling ရှိရမယ်။ audit ဆိုတာ "ဇူလိုင် ၁၆ ရက် မနက် ၉:၃၀ မှာ user 123 ဆီ ပို့တဲ့ email ဘာလို့ fail လဲ၊ retry ဘယ်နှခါ လုပ်ခဲ့လဲ" ကို တစ်နေရာတည်းက trace လိုက်နိုင်တာ။
- non-functional goal က 99.99 uptime နဲ့ p99 latency 20-30 ms မကျော်ဖို့။ notification က bottleneck ဖြစ်ရင် upstream SLO breach ဖြစ်ပြီး propagated timeout ကနေ retry storm ဖြစ်နိုင်တယ်။
- **Iteration 1** — Go နဲ့ dummy service ဆောက်၊ gRPC contract define လုပ်၊ per-user ordering အတွက် partitioning + consistent hash။ risk အနည်းဆုံး service တွေနဲ့ production မှာ စမ်းတယ်၊ Prometheus alerting ထားတယ်၊ service profile ဆောက်တယ်။ အားနည်းချက်က app service တွေမှာ tail latency တက်လာတာ။ batching/queueing tune လုပ်ဖို့ library ရေးရင် Java, Go, Rust, Python, JavaScript ငါးမျိုး လိုမယ်။
- sticky routing ကလည်း fragile ဖြစ်လွန်းတယ် — backend မှာ state မရှိဘဲ sticky ထားတာ design flaw ပဲ။
- **Iteration 2** — client နဲ့ notification server ကြား buffer ထားတယ်။ Kafka cluster ရှိပြီးသားဆိုတော့ event တွေကို partition အလိုက် append လုပ်တယ်။ service အများစုမှာ Kafka client ရှိပြီးသားမို့ ၂ ပတ်အတွင်း non-critical service တွေ adopt ပြီးသွားတယ်။ idempotency, batching အဆင်သင့် ရပြီး latency ကျသွားတယ်၊ sticky routing ပြဿနာလည်း ရှင်းသွားတယ်။
- **Iteration 3** — Android နဲ့ Email implementation ထည့်တယ်။ logging ကနေ Android push : Email အချိုးက 23:1 ဆိုတာ သိလာတယ်။ reliability mechanism မတူလို့ mini service ခွဲထုတ်တယ်၊ သီးခြားစီ scale လုပ်လို့ရသွားတယ်။ user preferences ကို sync call လုပ်နေတာကို ဖြုတ်ပြီး preferences-changed event နဲ့ user-info event ကို consume လုပ်ပြီး local Redis materialized view ဆောက်တယ်။ data stale ဖြစ်နိုင်ခြေက cache invalidation timeout ကနေ consumer lag အပေါ် မူတည်သွားတယ်။
- ElastiCache ကုန်ကျစရိတ် 8% သက်သာပြီး user preferences service မှာ internal traffic 70% နီးပါး လျော့သွားတယ်။ notification server က Redis MV ကို query လုပ်၊ drop ရမယ့်ဟာ drop၊ token/email metadata ထည့်၊ encrypt လုပ်ပြီး channel အလိုက် topic တွေဆီ fan out လုပ်တယ်။
- **Iteration 4** — centralized template service၊ retry ကို in-memory ကနေ dedicated topic ပြောင်းတယ်။ ဒါက at-least-once semantics ကို server-side boundary အတွင်း end-to-end enforce လုပ်နိုင်စေတယ်။ iOS အတွက် APN၊ SMS အတွက် Twilio consumer ထပ်ထည့်တယ် — fan-out ရဲ့ extensibility အကျိုး။ consumer lag အပေါ် အခြေခံတဲ့ PromQL နဲ့ custom metric adapter ရေးပြီး channel အလိုက် horizontal scale လုပ်တယ်။
- ingestion နဲ့ လုံးဝ decoupled ဖြစ်သွားတယ်။ burst ဖြစ်ရင် throttle/backpressure mechanism လည်း ထည့်တယ်။ project တစ်ခုလုံး ၄ လ ကြာပြီး design goal အကုန် ပြည့်သွားတယ်။ ဒါပေမယ့် ဒါက universal solution မဟုတ်ဘူး။ တစ်နေ့ notification ထောင်ဂဏန်း၊ lossless/ordering မလိုရင် interface တစ်ခုထားပြီး `notification.send(recipient, message)` ခေါ်တာ ဒါမှမဟုတ် RabbitMQ/SQS queue က ပိုသင့်တော်တယ်။

### Concurrency: From epoll to Goroutines and Virtual Threads

- concurrency ကို language အလိုက် "Java က blocking၊ Node.js က non-blocking" လို့ အလွယ် မှတ်ခိုင်းလေ့ရှိတယ်။ ဒီလို ပြောလိုက်ရင် junior က ဒါတွေကို language ရဲ့ မွေးရာပါ ပြင်မရတဲ့ အချက်လို့ မှတ်သွားနိုင်တယ်။ တကယ်က OS layer က epoll, kqueue, io_uring ဆိုတဲ့ event notification mechanism ကနေ စရတယ်။ ဒါတွေနဲ့ thread တစ်ခုတည်းကနေ socket အများကြီး ready ဖြစ်ပြီလား စောင့်ကြည့်နိုင်တယ်၊ busy loop မလိုဘူး။
- model ၁ — thread-per-connection။ client ၁၀ ယောက်ဆို thread ၁၀ ခု လိုတယ်။ CPU core ၄ ခုပဲ ရှိရင် တစ်ပြိုင်နက် run နိုင်တာ ၄ ခုပဲ။ IO bound ဆိုရင် kernel က thread ကို run queue က ဖယ်ပြီး တခြားဟာ ပေးတယ်။ ဒါက Java servlet container ရဲ့ idea။ ရိုးရှင်းပေမယ့် efficient မဖြစ်ဘူး။ context switching penalty ရှိတယ် — register နဲ့ stack pointer သိမ်းရ၊ ပြန် prepare လုပ်ရတယ်။
- CPU bound ဆိုရင် ဒီ model က ကောင်းတယ်၊ IO bound ဆိုရင် resource ဖြုန်းတီးတယ်။ model ၂ — worker thread က IO ကို epoll နဲ့ register လုပ်ပြီး ချက်ချင်း free ဖြစ်သွားတာ။ async servlet ရဲ့ idea။ IO ready ဖြစ်မှ local variable / stack frame ကို လွတ်နေတဲ့ thread ပေါ် ပြန် prepare လုပ်ပြီး ဆက် run တယ်။ model ၃ — scheduling ရော execution ရော thread တစ်ခုတည်းမှာ လုပ်တာ။ Node.js model။
- context switching ကို kernel space ကနေ user space တင်လိုက်တာ။ IO bound အတွက် efficient ဖြစ်ပေမယ့် CPU bound task တစ်ခုက main thread ကို block လုပ်လိုက်ရင် request တွေ queue ထဲ ပုံလာမယ်။ ဒါကြောင့် CPU bound သေချာရင် worker thread ဆီ dispatch လုပ်နိုင်အောင် ရံထားရတယ်။ လက်တွေ့မှာ workload က IO နဲ့ CPU ရောနေတယ်၊ OS thread က resource ဈေးကြီးတယ်။
- ဒါကြောင့် task တွေကို pause/park လုပ်လို့၊ resume လုပ်လို့ရတဲ့ execution unit အဖြစ် ခွဲထုတ်တဲ့ idea ပေါ်လာတယ်။ task နဲ့ thread က n:n မဟုတ်တော့ဘဲ n:m ဖြစ်သွားတယ် — task အကုန်လုံးကို thread လက်တစ်ဆုပ်စာမှာ ခွဲ run တာ၊ multiplexing။ ပုံစံ A — runtime က scheduling/orchestrating အကုန် တာဝန်ယူတယ်။ Go goroutine နဲ့ Java virtual thread။ developer က blocking syscall ပဲ ရေးရတယ်၊ ဘယ်နေရာမှာ အလှည့်ပေးရမလဲ mental bookkeeping မလိုဘူး။
- request တစ်ခုကို execution unit တစ်ခု၊ background task လိုရင် နောက်တစ်ခု ထပ် run ရုံပဲ။ အားနည်းချက်က runtime ကို ကျော်ပြီး ဆုံးဖြတ်လို့မရတာနဲ့ orchestrating overhead။ ပုံစံ B — runtime မပါဘူး၊ developer က scheduling ကို ကိုယ်တိုင် ထိန်းချုပ်တယ်။ Rust (tokio) နဲ့ Kotlin coroutine။ CPU bound ဆိုရင် သီးခြား execution unit မှာ လုပ်ခိုင်းပြီး လက်ရှိ unit ကို block မဖြစ်အောင် ထားလို့ရတယ်။
- tokio က primitive ပိုဆန်ပြီး Kotlin coroutine က high level ပိုဆန်တယ်။ William ရဲ့ Android case — user စာတစ်လုံး ရိုက်တိုင်း autocomplete အတွက် backend ခေါ်တယ်ဆိုပါစို့။ အဲဒီ network call ကို UI thread မှာ လုပ်ရင် result မရမချင်း စာဆက်ရိုက်လို့ မရတော့ဘူး။ UI thread က IO block နေလို့ OS က UI event poll မလုပ်နိုင်ဘူး။ app hang နေတယ်လို့ မြင်ရမယ်။
- အချိန်တစ်ခုထက် ကြာသွားရင် OS က ANR (application not responding) flag လုပ်လိမ့်မယ်။ အဖြေက IO block မယ့်နေရာမှာ cooperative signal ချန်ထားတာ — kotlinx coroutine က ဒါကို support လုပ်တယ်။ CPU bound task (photo editing pixel manipulation လိုမျိုး) ဆိုရင် UI thread က detach လုပ်ပြီး တခြား thread မှာ run ရမယ်။ အချုပ်က concurrency ဆိုတာ async/await syntax မဟုတ်ဘူး၊ runtime + code + kernel ပူးပေါင်းတဲ့ process။

### Caching Layers, Queues and Backpressure (Extension — beyond Harry's blog)

- cache ကို layer အလိုက် စဉ်းစားပါ — browser/CDN cache၊ application local cache၊ Redis လို shared cache၊ database buffer cache။ layer နီးလေလေ မြန်လေလေ၊ ဒါပေမယ့် stale ဖြစ်နိုင်ခြေ များလေလေ။ cache invalidation က နာမည်ကြီး ခက်တဲ့ ပြဿနာ — TTL ထားတာ အရိုးရှင်းဆုံး၊ write-through / write-behind က ပိုရှုပ်တယ်။ cache stampede သတိထားပါ — hot key expire ဖြစ်တဲ့အချိန် request ထောင်ချီက database ကို တစ်ပြိုင်နက် ထိတာ။
- အဖြေက lock တစ်ခုတည်းက ပြန် compute လုပ်ပြီး ကျန်တာ စောင့်ခိုင်းတာ ဒါမှမဟုတ် TTL ကို random နည်းနည်း ထည့်တာ။ queue က burst ကို စုပ်ယူပေးတယ် — producer မြန်ပြီး consumer နှေးရင် queue ထဲ စုထားတယ်။ ဒါပေမယ့် queue က ပြဿနာကို ဖျောက်တာ မဟုတ်ဘူး၊ ရွှေ့ထားတာ။ consumer က အမြဲ နှေးနေရင် queue ပြည့်လာမယ်။ backpressure ဆိုတာ downstream နှေးနေရင် upstream ကို နှေးခိုင်းတဲ့ signal။
- ပုံစံတွေက — bounded queue ပြည့်ရင် reject လုပ်တာ၊ rate limit၊ load shedding (အရေးမကြီးတာ drop)။ William ရဲ့ VPN မှာ backpressure ဥပမာ — node ပြည့်နေရင် connection အသစ် လက်မခံဘဲ "နောက်မှ ပြန်စမ်းပါ" ပြောတာ။ အကုန် လက်ခံပြီး အကုန် နှေးသွားတာထက် အချို့ကို ရှင်းရှင်းလင်းလင်း reject လုပ်တာ ပိုကောင်းတယ်။

### Capacity Estimation Drills (Extension — beyond Harry's blog)

- ဂဏန်းအခြေခံတွေ မှတ်ထားပါ — တစ်ရက်မှာ စက္ကန့် 86,400 ရှိတယ်၊ အကြမ်းဖျင်း 100K လို့ ယူလို့ရတယ်။ request တစ်ခု 1 KB၊ တစ်ရက် ၁ သန်းဆိုရင် တစ်ရက် 1 GB၊ တစ်နှစ် 365 GB။ read/write ratio ကို အရင် မေးပါ — 100:1 လား 1:1 လား ဆိုတာ architecture ကို ပြောင်းပစ်တယ်။ peak က average ရဲ့ ၃-၁၀ ဆ ရှိနိုင်တယ်။ average နဲ့ design လုပ်ရင် peak မှာ ကျမယ်။
- Little's Law — concurrency = throughput × latency။ 1,000 rps၊ latency 100 ms ဆိုရင် concurrent request 100 ရှိမယ်။ ဒီဂဏန်းက thread pool size၊ connection pool size သတ်မှတ်ဖို့ အခြေခံပဲ။ storage တွက်ရင် replication factor နဲ့ index overhead ကို မမေ့နဲ့၊ မူရင်း data ရဲ့ ၃-၅ ဆ ဖြစ်သွားတတ်တယ်။

## Real-Life Cases

- **Retry storm case** — dumb proxy ရဲ့ retry က overload ကို ပိုဆိုးစေခဲ့တယ်။ backend ကျခါနီးမှာ retry တွေက load ကို နှစ်ဆ သုံးဆ တင်ပေးလိုက်ပြီး လုံးဝ ကျသွားစေတယ်။
- အဖြေက retry quota၊ exponential backoff + jitter၊ circuit breaker။
- **Load absorber case** — frontend layer မရှိတာက cascading failure ရဲ့ root cause ဖြစ်ခဲ့တယ်။ ဈေးပေါတဲ့ stateless layer တစ်ခု ထည့်လိုက်တာ downtime 92% လျော့သွားတယ်။
- **Notification drop case** — 16% ပျောက်နေတာက volume ပြဿနာ မဟုတ်ဘူး၊ standard မရှိတဲ့ ပြဿနာ။ service 200 ကျော်မှာ retry/backpressure စံနှုန်း မရှိတော့ တစ်ခုချင်းစီက ကိုယ့်နည်းကိုယ့်ဟန် လုပ်နေကြတယ်။
- **William ရဲ့ VPN mapping** — node တစ်လုံး ကျရင် user အကုန် ကျတယ်၊ ဒါက SPOF။ ဒုတိယ node ထည့်ပြီး Cloudflare / DNS နဲ့ ခွဲပေးတာက horizontal scaling ရဲ့ ပထမခြေလှမ်း။
- ဒါပေမယ့် subscription data က node နှစ်ခုလုံး သိရမယ် — state ကို ဘယ်မှာ ထားမလဲ ဆိုတဲ့ မေးခွန်း ဝင်လာတယ်။ stateless ဖြစ်အောင် လုပ်နိုင်သလောက် လုပ်ထားရင် scale လုပ်ရ လွယ်တယ်။
- **William ရဲ့ school mapping** — exam result ထုတ်တဲ့နေ့မှာ traffic spike ဖြစ်မယ်။ average load နဲ့ design လုပ်ထားရင် အဲဒီနေ့မှာ system ကျမယ်။ peak ကို ကြိုတွက်ထားရမယ်။
- **Android ANR case** — UI thread မှာ network call လုပ်တာက concurrency mental model မရှိတဲ့ လက္ခဏာ။

## What Would Harry Ask Here?

- မင်း throughput က တစ်စက္ကန့် ဘယ်လောက်လဲ၊ payload size က ဘယ်လောက်လဲ၊ တွက်ပြနိုင်လား။ ဒီ scale မှာ distributed system တကယ် လိုလား၊ ဒါမှမဟုတ် queue တစ်ခုက လုံလောက်လား။
- retry လုပ်ရင် quota ရှိလား၊ backoff နဲ့ jitter ပါလား။ overload ဖြစ်ရင် ဘယ်သူက load ကို စုပ်ယူပေးမှာလဲ၊ load absorber ရှိလား။
- partition key က ဘာလဲ၊ hot key ဖြစ်လာရင် ဘာဖြစ်မလဲ။ RTO နဲ့ RPO ကို ဂဏန်းနဲ့ ပြောနိုင်လား၊ အဲဒီ ဂဏန်းကို business က သဘောတူထားလား။
- exactly-once လိုတယ်ဆိုရင် client က transaction ID ထုတ်လာလား။ ဒီ task က IO bound လား CPU bound လား၊ thread ဘယ်နှစ်ခု တကယ် လိုလဲ။

## Lab — Do It on Your Lab VPS

- Prerequisite: $1 lab VPS ကို SSH ဝင်နိုင်ရမယ်၊ Python 3 ရှိရမယ်။ production မှာ မလုပ်ပါနဲ့။
- Python version စစ်ပါ။

```bash
python3 --version
```

- Expected output: `Python 3.1x.x` လို မြင်ရမယ်။
- lab folder ဆောက်ပါ။

```bash
mkdir -p ~/design-lab && cd ~/design-lab
```

- Expected output: ဘာမှ မထွက်ဘူး။
- capacity estimation script ရေးပါ — Harry ရဲ့ sizing arithmetic ကို ကိုယ်တိုင် ပြန်တွက်ကြည့်တာ။

```bash
cat > sizing.py <<'EOF'
payload = 200          # bytes, before compression
compressed = payload * 0.6
rps = 500_000
per_day_tb = compressed * rps * 86400 / 1e12
print(f"compressed payload: {compressed:.0f} bytes")
print(f"per second: {compressed*rps/1e6:.0f} MB")
print(f"per day: {per_day_tb:.2f} TB")
print(f"per day with RF=3: {per_day_tb*3:.2f} TB")
# William scale
users = 500
req_per_user_day = 20
print(f"VPN scale: {users*req_per_user_day} req/day = {users*req_per_user_day/86400:.2f} rps average")
EOF
```

- Expected output: ဘာမှ မထွက်ဘူး။
- script ကို run ပါ။

```bash
python3 sizing.py
```

- Expected output: `per day: 5.18 TB` နဲ့ VPN scale က 0.12 rps လောက် မြင်ရမယ် — scale ကွာခြားချက်ကို သတိထားပါ။
- retry storm simulation ရေးပါ — retry quota မရှိရင် load ဘယ်လို ပွားသွားလဲ မြင်ရအောင်။

```bash
cat > retry.py <<'EOF'
def load_with_retries(base, failure_rate, max_retries):
    total = base
    current = base
    for _ in range(max_retries):
        current = current * failure_rate
        total += current
    return total
for retries in [0, 1, 2, 3, 5]:
    print(retries, round(load_with_retries(1000, 0.9, retries)))
EOF
```

- Expected output: ဘာမှ မထွက်ဘူး။
- run ကြည့်ပါ။

```bash
python3 retry.py
```

- Expected output: retry 5 ခါဆိုရင် load က 1000 ကနေ 4000 ကျော် ဖြစ်သွားတာ မြင်ရမယ်။
- failure rate 0.9 ဆိုတာ backend ကျခါနီး အခြေအနေ — retry က အဲဒီအချိန်မှာပဲ အဆိုးဆုံး လုပ်တယ်။
- queue နဲ့ backpressure simulation ရေးပါ။

```bash
cat > queue_sim.py <<'EOF'
import queue
q = queue.Queue(maxsize=10)
accepted = rejected = 0
for i in range(30):
    try:
        q.put_nowait(i); accepted += 1
    except queue.Full:
        rejected += 1
print(f"accepted={accepted} rejected={rejected}")
EOF
```

- Expected output: ဘာမှ မထွက်ဘူး။
- run ပါ။

```bash
python3 queue_sim.py
```

- Expected output: `accepted=10 rejected=20` — bounded queue က load shedding လုပ်ပေးနေတာ။
- Little's Law တွက်ကြည့်ပါ။

```bash
python3 -c "print(1000 * 0.1)"
```

- Expected output: `100.0` — 1,000 rps၊ 100 ms latency ဆိုရင် concurrent request 100။
- latency 1 စက္ကန့် ဖြစ်သွားရင် concurrency ဘယ်လောက် ဖြစ်မလဲ ကိုယ်တိုင် တွက်ကြည့်ပါ။
- Production read-only variant: Singapore node မှာ connection အရေအတွက်ကိုပဲ ကြည့်ပါ၊ ဘာမှ မပြောင်းပါနဲ့။

```bash
ss -s
```

- Expected output: TCP connection စုစုပေါင်း မြင်ရမယ် — ဒါက မင်း တကယ့် concurrency ဂဏန်းပဲ။

## Exam — Think Like Harry

- **Q1.** VPN user ၅၀၀ ကနေ ၁,၀၀၀ ဖြစ်လာတယ်။ Kafka + microservice နဲ့ ပြန်ဆောက်သင့်လား။
- Answer: မလိုဘူး။ throughput က 1 rps အောက်ပဲ ရှိသေးတယ်။ node ကြီးတာ (vertical) ဒါမှမဟုတ် ဒုတိယ node ထည့်တာ (horizontal အသေးစား) က လုံလောက်တယ်။ scale မတောင်းဆိုဘဲ distributed system ဆောက်တာက complexity ပဲ ဝယ်တာ။
- **Q2.** Backend နှေးလာတော့ client တွေက retry ၃ ခါ လုပ်တယ်၊ backend လုံးဝ ကျသွားတယ်။ ဘာဖြစ်တာလဲ၊ ဘယ်လို ပြင်မလဲ။
- Answer: retry storm။ failure rate မြင့်ချိန်မှာ retry က load ကို မြှောက်ပေးလိုက်တာ။ retry quota၊ exponential backoff + jitter၊ circuit breaker ထည့်ပါ။ load absorber layer ရှိရင် backpressure ကို အဲဒီကနေ ပေးနိုင်တယ်။
- **Q3.** Payload 500 bytes၊ 10K rps၊ RF=3။ တစ်နေ့ storage ဘယ်လောက် လိုမလဲ။
- Answer: 500 × 10,000 = 5 MB/s၊ တစ်နေ့ 432 GB၊ RF=3 ဆိုရင် 1.3 TB/day။ retention ၇ ရက်ဆိုရင် 9 TB လောက် လိုမယ်။ ဒီဂဏန်းမရှိဘဲ disk ဝယ်လို့ မရဘူး။
- **Q4.** Notification တစ်နေ့ ၅,၀၀၀ ပို့ရတယ်၊ ordering မလိုဘူး၊ အချို့ ပျောက်ရင် ရတယ်။ Harry ရဲ့ ၄-iteration design ကို သုံးသင့်လား။
- Answer: မသုံးသင့်ဘူး။ သူကိုယ်တိုင် သတိပေးထားတယ် — ဒီ scale မှာ queue တစ်ခု (RabbitMQ/SQS) + worker group က ပိုသင့်တော်တယ်။ design ကို requirement နဲ့ ကိုက်အောင် ရွေးရမယ်။
- **Q5.** Android app က စာရိုက်တိုင်း hang ဖြစ်နေတယ်။ concurrency ရှုထောင့်က ရှင်းပြပါ။
- Answer: UI thread မှာ network IO block ဖြစ်နေတာ။ UI thread က event poll မလုပ်နိုင်တော့ app hang ဖြစ်ပြီး ကြာရင် ANR တက်မယ်။ coroutine နဲ့ IO ကို detach လုပ်ပြီး UI thread ကို free ထားရမယ်။

## Checklist

- [ ] Vertical နဲ့ horizontal scaling ရဲ့ ကန့်သတ်ချက်တွေကို ပြောနိုင်တယ်
- [ ] Ingestion နဲ့ processing ခွဲရတဲ့ အကြောင်းကို throughput ဂဏန်းနဲ့ ရှင်းပြနိုင်တယ်
- [ ] Kafka partition, ISR, acks trade-off ကို သိပြီး payload ကနေ TB/day ထိ sizing တွက်နိုင်တယ်
- [ ] Exactly-once က client ကနေ စရတာနဲ့ event sourcing vs CQRS ကွာခြားချက်ကို ရှင်းပြနိုင်တယ်
- [ ] Sharding, replication, RTO, RPO ကို design တစ်ခုမှာ တွဲသုံးနိုင်တယ်
- [ ] Dumb proxy နဲ့ smart frontend/load absorber ကွာခြားချက်ကို case နဲ့ ပြောနိုင်တယ်
- [ ] Notification service iteration ၄ ခုမှာ တစ်ခုချင်းစီ ဘာပြဿနာ ဖြေရှင်းခဲ့လဲ သိတယ်
- [ ] epoll ကနေ goroutine/virtual thread/coroutine ထိ concurrency model တွေ ချိတ်ဆက်နိုင်တယ်

## Sources and Further Reading

- [Article 53 — Horizontal vs vertical scaling](https://harryyan.uk/article53.html)
- [Article 56 — Designing high-throughput systems](https://harryyan.uk/article56.html)
- [Article 57 — Sharding, replication and multi-region databases](https://harryyan.uk/article57.html)
- [Article 65 — Do you need a frontend (smart proxy)?](https://harryyan.uk/article65.html)
- [Article 66 — Building a notification service](https://harryyan.uk/article66.html)
- [Article 64 — Do you really understand concurrency?](https://harryyan.uk/article64.html)
- [Harry Yan's book — The Journey to DevOps](https://leanpub.com/thejourneytodevops)
- Extension: Designing Data-Intensive Applications (Kleppmann) — partitioning and stream processing chapters
