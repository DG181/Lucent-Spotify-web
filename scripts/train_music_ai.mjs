import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT_MODEL_PATH = path.join(ROOT, 'src', 'ai_music_model.json');

// 18 music clusters spanning global, South Asian (Hindi/Punjabi/Pakistani), mood, activity & era vibes
const CLUSTERS = [
  {
    id: 'night_drive',
    label: 'Late Night Synth & Drive',
    bpm: [96, 118],
    energy: 0.62,
    color: '#1b3b4b',
    seedTexts: [
      'late night drive highway synthwave midnight city neon lights outrun',
      'night drive moody electronic cruising 2am city lights chillwave dark synth',
      'kavinsky m83 the weeknd tame impala home resonance dark pop night',
    ],
    fetchTerms: ['The Weeknd Blinding Lights', 'M83 Midnight City', 'Tame Impala', 'Kavinsky Nightcall'],
    fallbackQueries: ['M83 Midnight City', 'The Weeknd After Hours', 'Kavinsky Nightcall', 'Tame Impala Currents', 'CHROMEO midnight', 'Daft Punk Instant Crush', 'Don Toliver', 'Chase Atlantic', 'Cigarettes After Sex'],
  },
  {
    id: 'pak_indie_sufi',
    label: 'Pakistani Indie, Coke Studio & Sufi',
    bpm: [78, 108],
    energy: 0.48,
    region: 'PK',
    color: '#006450',
    seedTexts: [
      'pakistani songs coke studio sufi qawwali urdu ghazal karachi lahore indie',
      'atif aslam ali zafar nusrat fateh ali khan rahat atif jhol pasoori kaifi khalil',
      'hasan raheem young stunners talha anjum abdul hannan maanu bayaan strings',
    ],
    fetchTerms: ['Coke Studio Pakistan', 'Atif Aslam', 'Talha Anjum', 'Hasan Raheem'],
    fallbackQueries: ['Maanu Jhol', 'Kaifi Khalil Kahani Suno', 'Ali Sethi Pasoori', 'Atif Aslam Tajdar-e-Haram', 'Hasan Raheem Wishes', 'Talha Anjum Downers At Dusk', 'Abdul Hannan Iraaday', 'Nusrat Fateh Ali Khan', 'Bayaan Nahin Milta', 'Asim Azhar Jo Tu Na Mila'],
  },
  {
    id: 'hindi_romantic',
    label: 'Bollywood Romantic & Soulful',
    bpm: [76, 106],
    energy: 0.45,
    region: 'IN',
    color: '#7f1d45',
    seedTexts: [
      'hindi romantic love songs bollywood arijit singh shreya ghoshal monsoon rain slow',
      'soulful indian acoustic love couple mushy heartbreak sad bollywood pyar ishq',
      'pritam amit trivedi vishal mishra sachin jigar darshan raval anuv jain',
    ],
    fetchTerms: ['Arijit Singh', 'Pritam love songs', 'Anuv Jain', 'Vishal Mishra'],
    fallbackQueries: ['Arijit Singh Tum Hi Ho', 'Pritam Kesariya', 'Anuv Jain Baarishein', 'Atif Aslam Jeena Jeena', 'Vishal Mishra Pehle Bhi Main', 'Amit Trivedi Yeh Fitoor Mera', 'Shreya Ghoshal', 'Armaan Malik', 'Jubin Nautiyal', 'Sachet Tandon'],
  },
  {
    id: 'hindi_sad',
    label: 'Sad Hindi & Heartbreak Late Night',
    bpm: [68, 92],
    energy: 0.30,
    region: 'IN',
    color: '#2e1f47',
    seedTexts: [
      'sad hindi heartbreak breakup crying lonely 3am tears pain emotional slow',
      'judai dard tanhai bewafa yaad emotional indie hindi sad ghazal acoustic',
      'aashiqui channa mereya agar tum saath ho faasle husn kaifi',
    ],
    fetchTerms: ['Arijit Singh Channa Mereya', 'Atif Aslam Pehli Dafa', 'B Praak', 'Darshan Raval'],
    fallbackQueries: ['Arijit Singh Agar Tum Saath Ho', 'Channa Mereya', 'Anuv Jain Husn', 'B Praak Mann Bharryaa', 'Kaifi Khalil Kahani Suno', 'Jubin Nautiyal Humnava Mere', 'Aditya Rikhari Faasle', 'Atif Aslam Tera Hone Laga Hoon', 'King Tu Aake Dekhle'],
  },
  {
    id: 'punjabi_hype',
    label: 'Punjabi Hits, DHH & Bhangra',
    bpm: [95, 130],
    energy: 0.85,
    region: 'IN',
    color: '#991b1b',
    seedTexts: [
      'punjabi songs gedi car bass bhangra ap dhillon diljit dosanjh karan aujla',
      'sidhu moose wala shubh punjabi hip hop desi rap party club wedding turn up',
      'brown munde softy tauba tauba cheema y arjan dhillon guru randhawa',
    ],
    fetchTerms: ['Diljit Dosanjh', 'Karan Aujla', 'AP Dhillon', 'Shubh Punjabi'],
    fallbackQueries: ['Karan Aujla Softly', 'Diljit Dosanjh Lover', 'AP Dhillon Brown Munde', 'Shubh Cheques', 'Sidhu Moose Wala 295', 'Talwinder Wishes', 'Seedhe Maut', 'Krsna', 'Divine Mirchi', 'Hanumankind Big Dawgs'],
  },
  {
    id: 'gym_workout',
    label: 'Gym Workout, Phonk & PR Energy',
    bpm: [122, 165],
    energy: 0.94,
    color: '#9a3412',
    seedTexts: [
      'gym workout lifting PR heavy pump cardio running hype beast mode intense',
      'phonk drift brasilian funk hard bass trap hype eminem travis scott kanye',
      'motivational training athletic sprint power adrenaline fast hard hitting',
    ],
    fetchTerms: ['Eminem Lose Yourself', 'Travis Scott FEIN', 'Brazilian Phonk', 'Kanye West Stronger'],
    fallbackQueries: ['Travis Scott FEIN', 'Eminem Till I Collapse', 'Kanye West Stronger', 'Metro Boomin Superhero', 'David Guetta Titanium', 'Skrillex Bangarang', 'DVRST Close Eyes', 'Playboi Carti', 'Imagine Dragons Believer', 'Hanumankind Big Dawgs'],
  },
  {
    id: 'lofi_focus',
    label: 'Lo-Fi Study, Chill Beats & Focus',
    bpm: [65, 88],
    energy: 0.28,
    color: '#164e63',
    seedTexts: [
      'lofi study focus reading coding work concentration instrumental no lyrics beats',
      'calm rainy day coffee shop warm tape vinyl mellow ambient chill beats',
      'nujabes j dilla chilledcow lofi girl soft piano guitar relaxing peaceful',
    ],
    fetchTerms: ['Lofi Girl beats', 'Nujabes', 'Jinsang', 'Kudasai'],
    fallbackQueries: ['Nujabes Luv Sic', 'Kudasai The Girl I Havent Met', 'Jinsang Egyptian Pools', 'Lofi Fruits Music', 'Joji Slow Dancing In The Dark', 'Idealism Controlla', 'Potsu Just Friends', 'In Love With A Ghost', 'Flughand'],
  },
  {
    id: 'indie_acoustic',
    label: 'Rainy Acoustic & Indie Warmth',
    bpm: [74, 104],
    energy: 0.40,
    color: '#3f6212',
    seedTexts: [
      'rainy sunday coffee morning acoustic guitar singer songwriter indie folk warm',
      'soft folk cozy sunset roadtrip mellow bon iverhozier phoebe bridgers prateek kuhad',
      'unplugged calm gentle soothing morning wake up chill acoustic indie',
    ],
    fetchTerms: ['Prateek Kuhad', 'Vance Joy', 'Hozier', 'Lord Huron'],
    fallbackQueries: ['Prateek Kuhad cold mess', 'The Local Train Choo Lo', 'Anuv Jain Gul', 'Lord Huron The Night We Met', 'Vance Joy Riptide', 'Phoebe Bridgers Motion Sickness', 'Bon Iver Holocene', 'Gregory Alan Isakov', 'Arctic Monkeys 505'],
  },
  {
    id: 'hiphop_trap',
    label: 'Hip-Hop, Rap & Late-Night Trap',
    bpm: [85, 140],
    energy: 0.78,
    color: '#7c2d12',
    seedTexts: [
      'hip hop rap trap bars flow 808 metro boomin kendrick lamar drake future j cole',
      'modern rap urban beats bass heavy banger playlist street swagger confidence',
      '21 savage asap rocky tyler the creator frank ocean baby keem don toliver',
    ],
    fetchTerms: ['Kendrick Lamar', 'Drake', 'Metro Boomin', 'J Cole'],
    fallbackQueries: ['Kendrick Lamar Not Like Us', 'Drake Headlines', 'Future Mask Off', '21 Savage Redrum', 'J Cole No Role Modelz', 'Travis Scott Goosebumps', 'A$AP Rocky Praise The Lord', 'Don Toliver', 'Tyler The Creator'],
  },
  {
    id: 'pop_bangers',
    label: 'Global Pop & Feel-Good Hits',
    bpm: [104, 130],
    energy: 0.80,
    color: '#be185d',
    seedTexts: [
      'pop top hits upbeat happy summer dance party main character singalong chart',
      'dua lipa taylor swift sabrina carpenter billie eilish bruno mars charli xcx',
      'feel good radio trendy viral tiktok catchy upbeat cheerful bright',
    ],
    fetchTerms: ['Dua Lipa', 'Sabrina Carpenter', 'Taylor Swift', 'Bruno Mars'],
    fallbackQueries: ['Sabrina Carpenter Espresso', 'Dua Lipa Levitating', 'Billie Eilish Birds of a Feather', 'Bruno Mars Thats What I Like', 'Lady Gaga Die With A Smile', 'Olivia Rodrigo', 'Harry Styles As It Was', 'Chappell Roan', 'SZA Kill Bill'],
  },
  {
    id: 'rnb_soul',
    label: 'Smooth R&B & Midnight Velvet',
    bpm: [72, 100],
    energy: 0.46,
    color: '#581c87',
    seedTexts: [
      'rnb smooth neo soul sensual velvet midnight sza frank ocean brent faiyaz',
      'daniel caesar giveon partynextdoor khalid summer walker the weeknd slowsoul',
      'candlelight chill groove slow jam emotional romantic vocals soulful',
    ],
    fetchTerms: ['SZA', 'Frank Ocean', 'Daniel Caesar', 'Brent Faiyaz'],
    fallbackQueries: ['SZA Snooze', 'Frank Ocean Pink White', 'Daniel Caesar Best Part', 'Brent Faiyaz', 'The Weeknd Die For You', 'Giveon Heartbreak Anniversary', 'Kali Uchis Moonlight', 'H.E.R.', 'Steve Lacy Bad Habit'],
  },
  {
    id: 'edm_club',
    label: 'EDM, House & Festival Drops',
    bpm: [120, 138],
    energy: 0.92,
    color: '#0e7490',
    seedTexts: [
      'edm house techno trance rave club dj drop dance festival energetic euphoria',
      'fred again avicii calvin harris disclosure martin garrix daft punk zedd tiesto',
      'friday night clubbing pool party summer festival bass drop laser house',
    ],
    fetchTerms: ['Fred again', 'Calvin Harris', 'Avicii', 'Disclosure'],
    fallbackQueries: ['Fred again Delilah', 'Avicii Wake Me Up', 'Calvin Harris Summer', 'Disclosure Latch', 'Peggy Gou Nanana', 'Daft Punk One More Time', 'Swedish House Mafia', 'Rufus Du Sol Innerbloom', 'Dom Dolla'],
  },
  {
    id: 'rock_alt',
    label: 'Rock, Alt & 90s Grunge Classics',
    bpm: [105, 148],
    energy: 0.84,
    color: '#450a0a',
    seedTexts: [
      'rock alternative metal grunge classic rock guitar riff stadium band energy',
      'linkin park arctic monkeys nirvana radiohead tame impala queen coldplay',
      'punk rock roadtrip classic guitars headbang 2000s 90s rock anthems',
    ],
    fetchTerms: ['Linkin Park', 'Arctic Monkeys', 'Radiohead', 'Nirvana'],
    fallbackQueries: ['Linkin Park Numb', 'Arctic Monkeys Do I Wanna Know', 'Nirvana Smells Like Teen Spirit', 'Radiohead Creep', 'Coldplay Yellow', 'The Neighbourhood Sweater Weather', 'Fleetwood Mac Dreams', 'Gorillaz Feel Good Inc', 'AC DC Back In Black'],
  },
  {
    id: '90s_bollywood',
    label: '90s & 2000s Bollywood Gold',
    bpm: [84, 118],
    energy: 0.58,
    region: 'IN',
    color: '#b45309',
    seedTexts: [
      '90s bollywood retro classic hindi old songs nostalgia kumar sanu udit narayan',
      '2000s hindi kk shaan sonu nigam emraan hashmi alka yagnik AR rahman classic',
      'old is gold hindi evergreen melody travel childhood throwback evergreen',
    ],
    fetchTerms: ['KK Bollywood', 'Kumar Sanu', 'A R Rahman Hindi', 'Sonu Nigam'],
    fallbackQueries: ['KK Zara Sa', 'KK Tu Hi Meri Shab Hai', 'A R Rahman Kun Faya Kun', 'Sonu Nigam Kal Ho Naa Ho', 'Udit Narayan Pehla Nasha', 'Shaan Chand Sifarish', 'Mohit Chauhan Tum Se Hi', 'Emraan Hashmi hits', 'Lata Mangeshkar'],
  },
  {
    id: 'anime_jpop',
    label: 'J-Pop, Anime Openings & City Pop',
    bpm: [110, 170],
    energy: 0.82,
    region: 'JP',
    color: '#4338ca',
    seedTexts: [
      'anime opening ost jpop japanese city pop yoasobi kenshi yonezuado',
      'lisa jujutsu kaisen chainsaw man attack on titan studio ghibli tatsuro yamashita',
      'tokyo neon drift shibuya japan citypop future funk energetic japanese',
    ],
    fetchTerms: ['YOASOBI', 'Kenshi Yonezu', 'Ado Japanese', 'Mariya Takeuchi'],
    fallbackQueries: ['YOASOBI Idol', 'Kenshi Yonezu Kick Back', 'King Gnu Specialz', 'Creepy Nuts Bling Bang Bang Born', 'Fujii Kaze Shinunoga E-Wa', 'Radwimps Sparkle', 'LiSA Gurenge', 'Vaundy', 'Eve Kaikai Kitan'],
  },
  {
    id: 'kpop_vibes',
    label: 'K-Pop & Korean R&B Vibes',
    bpm: [98, 134],
    energy: 0.78,
    region: 'KR',
    color: '#6d28d9',
    seedTexts: [
      'kpop korean pop idols dance choreography newjeans bts blackpink stray kids',
      'seoul chill krnb dean dpr ian jungkook le sserafim aespa seventeen upbeat',
    ],
    fetchTerms: ['NewJeans', 'BTS', 'Jungkook', 'BLACKPINK'],
    fallbackQueries: ['NewJeans Super Shy', 'Jungkook Seven', 'BLACKPINK Pink Venom', 'aespa Supernova', 'BTS Dynamite', 'Stray Kids', 'LE SSERAFIM', 'DEAN Instagram', 'DPR IAN'],
  },
  {
    id: 'sleep_ambient',
    label: 'Sleep, Meditation & Deep Calm',
    bpm: [50, 72],
    energy: 0.14,
    color: '#172554',
    seedTexts: [
      'sleep ambient piano rain peaceful meditation spa relax night deep rest calm',
      'classical ludovico einaudi max richter olafur arnalds calm instrumentals',
      'quiet wind down bedtime anxiety relief gentle soothing silence nature',
    ],
    fetchTerms: ['Ludovico Einaudi', 'Max Richter', 'Olafur Arnalds', 'Debussy Clair de Lune'],
    fallbackQueries: ['Ludovico Einaudi Nuvole Bianche', 'Max Richter On The Nature Of Daylight', 'Yiruma River Flows In You', 'Claude Debussy Clair de Lune', 'Olafur Arnalds', 'Nils Frahm', 'Brian Eno Ambient'],
  },
  {
    id: 'jazz_vintage',
    label: 'Jazz, Soul & Vintage Vinyl',
    bpm: [76, 114],
    energy: 0.44,
    color: '#422006',
    seedTexts: [
      'jazz saxophone lounge cafe blues miles davis chet baker frank sinatra',
      'soul motown marvin gaye amy winehouse norah jones vintage vinyl dinner',
    ],
    fetchTerms: ['Chet Baker', 'Frank Sinatra', 'Amy Winehouse', 'Bill Evans'],
    fallbackQueries: ['Chet Baker Almost Blue', 'Frank Sinatra Fly Me To The Moon', 'Amy Winehouse Back To Black', 'Marvin Gaye Whats Going On', 'Norah Jones Come Away With Me', 'Miles Davis Blue In Green', 'Billie Holiday', 'Laufey From The Start'],
  },
];

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'in', 'into',
  'is', 'it', 'like', 'make', 'me', 'mix', 'music', 'my', 'of', 'on', 'or', 'playlist',
  'song', 'songs', 'that', 'the', 'to', 'track', 'tracks', 'vibe', 'vibes', 'with',
  'some', 'best', 'only', 'good', 'great', 'list', 'give', 'want', 'listen', 'add',
]);

