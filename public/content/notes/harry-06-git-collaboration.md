# Module 6 — Git and Team Collaboration

> Harry Yan Track · Module 6 of 18 · Sources: Harry Yan blog articles [7](https://harryyan.uk/article7.html), [38](https://harryyan.uk/article38.html), [10](https://harryyan.uk/article10.html), [9](https://harryyan.uk/article9.html), [28](https://harryyan.uk/article28.html) · Extension material marked where blog doesn't cover.

## Why This Module Exists

Harry Yan က Git အကြောင်း article ငါးပုဒ်လောက် ရေးထားတယ် — ဒါက သူ ဘယ်လောက် အလေးထားလဲ ပြတာပါ။ Article 38 က "Git ကို သေချာလေ့လာပါ"
လို့ တိုက်ရိုက် ပြောတယ်။ အကြောင်းရင်းက Git က career တစ်လျှောက်လုံး အသုံးဝင်တဲ့ skill ဖြစ်ပြီး အများနဲ့ collaboration လုပ်ဖို့
မဖြစ်မနေ လိုလို့ပါ။ Article 7 ကတော့ ရိုးသားတဲ့ ဝန်ခံချက်ပါ — Git CLI ရဲ့ UX က ဆိုးဝါးတယ်။ Command တစ်ခုတည်းမှာ function သုံးလေးခု
overload ဖြစ်နေတယ်။ ဒါပေမယ့် အဲဒါကြောင့် Git ကို ရှောင်လို့ မရဘူး၊ mental model ကို နားလည်ပြီး သုံးရမယ်။ Article 10 နဲ့ 9 က
branching strategy နဲ့ development flow ကို ပြောတယ်။ Article 28 က package manager ကို ပြောတယ် — project ရေးပြီဆိုတာနဲ့ package
manager ကိုပါ လေ့လာရမယ်လို့ ဆိုတယ်။ William က လက်ရှိမှာ တစ်ယောက်တည်း အလုပ်လုပ်တာ များပေမယ့် learning website ကို private GitHub
repo ကနေ Workers Builds နဲ့ auto-deploy လုပ်နေပြီ။ Git က သူ့ workflow ထဲမှာ ရောက်နေပြီ။ ဒီ module က command မှတ်သားတာ မဟုတ်ဘဲ
model ကို နားလည်ဖို့ပါ။

## How Harry Sees It

- **Mental model အရင်၊ command နောက်မှ။** Working directory, index, repository ဆိုတဲ့ သုံးလွှာ model ကို မြင်ရင် command တွေက
  အဓိပ္ပာယ် ရှိလာတယ်။ Model မရှိရင် command တိုင်းက မှော်အတတ်လို ဖြစ်နေမယ်။
- **လိုအပ်သလောက်ပဲ အရင် လေ့လာပါ။** Harry ကိုယ်တိုင်က Git expert လို့ မပြောရဲဘူးလို့ ဝန်ခံတယ်။ Beginner အတွက် အကြံက လက်ရှိ
  လိုသလောက်ကို အရင် သင်ပြီး တဖြည်းဖြည်း ချဲ့သုံးဖို့ပါ။ ဒါက သူ့ရဲ့ honest sequencing အတွေးအခေါ်ပါ။
- **Branching က team ရဲ့ အလုပ်ခွဲဝေမှု ပြဿနာပါ။** တစ်ယောက်က bug ပြင်နေတုန်း နောက်တစ်ယောက်က feature ဆက်ရေးနိုင်ရမယ်။
  ထိုင်စောင့်နေရရင် team က productive မဖြစ်ဘူး။ Branch strategy ရွေးတာက ဒီပြဿနာကို ဘယ်လို ဖြေရှင်းမလဲ ရွေးတာပါ။
- **Integration branch ပျက်ရင် team တစ်ခုလုံး ရပ်တယ်။** ဒါကြောင့် PR နဲ့ CI gating လိုတယ် — merge မလုပ်ခင် စစ်ဆေးမှုက ဖြတ်ရမယ်။
- **Package manager က repeatable build ရဲ့ အာမခံချက်။** အိမ်မှာ version 1.0.8, ရုံးမှာ 2.0.2 ဖြစ်နေရင် breaking change က
  သေချာပေါက် လာမယ်။

## Theory in Depth

### The Three-Layer Model and HEAD

Git မှာ အလွှာ သုံးခု ရှိတယ် (article 7)။

1. **Working directory** — local filesystem ပေါ်က file တွေ။ Editor မှာ မြင်နေရတာတွေ။
2. **Index (staging area)** — နောက် commit အတွက် ပြင်ဆင်ထားတဲ့ နေရာ။ `git add` က ဒီကို ပို့တာပါ။
3. **Repository** — commit တွေ သိမ်းထားတဲ့ နေရာ (`.git` folder)။

Command တိုင်းက ဒီအလွှာတွေထဲက ဘယ်အလွှာကို ထိလဲ ဆိုတာ သိရင် ရှုပ်ထွေးမှု ပျောက်သွားတယ်။ `git diff` က working directory နဲ့ index
ကို နှိုင်းယှဉ်တယ်။ `git diff --cached` က index နဲ့ last commit ကို နှိုင်းယှဉ်တယ်။ `git diff HEAD` က working directory နဲ့ last
commit ကို နှိုင်းယှဉ်တယ်။ **HEAD** က လက်ရှိ ဘယ် commit ပေါ်မှာ ရပ်နေလဲ ဆိုတဲ့ pointer ပါ။ များသောအားဖြင့် HEAD က branch တစ်ခုကို
ညွှန်တယ်၊ branch က commit ကို ညွှန်တယ်။ `git checkout main` ဆိုတာ HEAD pointer ကို main branch ဆီ ပြောင်းပြီး အဲဒီ commit ရဲ့ file
တွေကို working directory ထဲ ချပေးတာပါ။ Index ကိုတော့ မထိဘူး — index နဲ့ working directory က သီအိုရီအရ ဘယ် branch နဲ့မှ
မဆိုင်လို့ပါ (article 7 ရဲ့ အရေးကြီး အချက်)။ ရှုပ်တာက `git checkout <commit> <filename>` ဆိုရင် file ကို working directory ထဲတင်
မကဘဲ index ထဲပါ ထည့်ပေးလိုက်တာပါ။ ဒါကြောင့် `git diff` မှာ ဘာမှ မပေါ်ဘူး — working directory နဲ့ index တူနေလို့ပါ။ Modern Git က
ဒီရှုပ်ထွေးမှုကို လျှော့ဖို့ `git switch` (branch ပြောင်းဖို့) နဲ့ `git restore` (file ပြန်ယူဖို့) ကို ခွဲထုတ်ပေးထားတယ်။ ဒါပေမယ့်
backward compatibility ကြောင့် အဟောင်းတွေလည်း ရှိနေတုန်းပဲ — အလုပ် တစ်ခုကို command သုံးခု ရှိနေတာက ပိုရှုပ်စေတယ်လို့ Harry က
ထောက်ပြတယ်။ **Commit** က immutable history တစ်ခုပါ (article 38)။ Commit တစ်ခုမှာ parent commit ကို ညွှန်တဲ့ pointer ပါတယ်။ Branch
ဆိုတာ တကယ်တော့ commit chain ရဲ့ နောက်ဆုံး commit ကို ညွှန်တဲ့ နာမည်ပါ။ Branch အသစ် ဆောက်တာက pointer အသစ် တစ်ခု ဆောက်တာပဲ ဖြစ်လို့
စျေးပေါပြီး မြန်တယ် — file တွေ ကူးတာ မဟုတ်ဘူး။ Git က **Distributed VCS** ပါ။ Central server မလိုဘူး။ Repository တိုင်းမှာ commit
history အပြည့်အစုံ ရှိတယ်။ GitHub မရှိလည်း Git သုံးလို့ ရတယ် — GitHub က hosting နဲ့ collaboration layer ပါ၊ Git ကိုယ်တိုင်
မဟုတ်ဘူး။

### Merge, Fast-Forward and Rebase

Branch နှစ်ခု ပေါင်းတဲ့ နည်းလမ်း သုံးခု ရှိတယ် (article 38)။

- **Fast-forward merge** — main က A-B-C, feature က A-B-C-D-E ဆိုရင် feature က main ကနေ တိုက်ရိုက် ဆက်ထွက်နေတာ ဖြစ်လို့ main
  pointer ကို E ဆီ ရွှေ့လိုက်ရုံပဲ။ Merge commit အသစ် မလိုဘူး။ အရိုးရှင်းဆုံးပါ။
- **3-way merge** — main က A-B-C-F, feature က A-B-C-D-E ဆိုရင် နှစ်ဖက်လုံး ရှေ့တိုးထားတယ်။ Common ancestor C ကို အခြေခံပြီး merge
  commit အသစ် ဆောက်တယ်၊ parent နှစ်ခု ပါတယ်။ History က တကယ် ဖြစ်ခဲ့တဲ့အတိုင်း ကျန်တယ်၊ ဒါပေမယ့် graph က ရှုပ်လာတယ်။
- **Rebase** — feature ရဲ့ commit တွေကို main ရဲ့ နောက်ဆုံး commit ပေါ်မှာ ပြန်တင်တယ်။ History က တစ်ကြောင်းတည်း ဖြောင့်သွားတယ်။
  ဒါပေမယ့် commit hash တွေ ပြောင်းသွားတယ် — history ကို ပြန်ရေးတာပါ။

Rebase ရဲ့ ရွှေစည်းမျဉ်းက — **push လုပ်ပြီးသား၊ တခြားသူ သုံးနေပြီးသား branch ကို rebase မလုပ်ရဘူး။** Hash ပြောင်းသွားလို့
တခြားသူတွေရဲ့ history နဲ့ ကွဲသွားပြီး ပြန်ညှိရတာ ခက်တယ်။ ကိုယ့် local feature branch ကို main ပေါ် rebase လုပ်တာကတော့ သန့်ရှင်းတဲ့
history ရစေတယ်။ Trade-off က ရှင်းတယ် — merge က history ကို အမှန်အတိုင်း ထိန်းတယ်၊ graph ရှုပ်တယ်။ Rebase က graph သန့်တယ်၊ history
ကို ပြန်ရေးတယ်။ Team က တစ်ခုကို ရွေးပြီး တသမတ်တည်း သုံးရမယ်။

### Branching Strategies

Article 10 က strategy လေးမျိုး နှိုင်းယှဉ်ပြထားတယ်။

1. **Single stable branch (trunk-like)** — long-lived branch က main တစ်ခုတည်း။ Feature/bugfix branch တွေက short-lived၊ merge
   ပြီးရင် ဖျက်တယ်။ CI/CD automation အလွယ်ဆုံးပါ။ ဒါပေမယ့် main ထဲ ဝင်သမျှ deployment-ready ဖြစ်ရမယ် — test ကောင်းကောင်း ရှိရမယ်။
2. **Integration branch** — ready ဖြစ်တဲ့ branch တွေကို စောင့်ထားပြီး deploy လုပ်ချင်မှ integration branch ထဲ batch လိုက် merge
   တယ်။ Error တက်ရင် rollback လွယ်တယ်။ ဒါပေမယ့် စောင့်နေတဲ့ branch တွေကို main နဲ့ up-to-date ထားရတဲ့ ဝန် ရှိတယ်၊ မဟုတ်ရင် merge
   conflict များတယ်။
3. **GitFlow** — main + develop ဆိုတဲ့ long-lived branch နှစ်ခု၊ release branch, hotfix branch တွေ ပါတယ်။ ပြဿနာက automation နဲ့
   မကိုက်တာပါ — feature freeze, release ဆိုတာတွေက လူက ဆုံးဖြတ်ရတဲ့ အချက်တွေ ဖြစ်လို့ pipeline က အလိုအလျောက် လုပ်လို့ မရဘူး။ Branch
   မှား clone မိရင် ရှင်းရခက်တယ်။
4. **Git Tag Flow (GTF)** — tag တွေကို environment context နဲ့ သုံးတယ်။ CI/CD နဲ့ ပိုကိုက်တယ်။

Article 9 က beginner team အတွက် ရိုးရှင်းတဲ့ flow ပေးထားတယ် — main (production stable) + develop (deploy လို့ရပေမယ့် production
အာမ မခံနိုင်) ဆိုတဲ့ long-lived branch နှစ်ခုပါ။ Issue တစ်ခုချင်းစီအတွက် develop ကနေ branch ခွဲ၊ issue နာမည်ပါအောင် branch
နာမည်ပေး၊ commit တွေ push ထား၊ CI က unit test နဲ့ code quality စစ်၊ ပြီးရင် PR ကနေ develop ထဲ merge၊ develop ကို dev server
deploy၊ အဆင်ပြေမှ main ထဲ merge ပြီး production ပို့တာပါ။ Production မှာ error တွေ့ရင် main ကနေ hotfix branch ခွဲတယ်။ အရေးကြီးတဲ့
သတိပေးချက်က — integration branch (develop) ပျက်သွားရင် team တစ်ခုလုံး block ဖြစ်တယ်။ ဒါကြောင့် local မှာ merge လုပ်တာထက် remote
မှာ PR ကနေ သွားပြီး CI confirm ပြီးမှ merge လုပ်ခွင့်ပေးတဲ့ **PR gating** က ပိုလုံခြုံတယ်။ Pipeline fail ရင် developer ကို "ကော်ဖီ
သောက်ခွင့်တောင် မပေးဘူး" ဆိုတဲ့ Harry ရဲ့ စကားက stop-the-line ယဉ်ကျေးမှုပါ — ပျက်နေတဲ့ integration ကို အရင် ပြင်ရမယ်၊ feature အသစ်
ဆက်ရေးလို့ မရဘူး။

### Trunk-Based Development (Extension — beyond Harry's blog)

Article 10 ရဲ့ single stable branch ကို အဆုံးထိ ယူသွားတာက **trunk-based development** ပါ။ Developer အားလုံး main (trunk) ထဲကို
တစ်ရက်ကို အကြိမ်များစွာ၊ အသေးစား commit တွေ merge လုပ်တယ်။ Branch တွေက တစ်ရက်-နှစ်ရက်ထက် မကြာဘူး၊ ဒါမှမဟုတ် branch လုံးဝ မသုံးဘူး။
မပြီးသေးတဲ့ feature ကို **feature flag** နဲ့ ဖုံးထားတယ် — code က main ထဲ ရောက်နေပေမယ့် flag ပိတ်ထားလို့ user မမြင်ရဘူး။
အကျိုးကျေးဇူးက merge conflict နည်းတယ် (branch ကြာကြာ မခွဲလို့)၊ integration ပြဿနာ စောစော တွေ့တယ်၊ CI က အမြဲ စစ်နေတယ်။ ကုန်ကျစရိတ်က
test suite ကောင်းကောင်း လိုတယ်၊ feature flag စီမံရတဲ့ ဝန် ရှိတယ်၊ commit သေးသေးလေးတွေ ခွဲရေးတဲ့ စည်းကမ်း လိုတယ်။ Google, Facebook
လို company ကြီးတွေက ဒီနည်းကို သုံးတယ်။ ဒါပေမယ့် test မရှိတဲ့ team အတွက် trunk-based က အန္တရာယ် များတယ် — main ပျက်ရင် အားလုံး
ပျက်တယ်။ Harry ရဲ့ သတိပေးချက်နဲ့ အတူတူပဲ — main ထဲ ဝင်သမျှ deployment-ready ဖြစ်ရမယ် ဆိုတဲ့ အခြေအနေကို ဖြည့်နိုင်မှ ဒီနည်းက
အလုပ်လုပ်တယ်။

### Code Review Practice (Extension — beyond Harry's blog)

PR gating က CI စစ်တာတင် မဟုတ်ဘူး — လူက ဖတ်တာလည်း ပါတယ်။ Code review ရဲ့ ရည်ရွယ်ချက်က bug ဖမ်းတာတစ်ခုတည်း မဟုတ်ဘူး — knowledge
မျှဝေတာ၊ design ဆုံးဖြတ်ချက် မှတ်တမ်းတင်တာ၊ team standard ထိန်းတာတွေလည်း ပါတယ်။ လက်တွေ့ စည်းကမ်းတွေက ဒါတွေပါ။

- **PR သေးသေး ထားပါ။** Line 200 အောက် PR က review ကောင်းကောင်း ရတယ်။ Line 2000 PR ကို ဘယ်သူမှ သေချာ မဖတ်ဘူး — "LGTM" နဲ့
  ပြီးသွားတယ်။
- **Description ရေးပါ။** ဘာပြောင်းလဲ၊ ဘာကြောင့်လဲ၊ ဘယ်လို test လုပ်ထားလဲ။ Reviewer က context မရှိရင် review က နှေးတယ်။
- **CI အရင် ဖြတ်ပါစေ။** Test fail နေတဲ့ PR ကို လူက review လုပ်ခိုင်းတာ အချိန်ဖြုန်းတာပါ။ Machine က ဖမ်းနိုင်တာကို machine ကို
  ဖမ်းခိုင်းပါ။
- **Comment က code ကို ပြောပါ၊ လူကို မပြောပါနဲ့။** "ဒီ function က null ဝင်လာရင် ဘာဖြစ်မလဲ" ဆိုတာက "နင် null check မေ့နေတယ်" ထက်
  ကောင်းတယ်။
- **Review မြန်မြန် ပြန်ပေးပါ။** PR စောင့်နေတဲ့ developer က block ဖြစ်နေတယ်။ တစ်ရက်အတွင်း first response ပေးတဲ့ စည်းကမ်းက team
  velocity ကို ထိန်းတယ်။

William တစ်ယောက်တည်း အလုပ်လုပ်နေချိန်မှာတောင် PR အလေ့အကျင့်က အကျိုးရှိတယ် — ကိုယ့် change ကို နောက်တစ်နေ့ ပြန်ဖတ်တာက self-review
ဖြစ်ပြီး bug တွေ ဖမ်းမိတတ်တယ်။ AI နဲ့ အလုပ်လုပ်တဲ့ အခါမှာလည်း diff ကို review လုပ်တာက မဖြစ်မနေပါ။

### Package Managers: Packaging, Versioning, Distributing

Article 28 က package manager ရဲ့ အလုပ် သုံးခုကို ခွဲပြထားတယ်။

1. **Packaging** — source file တွေနဲ့ dependency တွေကို standard format တစ်ခုနဲ့ ထုပ်ပိုးတာ။ Java ရဲ့ jar, Python ရဲ့ wheel, Rust
   ရဲ့ crate, Go ရဲ့ module, JavaScript ရဲ့ tarball တို့ပါ။ Metadata file တွေက `pom.xml`, `go.mod`, `package.json`,
   `requirements.txt` တို့ပါ။
2. **Versioning** — dependency version ကို တိတိကျကျ မှတ်ထားပြီး ဘယ်စက်မှာမဆို အဲဒီ version အတိုင်း ပြန်ဆွဲပေးနိုင်တာ။ Version
   မှားရင် breaking change လာမယ်။
3. **Distributing** — package registry တွေကနေ ရှာပြီး fetch လုပ်တာ။ npm registry, Maven Central, Go proxy, PyPI, Packagist တို့ပါ။

**Lock file** က ဒီသုံးခုရဲ့ လက်တွေ့ အကောင်အထည်ပါ — `package-lock.json`, `go.sum`, `Cargo.lock` တို့က တိတိကျကျ version နဲ့ hash ကို
မှတ်ထားတယ်။ Lock file ကို commit လုပ်ရမယ်။ မလုပ်ရင် စက်တိုင်းမှာ version အနည်းငယ် ကွဲနေနိုင်ပြီး "ငါ့စက်မှာ အလုပ်လုပ်တယ်" ပြဿနာ
ဖြစ်တယ်။ Semantic versioning (semver) က version နံပါတ် အဓိပ္ပာယ်ကို သတ်မှတ်တယ် — MAJOR.MINOR.PATCH ပါ။ MAJOR တက်ရင် breaking
change, MINOR တက်ရင် feature အသစ် (backward compatible), PATCH တက်ရင် bug fix ပါ။ `^1.2.3` လို range က MINOR/PATCH update ကို
ခွင့်ပြုတယ်။ Range ကျယ်လွန်းရင် မမျှော်လင့်တဲ့ update ဝင်လာနိုင်တယ်၊ ကျဉ်းလွန်းရင် security fix တွေ မရဘူး။ Lock file + ပုံမှန်
update လုပ်တဲ့ အလေ့အကျင့်က နှစ်ခုလုံးကို ဖြေရှင်းတယ်။ Harry ရဲ့ စိန်ခေါ်ချက်က တိုက်ရိုက်ပါ — `package.json` ကို မကလိရဲသေးဘူး၊
`go.mod` ကို ဆယ်ခါမှာ တစ်ခါတောင် မကြည့်ဖြစ်ဘူးဆိုရင် ဒီနေ့ပဲ package manager ကို စလေ့လာပါတဲ့။ IDE က အကုန် အလိုအလျောက်
လုပ်ပေးနေလို့ ဒီအလွှာကို မထိဖြစ်ကြတာက ပြဿနာပါ — build ပျက်တဲ့ အခါကျမှ မသိတာက ပေါ်လာတယ်။

### Monorepo vs Polyrepo (Extension — beyond Harry's blog)

Codebase တွေကို repo တစ်ခုတည်းမှာ ထားမလား (monorepo), repo ခွဲထားမလား (polyrepo) ဆိုတာ team ကြီးလာရင် ရင်ဆိုင်ရတဲ့ ဆုံးဖြတ်ချက်ပါ။
Monorepo ရဲ့ အကျိုးက — atomic change (library နဲ့ သုံးတဲ့နေရာ နှစ်ခုလုံးကို commit တစ်ခုတည်းမှာ ပြောင်းနိုင်တယ်), code sharing
လွယ်တယ်, tooling တစ်ခုတည်း။ ကုန်ကျစရိတ်က — repo ကြီးလာရင် clone နှေးတယ်, CI က ထိခိုက်တဲ့ အပိုင်းပဲ build လုပ်အောင် စီမံရတယ်,
access control က repo အဆင့်ပဲ ရတယ်။ Polyrepo ရဲ့ အကျိုးက — team တိုင်း ကိုယ့် repo ကိုယ် ပိုင်တယ်, clone မြန်တယ်, permission
ခွဲလို့ ရတယ်။ ကုန်ကျစရိတ်က — library version ညှိရတာ ခက်တယ်, cross-repo change က PR များစွာ ဖြစ်သွားတယ်, dependency version တွေ
ကွဲကုန်တယ်။ William ရဲ့ လက်ရှိ အခြေအနေမှာ polyrepo က သဘာဝကျတယ် — learning website, VPN subscription front-end, Android app တို့က
သီးခြား project တွေပါ။ ဒါပေမယ့် project တွေ အချင်းချင်း code မျှသုံးလာရင် ဒီမေးခွန်းကို ပြန်စဉ်းစားရမယ်။

## Real-Life Cases

William ရဲ့ learning website workflow က ဒီ module ရဲ့ လက်တွေ့ ဥပမာပါ — Muse က content ရေးတယ်၊ private GitHub repo ကို push
လုပ်တယ်၊ Workers Builds က auto-deploy လုပ်တယ်။ Main branch ထဲ ဝင်သမျှက production site မှာ ချက်ချင်း ပေါ်တယ်။ ဒါက trunk-like flow
ပါ — main က deployment-ready ဖြစ်ရမယ် ဆိုတဲ့ စည်းကမ်းက ဒီမှာလည်း အကျုံးဝင်တယ်။ Push မလုပ်ခင် build စစ်တာက CI gating ရဲ့
ပုံစံတစ်မျိုးပါ။ VPN subscription front-end repo တွေက public ဖြစ်နေတာကို စစ်ဆေးခဲ့တဲ့ အတွေ့အကြုံကလည်း Git သင်ခန်းစာပါ — repo ထဲ
ဝင်သွားတဲ့ secret က history ထဲမှာ ကျန်နေတယ်။ File ကို ဖျက်လိုက်ရုံနဲ့ မပျောက်ဘူး — commit history ထဲမှာ ရှိနေတုန်းပဲ။ Secret
ပေါက်သွားရင် rotate လုပ်တာကပဲ အဖြေပါ၊ history ပြန်ရေးတာက ဒုတိယအဆင့်ပါ။ School system ဘက်မှာ Apps Script project တွေကို Git နဲ့
စီမံထားရင် "မနေ့က အလုပ်လုပ်နေတာ ဒီနေ့ ဘာပြောင်းသွားလဲ" ဆိုတဲ့ မေးခွန်းကို diff နဲ့ ဖြေနိုင်တယ်။ Git မရှိရင် အဲဒီမေးခွန်းက
မှန်းဆချက်ပဲ ဖြစ်တယ်။

## What Would Harry Ask Here?

1. ဒီ command က အလွှာသုံးခုထဲက ဘယ်အလွှာကို ထိတာလဲ။ Working directory လား၊ index လား၊ repository လား။
2. Branch က ဘယ်လောက် ကြာကြာ အသက်ရှင်မလဲ။ ကြာလေလေ merge conflict များလေလေ ဆိုတာ သိထားပြီးပြီလား။
3. Main branch ပျက်သွားရင် team တစ်ခုလုံး ဘာဖြစ်မလဲ။ PR gating နဲ့ CI က အဲဒါကို ကာကွယ်ထားပြီးပြီလား။
4. Rebase လုပ်မယ့် branch ကို တခြားသူ သုံးနေပြီးပြီလား။ Push လုပ်ပြီးသား history ကို ပြန်ရေးနေတာ မဟုတ်ဘူးလား။
5. Lock file ကို commit လုပ်ထားလား။ တခြားစက်မှာ build လုပ်ရင် version အတိအကျ တူမယ်လို့ အာမခံနိုင်လား။
6. PR က line ဘယ်လောက် ကြီးလဲ။ Reviewer က တကယ် ဖတ်မှာလား၊ LGTM နဲ့ ပြီးသွားမှာလား။
7. Package manager ရဲ့ config file ကို နောက်ဆုံး ဘယ်တုန်းက ဖွင့်ကြည့်ဖူးလဲ။

## Lab — Do It on Your Lab VPS

Prerequisite: lab VPS မှာ git install လုပ်ထားပါ (`git --version` နဲ့ စစ်ပါ၊ မရှိရင် `sudo apt install git`)။ ဒီ lab က local repo
မှာပဲ လုပ်တာပါ — production repo တွေကို မထိပါနဲ့။

အဆင့် 1 — repo ဆောက်ပြီး သုံးလွှာကို မြင်ပါ။

```bash
mkdir ~/git-lab && cd ~/git-lab && git init
echo "hello" > a.txt
git status
git add a.txt
git status
git commit -m "first commit"
git log --oneline
```

Expected output: status က untracked → staged → clean ဆိုပြီး အဆင့်ဆင့် ပြောင်းတာ မြင်ရမယ်။

အဆင့် 2 — HEAD နဲ့ branch pointer ကို မြင်ပါ။

```bash
git switch -c feature
echo "world" >> a.txt
git commit -am "add world"
git log --oneline --graph --all
cat .git/HEAD
```

Expected output: HEAD က `ref: refs/heads/feature` လို့ ပြမယ်။ Graph မှာ branch နှစ်ခု မြင်ရမယ်။

အဆင့် 3 — fast-forward merge စမ်းပါ။

```bash
git switch main
git merge feature
git log --oneline
```

Expected output: "Fast-forward" လို့ ပြပြီး merge commit အသစ် မပေါ်ဘူး။

အဆင့် 4 — 3-way merge နဲ့ conflict စမ်းပါ။

```bash
git switch -c side
echo "side change" > a.txt
git commit -am "side"
git switch main
echo "main change" > a.txt
git commit -am "main change"
git merge side
git status
```

Expected output: conflict ပေါ်လာမယ်။ a.txt ကို ဖွင့်ကြည့်ရင် conflict marker တွေ မြင်ရမယ်။ ပြင်ပြီး `git add a.txt && git commit`
လုပ်ပါ။

အဆင့် 5 — rebase စမ်းပါ။

```bash
git switch -c topic HEAD~1
echo "topic" > b.txt
git add b.txt && git commit -m "topic work"
git rebase main
git log --oneline --graph --all
```

Expected output: topic commit က main ရဲ့ ထိပ်မှာ တစ်ကြောင်းတည်း ဆက်သွားတာ မြင်ရမယ်။ Hash ပြောင်းသွားတာကို သတိပြုပါ။

အဆင့် 6 — index နဲ့ working directory ကွာခြားချက် စမ်းပါ။

```bash
echo "unstaged" >> a.txt
git diff
git add a.txt
git diff
git diff --cached
```

Expected output: add မလုပ်ခင် diff ပေါ်တယ်၊ add ပြီးရင် `git diff` မှာ မပေါ်တော့ဘဲ `--cached` မှာ ပေါ်တယ်။

အဆင့် 7 — package manager config ကို ဖတ်ပါ။

```bash
ls ~/git-lab
cat ~/.gitconfig
git config --list | head
```

Expected output: git config တွေကို မြင်ရမယ်။ ကိုယ့် project တစ်ခုရဲ့ `package.json` ဒါမှမဟုတ် `go.mod` ကိုလည်း ဖွင့်ဖတ်ကြည့်ပါ။

## Exam — Think Like Harry

1. Colleague က `git checkout <old-commit> config.txt` လုပ်ပြီးမှ `git diff` မှာ ဘာမှ မပေါ်ဘူးလို့ ပြောတယ်။ ဘာဖြစ်နေတာလဲ။
   <details><summary>Answer guidance</summary> Checkout က file ကို working directory ထဲတင် မကဘဲ index ထဲပါ ထည့်ပေးလိုက်လို့
   working directory နဲ့ index တူနေတာပါ။ `git diff --cached` နဲ့ ကြည့်ရင် last commit နဲ့ ကွာခြားချက် ပေါ်မယ်။ မလိုချင်ရင် `git
   restore --staged config.txt` နဲ့ index က ထုတ်ပါ။
   </details>
2. Team က GitFlow သုံးနေတယ်။ Release တစ်ခုချင်းစီက လူကိုယ်တိုင် freeze ကြေညာရ၊ branch ခွဲရ၊ tag လုပ်ရနဲ့ တစ်ရက် ကုန်တယ်။
   ဘာအကြံပေးမလဲ။ <details><summary>Answer guidance</summary> Harry ရဲ့ ထောက်ပြချက်အတိုင်း GitFlow က automation နဲ့ မကိုက်ဘူး။ Test
   suite ခိုင်မာရင် trunk-based ဒါမှမဟုတ် short-lived branch + tag flow ကို ရွှေ့ဖို့ အကြံပေးပါ။ ဒါပေမယ့် test မရှိရင် အရင် test
   တည်ဆောက်ရမယ် — strategy ပြောင်းရုံနဲ့ မလုံခြုံဘူး။
   </details>
3. Developer တစ်ယောက်က shared develop branch ကို rebase လုပ်ပြီး force-push လိုက်တယ်။ Team တစ်ခုလုံး ပြဿနာ တက်သွားတယ်။
   ဘာကြောင့်လဲ။ <details><summary>Answer guidance</summary> Rebase က commit hash တွေ ပြောင်းပစ်လို့ တခြားသူတွေရဲ့ local history
   နဲ့ ကွဲသွားတယ်။ သူတို့ pull လုပ်ရင် duplicate commit တွေ၊ conflict တွေ ပေါ်လာတယ်။ စည်းမျဉ်းက — push လုပ်ပြီးသား shared branch
   ကို history ပြန်မရေးရဘူး။
   </details>
4. "ငါ့စက်မှာ အလုပ်လုပ်တယ်၊ server မှာ မလုပ်ဘူး" ဆိုတဲ့ ပြဿနာ ထပ်ခါတလဲလဲ ဖြစ်နေတယ်။ Git နဲ့ package manager ဘက်က ဘာတွေ စစ်မလဲ။
   <details><summary>Answer guidance</summary> Lock file commit လုပ်ထားလား၊ server မှာ lock file အတိုင်း install လုပ်တာလား (npm ci
   vs npm install), runtime version တူလား စစ်ပါ။ Version ကွဲတာက article 26 နဲ့ 28 နှစ်ခုလုံးရဲ့ အဓိက သတိပေးချက်ပါ။
   </details>
5. PR တစ်ခုက line 1800 ရှိတယ်။ Reviewer က 10 မိနစ်နဲ့ approve လုပ်လိုက်တယ်။ ဘာပြဿနာ ရှိလဲ၊ ဘယ်လို ကာကွယ်မလဲ။
   <details><summary>Answer guidance</summary> Line 1800 ကို 10 မိနစ်နဲ့ သေချာ ဖတ်လို့ မရဘူး — review က အမည်ခံပဲ ဖြစ်သွားတယ်။ PR
   ကို အသေးစား ခွဲဖို့၊ feature flag နဲ့ အဆင့်ဆင့် merge လုပ်ဖို့ အကြံပေးပါ။ CI က machine စစ်နိုင်တာ စစ်ပေးပေမယ့် design review က
   လူပဲ လုပ်နိုင်တယ်။
   </details>

## Checklist

- [ ] Working directory / index / repository သုံးလွှာကို command တိုင်းနဲ့ ချိတ်ဆက်နိုင်တယ်
- [ ] HEAD နဲ့ branch pointer model ကို ရှင်းပြနိုင်တယ်
- [ ] Fast-forward, 3-way merge, rebase ကွာခြားချက်နဲ့ trade-off သိတယ်
- [ ] Push လုပ်ပြီးသား shared branch ကို rebase မလုပ်ရတဲ့ စည်းမျဉ်း သိတယ်
- [ ] Branching strategy လေးမျိုးရဲ့ ကောင်းကျိုး/ဆိုးကျိုး နှိုင်းယှဉ်နိုင်တယ်
- [ ] PR gating နဲ့ stop-the-line ယဉ်ကျေးမှု ဘာကြောင့် လိုလဲ ရှင်းပြနိုင်တယ်
- [ ] Package manager ရဲ့ packaging/versioning/distributing သုံးခု ရှင်းပြနိုင်တယ်
- [ ] Lock file ကို commit လုပ်ရတဲ့ အကြောင်းရင်း သိတယ်

## Sources and Further Reading

- Harry Yan, article 7 — Git CLI UX: https://harryyan.uk/article7.html
- Harry Yan, article 38 — learn Git properly: https://harryyan.uk/article38.html
- Harry Yan, article 10 — Git branching basics: https://harryyan.uk/article10.html
- Harry Yan, article 9 — simple development flow: https://harryyan.uk/article9.html
- Harry Yan, article 28 — learn your package manager: https://harryyan.uk/article28.html
- Extension reading: Trunk Based Development — https://trunkbaseddevelopment.com/
- Extension reading: Pro Git book — https://git-scm.com/book/en/v2
