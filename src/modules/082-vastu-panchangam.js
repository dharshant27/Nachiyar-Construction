/* ================= VASTU & PANCHANGAM ================= */
const VDIR=['N','NE','E','SE','S','SW','W','NW'];
const VDN={N:['வடக்கு','North','Kubera','Mercury','Water / wealth'],NE:['வடகிழக்கு (ஈசானியம்)','North-East','Eesanya','Jupiter','Water / pooja – most sacred, keep light & clean'],E:['கிழக்கு','East','Indra','Sun','Sunrise, health, social'],SE:['தென்கிழக்கு (அக்னி)','South-East','Agni','Venus','Fire – kitchen, electrical'],S:['தெற்கு','South','Yama','Mars','Rest, heavy'],SW:['தென்மேற்கு (நிருதி)','South-West','Nirruthi','Rahu','Earth – heaviest, master of house'],W:['மேற்கு','West','Varuna','Saturn','Gain, dining, children'],NW:['வடமேற்கு (வாயு)','North-West','Vayu','Moon','Air – movement, guests, garage, toilet']};
/* level: 2 best, 1 ok, 0 avoid if possible, -1 never */
const VROOMS=[
['pooja','🛕','Pooja room','பூஜை அறை',[1,2,1,0,-1,-1,0,0],[
"வடகிழக்கு (ஈசானியம்) மிகச் சிறந்தது; அடுத்து கிழக்கு, வடக்கு.",
"சாமி படம்/சிலை கிழக்கு அல்லது மேற்கு நோக்கி இருக்கலாம்; வழிபடுபவர் கிழக்கு அல்லது வடக்கு நோக்கி நிற்கும்படி அமைக்கவும்.",
"படிக்கட்டுக்கு கீழ், கழிவறைக்கு அருகில்/மேல்/கீழ், படுக்கையறைக்குள் பூஜை அறை வேண்டாம்.",
"தீபம் ஏற்றும் இடம் பூஜை அறையின் தென்கிழக்கு பகுதி.",
"பூஜை அறை கதவு வடக்கு அல்லது கிழக்கில்; தரைமட்டம் வீட்டை விட உயர்த்த வேண்டாம்.",
"இறந்த முன்னோர் படங்களை பூஜை அறையில் வைக்காமல் தெற்கு சுவரில் (வடக்கு நோக்கி) வைக்கலாம்."]],
['kitchen','🍳','Kitchen','சமையலறை',[0,-1,1,2,0,-1,0,1],[
"தென்கிழக்கு (அக்னி மூலை) சிறந்தது; வடமேற்கு அடுத்த தேர்வு; கிழக்கு ஏற்கலாம்.",
"வடகிழக்கு, தென்மேற்கு, வீட்டின் மையம் – சமையலறை வேண்டாம்.",
"அடுப்பு: சமையலறையின் தென்கிழக்கு பகுதியில்; சமைப்பவர் கிழக்கு நோக்கி நிற்கும்படி (இரண்டாம் தேர்வு: வடக்கு).",
"சிங்க்/தண்ணீர் குழாய்: சமையலறையின் வடகிழக்கு/வடக்கு; அடுப்பிற்கும் சிங்கிற்கும் நேரடி அருகாமை வேண்டாம் (நெருப்பு – நீர்).",
"பிரிட்ஜ்: தென்மேற்கு / மேற்கு / தெற்கு / வடமேற்கு; வடகிழக்கில் வேண்டாம்.",
"மிக்சி, கிரைண்டர், மைக்ரோவேவ், ஓவன்: தென்கிழக்கு பகுதி.",
"மளிகை / பாத்திரம் சேமிப்பு: தெற்கு, மேற்கு சுவர்; எக்சாஸ்ட் ஃபேன் / ஜன்னல்: கிழக்கு சுவர்.",
"அடுப்பு நேராக சமையலறை வாசலுக்கு எதிரில், பீம் கீழ், அல்லது கழிவறை சுவரை ஒட்டி இருக்க வேண்டாம்.",
"சமையலறைக்கு மேல்/கீழ் கழிவறை, பூஜை அறை வேண்டாம்."]],
['toilet','🚽','Toilet (WC)','கழிவறை',[0,-1,0,-1,1,-1,2,2],[
"மேற்கு அல்லது வடமேற்கு சிறந்தது; தெற்கு ஏற்கலாம்.",
"வடகிழக்கில் கழிவறை கண்டிப்பாக வேண்டாம்; தென்மேற்கு, தென்கிழக்கு, வீட்டின் மையம் (பிரம்மஸ்தானம்) வேண்டாம்; வடக்கு / கிழக்கு தவிர்க்கவும்.",
"WC இருக்கை வடக்கு–தெற்கு அச்சில் இருக்க வேண்டும் – அமர்பவர் வடக்கு அல்லது தெற்கு நோக்கி; கிழக்கு / மேற்கு நோக்கி வேண்டாம்.",
"தலைவாசலுக்கு நேரே கழிவறை கதவு வேண்டாம்; பூஜை அறை, சமையலறைக்கு அருகில் / மேல் / கீழ் வேண்டாம்.",
"படிக்கட்டுக்கு கீழ் கழிவறை வேண்டாம்.",
"மாஸ்டர் பெட்ரூமுடன் இணைந்த கழிவறை: படுக்கையறையின் மேற்கு / வடமேற்கு பக்கம்; கட்டிலின் தலைப்பக்க சுவரில் கழிவறை வேண்டாம்.",
"குழாய் / ஷவர்: வடக்கு அல்லது கிழக்கு சுவர்; கீசர்: தென்கிழக்கு; எக்சாஸ்ட்: வடக்கு / மேற்கு / கிழக்கு சுவர்.",
"தரை சாய்வு வடக்கு / கிழக்கு நோக்கி; கழிவறை கதவை எப்போதும் மூடி வைக்கவும்."]],
['bath','🚿','Bathroom (bath only)','குளியலறை',[1,0,2,0,0,-1,1,1],[
"தனி குளியலறை கிழக்கில் சிறந்தது (காலை சூரிய ஒளி); வடக்கு / மேற்கு / வடமேற்கு ஏற்கலாம்.",
"தென்மேற்கில் வேண்டாம்; வடகிழக்கு தவிர்க்கவும் (அவசியமெனில் கழிவறை இல்லாமல், தனி குளியலறை மட்டும்).",
"குளிக்கும்போது கிழக்கு அல்லது வடக்கு நோக்கி நிற்கலாம்; கீசர் தென்கிழக்கு; டிரெயின் வடக்கு / கிழக்கு நோக்கி."]],
['master','🛏','Master bedroom','மாஸ்டர் படுக்கையறை',[0,-1,0,0,1,2,1,0],[
"தென்மேற்கு சிறந்தது; தெற்கு, மேற்கு ஏற்கலாம்.",
"வடகிழக்கில் மாஸ்டர் படுக்கையறை வேண்டாம்; தென்கிழக்கு (நெருப்பு) தம்பதி மன அமைதிக்கு ஏற்றதல்ல என்பர்.",
"கட்டில் அறையின் தென்மேற்கு பகுதியில்; தலை தெற்கு (சிறந்தது) அல்லது மேற்கு; கிழக்கு ஏற்கலாம்; வடக்கு நோக்கி தலை வைக்க வேண்டாம்.",
"கட்டில் கதவை நோக்கி கால் நீட்டி இருக்க வேண்டாம்; பீம் கீழ் வேண்டாம்; கண்ணாடி படுக்கையை பிரதிபலிக்க வேண்டாம்.",
"பீரோ / அலமாரி தென்மேற்கு / மேற்கு / தெற்கு சுவரில்; பணம், நகை பெட்டகம் தெற்கு சுவரில் வடக்கு நோக்கி திறக்கும்படி.",
"டிவி / எலக்ட்ரானிக்ஸ் தென்கிழக்கு; படுக்கை தலைப்பக்கத்தில் வேண்டாம்."]],
['kids','🧒','Children / guest bedroom','குழந்தைகள் / விருந்தினர் அறை',[1,0,1,0,0,1,2,2],[
"மேற்கு, வடமேற்கு சிறந்தது; வடக்கு, கிழக்கு ஏற்கலாம்.",
"விருந்தினர் அறை: வடமேற்கு (வாயு) சிறந்தது.",
"படிக்கும் மேசை: கிழக்கு அல்லது வடக்கு நோக்கி அமர்ந்து படிக்கும்படி; தலை கிழக்கு நோக்கி படுப்பது மாணவர்களுக்கு நல்லது."]],
['living','🛋','Living / hall','ஹால் / வரவேற்பறை',[2,2,2,0,0,0,1,1],[
"வடக்கு, வடகிழக்கு, கிழக்கு சிறந்தது.",
"கனமான சோஃபா / ஃபர்னிச்சர் தெற்கு / மேற்கு சுவர் ஓரம்; வடகிழக்கு இலகுவாக திறந்து வைக்கவும்.",
"டிவி தென்கிழக்கு; வீட்டின் மையம் (பிரம்மஸ்தானம்) திறந்தவெளி / இலகுவாக."]],
['dining','🍽','Dining','டைனிங்',[0,0,1,0,0,0,2,1],[
"மேற்கு சிறந்தது (சமையலறைக்கு அருகில்); கிழக்கு, வடமேற்கு ஏற்கலாம்.",
"சாப்பிடுபவர் கிழக்கு (அல்லது வடக்கு) நோக்கி அமர்ந்து சாப்பிட; வாஷ்பேசின் வடக்கு / கிழக்கு."]],
['study','📚','Study room','படிப்பறை',[1,2,2,0,0,0,1,1],[
"வடகிழக்கு, கிழக்கு சிறந்தது; வடக்கு, மேற்கு, வடமேற்கு ஏற்கலாம்.",
"கிழக்கு அல்லது வடக்கு நோக்கி அமர்ந்து படிக்க / வேலை செய்ய; முதுகுக்கு பின் திடமான சுவர்."]],
['stair','🪜','Staircase','படிக்கட்டு',[0,-1,0,0,2,1,2,1],[
"தெற்கு, மேற்கு, தென்மேற்கு சிறந்தது; வடமேற்கு ஏற்கலாம்.",
"வடகிழக்கு மற்றும் வீட்டின் மையம் (பிரம்மஸ்தானம்) – படிக்கட்டு வேண்டாம்; தலைவாசலுக்கு நேரே வேண்டாம்.",
"கடிகார திசையில் (clockwise) ஏறும்படி; கிழக்கிலிருந்து மேற்கு நோக்கி அல்லது வடக்கிலிருந்து தெற்கு நோக்கி ஏறுவது நல்லது; வடக்கு / கிழக்கு நோக்கி ஏறும்படி வைக்க வேண்டாம்.",
"படிகள் ஒற்றைப்படை எண்ணிக்கை (11, 13, 15, 17, 19, 21) – பரவலான நம்பிக்கை; பள்ளிக்கு பள்ளி மாறும்.",
"படிக்கட்டுக்கு கீழ் பூஜை, கழிவறை, சமையலறை வேண்டாம்; ஸ்டோர் வைக்கலாம்."]],
['septic','🕳','Septic tank','செப்டிக் டேங்க்',[1,-1,0,-1,0,-1,1,2],[
"வடமேற்கு (அல்லது வடக்கு–வடமேற்கு, மேற்கு) சிறந்தது.",
"வடகிழக்கு, தென்மேற்கு, தென்கிழக்கு, தெற்கு, மையம் வேண்டாம்.",
"போர்வெல் / கிணறு / சம்பிலிருந்து போதிய தூரம் தள்ளி; உள்ளூர் சுகாதார விதிகளை (health norms) கட்டாயம் பின்பற்றவும்.",
"தலைவாசலுக்கு நேரே, காம்பவுண்ட் சுவர் அடியில் வேண்டாம்."]],
['sump','💧','Sump / borewell / well','சம்ப் / போர்வெல் / கிணறு',[1,2,1,-1,-1,-1,0,0],[
"நிலத்தடி தொட்டி / சம்ப் / போர்வெல் / கிணறு: வடகிழக்கு சிறந்தது; வடக்கு, கிழக்கு ஏற்கலாம்.",
"தென்மேற்கு, தெற்கு, தென்கிழக்கு, மையம் வேண்டாம்.",
"போர்வெல் தோண்டும் முன் பூமி பூஜை; ஒரே ஒரு போர்வெல்."]],
['ohtank','🛢','Overhead water tank','மேல்நிலைத் தொட்டி',[0,-1,0,0,1,2,2,1],[
"மேல்நிலைத் தொட்டி: தென்மேற்கு / மேற்கு (கனமான பகுதி) சிறந்தது; தெற்கு, வடமேற்கு ஏற்கலாம்.",
"வடகிழக்கில் மேல்நிலைத் தொட்டி வேண்டாம்; தொட்டியின் அடிப்பகுதி கூரைக்கு மேல் தாங்கப்பட வேண்டும்."]],
['store','📦','Store room','ஸ்டோர் ரூம்',[0,-1,0,0,1,2,1,1],[
"தென்மேற்கு, மேற்கு, தெற்கு (கனமான பொருட்கள்); வடமேற்கு (தானியம், தினசரி சேமிப்பு).",
"வடகிழக்கில் ஸ்டோர் / குப்பை / கனமான பொருட்கள் வேண்டாம்."]],
['garage','🚗','Car park / garage','கார் பார்க்கிங்',[1,0,1,2,0,-1,0,2],[
"வடமேற்கு அல்லது தென்கிழக்கு சிறந்தது; வடக்கு / கிழக்கு திறந்த porch ஏற்கலாம்.",
"தென்மேற்கில் கார் ஷெட் வேண்டாம்; வடகிழக்கில் கனமான கட்டிடம் வேண்டாம்."]],
['balcony','🌅','Balcony / open sit-out','பால்கனி',[2,2,2,0,0,-1,0,1],[
"வடக்கு, கிழக்கு, வடகிழக்கு பால்கனி சிறந்தது; வடமேற்கு ஏற்கலாம்.",
"தென்மேற்கில் பெரிய திறந்த பால்கனி வேண்டாம்."]]
];
const VCHART={NW:['வடமேற்கு','Guest room, children, toilet (W–NW), septic, garage, grain store'],N:['வடக்கு','Living, entrance, study, cash locker, balcony'],NE:['வடகிழக்கு','Pooja, sump / borewell, open space, entrance – keep light'],W:['மேற்கு','Dining, children, overhead tank, staircase, toilet'],C:['மையம்','Brahmasthan – open / light, no pillar, stair, toilet'],E:['கிழக்கு','Living, bathroom, entrance, study, balcony'],SW:['தென்மேற்கு','Master bedroom, heavy store, overhead tank, staircase'],S:['தெற்கு','Bedroom, staircase, storage – less openings'],SE:['தென்கிழக்கு','Kitchen, electrical, generator, car park']};
/* Main door zones by facing: [zone label, level, note] */
const VDOOR={N:[['NE part (North-East third)',2,'மிகச் சிறந்தது'],['Middle of North',1,'நல்லது'],['NW part (North-West third)',-1,'தவிர்க்கவும்']],
E:[['NE part (North-East third)',2,'மிகச் சிறந்தது'],['Middle of East',1,'நல்லது'],['SE part (South-East third)',-1,'தவிர்க்கவும்']],
S:[['SE part (South-East third)',1,'ஏற்கலாம் (3–4வது பாகம்)'],['Middle of South',0,'எமபாகம் – தவிர்ப்பது நல்லது'],['SW part (South-West third)',-1,'தவிர்க்கவும்']],
W:[['SW part (South-West third)',-1,'தவிர்க்கவும்'],['Middle of West',1,'நல்லது (புஷ்பதந்த / வருண பாகம்)'],['NW part (North-West third)',0,'தவிர்ப்பது நல்லது (மூலை முனை வேண்டாம்)']]};
const VDOORTIPS=["தலைவாசல் கதவு மற்ற கதவுகளை விட பெரிதாக, இரு கதவுகளுடன்; உள்நோக்கி கடிகார திசையில் திறக்கும்படி.","தலைவாசலுக்கு நேரே தூண், மரம், மின்கம்பம், கிணறு, T-சந்திப்பு (வீதி சூலை), படிக்கட்டு, கழிவறை வேண்டாம்.","தலைவாசல் வாசற்படி (நிலைப்படி) மரத்தால்; கதவு சத்தம் இல்லாமல் திறக்க வேண்டும்.","தலைவாசலும் பின் கதவும் ஒரே நேர்கோட்டில் வேண்டாம்.","எல்லா பக்கமும் 9 சம பாகங்களாக / 32 பாதங்களாக பிரித்து பார்ப்பது பாரம்பரிய முறை; இங்கு 3 பகுதிகளாக எளிமைப்படுத்தப்பட்டுள்ளது."];
const VFAQ=[
['பூஜை அறை எங்கே வைக்கலாம்? Pooja room direction','பூஜை அறை வடகிழக்கு (ஈசானியம்) சிறந்தது; அடுத்து கிழக்கு, வடக்கு. தெற்கு / தென்மேற்கு / தென்கிழக்கு, படிக்கட்டு கீழ், கழிவறை அருகில் வேண்டாம். சாமி கிழக்கு அல்லது மேற்கு நோக்கி; வழிபடுபவர் கிழக்கு / வடக்கு நோக்கி.'],
['கட்டில் எந்த திசையில் தலை வைத்து படுக்கலாம்? Bed head direction','தலை தெற்கு (சிறந்தது) அல்லது மேற்கு; கிழக்கு ஏற்கலாம் (மாணவர்களுக்கு நல்லது); வடக்கு நோக்கி தலை வைக்க வேண்டாம். கட்டில் அறையின் தென்மேற்கு பகுதியில்; கதவுக்கு நேரே கால் நீட்டி, பீம் கீழ் வேண்டாம்.'],
['கட்டில் எந்த மூலையில் வைக்கலாம்? Cot corner','அறையின் தென்மேற்கு மூலை சிறந்தது (தெற்கு/மேற்கு சுவரை ஒட்டி). வடகிழக்கு மூலையில் கட்டில் வேண்டாம்.'],
['தலைவாசல் எந்த மூலையில் இருக்கக் கூடாது? Main door corner avoid','வடக்கு முகம்: வடமேற்கு முனை வேண்டாம்; கிழக்கு: தென்கிழக்கு முனை வேண்டாம்; தெற்கு: தென்மேற்கு முனை வேண்டாம்; மேற்கு: தென்மேற்கு மற்றும் வடமேற்கு முனைகள் வேண்டாம். வடகிழக்கு-நோக்கிய பகுதி (வடக்கு/கிழக்கு) சிறந்தது.'],
['படிக்கட்டு எந்த திசையில் ஏறக்கூடாது? Staircase direction','கடிகார திசையில் ஏறும்படி; வடக்கு/கிழக்கு நோக்கி ஏறும்படி வைக்க வேண்டாம். இடம்: தெற்கு, மேற்கு, தென்மேற்கு. வடகிழக்கு, மையம், தலைவாசல் நேரே வேண்டாம்.'],
['கழிவறை எந்த திசையில் வைக்கலாம்? Toilet direction','மேற்கு / வடமேற்கு சிறந்தது; தெற்கு ஏற்கலாம். வடகிழக்கு, தென்மேற்கு, தென்கிழக்கு, மையம் வேண்டாம். WC இருக்கை வடக்கு–தெற்கு நோக்கி (கிழக்கு/மேற்கு நோக்கி அல்ல).'],
['கழிவறை இருக்கை எந்த ஃபேசிங்? Toilet seat facing','அமர்பவர் வடக்கு அல்லது தெற்கு நோக்கி அமரும்படி (வடக்கு–தெற்கு அச்சு). கிழக்கு அல்லது மேற்கு நோக்கி வேண்டாம்.'],
['கிச்சன் எங்கே வைக்கலாம்? Kitchen direction','தென்கிழக்கு சிறந்தது; வடமேற்கு அடுத்தது; கிழக்கு ஏற்கலாம். வடகிழக்கு, தென்மேற்கு, மையம் வேண்டாம்.'],
['அடுப்பு எந்த ஃபேசிங்கில் வைக்கணும்? Stove direction','அடுப்பை சமையலறையின் தென்கிழக்கு பகுதியில் வைத்து, சமைப்பவர் கிழக்கு நோக்கி நிற்கும்படி (இரண்டாம் தேர்வு: வடக்கு). அடுப்பு-சிங்க் அருகருகே வேண்டாம்; வாசலுக்கு நேரே வேண்டாம்.'],
['சிங்க், பிரிட்ஜ், மிக்சி எங்கே? Kitchen sink fridge placement','சிங்க்: வடகிழக்கு/வடக்கு; பிரிட்ஜ்: தென்மேற்கு/மேற்கு/தெற்கு/வடமேற்கு; மிக்சி-கிரைண்டர்-மைக்ரோவேவ்: தென்கிழக்கு; எக்சாஸ்ட்: கிழக்கு சுவர்.'],
['செப்டிக் டேங்க் எந்த திசை? Septic tank direction','வடமேற்கு (அல்லது வடக்கு-வடமேற்கு / மேற்கு). வடகிழக்கு, தென்மேற்கு, தென்கிழக்கு, தெற்கு, மையம் வேண்டாம். போர்வெல்லிலிருந்து போதிய தூரம்.'],
['வாட்டர் டேங்க் எந்த திசை? Water tank direction sump overhead','நிலத்தடி சம்ப்/போர்வெல்: வடகிழக்கு. மேல்நிலைத் தொட்டி: தென்மேற்கு/மேற்கு. வடகிழக்கில் மேல்நிலைத் தொட்டி, தென்மேற்கில் சம்ப் வேண்டாம்.'],
['எந்த பக்கம் அதிக திறந்த இடம் விடலாம்? Open space more','வடக்கு, கிழக்கு பக்கம் அதிக திறந்த இடம்; தெற்கு, மேற்கு குறைவு. வடகிழக்கு தாழ்வாக/இலகுவாக; தென்மேற்கு உயரமாக/கனமாக.'],
['எங்கே ஸ்பேஸ் கொடுக்கக்கூடாது? Where not to leave space','தென்மேற்கு மூலையில் பெரிய திறந்த இடம்/பள்ளம்/தண்ணீர் வேண்டாம்; தெற்கு, மேற்கில் அதிக ஜன்னல்/திறப்புகள் வேண்டாம்; மையத்தில் (பிரம்மஸ்தானம்) கனம் வேண்டாம்.'],
['காம்பவுண்ட் சுவர் / கேட் எப்படி? Compound wall gate','தெற்கு, மேற்கு சுவர் உயரமாக, தடிமனாக; வடக்கு, கிழக்கு தாழ்வாக. கேட் வடக்கு/கிழக்கு/வடகிழக்கு; தென்மேற்கு முனையில் வேண்டாம்.'],
['மாஸ்டர் பெட்ரூம் எங்கே? Master bedroom','தென்மேற்கு சிறந்தது; தெற்கு/மேற்கு ஏற்கலாம். வடகிழக்கு வேண்டாம்.'],
['குழந்தைகள் அறை / படிப்பறை? Children study room','குழந்தைகள்: மேற்கு/வடமேற்கு. படிப்பறை: வடகிழக்கு/கிழக்கு; கிழக்கு அல்லது வடக்கு நோக்கி அமர்ந்து படிக்க.'],
['ஹால் / டைனிங்? Living dining','ஹால்: வடக்கு/வடகிழக்கு/கிழக்கு. டைனிங்: மேற்கு (சமையலறை அருகில்); கிழக்கு நோக்கி அமர்ந்து சாப்பிட.'],
['கார் பார்க்கிங் எங்கே? Car parking garage','வடமேற்கு அல்லது தென்கிழக்கு; தென்மேற்கில் வேண்டாம்.'],
['ஸ்டோர் ரூம் எங்கே? Store room','தென்மேற்கு / மேற்கு / தெற்கு; வடகிழக்கில் வேண்டாம்.'],
['பிரம்மஸ்தானம் என்றால் என்ன? Brahmasthan center','வீட்டின் மையப் பகுதி. இங்கு தூண், படிக்கட்டு, கழிவறை, கனமான பொருட்கள் வேண்டாம்; திறந்த/இலகுவான முற்றம் அல்லது ஹால் இருக்கலாம்.'],
['வீட்டு வடிவம் / ப்ளாட் வடிவம்? Plot shape','சதுரம் அல்லது செவ்வகம் (நீளம் ≤ 2 × அகலம்) சிறந்தது. முக்கோணம், ஒழுங்கற்ற வடிவம், வடகிழக்கு வெட்டு/தென்மேற்கு நீட்சி வேண்டாம்.'],
['ப்ளாட் சரிவு? Plot slope level','வடக்கு/கிழக்கு/வடகிழக்கு தாழ்வாகவும், தெற்கு/மேற்கு/தென்மேற்கு உயரமாகவும் இருப்பது நல்லது.'],
['ரூம் சைஸ் விகிதம்? Room size ratio','அறையின் நீளம்:அகலம் 1:2க்கு மேல் வேண்டாம். சதுரம் / செவ்வகம் சிறந்தது. ஒழுங்கற்ற வடிவ அறைகள் வேண்டாம். ஆயாதி கணக்கு (ஆயம்-விரயம்) பற்றி ஸ்தபதியிடம் கேட்கவும்.'],
['எத்தனை கதவு ஜன்னல்? Number of doors windows','வடக்கு/கிழக்கு பக்கம் அதிக ஜன்னல்கள்; தெற்கு/மேற்கு குறைவு. கதவு-ஜன்னல் எண்ணிக்கை இரட்டைப்படையாக (0-ல் முடியாமல்) இருப்பது பலரின் நம்பிக்கை; பள்ளிக்கு பள்ளி மாறும்.'],
['மரம் எங்கே நடலாம்? Trees direction','பெரிய மரங்கள் தெற்கு/மேற்கு/தென்மேற்கில்; வடகிழக்கில் பெரிய மரம் வேண்டாம்; துளசி மாடம் வடகிழக்கு/கிழக்கு/வடக்கு முற்றத்தில்.'],
['மேல்மாடி படிக்கட்டு / மொட்டை மாடி? Terrace upstairs','மொட்டை மாடியில் வடகிழக்கு தாழ்வாக/இலகுவாக; தென்மேற்கு உயரமாக (water tank, அறை). மேல்மாடி அறை தென்மேற்கில் கட்டலாம்.'],
['ஆயாதி / ஆயம் வியயம்? Aayadi','தமிழ் மனையடி சாஸ்திரத்தில் ஆயம், விரயம், யோனி, நட்சத்திரம் கணக்குகள் உள்ளன. இந்த ஆப் அதைக் கணக்கிடவில்லை; உங்கள் ஸ்தபதி / வாஸ்து நிபுணரிடம் உறுதி செய்யவும்.'],
['பூமி பூஜை எங்கே? Bhoomi pooja location','பூமி பூஜை வடகிழக்கு மூலையில், கிழக்கு அல்லது வடக்கு நோக்கி நின்று செய்வது வழக்கம். வாஸ்து நாள் / நல்ல நாள் பார்த்து; தாய் வீட்டார் / ஐயர் வழிகாட்டுதல் படி.'],
['நிலை வைப்பது எந்த நாள்? Nilai vaippu','நிலை (தலைவாசல் சட்டம்) வைக்க திங்கள், புதன், வியாழன், வெள்ளி; நல்ல திதி (துவிதியை, திருதியை, பஞ்சமி, சப்தமி, தசமி, ஏகாதசி, திரயோதசி) மற்றும் நல்ல நட்சத்திரம்; ராகு காலம் தவிர்க்கவும். "Muhurtham finder" tab-ல் பாருங்கள்.'],
['கான்கிரீட் / ரூஃப் போட நல்ல நாள்? Roof slab concrete day','நல்ல வார நாள், நல்ல திதி / நட்சத்திரம், ராகு-எமகண்டம்-குளிகை தவிர்த்த நேரம்; மழை, வேலையாட்கள் தொடர்ச்சி பார்க்கவும். ஆடி, மார்கழி மாதங்கள் பலர் தவிர்ப்பர்.'],
['குளியலறை எங்கே? Bathroom direction','தனி குளியலறை கிழக்கு சிறந்தது; வடக்கு/மேற்கு ஏற்கலாம்; தென்மேற்கில் வேண்டாம்.'],
['லிஃப்ட் / பேஸ்மென்ட்? Lift basement','லிஃப்ட் தென்மேற்கு/மேற்கு/தெற்கு; வடகிழக்கு/மையம் வேண்டாம். பேஸ்மென்ட் வடக்கு/கிழக்கு/வடகிழக்கில்; தெற்கு/மேற்கில் வேண்டாம்.'],
['கண்ணாடி / டிவி எங்கே? Mirror TV placement','கண்ணாடி வடக்கு/கிழக்கு சுவரில்; படுக்கையை பிரதிபலிக்க வேண்டாம். டிவி தென்கிழக்கு.'],
['நீர் தொட்டி / மீன் தொட்டி? Aquarium fountain','மீன் தொட்டி / நீர் அம்சம் வடகிழக்கு/வடக்கு/கிழக்கு.'],
['வாஸ்து நாள் என்றால்? Vastu naal','வாஸ்து புருஷன் விழித்திருக்கும் நாள்; ஆண்டில் 8 நாட்கள் (தை 12, மாசி 22, சித்திரை 10, வைகாசி 21, ஆடி 11, ஆவணி 6, ஐப்பசி 11, கார்த்திகை 8). அந்த நாளில் சுமார் 36 நிமிட நேரத்தில் வாஸ்து பூஜை / பூமி பூஜை செய்வர். "Vastu naal" tab-ல் தேதிகள்.']
];

