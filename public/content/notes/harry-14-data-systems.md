# Module 14 — Data Systems: Databases in Depth

> Harry Yan Track · Module 14 of 18 · Sources: Harry Yan blog articles [51](https://harryyan.uk/article51.html), [52](https://harryyan.uk/article52.html), [58](https://harryyan.uk/article58.html) · Extension material marked where blog doesn't cover.

## Why This Module Exists

- William က school admin system တွေကို Sheets နဲ့ Apps Script နဲ့ တည်ဆောက်နေတယ်။ student records, teacher attendance, timetable, IAL results — အကုန်လုံးက data ပြဿနာတွေပဲ။
- Sheets က စစချင်း အဆင်ပြေပေမယ့် row ထောင်ချီ၊ user အများကြီး၊ တစ်ပြိုင်နက် edit လုပ်လာရင် ကျိုးလာမယ်။
- အဲဒီအချိန်မှာ database ကို ရွှေ့ရမယ်။ ဒါပေမယ့် ဘယ် database လဲ၊ ဘာလို့လဲ ဆိုတာ မသိဘဲ ရွှေ့ရင် ပြဿနာအသစ် ဝယ်လိုက်တာပဲ။
- Harry ရဲ့ အမြင်က database ရွေးတာဟာ နာမည်ရွေးတာ မဟုတ်ဘူး၊ storage engine ရဲ့ physics ကို ရွေးတာ။
- read များတဲ့ app လား၊ write များတဲ့ app လား — ဒီမေးခွန်းကနေ စရတယ်။
- Social media က ယေဘုယျအားဖြင့် read-heavy၊ ETL pipeline နဲ့ financial system က write-heavy။
- ဒါပေမယ့် "ယေဘုယျ" လို့ပဲ ပြောလို့ရတယ်၊ developer ရဲ့ implementation ကလည်း စကားပြောသေးလို့။
- ဥပမာ live stream comment တွေ — write အရမ်းများတယ်၊ ၃ ရက်ကျော်ရင် ပြန်ဖတ်ဖို့ မလိုတော့ဘူး။
- အဲဒီ case မှာ write-optimized database + pub/sub fan-out က မှန်တဲ့ design။
- ဒီ module မှာ B-Tree vs LSM-Tree၊ CAP theorem၊ SQL schema design ကို mechanism အဆင့်ထိ ခွဲမယ်။

## How Harry Sees It

- ပထမ framework — workload ကို အရင် သတ်မှတ်၊ ပြီးမှ engine ရွေး။
- read-intensive ဆို B-Tree (MySQL, PostgreSQL, MongoDB engine တွေ)၊ write throughput လိုဆို LSM-Tree (Cassandra, HBase)။
- ဒုတိယ — index ဆိုတာ metadata ပဲ။ data ဘယ်မှာရှိလဲ မှတ်မထားရင် ရှာတဲ့အခါ area အကြီးကြီး scan လုပ်ရမယ်။
- တတိယ — trade-off ကို ရှောင်လို့မရဘူး၊ read လွယ်အောင် လုပ်တိုင်း write မှာ လိုက်ပြင်စရာ များလာတယ်။
- စတုတ္ထ — CAP မှာ ရွေးချယ်မှုက C နဲ့ A ကြားပဲ ရှိတယ်။ distributed ဖြစ်ပြီဆိုကတည်းက partition က ရှိနေပြီးသား။
- အရေးကြီးတာက ဘာရွေးလဲ မဟုတ်ဘူး၊ ဘာလို့ရွေးလဲနဲ့ အကျိုးဆက်ကို နားလည်လား ဆိုတာပဲ။
- ပဉ္စမ — schema ကို အရင် စဉ်းစား၊ data မရေးခင် structure ကို ကြေညာ။
- RDBMS က schema enforce လုပ်တယ်၊ ဒါက အားနည်းချက် မဟုတ်ဘူး၊ integrity အာမခံချက်ပဲ။
- normalization theory (1NF, 2NF) ကို စာအုပ်ကြီးအတိုင်း လိုက်စရာ မလိုဘူး။
- အရေးကြီးတာက access pattern efficient ဖြစ်ဖို့နဲ့ maintainable integrity ရှိဖို့ပဲ။
- နောက်ဆုံး — ACID ရဲ့ Consistency နဲ့ CAP ရဲ့ Consistency က မတူဘူး။ ဒါကို ရောလိုက်ရင် design တစ်ခုလုံး လွဲသွားမယ်။

## Theory in Depth

### Indexing: Why Sorted Data Wins

- အလွယ်ဆုံး index က hash map — primary key နဲ့ data ရဲ့ disk pointer ကို key-value အတွဲ သိမ်းတာ။ ပြဿနာက primary key အကုန်လုံး RAM ထဲ ဆံ့ရမယ်။ RAM က disk ထက် ဈေးကြီးပြီး durable လည်း မဖြစ်ဘူး။
- အဖြေက data ကို sort ထားပြီး key အချို့ကိုပဲ memory ပေါ် တင်ထားတာ။ ဒါဆို ရှာရမယ့် area ကို ကျဉ်းချပစ်လို့ရတယ်။
- reference ကို sort ထားရင်လည်း ရတယ်၊ concrete data ကိုပါ sort ထားရင်လည်း ရတယ်။ ဒီ indexing idea ကိုပဲ database အုပ်စု နှစ်စုက မတူတဲ့ ပုံစံနှစ်မျိုးနဲ့ implement လုပ်ကြတယ်။

### B-Tree: Range References and In-Place Updates

- B-Tree မှာ data ကို range အလိုက် page တွေအဖြစ် ရေးတယ်၊ အဲဒါတွေကို leaf page လို့ ခေါ်တယ်။ parent page တွေက leaf တွေရဲ့ reference ကို range အလိုက် သိမ်းထားတယ်။
- parent တစ်ခုမှာ child အများကြီး ရှိနိုင်တယ် — branching factor မြင့်တော့ tree height က ၃-၄ ဆင့်ပဲ ရှိတယ်။ read လုပ်ရင် root ကနေ leaf ထိ အဆင့်ဆင့် လိုက်သွားရုံနဲ့ data တန်းတွေ့တယ်။ ဒါကြောင့် read မြန်တာ။
- ဒါပေမယ့် range guarantee ကို ထိန်းရလို့ update ကို in-place ပြင်ရေးရတယ်။ append ရေးလိုက်ရင် range guarantee ပျက်သွားမှာကိုး။
- leaf page တွေကို နီးနီးကပ်ကပ် ထားပြီး ရှေ့/နောက် leaf reference ပါ ကိုင်ခိုင်းထားရင် range query ပိုလွယ်တယ်။ ဒါပေမယ့် read လွယ်အောင် လုပ်တိုင်း write မှာ လိုက်ပြင်စရာ ပိုများလာတာကို သတိထားရမယ်။

### Write Amplification and Copy-on-Write

- storage က data ကို block အလိုက် ရေးရတယ် — physical level မှာ အသေးဆုံး unit က block။ 1 KB ပဲ ပြင်ချင်ပေမယ့် block တစ်ခုစာ 4 KB ပြန်ရေးရတယ်။ ဒါကို Write Amplification (WA) လို့ ခေါ်တယ်။
- storage ပိုကုန်တယ်၊ အချိန်လည်း ပိုကြာတယ်။ SSD သက်တမ်းအတွက်လည်း မကောင်းဘူး။ Copy-on-Write (CoW) က ဒါကို လျှော့ဖို့ မူကွဲတစ်ခု။
- ပြင်ရမယ့် data ကို in-place မပြင်ဘဲ တခြားနေရာမှာ အသစ်ရေးတယ်၊ မပြင်ရတာကို ဒီအတိုင်း ထားတယ်။ ဒါပေမယ့် parent reference တွေကို လိုက်ပြင်ရတယ်။ tree height နည်းတော့ လိုက်ပြင်ရတဲ့ path က တိုတယ်။
- CoW ရဲ့ တကယ့် အကျိုးက WA နည်းတာတင် မဟုတ်ဘူး။ B-Tree အဟောင်းကို copy ချန်ထားနိုင်တော့ snapshot isolation ကို cost နည်းနည်းနဲ့ free ရသွားတယ်။
- backup လုပ်တဲ့အခါ ဒါမှမဟုတ် transaction မှာ row တစ်ခုချင်းစီရဲ့ xmin/xmax ကို လိုက်တိုက်စရာ မလိုတော့ဘူး။ သက်ဆိုင်ရာ B-Tree အဟောင်းအတိုင်း traverse လုပ်သွားရုံပဲ။

### LSM-Tree: Append, Batch, Compact

- LSM-Tree က data ကို range အလိုက် မသိမ်းဘူး၊ file တွေခွဲပြီး ledger စာအုပ်လို append ရေးသွားတယ်။ file တစ်ခုချင်းစီထဲမှာတော့ data က key အလိုက် sorted ဖြစ်နေတယ်။
- ဘယ်လိုလုပ်လဲဆိုတော့ disk ပေါ် မရေးခင် Red-Black Tree နဲ့ memory ပေါ် buffer ထားတယ်။ tree ပြည့်လာမှ disk ပေါ် တစ်ခါတည်း ချရေးလိုက်တယ်။ ဒါကို memtable → SSTable flush လို့ ခေါ်တယ်။
- update ဆိုတာ record အသစ်တစ်ခု နောက်က ဆက်ရေးတာပဲ၊ in-place ပြင်စရာ မလိုဘူး။ disk ကို မစောင့်ရဘူး၊ random access သွားရှာစရာ မလိုဘူး — ဒါကြောင့် write က အရမ်း smooth ဖြစ်တယ်။
- HDD ပေါ်မှာတောင် sequential write က မြန်တယ်။ ဒါပေမယ့် read ရင် data က ဘယ် file ထဲရှိမှန်း မသိဘဲ အကုန် လိုက်ရှာရတယ်။
- ဒါကို သက်သာအောင် သုံးခု လုပ်ကြတယ်။ တစ်ခု — compaction: file တွေကို merge ပြီး အရေအတွက် လျှော့ချတာ။
- နှစ်ခု — Bloom filter: file တစ်ခုကို မဖတ်ခင် key ရှိနိုင်ခြေ အရင် check တာ။ သုံးခု — index ကို disk ပေါ်ပါ ရေးထားတာ၊ restart လုပ်ရင် အစကနေ ပြန်မဆောက်ရအောင်။
- Module 13 က Loki ရဲ့ index DB အတွက် LSM ကို အကြံပြုခဲ့တာလည်း ဒီ write-heavy nature ကြောင့်ပဲ။

### Write-Ahead Log: Surviving Crashes

- ဘယ် design သုံးသုံး server crash တဲ့ အခြေအနေကို စဉ်းစားထားရမယ်။ B-Tree မှာ leaf page ပြင်ပြီး parent reference မပြင်ရသေးခင် crash ရင် data corrupt ဖြစ်နိုင်တယ်။
- LSM မှာ file အဖြစ် မရေးရသေးခင် crash ရင် memory ထဲက batch ပျောက်သွားနိုင်တယ်။ motivation မတူပေမယ့် နှစ်ခုလုံးမှာ Write-Ahead Log (WAL) မဖြစ်မနေ ထားရတယ်။
- စည်းမျဉ်းက — client က write request ပို့လာရင် WAL ကို အရင်ရေးပြီးမှ ကျန်တာ ဆက်လုပ်တယ်။ WAL က append-only ဖြစ်လို့ မြန်တယ်၊ crash ပြီးရင် WAL ကနေ replay လုပ်ပြီး ပြန်ဆောက်လို့ရတယ်။
- PostgreSQL မှာ WAL က replication ရဲ့ အခြေခံလည်း ဖြစ်တယ်၊ backup/PITR ရဲ့ အခြေခံလည်း ဖြစ်တယ်။ "database က data မပျောက်ဘူး" ဆိုတဲ့ အာမခံချက်ရဲ့ နောက်ကွယ်မှာ WAL ရှိတယ်။

### CAP Theorem: AP vs CP with the AYA Pay Example

- CAP ဆိုတာ Consistency, Availability, Partition tolerance သုံးခုထဲက နှစ်ခုပဲ ရနိုင်တယ် ဆိုတဲ့ theorem။ ဒါပေမယ့် distributed system ဖြစ်ပြီဆိုကတည်းက partition က ရှိနေပြီးသား၊ network ပြဿနာက ရှောင်လို့မရဘူး။
- ဒါကြောင့် တကယ့် ရွေးချယ်မှုက C လား A လား ဆိုတာပဲ။ Cloud native ခေတ်မှာ system အများစုက AP ကို ရွေးပြီး consistency ကို trade လုပ်ကြတယ်။
- Harry ရဲ့ ဥပမာ — မာလာရှမ်းကောဆိုင်မှာ AYA Pay နဲ့ တစ်သိန်းဖိုး ရှင်းလိုက်တယ်။ customer balance ၅ သိန်းကနေ ၄ သိန်း ဖြစ်သွားတယ်၊ ဒါပေမယ့် ဆိုင်ရှင် balance ၄၂ သိန်းကနေ ၄၃ သိန်း ဖြစ်မလာဘူး။
- transaction က fail သွားတာလား။ relational DB မှာ SELECT/UPDATE တွေကို transaction တစ်ခုတည်း အုပ်ထားရင် တဝက်တပျက် succeed ဖြစ်စရာ မရှိဘူး။ process crash သွားရင်တောင် recovery မှာ binlog/sequence log ကနေ ဆက်လုပ်မယ်၊ မရရင် rollback လုပ်မယ်။
- ဒါဆို ဘာမှားနိုင်လဲ။ အဖြေက AP vs CP trade-off ဖြစ်နိုင်တယ်။ AYA Pay လို scale ကြီးတဲ့ system က data ကို database ခွဲသိမ်းရတယ် — disaster recovery၊ vertical scaling ရဲ့ ကန့်သတ်ချက်၊ latency ဆိုတဲ့ အကြောင်း ၃ ခုကြောင့်။
- design တစ်ခုက primary တစ်ခုက write လက်ခံ၊ replica တွေက read လက်ခံတဲ့ ပုံစံ။ primary က Data Center 1 မှာ၊ replica တွေက DC1 နဲ့ DC2 မှာ ရှိတယ်ဆိုပါစို့။
- DC1 နဲ့ DC2 ကြား network partition ဖြစ်သွားရင် transaction က DC2 replica ဆီ မရောက်သေးဘူး။ User A က DC1 ကို route ခံရပြီး User B က DC2 ကို ရောက်သွားရင် B က ပိုက်ဆံဝင်မလာဘူးလို့ ထင်မယ်။
- ပိုဆိုးတာက နှစ်ယောက်လုံး DC2 ရောက်ပြီး A က ထပ်လွှဲလိုက်ရင် နှစ်သိန်း လွှဲမိသွားမယ်။ CP system ဆိုရင်တော့ DC2 replica က query ကို reject လုပ်မယ်၊ user က error မြင်ရမယ်၊ app သုံးမရဘူး။
- ဘယ်ဟာ ပိုကောင်းလဲ ဆိုတာ business အပေါ် မူတည်တယ်။ subtle detail တစ်ခု — up-to-date data မြင်ပြီးသား user ကို stale data ပြန်ပြရင် အဆင်ပြေမလား။
- balance ၅ သိန်း → ၄ သိန်း → ၅ သိန်း ပြန်ဖြစ်နေရင် user တွေ ရူးသွားမယ်။ ဒါကြောင့် monotonic read လိုရင် application က user အလိုက် replica ကို ပုံသေ ရွေးပေးရတယ်။
- stale မြင်ရရင် မြင်ရပါစေ၊ မြင်ပြီးသား အသစ်ကနေ အဟောင်း ပြန်မသွားစေနဲ့ ဆိုတဲ့ အာမခံချက်မျိုး။

### ACID Consistency Is Not CAP Consistency

- ဒါကို သေချာ ခွဲထားရမယ်၊ junior တွေ အရောဆုံးနေရာ။ ACID ရဲ့ Consistency က business rule — A ဆီက နှုတ်ရင် B ဆီ ပေါင်းရမယ်။
- ဒီ rule ကို application level မှာပဲ ထိန်းရတယ်၊ database က လုပ်ပေးလို့ မရဘူး။ database အာမခံနိုင်တာက Atomicity — UPDATE နှစ်ကြောင်း အတူတူ succeed ဒါမှမဟုတ် အတူတူ fail။
- CAP ရဲ့ Consistency က strong consistency — read လုပ်တိုင်း up-to-date အဖြစ်ဆုံး data မြင်ရမယ် ဆိုတဲ့ အာမခံချက်။ နှစ်ခုက နာမည်တူပြီး အဓိပ္ပာယ် လုံးဝ မတူဘူး။

### SQL and Schema-First Design with PostgreSQL

- SQL ကို RDBMS ရဲ့ API လို့ မြင်လို့ရတယ် — data ဖတ်၊ ပြင်၊ သိမ်း၊ ဖျက်တာ အကုန် SQL ကနေပဲ လုပ်ရတယ်။ Harry က PostgreSQL ကို ရွေးတယ် — open source ဖြစ်ပြီး innovative လည်း ပိုဖြစ်လို့။
- schema-first ဆိုတာ data မရေးခင် structure ကို ကြေညာတာ။ Students table ဆိုရင် id, first_name, last_name, email, enrollment_date။
- `BIGSERIAL PRIMARY KEY` — auto-increment ဖြစ်တဲ့ 8-byte integer id။ `TEXT NOT NULL` — character limit မရှိတဲ့ စာသား၊ အလွတ် မဖြစ်ရဘူး။
- `email TEXT UNIQUE NOT NULL` — duplicate email ကို application မှာ check စရာ မလိုဘဲ database က တားပေးတယ်။ `CHECK (enrollment_date <= CURRENT_DATE)` — အနာဂတ် date မျိုး မဖြစ်အောင် တားတယ်။
- Courses table မှာ department နာမည်ကို hardcode မလုပ်ဘဲ `department_id` foreign key နဲ့ Departments ကို reference လုပ်တယ်။ ဒါကို normalization လို့ ခေါ်တယ် — data ကို တစ်နေရာတည်း သိမ်းပြီး reference နဲ့ ချိတ်တာ။
- relationship သုံးမျိုး ရှိတယ် — one-to-one, one-to-many, many-to-many။ student တစ်ယောက်က course အများကြီး ယူနိုင်တယ်၊ course တစ်ခုကို student အများကြီး တက်နိုင်တယ် — many-to-many။
- many-to-many ကို junction table နဲ့ implement လုပ်တယ် — ဥပမာ CourseEnrollments။ junction table ထဲမှာ grade လို attribute ပါ ထည့်လို့ရတယ်၊ grade က course မပြီးသေးရင် NULL ဖြစ်နေမယ်။
- validation logic က row တစ်ခုတည်းရဲ့ တန်ဖိုးတွေပဲ မှီခိုရင် inline CHECK လုံလောက်တယ်။ table ထဲက တခြား data ဖတ်ရမယ်ဆိုရင်တော့ stored procedure လိုလာမယ်။
- JOIN က table နှစ်ခုကို key နဲ့ ချိတ်ပြီး တစ်ပြိုင်နက် ဖတ်တာ။ INNER JOIN က နှစ်ဖက်လုံး match ဖြစ်တဲ့ row ပဲ ယူတယ်။
- LEFT JOIN က ဘယ်ဖက် table ရဲ့ row အကုန်ယူပြီး match မရှိရင် ညာဖက်က NULL ဖြစ်နေမယ်။ ဥပမာ student တစ်ယောက်မှ မရှိသေးတဲ့ course ကို count 0 နဲ့ ပြချင်ရင် LEFT JOIN + COUNT + GROUP BY လိုတယ်။
- GROUP BY က row တွေကို bucket လေးတွေ ခွဲပြီး bucket တစ်ခုချင်းစီအတွက် aggregate (COUNT, SUM) တွက်တာ။

### Indexing and Query Plans (Extension — beyond Harry's blog)

- index ဆိုတာ B-Tree တစ်ခုပဲ — column တန်ဖိုးအလိုက် sorted ဖြစ်နေတဲ့ reference structure။ `WHERE email = 'a@example.com'` လို query က index မရှိရင် table တစ်ခုလုံး scan လုပ်ရတယ်။
- row ၁ သန်းဆိုရင် scan က စက္ကန့်ချီ ကြာနိုင်တယ်၊ index ရှိရင် millisecond အတွင်း တွေ့တယ်။ ဒါပေမယ့် index တိုင်းက write ကို နှေးစေတယ် — INSERT တိုင်းမှာ index တွေပါ update လုပ်ရတယ်။
- index ၁၀ ခု ရှိတဲ့ table က write မှာ ၁၀ ဆ လောက်ထိ နှေးနိုင်တယ်။ `EXPLAIN ANALYZE` က query plan ကို ပြပေးတယ် — Seq Scan လား Index Scan လား၊ row ဘယ်နှခု၊ အချိန် ဘယ်လောက်။
- Seq Scan မြင်ရင် အမြဲတမ်း မကောင်းတာ မဟုတ်ဘူး — table သေးရင် ဒါမှမဟုတ် row အများစု ပြန်ယူရရင် Seq Scan က ပိုမြန်တယ်။ composite index မှာ column အစီအစဉ် အရေးကြီးတယ် — `(department_id, enrollment_date)` နဲ့ `(enrollment_date, department_id)` မတူဘူး။
- စည်းမျဉ်း — query pattern ကို အရင် ကြည့်၊ ပြီးမှ index ဆောက်။ ထင်ရာမြင်ရာ index မဆောက်နဲ့။

### Transactions and Isolation Levels (Extension — beyond Harry's blog)

- transaction ဆိုတာ statement အုပ်စုတစ်ခုကို တစ်ခုတည်းလို သဘောထားတာ — အကုန် succeed ဒါမှမဟုတ် အကုန် rollback။ isolation level က transaction နှစ်ခု တစ်ပြိုင်နက် run ရင် တစ်ခုက နောက်တစ်ခုရဲ့ အလယ်အလတ် state ကို မြင်ရမလား ဆိုတာ သတ်မှတ်တယ်။
- Read Committed (PostgreSQL default) — commit ပြီးသား data ပဲ မြင်ရတယ်၊ ဒါပေမယ့် တူညီတဲ့ query နှစ်ခါ run ရင် ရလဒ် ပြောင်းနိုင်တယ်။ Repeatable Read — transaction အတွင်း မြင်ရတဲ့ snapshot က ပုံသေ ဖြစ်နေတယ်။
- Serializable — transaction တွေကို တစ်ခုပြီးမှ တစ်ခု run သလို အာမခံတယ်၊ ဒါပေမယ့် conflict ဖြစ်ရင် abort ဖြစ်နိုင်တယ်။ ဥပမာ VPN subscription key နှစ်ခု တစ်ပြိုင်နက် ထုတ်ရင် balance / quota ကို နှစ်ခါ သုံးမိနိုင်တယ်။
- ဒီနေရာမှာ `SELECT ... FOR UPDATE` နဲ့ row lock ယူတာ ဒါမှမဟုတ် serializable သုံးတာ လိုတယ်။ isolation မြင့်လေလေ correctness ကောင်းလေလေ၊ ဒါပေမယ့် throughput ကျလေလေပဲ။

### Replication Lag, Backups and PITR (Extension — beyond Harry's blog)

- primary ကနေ replica ဆီ WAL stream ပို့ပြီး sync လုပ်တာကို streaming replication လို့ ခေါ်တယ်။ async replication မှာ lag ရှိတယ် — primary မှာ ရေးပြီးသား data က replica မှာ မရှိသေးနိုင်ဘူး။
- read ကို replica ဆီ ပို့ရင် stale data မြင်ရနိုင်တယ် — AYA Pay ဥပမာရဲ့ အရင်းအမြစ်ပဲ။ read-after-write consistency လိုရင် ကိုယ်ရေးထားတာကို primary ကနေပဲ ပြန်ဖတ်တာ ဒါမှမဟုတ် lag စစ်တာ လုပ်ရတယ်။
- backup က နှစ်မျိုး — logical (`pg_dump`, SQL အဖြစ် ထုတ်တာ) နဲ့ physical (data directory + WAL)။ PITR (Point-In-Time Recovery) ဆိုတာ base backup + WAL archive ကနေ "မနေ့က ၁၀ နာရီ ၃၂ မိနစ်" လို အချိန်အတိအကျ ပြန်သွားတာ။
- backup ရှိတာ မလုံလောက်ဘူး၊ restore လုပ်ကြည့်ဖူးမှ backup ရှိတယ်လို့ ပြောလို့ရတယ်။ မစမ်းဖူးတဲ့ backup က backup မဟုတ်ဘူး၊ မျှော်လင့်ချက်ပဲ။

### Connection Pooling (Extension — beyond Harry's blog)

- PostgreSQL connection တစ်ခုချင်းစီက server process တစ်ခု၊ memory MB အတော်များများ ကုန်တယ်။ app instance ၅၀ က connection ၂၀ စီ ဖွင့်ရင် connection ၁,၀၀၀ ဖြစ်ပြီး database လေးသွားမယ်။
- PgBouncer လို pooler က app နဲ့ database ကြားမှာ ခံပြီး connection အနည်းငယ်ကို ပြန်လည်မျှသုံးပေးတယ်။ transaction pooling mode မှာ transaction ပြီးတာနဲ့ connection ကို pool ထဲ ပြန်ထည့်တယ်။
- William ရဲ့ scale မှာ မလိုသေးပေမယ့် "connection ကုန်သွားတယ်" ဆိုတဲ့ error မြင်ရင် ဒါက အကြောင်းရင်း ဖြစ်တတ်တယ်။

## Real-Life Cases

- **AYA Pay case** — balance မကိုက်တာက transaction fail တာလည်း ဖြစ်နိုင်တယ်၊ replica lag လည်း ဖြစ်နိုင်တယ်။
- ခွဲခြားနည်းက — အချိန်နည်းနည်း စောင့်ပြီး refresh လုပ်ရင် မှန်သွားလား။ မှန်သွားရင် lag၊ မမှန်ရင် တကယ့် ပြဿနာ။
- **Live stream comment case** — write အရမ်းများ၊ read သက်တမ်း တိုတယ်။ LSM + pub/sub က မှန်တယ်၊ B-Tree RDBMS က မကိုက်ဘူး။
- **William ရဲ့ school Sheets mapping** — Sheets မှာ Students sheet, Courses sheet, Enrollments sheet ခွဲထားတာက တကယ်တော့ table ခွဲထားတာပဲ။
- ဒါပေမယ့် Sheets မှာ foreign key မရှိတော့ student id မှားရိုက်ရင် ဘယ်သူမှ မတားဘူး။
- UNIQUE constraint မရှိတော့ email ထပ်နေတာ မသိဘူး။ transaction မရှိတော့ တဝက်တပျက် update ဖြစ်နိုင်တယ်။
- database ကို ရွှေ့တဲ့အခါ ဒီ constraint တွေက အဓိက ရလာမယ့် အကျိုးပဲ၊ speed က ဒုတိယပဲ။
- **William ရဲ့ VPN mapping** — subscription key, user, expiry date က relational data ပဲ။
- key တစ်ခု user တစ်ယောက်၊ user တစ်ယောက် key အများကြီး — one-to-many။
- ဒီ scale မှာ PostgreSQL တစ်ခုတည်းက နှစ်ချီ လုံလောက်တယ်၊ Cassandra စဉ်းစားစရာ မလိုဘူး။
- Harry ရဲ့ သတိပေးချက်အတိုင်း — workload မတောင်းဆိုဘဲ distributed database မဆောက်နဲ့။

## What Would Harry Ask Here?

- မင်း app က read-heavy လား write-heavy လား၊ ဂဏန်းနဲ့ ပြောနိုင်လား။
- ဒီ data ကို ဘယ်လို access pattern နဲ့ ဖတ်မှာလဲ၊ schema က အဲဒါနဲ့ ကိုက်လား။
- network partition ဖြစ်ရင် C ကို စွန့်မလား A ကို စွန့်မလား၊ ဘာလို့လဲ။
- user က stale data မြင်ရရင် ဘာဖြစ်မလဲ၊ ငွေကြေး ဆုံးရှုံးမှုလား၊ အဆင်မပြေရုံလား။
- index ဆောက်လိုက်တာ ဘယ် query အတွက်လဲ၊ EXPLAIN နဲ့ စစ်ပြီးပြီလား။
- backup ကို restore လုပ်ကြည့်ဖူးလား၊ နောက်ဆုံး ဘယ်တုန်းကလဲ။
- Sheets ကနေ database ရွှေ့ဖို့ တကယ် လိုပြီလား၊ ဘယ် limit ကို ထိနေပြီလဲ။
- ACID consistency နဲ့ CAP consistency ကို ရောနေမိလား။

## Lab — Do It on Your Lab VPS

- Prerequisite: $1 lab VPS ကို SSH ဝင်နိုင်ရမယ်၊ Docker ရှိရမယ်။ production မှာ လုံးဝ မလုပ်ပါနဲ့။
- PostgreSQL container စတင်ပါ။

```bash
docker run -d --name pglab -e POSTGRES_PASSWORD=labpassword -p 5432:5432 postgres:17
```

- Expected output: container ID ရှည်ကြီး တစ်ခု ထွက်လာမယ်။
- psql ထဲ ဝင်ပါ။

```bash
docker exec -it pglab psql -U postgres
```

- Expected output: `postgres=#` prompt မြင်ရမယ်။
- Students table ဆောက်ပါ။

```sql
CREATE TABLE students (id BIGSERIAL PRIMARY KEY, first_name TEXT NOT NULL, email TEXT UNIQUE NOT NULL, enrollment_date DATE NOT NULL CHECK (enrollment_date <= CURRENT_DATE));
```

- Expected output: `CREATE TABLE` လို့ ပြန်လာမယ်။
- data အနည်းငယ် ထည့်ပါ။

```sql
INSERT INTO students (first_name, email, enrollment_date) VALUES ('Aung', 'aung@example.com', '2026-01-10'), ('Su', 'su@example.com', '2026-01-11');
```

- Expected output: `INSERT 0 2` လို့ မြင်ရမယ်။
- duplicate email ထည့်ကြည့်ပြီး constraint အလုပ်လုပ်တာ မြင်ပါ။

```sql
INSERT INTO students (first_name, email, enrollment_date) VALUES ('Aung2', 'aung@example.com', '2026-01-12');
```

- Expected output: `ERROR: duplicate key value violates unique constraint` — database က ကိုယ့်အစား တားပေးနေတာ။
- Courses နဲ့ junction table ဆောက်ပါ။

```sql
CREATE TABLE courses (id BIGSERIAL PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE enrollments (student_id BIGINT REFERENCES students(id), course_id BIGINT REFERENCES courses(id), grade TEXT, PRIMARY KEY (student_id, course_id));
INSERT INTO courses (name) VALUES ('Physics'), ('Maths');
INSERT INTO enrollments VALUES (1, 1, 'A'), (1, 2, NULL), (2, 1, 'B');
```

- Expected output: statement တိုင်းမှာ `CREATE TABLE` / `INSERT 0 n` မြင်ရမယ်။
- JOIN နဲ့ course အလိုက် student count ထုတ်ပါ၊ student မရှိတဲ့ course ပါ ပါအောင် LEFT JOIN သုံးပါ။

```sql
SELECT c.name, COUNT(e.student_id) FROM courses c LEFT JOIN enrollments e ON e.course_id = c.id GROUP BY c.id, c.name;
```

- Expected output: Physics 2, Maths 1 လို့ မြင်ရမယ်။
- query plan ကြည့်ပါ။

```sql
EXPLAIN ANALYZE SELECT * FROM students WHERE email = 'su@example.com';
```

- Expected output: `Index Scan` လို့ မြင်ရမယ် — UNIQUE constraint က index ဆောက်ပေးထားလို့။
- index မရှိတဲ့ column နဲ့ ရှာကြည့်ပါ။

```sql
EXPLAIN ANALYZE SELECT * FROM students WHERE first_name = 'Su';
```

- Expected output: `Seq Scan` လို့ မြင်ရမယ် — table သေးလို့ ပြဿနာ မဟုတ်သေးတာ သတိထားပါ။
- transaction rollback စမ်းပါ။

```sql
BEGIN; UPDATE students SET first_name = 'Changed' WHERE id = 1; SELECT first_name FROM students WHERE id = 1; ROLLBACK; SELECT first_name FROM students WHERE id = 1;
```

- Expected output: ပထမ SELECT မှာ Changed၊ rollback ပြီးရင် Aung ပြန်ဖြစ်နေမယ်။
- psql က ထွက်ပါ။

```sql
\q
```

- Expected output: shell prompt ပြန်ရောက်မယ်။
- backup ထုတ်ပြီး restore စမ်းပါ။

```bash
docker exec pglab pg_dump -U postgres postgres > ~/pglab-backup.sql && wc -l ~/pglab-backup.sql
```

- Expected output: line အရေအတွက် ဂဏန်းတစ်ခု မြင်ရမယ်၊ 0 မဖြစ်ရဘူး။
- lab container ကို ရှင်းပါ။

```bash
docker rm -f pglab
```

- Expected output: `pglab` လို့ ပြန်လာမယ်။
- Production read-only variant: ကိုယ့် school Sheets မှာ table ဘယ်နှခု ရှိလဲ၊ ဘယ် column က foreign key ဖြစ်သင့်လဲ စာရင်းလုပ်ပါ၊ ဘာမှ မပြောင်းပါနဲ့။

## Exam — Think Like Harry

- **Q1.** VPN user ၅၀၀၊ subscription key table ကို Cassandra နဲ့ ဆောက်ချင်တယ်လို့ တစ်ယောက်က အကြံပေးတယ်။ ဘာပြောမလဲ။
- Answer: workload က read-heavy အသေးစားပဲ၊ B-Tree RDBMS (PostgreSQL) က လုံလောက်ပြီး transaction/constraint အာမခံချက် ရတယ်။ LSM ရဲ့ write throughput မလိုဘဲ operational complexity ပဲ ဝယ်လိုက်တာ ဖြစ်မယ်။
- **Q2.** User က ပိုက်ဆံလွှဲပြီး receiver balance တက်မလာဘူးလို့ complain တက်တယ်၊ ၂ မိနစ်နေတော့ မှန်သွားတယ်။ ဘာဖြစ်တာလဲ။
- Answer: replica lag ကြောင့် stale read မြင်ရတာ၊ AP trade-off ရဲ့ အကျိုးဆက်။ transaction ကိုယ်တိုင် fail တာ မဟုတ်ဘူး။ read-after-write လိုတဲ့နေရာမှာ primary က ဖတ်တာ ဒါမှမဟုတ် monotonic read အာမခံချက် ထည့်ရမယ်။
- **Q3.** Query တစ်ခု နှေးနေတယ်၊ developer က index ၅ ခု ထပ်ဆောက်လိုက်တယ်၊ query မြန်သွားပေမယ့် INSERT တွေ နှေးကုန်တယ်။ ဘာလို့လဲ။
- Answer: index တိုင်းက write တိုင်းမှာ update လုပ်ရတယ် — write amplification ရဲ့ ပုံစံတစ်မျိုး။ EXPLAIN ANALYZE နဲ့ တကယ်လိုတဲ့ index ကိုပဲ ထား၊ မလိုတာတွေ ဖြုတ်ပါ။
- **Q4.** School system မှာ student တစ်ယောက်ကို course နှစ်ခု enroll လုပ်တာ တဝက်ပဲ အောင်မြင်ပြီး data မကိုက်တော့ဘူး။ Sheets မှာ ဘာပျောက်နေတာလဲ။
- Answer: transaction မရှိတာ။ database မှာဆို statement နှစ်ခုကို transaction တစ်ခုတည်း အုပ်ထားရင် အကုန် succeed ဒါမှမဟုတ် အကုန် rollback ဖြစ်မယ်။
- **Q5.** Backup file ရှိတယ်၊ ဒါပေမယ့် တစ်ခါမှ restore မလုပ်ကြည့်ဖူးဘူး။ ဒါ backup ရှိတယ်လို့ ပြောလို့ရလား။
- Answer: မရဘူး။ restore မစမ်းဖူးတဲ့ backup က မျှော်လင့်ချက်ပဲ။ lab မှာ restore လုပ်ပြီး data ပြန်ပါလာတာ စစ်ပြီးမှ ယုံပါ။

## Checklist

- [ ] B-Tree နဲ့ LSM-Tree ရဲ့ read/write trade-off ကို mechanism နဲ့ ရှင်းပြနိုင်တယ်
- [ ] Write amplification နဲ့ Copy-on-Write ကို ဥပမာနဲ့ ပြောနိုင်တယ်
- [ ] WAL ဘာလို့ လိုလဲ၊ crash recovery မှာ ဘယ်လို အလုပ်လုပ်လဲ သိတယ်
- [ ] CAP မှာ C vs A ရွေးချယ်မှုကို AYA Pay ဥပမာနဲ့ ရှင်းပြနိုင်တယ်
- [ ] ACID consistency နဲ့ CAP consistency ကို ခွဲခြားနိုင်တယ်
- [ ] Schema-first design မှာ constraint တွေ ဘာလို့ database ထဲ ထားသင့်လဲ သိတယ်
- [ ] INNER JOIN နဲ့ LEFT JOIN ကွာခြားချက်ကို လက်တွေ့ သုံးနိုင်တယ်
- [ ] EXPLAIN ANALYZE ဖတ်ပြီး Seq Scan / Index Scan ခွဲနိုင်တယ်

## Sources and Further Reading

- [Article 51 — Database designs to know](https://harryyan.uk/article51.html)
- [Article 52 — CAP theorem: AP vs CP](https://harryyan.uk/article52.html)
- [Article 58 — SQL basics for developers](https://harryyan.uk/article58.html)
- [Harry Yan's book — The Journey to DevOps](https://leanpub.com/thejourneytodevops)
- Extension: PostgreSQL documentation — indexes, EXPLAIN, transaction isolation
- Extension: Designing Data-Intensive Applications (Kleppmann) — storage engines and replication chapters
