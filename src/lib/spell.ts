// SCRIPTA offline spell engine. A bundled core vocabulary (British and
// American forms, plus academic, legal, technical and Nigerian English
// terms) with morphological stripping, Damerau-Levenshtein suggestions and
// proper-noun / quotation awareness. No network required.

const RAW = `
the be to of and a in that have i it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us
is are was were been being am has had having does did doing
about above across after against along among around at before behind below beneath beside between beyond but by down during except for from in inside into like near of off on onto out outside over past since through throughout till to toward under underneath until up upon with within without
i you he she it we they me him her us them my your his its our their mine yours ours theirs myself yourself himself herself itself ourselves themselves
this that these those here there where when why how who whom whose which what
and or but if then else because while although though even until unless since so nor yet both either neither not no yes
a an the some any each every few many much more most other another such same own very too quite rather almost enough nearly really just only ever never always often sometimes usually seldom rarely again still already yet now then today tomorrow yesterday tonight
have has had having do does did doing make makes made making get gets got getting take takes took taken taking come comes came coming go goes went gone going give gives gave given giving know knows knew known knowing see sees saw seen seeing find finds found finding tell tells told telling ask asks asked asking say says said saying think thinks thought thinking look looks looked looking want wants wanted wanting need needs needed needing try tries tried trying leave leaves left leaving keep keeps kept keeping let lets letting begin begins began beginning seem seems seemed seeming help helps helped helping show shows showed shown showing hear hears heard hearing play plays played playing run runs ran running move moves moved moving live lives lived living believe believes believed believing bring brings brought bringing happen happens happened happening write writes wrote written writing sit sits sat sitting stand stands stood standing lose loses lost losing pay pays paid paying meet meets met meeting include includes included including continue continues continued continuing set sets setting learn learns learnt learned learning lead leads led leading understand understands understood understanding watch watches watched watching follow follows followed following stop stops stopped stopping create creates created creating speak speaks spoke spoken speaking read reads reading allow allows allowed allowing add adds added adding spend spends spent spending grow grows grew grown growing open opens opened opening walk walks walked walking win wins won winning offer offers offered offering remember remembers remembered remembering love loves loved loving consider considers considered considering appear appears appeared appearing buy buys bought buying wait waits waited waiting serve serves served serving die dies died dying send sends sent sending expect expects expected expecting build builds built building stay stays stayed staying fall falls fell fallen falling cut cuts cutting reach reaches reached reaching kill kills killed killing remain remains remaining suggest suggests suggested suggesting raise raises raised raising pass passes passed passing sell sells sold selling require requires required requiring report reports reported reporting decide decides decided deciding pull pulls pulled pulling
good new first last long great little own old high right big different small large next early young important public bad same able sure real full special easy clear local late hard major better strong free true clear best early low short free late
time year people way day thing man world life hand part child eye woman place work week case point group number fact area water family month hour moment period morning night evening today yesterday question answer problem reason result change end member law car city name story word letter side kind head house friend father mother parent brother sister son daughter baby boy girl
world state country nation government system program company business office school university college student teacher professor class course study research work job market economy money price cost value tax bank fund budget income profit loss trade industry service product development project plan policy rule standard measure practice process method approach theory idea concept model design structure form system
book page line text document word sentence paragraph section chapter title author editor publisher library record report article paper journal volume issue press news media information data evidence fact detail example reason cause effect result outcome consequence impact influence power control authority responsibility duty role position level stage step phase part piece bit amount degree extent range scope scale limit
right wrong true false good bad better worse best worst more less most least same different similar likely possible probable certain sure clear obvious simple complex difficult easy hard soft light dark heavy strong weak fast slow quick early late new old young high low big small
people person man woman child children friend family mother father brother sister husband wife son daughter baby adult human being individual citizen member public audience reader writer speaker student teacher
water air land earth sea river lake rain wind storm cloud sun moon star fire heat cold ice snow weather climate temperature season spring summer autumn winter fall
food bread meat fish fruit vegetable egg milk cheese oil salt sugar tea coffee meal dinner lunch breakfast drink juice wine beer
house home room door window wall floor roof street road car train bus plane boat ship bicycle wheel engine machine tool computer phone screen keyboard button light lamp table chair bed desk clock key glass cup bottle plate knife fork spoon box bag pocket paper pen pencil note letter card picture photo image film song music voice sound noise colour color shape size weight length width height depth distance speed
work job task project study test exam practice training skill ability effort energy power force pressure stress rest sleep dream hope wish fear doubt worry anger hate love joy happiness sadness pain hurt health sickness illness disease medicine drug treatment cure therapy hospital doctor nurse patient
think believe know understand remember forget imagine guess suppose expect intend mean plan decide choose prefer agree disagree accept refuse deny admit promise suggest propose recommend advise warn encourage support oppose fight attack defend protect save keep hold carry bring take give get make do
about into over under again once here there always never often sometimes soon still too very much many more most other such only own same so than then now just also back down off out up away on in at by for with from to of
very much many more most less least few little several enough plenty lot lots bit piece part portion share half quarter third double twice once
about around roughly approximately exactly precisely nearly almost quite rather fairly pretty somewhat slightly barely hardly scarcely merely simply purely totally completely entirely wholly fully absolutely certainly definitely probably possibly perhaps maybe likely unlikely certainly surely indeed
people things ways days times years months weeks hours minutes seconds moments cases points parts sides names words lines pages books years ages lives hands eyes minds bodies faces hearts souls spirits
good great fine excellent wonderful fantastic amazing terrible awful horrible poor weak strong powerful mighty gentle kind cruel harsh soft loud quiet silent noisy busy idle active lazy fast rapid swift slow gradual steady constant continuous frequent rare occasional regular normal typical usual common ordinary strange odd unusual peculiar unique rare scarce abundant plenty full empty hollow solid liquid gas
make made making makes do did done doing done go went gone goes going come came coming comes take took taken takes get got gotten gets give gave given gives find found finding finds
`;