/* Panchangam engine (drik-style, low precision). All times in IST minutes handled via Date UTC ms */
const PAN=(function(){
const D2R=Math.PI/180,rad=x=>x*D2R,n360=x=>((x%360)+360)%360,sin=x=>Math.sin(rad(x));
const jdOf=ms=>ms/86400000+2440587.5;
function sunLong(jd){const T=(jd-2451545)/36525,L0=280.46646+36000.76983*T,M=357.52911+35999.05029*T,C=(1.914602-.004817*T)*sin(M)+.019993*sin(2*M)+.000289*sin(3*M);return n360(L0+C-.00569-.00478*sin(125.04-1934.136*T))}
function moonLong(jd){const T=(jd-2451545)/36525,L=218.3164477+481267.88123421*T,D=297.8501921+445267.1114034*T,M=357.5291092+35999.0502909*T,Mp=134.9633964+477198.8675055*T,F=93.272095+483202.0175233*T;
return n360(L+6.288774*sin(Mp)+1.274027*sin(2*D-Mp)+.658314*sin(2*D)+.213618*sin(2*Mp)-.185116*sin(M)-.114332*sin(2*F)+.058793*sin(2*D-2*Mp)+.057066*sin(2*D-M-Mp)+.053322*sin(2*D+Mp)+.045758*sin(2*D-M)-.040923*sin(M-Mp)-.03472*sin(D)-.030383*sin(M+Mp)+.015327*sin(2*D-2*F)-.012528*sin(Mp+2*F)+.01098*sin(Mp-2*F)+.010674*sin(4*D-Mp)+.010034*sin(3*Mp)+.008548*sin(4*D-2*Mp)-.007910*sin(M-Mp+2*D)-.006783*sin(2*D+M)+.005162*sin(Mp-D)+.005*sin(M+D)+.004049*sin(Mp-M+2*D)+.003996*sin(2*Mp+2*D)+.003862*sin(4*D)+.003665*sin(2*D-3*Mp))}
const ayan=jd=>23.85306+(jd-2451545)/365.25*.0139697;
const st=ms=>{const jd=jdOf(ms),a=ayan(jd),s=n360(sunLong(jd)-a),m=n360(moonLong(jd)-a);return{s,m,jd}};
const tithiAt=ms=>{const j=jdOf(ms);const d=n360(moonLong(j)-sunLong(j));return d/12}; // 0..30
const nakAt=ms=>{const x=st(ms);return x.m/(360/27)}; // 0..27
const yogaAt=ms=>{const x=st(ms);return n360(x.s+x.m)/(360/27)};
function findEnd(f,ms,period,limitH){ // time when floor(f) changes after ms
 const v0=Math.floor(f(ms));let lo=ms,hi=ms,step=30*60000;let k=0;while(Math.floor(f(hi))===v0&&k<limitH*2){lo=hi;hi+=step;k++}
 if(Math.floor(f(hi))===v0)return null;for(let i=0;i<22;i++){const mid=(lo+hi)/2;if(Math.floor(f(mid))===v0)lo=mid;else hi=mid}return hi}
// IST helpers
const IST=330*60000;
const dayStartUTC=(y,m,d)=>Date.UTC(y,m-1,d)-IST; // IST midnight in UTC ms
function sunRiseSet(y,m,d,lat,lon){
 const base=dayStartUTC(y,m,d);const out={};
 for(const ev of['rise','set']){let t=base+(ev==='rise'?6:18)*3600000;
  for(let it=0;it<4;it++){const jd=jdOf(t),T=(jd-2451545)/36525;
   const L0=280.46646+36000.76983*T,M=357.52911+35999.05029*T,C=(1.914602-.004817*T)*sin(M)+.019993*sin(2*M),tl=L0+C,om=125.04-1934.136*T,lam=tl-.00569-.00478*sin(om);
   const eps=23.439291-.0130042*T+.00256*Math.cos(rad(om)),dec=Math.asin(Math.sin(rad(eps))*sin(lam))/D2R;
   const e=.016708634-.000042037*T,y2=Math.pow(Math.tan(rad(eps/2)),2);
   const eot=4*(y2*Math.sin(2*rad(L0))-2*e*sin(M)+4*e*y2*sin(M)*Math.cos(2*rad(L0))-.5*y2*y2*Math.sin(4*rad(L0))-1.25*e*e*sin(2*M))/D2R;
   const ha=Math.acos((Math.cos(rad(90.833))-sin(lat)*sin(dec))/(Math.cos(rad(lat))*Math.cos(rad(dec))))/D2R;
   const noonUTCmin=720-4*lon-eot;const mins=ev==='rise'?noonUTCmin-4*ha:noonUTCmin+4*ha;
   t=Date.UTC(y,m-1,d)-IST+IST*0+0; // placeholder reset
   t=Date.UTC(y,m-1,d)+mins*60000; // UTC ms for that UTC-day (lon positive east → minutes from UTC midnight)
   // adjust to the correct UTC day containing the IST event
   const lo=base,hi=base+86400000;while(t<lo)t+=86400000;while(t>=hi)t-=86400000;}
  out[ev]=t}
 return out}
const WD_T=['ஞாயிறு','திங்கள்','செவ்வாய்','புதன்','வியாழன்','வெள்ளி','சனி'];
const WD_E=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const RAHU=[8,2,7,5,6,4,3],YAMA=[5,4,3,2,1,7,6],GULI=[7,6,5,4,3,2,1];
const NAK=['Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu','Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta','Chitra','Swati','Vishakha','Anuradha','Jyeshtha','Moola','Purva Ashadha','Uttara Ashadha','Shravana','Dhanishta','Shatabhisha','Purva Bhadrapada','Uttara Bhadrapada','Revati'];
const NAK_T=['அஸ்வினி','பரணி','கார்த்திகை','ரோகிணி','மிருகசீரிஷம்','திருவாதிரை','புனர்பூசம்','பூசம்','ஆயில்யம்','மகம்','பூரம்','உத்திரம்','அஸ்தம்','சித்திரை','சுவாதி','விசாகம்','அனுஷம்','கேட்டை','மூலம்','பூராடம்','உத்திராடம்','திருவோணம்','அவிட்டம்','சதயம்','பூரட்டாதி','உத்திரட்டாதி','ரேவதி'];
const YOGA=['Vishkambha','Priti','Ayushman','Saubhagya','Shobhana','Atiganda','Sukarma','Dhriti','Shula','Ganda','Vriddhi','Dhruva','Vyaghata','Harshana','Vajra','Siddhi','Vyatipata','Variyan','Parigha','Shiva','Siddha','Sadhya','Shubha','Shukla','Brahma','Indra','Vaidhriti'];
const TITHI=['Prathamai','Dwitiyai','Tritiyai','Chaturthi','Panchami','Shashti','Saptami','Ashtami','Navami','Dasami','Ekadasi','Dwadasi','Trayodasi','Chaturdasi','Pournami','Prathamai','Dwitiyai','Tritiyai','Chaturthi','Panchami','Shashti','Saptami','Ashtami','Navami','Dasami','Ekadasi','Dwadasi','Trayodasi','Chaturdasi','Amavasai'];
const TITHI_T=['பிரதமை','துவிதியை','திருதியை','சதுர்த்தி','பஞ்சமி','சஷ்டி','சப்தமி','அஷ்டமி','நவமி','தசமி','ஏகாதசி','துவாதசி','திரயோதசி','சதுர்த்தசி','பௌர்ணமி','பிரதமை','துவிதியை','திருதியை','சதுர்த்தி','பஞ்சமி','சஷ்டி','சப்தமி','அஷ்டமி','நவமி','தசமி','ஏகாதசி','துவாதசி','திரயோதசி','சதுர்த்தசி','அமாவாசை'];
const TM=['Chithirai','Vaikasi','Aani','Aadi','Aavani','Purattasi','Aippasi','Karthigai','Margazhi','Thai','Maasi','Panguni'];
const TM_T=['சித்திரை','வைகாசி','ஆனி','ஆடி','ஆவணி','புரட்டாசி','ஐப்பசி','கார்த்திகை','மார்கழி','தை','மாசி','பங்குனி'];
const RASI=['Mesham','Rishabam','Mithunam','Kadagam','Simmam','Kanni','Thulam','Viruchigam','Dhanusu','Makaram','Kumbam','Meenam'];
const RASI_T=['மேஷம்','ரிஷபம்','மிதுனம்','கடகம்','சிம்மம்','கன்னி','துலாம்','விருச்சிகம்','தனுசு','மகரம்','கும்பம்','மீனம்'];
function tamilDate(y,m,d,lat,lon){
 const sunsetRasi=(yy,mm,dd)=>{const rs=sunRiseSet(yy,mm,dd,lat,lon);return Math.floor(st(rs.set).s/30)};
 const r=sunsetRasi(y,m,d);let n=1;const dt=new Date(Date.UTC(y,m-1,d));
 for(let i=1;i<=32;i++){const p=new Date(dt.getTime()-i*86400000);if(sunsetRasi(p.getUTCFullYear(),p.getUTCMonth()+1,p.getUTCDate())===r)n++;else break}
 return{month:r,day:n}}
const fmt=ms=>{const t=new Date(ms+IST);return String(t.getUTCHours()).padStart(2,'0')+':'+String(t.getUTCMinutes()).padStart(2,'0')};
function panch(y,m,d,lat,lon){
 lat=lat||9.9252;lon=lon||78.1198;
 const rs=sunRiseSet(y,m,d,lat,lon),wd=new Date(Date.UTC(y,m-1,d)).getUTCDay(),len=(rs.set-rs.rise)/8,part=k=>[rs.rise+(k-1)*len,rs.rise+k*len];
 const noon=(rs.rise+rs.set)/2;
 const t0=rs.rise,ti=tithiAt(t0),nk=nakAt(t0),yg=yogaAt(t0);
 const tiN=Math.floor(ti)+1,nkN=Math.floor(nk)+1,ygN=Math.floor(yg)+1;
 const tiEnd=findEnd(tithiAt,t0,0,40),nkEnd=findEnd(nakAt,t0,0,40),ygEnd=findEnd(yogaAt,t0,0,40);
 const td=tamilDate(y,m,d,lat,lon);
 return{y,m,d,wd,rise:rs.rise,set:rs.set,noon,tithi:tiN,tithiEnd:tiEnd,nak:nkN,nakEnd:nkEnd,yoga:ygN,yogaEnd:ygEnd,tm:td.month,td:td.day,
  rahu:part(RAHU[wd]),yama:part(YAMA[wd]),guli:part(GULI[wd]),abhijit:[noon-24*60000,noon+24*60000],
  moonRasiRise:Math.floor(st(t0).m/30)}}
return{panch,tithiAt,nakAt,yogaAt,st,fmt,findEnd,WD_T,WD_E,NAK,NAK_T,YOGA,TITHI,TITHI_T,TM,TM_T,RASI,RASI_T,IST,sunRiseSet,dayStartUTC,jdOf};
})();



