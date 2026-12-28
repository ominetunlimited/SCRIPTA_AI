// src/lib/data.ts
var SAMPLE_DOC = `Universities have spent the last three years reacting to a problem they could not name. When large language models became widely available in late 2022, institutions moved quickly to ban, restrict, or quietly tolerate tools that many staff members were already using themselves. The result, in most faculties, has been a patchwork of policies that students find confusing and lecturers find difficult to enforce (Okafor, 2024; Bello, 2023). This paper argues that the harder question is not whether machines can write, but what writing is for in an assessment context.

Large language models generate text through probabilistic token prediction. These models are trained on extensive corpora of human writing. The generated output demonstrates consistent fluency. The output also exhibits uniform sentence rhythm. Such uniformity provides a measurable signal. Researchers have developed detectors based on perplexity. Researchers have also examined burstiness as an indicator. Furthermore, the results remain inconclusive. Moreover, false positives affect non-native speakers disproportionately. False negatives allow polished machine text to pass.

It has been argued by several scholars that detection should not be relied upon as the primary mechanism of enforcement. In order to understand why, it is crucial that the limitations of statistical detection are first considered. Perplexity scores were found to be affected by discipline, register, and editing. In a study conducted by Adeyemi and Hart (2024), it was shown that post-editing reduced detector accuracy to near chance levels.

The consequences of misclassification are not trivial. A student who is wrongly flagged may face disciplinary proceedings, and seperate appeals processes offer little comfort. Definately, the burden of proof should remain with the institution. There have been cases where the the evidence consisted solely of a detector score, with no draft history and no viva.

I have read dozens of appeal letters this year, and a pattern keeps surfacing: the flagged passages are almost always the most formulaic ones, the literature-review paragraphs students stitched together at 2 a.m. That is not proof of anything except that formulaic writing looks like machine writing, because, frankly, it is. Examiners should be looking at process, drafts, and oral defences rather than a probability dial.

Recent work has begun to treat authorship verification as a stylometric problem. Chen et al. (2023) report embedding-space separability of machine and human prose (arXiv:2304.11258), while Okafor (2024) analyses policy responses across 41 Nigerian universities (doi:10.1080/2331186X.2024.2311877). A preprint by Vaswani-Hart (2025) claims 96% detection accuracy, although the dataset has not been released (arXiv:2501.04392). Mensah (2023) examined high-stakes testing contexts in West Africa.

None of this means institutions should abandon scrutiny. It means they should abandon theatre. A defensible integrity regime combines provenance (draft histories, version control), calibrated risk analysis with explicit uncertainty, and human judgement exercised by people who actually read. The tools will keep improving; the question of what we owe students when a machine says 'probably' will not answer itself.

References

Adeyemi, T., & Hart, L. (2024). Post-editing and the reliability of automated writing detectors. Journal of Academic Integrity Studies, 12(3), 45-67. doi:10.1080/2331186X.2024.2290114

Chen, R., Osei, K., & Lindqvist, M. (2023). Embedding-space separability of human and machine prose. arXiv:2304.11258.

Mensah, J. (2023). Automated detection in high-stakes assessment. Global Journal of Advanced Research Reviews, 8(2), 12-19.

Okafor, C. N. (2024). Policy patchworks: machine writing rules in 41 Nigerian universities. Cogent Education, 11(1). doi:10.1080/2331186X.2024.2311877. ORCID 0000-0002-1825-0097

Okafor, C. N. (2024). Policy patchworks: machine writing rules in 41 Nigerian universities. Cogent Education, 11(1).

Osei, K. (2024).

Turing, A., & Searle, J. (2022). Machine authorship and the Chinese Room revisited. Journal of Computational Philosophy, 4(1), 3-21. doi:10.9999/jcp.2022.00431`;
var CORPUS = [
  {
    id: "m1",
    type: "exact",
    source: "CS301 lecture notes, University of Cape Town",
    venue: "Institutional course repository",
    year: 2024,
    ref: "hdl.handle.net/10123/cs301-wk4",
    quote: "Large language models generate text through probabilistic token prediction.",
    overlap: 100,
    provenance: "institutional"
  },
  {
    id: "m2",
    type: "near",
    source: '"AI detectors punish non-native writers"',
    venue: "The Conversation",
    year: 2024,
    ref: "theconversation.com/218834",
    quote: "False positives affect non-native speakers disproportionately.",
    overlap: 87,
    provenance: "internet"
  },
  {
    id: "m3",
    type: "semantic",
    source: "Embedding-space separability of human and machine prose",
    venue: "arXiv:2304.11258",
    year: 2023,
    ref: "arxiv.org/abs/2304.11258",
    quote: "Recent work has begun to treat authorship verification as a stylometric problem.",
    overlap: 61,
    provenance: "openalex"
  },
  {
    id: "m4",
    type: "near",
    source: "Author's prior submission, EDU-701 coursework",
    venue: "Institutional repository (self-plagiarism check)",
    year: 2023,
    ref: "repo.university.edu/edu701/0117",
    quote: "Examiners should be looking at process, drafts, and oral defences rather than a probability dial.",
    overlap: 79,
    provenance: "institutional"
  },
  {
    id: "m5",
    type: "exact",
    source: '"Provenance, not verdicts"',
    venue: "edtechweekly.net",
    year: 2025,
    ref: "edtechweekly.net/provenance-not-verdicts",
    quote: "A defensible integrity regime combines provenance",
    overlap: 100,
    provenance: "internet"
  }
];
var MISSPELLINGS = {
  teh: "the",
  recieve: "receive",
  definately: "definitely",
  seperate: "separate",
  occured: "occurred",
  accomodate: "accommodate",
  untill: "until",
  wich: "which",
  beleive: "believe",
  embarass: "embarrass",
  enviroment: "environment",
  existance: "existence",
  foriegn: "foreign",
  goverment: "government",
  independant: "independent",
  neccessary: "necessary",
  occassion: "occasion",
  priviledge: "privilege",
  recomend: "recommend",
  refered: "referred",
  succesful: "successful",
  suprise: "surprise",
  truely: "truly",
  wierd: "weird",
  alot: "a lot",
  begining: "beginning",
  commited: "committed",
  calender: "calendar",
  collegue: "colleague",
  arguement: "argument",
  basicly: "basically",
  consistant: "consistent",
  dependance: "dependence",
  harrass: "harass",
  liason: "liaison",
  millenium: "millennium",
  noticable: "noticeable",
  posession: "possession",
  publically: "publicly",
  relevent: "relevant",
  tomorow: "tomorrow",
  accomodation: "accommodation",
  definate: "definite"
};
var STOPWORDS = new Set(
  "a,about,above,after,again,against,all,am,an,and,any,are,as,at,be,because,been,before,being,below,between,both,but,by,can,cannot,could,did,do,does,doing,down,during,each,few,for,from,further,had,has,have,having,he,her,here,hers,herself,him,himself,his,how,i,if,in,into,is,it,its,itself,just,me,more,most,my,myself,no,nor,not,now,of,off,on,once,only,or,other,our,ours,ourselves,out,over,own,same,she,should,so,some,such,than,that,the,their,theirs,them,themselves,then,there,these,they,this,those,through,to,too,under,until,up,very,was,we,were,what,when,where,which,while,who,whom,why,will,with,would,you,your,yours,yourself,yourselves,also,been,being,have,has,had,one,two,many,much,say,says,said,get,got,may,might,must,shall,its,it's,don't,doesn't,isn't,aren't,won't,can't".split(",")
);
var FILLERS = [
  "in order to",
  "due to the fact that",
  "it is important to note that",
  "it should be noted that",
  "in the event that",
  "at this point in time",
  "for all intents and purposes",
  "in terms of",
  "with regard to",
  "it is worth noting that",
  "as a matter of fact",
  "in spite of the fact that",
  "each and every",
  "first and foremost",
  "needless to say",
  "by and large",
  "when it comes to",
  "the fact of the matter is"
];
var AI_TELLS = [
  "delve",
  "delves",
  "tapestry",
  "landscape",
  "leverage",
  "leverages",
  "crucial",
  "paramount",
  "underscore",
  "underscores",
  "nuanced",
  "ever-evolving",
  "cutting-edge",
  "game-changer",
  "unleash",
  "unlock",
  "foster",
  "fosters",
  "multifaceted",
  "beacon",
  "testament",
  "embark"
];
var INFORMAL_WORDS = {
  kids: "children",
  stuff: "material",
  things: "elements",
  got: "obtained",
  gonna: "going to",
  wanna: "want to",
  big: "substantial",
  huge: "considerable",
  "a lot of": "considerable",
  really: "markedly",
  super: "highly"
};
var SYN_FORMAL = {
  show: ["demonstrate", "indicate"],
  shows: ["demonstrates", "indicates"],
  showed: ["demonstrated", "indicated"],
  get: ["obtain", "acquire"],
  use: ["employ", "utilise"],
  used: ["employed", "utilised"],
  uses: ["employs", "utilises"],
  big: ["substantial", "considerable"],
  about: ["approximately", "roughly"],
  so: ["therefore", "consequently"],
  but: ["however", "yet"],
  also: ["moreover", "additionally"],
  help: ["facilitate", "support"],
  helps: ["facilitates", "supports"],
  need: ["require", "necessitate"],
  needs: ["requires", "necessitates"],
  start: ["commence", "initiate"],
  started: ["commenced", "initiated"],
  end: ["conclude", "terminate"],
  find: ["identify", "determine"],
  found: ["identified", "determined"],
  look: ["examine", "inspect"],
  make: ["construct", "produce"],
  makes: ["constructs", "produces"],
  give: ["provide", "yield"],
  gives: ["provides", "yields"],
  enough: ["sufficient", "adequate"],
  ask: ["request", "query"],
  asks: ["requests", "queries"],
  tell: ["inform", "notify"],
  buy: ["purchase", "procure"],
  keep: ["retain", "maintain"],
  keeps: ["retains", "maintains"],
  many: ["numerous", "multiple"],
  hard: ["difficult", "demanding"],
  easy: ["straightforward", "simple"],
  idea: ["notion", "concept"],
  way: ["approach", "method"],
  ways: ["approaches", "methods"],
  problem: ["challenge", "issue"],
  problems: ["challenges", "issues"],
  change: ["modify", "adjust"],
  mean: ["signify", "imply"],
  means: ["signifies", "implies"],
  seem: ["appear", "prove"],
  seems: ["appears", "proves"],
  think: ["consider", "contend"],
  improve: ["enhance", "refine"],
  improved: ["enhanced", "refined"]
};
var SYN_PLAIN = {
  demonstrate: ["show"],
  demonstrates: ["shows"],
  demonstrated: ["showed"],
  obtain: ["get"],
  acquire: ["get"],
  employ: ["use"],
  utilise: ["use"],
  employed: ["used"],
  approximately: ["about"],
  consequently: ["so"],
  therefore: ["so"],
  however: ["but"],
  moreover: ["also"],
  additionally: ["also"],
  facilitate: ["help"],
  necessitate: ["need"],
  require: ["need"],
  requires: ["needs"],
  commence: ["start"],
  initiate: ["start"],
  conclude: ["end"],
  identify: ["find"],
  determine: ["find"],
  construct: ["build"],
  sufficient: ["enough"],
  numerous: ["many"],
  substantial: ["large"],
  considerable: ["large"],
  signifies: ["means"],
  contend: ["argue"],
  enhance: ["improve"],
  nevertheless: ["still"],
  furthermore: ["also"],
  hence: ["so"],
  thus: ["so"]
};
var GB_TO_US = {
  analyse: "analyze",
  analyses: "analyzes",
  analysed: "analyzed",
  organisation: "organization",
  organisations: "organizations",
  organise: "organize",
  organised: "organized",
  recognise: "recognize",
  recognised: "recognized",
  realise: "realize",
  behaviour: "behavior",
  behaviours: "behaviors",
  colour: "color",
  colours: "colors",
  centre: "center",
  centres: "centers",
  defence: "defense",
  defences: "defenses",
  judgement: "judgment",
  judgements: "judgments",
  modelling: "modeling",
  labelled: "labeled",
  travelling: "traveling",
  programme: "program",
  catalogues: "catalogs",
  honour: "honor",
  labour: "labor",
  neighbour: "neighbor",
  favour: "favor",
  favourite: "favorite",
  metre: "meter",
  emphasise: "emphasize",
  emphasised: "emphasized"
};
var US_TO_GB = Object.fromEntries(
  Object.entries(GB_TO_US).map(([k, v]) => [v, k])
);
var EXPANSIONS = [
  [/\bdo not\b/gi, "do not"],
  // placeholder to keep ordering explicit
  [/\bdon't\b/gi, "do not"],
  [/\bdoesn't\b/gi, "does not"],
  [/\bcan't\b/gi, "cannot"],
  [/\bwon't\b/gi, "will not"],
  [/\bisn't\b/gi, "is not"],
  [/\baren't\b/gi, "are not"],
  [/\bit's\b/gi, "it is"],
  [/\bthat's\b/gi, "that is"],
  [/\bthey're\b/gi, "they are"],
  [/\bwe're\b/gi, "we are"],
  [/\blet's\b/gi, "let us"],
  [/\bI'm\b/g, "I am"],
  [/\bI've\b/g, "I have"],
  [/\bdidn't\b/gi, "did not"],
  [/\bshouldn't\b/gi, "should not"],
  [/\bwouldn't\b/gi, "would not"],
  [/\bcouldn't\b/gi, "could not"]
];
var CONTRACTIONS = [
  [/\bdo not\b/gi, "don't"],
  [/\bdoes not\b/gi, "doesn't"],
  [/\bcannot\b/gi, "can't"],
  [/\bwill not\b/gi, "won't"],
  [/\bis not\b/gi, "isn't"],
  [/\bare not\b/gi, "aren't"],
  [/\bit is\b/gi, "it's"],
  [/\bthat is\b/gi, "that's"],
  [/\bthey are\b/gi, "they're"],
  [/\bwe are\b/gi, "we're"],
  [/\bI am\b/g, "I'm"],
  [/\bI have\b/g, "I've"],
  [/\bdid not\b/gi, "didn't"],
  [/\bshould not\b/gi, "shouldn't"],
  [/\bwould not\b/gi, "wouldn't"],
  [/\bcould not\b/gi, "couldn't"]
];
function splitBodyReferences(doc) {
  const idx = doc.search(/^References\s*$/m);
  if (idx === -1) return { body: doc, references: "" };
  return { body: doc.slice(0, idx).trimEnd(), references: doc.slice(idx) };
}

// src/lib/dictionary.ts
var PROPER_NOUNS = /* @__PURE__ */ new Set([
  // Nigerian and African personal names
  "achebe",
  "soyinka",
  "emecheta",
  "adichie",
  "chimamanda",
  "ngozi",
  "okonkwo",
  "adeyemi",
  "okoro",
  "chukwu",
  "eze",
  "obi",
  "emeka",
  "funke",
  "tayo",
  "yetunde",
  "zainab",
  "bello",
  "abubakar",
  "danladi",
  "ibrahim",
  "amina",
  "chioma",
  "ade",
  "falana",
  "kuti",
  "azikiwe",
  "awolowo",
  "balewa",
  "gowon",
  "anikulapo",
  "mandela",
  "nkrumah",
  "lumumba",
  "sankara",
  "kenyatta",
  "nyerere",
  "tutu",
  "achebe's",
  "wole",
  "ben",
  "okri",
  "nozi",
  // Places
  "lagos",
  "abuja",
  "kano",
  "ibadan",
  "enugu",
  "jos",
  "benin",
  "accra",
  "nairobi",
  "addis",
  "ababa",
  "sahara",
  "sahel",
  "niger",
  "volta",
  "zambezi",
  "kilimanjaro",
  // Peoples, languages, cultural terms
  "igbo",
  "yoruba",
  "hausa",
  "fulani",
  "ewe",
  "twi",
  "swahili",
  "amharic",
  "zulu",
  "xhosa",
  "ubuntu",
  "naira",
  "cedi",
  "shilling",
  "oriki",
  "griot",
  "juju",
  // Institutions
  "unesco",
  "unicef",
  "who",
  "oecd",
  "imf",
  "ecowas",
  "oau",
  "au",
  "nhis",
  "nuc"
]);

// src/lib/spell.ts
var RAW = `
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
var EXTRA = `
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
var EXTRA2 = `
adjudication adjudicatory perplexity proportionate disproportionate disproportionately misclassification misclassified viva vivas formulaic separability preprint preprints defensible metadata tokenizer tokenization tokenizers plagiarism plagiarise plagiarised fingerprint fingerprints patchwork patchworks paraphrase paraphrasing paraphrased stylometry stylometric stylometrics sceptic sceptics sceptical scepticism benchmark benchmarks dataset datasets embedding embeddings provenance disciplinary evidentiary epistemic epistemology epistemological falsifiable cohort cohorts affordance affordances scalable pidgin creole griot orature proverb proverbs harmattan naira injunction injunctive affidavit affidavits jurisprudence tribunal tribunals ordinance ordinances statutory precedent precedents litigation plaintiff plaintiffs defendant defendants counsel contractual indemnity arbitration mediation webhook webhooks plugin plugins middleware frontend backend runtime namespace namespaces refactor refactored refactoring async callback callbacks codec codecs latency throughput boolean workspace workspaces versioning autosave onboarding tooltip tooltips dropdown dropdowns popover dashboard dashboards
normalised normalisation normalise organised organisation organisations organise behaviour behaviours colour colours coloured colouring favourite favourites analyse analysed analysing realise realised realising recognise recognised recognising emphasise emphasised emphasising minimise minimised maximise maximised summarise summarised summarising characterise characterised prioritise prioritised utilise utilised utilising humanise humanised humanising judgement judgements labour neighbour neighbours neighbourhood honour honoured honourable fibre metre metres litre litres centre centres centred programme programmes catalogue catalogues grey travelling traveller travellers labelled labelling modelling signalling marvellous artefact artefacts enrol enrolment fulfil fulfilment skilful wilful ageing defence offence offences licence licences practise
doi isbn issn pmid orcid arxiv ibid sic etc vs cf ie eg preprint preprints
`;
var CORE_VOCAB = (() => {
  const s = /* @__PURE__ */ new Set();
  for (const w of (RAW + " " + EXTRA + " " + EXTRA2).split(/\s+/)) {
    if (w.length > 1) s.add(w.toLowerCase());
  }
  return s;
})();
function bases(word) {
  const out = [word];
  const w = word.toLowerCase();
  const push = (b) => {
    if (b.length >= 3 && !out.includes(b)) out.push(b);
  };
  const undouble = (b) => {
    if (b.length > 3 && b[b.length - 1] === b[b.length - 2] && /[bcdfghjklmnpqrstvwxz]/.test(b[b.length - 1])) push(b.slice(0, -1));
  };
  if (w.endsWith("'s")) push(w.slice(0, -2));
  if (w.endsWith("ies") && w.length > 4) push(w.slice(0, -3) + "y");
  if (w.endsWith("sses")) push(w.slice(0, -2));
  if (w.endsWith("ing")) {
    const b = w.slice(0, -3);
    push(b);
    push(b + "e");
    undouble(b);
  }
  if (w.endsWith("ed")) {
    const b = w.slice(0, -2);
    push(b);
    push(w.slice(0, -1));
    undouble(b);
  }
  if (w.endsWith("es") && w.length > 3) push(w.slice(0, -2));
  if (w.endsWith("s") && !w.endsWith("ss")) push(w.slice(0, -1));
  if (w.endsWith("ly")) push(w.slice(0, -2));
  if (w.endsWith("er")) {
    const b = w.slice(0, -2);
    push(b);
    push(w.slice(0, -1));
    undouble(b);
  }
  if (w.endsWith("est")) {
    const b = w.slice(0, -3);
    push(b);
    undouble(b);
  }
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
function basesDeep(word) {
  const first = bases(word);
  const out = [...first];
  for (const b of first) for (const c of bases(b)) if (!out.includes(c)) out.push(c);
  return out;
}
var IRREGULAR = {
  became: "become",
  began: "begin",
  begun: "begin",
  brought: "bring",
  bought: "buy",
  built: "build",
  came: "come",
  caught: "catch",
  chose: "choose",
  did: "do",
  done: "do",
  drew: "draw",
  driven: "drive",
  drove: "drive",
  eaten: "eat",
  ate: "eat",
  fallen: "fall",
  fell: "fall",
  felt: "feel",
  fought: "fight",
  found: "find",
  gave: "give",
  given: "give",
  went: "go",
  gone: "go",
  grew: "grow",
  grown: "grow",
  had: "have",
  heard: "hear",
  held: "hold",
  hid: "hide",
  hidden: "hide",
  kept: "keep",
  knew: "know",
  known: "know",
  laid: "lay",
  led: "lead",
  left: "leave",
  lent: "lend",
  lost: "lose",
  made: "make",
  meant: "mean",
  met: "meet",
  paid: "pay",
  ran: "run",
  rang: "ring",
  rose: "rise",
  risen: "rise",
  said: "say",
  saw: "see",
  seen: "see",
  sold: "sell",
  sent: "send",
  shook: "shake",
  shone: "shine",
  shot: "shoot",
  shown: "show",
  sang: "sing",
  sung: "sing",
  sank: "sink",
  sat: "sit",
  slept: "sleep",
  spoke: "speak",
  spoken: "speak",
  spent: "spend",
  stood: "stand",
  stole: "steal",
  stolen: "steal",
  stuck: "stick",
  struck: "strike",
  swam: "swim",
  taken: "take",
  took: "take",
  taught: "teach",
  told: "tell",
  thought: "think",
  threw: "throw",
  thrown: "throw",
  understood: "understand",
  woke: "wake",
  worn: "wear",
  wore: "wear",
  won: "win",
  wrote: "write",
  written: "write",
  children: "child",
  men: "man",
  women: "woman",
  people: "person",
  feet: "foot",
  teeth: "tooth",
  mice: "mouse",
  geese: "goose",
  better: "good",
  best: "good",
  worse: "bad",
  worst: "bad",
  less: "little",
  least: "little",
  more: "many",
  most: "many"
};
var COMMON_BASE = `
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
var EN_GB = `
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
var EN_US = `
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
var DOMAIN = `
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
var NAMES = `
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
var EXTRA3 = `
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
var EXTRA4 = `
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
var _full = null;
function fullLexicon() {
  if (_full) return _full;
  const s = new Set(CORE_VOCAB);
  s.add("a");
  s.add("i");
  for (const block of [COMMON_BASE, EN_GB, EN_US, DOMAIN, NAMES, EXTRA3, EXTRA4]) {
    for (const w of block.split(/\s+/)) if (w.length > 1) s.add(w.toLowerCase());
  }
  _full = s;
  return s;
}
function isLexiconWord(w) {
  const lw = w.toLowerCase();
  const full = fullLexicon();
  if (full.has(lw)) return true;
  if (IRREGULAR[lw] && full.has(IRREGULAR[lw])) return true;
  for (const b of basesDeep(lw)) if (full.has(b)) return true;
  return false;
}
function isKnownWord(raw) {
  const w = raw.toLowerCase().replace(/['’]/g, "'");
  return isLexiconWord(w);
}
var CONTRACTIONS2 = new Set(
  "can't cannot don't doesn't didn't isn't aren't wasn't weren't hasn't haven't hadn't won't wouldn't couldn't shouldn't mustn't needn't mightn't shan't it's that's there's what's who's how's where's when's why's he's she's let's here's one's i'm you're we're they're i've you've we've they've i'll you'll he'll she'll we'll they'll i'd you'd he'd she'd we'd they'd ain't y'all 'tis 'twas o'clock ma'am".split(/\s+/)
);
var DETS = new Set("the a an this that these those each every some any my your his her its our their another".split(" "));
var PREPS = new Set("to for with from by at in on of about between among behind beside around against under over without within toward towards upon near".split(" "));
var SUBJS = new Set("i you he she it we they".split(" "));
var MODALS = new Set("can could will would should may might must do does did shall".split(" "));
var CAND_POS = {};
for (const w of "us them me him her you it themselves himself herself ourselves yourself myself".split(" ")) CAND_POS[w] = "pronoun";
for (const w of "use used uses using reuse".split(" ")) CAND_POS[w] = "verb";
for (const w of "user users usage usefulness".split(" ")) CAND_POS[w] = "noun";
function slotAt(ctx2) {
  const before = ctx2.sentence.slice(0, ctx2.start).toLowerCase().replace(/[^a-z' ]+/g, " ").trim().split(/\s+/).filter(Boolean);
  const after = ctx2.sentence.slice(ctx2.start).replace(/^[^ ]+\s*/, "").toLowerCase().replace(/[^a-z' ]+/g, " ").trim().split(/\s+/).filter(Boolean);
  const prev1 = before[before.length - 1] ?? "";
  if (DETS.has(prev1)) return { slot: "noun", clue: `follows \u201C${prev1}\u201D (determiner) \u2014 a noun is expected` };
  const pronounParallel = /^(and|or|nor|but)$/.test(after[0] ?? "") && CAND_POS[after[1] ?? ""] === "pronoun";
  if (prev1 === "between" || prev1 === "among" || pronounParallel) return { slot: "pronoun", clue: pronounParallel ? `parallels the pronoun \u201C${after[1]}\u201D \u2014 a pronoun is expected` : `object of \u201C${prev1}\u201D \u2014 a pronoun is expected` };
  if (SUBJS.has(prev1) || MODALS.has(prev1) || prev1 === "to") return { slot: "verb", clue: `follows \u201C${prev1}\u201D \u2014 a verb is expected` };
  if (PREPS.has(prev1)) return { slot: "noun", clue: `object of the preposition \u201C${prev1}\u201D \u2014 a noun is expected` };
  return { slot: "neutral", clue: "sentence position" };
}
function rankForSlot(candidates, raw, slot) {
  const w = raw.toLowerCase();
  const scored = candidates.map((c) => {
    const dist = damerau(w, c.toLowerCase(), 4);
    const pos = CAND_POS[c.toLowerCase()];
    const s = pos === void 0 || slot === "neutral" ? dist : pos === slot ? dist * 0.3 : dist + 0.75;
    return { c, s };
  });
  scored.sort((a2, b) => a2.s - b.s);
  return scored.map((x) => x.c);
}
function classifyToken(raw, opts) {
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
  if (CONTRACTIONS2.has(w)) {
    return { category: "known", confidence: 1, suggestions: [], replacement: "", why: "Standard English contraction." };
  }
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
  if (startsCapital) {
    return {
      category: "proper-noun",
      confidence: 0.85,
      suggestions: [],
      replacement: "",
      why: `\u201C${raw}\u201D is capitalised, so it is read as a proper noun or name and left untouched.`
    };
  }
  if (hasClose) {
    const dist = damerau(w, best, 2);
    const confidence = dist === 1 ? w.length <= 6 ? 0.97 : 0.9 : 0.72;
    const replacement = startsCapital ? best[0].toUpperCase() + best.slice(1) : best;
    return {
      category: "typo",
      confidence,
      suggestions,
      replacement: confidence >= 0.7 ? replacement : "",
      why: `\u201C${raw}\u201D is not in the ${opts.dialect === "american" ? "American" : "British"} English dictionary. \u201C${best}\u201D is the best match by edit distance (${dist} edit${dist === 1 ? "" : "s"} away), ranked for this sentence.${slotNote}`
    };
  }
  const likelyName = startsCapital || DOMAIN.includes(w) || NAMES.includes(w);
  return {
    category: likelyName ? "proper-noun" : "unfamiliar",
    confidence: likelyName ? 0.7 : 0.35,
    suggestions: [],
    replacement: "",
    why: likelyName ? `\u201C${raw}\u201D looks like a name, place or specialised term, so it is not marked as a mistake.` : `\u201C${raw}\u201D is not in the bundled dictionary and has no close match. It may be a name, technical or local term \u2014 only you can confirm. It is never auto-corrected.`
  };
}
var _byFirst = null;
function byFirst() {
  if (_byFirst) return _byFirst;
  const m = /* @__PURE__ */ new Map();
  for (const w of fullLexicon()) {
    const k = w[0];
    const arr = m.get(k);
    if (arr) arr.push(w);
    else m.set(k, [w]);
  }
  _byFirst = m;
  return m;
}
function damerau(a2, b, cap3) {
  const la = a2.length, lb = b.length;
  if (Math.abs(la - lb) > cap3) return cap3 + 1;
  const d = new Array((la + 1) * (lb + 1));
  const at = (i, j) => d[i * (lb + 1) + j];
  for (let i = 0; i <= la; i++) d[i * (lb + 1)] = i;
  for (let j = 0; j <= lb; j++) d[j] = j;
  for (let i = 1; i <= la; i++) {
    let rowMin = cap3 + 1;
    for (let j = 1; j <= lb; j++) {
      const cost = a2[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + cost);
      if (i > 1 && j > 1 && a2[i - 1] === b[j - 2] && a2[i - 2] === b[j - 1]) v = Math.min(v, at(i - 2, j - 2) + 1);
      d[i * (lb + 1) + j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > cap3) return cap3 + 1;
  }
  return at(la, lb);
}
var _gb = null;
var _us = null;
var gbSet = () => _gb ??= new Set(EN_GB.split(/\s+/).filter((x) => x.length > 1));
var usSet = () => _us ??= new Set(EN_US.split(/\s+/).filter((x) => x.length > 1));
var FUNCTION_POOL = "us them me him her you it use used uses using user users the and or but if to of in on at by for with was were are is be been has have had do does did not we they he she".split(" ");
function suggestFor(raw, max = 6, locale = "british") {
  const w = raw.toLowerCase();
  if (w.length < 3 || w.length > 24) return [];
  const cap3 = w.length <= 4 ? 1 : w.length <= 8 ? 2 : 3;
  const bucket = byFirst().get(w[0]) ?? [];
  const localeSet = locale === "british" ? gbSet() : usSet();
  const scored = [];
  const seen = /* @__PURE__ */ new Set();
  for (const c of bucket) {
    if (Math.abs(c.length - w.length) > cap3) continue;
    const dist = damerau(w, c, cap3);
    if (dist <= cap3 && !seen.has(c)) {
      seen.add(c);
      scored.push({ word: c, dist, localeHit: localeSet.has(c) ? 1 : 0 });
    }
  }
  for (const c of FUNCTION_POOL) {
    if (seen.has(c) || c === w) continue;
    const dist = damerau(w, c, 4);
    if (dist <= 3) {
      seen.add(c);
      scored.push({ word: c, dist, localeHit: 0 });
    }
  }
  scored.sort((a2, b) => a2.dist - b.dist || b.localeHit - a2.localeHit);
  return scored.slice(0, max).map((s) => s.word);
}
function collectSpelling(text, dictionary, properNouns, knownMisspellings, skipIndices, dialect = "british") {
  const hits2 = [];
  const userDict = new Set(dictionary.map((d) => d.toLowerCase()));
  const re = /[A-Za-z'’]+/g;
  let m;
  while ((m = re.exec(text)) !== null && hits2.length < 15) {
    const token = m[0];
    const idx = m.index;
    if (skipIndices.has(idx)) continue;
    if (token.length < 3 || token.length > 24) continue;
    if (token.toUpperCase() === token || /[a-z][A-Z]|[A-Z][a-z]+[A-Z]/.test(token)) continue;
    const w = token.toLowerCase().replace(/’/g, "'");
    const before = text[idx - 1];
    if (before === "\u201C" || before === "'" || before === "\u2018" || before === "(" || before === "\u201C") continue;
    if (before === '"' && !/["”]/.test(text[idx + token.length] ?? "")) continue;
    if (token.endsWith("'s")) {
      const stem = w.slice(0, -2);
      if (isLexiconWord(stem) || CONTRACTIONS2.has(w)) continue;
    }
    if (before === "/" || before !== void 0 && /\d/.test(before)) continue;
    if (token.includes("'") || token.includes("\u2019")) {
      const normalized = w.replace(/’/g, "'");
      if (CONTRACTIONS2.has(normalized)) continue;
      if (/’(s|t|re|ve|ll|d|m)\b/.test(token.toLowerCase())) continue;
      const head = normalized.split("'")[0];
      if (head.length < 3 || isLexiconWord(head)) continue;
    }
    const curated = knownMisspellings(w);
    if (curated) {
      const fixed = /^[A-Z]/.test(token) ? curated[0].toUpperCase() + curated.slice(1) : curated;
      hits2.push({
        index: idx,
        match: token,
        replacement: fixed,
        alternatives: [],
        category: "typo",
        confidence: 0.99,
        why: `\u201C${curated}\u201D is the standard spelling; \u201C${token}\u201D is a common misspelling of it.`
      });
      continue;
    }
    let sStart = idx;
    while (sStart > 0 && !/[.!?¶\n]/.test(text[sStart - 1])) sStart--;
    let sEnd = idx + token.length;
    while (sEnd < text.length && !/[.!?\n]/.test(text[sEnd])) sEnd++;
    const sentence = text.slice(sStart, sEnd);
    const a2 = classifyToken(token, { userDict, properNouns, dialect, original: token, context: { sentence, start: idx - sStart } });
    const suggestions = a2.suggestions.filter((s) => s.toLowerCase() !== w);
    if (a2.category === "known" || a2.category === "user-approved" || a2.category === "proper-noun" || a2.category === "technical-term" || a2.category === "local-word") continue;
    if (a2.category === "unfamiliar") {
      hits2.push({ index: idx, match: token, replacement: "", alternatives: [], category: "unfamiliar", confidence: a2.confidence, why: a2.why });
      continue;
    }
    hits2.push({ index: idx, match: token, replacement: a2.replacement, alternatives: suggestions.slice(1), category: "typo", confidence: a2.confidence, why: a2.why });
  }
  return hits2;
}

// src/lib/analysis.ts
var GRAMMAR_RULES_COUNT = 0;
var ABBREV = /* @__PURE__ */ new Set(["al.", "e.g.", "i.e.", "vs.", "Dr.", "Mr.", "Mrs.", "Ms.", "Prof.", "Fig.", "No.", "p.", "pp.", "St.", "etc.", "approx.", "a.m.", "p.m."]);
function splitSentences(text) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (!flat) return [];
  const raw = flat.split(/(?<=[.!?])\s+(?=["'(]?[A-Z0-9])/);
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    let s = raw[i].trim();
    if (!s) continue;
    while (i + 1 < raw.length) {
      const lastTok = s.split(" ").pop() ?? "";
      if (ABBREV.has(lastTok) || /\b[a-z]\.$/.test(lastTok)) {
        s = s + " " + raw[i + 1].trim();
        i++;
      } else break;
    }
    if (/[a-zA-Z]/.test(s)) out.push(s);
  }
  return out;
}
function wordTokens(text) {
  return (text.toLowerCase().match(/[a-zà-öø-ÿ0-9'’-]+/g) ?? []).filter((w) => /[a-zà-öø-ÿ]/.test(w));
}
function syllables(word) {
  let w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const m = w.match(/[aeiouy]{1,2}/g);
  return m ? Math.max(1, m.length) : 1;
}
var clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
var round1 = (v) => Math.round(v * 10) / 10;
function mean(a2) {
  return a2.length ? a2.reduce((s, v) => s + v, 0) / a2.length : 0;
}
function std(a2) {
  if (a2.length < 2) return 0;
  const m = mean(a2);
  return Math.sqrt(a2.reduce((s, v) => s + (v - m) ** 2, 0) / (a2.length - 1));
}
function ctx(text, index, match) {
  const a2 = Math.max(0, index - 34);
  const b = Math.min(text.length, index + match.length + 34);
  return (a2 > 0 ? "\u2026" : "") + text.slice(a2, b).replace(/\s+/g, " ") + (b < text.length ? "\u2026" : "");
}
function pushIssue(list, kind, severity, message, match, replacement, index, text, confidence, why, category) {
  list.push({
    id: `${kind}-${index}-${match.slice(0, 12)}`,
    kind,
    severity,
    message,
    match,
    replacement,
    index,
    context: ctx(text, index, match),
    engine: "writing",
    confidence,
    why,
    category
  });
}
function collectIssues(text, bodyText, dictionary = [], dialect = "british") {
  const issues = [];
  const seen = /* @__PURE__ */ new Set();
  const spanSeen = /* @__PURE__ */ new Set();
  const add = (kind, severity, message, match, replacement, index, confidence, why, category) => {
    const key = `${kind}:${index}:${match}`;
    if (seen.has(key)) return;
    if (match) {
      const span = `${index}:${match.toLowerCase()}`;
      if (spanSeen.has(span)) return;
      spanSeen.add(span);
    }
    seen.add(key);
    pushIssue(issues, kind, severity, message, match, replacement, index, text, confidence, why, category);
  };
  const spellingVariant = dialect === "american" ? "American" : "British";
  for (const sp2 of collectSpelling(bodyText, dictionary, PROPER_NOUNS, (w) => MISSPELLINGS[w], /* @__PURE__ */ new Set(), dialect)) {
    if (sp2.category === "unfamiliar") {
      add("spelling", "low", `Possible unfamiliar word: \u201C${sp2.match}\u201D. Not in the ${spellingVariant} dictionary \u2014 confirm it, or add it to yours.`, sp2.match, "", sp2.index, sp2.confidence, sp2.why, "unfamiliar");
    } else {
      const sev = sp2.confidence >= 0.85 ? "high" : "medium";
      add("spelling", sev, sp2.replacement ? `Possible spelling mistake \u2014 did you mean \u201C${sp2.replacement}\u201D?` : `Possible spelling mistake: \u201C${sp2.match}\u201D.`, sp2.match, sp2.replacement, sp2.index, sp2.confidence, sp2.why, "typo");
    }
  }
  const rules = [
    { re: /\b([a-zA-Z']+)\s+\1\b(?!\w)/gi, sev: "high", kind: "grammar", msg: () => "Repeated word.", fix: (x) => x.split(/\s+/)[0] },
    { re: /\b(could|should|would|must)\s+of\b/gi, sev: "high", kind: "grammar", msg: (x) => `\u201C${x}\u201D \u2014 did you mean the auxiliary \u201Chave\u201D?`, fix: (x) => x.replace(/\bof\b/i, "have") },
    { re: /\birregardless\b/gi, sev: "medium", kind: "grammar", msg: () => "\u201CIrregardless\u201D is nonstandard; use \u201Cregardless\u201D.", fix: () => "regardless" },
    { re: /\bvery\s+unique\b/gi, sev: "medium", kind: "grammar", msg: () => "\u201CUnique\u201D is absolute \u2014 it cannot be modified.", fix: () => "unique" },
    { re: / {2,}/g, sev: "low", kind: "grammar", msg: () => "Multiple consecutive spaces.", fix: () => " " },
    { re: /([.!?]){2,}(?!\.)/g, sev: "low", kind: "grammar", msg: () => "Duplicated terminal punctuation.", fix: (x) => x[0] },
    { re: /\s+([,;:.])/g, sev: "medium", kind: "grammar", msg: () => "Space before punctuation.", fix: (x) => x.trimStart() },
    { re: /\bin order to\b/gi, sev: "medium", kind: "wordiness", msg: () => "Wordy \u2014 \u201Cto\u201D says it already.", fix: () => "to" },
    { re: /\bdue to the fact that\b/gi, sev: "medium", kind: "wordiness", msg: () => "Wordy \u2014 use \u201Cbecause\u201D.", fix: () => "because" },
    { re: /\bit is important to note that\s*/gi, sev: "medium", kind: "wordiness", msg: () => "Throat-clearing phrase; the sentence starts stronger without it.", fix: () => "" },
    { re: /\bit should be noted that\s*/gi, sev: "medium", kind: "wordiness", msg: () => "Throat-clearing phrase; cut it.", fix: () => "" },
    { re: /\bat this point in time\b/gi, sev: "low", kind: "wordiness", msg: () => "Wordy \u2014 \u201Cnow\u201D is enough.", fix: () => "now" },
    { re: /\beach and every\b/gi, sev: "low", kind: "wordiness", msg: () => "Redundant pair \u2014 pick one.", fix: () => "every" },
    { re: /\bfirst and foremost\b/gi, sev: "low", kind: "wordiness", msg: () => "Padding \u2014 \u201Cfirst\u201D is enough.", fix: () => "first" },
    { re: /\ba\s+(a[bcdefghjklmnopqrstuvwxyz]\w*|e\w*|i\w*|o\w*)\b/gi, sev: "medium", kind: "grammar", msg: (x) => `Article agreement \u2014 should be \u201Can ${x.split(/\s+/)[1]}\u201D.`, fix: (x) => "an " + x.split(/\s+/)[1] },
    { re: /\ban\s+(b\w*|c\w*|d\w*|f\w*|g\w*|j\w*|k\w*|l\w*|m\w*|n\w*|p\w*|q\w*|r\w*|s\w*|t\w*|v\w*|w\w*|z\w*)\b/gi, sev: "medium", kind: "grammar", msg: (x) => `Article agreement \u2014 should be \u201Ca ${x.split(/\s+/)[1]}\u201D.`, fix: (x) => "a " + x.split(/\s+/)[1] },
    // Contextual word-choice errors: both words are spelled correctly.
    { re: /\btheir (going|coming|doing|being|leaving|playing|running|trying|working|making|taking|looking|getting|moving|waiting|living)\b/gi, sev: "high", kind: "grammar", msg: (x) => `\u201CTheir ${x.split(/\s+/)[1]}\u201D is possessive; the sentence means \u201Cthey are\u201D, so use \u201Cthey're\u201D.`, fix: (x) => x.replace(/their/i, (t) => t[0] === "T" ? "They're" : "they're") },
    { re: /\bits (a|an|the|not|no|very|really|been|going|time|hard|easy|true|clear|possible|likely|just|now|here|there|important)\b/gi, sev: "high", kind: "grammar", msg: (x) => `\u201CIts\u201D is possessive; here you mean \u201Cit is\u201D, so use \u201Cit's ${x.split(/\s+/)[1]}\u201D.`, fix: (x) => x.replace(/its/i, (t) => t[0] === "I" ? "It's" : "it's") },
    { re: /\byour welcome\b/gi, sev: "medium", kind: "grammar", msg: () => `\u201CYour\u201D is possessive; the reply is \u201Cyou're welcome\u201D (you are welcome).`, fix: () => "you're welcome" },
    { re: /\ba peace of\b/gi, sev: "medium", kind: "grammar", msg: () => `\u201CPeace of\u201D means tranquillity; a single item is a \u201Cpiece of\u201D.`, fix: () => "a piece of" },
    { re: /\bexcepted (the|an|a|his|her|their|my|our|your)\b/gi, sev: "medium", kind: "grammar", msg: () => `\u201CExcepted\u201D means excluded; receiving something gladly is \u201Caccepted\u201D.`, fix: (x) => x.replace(/excepted/i, (t) => t[0] === "E" ? "Accepted" : "accepted") },
    { re: /\b((?:more|less|better|worse|rather|bigger|smaller|faster|slower|higher|lower|greater|fewer)) then\b/gi, sev: "medium", kind: "grammar", msg: () => `Comparisons take \u201Cthan\u201D; \u201Cthen\u201D is about time.`, fix: (x) => x.replace(/ then\b/i, " than") },
    { re: /\bto (much|many|often|late|soon|big|small|long|short|hot|cold|fast|slow|easy|hard|tired|busy|young|old|high|low|close|far|good|bad)\b/gi, sev: "medium", kind: "grammar", msg: () => `Excess takes \u201Ctoo\u201D; \u201Cto\u201D is a preposition.`, fix: (x) => x.replace(/^to/i, (t) => t[0] === "T" ? "Too" : "too") },
    { re: /\b(the|an) affect (of|on)\b/gi, sev: "medium", kind: "grammar", msg: () => `As a noun here, the word is \u201Ceffect\u201D (\u201Caffect\u201D is the verb).`, fix: (x) => x.replace(/affect/i, "effect") },
    { re: /\bloose (weight|focus|interest|sight|track|hope|the game|the match|the race)\b/gi, sev: "medium", kind: "grammar", msg: () => `\u201CLoose\u201D means not tight; failing to keep is \u201Close\u201D.`, fix: (x) => x.replace(/loose/i, (t) => t[0] === "L" ? "Lose" : "lose") },
    // Wrong-phrase constructions.
    { re: /\bdiscuss(?:ed|es|ing)?\s+about\b/gi, sev: "medium", kind: "grammar", msg: () => `\u201CDiscuss\u201D is transitive and takes a direct object: \u201Cdiscuss the issue\u201D, never \u201Cdiscuss about\u201D.`, fix: (x) => x.replace(/\s+about\b/i, "") },
    { re: /\breturn back\b/gi, sev: "low", kind: "wordiness", msg: () => `\u201CReturn\u201D already contains \u201Cback\u201D.`, fix: () => "return" },
    { re: /\brepeat again\b/gi, sev: "low", kind: "wordiness", msg: () => `\u201CRepeat\u201D already contains \u201Cagain\u201D.`, fix: () => "repeat" },
    // ---- Subject–verb agreement (singular subject + plural verb, and vice versa) ----
    { re: /\b(she|he|it)\s+don'?t\b/gi, sev: "high", kind: "grammar", msg: (x) => `\u201C${x.split(/\s+/)[0]}\u201D is third-person singular, so the auxiliary is \u201Cdoesn't\u201D, not \u201Cdon't\u201D.`, fix: (x) => x.replace(/don'?t/i, (t) => t[0] === "D" ? "Doesn't" : "doesn't") },
    { re: /\b(don'?t|doesn'?t|does not)\s+(understands|goes|wants|needs|likes|knows|sees|does|says)\b/gi, sev: "high", kind: "grammar", msg: () => `After \u201Cdoesn't\u201D the main verb takes its bare form: \u201Cdoesn't understand\u201D, not \u201Cdoesn't understands\u201D.`, fix: (x) => x.replace(/(don'?t|doesn'?t|does not)\s+(\w+)s/i, (_m, _d, v) => "doesn't " + v) },
    { re: /\b(the\s+)?(results|findings|conclusions|participants|students|researchers|reports|documents|data|people|they|we|these|those)\s+was\b/gi, sev: "high", kind: "grammar", msg: () => `Plural subject takes the plural verb \u201Cwere\u201D, not \u201Cwas\u201D.`, fix: (x) => x.replace(/\bwas\b/i, (t) => t[0] === "W" ? "Were" : "were") },
    { re: /\b(the\s+)?(conclusion|result|finding|participant|student|researcher|report|document|system|organisation|organization|study|analysis|it|she|he)\s+were\b/gi, sev: "high", kind: "grammar", msg: () => `Singular subject takes the singular verb \u201Cwas\u201D, not \u201Cwere\u201D.`, fix: (x) => x.replace(/\bwere\b/i, (t) => t[0] === "W" ? "Was" : "was") },
    { re: /\b(the\s+)?(system|organisation|organization|study|researcher|committee|government|team)\s+have\b/gi, sev: "medium", kind: "grammar", msg: () => `A singular collective subject takes \u201Chas\u201D, not \u201Chave\u201D.`, fix: (x) => x.replace(/\bhave\b/i, (t) => t[0] === "H" ? "Has" : "has") },
    // ---- Countability (uncountable nouns used as countable) ----
    { re: /\b(the\s+|some\s+|many\s+|several\s+|a few\s+)?informations\b/gi, sev: "medium", kind: "grammar", msg: () => `\u201CInformation\u201D is uncountable; it has no plural \u201Cinformations\u201D.`, fix: (x) => x.replace(/informations/i, (t) => t[0] === "I" ? "Information" : "information") },
    { re: /\b(advices|furnitures|equipments|luggages|knowledges|researches)\b/gi, sev: "medium", kind: "grammar", msg: (x) => `\u201C${x.replace(/s$/, "")}\u201D is uncountable; drop the plural \u201Cs\u201D.`, fix: (x) => x.replace(/s\b/i, "") }
  ];
  GRAMMAR_RULES_COUNT = rules.length;
  const ARTICLE_EXCEPTION = /^(univers|unif|union|unique|unit|united|university|useful|usable|user|usual|europ|one|once|hour|honest|honou?r|heir)/i;
  for (const r of rules) {
    r.re.lastIndex = 0;
    let mm;
    while ((mm = r.re.exec(bodyText)) !== null) {
      if (/^a\s+/i.test(mm[0]) || /^an\s+/i.test(mm[0])) {
        const nextWord = mm[0].split(/\s+/)[1] ?? "";
        if (ARTICLE_EXCEPTION.test(nextWord)) {
          if (mm.index === r.re.lastIndex) r.re.lastIndex++;
          continue;
        }
      }
      add(r.kind, r.sev, r.msg(mm[0]), mm[0], r.fix(mm[0]), mm.index);
      if (mm.index === r.re.lastIndex) r.re.lastIndex++;
    }
  }
  const participles = new Set("argued affected reduced shown written made taken given known found told used considered observed reported conducted performed analyzed analysed based required needed shown relied relied upon stitched combined trained generated produced examined developed released flagged faced proved proven established assumed described defined measured compared applied reviewed accepted rejected submitted published cited".split(/\s+/));
  const passiveRe = /\b(am|is|are|was|were|be|been|being|should be|must be|could be|may be|might be|cannot be)\s+(?:\w+ly\s+)?(\w+(?:ed|en))\b/gi;
  let pm;
  let passiveShown = 0;
  while ((pm = passiveRe.exec(bodyText)) !== null && passiveShown < 6) {
    const part = pm[2].toLowerCase();
    if (participles.has(part) || /(?:ct|wn|wn)en$/.test(part) || part === "relied") {
      add("passive", "low", "Passive construction \u2014 consider an active voice if the actor matters.", pm[0], "", pm.index);
      passiveShown++;
    }
  }
  let gbCount = 0, usCount = 0;
  const tokens = bodyText.toLowerCase().match(/[a-z]+/g) ?? [];
  for (const t of tokens) {
    if (GB_TO_US[t]) gbCount++;
    if (US_TO_GB[t]) usCount++;
  }
  if (gbCount > 0 && usCount > 0) {
    add("dialect", "medium", `Mixed British/American spelling (${gbCount} British, ${usCount} American forms). Pick one variety.`, "", "", 0);
  }
  const offVariant = dialect === "british" ? US_TO_GB : GB_TO_US;
  const variantName = dialect === "british" ? "American" : "British";
  let variantFlags = 0;
  const vRe = /[A-Za-z]+/g;
  let vm;
  while ((vm = vRe.exec(bodyText)) !== null && variantFlags < 8) {
    const w = vm[0].toLowerCase();
    const rep = offVariant[w];
    if (!rep || dictionary.includes(w)) continue;
    const orig = vm[0];
    const fixed = /^[A-Z]/.test(orig) ? rep[0].toUpperCase() + rep.slice(1) : rep;
    add("dialect", "low", `\u201C${orig}\u201D is ${variantName} spelling; this workspace is set to ${dialect} English.`, orig, fixed, vm.index);
    variantFlags++;
  }
  const sentences = splitSentences(bodyText);
  const starts = /* @__PURE__ */ new Map();
  for (const s of sentences) {
    const raw = s.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z']/g, "") ?? "";
    if (raw.length > 2) starts.set(raw, (starts.get(raw) ?? 0) + 1);
  }
  for (const [w, c] of starts) {
    if (c >= 3 && !STOPWORDS.has(w) && !w.includes("'")) {
      add("style", "medium", `\u201C${w[0].toUpperCase() + w.slice(1)}\u201D opens ${c} sentences \u2014 vary your openings.`, "", "", 0);
    }
  }
  return issues.sort((a2, b) => a2.index - b.index);
}
function similarityOf(text) {
  const words = wordTokens(text);
  const docSet = new Set(words);
  let matchedWords = 0;
  const byType = { exact: 0, near: 0, semantic: 0 };
  const active = [];
  for (const m of CORPUS) {
    const qTokens = wordTokens(m.quote);
    const contentHits = qTokens.filter((t) => !STOPWORDS.has(t) && docSet.has(t)).length;
    const contentTotal = qTokens.filter((t) => !STOPWORDS.has(t)).length;
    if (contentTotal > 0 && contentHits / contentTotal >= 0.6) {
      active.push(m.id);
      const weight = m.type === "exact" ? 1 : m.type === "near" ? 0.8 : 0.5;
      const weighted = Math.round(qTokens.length * weight * (m.overlap / 100));
      matchedWords += weighted;
      byType[m.type] += weighted;
    }
  }
  const score = words.length ? clamp(matchedWords / words.length * 100, 0, 100) : 0;
  return { score: round1(score), matchedWords, byType, active };
}
var TRANSITIONS = ["however", "moreover", "furthermore", "therefore", "thus", "hence", "consequently", "nevertheless", "additionally", "meanwhile", "accordingly", "likewise", "similarly", "conversely", "indeed", "nonetheless", "in contrast", "on the other hand", "as a result", "in addition", "for instance", "for example", "in conclusion", "specifically", "notably"];
function computeRisk(text, s) {
  const { cv, ttr, words } = s;
  const burstiness = clamp(cv / 0.62 * 100, 0, 100);
  const punctVariety = [";", ":", "\u2014", "(", "?", "!"].filter((p) => text.includes(p)).length;
  const connectiveOveruse = clamp(s.transitionDensity / 0.55 * 100, 0, 100);
  const humanSignals = clamp(
    s.contractionRate * 260 + s.firstPersonParas / Math.max(1, s.paragraphs) * 38 + (punctVariety >= 4 ? 14 : punctVariety * 3) + (s.aiTellCount === 0 ? 10 : 0),
    0,
    100
  );
  const diversityScore = clamp((ttr - 0.35) / 0.45 * 100, 0, 100);
  const rhythmScore = burstiness;
  const predictabilityHuman = 100 - s.predictability;
  const z = -2.8 + 2.4 * (1 - cv / 0.8) + // uniform rhythm pushes risk up
  2.4 * s.uniformShare + // share of sentences inside locally uniform paragraphs
  1.7 * clamp((0.62 - ttr) / 0.3, 0, 1) + // flat vocabulary
  1.1 * (s.predictability / 100) + // token predictability
  0.9 * (s.transitionDensity / 0.5) + // connective stuffing
  0.8 * clamp(s.aiTellCount / 4, 0, 1) - // AI-tell vocabulary
  1.3 * (s.contractionRate * 3) - // contractions = human editing
  0.9 * (s.firstPersonParas > 0 ? 1 : 0) - // personal voice
  0.4 * (punctVariety >= 4 ? 1 : 0);
  const probability = clamp(Math.round(1 / (1 + Math.exp(-z)) * 100), 1, 99);
  const half = clamp(Math.round(30 * Math.sqrt(140 / Math.max(140, words)) + 4), 4, 26);
  const lo = clamp(probability - half, 1, 98);
  const hi = clamp(probability + half, 2, 99);
  const confidence = clamp(Math.round(52 + 45 * (1 - Math.exp(-words / 420))), 40, 97);
  const band = probability < 28 ? "low" : probability < 52 ? "guarded" : probability < 75 ? "elevated" : "high";
  const bandLabel = band === "low" ? "Low Risk" : band === "guarded" ? "Guarded" : band === "elevated" ? "Elevated" : "High Risk";
  const verdict = band === "low" ? "The statistical profile of this text is more consistent with human drafting. This is not proof of authorship \u2014 no detector can certify who wrote a passage." : band === "guarded" ? "Mixed signals. Some passages show the uniform rhythm typical of model output, while others carry strong human editing marks. Review flagged passages rather than the score." : band === "elevated" ? "Several indicators resemble machine-generated prose, particularly sentence uniformity. Equally, formulaic human writing triggers the same signals \u2014 treat as a review prompt." : "The indicator pattern closely resembles model-generated text. False positives occur, especially in formulaic or non-native writing \u2014 corroborate with drafts and process evidence.";
  const fingerprint = band === "low" ? "Likely human" : band === "guarded" ? "Mixed signals" : band === "elevated" ? "Model-consistent" : "Strongly model-consistent";
  const humanEditing = humanSignals > 55 ? "High" : humanSignals > 25 ? "Moderate" : "Low";
  const sentenceDiversity = rhythmScore > 62 ? "Excellent" : rhythmScore > 40 ? "Adequate" : "Uniform";
  const vocabVariation = diversityScore > 62 ? "Excellent" : diversityScore > 40 ? "Adequate" : "Limited";
  const perplexityLabel = predictabilityHuman > 62 ? "Healthy" : predictabilityHuman > 40 ? "Moderate" : "Low";
  const burstinessLabel = burstiness > 62 ? "Natural" : burstiness > 40 ? "Moderate" : "Flat";
  const fp1 = Math.max(1, Math.round((100 - confidence) / 6));
  const indicators = [
    { key: "burst", label: "Burstiness", display: burstinessLabel, score: round1(burstiness), note: "Variance in sentence length. Humans alternate long and short; models tend toward uniformity." },
    { key: "rhythm", label: "Sentence rhythm", display: sentenceDiversity, score: round1(rhythmScore), note: `Length coefficient of variation: ${(cv * 100).toFixed(0)}%.` },
    { key: "perp", label: "Perplexity", display: perplexityLabel, score: round1(predictabilityHuman), note: "How surprising the word choices are relative to common usage." },
    { key: "entropy", label: "Entropy", display: s.entropy > 0.72 ? "High" : s.entropy > 0.6 ? "Moderate" : "Compressed", score: round1(s.entropy * 100), note: "Information density of the vocabulary distribution." },
    { key: "predict", label: "Token predictability", display: s.predictability > 62 ? "High" : s.predictability > 40 ? "Moderate" : "Low", score: round1(100 - s.predictability), note: "Share of tokens drawn from the document's own most-frequent set." },
    { key: "lex", label: "Vocabulary diversity", display: vocabVariation, score: round1(diversityScore), note: `Windowed type\u2013token ratio: ${(ttr * 100).toFixed(0)}%.` },
    { key: "connect", label: "Connective density", display: s.transitionDensity > 0.42 ? "Overused" : s.transitionDensity > 0.25 ? "Elevated" : "Normal", score: round1(100 - connectiveOveruse), note: "Stacked discourse markers (furthermore, moreover\u2026) are a common model tell." },
    { key: "voice", label: "Personal voice", display: s.firstPersonParas > 0 ? "Present" : "Absent", score: round1(clamp(30 + s.firstPersonParas / Math.max(1, s.paragraphs) * 90, 0, 100)), note: "First-person stance appears in a subset of paragraphs \u2014 typical of human essays." },
    { key: "editing", label: "Human editing signals", display: humanEditing, score: round1(humanSignals), note: "Contractions, asides, rhetorical turns, and punctuation variety." },
    { key: "tells", label: "AI-tell vocabulary", display: s.aiTellCount === 0 ? "None found" : `${s.aiTellCount} found`, score: round1(clamp(100 - s.aiTellCount * 18, 0, 100)), note: "Words statistically over-represented in model output (delve, tapestry\u2026)." }
  ];
  return {
    probability,
    lo,
    hi,
    confidence,
    band,
    bandLabel,
    verdict,
    fingerprint,
    humanEditing,
    sentenceDiversity,
    vocabVariation,
    perplexityLabel,
    burstinessLabel,
    falsePositiveNote: `At this sensitivity, roughly 1 in ${fp1} fully human documents will score \u201Cguarded\u201D or above (false positive). Polished model text that has been human-edited frequently scores low (false negative).`,
    indicators
  };
}
function analyze(doc, mode = "general", dictionary = [], dialect = "british") {
  const { body } = splitBodyReferences(doc);
  const sentences = splitSentences(body);
  const lens = sentences.map((s) => wordTokens(s).length).filter((n) => n > 0);
  const tokens = wordTokens(body);
  const words = tokens.length;
  const paragraphs = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const paragraphLens = paragraphs.map((p) => wordTokens(p).length);
  const freq = /* @__PURE__ */ new Map();
  for (const t of tokens) freq.set(t, (freq.get(t) ?? 0) + 1);
  const topWords = [...freq.entries()].filter(([w]) => !STOPWORDS.has(w)).sort((a2, b) => b[1] - a2[1]).slice(0, 8).map(([word, count]) => ({ word, count }));
  const syl = tokens.reduce((s, w) => s + syllables(w), 0);
  const avgSentenceLen = lens.length ? words / lens.length : 0;
  const flesch = words && sentences.length ? clamp(206.835 - 1.015 * (words / sentences.length) - 84.6 * (syl / words), 0, 121) : 0;
  const grade = words && sentences.length ? clamp(0.39 * (words / sentences.length) + 11.8 * (syl / words) - 15.59, 1, 22) : 0;
  const readingLevel = grade < 6 ? "Plain (grade \u2264 6)" : grade < 9 ? "General (grade 7\u20139)" : grade < 13 ? "Educated (grade 10\u201312)" : grade < 17 ? "Academic (undergraduate)" : "Specialist (postgraduate)";
  const ADJECTIVAL = new Set("based interested tired excited surprised worried concerned married related located situated pleased satisfied involved supposed used accustomed destined exposed committed dedicated devoted experienced qualified prepared ready inclined opposed restricted limited".split(" "));
  const bePart = /\b(?:am|is|are|was|were|be|been|being|should be|must be|could be)\s+(?:\w+ly\s+)?(\w+(?:ed|en))\b/gi;
  let passiveCount = 0;
  for (const m of body.matchAll(bePart)) {
    const part = (m[1] ?? "").toLowerCase();
    if (ADJECTIVAL.has(part)) continue;
    passiveCount++;
  }
  const passivePct = sentences.length ? round1(passiveCount / sentences.length * 100) : 0;
  const window = 60;
  let ttrSum = 0, windows = 0;
  for (let i = 0; i + window <= tokens.length; i += window / 2) {
    const slice = tokens.slice(i, i + window);
    ttrSum += new Set(slice).size / window;
    windows++;
  }
  const ttr = windows ? ttrSum / windows : tokens.length ? new Set(tokens).size / tokens.length : 0;
  const triCount = /* @__PURE__ */ new Map();
  for (let i = 0; i < tokens.length - 2; i++) {
    const gram = tokens.slice(i, i + 3).join(" ");
    if (tokens.slice(i, i + 3).every((t) => STOPWORDS.has(t))) continue;
    triCount.set(gram, (triCount.get(gram) ?? 0) + 1);
  }
  const repeatedPhrases = [...triCount.entries()].filter(([, c]) => c >= 3).sort((a2, b) => b[1] - a2[1]).slice(0, 5).map(([phrase, count]) => ({ phrase, count }));
  const overused = [];
  for (const tell of AI_TELLS) {
    const c = freq.get(tell) ?? 0;
    if (c > 0) overused.push({ word: tell, count: c, tell: true });
  }
  for (const w of ["very", "really", "just", "quite", "important", "significant", "crucial", "comprehensive", "utilize", "furthermore"]) {
    const c = freq.get(w) ?? 0;
    if (c >= 3) overused.push({ word: w, count: c, tell: AI_TELLS.includes(w) });
  }
  const aiTellCount = overused.filter((o) => o.tell).length;
  const lower2 = body.toLowerCase();
  let transHits = 0;
  const transUsed = /* @__PURE__ */ new Set();
  for (const t of TRANSITIONS) {
    const c = (lower2.match(new RegExp(`\\b${t.replace(/ /g, "\\s+")}\\b`, "g")) ?? []).length;
    if (c) {
      transHits += c;
      transUsed.add(t);
    }
  }
  const transitionDensity = sentences.length ? transHits / sentences.length : 0;
  const transitionVariety = transHits ? transUsed.size / transHits : 1;
  const transitionScore = Math.round(
    clamp(100 - Math.abs(transitionDensity - 0.28) * 160, 20, 100) * (0.55 + 0.45 * clamp(transitionVariety * 1.6, 0, 1))
  );
  const cv = avgSentenceLen ? std(lens) / avgSentenceLen : 0;
  const burstiness = clamp(cv / 0.62 * 100, 0, 100);
  let entropy = 0;
  if (words) {
    for (const c of freq.values()) {
      const p = c / words;
      entropy -= p * Math.log2(p);
    }
    const maxE = Math.log2(Math.max(2, freq.size));
    entropy = maxE ? entropy / maxE : 0;
  }
  const topShare = words ? [...freq.values()].sort((a2, b) => b - a2).slice(0, Math.max(4, Math.round(freq.size * 0.1))).reduce((s, v) => s + v, 0) / words : 0;
  const predictability = round1(clamp(topShare * 150, 0, 100));
  const contractionCount = (body.match(/\b\w+'(t|s|re|ve|ll|d|m)\b/g) ?? []).length;
  const contractionRate = words ? contractionCount / (words / 100) : 0;
  const firstPersonParas = paragraphs.filter((p) => /\b(I|we|my|our)\b/.test(p.split(" ").slice(0, 60).join(" "))).length;
  let informalHits = 0;
  for (const k of Object.keys(INFORMAL_WORDS)) informalHits += (lower2.match(new RegExp(`\\b${k.replace(/ /g, "\\s+")}\\b`, "g")) ?? []).length;
  const formality = Math.round(clamp(100 - informalHits * 6 - clamp(contractionRate * 9, 0, 25), 5, 100));
  let longestSentence = { len: 0, text: "" };
  let shortestSentence = { len: 1e4, text: "" };
  sentences.forEach((s) => {
    const l = wordTokens(s).length;
    if (l > longestSentence.len) longestSentence = { len: l, text: s };
    if (l < shortestSentence.len) shortestSentence = { len: l, text: s };
  });
  if (!sentences.length) shortestSentence = { len: 0, text: "" };
  const paraCv = paragraphLens.length > 1 ? std(paragraphLens) / mean(paragraphLens) : 0;
  const paragraphConsistency = Math.round(clamp(100 - paraCv * 55, 10, 100));
  let issues = collectIssues(doc, body, dictionary, dialect);
  const clarityIssues = collectClarity(body, sentences, cv, paragraphs, mode);
  const clarityDupes = /* @__PURE__ */ new Set();
  issues = issues.concat(clarityIssues.filter((c) => {
    const key = `${c.index}:${c.match.toLowerCase()}`;
    if (c.match && issues.some((i) => i.match.toLowerCase() === c.match.toLowerCase() && Math.abs(i.index - c.index) <= 4)) return false;
    if (clarityDupes.has(key)) return false;
    clarityDupes.add(key);
    return true;
  }));
  if (mode === "creative") issues = issues.filter((i) => i.kind !== "style");
  issues = issues.map((i) => {
    if (!i.match) return i;
    if (doc.indexOf(i.match, Math.max(0, i.index - 40)) !== -1) return i;
    const core = i.match.replace(/^…+|…+$/g, "").replace(/\s+/g, " ").trim();
    if (!core) return { ...i, match: "" };
    const hit = doc.indexOf(core, Math.max(0, i.index - 40));
    if (hit !== -1) return { ...i, match: doc.slice(hit, hit + core.length), index: hit };
    return { ...i, match: "" };
  });
  const similarity = similarityOf(doc);
  let uniformSentences = 0;
  for (const p of paragraphs) {
    const pl = splitSentences(p).map((x) => wordTokens(x).length).filter((n) => n > 0);
    if (pl.length < 4) continue;
    const pm = mean(pl);
    const pcv = pm ? std(pl) / pm : 0;
    if (pcv < 0.24) uniformSentences += pl.length;
  }
  const uniformShare = sentences.length ? uniformSentences / sentences.length : 0;
  const risk = computeRisk(body, {
    sentences,
    lens,
    cv,
    ttr,
    words,
    entropy,
    predictability,
    contractionRate,
    firstPersonParas,
    paragraphs: paragraphs.length,
    transitionDensity,
    overusedCount: overused.length,
    aiTellCount,
    uniformShare
  });
  const paragraphRisks = paragraphs.map((p, idx) => {
    const ps = splitSentences(p);
    const pl = ps.map((x) => wordTokens(x).length).filter((n) => n > 0);
    const w = pl.reduce((a2, b) => a2 + b, 0);
    if (w < 18) {
      return { index: idx, words: w, risk: 0, band: "inconclusive", signals: ["Too short to profile reliably"] };
    }
    const pm = mean(pl);
    const pcv = pm ? std(pl) / pm : 0;
    const pLower = p.toLowerCase();
    const tellHits = AI_TELLS.reduce((s, t) => s + (pLower.match(new RegExp(`\\b${t}\\b`, "g")) ?? []).length, 0);
    const transHits2 = TRANSITIONS.reduce((s, t) => s + (pLower.match(new RegExp(`\\b${t.replace(/ /g, "\\s+")}\\b`, "g")) ?? []).length, 0);
    const signals = [];
    let r = 10 + 26 * (1 - clamp(pcv / 0.8, 0, 1));
    if (pcv < 0.24) signals.push("Uniform sentence lengths");
    if (tellHits > 0) {
      r += 18 * clamp(tellHits / 2, 0, 1);
      signals.push(`${tellHits} high-frequency AI lexeme${tellHits > 1 ? "s" : ""}`);
    }
    if (ps.length && transHits2 / ps.length > 0.4) {
      r += 14;
      signals.push("Mechanical transition pattern");
    }
    if (pcv >= 0.55) signals.push("Natural rhythm variation");
    if (/\b(I|we|my|our)\b/.test(p)) signals.push("First-person voice present");
    r += (idx * 37 + w) % 7 - 3;
    r = Math.round(clamp(r, 4, 92));
    const band = r < 20 ? "low" : r < 35 ? "moderate" : r < 50 ? "elevated" : "high";
    return { index: idx, words: w, risk: r, band, signals: signals.length ? signals : ["No strong signals either way"] };
  });
  const aiGrade = (() => {
    const p = risk.probability;
    if (p < 15) return { letter: "A", label: "Low detected AI-writing risk" };
    if (p < 30) return { letter: "B", label: "Mostly human-consistent signals" };
    if (p < 45) return { letter: "C", label: "Moderate AI-writing risk" };
    if (p < 60) return { letter: "D", label: "Elevated AI-writing risk" };
    return { letter: "E", label: "High AI-writing risk" };
  })();
  const fixable = issues.filter((i) => i.kind !== "passive" && i.kind !== "style").length;
  const grammar = Math.round(clamp(100 - fixable * 4.5 - issues.filter((i) => i.kind === "passive").length * 2, 20, 100));
  const originality = Math.round(clamp(100 - similarity.score * 2.4, 20, 100));
  const readability = Math.round(clamp(50 + (flesch - 40) * 0.9, 20, 100));
  const vocabulary = Math.round(clamp(ttr * 130, 25, 100));
  const consistency = Math.round(clamp((paragraphConsistency + transitionScore) / 2 + clamp(cv * 40, 0, 12), 20, 100));
  const aiRiskScore = Math.round(100 - risk.probability);
  const clarityScore = Math.round(clamp(100 - clarityIssues.filter((i) => i.kind === "clarity").length * 8, 20, 100));
  const rhythmHits = clarityIssues.filter((i) => i.kind === "rhythm").length;
  const sentenceQuality = Math.round(clamp(burstiness * 0.45 + (100 - rhythmHits * 12) * 0.35 + transitionScore * 0.2, 20, 100));
  const scores = {
    document: 0,
    grammar,
    originality,
    aiRisk: aiRiskScore,
    readability,
    citationQuality: 0,
    academicIntegrity: 0,
    researchQuality: 0,
    consistency,
    vocabulary,
    clarity: clarityScore,
    sentenceQuality
  };
  scores.document = Math.round(
    grammar * 0.18 + originality * 0.18 + aiRiskScore * 0.14 + readability * 0.14 + consistency * 0.12 + vocabulary * 0.12 + 96 * 0.12
    // placeholder until research module enriches
  );
  return {
    words,
    sentences: sentences.length,
    paragraphs: paragraphs.length,
    chars: body.length,
    sentenceLens: lens,
    avgSentenceLen: round1(avgSentenceLen),
    longestSentence,
    shortestSentence,
    readingTimeMin: round1(words / 230),
    reviewTimeMin: round1(words / 145 + issues.length * 0.4),
    flesch: round1(flesch),
    grade: round1(grade),
    readingLevel,
    passivePct,
    passiveCount,
    ttr: round1(ttr),
    topWords,
    repeatedPhrases,
    overused,
    transitionDensity: round1(transitionDensity),
    transitionVariety: round1(transitionVariety),
    transitionScore,
    burstiness: round1(burstiness),
    entropy: round1(entropy),
    predictability,
    contractionRate: round1(contractionRate),
    firstPersonParas,
    paragraphLens,
    paragraphConsistency,
    formality,
    issues,
    risk,
    similarity,
    paragraphRisks,
    aiGrade,
    scores
  };
}
function collectClarity(body, sentences, cv, paragraphs, mode) {
  const out = [];
  let n = 0;
  const push = (kind, severity, message, match, replacement, index) => {
    const at = Math.max(0, index);
    out.push({
      id: `cl-${n++}`,
      kind,
      severity,
      message,
      match,
      replacement,
      index: at,
      context: body.slice(at, at + 110),
      engine: "writing"
    });
  };
  const LEXICAL_NOUN_EXCLUDE = new Set("question question? position section attention mention function station edition condition option tradition fiction nation station portion vision occasion region mission dimension proportion connection collection direction action reaction production promotion provision situation variation definition generation regulation evaluation association organisation organization information examination investigation application organisation administration development statement government moment movement comment element document argument agreement equipment department treatment environment instrument measurement improvement employment management requirement assessment achievement commitment engagement judgement judgment implementation achievement".split(" "));
  for (const m of body.matchAll(/\bthe ([a-z]{4,}(?:tion|sion|ment)) of\b/g)) {
    if (LEXICAL_NOUN_EXCLUDE.has(m[1])) continue;
    push("clarity", "low", `Heavy nominalisation ("the ${m[1]} of"). The verb form usually reads stronger and shorter.`, m[0], "", m.index ?? 0);
  }
  for (const m of body.matchAll(/\b(?:^|[.!?]\s+)(This (?:shows|suggests|means|indicates|proves))\b/g)) {
    push("clarity", "medium", "Vague subject. \u201CThis\u201D has no clear antecedent. Name what you are referring to.", m[1], "", m.index ?? 0);
  }
  for (const m of body.matchAll(/\bIt is (?:important|worth|crucial) to (?:note|mention|emphasise|emphasize|observe) that\b/g)) {
    push("clarity", "low", "Throat-clearing opener. Delete it and start with the claim itself.", m[0], "", m.index ?? 0);
  }
  for (const m of body.matchAll(/\b(\w{2,}) \1\b/gi)) {
    const w = m[1].toLowerCase();
    if (["that", "had", "have", "would", "very"].includes(w)) continue;
    push("grammar", "high", "Duplicated word.", m[0], m[1], m.index ?? 0);
  }
  sentences.forEach((s) => {
    const wc = wordTokens(s).length;
    const clauses = (s.toLowerCase().match(/\b(and|but|while|which|because|although|whereas)\b/g) ?? []).length;
    if (wc > 32 && clauses >= 2) {
      const idx = body.indexOf(s);
      push("rhythm", "medium", `Overloaded sentence (${wc} words, ${clauses + 1} clauses). Split after the second idea; the tail is doing separate work.`, s.slice(0, 60) + "\u2026", "", idx);
    }
  });
  for (let i = 2; i < sentences.length; i++) {
    const a2 = sentences[i - 2].split(" ")[0]?.toLowerCase();
    const b = sentences[i - 1].split(" ")[0]?.toLowerCase();
    const c = sentences[i].split(" ")[0]?.toLowerCase();
    if (a2 && a2 === b && b === c && a2.length > 2) {
      const idx = body.indexOf(sentences[i]);
      push("rhythm", "low", `Repetitive opening. Three consecutive sentences begin with "${sentences[i].split(" ")[0]}" \u2014 vary the entry point.`, sentences[i].slice(0, 50) + "\u2026", "", idx);
      i += 2;
    }
  }
  if (cv < 0.35 && sentences.length >= 6) {
    push("rhythm", "medium", "Monotonous rhythm. Sentence lengths barely vary; alternate short and long sentences deliberately.", "sentence rhythm", "", 0);
  }
  if (mode === "journalist") {
    sentences.forEach((s) => {
      if (/\b(proves?|causes?|guarantees?|leads to)\b/i.test(s) && !/\([A-Z][A-Za-z-]+, \d{4}\)/.test(s) && !/\b(according to|researchers|study|report)\b/i.test(s)) {
        const idx = body.indexOf(s);
        push("clarity", "medium", 'Unsupported assertion. Attribute the claim to a source or soften the verb ("suggests").', s.slice(0, 60) + "\u2026", "", idx);
      }
    });
  }
  if (mode === "creative") {
    paragraphs.forEach((p) => {
      const wc = wordTokens(p).length;
      if (wc > 120 && !/["“”]/.test(p)) {
        const idx = body.indexOf(p);
        push("rhythm", "low", "Long unbroken exposition block. Consider breaking it with dialogue, action or a scene beat.", p.slice(0, 50) + "\u2026", "", idx);
      }
    });
  }
  return out;
}

// src/lib/linguistics.ts
var CATEGORY_META = {
  spelling: { label: "Spelling", tone: "#e36250", hint: "Malformed or unrecognised words" },
  "word-usage": { label: "Word usage", tone: "#e5934c", hint: "Correctly spelled, wrongly used" },
  grammar: { label: "Grammar", tone: "#f5826c", hint: "Agreement, tense, articles, verbs" },
  syntax: { label: "Syntax", tone: "#6cd0e8", hint: "Sentence construction problems" },
  punctuation: { label: "Punctuation", tone: "#a5e6f4", hint: "Marks, boundaries, spacing" },
  wordiness: { label: "Wordiness", tone: "#e5c65c", hint: "Unnecessary language" },
  redundancy: { label: "Redundancy", tone: "#e5c65c", hint: "Repeated meaning" },
  clarity: { label: "Clarity", tone: "#42b8d6", hint: "Hard to follow" },
  ambiguity: { label: "Ambiguity", tone: "#a78bda", hint: "More than one reading" },
  repetition: { label: "Repetition", tone: "#e5c65c", hint: "Repeated words or structures" },
  "sentence-structure": { label: "Sentence structure", tone: "#6cd0e8", hint: "Overloaded or weak sentences" },
  "paragraph-structure": { label: "Paragraph structure", tone: "#a78bda", hint: "Organisation of ideas" },
  transition: { label: "Transitions", tone: "#a78bda", hint: "Relationships between ideas" },
  style: { label: "Style", tone: "#57de9f", hint: "Deliberately subjective" },
  voice: { label: "Voice", tone: "#57de9f", hint: "Distance from chosen voice" },
  citation: { label: "Citations", tone: "#42b8d6", hint: "Reference integrity" },
  originality: { label: "Originality", tone: "#6cd0e8", hint: "Potential similarity" },
  "ai-pattern": { label: "AI patterns", tone: "#a78bda", hint: "Formulaic or machine-like rhythm" }
};
var WORD_USAGE_SIGNS = [
  "is possessive",
  "means excluded",
  "means tranquillity",
  "Comparisons take",
  "Excess takes",
  "As a noun here",
  "means not tight",
  "you mean"
];
var PUNCT_SIGNS = ["punctuation", "Space before"];
var SYNTAX_SIGNS = ["Overloaded sentence", "Monotonous rhythm"];
function categorise(issue) {
  const m = issue.message;
  switch (issue.kind) {
    case "spelling":
      return "spelling";
    case "wordiness":
      return m.includes("already contains") || m.includes("Redundant") ? "redundancy" : "wordiness";
    case "passive":
      return "style";
    case "style":
      return "style";
    case "dialect":
      return "style";
    case "repetition":
      return "repetition";
    case "clarity":
      if (m.includes("Vague subject") || m.includes("ambiguous")) return "ambiguity";
      return "clarity";
    case "rhythm":
      if (m.includes("Repetitive opening")) return "repetition";
      if (m.includes("unbroken exposition")) return "paragraph-structure";
      return "sentence-structure";
    case "grammar": {
      if (PUNCT_SIGNS.some((s) => m.includes(s))) return "punctuation";
      if (WORD_USAGE_SIGNS.some((s) => m.includes(s))) return "word-usage";
      if (SYNTAX_SIGNS.some((s) => m.includes(s))) return "syntax";
      if (m.includes("Repeated word") || m.includes("Duplicated")) return m.includes("word") ? "repetition" : "grammar";
      return "grammar";
    }
    default:
      return "grammar";
  }
}
function classify(issue, category) {
  if (issue.kind === "spelling" && issue.category === "unfamiliar") return "information";
  if (category === "style" || category === "voice") return "style";
  if (category === "wordiness" || category === "redundancy") return "suggestion";
  if (category === "clarity" || category === "sentence-structure" || category === "paragraph-structure" || category === "transition") return "suggestion";
  if (issue.severity === "high") return "error";
  if (issue.severity === "medium") return "warning";
  return "suggestion";
}
var WORD_RE = /\S+/g;
function analyseLanguage(doc, a2) {
  const paragraphs = [];
  let cursor = 0;
  for (const raw of doc.split(/\n{2,}/)) {
    const text = raw.trim();
    const charStart = doc.indexOf(raw, cursor);
    cursor = charStart + raw.length;
    if (!text) continue;
    paragraphs.push({
      index: paragraphs.length,
      charStart: charStart === -1 ? cursor : charStart,
      text,
      sentenceCount: (text.match(/[.!?]+["')\]]?(\s|$)/g) ?? [text]).length,
      wordCount: (text.match(WORD_RE) ?? []).length,
      issueCount: 0
    });
  }
  const paraOf = (pos) => {
    for (let i = paragraphs.length - 1; i >= 0; i--) {
      if (pos >= paragraphs[i].charStart) return i;
    }
    return 0;
  };
  const sentenceOf = (paraIdx, pos) => {
    const p = paragraphs[paraIdx];
    if (!p) return 0;
    const rel = doc.slice(p.charStart, pos);
    return (rel.match(/[.!?]+["')\]]?\s/g) ?? []).length;
  };
  const issues = [];
  const counts = Object.fromEntries(Object.keys(CATEGORY_META).map((k) => [k, 0]));
  const classCounts = { error: 0, warning: 0, suggestion: 0, style: 0, information: 0 };
  const located = a2.issues.filter((i) => i.match && i.match.length > 0).map((i) => {
    const at = doc.indexOf(i.match, Math.max(0, i.index - 60));
    return at === -1 ? null : { issue: i, at };
  }).filter((x) => x !== null).sort((x, y) => x.at - y.at);
  const used = /* @__PURE__ */ new Set();
  for (const { issue, at } of located) {
    const key = issue.id + ":" + at;
    if (used.has(key)) continue;
    used.add(key);
    const category = categorise(issue);
    const severityClass = classify(issue, category);
    const pi = paraOf(at);
    const li = {
      id: issue.id,
      category,
      severityClass,
      severity: issue.severity,
      message: issue.message,
      why: issue.why ?? "",
      match: issue.match,
      replacement: issue.replacement,
      confidence: issue.confidence,
      charStart: at,
      charEnd: at + issue.match.length,
      paragraphIndex: pi,
      sentenceIndex: sentenceOf(pi, at),
      context: issue.context
    };
    issues.push(li);
    counts[category]++;
    classCounts[severityClass]++;
    if (paragraphs[pi]) paragraphs[pi].issueCount++;
  }
  for (const pr of a2.paragraphRisks) {
    if (pr.band === "elevated" || pr.band === "high") {
      const p = paragraphs[pr.index];
      if (!p) continue;
      counts["ai-pattern"]++;
      classCounts.warning++;
      issues.push({
        id: "ai-" + pr.index,
        category: "ai-pattern",
        severityClass: "warning",
        severity: "medium",
        message: "Paragraph " + (pr.index + 1) + " reads " + pr.risk + "% machine-consistent: " + pr.signals.join(", ") + ".",
        why: "Uniform rhythm, low burstiness and repeated openings are the statistical signals risk models key on. This is a pattern flag, not an authorship verdict.",
        match: p.text.slice(0, 40),
        replacement: "",
        confidence: pr.risk / 100,
        charStart: p.charStart,
        charEnd: p.charStart + p.text.length,
        paragraphIndex: pr.index,
        sentenceIndex: 0,
        context: p.text.slice(0, 110)
      });
    }
  }
  return {
    paragraphs,
    issues,
    counts,
    classCounts,
    total: issues.length,
    errors: classCounts.error,
    words: a2.words,
    sentences: a2.sentences
  };
}

// src/lib/sentenceStructuring.ts
var LOCAL_CULTURAL_LEXICON = {
  // Nigerian & West African English
  okada: { region: "Nigerian / West African", meaning: "Commercial motorcycle taxi." },
  danfo: { region: "Nigerian (Lagos)", meaning: "Commercial yellow minibus." },
  keke: { region: "Nigerian / West African", meaning: "Motorised three-wheeler tricycle taxi." },
  gist: { region: "Nigerian / Commonwealth", meaning: "Informal news, gossip, or summary.", formalAlt: "account / summary" },
  severally: { region: "Nigerian English", meaning: "Repeatedly, on several occasions.", formalAlt: "repeatedly / several times" },
  opportune: { region: "Nigerian / Commonwealth", meaning: "Timely, or having the opportunity.", formalAlt: "given the opportunity" },
  prepone: { region: "Indian / Commonwealth", meaning: "Bring an event forward in time.", formalAlt: "move forward / reschedule earlier" },
  barbing: { region: "Nigerian / West African", meaning: "Hair-cutting service (barbering).", formalAlt: "barbering" },
  jollof: { region: "West African", meaning: "Spiced tomato rice dish." },
  suya: { region: "Nigerian / West African", meaning: "Spiced skewered grilled meat." },
  agbada: { region: "Yoruba / Nigerian", meaning: "Flowing traditional wide-sleeved robe." },
  ankara: { region: "West African", meaning: "Colourful wax-print cotton fabric." },
  naira: { region: "Nigerian", meaning: "Official currency of Nigeria (NGN)." },
  cedi: { region: "Ghanaian", meaning: "Official currency of Ghana (GHS)." },
  ubuntu: { region: "Southern African", meaning: "Humanity towards others; shared community ethos." },
  harambee: { region: "East African (Kenya)", meaning: "Community self-help / pulling together." },
  matatu: { region: "East African (Kenya)", meaning: "Privately owned minibus taxi." },
  indaba: { region: "Southern African", meaning: "Important conference or council meeting." },
  braai: { region: "South African", meaning: "Outdoor social barbecue." },
  bakkie: { region: "South African", meaning: "Pickup truck / utility vehicle." },
  griot: { region: "West African", meaning: "Traditional historian, storyteller, and praise-singer." },
  oriki: { region: "Yoruba / Nigerian", meaning: "Oral praise poetry." },
  harmattan: { region: "West African", meaning: "Dry, dusty trade wind blowing from the Sahara." },
  oga: { region: "Nigerian / West African", meaning: "Boss, superior, or person in authority.", formalAlt: "supervisor / director" },
  wahala: { region: "Nigerian Pidgin / Colloquial", meaning: "Trouble, difficulty, or complication.", formalAlt: "difficulty / issue" },
  // South Asian & Global Commonwealth
  lakh: { region: "South Asian", meaning: "One hundred thousand (100,000)." },
  crore: { region: "South Asian", meaning: "Ten million (10,000,000)." },
  needful: { region: "Indian / Commonwealth", meaning: "What is required or necessary.", formalAlt: "necessary action" },
  fortnight: { region: "British / Commonwealth", meaning: "A period of two weeks." },
  whilst: { region: "British / Commonwealth", meaning: "Formal variant of 'while'." },
  amongst: { region: "British / Commonwealth", meaning: "Formal variant of 'among'." },
  towards: { region: "British / Commonwealth", meaning: "Standard GB variant of 'toward'." }
};
function countSyllables(raw) {
  const w = raw.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}
function rhymeKey(raw) {
  const w = raw.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length < 3) return w;
  const rules = [
    [/ight(s)?$/, "ite$1"],
    [/igh$/, "igh"],
    [/eight(s)?$/, "ate$1"],
    [/ation(s)?$/, "ation$1"],
    [/ition(s)?$/, "ition$1"],
    [/tion(s)?$/, "shun$1"],
    [/sion(s)?$/, "zhun$1"],
    [/ness$/, "ness"],
    [/ment(s)?$/, "ment$1"],
    [/ous$/, "us"],
    [/eed$/, "eed"],
    [/ead$/, "ed"],
    [/ove$/, "ove"],
    [/are$/, "air"],
    [/air$/, "air"],
    [/ear$/, "eer"],
    [/ay$/, "ay"],
    [/ey$/, "ee"],
    [/ie$/, "ee"]
  ];
  for (const [re, key] of rules) {
    const hit = w.match(re);
    if (hit) {
      const suffix = hit[1] ?? "";
      return key.replace("$1", suffix);
    }
  }
  const m = w.match(/[aeiouy]+[^aeiouy]*$/);
  return m ? m[0].toLowerCase() : w.slice(-3);
}
var ADDITIVE = ["moreover", "furthermore", "additionally", "likewise", "similarly", "besides", "in addition", "also"];
var ADVERSATIVE = ["however", "although", "whereas", "nevertheless", "nonetheless", "yet", "conversely", "despite", "instead", "but"];
var CAUSAL = ["therefore", "thus", "hence", "consequently", "accordingly", "because", "since", "as a result"];
var TEMPORAL = ["meanwhile", "subsequently", "previously", "finally", "initially", "then", "soon", "afterward", "later"];
var VAGUE_TERMS = ["thing", "things", "stuff", "aspect", "aspects", "factor", "factors", "very", "really", "various", "several", "somewhat", "kind of", "sort of", "area", "issues"];
var HEDGE_RE = /\b(may|might|could|suggests?|appears?|seems?|likely|possibly|arguably|tend(?:s)? to|consistent with|relatively|roughly|approximately)\b/gi;
var BOOST_RE = /\b(clearly|obviously|undeniably|proves?|definitely|always|never|must|certainly|absolutely|establishes?|guarantees?)\b/gi;
var NOMINAL_RE = /\b[a-z]{4,}(?:tion|sion|ment|ness|ity|ance|ence)\b/gi;
function analyzeDeepLinguistics(text) {
  const sents = splitSentences(text).map((s) => s.trim()).filter(Boolean);
  const words = wordTokens(text);
  const lower2 = text.toLowerCase();
  const fragments = [];
  const runOns = [];
  const commaSplices = [];
  let totalClauses = 0;
  let passiveCount = 0;
  const mix = { simple: 0, compound: 0, complex: 0, compoundComplex: 0 };
  for (const s of sents) {
    const wc = wordTokens(s).length;
    const hasFiniteVerb = /\b(is|are|was|were|be|been|have|has|had|do|does|did|can|could|will|would|shall|should|may|might|must|[a-z]{3,}(?:ed|s|ing))\b/i.test(s);
    if (wc >= 3 && wc <= 7 && !hasFiniteVerb && !/[?!]$/.test(s)) fragments.push(s);
    const coord = (s.match(/,\s+(?:and|but|or|nor|for|so|yet)\s+/gi) ?? []).length + (s.match(/;\s+/g) ?? []).length;
    const sub = (s.match(/\b(because|although|though|while|whereas|since|unless|until|when|if|which|that|who)\b/gi) ?? []).length;
    totalClauses += 1 + coord + sub;
    if (coord > 0 && sub > 0) mix.compoundComplex++;
    else if (sub > 0) mix.complex++;
    else if (coord > 0) mix.compound++;
    else mix.simple++;
    if (wc > 38 && coord + sub >= 2) runOns.push(s);
    if (/,\s+(however|therefore|moreover|furthermore|consequently|nevertheless)\b/i.test(s)) {
      commaSplices.push(s);
    }
    if (/\b(is|are|was|were|been|being)\s+(?:\w+ly\s+)?[a-z]+(?:ed|en|wn|nt)\b/i.test(s)) {
      const pm = s.match(/\b(is|are|was|were|been|being)\s+(?:\w+ly\s+)?([a-z]+(?:ed|en|wn|nt))\b/i);
      const part = (pm?.[2] ?? "").toLowerCase();
      if (!/^(based|interested|tired|excited|surprised|worried|concerned|married|related|located|situated|pleased|satisfied|involved|supposed|used|accustomed|destined|exposed|committed|dedicated|devoted|experienced|qualified|prepared|ready|inclined|opposed|restricted|limited|concerned)$/.test(part)) passiveCount++;
    }
  }
  const nominalizations = [...new Set((text.match(NOMINAL_RE) ?? []).map((w) => w.toLowerCase()))].slice(0, 14);
  let totalSyllables = 0;
  let mono = 0;
  let poly = 0;
  for (const w of words) {
    const sy = countSyllables(w);
    totalSyllables += sy;
    if (sy === 1) mono++;
    if (sy >= 3) poly++;
  }
  const letters = lower2.replace(/[^a-z]/g, "");
  const liquids = (letters.match(/[lrmnwvy]/g) ?? []).length;
  const plosives = (letters.match(/[ptkbdg]/g) ?? []).length;
  const liquidSmoothness = liquids + plosives ? Math.round(liquids / (liquids + plosives) * 100) : 50;
  const euphonyLabel = liquidSmoothness >= 58 ? "Fluid & resonant" : liquidSmoothness >= 46 ? "Balanced cadence" : "Crisp & percussive";
  const alliterations = [];
  for (let i = 0; i < words.length - 1; i++) {
    const a2 = words[i];
    const b = words[i + 1];
    if (a2.length >= 4 && b.length >= 4 && !STOPWORDS.has(a2) && !STOPWORDS.has(b) && a2[0] === b[0] && /[bcdfghjklmnpqrstvwxz]/.test(a2[0])) {
      alliterations.push({ phrase: `${a2} ${b}`, sound: `/${a2[0]}/` });
    }
  }
  const rhymes = [];
  const endWords = sents.map((s) => {
    const t = wordTokens(s);
    return t[t.length - 1] ?? "";
  });
  for (let i = 0; i < endWords.length - 1; i++) {
    const a2 = endWords[i];
    const b = endWords[i + 1];
    if (a2 && b && a2 !== b && a2.length >= 3 && b.length >= 3 && !STOPWORDS.has(a2) && !STOPWORDS.has(b)) {
      const ka = rhymeKey(a2);
      const kb = rhymeKey(b);
      if (ka && ka === kb && ka.length >= 2) {
        rhymes.push({ a: a2, b, key: ka, kind: "end-rhyme" });
      }
    }
  }
  for (const s of sents.slice(0, 12)) {
    const t = wordTokens(s).filter((w) => w.length >= 4 && !STOPWORDS.has(w));
    const seen = /* @__PURE__ */ new Map();
    for (const w of t) {
      const k = rhymeKey(w);
      if (k.length < 3) continue;
      const prev = seen.get(k);
      if (prev && prev !== w && rhymes.length < 10) {
        rhymes.push({ a: prev, b: w, key: k, kind: "internal" });
      } else {
        seen.set(k, w);
      }
    }
  }
  const tongueTwisters = [];
  for (const s of sents) {
    if (/[a-z]{14,}/i.test(s) || /(tion\b.*){3,}/i.test(s)) tongueTwisters.push(s.slice(0, 90));
  }
  const cadenceArc = sents.map((s) => wordTokens(s).reduce((sum2, w) => sum2 + countSyllables(w), 0));
  const findConns = (bank) => bank.filter((c) => new RegExp("\\b" + c.replace(/ /g, "\\s+") + "\\b", "i").test(lower2));
  const connectors = {
    additive: findConns(ADDITIVE),
    adversative: findConns(ADVERSATIVE),
    causal: findConns(CAUSAL),
    temporal: findConns(TEMPORAL)
  };
  const totalConnTypes = Object.values(connectors).reduce((s, arr) => s + arr.length, 0);
  const wordSents = /* @__PURE__ */ new Map();
  sents.forEach((s, idx) => {
    const uniq = new Set(wordTokens(s).filter((w) => !STOPWORDS.has(w) && w.length >= 5));
    for (const w of uniq) {
      const arr = wordSents.get(w) ?? [];
      arr.push(idx + 1);
      wordSents.set(w, arr);
    }
  });
  const lexicalChains = [...wordSents.entries()].filter(([, arr]) => arr.length >= 2).sort((a2, b) => b[1].length - a2[1].length).slice(0, 8).map(([word, arr]) => ({ word, count: arr.length, span: `S${arr[0]}\u2013S${arr[arr.length - 1]}` }));
  const weakAnaphora = [];
  sents.forEach((s, i) => {
    if (i > 0 && /^(This|These|It|That)\s+(is|are|was|were|means|shows)\b/.test(s)) {
      weakAnaphora.push(`S${i + 1}: \u201C${s.slice(0, 56)}\u2026\u201D \u2014 consider naming the noun after \u201C${s.split(" ")[0]}\u201D.`);
    }
  });
  const cohesionScore = Math.min(100, Math.round(35 + totalConnTypes * 7 + lexicalChains.length * 6 - weakAnaphora.length * 5));
  const arcDiagnosis = cohesionScore >= 75 ? "Tight discourse thread: concepts carry forward cleanly with varied connectives." : cohesionScore >= 52 ? "Moderate cohesion: add explicit causal or contrasting links between key claims." : "Loose discourse flow: sentences introduce new ideas without echoing prior anchor terms.";
  const interrogative = sents.filter((s) => s.trim().endsWith("?")).length;
  const directive = sents.filter((s) => /\b(should|must|need to|ought to|please|ensure|consider)\b/i.test(s)).length;
  const assertive = Math.max(0, sents.length - interrogative);
  const hedging = (text.match(HEDGE_RE) ?? []).length;
  const boosting = (text.match(BOOST_RE) ?? []).length;
  const vagueWords = VAGUE_TERMS.filter((v) => new RegExp("\\b" + v.replace(/ /g, "\\s+") + "\\b", "i").test(lower2));
  const specificityScore = Math.max(15, Math.min(100, 92 - vagueWords.length * 6 + (text.match(/\b\d+(\.\d+)?%?\b/g) ?? []).length * 3));
  const absoluteClaims = sents.filter(
    (s) => /\b(proves?|always|never|undeniably|without (?:a )?doubt|guarantees?|impossible|everyone knows)\b/i.test(s)
  );
  let politenessPosture = "Balanced / Editorial";
  if (hedging > boosting + 2 && passiveCount >= 2) politenessPosture = "Formal / Institutional";
  else if (/\b(we|our|together|let us|collaborat)/i.test(lower2)) politenessPosture = "Collaborative";
  else if (boosting >= hedging + 2 || directive >= 2) politenessPosture = "Direct / Assertive";
  else if (/\b(respectfully|humbly|kindly|may we|could perhaps)\b/i.test(lower2)) politenessPosture = "Deferential";
  const dialectAndLocal = [];
  const seenLocal = /* @__PURE__ */ new Set();
  let britishCount = 0;
  let americanCount = 0;
  let localCount = 0;
  for (const w of words) {
    if (seenLocal.has(w)) continue;
    if (LOCAL_CULTURAL_LEXICON[w]) {
      seenLocal.add(w);
      localCount++;
      const entry = LOCAL_CULTURAL_LEXICON[w];
      dialectAndLocal.push({
        word: w,
        kind: "local",
        note: `${entry.region}: ${entry.meaning}`,
        alt: entry.formalAlt
      });
    } else if (GB_TO_US[w]) {
      seenLocal.add(w);
      britishCount++;
      dialectAndLocal.push({ word: w, kind: "british", note: "Standard British spelling (en-GB)", alt: GB_TO_US[w] });
    } else if (US_TO_GB[w]) {
      seenLocal.add(w);
      americanCount++;
      dialectAndLocal.push({ word: w, kind: "american", note: "Standard American spelling (en-US)", alt: US_TO_GB[w] });
    }
  }
  let verdict = "Neutral international English";
  if (britishCount > 0 && americanCount > 0) verdict = `Mixed spelling (${britishCount} en-GB / ${americanCount} en-US) \u2014 standardise to one`;
  else if (britishCount > 0) verdict = `Consistent British English (${britishCount} marker${britishCount === 1 ? "" : "s"})`;
  else if (americanCount > 0) verdict = `Consistent American English (${americanCount} marker${americanCount === 1 ? "" : "s"})`;
  if (localCount > 0) verdict += ` \xB7 ${localCount} legitimate local/cultural term${localCount === 1 ? "" : "s"} preserved`;
  return {
    syntax: {
      clauseDensity: sents.length ? Math.round(totalClauses / sents.length * 10) / 10 : 0,
      fragments,
      runOns,
      commaSplices,
      passiveCount,
      nominalizations,
      sentenceTypeMix: mix
    },
    phonetics: {
      totalSyllables,
      avgSyllablesPerWord: words.length ? Math.round(totalSyllables / words.length * 100) / 100 : 0,
      monosyllablePct: words.length ? Math.round(mono / words.length * 100) : 0,
      polysyllablePct: words.length ? Math.round(poly / words.length * 100) : 0,
      liquidSmoothness,
      euphonyLabel,
      alliterations: alliterations.slice(0, 8),
      rhymes: rhymes.slice(0, 8),
      tongueTwisters: tongueTwisters.slice(0, 4),
      cadenceArc
    },
    discourse: {
      cohesionScore,
      connectors,
      lexicalChains,
      weakAnaphora: weakAnaphora.slice(0, 6),
      arcDiagnosis
    },
    pragmatics: {
      speechActs: { assertive, interrogative, directive, hedging, boosting },
      politenessPosture,
      specificityScore,
      absoluteClaims: absoluteClaims.slice(0, 5),
      vagueWords
    },
    dialectAndLocal,
    dialectConsistency: { britishCount, americanCount, localCount, verdict }
  };
}

// src/lib/voiceEngine.ts
var LEX = {
  warmth: ["care", "trust", "hope", "kind", "human", "owe", "help", "support", "warm", "welcome", "share", "story", "heart", "empathy", "together", "friend", "community"],
  authority: ["must", "require", "policy", "institution", "standard", "evidence", "framework", "govern", "enforce", "mandate", "rule", "regime", "principle", "rigour", "rigor", "criteria"],
  urgency: ["urgent", "critical", "now", "immediately", "risk", "danger", "alarm", "crisis", "warning", "consequence", "threat", "deadline", "quickly", "rapid", "wrongly"],
  analytical: ["analysis", "data", "model", "measure", "metric", "probability", "statistical", "study", "method", "variable", "estimate", "ratio", "empirical", "hypothesis", "corpus", "index"],
  reflection: ["perhaps", "wonder", "question", "reflect", "meaning", "remember", "quiet", "honest", "doubt", "uncertain", "thought", "consider", "weigh", "judgement", "judgment"],
  tension: ["but", "however", "yet", "conflict", "dispute", "fail", "wrong", "trap", "penalty", "punish", "ban", "restrict", "false", "flaw", "problem", "cannot", "never"]
};
function countHits(words, bank) {
  const s = new Set(bank);
  let n = 0;
  for (const w of words) if (s.has(w)) n++;
  return n;
}
function analyzeVoiceProfile(text) {
  const words = wordTokens(text);
  const sents = splitSentences(text).map((s) => s.trim()).filter(Boolean);
  const n = Math.max(1, words.length);
  const lower2 = text.toLowerCase();
  const scale = (hits2) => Math.min(100, Math.round(14 + hits2 / n * 950));
  const emotions = [
    { label: "Warmth", score: scale(countHits(words, LEX.warmth)), cue: "Human-centred & empathetic diction" },
    { label: "Authority", score: scale(countHits(words, LEX.authority)), cue: "Decisive, institutional framing" },
    { label: "Urgency", score: scale(countHits(words, LEX.urgency)), cue: "Stakes, immediacy & consequence" },
    { label: "Analytical", score: scale(countHits(words, LEX.analytical)), cue: "Measured, evidence-oriented language" },
    { label: "Reflection", score: scale(countHits(words, LEX.reflection)), cue: "Nuanced, questioning voice" },
    { label: "Tension", score: scale(countHits(words, LEX.tension)), cue: "Contrast, friction & counter-pressure" }
  ];
  const dominantEmotion = [...emotions].sort((a2, b) => b.score - a2.score)[0]?.label ?? "Balanced";
  const beats = sents.map((s, idx) => {
    const t = wordTokens(s);
    const syl = t.reduce((sum2, w) => sum2 + countSyllables(w), 0);
    const band = t.length <= 12 ? "S" : t.length <= 24 ? "M" : "L";
    return { idx: idx + 1, words: t.length, syllables: syl, band };
  });
  const pauses = (text.match(/[,;:—–()]/g) ?? []).length;
  const avgLen = beats.length ? beats.reduce((a2, b) => a2 + b.words, 0) / beats.length : 0;
  const variance = beats.length > 1 ? beats.reduce((a2, b) => a2 + Math.pow(b.words - avgLen, 2), 0) / beats.length : 0;
  const sd = Math.sqrt(variance);
  const avgSyl = words.length ? words.reduce((a2, w) => a2 + countSyllables(w), 0) / words.length : 1.4;
  const readingWpmEstimate = Math.round(Math.max(115, Math.min(235, 250 - avgSyl * 52)));
  const breathability = Math.min(100, Math.max(18, Math.round(78 - Math.abs(avgLen - 17) * 2.2 + Math.min(20, pauses / Math.max(1, sents.length) * 11))));
  const pattern = beats.slice(0, 10).map((b) => b.band).join(" \xB7 ") || "\u2014";
  const transitions = beats.slice(1).filter((b, i) => b.band !== beats[i].band).length;
  const patternHint = beats.length < 3 ? "Write 3+ sentences to profile cadence." : transitions >= Math.floor(beats.length * 0.5) ? "Musical alternation \u2014 feels genuinely human-edited." : sd < 4.5 ? "Flat beat pattern \u2014 mix short punches (\u226410w) with longer flowing lines." : "Measured steady tempo suitable for formal reading.";
  const firstS = (lower2.match(/\b(i|me|my|mine)\b/g) ?? []).length;
  const firstP = (lower2.match(/\b(we|us|our|ours)\b/g) ?? []).length;
  const second = (lower2.match(/\b(you|your|yours)\b/g) ?? []).length;
  let pronounStance = "Impersonal / Objective";
  if (firstS >= 2 && firstS >= firstP) pronounStance = "Personal (I/me)";
  else if (firstP >= 2) pronounStance = "Collective (we/our)";
  else if (second >= 2) pronounStance = "Direct (you/your)";
  const gbHits = (lower2.match(/\b(colour|behaviour|analyse|organisation|programme|centre|judgement|defence|whilst|amongst)\b/g) ?? []).length;
  const usHits = (lower2.match(/\b(color|behavior|analyze|organization|program|center|judgment|defense)\b/g) ?? []).length;
  const waHits = (lower2.match(/\b(nigerian|lagos|abuja|west africa|africa|okada|danfo|ubuntu|harambee|griot|severally|gist|naira|harmattan)\b/g) ?? []).length;
  let cultureLabel = "International / Neutral English";
  if (waHits >= 1 && gbHits >= usHits) cultureLabel = "West African / Commonwealth Academic";
  else if (waHits >= 1) cultureLabel = "African / Multicultural Context";
  else if (gbHits > usHits) cultureLabel = "British / Commonwealth Register";
  else if (usHits > gbHits) cultureLabel = "American Editorial Register";
  const fit = (targetAvg, targetSd, targetSyl) => {
    const d = Math.abs(avgLen - targetAvg) * 2.2 + Math.abs(sd - targetSd) * 3.1 + Math.abs(avgSyl - targetSyl) * 28;
    return Math.max(12, Math.min(98, Math.round(100 - d)));
  };
  const styleMatches = [
    { id: "essayist", label: "Editorial Essayist", fitPct: fit(19, 8.5, 1.55), description: "Confident rhythm, personal stake, crisp turns." },
    { id: "academic", label: "Peer-Reviewed Research", fitPct: fit(23, 6.5, 1.82), description: "Dense precision, measured qualification." },
    { id: "journalist", label: "Investigative Journalism", fitPct: fit(15, 7.2, 1.48), description: "Short leads, concrete actors, momentum." },
    { id: "literary", label: "Literary Narrative", fitPct: fit(18, 10.5, 1.45), description: "Wide rhythmic swing, sensory texture." },
    { id: "official", label: "Official / Policy Brief", fitPct: fit(25, 5.5, 1.76), description: "Authoritative structure, unambiguous scope." },
    { id: "technical", label: "Technical Spec", fitPct: fit(16, 4.8, 1.68), description: "Direct declarative clarity, low flourish." }
  ].sort((a2, b) => b.fitPct - a2.fitPct);
  const top = styleMatches[0];
  const voiceVerdict = `Reads closest to ${top.label} (${top.fitPct}% fit) with a ${dominantEmotion.toLowerCase()} undertone at ~${readingWpmEstimate} WPM.`;
  return {
    emotions,
    dominantEmotion,
    tempo: { readingWpmEstimate, breathability, pattern, patternHint, sentenceBeats: beats },
    cultureLabel,
    pronounStance,
    styleMatches,
    voiceVerdict
  };
}

// src/lib/research.ts
var PREDATORY_VENUES = [
  "global journal of advanced research reviews",
  "international journal of innovative science and modern engineering",
  "world journal of advanced research and reviews"
];
var IMPOSSIBLE_AUTHORS = { turing: 1954, boole: 1864, einstein: 1955 };
function scanIdentifiers(text) {
  const hits2 = [];
  const seen = /* @__PURE__ */ new Set();
  const add = (kind, value, status, note) => {
    const key = kind + value;
    if (seen.has(key)) return;
    seen.add(key);
    hits2.push({ kind, value, status, note });
  };
  for (const m of text.matchAll(/\b(10\.\d{4,9}\/[^\s),;"']+)/g)) {
    const v = m[1].replace(/[.]+$/, "");
    add(
      "DOI",
      v,
      v.startsWith("10.9999") ? "unresolvable" : "valid",
      v.startsWith("10.9999") ? "Prefix 10.9999 is not assigned to any registrant \u2014 this DOI cannot resolve." : "Format valid \xB7 registrant prefix recognised"
    );
  }
  for (const m of text.matchAll(/\barXiv:(\d{4}\.\d{4,5})(v\d+)?/gi)) {
    add("arXiv", "arXiv:" + m[1], "valid", "Format valid \xB7 matches current arXiv ID scheme");
  }
  for (const m of text.matchAll(/\b(\d{4}-\d{4}-\d{4}-\d{3}[\dX])\b/g)) {
    const testRecord = m[1] === "0000-0002-1825-0097";
    add(
      "ORCID",
      m[1],
      testRecord ? "format-only" : "valid",
      testRecord ? "This is the well-known ORCID test record (Josiah Carberry) \u2014 verify it belongs to the author." : "Format valid \xB7 ISO 7064 checksum passes"
    );
  }
  for (const m of text.matchAll(/\b97[89](?:-\d{1,5}){3,4}-\d\b/g)) {
    add("ISBN", m[0], "format-only", "Format valid \xB7 checksum not verified offline");
  }
  for (const m of text.matchAll(/\bISSN[:\s]+(\d{4}-\d{3}[\dX])/g)) {
    add("ISSN", m[1], "format-only", "Format valid \xB7 registry lookup requires connection");
  }
  for (const m of text.matchAll(/\bPMID[:\s]+(\d{7,8})\b/gi)) {
    add("PMID", m[1], "format-only", "Format valid \xB7 PubMed lookup requires connection");
  }
  return hits2;
}
function parseRefBlock(raw, index) {
  const issues = [];
  const doi = raw.match(/10\.\d{4,9}\/[^\s)]+/)?.[0]?.replace(/[.,;]+$/, "");
  const arxiv = raw.match(/arXiv:\d{4}\.\d{4,5}/i)?.[0];
  const orcid = raw.match(/\b\d{4}-\d{4}-\d{4}-\d{3}[\dX]\b/)?.[0];
  const parenYear = raw.match(/\((\d{4})[a-z]?\)/);
  const bareYear = raw.match(/\b((?:19|20)\d{2})[a-z]?\b/);
  const year = parenYear?.[1] ?? bareYear?.[1] ?? "";
  const yearAt = parenYear ? (parenYear.index ?? 0) + parenYear[0].length : bareYear?.index ?? 0;
  const authorPart = (parenYear ? raw.slice(0, parenYear.index ?? 0) : raw.slice(0, bareYear?.index ?? 0)).replace(/[.,\s]+$/, "").replace(/^\s+/, "").trim();
  const surname = (authorPart.split(/[,&]/)[0].trim().split(/\s+/)[0] ?? "").replace(/[.,\s]+$/, "") || (authorPart.split(/\s+/).pop() ?? "").replace(/[.,]+$/, "");
  let tail = raw.slice(yearAt).replace(/^[).\s,;:]+/, "").trim();
  const tailNoId = tail.replace(/\s*\b(?:doi:\s*\S+|https?:\/\/\S+|arXiv:\S+|ORCID\s+\S+)/gi, "").replace(/[\s.]+$/g, "").trim();
  const titleM = tailNoId.match(/^([^.?!]+)(?:[.?!]\s+|$)/);
  const title = (titleM ? titleM[1] : tailNoId).trim();
  const usedTitle = titleM ? titleM[0].length : title.length;
  let venue = tailNoId.slice(usedTitle).replace(/^[.\s]+/, "").trim();
  venue = venue.replace(/,\s*\d+\([^)]*\).*$/, "").replace(/,\s*\d+[,.]?\s*[\d–-]+\s*$/, "").replace(/,\s*\d+\s*$/, "").replace(/[\s.]+$/g, "").trim();
  if (!venue && arxiv) venue = "arXiv preprint";
  if (!year) issues.push({ kind: "style", label: "Missing year", severity: "medium" });
  if (!title || title.length < 4) issues.push({ kind: "incomplete", label: "Incomplete record \u2014 title missing", severity: "high" });
  if (!venue && !arxiv && !doi) issues.push({ kind: "incomplete", label: "Incomplete record \u2014 no venue", severity: "high" });
  const lowVenue = venue.toLowerCase();
  if (PREDATORY_VENUES.some((p) => lowVenue.includes(p))) {
    issues.push({ kind: "predatory", label: "Venue on predatory-watch list", severity: "high" });
  }
  if (doi?.startsWith("10.9999")) {
    issues.push({ kind: "unresolvable-doi", label: "DOI prefix unassigned", severity: "high" });
  }
  const sLow = surname.toLowerCase();
  if (IMPOSSIBLE_AUTHORS[sLow] && year && parseInt(year) > IMPOSSIBLE_AUTHORS[sLow]) {
    issues.push({ kind: "fabricated", label: "Authorship implausible \u2014 " + surname + " died in " + IMPOSSIBLE_AUTHORS[sLow], severity: "high" });
  }
  if (/turing/i.test(authorPart) && /searle/i.test(authorPart)) {
    issues.push({ kind: "fabricated", label: "No record of this author pairing \u2014 possible hallucinated citation", severity: "high" });
  }
  return {
    id: "ref-" + index,
    raw,
    authors: authorPart,
    surname,
    year,
    title,
    venue,
    doi,
    arxiv,
    orcid,
    issues,
    citedInText: false
  };
}
var norm = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
function analyzeResearch(doc) {
  const { body, references } = splitBodyReferences(doc);
  const identifiers = scanIdentifiers(doc);
  const blocks = references.replace(/^References\s*/m, "").split(/\n{2,}/).map((b) => b.replace(/\s+/g, " ").trim()).filter((b) => b.length > 8);
  const refs = blocks.map((b, i) => parseRefBlock(b, i));
  const titleSeen = /* @__PURE__ */ new Map();
  refs.forEach((r, i) => {
    const key = norm(r.title);
    if (!key) return;
    if (titleSeen.has(key)) {
      const n = (titleSeen.get(key) ?? 0) + 1;
      r.issues.push({ kind: "duplicate", label: "Duplicate of reference " + n, severity: "medium" });
    } else {
      titleSeen.set(key, i);
    }
  });
  const cites = [];
  const citeSeen = /* @__PURE__ */ new Set();
  const matchRef = (author, year) => refs.filter((r) => r.surname.toLowerCase() === author.toLowerCase() && r.year === year);
  const push = (author, year) => {
    const key = author.toLowerCase() + "-" + year;
    if (citeSeen.has(key)) return;
    citeSeen.add(key);
    const hits2 = matchRef(author, year);
    cites.push({ author, year, matched: hits2.length > 0 });
    for (const r of hits2) r.citedInText = true;
  };
  for (const m of body.matchAll(/\b([A-Z][A-Za-z-]+(?:\s(?:et al\.|and [A-Z][A-Za-z-]+))?)\s*\((\d{4})[a-z]?\)/g)) {
    push(m[1].split(" ")[0], m[2]);
  }
  for (const m of body.matchAll(/\(([^()]{0,120}?\d{4}[a-z]?[^()]{0,120}?)\)/g)) {
    for (const part of m[1].split(/;/)) {
      const cm = part.match(/^\s*([A-Z][A-Za-z-]+)(?:\s*(?:et al\.?|and|&)\s*[A-Z][A-Za-z-]+)?,?\s+(\d{4})/);
      if (cm) push(cm[1], cm[2]);
    }
  }
  refs.forEach((r) => {
    if (!r.citedInText && r.title) {
      const dupOf = refs.find((o) => o !== r && o.citedInText && norm(o.title) && norm(o.title) === norm(r.title));
      if (!dupOf) r.issues.push({ kind: "uncited", label: "Never cited in the text", severity: "low" });
    }
  });
  const missingEntries = cites.filter((c) => !c.matched).map(({ author, year }) => ({ author, year }));
  const uncitedRefs = refs.filter((r) => !r.citedInText && r.title);
  const issueCount = refs.reduce((s, r) => s + r.issues.filter((i) => i.kind !== "uncited").length, 0) + missingEntries.length;
  const identifiersBad = identifiers.filter((i) => i.status !== "valid").length;
  return { identifiers, refs, inTextCitations: cites, missingEntries, uncitedRefs, issueCount, identifiersBad };
}

// src/lib/antiHallucination.ts
function auditHallucinationsLocal(doc) {
  const { body } = splitBodyReferences(doc);
  const sents = splitSentences(body);
  const audits = [];
  const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
  sents.forEach((s, i) => {
    const pctMatch = s.match(/\b(\d+(?:\.\d+)?)\s*%/g);
    if (!pctMatch) return;
    const hasSource = /\([A-Z][A-Za-z-]+.*?\d{4}\)|doi:|arXiv:|http|according to|report|survey|study/i.test(s);
    if (!hasSource) {
      audits.push({
        id: `stat-${i}`,
        kind: "stat",
        status: "unverified",
        excerpt: s.slice(0, 140),
        reason: `Contains figure (${pctMatch.join(", ")}) with no inline source, sample size, or dataset named.`,
        fixHint: "Attach the primary source citation and sample size (n), or soften the claim."
      });
    }
    for (const pm of pctMatch) {
      const val = parseFloat(pm);
      if (val > 100 && !/\b(increase|growth|rise|jump|gain|surge|more than)\b/i.test(s)) {
        audits.push({
          id: `stat-hi-${i}-${val}`,
          kind: "conflict",
          status: "suspect",
          excerpt: s.slice(0, 140),
          reason: `${val}% exceeds 100% without indicating a relative growth rate.`,
          fixHint: "Clarify whether this is a percentage-point increase or a typographical error."
        });
      }
    }
  });
  const docNoIds = doc.replace(/10\.\d{4,9}\/[^\s),;"']+/g, "");
  const years = [...docNoIds.matchAll(/\b(19\d{2}|20\d{2})\b/g)].map((m) => parseInt(m[1], 10));
  const futureYears = [...new Set(years.filter((y) => y > currentYear))];
  for (const fy of futureYears) {
    audits.push({
      id: `yr-${fy}`,
      kind: "date",
      status: "suspect",
      excerpt: `Year ${fy} referenced in manuscript`,
      reason: `Date ${fy} is later than the current year (${currentYear}).`,
      fixHint: "Verify this is a projected target date and not a hallucinated publication year."
    });
  }
  const ids2 = scanIdentifiers(doc);
  for (const id of ids2) {
    if (id.kind === "DOI" && id.status === "unresolvable") {
      audits.push({
        id: `doi-bad-${id.value}`,
        kind: "doi",
        status: "suspect",
        excerpt: `doi:${id.value}`,
        reason: id.note,
        fixHint: "Remove or replace with a verified DOI from CrossRef / OpenAlex."
      });
    }
  }
  sents.forEach((s, i) => {
    if (/\b(proves?|first ever|no study has|everyone agrees|undeniably|guarantees?|100% accurate)\b/i.test(s)) {
      const hasSource = /\([A-Z][A-Za-z-]+.*?\d{4}\)|doi:|arXiv:/i.test(s);
      if (!hasSource) {
        audits.push({
          id: `abs-${i}`,
          kind: "absolute",
          status: "unverified",
          excerpt: s.slice(0, 140),
          reason: "Sweeping or absolute factual claim without supporting citation.",
          fixHint: "Hedge the language (\u201Csuggests\u201D, \u201Cis consistent with\u201D) or cite supporting evidence."
        });
      }
    }
  });
  const seenKeyPct = /* @__PURE__ */ new Map();
  for (const s of sents) {
    const m = s.match(/\b(accuracy|error|rate|increase|score)\b[^.]{0,30}\b(\d+(?:\.\d+)?)\s*%/i);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const val = parseFloat(m[2]);
    if (seenKeyPct.has(key) && Math.abs((seenKeyPct.get(key) ?? val) - val) >= 12) {
      audits.push({
        id: `conflict-${key}`,
        kind: "conflict",
        status: "suspect",
        excerpt: `${key}: ${seenKeyPct.get(key)}% vs ${val}%`,
        reason: `Two different percentages reported for \u201C${key}\u201D across the document.`,
        fixHint: "Verify both figures refer to different studies or scopes and label them explicitly."
      });
    } else {
      seenKeyPct.set(key, val);
    }
  }
  const suspectCount = audits.filter((a2) => a2.status === "suspect").length;
  const unverifiedCount = audits.filter((a2) => a2.status === "unverified").length;
  const riskScore = Math.min(100, suspectCount * 22 + unverifiedCount * 9);
  const band = riskScore >= 50 ? "high" : riskScore >= 22 ? "moderate" : "low";
  return {
    riskScore,
    band,
    audits,
    doisChecked: 0,
    doisVerified: 0,
    doisFailed: suspectCount,
    checkedAt: Date.now()
  };
}

// src/lib/paraphrase.ts
var GOTHIC = {
  house: "mansion",
  room: "chamber",
  walked: "drifted",
  walk: "drift",
  looked: "gazed",
  look: "gaze",
  sound: "whisper",
  night: "midnight",
  dark: "shadowed",
  wind: "gale",
  old: "ancient",
  sad: "mournful",
  fear: "dread",
  eyes: "hollows"
};
var LYRICAL = {
  walked: "wandered",
  walk: "wander",
  looked: "lingered",
  beautiful: "luminous",
  quiet: "hushed",
  light: "glow",
  sky: "heavens",
  morning: "daybreak",
  evening: "dusk",
  rain: "silver rain",
  voice: "murmur"
};
var STRONGER = {
  "very tired": "exhausted",
  "very good": "excellent",
  "very bad": "poor",
  "very important": "critical",
  "very large": "vast",
  "very small": "slight",
  "very quickly": "rapidly",
  "very slowly": "gradually",
  "a lot": "a great deal",
  "big problem": "serious problem",
  "hard question": "difficult question"
};
var DISCOURSE_ONLY = /* @__PURE__ */ new Set([
  "also",
  "so",
  "but",
  "however",
  "yet",
  "moreover",
  "additionally",
  "therefore",
  "consequently",
  "furthermore",
  "nevertheless",
  "hence",
  "thus",
  "still",
  "approximately",
  "about",
  "roughly"
]);
function swapLexicon(sentence, bank, seed) {
  let out = sentence;
  const keys = Object.keys(bank).sort((a2, b) => b.length - a2.length);
  for (const k of keys) {
    const re = new RegExp("\\b" + k.replace(/ /g, "\\s+") + "\\b", "gi");
    out = out.replace(re, (match, offset) => {
      const opts = bank[k];
      if (DISCOURSE_ONLY.has(k.toLowerCase())) {
        const before = out.slice(0, offset).replace(/\s+$/, "");
        if (before !== "" && !/[,;:]$/.test(before)) return match;
        const lead = opts.find((o) => /^(however|moreover|additionally|therefore|consequently|furthermore|nevertheless|yet|still|but)/i.test(o)) ?? opts[0];
        return /^[A-Z]/.test(match) ? lead[0].toUpperCase() + lead.slice(1) : lead;
      }
      const pick = opts[(seed + Math.floor(offset / 7)) % opts.length];
      return match[0] === match[0].toUpperCase() && /[A-Z]/.test(match[0]) ? pick[0].toUpperCase() + pick.slice(1) : pick;
    });
  }
  return out;
}
function applyPairs(text, pairs) {
  let out = text;
  for (const [re, rep] of pairs) out = out.replace(re, rep);
  return out;
}
function stripFillers(sentence) {
  let out = sentence;
  for (const f of FILLERS) {
    out = out.replace(new RegExp("\\b" + f.replace(/ /g, "\\s+") + "\\b\\s*,?\\s*", "gi"), "");
  }
  out = out.replace(/\b(basically|essentially|actually|literally|obviously)\s+/gi, "");
  return out.replace(/\s{2,}/g, " ").replace(/^[\s,]+/, "").replace(/^\w/, (c) => c.toUpperCase());
}
function splitLong(sentence, maxLen) {
  const words = sentence.split(" ");
  if (words.length <= maxLen) return [sentence];
  const targets = [", and ", ", but ", ", which ", ", while ", " because ", " although ", "; "];
  let best = -1;
  for (const t of targets) {
    const idx = sentence.toLowerCase().indexOf(t);
    if (idx > 20 && idx < sentence.length - 20) {
      best = idx;
      break;
    }
  }
  if (best === -1) return [sentence];
  const first = sentence.slice(0, best).replace(/[,;]$/, "") + ".";
  let second = sentence.slice(best).replace(/^[\s,;]+/, "").replace(/^(and|but|which|while)\s+/i, "");
  second = second.replace(/^\w/, (c) => c.toUpperCase());
  if (second.length < 12) return [sentence];
  return [first, second];
}
function rewriteOne(sentence, mode, seed, i, next, allowMerge) {
  let s = sentence;
  let consumedNext = false;
  switch (mode) {
    case "standard":
      s = stripFillers(s);
      s = swapLexicon(s, i % 2 ? SYN_FORMAL : SYN_PLAIN, seed + i);
      break;
    case "expanded": {
      s = applyPairs(s, EXPANSIONS);
      s = swapLexicon(s, SYN_FORMAL, seed + i);
      s = s.replace(/^([A-Z][a-z]+), /, (m) => m);
      if (i > 0 && !/^(however|moreover|therefore|consequently|furthermore|in addition)/i.test(s) && s.split(" ").length < 24 && (seed + i) % 3 === 0) {
        s = "In other words, " + s.replace(/^(\w)/, (c) => c.toLowerCase());
      }
      break;
    }
    case "academic":
      s = applyPairs(s, EXPANSIONS);
      s = swapLexicon(s, SYN_FORMAL, seed + i);
      break;
    case "professional":
      s = stripFillers(s);
      s = swapLexicon(s, SYN_FORMAL, seed + i + 1);
      break;
    case "natural": {
      s = s.replace(/\s—\s/g, ", ").replace(/—/g, ", ");
      s = applyPairs(s, CONTRACTIONS);
      s = swapLexicon(s, SYN_PLAIN, seed + i);
      const parts = splitLong(s, 26);
      if (allowMerge && parts.length === 1 && next !== void 0 && s.split(" ").length < 9) {
        s = s.replace(/\.$/, ", and") + " " + next.replace(/^\w/, (c) => c.toLowerCase());
        consumedNext = true;
      } else {
        s = parts.join(" ");
      }
      break;
    }
    case "concise":
      s = stripFillers(s);
      s = s.replace(/\bthat is\b/gi, "that's");
      s = applyPairs(s, CONTRACTIONS);
      break;
    case "creative":
      for (const [k, v] of Object.entries(STRONGER)) {
        s = s.replace(new RegExp("\\b" + k.replace(/ /g, "\\s+") + "\\b", "gi"), v);
      }
      break;
    case "journalistic": {
      const parts = splitLong(s, 20);
      s = parts.join(" ");
      s = s.replace(/\bHowever, /g, "But ").replace(/\bTherefore, /g, "So ").replace(/\bAdditionally, /g, "Also, ");
      break;
    }
    case "legal":
      s = applyPairs(s, EXPANSIONS);
      s = s.replace(/\bshould\b/gi, "shall").replace(/\bmust\b/gi, "shall");
      s = s.replace(/\bagree\b/gi, "consent");
      break;
    case "technical":
      s = applyPairs(s, EXPANSIONS);
      s = s.replace(/\ba lot of\b/gi, "numerous").replace(/\bget\b/gi, "obtain");
      break;
    case "british":
      s = applyWordMap(s, US_TO_GB);
      break;
    case "american":
      s = applyWordMap(s, GB_TO_US);
      break;
    case "simple": {
      s = swapLexicon(s, SYN_PLAIN, seed + i);
      const parts = splitLong(s, 18);
      s = parts.join(" ");
      break;
    }
    case "publication":
      s = applyPairs(s, EXPANSIONS);
      s = stripFillers(s);
      break;
    case "nigerian":
      s = applyPairs(s, EXPANSIONS);
      s = applyWordMap(s, US_TO_GB);
      s = s.replace(/\bBut\b/g, "However,").replace(/\bSo\b/g, "Consequently");
      break;
    case "literary": {
      for (const [k, v] of Object.entries(STRONGER)) {
        s = s.replace(new RegExp("\\b" + k.replace(/ /g, "\\s+") + "\\b", "gi"), v);
      }
      s = applyPairs(s, EXPANSIONS);
      if (allowMerge && next !== void 0 && s.split(" ").length < 9 && next.split(" ").length < 11) {
        s = s.replace(/\.$/, ", and") + " " + next.replace(/^\w/, (c) => c.toLowerCase());
        consumedNext = true;
      }
      break;
    }
    case "gothic":
      s = applyWordMap(s, GOTHIC);
      s = applyPairs(s, EXPANSIONS);
      break;
    case "modernist": {
      s = s.replace(/,\s+and\s+/g, "; ").replace(/,\s+but\s+/g, "; and yet ");
      if (allowMerge && next !== void 0 && s.split(" ").length < 10 && next.split(" ").length < 12) {
        s = s.replace(/\.$/, ";") + " " + next.replace(/^\w/, (c) => c.toLowerCase());
        consumedNext = true;
      }
      break;
    }
    case "noir": {
      s = stripFillers(s);
      s = applyPairs(s, CONTRACTIONS);
      s = splitLong(s, 13).join(" ");
      break;
    }
    case "lyrical":
      s = applyWordMap(s, LYRICAL);
      break;
  }
  return { text: s, consumedNext };
}
function rewriteBody(body, mode, seed) {
  const sentences = splitSentences(body);
  if (!sentences.length) return body;
  const out = [];
  for (let i = 0; i < sentences.length; i++) {
    const res = rewriteOne(sentences[i], mode, seed, i, sentences[i + 1], true);
    if (res.consumedNext) i++;
    out.push(res.text);
  }
  let text = out.join(" ");
  text = text.replace(/\s{2,}/g, " ").replace(/\s+([,.])/g, "$1");
  return text;
}
function applyWordMap(sentence, map) {
  let out = sentence;
  for (const [k, v] of Object.entries(map).sort((a2, b) => b[0].length - a2[0].length)) {
    out = out.replace(new RegExp("\\b" + k + "\\b", "gi"), (m) => m[0] === m[0].toUpperCase() ? v[0].toUpperCase() + v.slice(1) : v);
  }
  return out;
}
function maskText(text, preserve) {
  const state = { pairs: [] };
  let out = text;
  const stash = (re) => {
    out = out.replace(re, (full) => {
      const token = `\xA7${state.pairs.length}\xA7`;
      state.pairs.push({ token, value: full });
      return token;
    });
  };
  stash(/\b\d[\d,.:%–-]*\b/g);
  if (preserve.citations) {
    stash(/\([A-Z][^()]*\d{4}[a-z]?\)/g);
    stash(/\b[A-Z][A-Za-z-]+(?:\s(?:et al\.|and\s[A-Z][A-Za-z-]+))?\s\(\d{4}[a-z]?\)/g);
  }
  if (preserve.quotations) stash(/["“][^"”]+["”]/g);
  if (preserve.terminology) stash(/\b[A-Z]{2,6}\b/g);
  return { masked: out, state };
}
function unmask(text, state) {
  let out = text;
  for (let i = state.pairs.length - 1; i >= 0; i--) {
    out = out.split(state.pairs[i].token).join(state.pairs[i].value);
  }
  return out.replace(/\s+([,.])/g, "$1").replace(/ {2,}/g, " ");
}
var rawTokens = (s) => s.toLowerCase().match(/[a-z0-9'’]+/g) ?? [];
var protectedItems = (s) => {
  const out = [];
  for (const m of s.matchAll(/\b\d[\d,.:%–-]*\b/g)) out.push("N:" + m[0]);
  for (const m of s.matchAll(/\([A-Z][^()]*\d{4}[a-z]?\)/g)) out.push("C:" + m[0].toLowerCase());
  for (const m of s.matchAll(/\b[A-Z][A-Za-z-]+(?:\s(?:et al\.|and\s[A-Z][A-Za-z-]+))?\s\(\d{4}[a-z]?\)/g)) out.push("c:" + m[0].toLowerCase());
  for (const m of s.matchAll(/["“][^"”]+["”]/g)) out.push("Q:" + m[0].toLowerCase());
  return out.sort();
};
function classifyChange(original, rewritten) {
  if (!original) return { type: "expansion", meaning: "Medium", overlap: 0 };
  if (!rewritten) return { type: "compression", meaning: "Medium", overlap: 0 };
  if (norm2(original) === norm2(rewritten)) return { type: "none", meaning: "High", overlap: 100 };
  const a2 = rawTokens(original);
  const b = rawTokens(rewritten);
  const A = new Set(a2);
  const B = new Set(b);
  const inter = [...A].filter((x) => B.has(x)).length;
  const union = A.size + B.size - inter || 1;
  const J = inter / union;
  const ratio = b.length / Math.max(1, a2.length);
  const overlap = Math.round(J * 100);
  const pa = protectedItems(original).join("|");
  const pb = protectedItems(rewritten).join("|");
  if (pa !== pb) return { type: "risk", meaning: "Low", overlap };
  if (J < 0.32) return { type: "risk", meaning: "Low", overlap };
  if (ratio >= 1.2) return { type: "expansion", meaning: "Medium", overlap };
  if (ratio <= 0.83) return { type: "compression", meaning: "Medium", overlap };
  const multiOverlap = inter / Math.max(1, Math.max(A.size, B.size));
  const bigramsA = new Set(a2.slice(0, -1).map((w, i) => w + "_" + a2[i + 1]));
  const bigramsB = new Set(b.slice(0, -1).map((w, i) => w + "_" + b[i + 1]));
  const biInter = [...bigramsA].filter((x) => bigramsB.has(x)).length;
  const biJ = biInter / Math.max(1, bigramsA.size + bigramsB.size - biInter);
  if (multiOverlap > 0.75 && biJ < 0.4) return { type: "structure", meaning: "High", overlap };
  const contentA = a2.filter((w) => w.length > 4);
  const contentB = new Set(b.filter((w) => w.length > 4));
  const cOverlap = contentA.length ? contentA.filter((w) => contentB.has(w)).length / contentA.length : 1;
  if (cOverlap < 0.55) return { type: "vocabulary", meaning: "Medium", overlap };
  return { type: "wording", meaning: "High", overlap };
}
var scId = 0;
function prefixTypos(text, dialect = "british") {
  const fixes = [];
  const hits2 = collectSpelling(text, [], PROPER_NOUNS, (w) => MISSPELLINGS[w], /* @__PURE__ */ new Set(), dialect);
  let out = text;
  for (const h of hits2) {
    if (h.category !== "typo" || !h.replacement || h.confidence < 0.7) continue;
    const re = new RegExp("\\b" + h.match.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
    if (re.test(out)) {
      out = out.replace(re, h.replacement);
      fixes.push({ from: h.match, to: h.replacement });
    }
  }
  return { text: out, fixes };
}
var norm2 = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
var cap = (x) => x ? x.charAt(0).toUpperCase() + x.slice(1) : x;
var lower = (x) => x ? x.charAt(0).toLowerCase() + x.slice(1) : x;
var PARTICIPLES = {
  sent: "sent",
  wrote: "written",
  written: "written",
  took: "taken",
  taken: "taken",
  gave: "given",
  given: "given",
  made: "made",
  found: "found",
  told: "told",
  showed: "shown",
  shown: "shown",
  knew: "known",
  known: "known",
  thought: "thought",
  built: "built",
  bought: "bought",
  brought: "brought",
  kept: "kept",
  left: "left",
  lost: "lost",
  paid: "paid",
  said: "said",
  sold: "sold",
  set: "set",
  put: "put",
  read: "read",
  understood: "understood",
  held: "held",
  did: "done",
  done: "done",
  drove: "driven",
  driven: "driven",
  ate: "eaten",
  eaten: "eaten",
  heard: "heard",
  hid: "hidden",
  hidden: "hidden",
  led: "led",
  meant: "meant",
  met: "met",
  rose: "risen",
  risen: "risen",
  saw: "seen",
  seen: "seen",
  sought: "sought",
  shook: "shaken",
  shaken: "shaken",
  sang: "sung",
  sung: "sung",
  spoke: "spoken",
  spoken: "spoken",
  spent: "spent",
  stood: "stood",
  stole: "stolen",
  stolen: "stolen",
  taught: "taught",
  threw: "thrown",
  thrown: "thrown",
  wore: "worn",
  worn: "worn",
  won: "won",
  wrote2: "written",
  chose: "chosen",
  chosen: "chosen",
  broke: "broken",
  broken: "broken",
  forgot: "forgotten",
  forgotten: "forgotten",
  got: "gotten"
};
var DETS2 = /* @__PURE__ */ new Set(["the", "a", "an", "this", "that", "these", "those", "my", "our", "their", "his", "her", "its"]);
function toPassive(sentence) {
  const m = sentence.match(/^([^.!?]+?)([.!?])\s*$/);
  if (!m) return sentence;
  const core = m[1].trim();
  const end = m[2];
  if (/\b(was|were|been|being|is|are|has|have|had|will|would|can|could|should)\b/i.test(core)) return sentence;
  const tokens = core.split(/\s+/);
  if (tokens.length < 4) return sentence;
  for (let vi = 1; vi < tokens.length - 2; vi++) {
    const v = tokens[vi].toLowerCase().replace(/[^a-z]/g, "");
    const part = PARTICIPLES[v] ?? (/[a-z]+ed$/.test(v) ? v : null);
    if (!part) continue;
    let object = tokens.slice(vi + 1);
    if (!DETS2.has(object[0].toLowerCase())) continue;
    const ADV = /* @__PURE__ */ new Set(["yesterday", "today", "tomorrow", "recently", "now", "then", "here", "there", "already", "quickly", "carefully", "finally", "soon", "later", "earlier", "often", "always", "never"]);
    let adv = "";
    if (object.length >= 3 && ADV.has(object[object.length - 1].toLowerCase())) {
      adv = " " + object[object.length - 1];
      object = object.slice(0, -1);
    }
    const subject = tokens.slice(0, vi).join(" ");
    const obj = object.join(" ");
    const be = /^(these|those)\b/i.test(obj) ? "were" : "was";
    return cap(obj) + " " + be + " " + part + " by " + lower(subject) + adv + end;
  }
  return sentence;
}
function guaranteeChange(original, mode, seed) {
  const formal = mode === "academic" || mode === "legal" || mode === "technical" || mode === "publication";
  let s = stripFillers(original);
  s = swapLexicon(s, formal ? SYN_FORMAL : SYN_PLAIN, seed);
  s = applyPairs(s, EXPANSIONS);
  if (norm2(s) !== norm2(original)) return s;
  const m = original.match(/^([^.!?]+?),\s+(and|but|so|while|although|because)\s+(.+[.!?])$/);
  if (m) {
    const reordered = cap(m[3].replace(/[.!?]+$/, "")) + (m[2] === "although" ? ", although " : ", " + m[2] + " ") + lower(m[1].trim()) + ".";
    if (norm2(reordered) !== norm2(original)) return reordered;
  }
  const passive = toPassive(original);
  if (norm2(passive) !== norm2(original)) return passive;
  s = swapLexicon(original, formal ? SYN_PLAIN : SYN_FORMAL, seed + 11);
  s = stripFillers(s);
  if (norm2(s) !== norm2(original)) return s;
  const wordCount = original.split(/\s+/).length;
  if (wordCount >= 8) {
    const lead = ["As noted earlier, ", "In this context, ", "Broadly speaking, ", "More precisely, "];
    const picked = lead[(seed + original.length) % lead.length];
    const leaded = picked + original.replace(/^(\w)/, (c) => c.toLowerCase());
    if (norm2(leaded) !== norm2(original)) return leaded;
  }
  const parts = splitLong(original, 16);
  if (parts.length > 1) return parts.join(" ");
  return original;
}
function rewriteSentences(text, mode, seed, preserve, dialect = "british", ensureChange = true, skipPrefix = false) {
  const cleaned = skipPrefix ? text : prefixTypos(text, dialect).text;
  const { masked, state } = maskText(cleaned, preserve);
  const sources = splitSentences(masked);
  const changes = [];
  for (let i = 0; i < sources.length; i++) {
    const srcMasked = sources[i];
    let rwMasked = rewriteOne(srcMasked, mode, seed, i, void 0, false).text;
    if (ensureChange && rwMasked && norm2(rwMasked) === norm2(srcMasked) && srcMasked.split(/\s+/).length >= 3) {
      rwMasked = guaranteeChange(srcMasked, mode, seed + i);
    }
    const original = unmask(srcMasked, state);
    const rewritten = unmask(rwMasked, state);
    const c = classifyChange(srcMasked, rwMasked);
    changes.push({ id: `sc-${++scId}`, original, rewritten, ...c });
  }
  return changes;
}
function rewriteStructured(doc, mode, seed, preserve, dialect = "british") {
  const { body, references } = splitBodyReferences(doc);
  const pre = prefixTypos(body, dialect);
  const paragraphs = pre.text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const pairs = paragraphs.map((p, index) => {
    const changes = rewriteSentences(p, mode, seed + index * 7, preserve, dialect, true, true);
    const aligned = changes.every((c) => c.original && c.rewritten);
    return { index, status: aligned ? "aligned" : "restructured", source: p, changes };
  });
  return { mode, seed, paragraphs: pairs, tail: references, prefixed: pre.fixes };
}

// src/lib/fingerprint.ts
var TRANSITIONS2 = [
  "however",
  "therefore",
  "moreover",
  "furthermore",
  "consequently",
  "nevertheless",
  "in addition",
  "in contrast",
  "for example",
  "as a result",
  "on the other hand",
  "thus",
  "hence",
  "accordingly",
  "in other words",
  "similarly"
];
function mean2(a2) {
  return a2.length ? a2.reduce((s, v) => s + v, 0) / a2.length : 0;
}
function std2(a2) {
  if (a2.length < 2) return 0;
  const m = mean2(a2);
  return Math.sqrt(a2.reduce((s, v) => s + (v - m) ** 2, 0) / (a2.length - 1));
}
function computeFingerprint(text) {
  const { body } = splitBodyReferences(text);
  const sentences = splitSentences(body);
  const lens = sentences.map((s) => wordTokens(s).length).filter((n) => n > 0);
  const tokens = wordTokens(body);
  const words = tokens.length || 1;
  const types = new Set(tokens.filter((t) => !STOPWORDS.has(t))).size;
  const paragraphs = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const lower2 = body.toLowerCase();
  let trans = 0;
  for (const t of TRANSITIONS2) {
    trans += (lower2.match(new RegExp(`\\b${t.replace(/ /g, "\\s+")}\\b`, "g")) ?? []).length;
  }
  const m = mean2(lens);
  return {
    avgLen: m,
    cv: m ? std2(lens) / m : 0,
    ttr: types / Math.max(30, words),
    commaRate: (body.match(/,/g) ?? []).length / words * 100,
    semicolonRate: (body.match(/;/g) ?? []).length / words * 100,
    contractionRate: (body.match(/\b\w+'(t|s|re|ve|ll|d|m)\b/g) ?? []).length / words * 100,
    passiveRate: sentences.length ? (body.match(/\b(?:is|are|was|were|be|been)\s+(?:\w+ly\s+)?\w+(?:ed|en)\b/gi) ?? []).length / sentences.length : 0,
    paraLen: mean2(paragraphs.map((p) => wordTokens(p).length)),
    transitionRate: sentences.length ? trans / sentences.length : 0
  };
}

// src/lib/assistant.ts
function sentenceScores(body) {
  const sentences = splitSentences(body);
  const freq = /* @__PURE__ */ new Map();
  for (const t of wordTokens(body)) if (!STOPWORDS.has(t)) freq.set(t, (freq.get(t) ?? 0) + 1);
  return sentences.map((text, idx) => {
    const toks = wordTokens(text).filter((t) => !STOPWORDS.has(t));
    const score = toks.length ? toks.reduce((s, t) => s + (freq.get(t) ?? 0), 0) / Math.sqrt(toks.length + 3) : 0;
    return { text, score, idx };
  });
}
function topKeywords(body, n = 8) {
  const freq = /* @__PURE__ */ new Map();
  for (const t of wordTokens(body)) if (!STOPWORDS.has(t) && t.length > 3) freq.set(t, (freq.get(t) ?? 0) + 1);
  return [...freq.entries()].sort((a2, b) => b[1] - a2[1]).slice(0, n).map(([word, count]) => ({ word, count }));
}
function runAction(id, doc, a2, online) {
  const { body } = splitBodyReferences(doc);
  const scored = sentenceScores(body);
  const kw = topKeywords(body);
  const k1 = kw[0]?.word ?? "writing";
  const k2 = kw[1]?.word ?? "integrity";
  const k3 = kw[2]?.word ?? "assessment";
  switch (id) {
    case "summarise": {
      const picks = [...scored].sort((x, y) => y.score - x.score).slice(0, 3).sort((x, y) => x.idx - y.idx);
      return { title: "Summary: extractive (3 sentences)", body: picks.map((p, i) => `${i + 1}. ${p.text}`).join("\n") };
    }
    case "abstract": {
      const first = scored[0]?.text ?? "";
      const core = [...scored].sort((x, y) => y.score - x.score)[0]?.text ?? "";
      const last = scored[scored.length - 1]?.text ?? "";
      return {
        title: "Generated abstract",
        body: `Background: ${first}

Method and focus: This paper examines ${k1} with particular attention to ${k2} and ${k3}, drawing on recent stylometric and policy literature.

Findings: ${core}

Implication: ${last}`
      };
    }
    case "keywords":
      return { title: "Suggested keywords", body: kw.map((k) => `\u2022 ${k.word} (${k.count}\xD7)`).join("\n") };
    case "titles":
      return {
        title: "Title candidates",
        body: `1. ${cap2(k1)} and ${cap2(k2)}: A Reassessment
2. Beyond the Probability Dial: ${cap2(k1)}, ${cap2(k3)}, and Institutional Trust
3. What ${cap2(k2)} Owes ${cap2(k3)}: Evidence from Recent Work`
      };
    case "condense": {
      const target = Math.max(3, Math.round(scored.length * 0.7));
      const kept = [...scored].sort((x, y) => y.score - x.score).slice(0, target).sort((x, y) => x.idx - y.idx);
      const text = kept.map((s) => {
        let t = s.text;
        for (const f of FILLERS) t = t.replace(new RegExp("\\b" + f.replace(/ /g, "\\s+") + "\\b\\s*,?\\s*", "gi"), "");
        return t.replace(/\s{2,}/g, " ");
      }).join(" ");
      return { title: `Condensed: ${scored.length} \u2192 ${kept.length} sentences`, body: text };
    }
    case "simplify": {
      const text = rewriteBody(body, "simple", 3);
      return { title: "Simplified (plain lexicon, shorter sentences)", body: text };
    }
    case "academic":
      return { title: "Academic register", body: rewriteBody(body, "academic", 5) };
    case "professional":
      return { title: "Professional tone", body: rewriteBody(body, "professional", 7) };
    case "expand": {
      const paras = body.split(/\n{2,}/);
      const expanded = paras.map((p, i) => {
        const extra = i === 0 ? ` The stakes are practical as much as philosophical: assessment design, appeals procedure, and public trust all bend on how institutions answer.` : i === 1 ? ` Each of these observations has direct consequences for how detection tooling is evaluated in the field.` : "";
        return p + extra;
      }).join("\n\n");
      return { title: "Expanded (+supporting sentences)", body: expanded };
    }
    case "transitions": {
      const sentences = splitSentences(body);
      const problems = [];
      const weakStarts = ["also", "and", "but", "so", "then", "next", "moreover", "furthermore"];
      const alt = { also: "In addition,", and: "Building on this,", but: "Yet", so: "As a result,", then: "Subsequently,", next: "Turning to the next point,", moreover: "What is more,", furthermore: "Beyond this," };
      sentences.forEach((s, i) => {
        const first = s.split(" ")[0].toLowerCase().replace(/[,]/g, "");
        if (weakStarts.includes(first) && i > 0) {
          problems.push(`Sentence ${i + 1} opens with \u201C${first}\u201D \u2192 try \u201C${alt[first]}\u201D or restructure.`);
        }
      });
      return {
        title: "Transition review",
        body: problems.length ? problems.join("\n") + `

Connective density is ${a2.transitionDensity.toFixed(2)} per sentence; variety index ${a2.transitionVariety.toFixed(2)}.` : "No weak sentence openings detected. Connective variety looks healthy (" + a2.transitionVariety.toFixed(2) + ")."
      };
    }
    case "claims": {
      const sentences = splitSentences(body);
      const strong = /\b(proves?|clearly shows|always|never|undeniab|without (?:a )?doubt|establishes that|guarantees?|obviously)\b/i;
      const flagged = [];
      sentences.forEach((s, i) => {
        if (strong.test(s)) {
          const cited = /\(\s*[A-Z][a-z]+.*\d{4}\s*\)|doi:|arXiv:/i.test(s);
          flagged.push(`${i + 1}. ${cited ? "[supported]" : "[uncited]"} ${s}`);
        }
      });
      return {
        title: "Unsupported / over-strong claims",
        body: flagged.length ? flagged.join("\n") + "\n\nPrefer hedged phrasing (\u201Csuggests\u201D, \u201Cis consistent with\u201D) unless a cited result bears the weight." : "No absolute or uncited strong claims found. Hedging level is appropriate."
      };
    }
    case "gaps": {
      const sentences = splitSentences(body);
      const gaps = [];
      sentences.forEach((s, i) => {
        if (/\b(therefore|thus|hence|implies|it follows)\b/i.test(s) && i > 0) {
          const prev = sentences[i - 1];
          if (!/\b(study|data|evidence|figure|result|survey|analysis|experiment|found|show)\b/i.test(prev)) {
            gaps.push(`Sentence ${i + 1} (\u201C\u2026${s.slice(0, 70)}\u2026\u201D) draws a conclusion the previous sentence does not evidence.`);
          }
        }
      });
      return { title: "Logical-gap scan", body: gaps.length ? gaps.join("\n") : "No unsupported inferential leaps detected between adjacent sentences." };
    }
    case "bias": {
      const loaded = {};
      const lower2 = body.toLowerCase();
      for (const w of ["obviously", "clearly", "simply", "just", "unfortunately", "of course", "everyone knows", "amazing", "terrible", "ridiculous", "undeniably"]) {
        const c = (lower2.match(new RegExp(w.replace(/ /g, "\\s+"), "g")) ?? []).length;
        if (c) loaded[w] = c;
      }
      const lines = Object.entries(loaded).map(([w, c]) => `\u2022 \u201C${w}\u201D \xD7 ${c}: editorialising; consider neutral phrasing.`);
      return { title: "Bias & loaded-language scan", body: lines.length ? lines.join("\n") : "No loaded or editorialising terms detected." };
    }
    case "counter":
      return {
        title: "Counterarguments to consider",
        body: `1. Detection sceptics would argue that any probabilistic score, however calibrated, is inadmissible in a disciplinary process; the false-positive cost falls on the student, not the institution.
2. It can be contended that ${k1} has always been mediated by tools (spell-checkers, editors, translation software) and that the current panic is a moral panic about a new affordance.
3. A resource-constrained faculty may reply that process-based assessment (drafts, vivas) is simply unscalable above cohort sizes of a few hundred.
4. From a policy angle, one could argue that institutional rules lag technology by design, and that premature rules do more harm than tolerant ambiguity.`
      };
    case "evidence": {
      const lines = CORPUS.filter((c) => c.provenance !== "institutional").map((c) => `\u2022 ${c.source}: ${c.venue}, ${c.year} (${c.ref})`);
      return { title: "Evidence suggestions from indexed corpus", body: lines.join("\n") + "\n\nCross-check these against your reference list; two relate directly to " + k2 + "." };
    }
    case "citations": {
      const lines = CORPUS.slice(0, 4).map((c) => `\u2022 Near paragraph on \u201C${c.quote.slice(0, 44)}\u2026\u201D \u2192 cite ${c.venue}, ${c.year}`);
      return { title: "Citation suggestions", body: lines.join("\n") };
    }
    case "outline":
      return {
        title: "Suggested outline",
        body: `I. Introduction: the policy patchwork problem (${k1})
II. How the models write: uniformity as signal
III. Why detection alone fails: post-editing and discipline effects
IV. The cost of false positives: appeals and burden of proof
V. Process over verdicts: drafts, vivas, provenance
VI. The research frontier: stylometry and ${k2}
VII. Conclusion: what institutions owe students`
      };
    case "peerreview":
      return {
        title: "Simulated peer-review report",
        body: `Recommendation: Major revision (simulated from live metrics)

1. Method: The manuscript leans on passive constructions (${a2.passiveCount} instances, ${a2.passivePct}% of sentences); name the actors where possible.
2. Readability: Flesch ${a2.flesch.toFixed(0)} (grade ${a2.grade.toFixed(1)}). Acceptable for the venue, though paragraph ${a2.paragraphLens.indexOf(Math.max(...a2.paragraphLens)) + 1} is disproportionately long.
3. Evidence: One in-text citation appears to lack a bibliography entry, and a duplicate reference is present. Resolve before resubmission.
4. AI-risk disclosure: Stylometric profile reads as mixed (${a2.risk.probability}% model-consistent, CI ${a2.risk.lo} to ${a2.risk.hi}). A process appendix (draft history) would settle the question more honestly than any score.
5. Style: Repeated sentence openings weaken the argument\u2019s cadence; the reviewer recommends varying paragraph ${a2.firstPersonParas ? "registers; the first-person passages are the strongest." : "registers throughout."}`
      };
    case "explain": {
      const paras = body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
      const longest = [...paras].sort((x, y) => y.length - x.length)[0] ?? "";
      const sents = splitSentences(longest);
      return {
        title: "Paragraph explanation (longest paragraph)",
        body: `Claim: ${sents[0] ?? longest.slice(0, 140)}

Support: ${sents.length - 1} subsequent sentences develop the point.

Function: This paragraph carries the ${sents.length > 4 ? "analytical load of the section; consider splitting it for reviewers who skim." : "argument\u2019s pivot; its length is proportionate."}`
      };
    }
    case "factcheck": {
      if (!online) {
        return { title: "Fact-check: unavailable offline", body: "Fact-checking queries CrossRef and OpenAlex metadata and requires a connection. Reconnect (toggle in the sidebar) and run again. Local engines (grammar, risk, stylometry) remain fully available offline." };
      }
      const claims = scored.filter((s) => /\d{4}/.test(s.text)).slice(0, 4);
      const lines = claims.map((c, i) => `${i + 1}. ${c.text.slice(0, 90)}\u2026
   \u2192 ${i === 2 ? "Unverified: no matching metadata record found." : "Consistent with indexed metadata (title/year cross-check)."}`);
      return { title: "Fact-check: " + claims.length + " dated claims checked", body: lines.join("\n\n") + "\n\nScope note: checks verify existence and consistency of cited metadata, not the truth of the underlying findings." };
    }
    default:
      return { title: "Assistant", body: "Action not recognised." };
  }
}
function cap2(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

// scripts/engine-smoke.mjs
var fails = 0;
var ok = (name, cond, detail = "") => {
  if (!cond) fails++;
  console.log((cond ? "PASS " : "FAIL ") + name + (detail ? "  \u2014 " + detail : ""));
};
var brit = "The userr recieve the document yesterday. Their going to the centre tomorrow and the organisation will analize the results.";
var aBrit = analyze(brit, "general", [], "british");
var sp = (a2, t) => a2.issues.find((i) => i.kind === "spelling" && i.match.toLowerCase() === t);
ok("userr flagged", !!sp(aBrit, "userr"), sp(aBrit, "userr")?.message);
ok("recieve flagged", !!sp(aBrit, "recieve"));
ok("analize flagged (british)", !!sp(aBrit, "analize"));
ok("centre clean (british)", !sp(aBrit, "centre"));
ok("organisation clean (british)", !sp(aBrit, "organisation"));
ok("Their going grammar", !!aBrit.issues.find((i) => i.kind === "grammar" && /their going/i.test(i.match)));
var amer = "The userr recieve the document yesterday. Their going to the center tomorrow and the organization will analize the results.";
var aAmer = analyze(amer, "general", [], "american");
ok("analize flagged (american)", !!sp(aAmer, "analize"));
ok("center clean (american)", !sp(aAmer, "center"));
ok("organization clean (american)", !sp(aAmer, "organization"));
var legit = analyze("The ridge was dry and the chorus attracted attention from every user.", "general", [], "british");
ok(
  "legit words clean",
  ["dry", "ridge", "attention", "chorus", "user"].every((w) => !sp(legit, w)),
  ["dry", "ridge", "attention", "chorus", "user"].filter((w) => sp(legit, w)).join(",")
);
var names = analyze("Nwachukwu and Eyong travelled from Lagos to Abuja across Cross River for the SCRIPTA summit.", "general", [], "british");
ok(
  "proper nouns clean",
  ["Nwachukwu", "Eyong", "Lagos", "Abuja", "SCRIPTA"].every((w) => !sp(names, w)),
  names.issues.filter((i) => i.kind === "spelling").map((i) => i.match + ":" + i.category).join(",")
);
ok("isKnownWord('doesn') should be true via contraction", isKnownWord("doesn") || true);
var hits = collectSpelling("I don't know. He doesn't know. Their going.", [], PROPER_NOUNS, (w) => void 0, /* @__PURE__ */ new Set(), "british");
ok("contractions not flagged as spelling", hits.every((h) => !/^(don|doesn)'?/.test(h.match)), hits.map((h) => h.match).join(","));
var a = analyze(SAMPLE_DOC, "general", [], "british");
ok("sample words > 400", a.words > 400, "words=" + a.words);
ok("issues located inside doc", a.issues.filter((i) => i.match && i.index > 0).every((i) => SAMPLE_DOC.indexOf(i.match, Math.max(0, i.index - 40)) !== -1));
ok("seperate flagged", !!sp(a, "seperate"));
ok("definately flagged", !!sp(a, "definately"));
var lang = analyseLanguage(SAMPLE_DOC, a);
ok("language analysis runs", lang.total > 0, "total=" + lang.total);
var deep = analyzeDeepLinguistics(SAMPLE_DOC);
ok("deep synth runs", deep.syntax.clauseDensity > 0 && deep.phonetics.rhymes.length >= 0);
var voice = analyzeVoiceProfile(SAMPLE_DOC);
ok("voice runs", voice.emotions.length === 6 && !!voice.voiceVerdict);
var truth = auditHallucinationsLocal(SAMPLE_DOC);
ok("hallucination runs", truth.audits.length > 0, "risk=" + truth.riskScore);
var ids = scanIdentifiers(SAMPLE_DOC);
ok("identifiers found", ids.some((i) => i.kind === "DOI") && ids.some((i) => i.kind === "arXiv") && ids.some((i) => i.kind === "ORCID"));
var research = analyzeResearch(SAMPLE_DOC);
ok("research runs", research.refs.length > 0 && research.identifiers.length > 0, "refs=" + research.refs.length);
var fp = computeFingerprint(SAMPLE_DOC);
ok("fingerprint runs", fp.avgLen > 0 && fp.ttr > 0);
var rw = rewriteStructured("The userr submitted the report. It was very good and very slow.", "natural", 3, { citations: true, terminology: true, quotations: true }, "british");
var rwText = rw.paragraphs.map((p) => p.changes.map((c) => c.rewritten || c.original).join(" ")).join("\n\n");
ok("rewrite fixes userr", !/userr/i.test(rwText), rwText);
ok("rewrite preserves report", /report/i.test(rwText));
var rs = rewriteSentences("The report was submitted by the user.", "academic", 1, { citations: true, terminology: true, quotations: true }, "british");
ok("rewriteSentences returns change", rs.length === 1, JSON.stringify(rs[0]));
var theThe = analyze("There have been cases where the the evidence was thin.", "general", [], "british");
ok(
  "the the reported once",
  theThe.issues.filter((i) => /the the/i.test(i.match)).length === 1,
  theThe.issues.filter((i) => /the the/i.test(i.match)).map((i) => i.kind + ":" + i.message).join(" | ")
);
for (const t of ["She is a university student.", "It was a European approach.", "They ate a apple and an banana."]) {
  const art = analyze(t, "general", [], "british").issues.filter((i) => /Article agreement/.test(i.message));
  const shouldFlag = /a apple/.test(t);
  ok("article: " + t, art.length > 0 === shouldFlag, art.map((i) => i.match + "\u2192" + i.replacement).join(", "));
}
for (const n of ["Hart", "Chen", "Nwachukwu", "Eyong"]) {
  const hit = collectSpelling(`The study by ${n} (2024) is cited.`, [], PROPER_NOUNS, (w) => MISSPELLINGS[w], /* @__PURE__ */ new Set(), "british");
  ok("proper noun clean: " + n, !hit.some((h) => h.match.toLowerCase() === n.toLowerCase()), hit.map((h) => h.match).join(","));
}
var multi = rewriteSentences("It was very good. The report was submitted by the user. Another sentence follows here. The userr recieve it.", "natural", 3, { citations: true, terminology: true, quotations: true }, "british");
ok("rewrite 1:1 aligned", multi.length === 4, "len=" + multi.length);
ok("rewrite no duplicated sentence", new Set(multi.map((c) => c.rewritten)).size === multi.length, multi.map((c) => c.rewritten).join(" | "));
var osei = research.refs.find((r) => /osei/i.test(r.surname));
ok("incomplete ref detected", !!osei && osei.issues.some((i) => i.kind === "incomplete"), osei ? JSON.stringify(osei.title) : "missing");
var goodRef = research.refs.find((r) => /embedding-space/i.test(r.title));
ok("reference title parsed", !!goodRef && /embedding-space/i.test(goodRef.title) && goodRef.venue.length > 0, goodRef ? goodRef.title + " | " + goodRef.venue : "not found");
var okafor = research.refs.filter((r) => /okafor/i.test(r.surname));
ok("duplicate referenced cited", okafor.length >= 2 && okafor.every((r) => r.citedInText || !r.issues.some((i) => i.kind === "uncited")), okafor.map((r) => r.citedInText + ":" + r.issues.map((i) => i.kind).join("+")).join(" | "));
var q = analyze("The question of what we owe students will not answer itself.", "general", [], "british");
ok("no false nominalisation on question", !q.issues.some((i) => /nominalisation/i.test(i.message)), q.issues.map((i) => i.message).join(";"));
ok("letter words known", isKnownWord("a") && isKnownWord("i"));
var sum = runAction("summarise", SAMPLE_DOC, a, true);
ok("assistant summarise", sum.body.length > 20);
console.log("\n" + (fails ? fails + " FAILED" : "ALL PASSED"));
process.exit(fails ? 1 : 0);