const EXTRA = `
aboutness abstract abstracts academic academy accuracy accurate accurately accusation accusations accuse accused achieving acknowledgement acknowledge acknowledged acquirable acquisition across actionable actually adaptation adaptive additionally adequate adequately adjacent adjust adjustment administration admit adopted advance advanced advantage advice advocate aesthetic affect affected aggregate aggregation agreement ahead ai aided aiming aka albeit align aligned alignment allegedly allegation allegations allege alleged allegedly algorithm algorithmic algorithms alias alienate alignment allude allusion alongside ambiguity ambiguous ambit amend amendment amendments american ami analyst analysts analytic analytical analytics analysed analysing analyses analysis analyst analytics annotate annotated annotation annotations annual anonymous anticipate anticipated anticipation anxiety apparent apparently appeal appeals appellate appendix applicable applicant application applications applied applies apply applying appoint appointed appointment appreciate appreciation appropriate appropriately approval approve approved approximate approximation arabic arbitrary archive archives argue argues argued arguing argument arguments arise arises arising arithmetic arrange arrangement arrangements array arrest artificial artificiality artwork ascending aspect aspects assemble assembly assert assertion assess assessed assessing assessment assessments asset assets assign assigned assignment assignments assist assistance assistant associate associated association associations assume assumed assumes assuming assumption assumptions assurance assure assured astray asymmetric asynchronous attribution attribute attributed attributes attribute attribution auction audit audits auditor audited auditing augment augmented australian authentication author authored authorial authoring authorisation authorise authorised authoritarian authorities authority authors authorship auto automated automatic automatically automation autumn availability available average avoid avoided avoidance aware awareness awry
backdrop backup bacterial balance balanced band bands banned banner barriers baseline basic basically basis batch behalf behave behaviour behavioural behaviours behalf belief beliefs believable beneficial benefit benefits benign bias biased biases bibliographic bibliography bibliographies bilateral bilingual biography biological biology bios blend blind block blocks blueprint board boards bold bonus booklets boom boost bootstrap border bore borne bottleneck bought bound boundaries boundary bracket brackets branch branches brand breach breached breaches breadth breakdown breaking breadth bridge brief briefly bright brilliant broad broadly brochure broker broken browse browser browsers brush budget budgets buffer bug bugs bulk bulletin burden bureaucracy business businesses
calculate calculated calculation calculations calculator calendar calibration call calls campus candidate candidates capabilities capability capable capacity capital capture captured capturing career careers careful carefully cargo carrier carriers cascade case cases catalog catalogue catalogue catalogues catalyst categorical categorisation categorise categorised category causal causality caution cautious cease ceased celebrating celebrity cell cells cement census central centralised centre centred centres century certain certainly certificate certification certify chain chair chairs challenge challenges challenged challenging champion chance channel channels chapter chapters character characterisation characteristics characterise characterised characters charge charged charges charging chart charter charts chase cheap check checked checker checking checklist checks chemical chief choice choices chronological chunk citation citations cite cited cites citing citizen citizens civic civil claim claims claimed claiming clarify clarification clarifying clarity clash classification classifications classified classify clause clauses clean clearer clearly clearest clergy click clicked client clients climate clinic clinical clock clone close closely closer closest closure cluster clusters coach coalition coarse code coded codes coding coefficient cohesion coherent coin coincide coincidence cold collapse collapsed colleague colleagues collect collected collection collections collective collector college colleges colonial colonisation colony colour coloured colourful colouring colours column columns combat combination combinations combine combined combines combining comedy comfort comfortable coming command commands commence commenced comment commentary commentator commentators commented commenting comments commerce commercial commercially commission commissioned commissioner commissioners commissions commit commitment commitments committed committee committees commodity common commonly commons commonplace communicate communication communications communities community companion comparable comparative comparatively compare compared compares comparing comparison comparisons compassion compatibility compatible compel compelling compensate compensation compete competence competent competing competition competitive competitor competitors competitions compiled complain complaint complaints complement complementary complete completed completely completing completion complex complexities complexity compliance compliant complication complications compliance complied comply component components compose composed composer composition compounds comprehensive comprehension compromise computational computation compute computed computer computing conceal concede conceive concentrate concentration concept conceptions concepts conceptual concern concerned concerning concerns conclude concluded concludes concluding conclusion conclusions concrete concurrent condemn condensation condition conditional conditions conduct conducted conducting conductor conference conferences confess confession confidence confident confidential configuration configurations confine confined confirm confirmation confirmed confirms conflict conflicting conflicts conform confront confrontation confused confusing confusion congratulate congress conjunction connect connected connecting connection connections connector connects conscience consciousness consecutive consensus consent consequence consequences consequential consequently conservation conservative consider considerable considerably considerations considered considering consists consist consistency consistent consistently consisting consists console consortium conspiracy constant constantly constitute constituted constitutes constitution constitutional constraint constraints construct constructed constructing construction constructions constructs consult consultancy consultation consulted consulting consume consumer consumers consumption contact contacts contain contained containing contains contemplate contemporaries contemporary content contention contents contest context contexts continental continual continuation continue continued continues continuous contract contracted contractor contractors contracts contradict contradiction contradictory contrary contrast contribute contributed contributes contributing contribution contributions contributor contributors control controlled controller controlling controls controversial controversy convenience convenient convention conventional conventions convergence conversation conversations conversion convert converted converter converts convey conviction convince convinced convincing cooperate cooperation cooperative coordinate coordination coordinator cope copied copies copper copy copying copyright core corporate corporation corporations correct corrected correcting correction corrections correctly corrective correlate correlation correspond correspondence corresponding corresponds corridor corrupt corruption cost costly costs council counsel count counted counter counterargument counterarguments counterpart counterparts countervailing countless countries country counts county couple coupled courage course courses court courts coverage covert crack craft crafted crisis criteria criterion critic critical critically criticism criticise criticised critics critique critiques crucial crude crucially cultivate cultural culture cultures cumulative currency current currently curriculum cursor curve curves custom customer customers customs cutting cycle cycles
daily damage damages damaging dawn debate debates decade decades decent decentralised deception decide decided decides deciding decimal decision decisions decisive declaration declare declared decline declined declines decrease decreased decreases decreasing dedicate dedicated deduce deduct deduction deductions deep deepen deeper deeply default defeat defect defective defects defend defendant defendants defended defender defending defence defences deficiency deficit define defined defines defining definite definitely definition definitions definitive deflect degradation degree degrees delay delayed delays delegate delegation delete deletion deliberate deliberately delicate delight deliver delivered delivering deliveries delivery demand demanded demanding demands democracy democratic demographic demonstrate demonstrated demonstrates demonstrating demonstration denial denotation dense density deny department departments departure depend dependence dependency dependent depending depends depict depicted depict depiction deploy deployed deployment deposit depressed depression deprive depth derive derived derives deriving descend describe described describes describing description descriptions descriptive desert deserve design designate designated designated designation designed designer designing designs desirable desire desired desk desktop despite destination destroy destruction destructive detail detailed detailing details detect detectable detected detecting detection detections detective detector detectors detects detention deteriorate determination determine determined determines determining detrimental develop developed developer developers developing development developments develops deviation device devices devise devised devote devoted dialogue dialogues dictionary didactic differ differed difference differences different differential differentiate differentiation differently differing differs difficult difficulties difficulty diffuse digital digitisation dignity dimension dimensions diminish diminished diminution diplomacy diplomatic direct directed directing direction directions directive directives directly director directors directory disability disabled disadvantage disagree disagreement disappear disappeared disappointing disaster discipline disciplines disciplinary disclose disclosed disclosure disconnection discount discourage discourse discourses discover discovered discovery discretion discrimination discuss discussed discusses discussing discussion discussions disease diseases disguise dismiss dismissal disorder display displayed displaying displays disposal dispose disposition dispute disputes disrupt disruption disrupted distinct distinction distinctions distinctive distinguish distinguished distinguishes distinguishing distort distortion distract distribute distributed distributing distribution distributor district districts disturb diverse diversify diversity divert divide divided dividend divides dividing division divisions doctoral doctrine document documentation documented documenting documents does domain domains domestic dominant dominate dominated domination donate donation donor donors door doubt doubtless doubts download downloaded downloads draft drafted drafting drafts dramatic dramatically draw drawing drawn draws dream dreams dress drift drive driven driver drivers drives driving drop dropped dropping drops drove due durable duration dust duty duties dynamic dynamics
each eager earlier earliest early earn earned earning earnings ease easier easily east eastern easy eat economic economics economies economy ecosystem edge edit edited editing edition editions editor editorial editors edits educate educated education educational educator educators effect effective effectively effectiveness effects efficacy efficiency efficient efficiently effort efforts either elaborate elaboration elastic elder elderly elect elected election elections electoral electronic electronics elegant element elements elevate elevated elevation eligibility eligible eliminate eliminated eliminating elimination elite else elsewhere email emails embark embarrass embarrassment embedded embed embedding embeddings embody embrace emerge emerged emergence emergency emerges emerging emigrate emission emissions emotion emotional emotions emphasis emphasise emphasised emphasising emphasize emphasised empire empirical employ employed employee employees employer employers employing employment employs empower enable enabled enables enabling enact enactment encounter encountered encounters encourage encouraged encouraging encyclopaedia end endangered endeavour ended ending endless endorse endorsement endorse ends endurance endure enemies enemy energy enforce enforced enforcement engage engaged engagement engages engaging engine engineer engineered engineering engineers engines enhance enhanced enhancement enhancements enhancing enjoy enjoyable enormous enquiry enrich enrol ensure ensured ensures ensuring entail enter entered entering enterprise enterprises entertain enthusiasm entire entirely entities entitled entity entrance entrepreneur entrepreneurs entries entry envelope environment environmental environments envision epidemic episode episodes equal equality equally equate equation equations equip equipment equivalent era erase erode erosion error errors escape especially essay essays essence essential essentially establish established establishes establishing establishment estate estimate estimated estimates estimating estimation eternal ethic ethical ethics ethnic evaluate evaluated evaluating evaluation evaluations event events eventual eventually ever every everybody everyday everyone everything everywhere evidence evident evidently evil evolution evolutionary evolve evolved evolving exact exactly exaggerate examination examinations examine examined examiner examines examining example examples exceed exceeded excellence excellent except exception exceptional exceptions excess excessive exchange exchanged exchanges excite excitement exclude excluded excluding exclusion exclusive exclusively excuse execute executed execution executive exercises exert exhibit exhibited exhibition exhibits exist existed existence existing exists exit expand expanded expanding expansion expect expectation expectations expected expecting expects expedition expenditure expense expenses expensive experience experienced experiences experiencing experiment experimental experimentation experiments expert expertise experts explain explained explaining explains explanation explanations explicit explicitly explode exploit exploitation explored explores exploring explosion export exports expose exposed exposure express expressed expresses expressing expression expressions extend extended extending extension extensions extensive extent external extra extract extracted extracting extraction extracts extraordinary extreme extremely
fabric face faced faces facilitate facilitated facilities facility facing fact faction factor factors factory facts faculty fade fail failed failing fails failure failures fair fairly faith fake fall false familiar families family famous fan fantasy far fare fashion fast faster fastest fatal fate father fault favour favourable favourite favour favouritism favourite fear fears feasible feast feature featured features featuring federal fee feed feedback feel feeling feels fees fell fellow felt female feminist fiction fictional field fields fierce fifteen fifth fifty fight fighter fights figure figures file filed files filing fill filled film films final finally finance finances financial financing find finding finds fine finger fingers finish finished fire firm firms first fiscal fit fits fitting five fix fixed flag flagged flags flaws flee fled fleet flesh flexibility flexible flight flip float flood flow flows fluid fly focus focused focuses focusing fold folk follow followed followers following follows fond food fool foot football for forbid force forced forces forecast foreign forest forever forget forgive form formal formally format formation formats former formerly forming forms formula formulate formulation forth fortune forward foster fostered foundation founded founder founders founding four fourteen fourth fraction fragment fragments framework france franchise fraud free freedom freely freeze french frequencies frequency frequent frequently fresh friction friend friendly friendship from front frontier frost fruit frustrated frustration fuel fulfil full fully function functional functioning functions fund fundamental fundamentally funded funding funds funeral funny further furthermore future
gain gained gains gallery game games gap gaps garden gate gather gathered gathering gave gaze gear gender gene general generally generate generated generates generating generation generations generic generous genetic genetic genius genre genres gentle gentleman genuine geography geological gesture get ghost giant gift gifts girl give given gives giving glad glance glass global globally globe glory go goal goals goes going gold golden gone good goods govern governance governed governing government governments governor grabs grace grade grades gradual gradually graduate graduated graduates graduating graduation grain grammar grammatical grand grant granted grants graph graphic graphics grasp grass grateful gravity great greater greatest greatly greek green greet grew grey grid grief grievance griffin grim grip gross ground grounds group grouped grouping groups grow growing grown growth guarantee guaranteed guard guardian guess guest guests guide guided guidelines guides guilt guilty guise
habit habitat habits hand handle handled handles handling hands handsome hang happen happened happening happens happiness happy harbour hard harder hardly hardware harm harmful harmony harsh harvest hate hatred have haven having he head headed heading headline headlines headquarters heads heal health healthcare healthy hear heard hearing heart hearts heat heaven heavily heavy height heights held hell help helped helpful helping helps hence her here heritage hero heroes herself hidden hide hierarchy high higher highest highlight highlighted highlights highly highway hill him himself hint hints hire hired his historian historians historic historical histories history hit hits hold holder holders holding holds hole holiday holidays home homes honour honoured hope hoped hopefully hopes horizon horrible horror horse hospital host hostile hostility hot hotel hour hours house household houses housing how however huge human humanities humanity humans humble humour hundred hundreds hunger hungry hunt hurry hurt husband
ice icon idea ideal ideas identical identification identified identifies identify identifying identity ideological ideology ie if ignore ignored ignores ignoring ill illegal illness illustrate illustrated illustrates illustration image images imagination imagine imagined immediate immediately immense immigrant immigration imminent impact impacted impacts impair impart imperative imperfect implement implementation implementations implemented implementing implication implications implicit implied implies imply import importance important importantly impose imposed imposing imposition impossible impress impressed impression impressive imprison improve improved improvement improvements improves improving impulse in inability inadequate inappropriate incentive incentives incidence incident incidents incline include included includes including inclusion inclusive income incorporate incorporated incorporating incorrect increase increased increases increasing increasingly incredible incur indeed independence independent independently index indexes indicate indicated indicates indicating indication indicator indicators indices indirect individual individually individuals induce induction industrial industry inevitable inevitably infant infection infer inference inferred inflation influence influenced influences influencing inform informal information informative infrastructure infringement ingredients inherent inherit initial initially initiate initiated initiative initiatives injection injured injury inner innocent innovation innovations innovative input inputs inquiry insect insert inserted insertion inside insight insights insist insisted insist insistence inspection inspector inspiration inspire inspired install installation instance instances instant instead institute institution institutional institutions instruct instruction instructions instructor instrument instruments insufficient insurance intellect intellectual intelligence intelligent intend intended intense intensity intensive intent intention intentional intentions interact interaction interactions interest interested interesting interests interface interfere interference interior intermediate internal international internet interpret interpretation interpretations interpreted interpreter interval intervene intervention interview interviews intimate into introduce introduced introduces introducing introduction intrusion intuition invade invalid invasion invention inventory invest investigate investigated investigating investigation investigations investigator investigators investment investments investor investors invisible invitation invite invited invokes involve involved involvement involves involving iron irrelevant island isolate isolated isolation issue issued issues issuing it item items its itself
jail jazz jet jew jewish job jobs join joined joining joint joke journal journalism journalist journalists journals journey joy judge judged judgement judgement judges judicial jumping junior jurisdiction jury just justice justification justified justify juvenile
keen keep keeping keeps kept key keyboard keys kick kid kids kill killed kind kinds king kingdom kiss kit kitchen knee knew knife knock know knowing knowledge known knows
lab label labels labor labour laboratory lack lacked lacking lacks laid lake land landscape lane language languages large largely larger largest laser last late lately later latest latter laugh launch launched law lawful laws lawyer lawyers lay layer layers layout lazy lead leader leaders leadership leading leads league lean leap learn learned learning lease least leave leaves leaving lecture lectures led left leg legacy legal legally legend legislation legislative legislature legitimate legitimacy legs lend length lengthy lens less lesser lesson lessons let letter letters letting level levels leverage liability liable liberal liberation liberty licence licences license licensed licensing lies life lifestyle lifetime lift light lighting lights like likelihood likely likewise limit limitation limitations limited limiting limits line linear lines linguistic linguistics link linked linking links lion lip list listed listen listing lists literacy literal literary literature little live lived lively lives living load loan local locally locate located location locations lock log logic logical logs long longer longest look looked looking looks loop loose lord lose loses losing loss losses lost lot lots loud love loved lovely lover loves low lower lowest luck lucky lunch lung
machine machinery machines macro magazine magazines magic magnetic magnificent magnitude mail main mainly mainstream maintain maintained maintaining maintains maintenance major majority make makes making male mall man manage managed management manager managers manages managing mandate manifest manipulate manipulation manner manual manufacture manufacturer manufacturers manufacturing manuscript manuscripts many map mapping maps margin marginal mark marked marker markers market marketing markets marks marriage married marry mask mass massive master match matched matches matching mate material materials mathematical mathematics matter matters mature maximise maximum may maybe mayor me meal mean meaning meaningful meaning meanings means meantime meanwhile measure measured measurement measurements measures measuring mechanism mechanisms media medical medicine medium meet meeting meets member members membership memo memoir memorial memory mental mention mentioned mentions mentor menu merchant merely merge merger merit merits mesh message messages met metadata metal metaphor method methodology methods metre metres metric metrics micro middle might migration mild military million millions mind minded minds mine minimal minimise minimum minister ministry minor minorities minority minute minutes miracle mirror mis mislead mislead misleading miss missed mission mistake mistaken mistakes mix mixed mixture mobile mode model modelling models modern modest modification modifications modified modify module modules moment momentum monetary money monitor monitored monitoring monitors month monthly months mood moral moreover morning mortgage most mostly mother motion motivate motivated motivation motive motives motor mount mountain mouse mouth move moved movement movements moves movie moving much multiple murder museum museums music musical muslim must mutation mutual my myself mysterious mystery myth myths
naked name namely names narrative narratives narrow nation national nationally nations nationwide native natural naturally nature naval navigate navigation near nearby nearly neat necessarily necessary necessity neck need needed needs negative neglect negotiate negotiation negotiations neighbour neighbouring neighbourhood neither nerve nervous nest net network networks neural neutral never nevertheless new newly news newspaper newspapers next nice night ninth noble nobody nod noise nomination nominee none nonetheless noon nor norm normal normally norms north northern nose not notable notably note noted notes nothing notice noticed notification notify notion notions notorious novel novels novelty november now nowhere nuclear number numbers numerous nurse nurses nutrition
object objection objective objectives objects obligation obligations observation observations observe observed observer observers observing obstacle obstacles obtain obtained obtaining obvious occasionally occupation occupy occur occurred occurrence occurring occurs ocean october odd odds of off offence offences offer offered offering offers office officer officers offices official officially officials offline offset often oil old older oldest olympic on once one ones ongoing online only onto open opened opening openly opens opera operate operated operates operating operation operational operations operator operators opinion opinions opponent opponents opportunities opportunity oppose opposed opposite opposition opt optical optimal optimism optimisation optimise option optional options or oral orange orbit order ordered ordering orders ordinary organ organic organisation organisational organisations organise organised organising organism organizations orientation origin original originality originally origins other others otherwise ought our ours ourselves out outcome outcomes outdoor outer outline outlined outlines output outputs outreach outside outstanding over overall overcome overlap overlapping overly overnight overview overwhelm overwhelming owe own owned owner owners ownership owns
pace pack package packages packed packet page pages paid pain painful paint painted painting pair pairs palace pale panel panels panic paper papers paragraph paragraphs parallel parameter parameters parent parental parents parish park parliament parliamentary part partial partially participant participants participate participation particular particularly partly partner partners partnership parts party pass passage passages passed passenger passengers passes passing passion passive past patch path patience patient patients pattern patterns pause pay paying payment payments peace peaceful peak peer peers penalty pension people per perceive perceived percent percentage perception perceptions perfect perfectly perform performance performances performed performing performs perhaps period periodic periods permanent permission permit permitted permits persist persistent person personal personality personally personnel persons perspective perspectives persuade petrol phase phases phenomenon philosophy phone photo photograph photographs photography photos phrase phrases physical physician physics pick picked picture pictures pie piece pieces pile pilot pin pink pipe pitch place placed placement places placing plain plaintiff plan plane planet planned planning plans plant plants plastic plate platform platforms play played player players playing plays plea plead pleasant please pleased pleasure pledge plenty plot plots plug plus pocket poem poems poet poetic poetry point pointed pointing points pole police policies policy polish political politician politicians politics poll pollution pool poor pop population populations portal portion portrait portray pose posed poses position positioned positions positive possess possession possibilities possibility possible possibly post posted poster posting posts pot potential potentially pound pounds poverty power powerful powers practical practically practice practices practitioner practitioners praise pray prayer precede precedent preceding precise precisely precision predict predictable predicted prediction predictions predominantly prefer preference preferences preferred pregnancy prejudice preliminary premier premise premises premium preparation prepare prepared preparing presence present presentation presentations presented presenting presently presents preservation preserve preserved preserving preside president presidential press pressure pressures prestige presumably presume presumed presumption pretend pretty prevail prevalence prevent prevented preventing prevention preview previous previously price prices pricing pride priest primarily primary prime prince principal principle principles print printed printing prior prior priorities priority prison prisoner prisoners privacy private privilege privileged privileges prize pro probability probable probably probe problem problematic problems procedure procedures proceed proceeds process processed processes processing produce produced producer producers produces producing product production productions productive productivity products profession professional professionals professor professors profile profiles profit profitable profits program programme programmes programming programs progress progression progressive prohibit project projected projection projections projects prominent promise promised promising promote promoted promoting promotion prompt prompted pronounce proof propaganda proper properly property proportion proportional proportions proposal proposals propose proposed proposition prosecute prosecution prospect prospects protect protected protecting protection protective protein protest prove proved proven provide provided provider providers provides providing province provincial provision provisional provisions provoke psychological psychology public publication publications publicity publicly publish published publisher publishers publishing pull pulse pump punch punish punishment pupil purchase purchased pure purely purpose purposes pursue pursuit push put puzzle
qualification qualifications qualified qualify quality quantity quarter queen quest question questionnaire questions quick quickly quiet quit quite quote quoted quotes quotation quotations quoting
race racial racism racist radar radio rage raid rail railway rain raise raised raises raising ran random range ranges ranging rank ranks rapid rapidly rare rarely rat rate rates rather rating ratings ratio raw reach reached reaches reaching react reaction reactions read reader readers readily reading reads ready real realistic reality realise realised realising realm reason reasonable reasonably reasoning reasons rebel rebellion recall receive received receives receiving recent recently reception recognition recognise recognised recognising recommendation recommendations recommend recommended recommends reconstruction record recorded recording records recover recovered recovery recruit recruitment red reduce reduced reduces reducing reduction reductions refer reference referenced references referendum referred referring refers reflect reflected reflecting reflection reflections reflects reform reforms refresh refugee refugees refusal refuse refused refuses regain regard regarded regardless regards regime region regional regions register registered registration regret regular regularly regulate regulated regulation regulations regulator regulatory rehabilitation reject rejected rejection relate related relates relating relation relations relationship relationships relative relatively relax release released releases releasing relevance relevant reliability reliable reliance relief religion religious reluctant rely remain remained remaining remains remark remarkable remarks remedy remember remembered remembers remind remote removal remove removed removing render render rendering renew renovation rent repair repeat repeated repeatedly repeats replace replaced replacement replacing reply report reported reportedly reporter reporters reporting reports represent representation representations representative representatives represented representing represents repression reproduce reproduction republic reputation request requested requests require required requirement requirements requires requiring rescue research researcher researchers researching resemble reservation reserve reserved reserves residence resident residents resist resistance resolution resolve resolved resolving resort resource resources respond responded responding response responses responsibility responsible rest restaurant restoration restore restored restrict restriction restrictions result resulted resulting results resume retail retain retained retention retire retired retirement retrieve retrieved retrieval return returned returning returns reveal revealed revealing reveals revelation revenue reverse review reviewed reviewer reviewers reviewing reviews revision revisions revival revive revolution revolutionary reward rewards rhetoric rhythm rich rid ride ridiculous right rights rigid ring rise rises rising risk risks risky rival river road roads robot robust rock role roles roll roman romantic roof room rooms root roots rope rose rotate rough roughly round route routes routine routinely row royal rub rubbish rude ruin rule ruled ruler rules ruling run runner running runs rural rush
sack sacred sacrifice sad safe safely safety sail sake sale sales salt same sample samples sanction sanctions sand satellite satisfaction satisfactory satisfied satisfy saturday save saved saving savings say saying says scale scales scandal scarce scatter scenario scenarios scene scenes schedule scheduled scheme schemes scholar scholarly scholars scholarship school schools science sciences scientific scientist scientists scope score scores scoring screen screens script scripts scrutiny sea seal search searched searching season seasons seat seats second secondary seconds secret secretary secretary section sections sector sectors secure secured security see seed seeing seek seeking seems seen segment segments seize select selected selection selective self sell selling sells semantic semantics seminar senate send sending sends senior sense senses sensible sensitive sensitivity sentence sentences sentiment separate separated separating separation september sequence sequences series serious seriously servant serve served server servers serves service services session sessions set sets setting settings settle settled settlement seventh several severe severely sex sexual shade shadow shake shall shame shape shaped shapes share shared shares sharing sharp she shed sheep sheer sheet shelf shell shelter shift shifted shifts shine ship shipping ships shirt shock shocked shoe shoot shop shopping shore short shortage shortly shot should shoulder shoulders shout show showed shower showing shown shows shut shut side sides siege sight sign signal signals significance significant significantly signed signing signs silence silent similar similarity similarly simple simply simultaneous simultaneously sin since sing singer single singular sink sir sister sit site sites sits sitting situated situation situations six sixteen sixth sixty size sized sizes skill skilled skills skin skip slave slavery sleep slice slide slight slightly slip slope slow slowly small smart smile smoke smooth snap so called social socialism society sociology soft software soil solar soldier soldiers sole solely solid solution solutions solve solved solving some somebody somehow someone something sometimes somewhat son song songs soon sophisticated sorry sort sorts soul sound sounds source sourced sources south southern sovereign sovereignty space spaces spare speak speaker speakers speaking speaks special specialist specialists specialised species specific specifically specification specifications specified specify spectacular spectrum speculate speculation speech speeches speed spell spelling spend spending spent sphere spirit spirits spiritual spite split spoke spoken spokesman sponsor sponsored sport sports spot spots spread spring squad square squeeze stability stable staff stage stages stake stakeholders stand standard standards standing stands star stare stars start started starting starts state stated statement statements states stating station stations statistical statistics status statute statutes statutory stay stayed staying stays steal steam steel steep steer stem step steps stick still stimulate stimulus stir stock stocks stole stomach stone stones stop stopped stopping stops storage store stored stores stories storing storm story straight strain strange stranger strategic strategies strategy stream street streets strength strengthen stress stretch strict strictly strike strikes striking string strings strip stroke strong strongly structural structure structured structures struggle student students studies studio study studying stuff stupid style styles subject subjective subjects submission submissions submit submitted subscribe subsequent subsequently substance substantial substantially substitute subtle suburb succeed succeeded success successful successfully succession successive such suddenly sue suffer suffered suffering sufficient sufficiently sugar suggest suggested suggesting suggestion suggestions suggests suit suitable suite sum summary summer summit sun sunday superior supervise supervision supplement supplied supplier suppliers supply support supported supporter supporters supporting supports suppose supposed supreme sure surely surface surgery surplus surprise surprised surrounding survey surveys survival survive survivor suspect suspended suspicion sustainable swallow swap swear sweat sweep sweet swift swim swing switch symbol symbols sympathy symptom symptoms syndrome synthesis systematic system systems
table tables tackle tactic tactics tail take taken takes taking tale talent tales talk talked talking talks tall tank tape target targeted targets task tasks taste tax taxes taxpayer teach teacher teachers teaching team teams tear tears technical technique techniques technological technologies technology teenager telephone television tell telling tells temperature temperatures temple temporary ten tenant tend tendency tender tennis tension term terms terrible territory terror terrorism terrorist test tested testing tests text texts textbook textbooks than thank thanks that the theatre theft their them theme themes themselves then theory therapeutic therapy there thereby therefore these thesis they thin thing things think thinking thinks third thirteen thirty this thorough thoroughly those though thought thoughts thousand thousands thread threat threaten threatened threats three threshold through throughout throw thus ticket tickets tie tied tight till time times timing tiny tip tips tired title titles to tobacco today toe together token tolerance tolerate toll tomorrow tone tongue tonight too tool tools tooth top topic topics total totally touch tough tour tourism tourist tournament toward towards tower town towns toy trace track tracked tracking tracks trade traded tradition traditional traditions traffic tragedy tragic trail train trained training trains trait transaction transactions transfer transferred transformation transform transformed transition translate translated translation translator transmission transmit transparency transparent transport transportation trap trauma travel treasure treasury treat treated treating treatment treatments treaty tree trees trend trends trial trials tribe tribunal trick tried trigger trillion trip triumph troop troops trouble truck true truly trust truth try tube tuesday tuition tune tunnel turn turned turning turns tutor tweet twice twin two type types typical typically
ugly ultimate ultimately unable unacceptable uncertainty uncertain uncle unclear uncomfortable underestimate undergo undergraduate underground underlying undermine understand understanding understands understood undertake undertaken unfortunately unhappy uniform union unique unit united units unity universal universe university unknown unless unlike unlikely unlimited unload unlock unpaid unpleasant unprecedented unpredictable unrealistic unrelated unsafe unsettled until unusual unwilling up update updated updates upgrade upload upon upper upset urban urge urged urgency urgent us usage use used useful user users uses using usual usually utility utilise utilise utilisation vacuum vague valid validity valuable value values van variable variables variation variations varied variety various vary vast vehicle vehicles venture version versions versus vertical vessel veteran via vice victim victims victory video view viewed viewer viewers viewing views village violence violent virtual virtue visible vision visit visited visitor visitors visits visual vital vocabulary vocal voice voices volume volumes voluntary volunteer vote voted voter voters votes voting voyage vulnerable
wage wages wait waiting wake walk walked wall walls want wanted wants war ward warm warn warned warning warnings warrant warranty wars wash waste watch watched watching water waters wave waves way ways we weak weaken weakness wealth wealthy weapon weapons wear weather web website websites wedding week weekend weekly weeks weigh weight weights welcome welfare well went were west western wet what whatever wheat wheel when whenever where whereabouts whereas whether which while whilst whisper white who whole wholly whom whose why wide widely widespread wife wild wildlife will willing willingness win wind window windows wine wing wings winner winter wire wisdom wise wish wit with withdraw withdrawal within without witness witnesses woman wonder wonderful wood wooden word words work worked worker workers workforce working works workshop world worldwide worse worship worst worth worthy would wound wow wrap write writer writers writes writing written wrong wrote
yard yeah year yearly years yellow yes yesterday yet yield you young younger youngest your yours yourself youth zone
`;