function tokenize(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

async function fetchJsonSafe(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function gatherWebCorpus() {
  console.log('[AI Trainer] Gathering live music training corpus from iTunes & Audius...');
  const clusterSamples = new Map();
  let totalWebTracks = 0;

  for (const cl of CLUSTERS) {
    const docs = [];
    // Add synthetic rich seed documents
    for (const s of cl.seedTexts) {
      docs.push({ tokens: tokenize(s), weight: 3.0 });
    }
    const crawledArtists = new Set();
    const crawledQueries = new Set(cl.fallbackQueries);

    // Pull live iTunes Search results for real artist/genre/track names
    const country = cl.region === 'PK' ? 'PK' : (cl.region === 'IN' ? 'IN' : (cl.region === 'JP' ? 'JP' : (cl.region === 'KR' ? 'KR' : 'US')));
    for (const term of cl.fetchTerms) {
      const itUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&country=${country}&limit=12`;
      const itData = await fetchJsonSafe(itUrl);
      for (const r of (itData?.results || [])) {
        if (!r?.trackName || !r?.artistName) continue;
        totalWebTracks++;
        const docText = `${r.trackName} ${r.artistName} ${r.collectionName || ''} ${r.primaryGenreName || ''}`;
        docs.push({ tokens: tokenize(docText), weight: 1.0 });
        if (crawledArtists.size < 18) crawledArtists.add(r.artistName);
        if (crawledQueries.size < 22) crawledQueries.add(`${r.artistName} ${r.trackName}`.slice(0, 48));
      }
    }

    // Supplement from Audius discovery nodes for indie/electronic/underground tags
    if (['night_drive', 'lofi_focus', 'edm_club', 'hiphop_trap', 'pak_indie_sufi'].includes(cl.id)) {
      const tagTerm = cl.fetchTerms[0].split(' ')[0];
      const audUrl = `https://discoveryprovider.audius.co/v1/tracks/search?query=${encodeURIComponent(tagTerm)}&limit=10`;
      const audData = await fetchJsonSafe(audUrl);
      for (const t of (audData?.data || [])) {
        if (!t?.title || !t?.user?.name) continue;
        totalWebTracks++;
        const docText = `${t.title} ${t.user.name} ${t.genre || ''} ${t.mood || ''} ${t.tags || ''}`;
        docs.push({ tokens: tokenize(docText), weight: 1.0 });
        if (crawledArtists.size < 20) crawledArtists.add(t.user.name);
      }
    }

    clusterSamples.set(cl.id, {
      docs,
      queries: [...crawledQueries].slice(0, 18),
      artists: [...crawledArtists].slice(0, 14),
    });
  }
  console.log(`[AI Trainer] Crawled ${totalWebTracks} real catalog records across ${CLUSTERS.length} clusters.`);
  return clusterSamples;
}

function trainModel(clusterSamples) {
  const vocabCounts = new Map();
  const classTokenTotals = {};
  const classTokenFreq = {};

  for (const cl of CLUSTERS) {
    classTokenTotals[cl.id] = 0;
    classTokenFreq[cl.id] = Object.create(null);
    const { docs } = clusterSamples.get(cl.id);
    for (const d of docs) {
      for (const tok of d.tokens) {
        vocabCounts.set(tok, (vocabCounts.get(tok) || 0) + 1);
        classTokenTotals[cl.id] += d.weight;
        classTokenFreq[cl.id][tok] = (classTokenFreq[cl.id][tok] || 0) + d.weight;
      }
    }
  }

  // Compute IDF & keep informative tokens
  const vocab = new Set();
  for (const [tok, cnt] of vocabCounts.entries()) {
    if (cnt >= 1 && tok.length >= 2) vocab.add(tok);
  }
  const vocabSize = Math.max(1, vocab.size);
  const alpha = 0.65;

  // Compute Multinomial Naive Bayes log-likelihood weights with pruning of flat tokens
  const weights = Object.create(null); // tok -> { clusterId: deltaWeight }
  for (const tok of vocab) {
    const row = {};
    const vals = [];
    for (const cl of CLUSTERS) {
      const tf = classTokenFreq[cl.id][tok] || 0;
      const tot = classTokenTotals[cl.id] || 1;
      const logP = Math.log((tf + alpha) / (tot + alpha * vocabSize));
      row[cl.id] = logP;
      vals.push(logP);
    }
    const minLog = Math.min(...vals);
    const maxLog = Math.max(...vals);
    // Keep only crisp discriminative tokens so model inlines fast inside player_ui.js
    if (maxLog - minLog > 1.05) {
      const sparse = {};
      for (const cl of CLUSTERS) {
        const delta = +(row[cl.id] - minLog).toFixed(2);
        if (delta > 0.65) sparse[cl.id] = delta;
      }
      if (Object.keys(sparse).length && Object.keys(sparse).length <= 6) weights[tok] = sparse;
    }
  }

  const clustersMeta = {};
  for (const cl of CLUSTERS) {
    const info = clusterSamples.get(cl.id);
    clustersMeta[cl.id] = {
      id: cl.id,
      label: cl.label,
      bpm: cl.bpm,
      energy: cl.energy,
      region: cl.region || '',
      color: cl.color,
      queries: info.queries,
      artists: info.artists,
    };
  }

  return {
    version: 1,
    trainedAt: new Date().toISOString(),
    clusterIds: CLUSTERS.map((c) => c.id),
    clusters: clustersMeta,
    weights,
  };
}

function classifyPrompt(model, promptText) {
  const toks = tokenize(promptText);
  const scores = {};
  for (const id of model.clusterIds) scores[id] = 0;
  for (const tok of toks) {
    const w = model.weights[tok];
    if (w) {
      for (const [cid, val] of Object.entries(w)) {
        scores[cid] = (scores[cid] || 0) + val;
      }
    }
    // Partial prefix match for unseen inflections
    for (const [wtok, wmap] of Object.entries(model.weights)) {
      if (wtok !== tok && tok.length >= 4 && (wtok.startsWith(tok) || tok.startsWith(wtok))) {
        for (const [cid, val] of Object.entries(wmap)) {
          scores[cid] = (scores[cid] || 0) + val * 0.45;
        }
      }
    }
  }
  return Object.entries(scores)
    .map(([id, score]) => ({ id, score: +score.toFixed(3) }))
    .sort((a, b) => b.score - a.score);
}

async function main() {
  const corpus = await gatherWebCorpus();
  const model = trainModel(corpus);

  // Evaluate accuracy on 14 diverse realistic test prompts
  const evalSuite = [
    ['late night highway drive', 'night_drive'],
    ['pakistani sufi coke studio', 'pak_indie_sufi'],
    ['hindi romantic monsoon songs', 'hindi_romantic'],
    ['sad heartbreak hindi songs', 'hindi_sad'],
    ['punjabi gedi car bass hits', 'punjabi_hype'],
    ['heavy gym PR phonk workout', 'gym_workout'],
    ['lofi study focus no lyrics', 'lofi_focus'],
    ['rainy cozy acoustic indie', 'indie_acoustic'],
    ['trap rap 808 bangers', 'hiphop_trap'],
    ['happy upbeat pop party hits', 'pop_bangers'],
    ['smooth midnight rnb soul', 'rnb_soul'],
    ['festival house edm rave', 'edm_club'],
    ['90s classic grunge rock guitar', 'rock_alt'],
    ['old 90s bollywood nostalgia', '90s_bollywood'],
  ];

  let hits = 0;
  for (const [q, expected] of evalSuite) {
    const ranked = classifyPrompt(model, q);
    const top1 = ranked[0]?.id;
    const ok = top1 === expected || ranked[1]?.id === expected;
    if (top1 === expected) hits++;
    console.log(`  [${ok ? 'PASS' : 'MISS'}] "${q}" -> top1=${top1} (${ranked[0]?.score}) expected=${expected}`);
  }
  console.log(`[AI Trainer] Top-1 Eval Accuracy: ${hits}/${evalSuite.length} (${Math.round((hits / evalSuite.length) * 100)}%)`);
  console.log(`[AI Trainer] Vocabulary size: ${Object.keys(model.weights).length} weighted tokens.`);

  fs.writeFileSync(OUT_MODEL_PATH, JSON.stringify(model));
  const szKb = (fs.statSync(OUT_MODEL_PATH).size / 1024).toFixed(1);
  console.log(`[AI Trainer] Saved model to ${OUT_MODEL_PATH} (${szKb} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