/* ---- muhurtham rules ---- */
const VLV={2:['Best','#12803e','#e8f5e9'],1:['OK','#5b8f1f','#f1f8e4'],0:['Avoid if possible','#b45d00','#fff3e0'],'-1':['Avoid / never','#c62828','#fdeaea']};
const VACT={
 bhoomi:{t:'Bhoomi pooja / Kal nattu',ta:'பூமி பூஜை / கல் நாட்டு',len:false,notes:['வாஸ்து நாள் + நல்ல நாள் இணைந்தால் சிறப்பு.','பூஜை வடகிழக்கு மூலையில்; முதல் குழி வடகிழக்கில் தொடங்கவும்.','ராகு / எமகண்டம் / குளிகை நேரம் தவிர்க்கவும்.']},
 found:{t:'Foundation / first concrete',ta:'அஸ்திவாரம் / முதல் கான்கிரீட்',len:false,notes:['பூமி பூஜைக்குப் பின் தொடக்கம்; வடகிழக்கிலிருந்து தொடங்குவது வழக்கம்.','மழை, வேலையாட்கள் கிடைப்பை சரிபார்க்கவும்.']},
 nilai:{t:'Nilai vaippu (door frame)',ta:'நிலை வைப்பு (தலைவாசல் சட்டம்)',len:false,notes:['முதலில் தலைவாசல் நிலை; ஸ்திர லக்னம் பார்ப்பது வழக்கம் – ஐயரிடம் உறுதி செய்யவும்.','செவ்வாய், ஞாயிறு தவிர்க்கவும்.']},
 roof:{t:'Roof slab / lintel',ta:'ரூஃப் ஸ்லாப் / மேல்குரல் / லிண்டல்',len:true,notes:['தொடர்ச்சியாக ஒரே நாளில் கான்கிரீட் முடிக்கும்படி திட்டமிடவும்.','நல்ல நேரத்தில் தொடங்கி, வானிலை / ரெடிமிக்ஸ் / வேலையாட்கள் உறுதி செய்யவும்.']},
 conc:{t:'Column / beam / general concrete',ta:'தூண் / பீம் / பொது கான்கிரீட்',len:true,notes:['கட்டுமான வேகத்திற்காக சற்று தளர்வான விதி – மாத தடை (ஆடி, மார்கழி) எச்சரிக்கை மட்டும்.']},
 grih:{t:'Griha pravesam (house warming)',ta:'கிரகப்பிரவேசம்',len:false,strictMon:true,notes:['ஆடி, புரட்டாசி, மார்கழி தவிர்ப்பது வழக்கம்.','லக்னம் / பால் காய்ச்சும் நேரம் – ஐயரிடம் உறுதி செய்யவும்.']},
 vpooja:{t:'Vastu pooja / Vastu homam',ta:'வாஸ்து பூஜை / ஹோமம்',len:false,notes:['வாஸ்து நாளில் செய்வது சிறப்பு (Vastu naal tab).']}
};
const VMON={bad:[3,8],caut:[5],good:[0,1,4,6,7,9,10,11],neut:[2]};
const VWD={good:[1,3,4,5],neut:[0,6],bad:[2]};
const VNK={good:[4,5,7,8,12,13,14,15,17,21,23,24,26,27],neut:[1,22],bad:[2,3,6,9,10,11,16,18,19,20,25]};
const VYB=[1,6,9,10,13,15,17,19,27];
function vTithiLv(n){const t=((n-1)%15)+1;if(n===30||[4,8,9,14].includes(t))return-1;if([2,3,5,7,10,11,13].includes(t))return 1;return 0}
function vNkLv(n){return VNK.good.includes(n)?1:VNK.bad.includes(n)?-1:0}
function vInt(a0,a1,b0,b1){return Math.max(0,Math.min(a1,b1)-Math.max(a0,b0))}
const VS={sub:'chart',room:'kitchen',dir:'SE',facing:'E',zone:0,plan:[['kitchen','SE'],['toilet','NW'],['pooja','NE'],['master','SW']],steps:'',sl:'',sw:'',rm:'',rl:'',rh:'',faq:'',q:'',out:'',busy:false,gr:'kitchen',act:'bhoomi',date:'',cm:'',from:'',span:'60',min:'1',rasi:'',vn:null,dc:{}};
try{VS.rasi=localStorage.getItem('vs_rasi')||''}catch(e){}
const VSUB=[['chart','🧭 Chart'],['guide','📖 Room guide'],['room','🔍 Checker'],['door','🚪 Door & stairs'],['size','📏 Sizes'],['faq','❓ Q&A'],['day','📅 Panchangam'],['cal','🗓 Nalla naal'],['muh','🪔 Muhurtham'],['vn','🛕 Vastu naal'],['ask','🤖 Ask AI']];
function vsDay(y,m,d,act,rasi){
 const A=VACT[act],p=PAN.panch(y,m,d),H=3600000;
 const wd=VWD.good.includes(p.wd)?2:VWD.bad.includes(p.wd)?(A.len?-1:-3):0;
 let mon=VMON.good.includes(p.tm)?1:VMON.bad.includes(p.tm)?(A.len?-1:-3):VMON.caut.includes(p.tm)?-1:0;
 if(A.strictMon&&p.tm===5)mon=-3;
 const shukla=p.tithi<=15?1:0;
 const lo=p.rise,hi=Math.min(p.set,p.noon+90*60000),bad=[p.rahu,p.yama,p.guli].map(x=>[Math.max(lo,x[0]),Math.min(hi,x[1])]).filter(x=>x[1]>x[0]).sort((a,b)=>a[0]-b[0]);
 let cur=lo;const fr=[];for(const b of bad){if(b[0]-cur>=40*60000)fr.push([cur,b[0]]);cur=Math.max(cur,b[1])}if(hi-cur>=40*60000)fr.push([cur,hi]);
 const segs=fr.map(f=>{const mid=(f[0]+f[1])/2,ti=Math.floor(PAN.tithiAt(mid))+1,nk=Math.floor(PAN.nakAt(mid))+1,yg=Math.floor(PAN.yogaAt(mid))+1,mr=Math.floor(PAN.st(mid).m/30);
  const tl=vTithiLv(ti),nl=vNkLv(nk),yl=VYB.includes(yg)?-1:0,ab=vInt(f[0],f[1],p.abhijit[0],p.abhijit[1])>10*60000?1:0,ch=rasi!==''&&((mr-(+rasi)+12)%12===7)?-1:0;
  return{f,ti,nk,yg,mr,tl,nl,yl,ab,ch,sc:tl*2+nl*2+yl*2+ab+ch*3}}).sort((a,b)=>b.sc-a.sc);
 const best=segs[0]||null,score=wd+mon+shukla+(best?best.sc:-6);
 const why=[],warn=[];
 if(wd>0)why.push(PAN.WD_T[p.wd]+' – நல்ல நாள்');else if(wd<0)warn.push(PAN.WD_T[p.wd]+' – தவிர்க்கவும்');
 if(mon>0)why.push(PAN.TM_T[p.tm]+' மாதம் ஏற்றது');else if(mon<0)warn.push(PAN.TM_T[p.tm]+' மாதம் – பாரம்பரியமாக தவிர்ப்பர்');
 if(best){if(best.tl>0)why.push('திதி '+PAN.TITHI_T[best.ti-1]+' ஏற்றது');else if(best.tl<0)warn.push('திதி '+PAN.TITHI_T[best.ti-1]+' – தவிர்க்கவும்');
  if(best.nl>0)why.push('நட்சத்திரம் '+PAN.NAK_T[best.nk-1]+' ஏற்றது');else if(best.nl<0)warn.push('நட்சத்திரம் '+PAN.NAK_T[best.nk-1]+' – தவிர்க்கவும்');
  if(best.yl<0)warn.push('யோகம் '+PAN.YOGA[best.yg-1]+' – சுப யோகம் அல்ல');if(best.ch<0)warn.push('சந்திராஷ்டமம் (உங்கள் ராசிக்கு) – தவிர்க்கவும்')}else warn.push('ராகு/எமகண்ட/குளிகை நீக்கிய நல்ல நேர இடைவெளி இல்லை');
 if(shukla)why.push('வளர்பிறை (சுக்ல பக்ஷம்)');
 const hard=wd===-3||mon===-3||!best||best.tl<0||best.nl<0||best.ch<0;
 const lv=hard?-1:score>=8?2:score>=5?1:score>=3?0:-1;
 return{p,score,lv,why,warn,segs:segs.filter((s,i)=>i<3&&s.sc>=segs[0].sc-1),best}}