// Domain terms: academic integrity, linguistics, law, software, publishing,
// British spellings and Nigerian English. Extends EXTRA; duplicates are fine.
const EXTRA2 = `
adjudication adjudicatory perplexity proportionate disproportionate disproportionately misclassification misclassified viva vivas formulaic separability preprint preprints defensible metadata tokenizer tokenization tokenizers plagiarism plagiarise plagiarised fingerprint fingerprints patchwork patchworks paraphrase paraphrasing paraphrased stylometry stylometric stylometrics sceptic sceptics sceptical scepticism benchmark benchmarks dataset datasets embedding embeddings provenance disciplinary evidentiary epistemic epistemology epistemological falsifiable cohort cohorts affordance affordances scalable pidgin creole griot orature proverb proverbs harmattan naira injunction injunctive affidavit affidavits jurisprudence tribunal tribunals ordinance ordinances statutory precedent precedents litigation plaintiff plaintiffs defendant defendants counsel contractual indemnity arbitration mediation webhook webhooks plugin plugins middleware frontend backend runtime namespace namespaces refactor refactored refactoring async callback callbacks codec codecs latency throughput boolean workspace workspaces versioning autosave onboarding tooltip tooltips dropdown dropdowns popover dashboard dashboards
normalised normalisation normalise organised organisation organisations organise behaviour behaviours colour colours coloured colouring favourite favourites analyse analysed analysing realise realised realising recognise recognised recognising emphasise emphasised emphasising minimise minimised maximise maximised summarise summarised summarising characterise characterised prioritise prioritised utilise utilised utilising humanise humanised humanising judgement judgements labour neighbour neighbours neighbourhood honour honoured honourable fibre metre metres litre litres centre centres centred programme programmes catalogue catalogues grey travelling traveller travellers labelled labelling modelling signalling marvellous artefact artefacts enrol enrolment fulfil fulfilment skilful wilful ageing defence offence offences licence licences practise
doi isbn issn pmid orcid arxiv ibid sic etc vs cf ie eg preprint preprints
`;

export const CORE_VOCAB: Set<string> = (() => {
  const s = new Set<string>();
  for (const w of (RAW + " " + EXTRA + " " + EXTRA2).split(/\s+/)) {
    if (w.length > 1) s.add(w.toLowerCase());
  }
  return s;
})();

// Suffix stripping: try inflectional and light derivational suffixes.
function bases(word: string): string[] {
  const out: string[] = [word];
  const w = word.toLowerCase();
  const push = (b: string) => { if (b.length >= 3 && !out.includes(b)) out.push(b); };
  // Consonant-doubling stems: submitted → submit, planned → plan, dropped → drop.
  const undouble = (b: string) => {
    if (b.length > 3 && b[b.length - 1] === b[b.length - 2] && /[bcdfghjklmnpqrstvwxz]/.test(b[b.length - 1])) push(b.slice(0, -1));
  };
  if (w.endsWith("'s")) push(w.slice(0, -2));
  if (w.endsWith("ies") && w.length > 4) push(w.slice(0, -3) + "y");
  if (w.endsWith("sses")) push(w.slice(0, -2));
  if (w.endsWith("ing")) { const b = w.slice(0, -3); push(b); push(b + "e"); undouble(b); }
  if (w.endsWith("ed")) { const b = w.slice(0, -2); push(b); push(w.slice(0, -1)); undouble(b); }
  if (w.endsWith("es") && w.length > 3) push(w.slice(0, -2));
  if (w.endsWith("s") && !w.endsWith("ss")) push(w.slice(0, -1));
  if (w.endsWith("ly")) push(w.slice(0, -2));
  if (w.endsWith("er")) { const b = w.slice(0, -2); push(b); push(w.slice(0, -1)); undouble(b); }
  if (w.endsWith("est")) { const b = w.slice(0, -3); push(b); undouble(b); }
  if (w.endsWith("ness")) push(w.slice(0, -4));
  if (w.endsWith("ful")) push(w.slice(0, -3));
  if (w.endsWith("less")) push(w.slice(0, -4));
  if (w.endsWith("ation")) push(w.slice(0, -5) + "e");
  if (w.endsWith("ment")) push(w.slice(0, -4));
  if (w.endsWith("ity")) push(w.slice(0, -3));
  if (w.endsWith("ive")) push(w.slice(0, -3));
  if (w.endsWith("ian") && w.length > 4) push(w.slice(0, -3) + "a");
  if (w.endsWith("ians") && w.length > 5) push(w.slice(0, -4) + "a");
  if (w.endsWith("ese") && w.length > 4) push(w.slice(0, -3));
  return out;
}

// One extra morphology step: lecturers → lecturer → lecture, researchers →
// researcher → research, etc. Two levels cover almost all regular inflections.
function basesDeep(word: string): string[] {
  const first = bases(word);
  const out = [...first];
  for (const b of first) for (const c of bases(b)) if (!out.includes(c)) out.push(c);
  return out;
}

// Common irregular inflections the suffix stripper cannot reach (became → become,
// written → write, better → good …). Keeps real words out of the typo detector.
const IRREGULAR: Record<string, string> = {
  became: "become", began: "begin", begun: "begin", brought: "bring", bought: "buy",
  built: "build", came: "come", caught: "catch", chose: "choose", did: "do",
  done: "do", drew: "draw", driven: "drive", drove: "drive", eaten: "eat", ate: "eat",
  fallen: "fall", fell: "fall", felt: "feel", fought: "fight", found: "find",
  gave: "give", given: "give", went: "go", gone: "go", grew: "grow", grown: "grow",
  had: "have", heard: "hear", held: "hold", hid: "hide", hidden: "hide",
  kept: "keep", knew: "know", known: "know", laid: "lay", led: "lead",
  left: "leave", lent: "lend", lost: "lose", made: "make", meant: "mean",
  met: "meet", paid: "pay", ran: "run", rang: "ring", rose: "rise", risen: "rise",
  said: "say", saw: "see", seen: "see", sold: "sell", sent: "send", shook: "shake",
  shone: "shine", shot: "shoot", shown: "show", sang: "sing", sung: "sing",
  sank: "sink", sat: "sit", slept: "sleep", spoke: "speak", spoken: "speak",
  spent: "spend", stood: "stand", stole: "steal", stolen: "steal", stuck: "stick",
  struck: "strike", swam: "swim", taken: "take", took: "take", taught: "teach",
  told: "tell", thought: "think", threw: "throw", thrown: "throw", understood: "understand",
  woke: "wake", worn: "wear", wore: "wear", won: "win", wrote: "write", written: "write",
  children: "child", men: "man", women: "woman", people: "person", feet: "foot",
  teeth: "tooth", mice: "mouse", geese: "goose", better: "good", best: "good",
  worse: "bad", worst: "bad", less: "little", least: "little", more: "many", most: "many",
};

// ---------------------------------------------------------------------------
// SCRIPTA Linguistic Core — layered lexical database.
//
// Layer 1  CORE_ENGLISH   high-frequency general vocabulary (CORE_VOCAB above)
// Layer 2  COMMON_BASE    additional common lemmas (broad false-positive guard)
// Layer 3  EN_GB          British spelling / usage forms
// Layer 4  EN_US          American spelling / usage forms
// Layer 5  DOMAIN         technical, legal, academic + Nigerian/local vocabulary
// Layer 6  NAMES          proper nouns & place names (also in dictionary.ts)
// Layer 7  USER           personal dictionary (supplied at call time)
//
// A token is "known" if it appears in any layer OR resolves to a known lemma
// through morphology. Unknown ≠ wrong: classification happens in classifyToken.
// ---------------------------------------------------------------------------