const vT=ms=>PAN.fmt(ms),vDate=(y,m,d)=>y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
const vParse=s=>{const a=(s||today()).split('-').map(Number);return a};
function vsDayCard(r,act){
 const p=r.p,L=VLV[r.lv],ti=PAN.TITHI_T[p.tithi-1],tp=p.tithi<=15?'வளர்பிறை':'தேய்பிறை';
 const kv=(a,b)=>'<div class="tl"><span>'+a+'</span><b>'+b+'</b></div>';
 let h='<div style="border-left:5px solid '+L[1]+';background:'+L[2]+';padding:8px 10px;border-radius:8px;margin-bottom:8px"><b style="color:'+L[1]+'">'+L[0]+'</b> · '+E(VACT[act].ta)+'<div class="mu">மொத்த புள்ளி '+r.score+'</div></div>';
 h+='<div class="tot">'+kv('தமிழ் தேதி',PAN.TM_T[p.tm]+' '+p.td)+kv('கிழமை',PAN.WD_T[p.wd]+' ('+PAN.WD_E[p.wd]+')')+kv('திதி ('+tp+')',ti+' – '+(p.tithiEnd?'வரை '+vT(p.tithiEnd):''))+kv('நட்சத்திரம்',PAN.NAK_T[p.nak-1]+' ('+PAN.NAK[p.nak-1]+') '+(p.nakEnd?'வரை '+vT(p.nakEnd):''))+kv('யோகம்',PAN.YOGA[p.yoga-1])+kv('சூரிய உதயம் / அஸ்தமனம்',vT(p.rise)+' / '+vT(p.set))+kv('ராகு காலம்','<span style="color:#c62828">'+vT(p.rahu[0])+' – '+vT(p.rahu[1])+'</span>')+kv('எமகண்டம்','<span style="color:#c62828">'+vT(p.yama[0])+' – '+vT(p.yama[1])+'</span>')+kv('குளிகை','<span style="color:#c62828">'+vT(p.guli[0])+' – '+vT(p.guli[1])+'</span>')+kv('அபிஜித் முகூர்த்தம்','<span style="color:#12803e">'+vT(p.abhijit[0])+' – '+vT(p.abhijit[1])+'</span>')+'</div>';
 if(r.segs.length)h+='<div style="margin-top:8px"><b>நல்ல நேர இடைவெளிகள் (ராகு/எம/குளிகை நீக்கி)</b>'+r.segs.map(s=>'<div class="mu">• '+vT(s.f[0])+' – '+vT(s.f[1])+' · திதி '+PAN.TITHI_T[s.ti-1]+' · '+PAN.NAK_T[s.nk-1]+(s.ab?' · அபிஜித் உள்ளடக்கம்':'')+'</div>').join('')+'</div>';
 if(r.why.length)h+='<div style="margin-top:8px;color:#12803e"><b>✔ நல்லவை</b><br>'+r.why.map(x=>'• '+E(x)).join('<br>')+'</div>';
 if(r.warn.length)h+='<div style="margin-top:8px;color:#c62828"><b>⚠ எச்சரிக்கை</b><br>'+r.warn.map(x=>'• '+E(x)).join('<br>')+'</div>';
 h+='<div class="mu" style="margin-top:8px">'+VACT[act].notes.map(E).join('<br>')+'</div>';
 return h}