const COMMON_BASE = `
dry ridge attention chorus user users research analysis policy housing submit submitted
argue argues argued argument arguments contain contains contained important several yesterday
document documents today tomorrow morning afternoon evening night week month year day time
word words sentence sentences paragraph paragraphs page pages text read reads reading write
writes writing written wrote spell spelled spelling check checked checking correct corrected
grammar style tone voice meaning clear clarity simple complex easy hard difficult fast slow
quick long short tall high low wide narrow deep shallow thick thin heavy light dark bright
colour color centre center metre meter litre liter catalogue catalog theatre theater grey gray
judgement judgment realise realize recognise recognize emphasise emphasize analyse analyze
practise practice programme program licence license defence defense offence offence favour favor
honour honor flavour flavor neighbour neighbor labour labor behaviour behavior organisation
organization authorisation authorization customisation customizationutilisation
apartment flat petrol gas zipcode postcode cinema movie elevator lift lorry truck boot trunk
bonnet hood pavement sidewalk rubbish trash holiday vacation queue line torch flashlight
biscuit cookie chips fries aubergine eggplant courgette zucchini
house home house policy policies economy economics education health hospital school student
teacher learning teaching study studies learn learns city town village country state region
district community population people person persons child children man men woman women
water food energy power technology science engineering mathematics physics chemistry biology
history geography language english french spanish chinese arabic hindi swahili yoruba igbo hausa
music art culture sport football soccer cricket rugby tennis basketball game team player coach
money price cost value market trade business company firm bank finance investment budget tax
law legal court judge lawyer justice crime police government minister president prime parliament
election vote voter party democracy freedom right rights human civil social public private
war peace conflict security army soldier weapon treaty agreement contract negotiation diplomacy
climate environment pollution carbon emission sustainability agriculture farm crop harvest soil
rain drought flood forest animal wildlife species health disease virus vaccine medicine patient
treatment therapy surgery diagnosis symptom chronic acute mental physical wellbeing nutrition
internet software hardware network data database server cloud algorithm artificial intelligence
machine learning model neural training dataset platform application website browser search
social media video image photo camera phone mobile device screen keyboard application code
developer engineer designer manager director executive officer staff employee employer job
career salary wage income profit revenue growth development progress innovation invention
patent copyright trademark brand product service customer client consumer quality standard
regulation compliance risk assessment evaluation measurement indicator metric performance
target goal objective strategy plan project task deadline schedule timeline milestone deliverable
outcome result impact effect consequence influence factor element component aspect feature
characteristic property attribute variable parameter condition situation circumstance context
environment setting background framework structure system process procedure method technique
approach tool instrument mechanism device equipment material resource input output feedback
response reaction behaviour attitude perception opinion belief view perspective standpoint
angle dimension scale scope range extent degree level stage phase step part portion segment
section division branch department unit team group collection series sequence order arrangement
organisation pattern trend tendency direction movement change transformation transition shift
variation difference similarity comparison contrast relationship connection link association
correlation interaction communication conversation dialogue discussion debate exchange
information knowledge wisdom understanding insight awareness consciousness memory thought idea
concept notion theory hypothesis assumption premise conclusion inference deduction reasoning
logic evidence proof demonstration illustration example instance case sample specimen
`;

const EN_GB = `
colour colours coloured colouring colourless organise organised organiser organisers organising
organisation organisations recognise recognised recognises recognising recognition analyse
analysed analyses analysing analysis analyst analysts behaviour behaviours centre centres centred
centring programme programmes programmed programming metre metres litre litres theatre theatres
catalogue catalogues grey greys judgement judgements realise realised realises realising realise
recognise emphasise emphasised emphasises emphasising practise practised practises practising
licence licences defence defences offence offences favour favoured favouring favourite favourites
honour honoured honouring honourable flavour flavours neighbour neighbours neighbourhood labour
laboured labourer labourers travelling travelled traveller travellers labelling labelled cancelling
cancelled marvellous jewellery tyre tyres kerb kerbs plough ploughs ploughed mum mums gaol gaols
whilst amongst learnt burnt spelt dreamt spoilt smelt knelt dealt
`;

const EN_US = `
color colors colored coloring colorless organize organized organizer organizers organizing
organization organizations recognize recognized recognizes recognizing recognition analyze
analyzed analyzes analyzing analysis analyst analysts behavior behaviors center centers centered
centering program programs programmed programming meter meters liter liters theater theaters
catalog catalogs gray grays judgment judgments realize realized realizes realizing recognize
recognizes emphasize emphasized emphasizes emphasizing practice practiced practices practicing
license licenses defense defenses offense offenses favor favored favoring favorite favorites
honor honored honoring honorable flavor flavors neighbor neighbors neighborhood labor labored
laborer laborers traveling traveled traveler travelers labeling labeled canceling canceled
marvelous jewelry tire tires curb curbs plow plows plowed mom moms jail jails
while among learned burned spelled dreamed spoiled smelled knelt
`;

const DOMAIN = `
naira kobo harmattan pidgin creole naija jollof afrobeats highlife juju fuji apala okada danfo
keke agbada ankara aso george buba iro sokoto fila kente dashiki suya moi egusi fufu garri akara
pounded efo riro ogbono pepper soup chapman zobo puff puff chin chin plantain yam cassava cocoyam
ubuntu umuntu harambee griot orature proverb proverbs folklore masquerade chieftaincy emirate
caliphate sultanate obi igwe eze oba ooni alaafin olubadan amir emir shehu waziri
jurisprudence tribunal tribunals ordinance ordinances statutory precedent precedents litigation
plaintiff plaintiffs defendant defendants counsel contractual indemnity arbitration mediation
affidavit affidavits injunction injunctive evidentiary epistemic epistemology epistemological
falsifiable falsifiability heuristic heuristics taxonomy ontologies ontology semantics syntactic
morphology morphological phonology phonetic etymology lexicon lexicons corpus corpora lemma lemmas
tokenise tokenised tokeniser tokenize tokenizer stylometry stylometric bibliometric bibliometrics
scientometric altmetrics preprint preprints metadata doi isbn issn pmid orcid arxiv ibid sic
webhook webhooks plugin plugins middleware frontend backend runtime namespace refactor refactoring
async callback codec codecs latency throughput boolean versioning autosave onboarding tooltip
dropdown popover dashboard dashboards embedding embeddings benchmark benchmarks dataset datasets
scalable affordance affordances cohort cohorts proportionate disproportionate misclassification
misclassified viva vivas formulaic separability provenance disciplinary adjudication adjudicatory
perplexity burstiness perplexity stylometric fingerprint fingerprints paraphrase paraphrasing
paraphrased plagiarism plagiarise plagiarised normalisation normalise normalised
`;

const NAMES = `
nigeria abuja lagos kano ibadan enugu jos kaduna benin abia imo anambra rivers akwa cross river
delta edo ekiti gombe jigawa kwara nasarawa niger ogun ondo osun oyo plateau sokoto taraba yobe
zamfara abeokuta awka bauchi birnin calabar damaturu dutse ekiti gombe gusau ikeja ilorin jos
katsina lokoja maiduguri makurdi minna oshogbo owerr port yenagoa yola
ghana kenya tanzania uganda zimbabwe zambia botswana namibia malawi mozambique congo cameroon
senegal mali togo benin burkina niger chad sudan ethiopia somalia rwanda burundi angola
accra nairobi kampala harare lusaka gaborone windhoek maputo yaounde dakar bamako lome cotonou
ouagadougou ndjamena khartoum addis mogadishu kigali bujumbura luanda
africa asia europe america australia antarctica atlantic pacific indian sahara nile congo niger
united kingdom britain england scotland wales ireland france germany spain italy portugal netherlands
belgium switzerland austria sweden norway denmark finland poland czech hungary romania greece turkey
russia china japan india korea indonesia thailand vietnam philippines malaysia singapore canada mexico
brazil argentina chile colombia peru egypt morocco algeria tunisia libya sudan somalia ethiopia
`;

// --- ordinary English word supply ---------------------------------------------
// The curated blocks above are not exhaustive; the spell engine must not flag
// genuine everyday English as "unfamiliar" just because a lemma is missing
// (e.g. apple, became, fluency, frankly). This list closes those gaps without
// weakening the typo detector, which still needs a close lexicon candidate.
const EXTRA3 = `
a an i aa aback aboard abroad absence absent absolute absorb abstract abuse absurd abundant accent accept access accident accompany account accustom ace ache acid acne acre act action active actor actress actual adapt add addict address adhesive adjust admiral adore adult advance adventure adverb advertise advice advise affair affect afford afraid after afternoon again against age agency agenda agent aggressive agree agreement ah ahead aid aim air aircraft airline airport aisle alarm album alcohol alert algebra alien alike alive all alley allow almost alone along aloud alphabet already also alter alternative although altitude aluminum always am amateur amaze ambition ambulance among amount amuse analysis anchor ancient angel anger angle angry animal ankle anniversary announce annoy annual another answer ant anxiety any anybody anymore anyone anything anyway anywhere apart apartment apology appeal appear appetite apple apply appointment appreciate approach approve april apron architect area arena argue arise arm armor army around arrange arrest arrive arrow art article artist as ash aside ask asleep aspect assault assert assess asset assign assist assume assure asthma athlete atlas atmosphere atom attach attack attempt attend attention attitude attorney attract auction audience august aunt author authority automatic autumn available average avoid awake award aware away awesome awful awkward
baby bachelor back bacon badge badly bag bake balance balcony ball balloon ban banana band bandage bang bank bar barbecue bare barely bargain bark barn barrel barrier base baseball basement basic basket basketball bat batch bath battery battle bay beach bean bear beard beast beat beautiful beauty because become beef beer before beg begin behalf behave behavior behind being belief believe bell belong below belt bench bend beneath benefit berry beside besides best bet betray better between beyond bicycle bid big bike bill billion bind biology bird birth birthday biscuit bit bite bitter black blade blame blank blanket blast bleed blend bless blind blink block blood blow blue board boat body boil bomb bond bone bonus book boom boot border bore boring born borrow boss both bother bottle bottom bounce boundary bow bowl box boy brain branch brand brave bread break breakfast breast breath breathe brick bridge brief bright brilliant bring broad broken brother brown brush bubble bucket budget build bulb bull bullet bunch bundle burden burger burn burst bury bus bush business busy but butter button buy buzz
cabin cabinet cable cactus cage cake calculate calendar call calm camel camera camp campaign campus can canal cancel cancer candidate candle candy cannon cap capable capacity cape capital captain capture car carbon card care career careful carpet carrot carry cart case cash cast castle casual cat catch category cattle cause cave ceiling celebrate cell center central century cereal certain chain chair chalk challenge chamber champion chance change channel chaos chapter character charge charity charm chart chase chat cheap cheat check cheek cheer cheese chef chemical chemistry chest chew chicken chief child childhood chin chip chocolate choice choose chop chorus church cigarette circle circuit circumstance cite citizen city civil claim clap clarify clash class classic classroom clean clear clerk clever click client cliff climate climb clinic clip clock close cloth clothes cloud clown club clue cluster coach coal coast coat code coffee coin cold collapse collar colleague collect college colony color column comb combine come comedy comfort comic command comment commerce commercial commit committee common communicate community company compare compete complain complete complex complicate component compose compound comprehensive compromise computer concede concentrate concept concern concert conclude concrete condition conduct conference confess confidence confirm conflict confuse congress connect conscious consensus consequence conservative consider consist consistent constant constitute construct consult consume contact contain contemporary content contest context continue contract contrast contribute control convention conversation convert convey convince cook cool cooperate cope copy core corn corner corporate correct correspond cost cottage cotton couch cough could council count country county couple courage course court cousin cover cow crack craft crash crazy cream create creature credit crew crime crisis criterion critic critical criticism criticize crop cross crowd crucial cruel crush cry crystal cube cultural culture cup curious current curriculum curtain curve cushion custom customer cut cycle
 dad daily damage damp dance danger dare dark data database date daughter dawn day dead deadline deal dear death debate debt decade decide decimal decision deck declare decline decorate decrease dedicate deep deer defend defense define definite degree delay deliberate delicate delicious deliver demand democracy demonstrate dense dental deny depart department depend depict deploy deposit depression depth derive describe desert deserve design desire desk desperate despite dessert destroy detail detect determine develop device devote diabetes diagnose dialogue diamond diary dictionary die diet differ difficult dig digital dignity dilemma dinner dip diploma direct dirt dirty disability disagree disappear disappoint disaster discipline discount discover discuss disease disgust dish dismiss display distance distinct distinguish distribute district disturb dive diverse divide divine division divorce doctor document dog dollar domestic dominate donate door dose double doubt dough down downtown dozen draft drag drain drama dramatic draw drawer dream dress drift drill drink drive drop drought drug drum dry duck due dull dumb dump during dust duty dwarf dynamic
 each eager ear early earn earth ease east easy eat echo ecology economy edge edit educate effect efficient effort egg eight either elbow elder elect electric element elephant elevator else elsewhere email embrace emerge emergency emotion emphasis employ empty enable enact encounter encourage end enemy energy enforce engage engine engineer enhance enjoy enormous enough enrich ensure enter entire entitle entrance entry envelope environment envy episode equal equip equity era erase error escape especially essay essence essential establish estate estimate eternal ethics ethnic evaluate even evening event ever every evidence evil evolve exact examine example exceed excellent except exchange excite exclude excuse execute exercise exhaust exhibit exist exit expand expect expense experience experiment expert explain explore export expose express extend extent external extra extreme eye
 fabric face facility fact factor faculty fade fail faint fair faith fall false fame familiar family famous fan fancy fantasy far fare farm fashion fast fat fatal father fault favor favorite fear feast feather feature federal fee feed feel fellow female fence festival fetch fever few fiber fiction field fierce fifth fifty fight figure file fill film filter final finance find fine finger finish fire firm first fish fist fit five fix flag flame flash flat flavor flee flesh flight float flood floor flour flow flower fluid flush fly focus fold folk follow food fool foot football force forest forever forget forgive fork form formal format former formula fortune forum forward fossil foster found fountain four frame framework fraud free freedom freeze frequent fresh friend frog from front frost fruit fuel fulfill full fun function fund funny fur furniture future
 gain galaxy gallery game gang gap garage garden garlic gas gate gather gauge gear gender gene general generate generous genetic genius gentle genuine geography gesture giant gift girl give glad glance glass globe glory glove glow glue goal goat gold golf good goose govern grade gradual graduate grain grand grant grape graph grasp grass grateful grave gravity gray great greedy green greet grid grief grill grin grip grocery ground group grow guarantee guard guess guest guide guilt guitar gun guy gym
 habit habitat hair half hall halt hammer hand handle handsome hang happen happy harbor hard harm harmony harsh harvest hat hate haul have hawk hay hazard head headline heal health healthy heap hear heart heat heaven heavy hedge heel height helicopter hello helmet help hence herb herd here heritage hero hesitate hide high highway hike hill hint hip hire history hit hobby hold hole holiday hollow holy home honest honey honor hook hope horizon hormone horn horror horse hospital host hot hotel hour house household however hug huge human humble humor hundred hunger hunt hurricane hurry hurt husband hypothesis
 ice icon ideal identical identify identity ideology idle ignore ill illegal illness illustrate image imagine imitate immediate immense immigrant immune impact imply import impose impress improve impulse incentive inch incident include income increase incredible indeed independence index indicate individual induce industry infant infect inflation influence inform ingredient inherit initial initiative injure injury inner innocent innovation input inquiry insect insert inside insight insist inspect inspire install instance instant instead institute instruct instrument insurance intact integrate integrity intellect intense intention interact interest interior internal interpret interrupt interval interview into introduce invade invest investigate invite involve iron island isolate issue item ivory
 jacket jail jam january jar jaw jazz jeans jelly jewel job join joint joke journal journey joy judge juice july jump junction june jungle junior jury just justice justify juvenile
 keen keep kettle key keyboard kick kid kidney kill kilogram kind king kiss kitchen knee knife knock knot know knowledge lab label labor lack ladder lady lake lamb lamp land landscape lane language lap laptop large laser last late laugh launch laundry law lawn lawsuit lay layer lazy lead leaf league lean leap learn lease least leather leave lecture left leg legacy legal legend legislation legitimate lemon lend length lens less lesson let letter level library license lid lie life lifestyle lift light like likely limb limit line link lion lip liquid list listen literally literary literature little live liver load loan lobby local locate lock logic lonely long look loose lord lose loss lost lot loud lounge love lovely low loyal luck lunch lung luxury
 machine mad magazine magic magnet mail main maintain major make male mall man manage mandate manner manual manufacture many map march margin marine mark market marriage marry mask mass massive master match mate material math matter mature maximum maybe mayor meal mean measure meat mechanic medal media medical medicine medium meet melody melt member memory mental mention menu mercy mere merge merit mess message metal meter method middle midnight might mild mile military milk million mind mine mineral minimal minimum minister minor minute miracle mirror miss missile mission mistake mix mixture mobile mode model moderate modern modest modify mom moment money monitor month mood moon moral more morning mortgage most mother motion motivate motor mount mountain mouse mouth move movie much mud multiple murder muscle museum mushroom music must mutual mystery myth
 nail naked name narrative narrow nation native natural nature navy near neat necessary neck need negative neglect negotiate neighbor neither nerve nervous nest net network neutral never nevertheless new news newspaper next nice night noble nobody nod noise nomination none nonetheless noon nor norm normal north nose not note nothing notice notion novel november now nowhere nuclear number numerous nurse nut
 oak obey object objective obligation observe obstacle obtain obvious occasion occupy occur ocean october odd offense offer office officer official often oil okay old olive olympic omit once onion online only onto open opera operate opinion opponent opportunity oppose opposite optimistic option orange orbit orchard order ordinary organ organize orient origin original other ought ounce our outcome outdoor outline output outside oven over overall overcome overlap overlook overturn owe own owner oxygen oyster
 pace pack package pact page pain paint pair palace pale palm pan panel panic pants paper parade parent park part participate particular partner party pass passage passenger passion passport past pasta patch path patience patient pattern pause pave pay peace peak peanut pear peasant peculiar pedal peer penalty pencil pension people pepper per percent perfect perform perfume perhaps period permanent permit person personal persuade pet phase phenomenon philosophy phone photo phrase physical physician piano pick picture pie piece pig pile pilot pin pine pink pipe pitch place plain plan plane planet plant plastic plate platform play pleasant please pleasure plenty plot plus pocket poem poet point pole police policy polish polite political poll pollution pool poor popular population porch port portion portrait pose position positive possess possibility possible post pot potato potential pound pour poverty powder power practice praise pray predict prefer pregnancy pregnant prepare presence present preserve president press pressure pretend pretty prevent previous prey price pride primary prime prince principle print prior priority prison privacy private prize probable problem procedure proceed process produce product professor profile profit program progress project promise promote prompt proof proper property proportion propose prospect protect protein protest proud prove provide province public publish pull pulse pump punch punish pupil purchase pure purple purpose purse push put puzzle
 qualify quality quarter queen query quest question queue quick quiet quit quite quote
 race rack radar radiation radical radio rage rail rain raise rally random range rank rapid rare rate rather ratio raw reach react read ready real reality realize rear reason rebel recall receive recent recipe recognize recommend record recover red reduce refer reflect reform refuse regard regime region register regret regular regulate reinforce reject relate relative relax release relevant reliable relief religion rely remain remark remedy remember remind remote remove render renew rent repair repeat replace reply report represent republic reputation request require rescue research resemble reserve resident resist resolve resource respect respond response responsibility rest restaurant restore restrict result retain retire retreat return reveal revenue reverse review revise reward rice rich rid ride rifle right rigid ring rise risk ritual rival river road roast robot rock rocket rod role roll romantic roof room root rope rose rotate rough round route routine row royal rub rubber rude rug rule run rural rush rust
 sack sacred sacrifice sad safe safety sail sake salad salary sale salt same sample sanction sand satellite satisfy saturday sauce sausage save say scale scandal scare scenario scene schedule scheme scholar school science scissors scope score scout scratch scream screen script sea search season seat second secret secretary section sector secure seed seek seem segment seize select self sell senate send senior sense sentence separate september sequence series serious servant serve session set settle seven several severe sew shade shadow shake shall shame shape share shark sharp shed sheep sheer sheet shelf shell shelter shift shine ship shirt shock shoe shoot shop shore short shoulder shout show shower shut shy sick side sigh sight sign signal significant silence silent silk silly silver similar simple simulate since sincere sing single sink sir sister sit site situation six size skate sketch ski skill skin skirt sky slave sleep slice slide slight slim slip slow small smart smell smile smoke smooth snake snap snow so soap social society sock soft software soil solar soldier sole solid solution solve some somebody somehow someone something sometime sometimes somewhat somewhere son song soon sophisticated sorry sort soul sound soup source south space spare speak special species specific speech speed spell spend sphere spice spider spin spirit split spoil sponsor spoon sport spot spray spread spring square squeeze stable staff stage stair stake stamp stand standard star stare start state statement station statistics statue status stay steady steal steam steel steep steer stem step stick stiff still stimulate stir stock stomach stone stop storage store storm story stove straight strain strange stranger strategy straw stream street strength stress stretch strict strike string strip stroke strong structure struggle student studio study stuff stupid style subject submit substance substitute succeed success such sudden suffer sugar suggest suit summer summit sun sunday supermarket supply support suppose supreme sure surface surgery surprise surround survey survive suspect sustain swallow swear sweat sweep sweet swim swing switch symbol symptom system
 table tablet tackle tag tail take tale talent talk tall tank tap tape target task taste tax tea teach team tear technical technique technology teenager telephone telescope television tell temper temple temporary tempt ten tenant tend tendency tender tennis tension tent term terrible territory terror test text than thank that the theater theft their them theme themselves then theory therapy there therefore these they thick thief thin thing think third thirst this thorough those though thought thousand thread threat three throat through throw thumb thunder thus ticket tide tie tiger tight tile till timber time tiny tip tire tired tissue title toast tobacco today toe together toilet token tomato tomorrow tone tongue tonight too tool tooth top topic torch total touch tough tour tourist tournament toward towel tower town toy trace track trade tradition traffic tragedy trail train trait transaction transfer transform transition translate transmit transport trap travel treasure treat treaty tree trend trial tribe trick trigger trip triumph troop trouble truck true truly trust truth try tube tuesday tuition tune tunnel turn twelve twenty twice twin two type typical
 ugly ultimate umbrella unable uncle under undergo undergraduate underground understand undertake underwear undo unemployed unexpected unfair unfold unhappy uniform union unique unit unite universe university unknown unless unlike unlikely unload unlock until unusual unveil update upgrade uphold upload upon upper upset urban urge urgent usage use useful useless user usual usually utility utilize
 vacation vacuum vague valid valley valuable value van vanish variable variation variety various vary vast vegetable vehicle veil vein venture venue verb verdict verify version versus vertical very vessel veteran via vice victim victory video view village violate violence violent virtual virtue virus visible vision visit visitor visual vital vitamin vivid vocabulary voice void volcano volume volunteer vote voyage vulnerable
 wage wagon waist wait wake walk wall wallet wander want war ward warm warn warrant wash waste watch water wave wax way weak wealth weapon wear weather weave wedding wednesday weed week weekend weekly weigh weight weird welcome welfare well west western wet whale what whatever wheel when whenever where whereas whether which while whip whisper whistle white who whole whom whose why wide widely widow width wife wild wildlife will willing win wind window wine wing winner winter wipe wire wisdom wise wish witness woman wonder wood wooden wool word work world worm worry worse worship worst worth wrap wrist write wrong
 yard yeah year yellow yesterday yet yield you young your youth zone zoo `;