function vsDayOpen(ds,act){
 const[a,b,c]=vParse(ds),r=vsDay(a,b,c,act,VS.rasi),best=r.best;
 const txt='*'+VACT[act].t+'* – '+ds+' ('+PAN.WD_E[r.p.wd]+')\nதமிழ் தேதி: '+PAN.TM_T[r.p.tm]+' '+r.p.td+'\nதிதி: '+PAN.TITHI_T[r.p.tithi-1]+' | நட்சத்திரம்: '+PAN.NAK_T[r.p.nak-1]+'\nநல்ல நேரம்: '+(r.segs.length?r.segs.map(s=>vT(s.f[0])+'–'+vT(s.f[1])).join(', '):'—')+'\nராகு காலம்: '+vT(r.p.rahu[0])+'–'+vT(r.p.rahu[1])+'\n(கணிப்பு – ஐயரிடம் உறுதி செய்யவும்)';
 ovx('<b>'+E(ds)+' · '+PAN.WD_T[r.p.wd]+'</b>'+'<div style="max-height:62vh;overflow:auto;margin-top:6px">'+vsDayCard(r,act)+'</div>','Close',()=>true,[{l:'📅 Add to calendar',c:'g',f:async()=>{const w=r.segs[0];const doc={id:'e'+Date.now().toString(36),title:VACT[act].t,date:ds,end:'',time:w?vT(w.f[0]):'',type:'pour',site:'',notes:'Panchangam: '+PAN.TITHI[r.p.tithi-1]+' / '+PAN.NAK[r.p.nak-1]+(w?' · good time '+vT(w.f[0])+'–'+vT(w.f[1]):''),by:S.me.id,byName:chMe(),ts:Date.now()};try{await S.db.collection('cal').doc(doc.id).set(doc);note('Added to Calendar')}catch(x){note('Could not save: '+(x.code||x.message),1)}return false}},{l:'📲 WhatsApp',c:'',f:()=>{try{window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank')}catch(e){note('Could not open WhatsApp',1)}return false}}])}
function vsRasiSel(){return'<label>உங்கள் ஜென்ம ராசி (சந்திராஷ்டமம் தவிர்க்க – விருப்பம்)</label><select data-vsh="rasi"><option value="">— தெரியாது / தேவையில்லை —</option>'+PAN.RASI_T.map((r,i)=>'<option value="'+i+'"'+(VS.rasi===String(i)?' selected':'')+'>'+r+' ('+PAN.RASI[i]+')</option>').join('')+'</select>'}
function vsActSel(){return'<label>என்ன வேலை?</label><select data-vsh="act">'+Object.keys(VACT).map(k=>'<option value="'+k+'"'+(VS.act===k?' selected':'')+'>'+E(VACT[k].ta)+' – '+VACT[k].t+'</option>').join('')+'</select>'}
const vsDisc='<div class="card" style="border-left:4px solid var(--ac)"><b>⚠ குறிப்பு</b><div class="mu">இது மதுரை இருப்பிடத்திற்கான கணித (திருக்கணித / Drik) கணிப்பு – அச்சிட்ட வாக்கிய பஞ்சாங்கத்துடன் சில நிமிடம் / சில சமயம் ஒரு நாள் வித்தியாசம் இருக்கலாம். லக்னம், தாரா பலம், குடும்ப வழக்கம் இங்கு கணக்கிடப்படவில்லை. இறுதி முகூர்த்தத்தை உங்கள் குடும்ப ஜோதிடர் / ஐயரிடம் உறுதி செய்யவும். வாஸ்து நம்பிக்கை சார்ந்த பாரம்பரிய வழிகாட்டி – கட்டிட பொறியியல் விதிகளுக்கு (structural / safety) மாற்றல்ல.</div></div>';
function vsLvChip(l){const x=VLV[l];return'<span style="display:inline-block;padding:2px 8px;border-radius:10px;background:'+x[2]+';color:'+x[1]+';font-size:12px;font-weight:700">'+x[0]+'</span>'}
function vsDirChips(a){return VDIR.map((d,i)=>'<span style="display:inline-block;margin:2px;padding:3px 7px;border-radius:8px;background:'+VLV[a[i]][2]+';color:'+VLV[a[i]][1]+';font-size:12px;font-weight:700">'+d+'</span>').join('')}
function vVastu(){
 const t=today();if(!VS.date)VS.date=t;if(!VS.cm)VS.cm=t.slice(0,7);if(!VS.from)VS.from=t;
 let h='<div class="sl">'+VSUB.map(x=>'<button data-act="vshsub" data-s="'+x[0]+'" class="'+(VS.sub===x[0]?'here':'')+'">'+x[1]+'</button>').join('')+'</div>';
 const R=k=>VROOMS.find(r=>r[0]===k);
 if(VS.sub==='chart'){
  const cell=(k,c)=>{const v=VCHART[k];return'<div style="background:'+c+';border-radius:10px;padding:8px;min-height:92px;font-size:12px"><b>'+v[0]+'</b><br><span class="mu">'+E(v[1])+'</span></div>'};
  h+='<div class="card"><b>🧭 Vastu chart – வீட்டின் 9 பகுதிகள்</b><div class="mu">வீட்டை 3×3 ஆக பிரித்து, மேல் = வடக்கு.</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px">'+cell('NW','#e3f2fd')+cell('N','#e8f5e9')+cell('NE','#fff8e1')+cell('W','#ede7f6')+cell('C','#f5f5f5')+cell('E','#e8f5e9')+cell('SW','#fdeaea')+cell('S','#fff3e0')+cell('SE','#ffebee')+'</div></div>';
  h+='<div class="card"><b>8 திசைகள்</b>'+VDIR.map(d=>'<div class="tl" style="align-items:flex-start"><span><b>'+d+'</b> · '+VDN[d][0]+'</span><b style="font-size:12px;font-weight:600;text-align:right;max-width:58%">'+VDN[d][2]+' · '+VDN[d][3]+'<br><span class="mu">'+VDN[d][4]+'</span></b></div>').join('')+'</div>';
  h+='<div class="card"><b>அறை – சிறந்த / தவிர்க்க வேண்டிய திசைகள்</b><div class="mu">பச்சை = சிறந்தது · வெளிர் பச்சை = ஏற்கலாம் · ஆரஞ்சு = முடிந்தால் தவிர்க்கவும் · சிவப்பு = தவிர்க்கவும்</div>'+VROOMS.map(r=>'<div style="margin-top:8px"><b>'+r[1]+' '+r[3]+'</b> <span class="mu">'+r[2]+'</span><br>'+vsDirChips(r[4])+'</div>').join('')+'</div>'+vsDisc}
 else if(VS.sub==='guide'){
  h+='<div class="card"><label>அறை / பகுதி</label><select data-vsh="gr">'+VROOMS.map(r=>'<option value="'+r[0]+'"'+(VS.gr===r[0]?' selected':'')+'>'+r[1]+' '+r[3]+' – '+r[2]+'</option>').join('')+'</select></div>';
  const r=R(VS.gr);
  h+='<div class="card"><b>'+r[1]+' '+r[3]+'</b> <span class="mu">'+r[2]+'</span><div style="margin:6px 0">'+vsDirChips(r[4])+'</div>'+
   '<div class="mu">சிறந்தது: <b>'+(VDIR.filter((d,i)=>r[4][i]===2).join(', ')||'—')+'</b> · ஏற்கலாம்: <b>'+(VDIR.filter((d,i)=>r[4][i]===1).join(', ')||'—')+'</b> · தவிர்க்க: <b style="color:#c62828">'+(VDIR.filter((d,i)=>r[4][i]<0).join(', ')||'—')+'</b></div><ul style="margin:8px 0 0 18px;padding:0">'+r[5].map(x=>'<li style="margin:4px 0">'+E(x)+'</li>').join('')+'</ul></div>'+vsDisc}
 else if(VS.sub==='room'){
  const r=R(VS.room),i=VDIR.indexOf(VS.dir),lv=r[4][i];
  const adv=lv===2?'மிகச் சிறந்த இடம்.':lv===1?'ஏற்கத்தக்கது.':lv===0?'முடிந்தால் மாற்றவும்; இல்லையெனில் கீழ் உள்ள பரிகாரங்களை பின்பற்றவும்.':'தவிர்க்க வேண்டிய இடம் – மாற்ற இயலாவிட்டால் பரிகாரங்கள் / நிபுணர் ஆலோசனை.';
  const best=VDIR.filter((d,j)=>r[4][j]===2).join(', ')||VDIR.filter((d,j)=>r[4][j]===1).join(', ');
  h+='<div class="card"><b>🔍 ஒரு அறை சரிபார்</b><div class="g2"><div><label>அறை</label><select data-vsh="room">'+VROOMS.map(x=>'<option value="'+x[0]+'"'+(VS.room===x[0]?' selected':'')+'>'+x[3]+'</option>').join('')+'</select></div><div><label>திசை</label><select data-vsh="dir">'+VDIR.map(d=>'<option value="'+d+'"'+(VS.dir===d?' selected':'')+'>'+d+' – '+VDN[d][0]+'</option>').join('')+'</select></div></div>'+
   '<div style="margin-top:10px;padding:10px;border-radius:10px;background:'+VLV[lv][2]+';border-left:5px solid '+VLV[lv][1]+'"><b style="color:'+VLV[lv][1]+'">'+VLV[lv][0]+'</b><br>'+E(r[3])+' – '+VDN[VS.dir][0]+': '+adv+'<div class="mu" style="margin-top:4px">சிறந்த திசை: <b>'+best+'</b></div></div>'+(lv<=0?'<div class="mu" style="margin-top:8px"><b>பரிகாரம் / மாற்று யோசனை</b><br>'+vsRemedy(r[0],VS.dir)+'</div>':'')+'</div>';
  h+='<div class="card"><b>🏠 முழு திட்டத்தை சரிபார்</b><div class="mu">ஒவ்வொரு அறையும் எந்த திசையில் வருகிறது என்று சேர்.</div>'+VS.plan.map((p,k)=>'<div class="row" style="margin-top:6px;flex-wrap:nowrap"><select data-vshp="'+k+'r" style="flex:2">'+VROOMS.map(x=>'<option value="'+x[0]+'"'+(p[0]===x[0]?' selected':'')+'>'+x[3]+'</option>').join('')+'</select><select data-vshp="'+k+'d" style="flex:1">'+VDIR.map(d=>'<option'+(p[1]===d?' selected':'')+'>'+d+'</option>').join('')+'</select><button data-act="vshprm" data-i="'+k+'" style="flex:0">✕</button></div>').join('')+'<div class="row" style="margin-top:8px"><button data-act="vshpadd">＋ அறை</button><button class="p" data-act="vshpchk">✔ சரிபார்</button></div><div id="vsh_rep"></div></div>'+vsDisc}
 else if(VS.sub==='door'){
  const z=VDOOR[VS.facing][VS.zone]||VDOOR[VS.facing][0];
  h+='<div class="card"><b>🚪 தலைவாசல் (Main door)</b><div class="mu">வீட்டின் முகப்பு (Facing) தேர்வு செய்து, கதவு எந்த பகுதியில் என்று பார்.</div><div class="g2"><div><label>வீடு எந்த திசை நோக்கி?</label><select data-vsh="facing">'+['N','E','S','W'].map(d=>'<option value="'+d+'"'+(VS.facing===d?' selected':'')+'>'+VDN[d][0]+' ('+d+')</option>').join('')+'</select></div><div><label>கதவு இடம்</label><select data-vsh="zone">'+VDOOR[VS.facing].map((q,i)=>'<option value="'+i+'"'+(+VS.zone===i?' selected':'')+'>'+q[0]+'</option>').join('')+'</select></div></div><div style="margin-top:10px;padding:10px;border-radius:10px;background:'+VLV[z[1]][2]+';border-left:5px solid '+VLV[z[1]][1]+'"><b style="color:'+VLV[z[1]][1]+'">'+VLV[z[1]][0]+'</b><br>'+z[0]+' – '+z[2]+'</div><ul style="margin:8px 0 0 18px;padding:0">'+VDOORTIPS.map(x=>'<li style="margin:4px 0">'+E(x)+'</li>').join('')+'</ul></div>';
  const st=+VS.steps||0;
  h+='<div class="card"><b>🪜 படிக்கட்டு</b><ul style="margin:6px 0 0 18px;padding:0">'+VROOMS.find(r=>r[0]==='stair')[5].map(x=>'<li style="margin:4px 0">'+E(x)+'</li>').join('')+'</ul><label>படிகளின் எண்ணிக்கை</label><input data-vsh="steps" inputmode="numeric" value="'+E(VS.steps)+'" placeholder="e.g. 17"><div class="mu" style="margin-top:6px">'+(st?(st%2?'<span style="color:#12803e">ஒற்றைப்படை ('+st+') – பரவலாக ஏற்கப்படும்.</span>':'<span style="color:#b45d00">இரட்டைப்படை ('+st+') – பலர் ஒற்றைப்படையை விரும்புவர்; ஸ்தபதியிடம் கேட்கவும்.</span>')+' ஒரு படி உயரம் ≈ 6"–7" (150–175 மி.மீ), மிதிப்படி ≈ 10"–11" (250–280 மி.மீ).':'')+'</div></div>'+vsDisc}
 else if(VS.sub==='size'){
  const NB={bed:['படுக்கையறை / ஹால் (habitable)',9.5,2.4],kit:['சமையலறை',4.5,1.8],bath:['குளியலறை',1.8,1.2],wc:['கழிவறை (WC)',1.1,0.9],bw:['குளியல் + WC இணைந்தது',2.8,1.2]};
  const L=+VS.sl||0,W=+VS.sw||0,ar=L*W,mm=ar*0.092903,ra=L&&W?Math.max(L,W)/Math.min(L,W):0,nb=NB[VS.rm||'bed'];
  h+='<div class="card"><b>📏 அறை அளவு சரிபார்</b><div class="mu">NBC (National Building Code) தோராய குறைந்தபட்ச அளவுகள் + வாஸ்து விகிதம். உள்ளூர் கட்டிட விதிகளை (bylaws) சரிபார்க்கவும்.</div><label>அறை வகை</label><select data-vsh="rm">'+Object.keys(NB).map(k=>'<option value="'+k+'"'+((VS.rm||'bed')===k?' selected':'')+'>'+NB[k][0]+'</option>').join('')+'</select><div class="g2"><div><label>நீளம் (அடி)</label><input data-vsh="sl" inputmode="decimal" value="'+E(VS.sl)+'"></div><div><label>அகலம் (அடி)</label><input data-vsh="sw" inputmode="decimal" value="'+E(VS.sw)+'"></div></div>'+
  (ar?'<div class="tot" style="margin-top:8px"><div class="tl"><span>பரப்பளவு</span><b>'+ar.toFixed(1)+' sq.ft ('+mm.toFixed(1)+' m²)</b></div><div class="tl"><span>நீளம் : அகலம்</span><b>'+ra.toFixed(2)+' : 1 '+(ra>2?'<span style="color:#c62828">⚠ 1:2க்கு மேல்</span>':'<span style="color:#12803e">✔</span>')+'</b></div><div class="tl"><span>குறைந்தபட்ச பரப்பு ('+nb[1]+' m²)</span><b>'+(mm>=nb[1]?'<span style="color:#12803e">✔</span>':'<span style="color:#c62828">⚠ குறைவு</span>')+'</b></div><div class="tl"><span>குறைந்தபட்ச அகலம் ('+nb[2]+' m = '+(nb[2]*3.281).toFixed(1)+' ft)</span><b>'+(Math.min(L,W)*0.3048>=nb[2]?'<span style="color:#12803e">✔</span>':'<span style="color:#c62828">⚠ குறைவு</span>')+'</b></div></div>':'')+'</div>';
  h+='<div class="card"><b>பொது விதிகள் (அளவு)</b><ul style="margin:6px 0 0 18px;padding:0">'+["ப்ளாட்: சதுரம் / செவ்வகம் (நீளம் ≤ 2 × அகலம்); முக்கோணம், ஒழுங்கற்ற வடிவம் வேண்டாம்.","அறை: சதுரம் / செவ்வகம்; 1:2க்கு மேல் நீளமான அறை வேண்டாம்; மூலை வெட்டு (குறிப்பாக வடகிழக்கு) வேண்டாம்.","தென்மேற்கு பகுதி மற்ற மூலைகளை விட குறைவாக வெட்டாமல், உயரமாக/கனமாக இருக்கட்டும்; வடகிழக்கு நீட்சி / தாழ்வு நல்லது.","உச்சவரம்பு உயரம்: குறைந்தது 2.75 மீ (9 அடி) – NBC; வெப்பமான பகுதிக்கு 10 அடி வரை நல்லது.","தலைவாசல் கதவு: குறைந்தது 3' – 3'6\" அகலம், 7' உயரம்; மற்ற கதவுகளை விட பெரிது.","ஆயாதி / மனையடி கணக்கு (ஆயம்–விரயம்–யோனி) – ஸ்தபதியிடம் உறுதி செய்யவும்; இங்கு கணக்கிடப்படவில்லை."].map(x=>'<li style="margin:4px 0">'+E(x)+'</li>').join('')+'</ul></div>'+vsDisc}
 else if(VS.sub==='faq'){
  h+='<div class="card"><label>தேடு (தமிழ் / English)</label><input data-vshq="1" value="'+E(VS.faq)+'" placeholder="kitchen, toilet, அடுப்பு, கட்டில், septic…"><div class="mu" style="margin-top:4px">பட்டியலில் இல்லாததை <b>Ask AI</b> tab-ல் கேளுங்கள்.</div></div><div id="vsh_faq"></div>'}
 else if(VS.sub==='day'){
  const[a,b,c]=vParse(VS.date),r=vsDay(a,b,c,VS.act,VS.rasi);
  h+='<div class="card"><b>📅 பஞ்சாங்கம் – மதுரை</b><div class="row" style="margin-top:6px;flex-wrap:nowrap"><button data-act="vshd" data-n="-1" style="flex:0">◀</button><input type="date" data-vsh="date" value="'+E(VS.date)+'" style="flex:1"><button data-act="vshd" data-n="1" style="flex:0">▶</button></div>'+vsActSel()+vsRasiSel()+'<div style="margin-top:10px">'+vsDayCard(r,VS.act)+'</div></div>'+vsDisc}
 else if(VS.sub==='cal'){
  const[cy,cmn]=VS.cm.split('-').map(Number),first=new Date(Date.UTC(cy,cmn-1,1)).getUTCDay(),dim=new Date(Date.UTC(cy,cmn,0)).getUTCDate();
  let cells='';for(let i=0;i<first;i++)cells+='<div></div>';let cnt={2:0,1:0};
  for(let d=1;d<=dim;d++){const r=vsDay(cy,cmn,d,VS.act,VS.rasi),L=VLV[r.lv];if(r.lv>0)cnt[r.lv]++;const ds=vDate(cy,cmn,d);
   cells+='<button data-act="vshday" data-d="'+ds+'" style="min-height:52px;padding:2px;border-radius:8px;background:'+L[2]+';border:1.5px solid '+L[1]+';color:#1d2733;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.15"><b style="font-size:15px">'+d+'</b><span style="font-size:10px;color:'+L[1]+'">'+PAN.TM_T[r.p.tm].slice(0,3)+' '+r.p.td+'</span></button>'}
  h+='<div class="card"><b>🗓 நல்ல நாள் காலண்டர்</b>'+vsActSel()+vsRasiSel()+'<div class="row sp" style="margin-top:8px;flex-wrap:nowrap"><button data-act="vshm" data-n="-1" style="flex:0">◀</button><b>'+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][cmn-1]+' '+cy+'</b><button data-act="vshm" data-n="1" style="flex:0">▶</button></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-top:8px;text-align:center;font-size:11px;color:#5b6773">'+['ஞா','தி','செ','பு','வி','வெ','ச'].map(x=>'<div>'+x+'</div>').join('')+'</div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px;margin-top:3px">'+cells+'</div><div class="mu" style="margin-top:8px"><span style="color:#12803e">■ Best ('+cnt[2]+')</span> · <span style="color:#5b8f1f">■ OK ('+cnt[1]+')</span> · <span style="color:#b45d00">■ Avoid if possible</span> · <span style="color:#c62828">■ Avoid</span> – நாளை தட்டினால் விவரம்.</div></div>'+vsDisc}
 else if(VS.sub==='muh'){
  h+='<div class="card"><b>🪔 Muhurtham finder – நல்ல நாள் பட்டியல்</b>'+vsActSel()+vsRasiSel()+'<div class="g2"><div><label>தொடக்க தேதி</label><input type="date" data-vsh="from" value="'+E(VS.from)+'"></div><div><label>காலம்</label><select data-vsh="span">'+[30,60,90,180].map(x=>'<option value="'+x+'"'+(VS.span==x?' selected':'')+'>'+x+' நாட்கள்</option>').join('')+'</select></div></div><label>காட்டு</label><select data-vsh="min"><option value="2"'+(VS.min==='2'?' selected':'')+'>Best மட்டும்</option><option value="1"'+(VS.min==='1'?' selected':'')+'>Best + OK</option></select><div class="row" style="margin-top:8px"><button class="p" data-act="vshfind">🔍 நாட்களை கண்டுபிடி</button></div></div><div id="vsh_res"></div>'+vsDisc}
 else if(VS.sub==='vn'){
  h+='<div class="card"><b>🛕 வாஸ்து நாள்</b><div class="mu">வாஸ்து புருஷன் விழித்திருக்கும் நாள் – ஆண்டுக்கு 8 நாட்கள். பூமி பூஜை / வாஸ்து பூஜைக்கு சிறப்பு. அன்று சுமார் 36 நிமிட நேரத்தில் செய்வது வழக்கம் (நேரம் தினமும் மாறும் – அச்சிட்ட பஞ்சாங்கத்தில் பாருங்கள்).</div><div id="vsh_vn" style="margin-top:8px"></div></div>'+vsDisc}
 else{
  h+='<div class="card"><b>🤖 Vastu & Panchangam – AI-யிடம் கேளுங்கள்</b><div class="mu">பட்டியலில் இல்லாத கேள்வி எதுவாக இருந்தாலும் தமிழில் / English-ல் கேளுங்கள். AI இங்குள்ள விதிகளை அடிப்படையாக கொண்டு பதில் சொல்லும்.</div>'+(S.smp?'':'<div class="mu" style="color:#b45d00;margin-top:6px">AI இந்த view-ல் கிடைக்கவில்லை – கீழ் உள்ள தேடலில் Q&A பட்டியலில் இருந்து பதில் தரப்படும். Claude app / web-ல் திறந்தால் AI வேலை செய்யும்.</div>')+'<textarea id="vsh_q" rows="3" placeholder="e.g. தென்கிழக்கில் கழிவறை இருந்தால் என்ன செய்யலாம்? / East facing plot-ல் septic tank எங்கே?">'+E(VS.q)+'</textarea><div class="row" style="margin-top:8px"><button class="p" data-act="vshask"'+(VS.busy?' disabled':'')+'>'+(VS.busy?'யோசிக்கிறது…':'🤖 கேள்')+'</button></div><div id="vsh_out" class="card" style="margin-top:8px;'+(VS.out?'':'display:none')+'">'+(VS.out?aiF(VS.out):'')+'</div></div>'+vsDisc}
 $('#view').innerHTML=h;
 if(VS.sub==='faq')vsFaqList();if(VS.sub==='vn')vsVn();
}
function vsRemedy(r,d){
 const m={kitchen:'அடுப்பை சமையலறையின் தென்கிழக்கு பகுதிக்கு மாற்றவும்; கிழக்கு நோக்கி சமைக்கவும்; வடகிழக்கு பகுதியை எப்போதும் சுத்தமாக, இலகுவாக வைக்கவும்; சிங்க் வடகிழக்கில்.',toilet:'கழிவறை கதவை எப்போதும் மூடி வைக்கவும்; WC இருக்கை வடக்கு–தெற்கு நோக்கி; குழாய் / எக்சாஸ்ட் வடக்கு / மேற்கு சுவரில்; பூஜை / சமையலறை சுவரை பகிர வேண்டாம். புதிய கட்டுமானம் என்றால் மேற்கு / வடமேற்குக்கு மாற்றுவது நல்லது.',pooja:'படங்களை வடகிழக்கு / கிழக்கு சுவரில் சிறிய மாடத்தில் வைக்கலாம்; பூஜை அறையை படுக்கையறை / படிக்கட்டு கீழ் அமைக்க வேண்டாம்.',master:'கட்டிலை அறையின் தென்மேற்கு பகுதிக்கு நகர்த்தி, தலை தெற்கு நோக்கி வைக்கவும்; வடகிழக்கு பகுதியை காலியாக வைக்கவும்.',stair:'புதிய கட்டுமானமெனில் தெற்கு / மேற்கு பகுதிக்கு மாற்றவும்; வடகிழக்கில் இருந்தால் ஸ்தபதியிடம் ஆலோசனை.',septic:'புதிய கட்டுமானமெனில் வடமேற்கு / மேற்குக்கு மாற்றவும்; வடகிழக்கில் இருந்தால் நிபுணரிடம் ஆலோசனை.',sump:'புதிய கட்டுமானமெனில் வடகிழக்கில் அமைக்கவும்; தென்மேற்கில் இருந்தால் மூடியை இறுக மூடி, நிபுணரிடம் ஆலோசனை.'};
 return m[r]||'முடிந்தால் பரிந்துரைக்கப்பட்ட திசைக்கு மாற்றவும்; அல்லது அறையுள்ளேயே பொருட்களை (படுக்கை, அடுப்பு, மேசை) சரியான மூலைக்கு நகர்த்தவும். கட்டுமானத்தை இடிக்கும் முன் உங்கள் வாஸ்து நிபுணர் / ஸ்தபதியிடம் கேளுங்கள்.'}
function vsFaqList(){
 const q=low(VS.faq).trim(),b=$('#vsh_faq');if(!b)return;
 const L=VFAQ.filter(x=>!q||low(x[0]+' '+x[1]).includes(q));
 b.innerHTML=L.length?L.map(x=>'<div class="card"><b>'+E(x[0])+'</b><div style="margin-top:4px">'+E(x[1])+'</div></div>').join(''):'<div class="card"><div class="mu">பட்டியலில் இல்லை – <b>Ask AI</b> tab-ல் கேளுங்கள்.</div><button data-act="vshsub" data-s="ask">🤖 Ask AI</button></div>'}
function vsVn(){
 const b=$('#vsh_vn');if(!b)return;const VN=[[9,12],[10,22],[0,10],[1,21],[3,11],[4,6],[6,11],[7,8]];
 const t=new Date(),y0=t.getFullYear(),out=[];let dt=Date.UTC(y0,t.getMonth(),t.getDate());const end=dt+400*86400000;
 for(let k=0;k<400;k++){const D=new Date(dt+k*86400000),p=PAN.panch(D.getUTCFullYear(),D.getUTCMonth()+1,D.getUTCDate());if(VN.some(v=>v[0]===p.tm&&v[1]===p.td))out.push([vDate(D.getUTCFullYear(),D.getUTCMonth()+1,D.getUTCDate()),p])}
 const VNT={'9,12':['10:41–11:17','10:41–11:17'],'10,22':['10:32–11:08','10:32–11:08'],'0,10':['08:54–09:30','08:54–09:30'],'1,21':['09:58–10:34','10:06–10:42'],'3,11':['07:44–08:20','07:42–08:18'],'4,6':['07:23–07:59','03:18–03:54 PM'],'6,11':['07:44–08:20','07:42–08:18'],'7,8':['11:29–12:05','10:54–11:30']};b.innerHTML='<div class="card" style="background:#fff8e1"><b>⏰ வாஸ்து நேரம்</b><div class="mu">வாஸ்து புருஷன் விழித்திருக்கும் ≈ 1½ மணி நேரத்தை 4 × 20 நிமிடமாக பிரிப்பர்: ① கழிவறை / நீர் அமைப்பு ② பூஜை அறை ③ சமையலறை / உணவகம் ④ தங்கும் / பொழுதுபோக்கு கட்டிடம். <b>பூமி பூஜை / வாஸ்து பூஜைக்கு சிறந்தது – குறிப்பிட்ட ≈ 36 நிமிட நேரம்</b> (கீழே).</div></div>'+out.map(([ds,p])=>{const T=VNT[p.tm+','+p.td]||['',''];return '<div style="padding:8px 0;border-top:1px solid var(--ln)"><div class="tl"><span><b>'+dFmt(ds)+'</b> · '+PAN.WD_T[p.wd]+'</span><b>'+PAN.TM_T[p.tm]+' '+p.td+'</b></div><div style="margin-top:4px;color:#b45d00"><b>⏰ '+T[0]+'</b> <span class="mu">(2027 பஞ்சாங்க பட்டியல்) · 2024-ல்: '+T[1]+'</span></div></div>'}).join('')+'<div class="mu" style="margin-top:6px">⚠ இந்த நேரம் ஆண்டுக்கு ஆண்டு / பஞ்சாங்கத்துக்கு பஞ்சாங்கம் சில நிமிடம் முதல் சில மணி நேரம் வரை மாறுபடுகிறது (இரு பட்டியல்களையும் ஒப்பிடுங்கள்). அந்த ஆண்டின் அச்சிட்ட பஞ்சாங்கம் / ஜோதிடரிடம் உறுதி செய்த பின்னரே பூஜை நேரத்தை முடிவு செய்யுங்கள். நேரம் மதுரைக்கான உள்ளூர் நேரம் (IST).</div>'+'<div class="mu" style="margin-top:6px">தமிழ் தேதி கணிப்பில் சில சமயம் ±1 நாள் வித்தியாசம் வரலாம் – அச்சிட்ட பஞ்சாங்கத்தில் உறுதி செய்யவும்.</div>'}
function vsFind(){
 const[a,b,c]=vParse(VS.from);const res=[],n=+VS.span||60;let dt=Date.UTC(a,b-1,c);
 for(let k=0;k<n;k++){const D=new Date(dt+k*86400000),r=vsDay(D.getUTCFullYear(),D.getUTCMonth()+1,D.getUTCDate(),VS.act,VS.rasi);if(r.lv>=(+VS.min||1))res.push([vDate(D.getUTCFullYear(),D.getUTCMonth()+1,D.getUTCDate()),r])}
 VS.res=res;const o=$('#vsh_res');if(!o)return;
 o.innerHTML='<div class="card"><b>'+res.length+' நாட்கள் கிடைத்தன</b> <span class="mu">('+E(VACT[VS.act].ta)+')</span>'+(res.length?'<div class="row" style="margin-top:6px"><button data-act="vshpdf">📄 PDF</button><button data-act="vshwa">📲 WhatsApp</button></div>':'')+res.map(([ds,r])=>'<div data-act="vshday" data-d="'+ds+'" style="padding:8px 0;border-top:1px solid var(--ln);cursor:pointer"><div class="row sp" style="flex-wrap:nowrap"><b>'+dFmt(ds)+' · '+PAN.WD_T[r.p.wd]+'</b>'+vsLvChip(r.lv)+'</div><div class="mu">'+PAN.TM_T[r.p.tm]+' '+r.p.td+' · '+PAN.TITHI_T[r.p.tithi-1]+' · '+PAN.NAK_T[r.p.nak-1]+(r.segs[0]?' · '+vT(r.segs[0].f[0])+'–'+vT(r.segs[0].f[1]):'')+'</div></div>').join('')+(res.length?'':'<div class="mu" style="margin-top:6px">இந்த காலத்தில் பொருத்தமான நாள் இல்லை – "Best + OK" அல்லது நீண்ட காலம் தேர்வு செய்யுங்கள்.</div>')+'</div>'}
async function vsAsk(){
 VS.q=($('#vsh_q')||{}).value||VS.q;if(!VS.q.trim()){return note('கேள்வியை எழுதுங்கள்',1)}
 const rules=VROOMS.map(r=>r[2]+' (best: '+VDIR.filter((d,i)=>r[4][i]===2).join('/')+'; ok: '+VDIR.filter((d,i)=>r[4][i]===1).join('/')+'; avoid: '+VDIR.filter((d,i)=>r[4][i]<0).join('/')+')').join('; ');
 const prompt='You are a careful traditional Vastu Shastra guide following Tamil Nadu practice, speaking to a builder in Madurai. Reply in the same language as the question (Tamil or English), concisely, with direction-wise reasoning. State clearly that Vastu is a traditional belief and schools differ; never promise health, wealth or financial results; never advise demolishing or altering structural elements without a structural engineer and a vastu expert; give practical low-cost remedies (move furniture, relocate items, keep area clean). For muhurtham or panchangam questions, point to the Muhurtham tab and say the final time must be confirmed with a priest/astrologer. Base rules used by this app: '+rules+'. Toilet seat should be on the North–South axis; stove in the south-east with the cook facing east; pooja in north-east; bed head south; septic north-west; sump north-east; overhead tank south-west/west; staircase south/west clockwise.\nQuestion: '+VS.q;
 VS.busy=true;VS.out='';vVastu();
 const r=await aiCall(s=>s(prompt,{cache:false,onText:({text})=>{VS.out=text;const o=$('#vsh_out');if(o){o.style.display='';o.innerHTML=aiF(text)}}}));
 VS.busy=false;if(r&&r.text)VS.out=r.text;
 if(!VS.out){const q=low(VS.q).split(/\s+/).filter(x=>x.length>2),sc=VFAQ.map(x=>[q.filter(w=>low(x[0]+' '+x[1]).includes(w)).length,x]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,3);VS.out=sc.length?sc.map(x=>'**'+x[1][0]+'**\n'+x[1][1]).join('\n\n'):'பட்டியலில் தொடர்புடைய பதில் இல்லை. Claude app / web-ல் AI உடன் முயற்சிக்கவும்.'}
 vVastu();
}
function vshAct(a,b){
 if(a==='vshsub'){VS.sub=b.dataset.s;vVastu();return}
 if(a==='vshpadd'){VS.plan.push(['kitchen','SE']);vVastu();return}
 if(a==='vshprm'){VS.plan.splice(+b.dataset.i,1);vVastu();return}
 if(a==='vshpchk'){const o=$('#vsh_rep');if(!o)return;let ok=0,tot=VS.plan.length;o.innerHTML='<div style="margin-top:8px">'+VS.plan.map(p=>{const r=VROOMS.find(x=>x[0]===p[0]),lv=r[4][VDIR.indexOf(p[1])];if(lv>0)ok++;return'<div class="tl" style="align-items:flex-start"><span>'+r[3]+' → <b>'+p[1]+'</b></span>'+vsLvChip(lv)+'</div>'+(lv<=0?'<div class="mu" style="margin:-2px 0 6px">சிறந்தது: <b>'+VDIR.filter((d,i)=>r[4][i]===2).join(', ')+'</b> – '+vsRemedy(r[0],p[1])+'</div>':'')}).join('')+'<div class="tot" style="margin-top:6px"><div class="tl"><span>பொருத்தம்</span><b>'+ok+' / '+tot+'</b></div></div></div>';return}
 if(a==='vshd'){const[y,m,d]=vParse(VS.date),D=new Date(Date.UTC(y,m-1,d)+(+b.dataset.n)*86400000);VS.date=vDate(D.getUTCFullYear(),D.getUTCMonth()+1,D.getUTCDate());vVastu();return}
 if(a==='vshm'){const[y,m]=VS.cm.split('-').map(Number),D=new Date(Date.UTC(y,m-1+(+b.dataset.n),1));VS.cm=D.getUTCFullYear()+'-'+String(D.getUTCMonth()+1).padStart(2,'0');vVastu();return}
 if(a==='vshday'){vsDayOpen(b.dataset.d,VS.act);return}
 if(a==='vshfind'){vsFind();return}
 if(a==='vshask'){vsAsk();return}
 if(a==='vshwa'){const L=(VS.res||[]).slice(0,25).map(([ds,r])=>dFmt(ds)+' '+PAN.WD_T[r.p.wd]+' ('+PAN.TM_T[r.p.tm]+' '+r.p.td+') '+(r.segs[0]?vT(r.segs[0].f[0])+'–'+vT(r.segs[0].f[1]):'')).join('\n');try{window.open('https://wa.me/?text='+encodeURIComponent('*'+VACT[VS.act].t+' – நல்ல நாட்கள்*\n'+L+'\n(கணிப்பு – ஐயரிடம் உறுதி செய்யவும்)'),'_blank')}catch(e){note('Could not open WhatsApp',1)}return}
 if(a==='vshpdf'){const rows=(VS.res||[]).map(([ds,r])=>[dFmt(ds),PAN.WD_E[r.p.wd],PAN.TM[r.p.tm]+' '+r.p.td,PAN.TITHI[r.p.tithi-1],PAN.NAK[r.p.nak-1],r.segs[0]?vT(r.segs[0].f[0])+'-'+vT(r.segs[0].f[1]):'',VLV[r.lv][0]]);repPdf(['Date','Day','Tamil date','Tithi','Nakshatra','Good time','Rating'],rows,'Madurai · computed panchangam – confirm with priest',VACT[VS.act].t+' – good days','muhurtham_'+VS.act+'.pdf');return}
}
document.addEventListener('change',e=>{const t=e.target;if(!t||!t.dataset)return;
 if(t.dataset.vsh!==undefined){const k=t.dataset.vsh;VS[k]=t.value;if(k==='rasi'){try{localStorage.setItem('vs_rasi',t.value)}catch(_){}}if(k==='facing')VS.zone=0;if(k==='act'||k==='rasi'||['room','dir','gr','facing','zone','date','rm','span','min','from'].includes(k)){if(S.tab==='vastu')vVastu()}}
 if(t.dataset.vshp!==undefined){const m=String(t.dataset.vshp).match(/^(\d+)([rd])$/);if(m)VS.plan[+m[1]][m[2]==='r'?0:1]=t.value}
});
document.addEventListener('input',e=>{const t=e.target;if(!t||!t.dataset)return;
 if(t.dataset.vshq!==undefined){VS.faq=t.value;vsFaqList()}
 if(t.dataset.vsh==='steps'||t.dataset.vsh==='sl'||t.dataset.vsh==='sw'){VS[t.dataset.vsh]=t.value;clearTimeout(vsDeb);vsDeb=setTimeout(()=>{if(S.tab==='vastu'){const id=t.dataset.vsh,p=t.selectionStart;vVastu();const n=document.querySelector('[data-vsh="'+id+'"]');if(n){n.focus();try{n.setSelectionRange(p,p)}catch(_){}}}},450)}
});
let vsDeb=0;