// Second everyday-English pass: words missed by EXTRA3 and the curated blocks,
// plus academic plurals / derivations that real prose contains constantly.
const EXTRA4 = `
abandon abandoned abandoning abandonment abandonments abbreviated abbreviate abbreviation
non prose begins begun lecturer lecturers lecture lectureship
academic academics academia academician accuracy accuracies accurate
indicated indicates indicating indentation indicated
practised practising practised practices practising practitioners practitioner
cited citing cited cites citation citations recited recites reciting
relied rely relies relying trivial trivially proceedings proceeding fluency fluent fluently
measurable measurement inconclusive conclusively probabilistic probability probabilities
stitched stitching stitch frankly frankness dial dials verification verify verified
communicative communication communications communicated communicates
verifying therapist therapy therapist apparatus phenomena variability variable variables
governmental managerial communicatively hypotheses crisis crises matrix matrices stimuli
stimulus curricula curriculum datum data bacterium bacteria appendices appendix formulae
formula forensic forensics stylometry stylometric plagiarism plagiarise plagiarised
plagiarising detection detector detectors detection's accountability accountable
accountability accessibility accessible accreditation accredited accreditation
accurately accuracy accurate adequacy adequate adequately adjust adjustment adjustments
administrative administration administrations administrator administrators advocacy
advocate advocates advocated advocating aesthetic aesthetics affiliation affiliations
algorithmic alignment allocations allocation allocate allocated allocating ambiguity
ambiguous amend amended amending amendment analysis analytical analytics annotation
annotated annotations anonymity anonymous antenna antennae anticipate anticipated
anticipating anticipation apparent apparently appellate applicability applicable applicant
applicants application applications appointed appointment appointments appraisal appraisals
appreciate appreciated appreciates appreciating appreciation approach approaches
approached approaching appropriate appropriately appropriateness approval approvals approve
approved approves approving approximate approximately approximation arbitrary arbitration
architecture architectures archive archived archives archiving arguably argument arguments
argumentative arise arises arising arithmetic articulate articulated articulation
artificial artificially aspect aspects assemblage assemble assembled assembly assert
asserted asserting assertion assertions assess assessed assesses assessing assessment
assessments asset assets assignment assignments assist assistance assistant assistants
assisted assisting associate associated associates associating association associations
assume assumed assumes assuming assumption assumptions assurance assure assured assures
assuming asymmetric asynchronous attain attained attaining attainment attempt attempted
attempting attempts attribute attributed attributes attributing attribution auditable
audit audited auditing auditor auditors augment augmented authenticating authentication
authenticity authored authoring authorship authorities authority authorize authorized
authorizing automated automation autonomous autonomy availability available
benchmark benchmarked benchmarking benchmarks benefit benefited benefiting benefits
bias biased biases biographical biography biological biology boundary boundaries
bureaucracy bureaucratic calculation calculations calculator calibrate calibrated
calibration campaign campaigns capability capabilities capable capacity capital
categorisation categorise categorised categorising categorization categorize categorized
causal causality caution cautious ceiling certainty certification certified certify
challenge challenged challenges challenging characteristic characteristics characterise
characterised characterising characterisation characterizations chronology citation
citations cite cited cites citing citizen citizens civic civil clarification clarified
classify classified classifies classifying classification classifications clause clauses
coherence coherent cohesion cohesive collaborate collaborated collaboration collaborative
colleague colleagues collective collectively collection collections colonial colonisation
combination combinations combine combined combining commentary commentator commentators
commerce commercial commercially commission commissioned commissioner commissioners
commit commitment commitments committed committing committee committees commodity
communicate communicated communicates communicating communication communications
communities community comparative comparatively compare compared compares comparing
comparison comparisons compatibility compatible compensate compensation compete competed
competence competency competent competition competitive competitor competitors compile
compiled compiling complain complaint complaints complement complementary complete
completed completely completeness completion complex complexity compliance complicate
complicated complies comply component components composite composition comprehensive
comprise comprised comprises comprising compromise compromises computer computers
conceive conceived concentrate concentrated concentration concept concepts conception
conceptual concern concerned concerns conclude concluded concludes concluding conclusion
conclusions concrete concurrent concurrently conduct conducted conducting condition
conditional conditions conduct conference conferences confess confidence confident
configuration configurations confine confined confirm confirmation confirmed confirming
conflict conflicts conform conformity confront confrontational confuse confused confusion
congress conjunction connect connected connecting connection connections connotation
consecutive consensus consent consequence consequences consequent consequently
conservative conserve considerable considerably consideration considerations considered
considers consistent consistently consolidate consolidated consolidation constitute
constituted constitutes constituting constitution constitutional constrain constrained
constraint constraints construct constructed constructing construction constructive
consult consultant consultants consultation consultations consult consume consumed consumer
consumers consuming consumption contact contacts contemporary contend contended
content contents contest contested context contexts contextual continent continue
continued continues continuing continuity continuous continuously contract contracted
contracting contraction contractions contractor contractors contradiction contradictory
contrary contrast contrasted contrasting contribute contributed contributes contributing
contribution contributions control controlled controller controllers controlling controversy
controversial converge convergence conversation conversations convert converted convertible
convey conveyed conveys conveyancing convict conviction convince convinced convincing
cooperate cooperation cooperative coordinate coordinated coordinates coordination cope
copyright copyrights core cores corporate corporation corporations correlate correlated
correlation correlations correspond corresponded correspondence corresponding
corroborate corroborated corroborating corroboration corrupt corruption counsel
counselling counter counterargument counterarguments counterpart counterparts countless
coverage credible credit creditor creditors criteria criterion critic critical critically
criticism criticisms criticize criticized critique critiques crucial crucially
cultivate cultural culturally culture cultures cumulative curate curated curation
currency current currently curriculum custom customary customer customers cyber cyberspace
`;

let _full: Set<string> | null = null;
export function fullLexicon(): Set<string> {
  if (_full) return _full;
  const s = new Set<string>(CORE_VOCAB);
  // Single-letter function words ("a", "i") are real vocabulary even though they
  // are below the two-character filter used for the other layers.
  s.add("a"); s.add("i");
  for (const block of [COMMON_BASE, EN_GB, EN_US, DOMAIN, NAMES, EXTRA3, EXTRA4]) {
    for (const w of block.split(/\s+/)) if (w.length > 1) s.add(w.toLowerCase());
  }
  _full = s;
  return s;
}

export function isLexiconWord(w: string): boolean {
  const lw = w.toLowerCase();
  const full = fullLexicon();
  if (full.has(lw)) return true;
  // Saw → see, became → become … irregular inflections of real words.
  if (IRREGULAR[lw] && full.has(IRREGULAR[lw])) return true;
  for (const b of basesDeep(lw)) if (full.has(b)) return true;
  return false;
}

export function isKnownWord(raw: string): boolean {
  const w = raw.toLowerCase().replace(/['’]/g, "'");
  return isLexiconWord(w);
}

// ---- resource health: real counts + runtime checksum (§44) ------------------
const wordsOf = (block: string) => block.split(/\s+/).filter((w) => w.length > 1).length;

export interface LexiconStats {
  total: number;
  core: number;
  common: number;
  enGb: number;
  enUs: number;
  domain: number;
  names: number;
}
export function lexiconStats(): LexiconStats {
  return {
    total: fullLexicon().size,
    core: CORE_VOCAB.size,
    common: wordsOf(COMMON_BASE),
    enGb: wordsOf(EN_GB),
    enUs: wordsOf(EN_US),
    domain: wordsOf(DOMAIN),
    names: wordsOf(NAMES),
  };
}

// FNV-1a over the sorted lexicon — a real, verifiable fingerprint of the
// bundled dictionary (recomputed on demand, cheap for ~15k entries).
let _checksum: string | null = null;
export function lexiconChecksum(): string {
  if (_checksum) return _checksum;
  const words = [...fullLexicon()].sort();
  let h = 0x811c9dc5;
  for (const w of words) {
    for (let i = 0; i < w.length; i++) {
      h ^= w.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    h ^= 0x20; // separator
  }
  _checksum = "fnv1a:" + h.toString(16).padStart(8, "0");
  return _checksum;
}

// ---------------------------------------------------------------------------
// Token classification — unknown ≠ wrong (§10, §43, §44).
// Returns a category + confidence so the UI can grade severity instead of
// treating every dictionary miss as a hard error.
// ---------------------------------------------------------------------------

export type TokenCategory =
  | "known" | "user-approved" | "proper-noun" | "technical-term" | "local-word"
  | "typo" | "unfamiliar";

// Recognised English contractions. Their stems ("don", "doesn", "couldn"…) are
// not dictionary words, so they must be recognised as whole forms — otherwise
// every contraction would be flagged as an unknown word.
const CONTRACTIONS = new Set(
  ("can't cannot don't doesn't didn't isn't aren't wasn't weren't hasn't haven't hadn't " +
   "won't wouldn't couldn't shouldn't mustn't needn't mightn't shan't " +
   "it's that's there's what's who's how's where's when's why's he's she's let's here's one's " +
   "i'm you're we're they're i've you've we've they've i'll you'll he'll she'll we'll they'll " +
   "i'd you'd he'd she'd we'd they'd ain't y'all 'tis 'twas o'clock ma'am").split(/\s+/),
);

export interface TokenAssessment {
  category: TokenCategory;
  confidence: number; // 0..1 that the classification is correct
  suggestions: string[];
  replacement: string; // "" unless a high-confidence fix exists
  why: string; // plain-language explanation for the "Why?" panel
}

// ---------------------------------------------------------------------------
// Context slots — suggestions must respect the word's environment (§14, §21).
// "The userr submitted…" → determiner precedes → noun slot → "user".
// "between userr and them" → preposition + pronoun parallel → "us".
// "we userr it daily" → subject pronoun precedes → verb slot → "use".
// ---------------------------------------------------------------------------

export type SlotKind = "noun" | "pronoun" | "verb" | "neutral";
export interface SlotCtx { sentence: string; start: number }

const DETS = new Set("the a an this that these those each every some any my your his her its our their another".split(" "));
const PREPS = new Set("to for with from by at in on of about between among behind beside around against under over without within toward towards upon near".split(" "));
const SUBJS = new Set("i you he she it we they".split(" "));
const MODALS = new Set("can could will would should may might must do does did shall".split(" "));
const CAND_POS: Record<string, "noun" | "pronoun" | "verb"> = {};
for (const w of "us them me him her you it themselves himself herself ourselves yourself myself".split(" ")) CAND_POS[w] = "pronoun";
for (const w of "use used uses using reuse".split(" ")) CAND_POS[w] = "verb";
for (const w of "user users usage usefulness".split(" ")) CAND_POS[w] = "noun";

export function slotAt(ctx: SlotCtx): { slot: SlotKind; clue: string } {
  const before = ctx.sentence.slice(0, ctx.start).toLowerCase().replace(/[^a-z' ]+/g, " ").trim().split(/\s+/).filter(Boolean);
  const after = ctx.sentence.slice(ctx.start).replace(/^[^ ]+\s*/, "").toLowerCase().replace(/[^a-z' ]+/g, " ").trim().split(/\s+/).filter(Boolean);
  const prev1 = before[before.length - 1] ?? "";
  if (DETS.has(prev1)) return { slot: "noun", clue: `follows “${prev1}” (determiner) — a noun is expected` };
  const pronounParallel = /^(and|or|nor|but)$/.test(after[0] ?? "") && CAND_POS[after[1] ?? ""] === "pronoun";
  if (prev1 === "between" || prev1 === "among" || pronounParallel) return { slot: "pronoun", clue: pronounParallel ? `parallels the pronoun “${after[1]}” — a pronoun is expected` : `object of “${prev1}” — a pronoun is expected` };
  if (SUBJS.has(prev1) || MODALS.has(prev1) || prev1 === "to") return { slot: "verb", clue: `follows “${prev1}” — a verb is expected` };
  if (PREPS.has(prev1)) return { slot: "noun", clue: `object of the preposition “${prev1}” — a noun is expected` };
  return { slot: "neutral", clue: "sentence position" };
}

// Rank candidates by edit distance adjusted for the grammatical slot.
// A slot match scales distance down sharply; a mismatch penalises, so
// "between userr and them" resolves to "us" while "The userr" resolves to
// "user" even though both are close by raw edit distance.
export function rankForSlot(candidates: string[], raw: string, slot: SlotKind): string[] {
  const w = raw.toLowerCase();
  const scored = candidates.map((c) => {
    const dist = damerau(w, c.toLowerCase(), 4);
    const pos = CAND_POS[c.toLowerCase()];
    const s = pos === undefined || slot === "neutral" ? dist : pos === slot ? dist * 0.3 : dist + 0.75;
    return { c, s };
  });
  scored.sort((a, b) => a.s - b.s);
  return scored.map((x) => x.c);
}

export function classifyToken(
  raw: string,
  opts: { userDict?: Set<string>; properNouns?: Set<string>; dialect?: "british" | "american"; original?: string; context?: SlotCtx },
): TokenAssessment {
  const w = raw.toLowerCase().replace(/’/g, "'");
  const original = opts.original ?? raw;
  const userDict = opts.userDict;
  const properNouns = opts.properNouns;

  if (userDict?.has(w)) {
    return { category: "user-approved", confidence: 1, suggestions: [], replacement: "", why: "You added this word to your personal dictionary." };
  }
  if (properNouns?.has(w)) {
    return { category: "proper-noun", confidence: 0.95, suggestions: [], replacement: "", why: "Recognised as a proper noun or local name; left untouched." };
  }
  if (isLexiconWord(w)) {
    return { category: "known", confidence: 1, suggestions: [], replacement: "", why: "Present in the selected English dictionary (including inflected forms)." };
  }
  if (CONTRACTIONS.has(w)) {
    return { category: "known", confidence: 1, suggestions: [], replacement: "", why: "Standard English contraction." };
  }

  // Not in any layer. Decide: typo vs unfamiliar. Suggestions are re-ranked
  // against the grammatical slot so the environment decides between "user",
  // "use" and "us" rather than raw edit distance alone.
  // Drop any suggestion identical to the token itself (a word not in the
  // lexicon that only matches via its base form) — that is not a correction.
  let suggestions = suggestFor(raw, 6, opts.dialect ?? "british").filter((s) => s.toLowerCase() !== w);
  let slotNote = "";
  if (opts.context) {
    const { slot, clue } = slotAt(opts.context);
    suggestions = rankForSlot(suggestions, raw, slot);
    if (slot !== "neutral") slotNote = " " + clue.charAt(0).toUpperCase() + clue.slice(1) + ".";
  }
  const best = suggestions[0] ?? "";
  const startsCapital = /^[A-Z]/.test(original);
  const hasClose = best !== "" && damerau(w, best, 2) <= (w.length <= 5 ? 1 : 2);

  // A capitalised word is a name or a sentence-initial word — never a typo:
  // real typos are written lower-case ("teh", "recieve"). Treat the word as a
  // proper noun and leave it untouched.
  if (startsCapital) {
    return {
      category: "proper-noun",
      confidence: 0.85,
      suggestions: [],
      replacement: "",
      why: `“${raw}” is capitalised, so it is read as a proper noun or name and left untouched.`,
    };
  }

  if (hasClose) {
    const dist = damerau(w, best, 2);
    const confidence = dist === 1 ? (w.length <= 6 ? 0.97 : 0.9) : 0.72;
    const replacement = startsCapital ? best[0].toUpperCase() + best.slice(1) : best;
    return {
      category: "typo",
      confidence,
      suggestions,
      replacement: confidence >= 0.7 ? replacement : "",
      why: `“${raw}” is not in the ${opts.dialect === "american" ? "American" : "British"} English dictionary. “${best}” is the best match by edit distance (${dist} edit${dist === 1 ? "" : "s"} away), ranked for this sentence.${slotNote}`,
    };
  }

  // No close candidate → unfamiliar, not wrong.
  const likelyName = startsCapital || DOMAIN.includes(w) || NAMES.includes(w);
  return {
    category: likelyName ? "proper-noun" : "unfamiliar",
    confidence: likelyName ? 0.7 : 0.35,
    suggestions: [],
    replacement: "",
    why: likelyName
      ? `“${raw}” looks like a name, place or specialised term, so it is not marked as a mistake.`
      : `“${raw}” is not in the bundled dictionary and has no close match. It may be a name, technical or local term — only you can confirm. It is never auto-corrected.`,
  };
}

// Damerau-Levenshtein with a cap, over first-letter buckets drawn from the
// full layered lexicon (built lazily so all layers contribute candidates).
let _byFirst: Map<string, string[]> | null = null;
function byFirst(): Map<string, string[]> {
  if (_byFirst) return _byFirst;
  const m = new Map<string, string[]>();
  for (const w of fullLexicon()) {
    const k = w[0];
    const arr = m.get(k);
    if (arr) arr.push(w); else m.set(k, [w]);
  }
  _byFirst = m;
  return m;
}

function damerau(a: string, b: string, cap: number): number {
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > cap) return cap + 1;
  const d: number[] = new Array((la + 1) * (lb + 1));
  const at = (i: number, j: number) => d[i * (lb + 1) + j];
  for (let i = 0; i <= la; i++) d[i * (lb + 1)] = i;
  for (let j = 0; j <= lb; j++) d[j] = j;
  for (let i = 1; i <= la; i++) {
    let rowMin = cap + 1;
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, at(i - 2, j - 2) + 1);
      d[i * (lb + 1) + j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > cap) return cap + 1;
  }
  return at(la, lb);
}

let _gb: Set<string> | null = null;
let _us: Set<string> | null = null;
const gbSet = (): Set<string> => (_gb ??= new Set(EN_GB.split(/\s+/).filter((x) => x.length > 1)));
const usSet = (): Set<string> => (_us ??= new Set(EN_US.split(/\s+/).filter((x) => x.length > 1)));

// Locale-aware ranking (§14): equal-distance candidates are ordered so the
// spelling that matches the selected English variety wins. `analize` therefore
// resolves to `analyse` under British and `analyze` under American.
// Slot-sensitive function words are always in the candidate pool (no distance
// cap) so pronoun/verb slots can win even when farther by raw edit distance.
const FUNCTION_POOL =
  "us them me him her you it use used uses using user users the and or but if to of in on at by for with was were are is be been has have had do does did not we they he she".split(" ");

export function suggestFor(raw: string, max = 6, locale: "british" | "american" = "british"): string[] {
  const w = raw.toLowerCase();
  if (w.length < 3 || w.length > 24) return [];
  const cap = w.length <= 4 ? 1 : w.length <= 8 ? 2 : 3;
  const bucket = byFirst().get(w[0]) ?? [];
  const localeSet = locale === "british" ? gbSet() : usSet();
  const scored: { word: string; dist: number; localeHit: number }[] = [];
  const seen = new Set<string>();
  for (const c of bucket) {
    if (Math.abs(c.length - w.length) > cap) continue;
    const dist = damerau(w, c, cap);
    if (dist <= cap && !seen.has(c)) { seen.add(c); scored.push({ word: c, dist, localeHit: localeSet.has(c) ? 1 : 0 }); }
  }
  for (const c of FUNCTION_POOL) {
    if (seen.has(c) || c === w) continue;
    const dist = damerau(w, c, 4);
    if (dist <= 3) { seen.add(c); scored.push({ word: c, dist, localeHit: 0 }); }
  }
  scored.sort((a, b) => a.dist - b.dist || b.localeHit - a.localeHit);
  return scored.slice(0, max).map((s) => s.word);
}

export interface SpellingHit {
  index: number;
  match: string;
  replacement: string;
  alternatives: string[];
  category: TokenCategory;
  confidence: number;
  why: string;
}

// Finds words the bundled lexicon does not recognise, with proper-noun,
// quotation and acronym awareness. Returns at most 15 hits per pass.
export function collectSpelling(
  text: string,
  dictionary: string[],
  properNouns: Set<string>,
  knownMisspellings: (w: string) => string | undefined,
  skipIndices: Set<number>,
  dialect: "british" | "american" = "british",
): SpellingHit[] {
  const hits: SpellingHit[] = [];
  const userDict = new Set(dictionary.map((d) => d.toLowerCase()));
  const re = /[A-Za-z'’]+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null && hits.length < 15) {
    const token = m[0];
    const idx = m.index;
    if (skipIndices.has(idx)) continue;
    if (token.length < 3 || token.length > 24) continue;
    // Acronyms and mixed-case tokens (arXiv, iPhone, NGOs) are left alone.
    if (token.toUpperCase() === token || /[a-z][A-Z]|[A-Z][a-z]+[A-Z]/.test(token)) continue;
    const w = token.toLowerCase().replace(/’/g, "'");
    // Quoted material and identifier fragments (DOIs, URLs, version strings) are protected.
    // Note: only an opening “ / ‘ / " protects a token — a trailing apostrophe (possessive,
    // closing quote) or an unclosed parenthesis must not shield the word.
    const before = text[idx - 1];
    if (before === "“" || before === "'" || before === "‘" || before === "(" || before === "\u201c") continue;
    if (before === '"' && !/["”]/.test(text[idx + token.length] ?? "")) continue;
    // Plural possessive: authors’ → judge the stem (authors) not the trailing apostrophe.
    if (token.endsWith("'s")) {
      const stem = w.slice(0, -2);
      if (isLexiconWord(stem) || CONTRACTIONS.has(w)) continue;
    }
    if (before === "/" || (before !== undefined && /\d/.test(before))) continue;
    // Standard contractions are whole-form vocabulary (don't, wouldn't, it's …);
    // only flag them when the full form is not recognised, so the head stem is
    // never sent through the typo detector ("doesn" → "does" would be wrong).
    if (token.includes("'") || token.includes("’")) {
      const normalized = w.replace(/’/g, "'");
      if (CONTRACTIONS.has(normalized)) continue;
      if (/’(s|t|re|ve|ll|d|m)\b/.test(token.toLowerCase())) continue;
      const head = normalized.split("'")[0];
      if (head.length < 3 || isLexiconWord(head)) continue;
    }

    // Known-misspelling map is a curated high-confidence rule (recieve → receive).
    const curated = knownMisspellings(w);
    if (curated) {
      const fixed = /^[A-Z]/.test(token) ? curated[0].toUpperCase() + curated.slice(1) : curated;
      hits.push({
        index: idx, match: token, replacement: fixed,
        alternatives: [], category: "typo", confidence: 0.99,
        why: `“${curated}” is the standard spelling; “${token}” is a common misspelling of it.`,
      });
      continue;
    }

    // Layered classification: user dict → proper noun → lexicon → typo → unfamiliar.
    // The surrounding sentence is passed in so suggestions respect the slot.
    let sStart = idx;
    while (sStart > 0 && !/[.!?¶\n]/.test(text[sStart - 1])) sStart--;
    let sEnd = idx + token.length;
    while (sEnd < text.length && !/[.!?\n]/.test(text[sEnd])) sEnd++;
    const sentence = text.slice(sStart, sEnd);
    const a = classifyToken(token, { userDict, properNouns, dialect, original: token, context: { sentence, start: idx - sStart } });
    // Drop any suggestion identical to the token itself (returned because the
    // word is not in the lexicon, only its base form) — that is not a fix.
    const suggestions = a.suggestions.filter((s) => s.toLowerCase() !== w);
    if (a.category === "known" || a.category === "user-approved" || a.category === "proper-noun" || a.category === "technical-term" || a.category === "local-word") continue;
    if (a.category === "unfamiliar") {
      // Soft signal only — never presented as a definite error, never auto-fixed.
      hits.push({ index: idx, match: token, replacement: "", alternatives: [], category: "unfamiliar", confidence: a.confidence, why: a.why });
      continue;
    }
    // typo
    hits.push({ index: idx, match: token, replacement: a.replacement, alternatives: suggestions.slice(1), category: "typo", confidence: a.confidence, why: a.why });
  }
  return hits;
}
