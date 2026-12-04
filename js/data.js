/* =====================================================================
   RICKSHAW RUSH – Inhalte
   Hier kannst du Sätze und Verben ergänzen oder ändern.
   Level: 1 = leicht, 2 = mittel, 3 = knifflig. Im Spiel kommen zuerst
   Level-1-Aufgaben, mit jeder richtigen Antwort mischen sich schwerere dazu.
   ===================================================================== */
window.RR_DATA = (function () {
  'use strict';

  /* ---------- MODE 1: WAS or WERE? -----------------------------------
     Format:  "Level|Satz mit {richtiger Form}|optionaler Tipp"
     Die falsche Option wird automatisch gebildet (was<->were,
     wasn't<->weren't, Was<->Were). */
  const WASWERE = [
    "1|Diya {was} late for school yesterday.",
    "1|Her parents {were} at work.",
    "1|The streets of Mumbai {were} full of people.",
    "1|I {was} really hungry after the cricket match.",
    "1|We {were} on a train to Delhi.",
    "1|The chai {was} hot and sweet.",
    "1|The rickshaw drivers {were} very fast.",
    "1|It {was} the hottest day of the year.",
    "1|You {were} the best player in the team!|you → always were",
    "1|My brother {was} at the Holi festival.",
    "1|The samosas {were} really spicy.",
    "1|Raj and Diya {were} best friends.|Raj and Diya = 2 people → were",
    "1|The Taj Mahal {was} beautiful in the sunset.",
    "1|They {were} tired after the long trip.",
    "1|The monkey {was} on the roof.",
    "1|The beaches in Goa {were} amazing.",
    "1|She {was} a famous Bollywood star.",
    "1|The tickets for the IPL match {were} expensive.",
    "1|He {was} a professional cricket player.",
    "1|The elephants {were} in the river.",
    "2|There {was} a cow in the middle of the road.|there was + one thing",
    "2|There {were} hundreds of kites in the sky.|there were + many things",
    "2|{Were} you at the Diwali party last night?|you → were",
    "2|{Was} the train on time?",
    "2|The buses {weren't} on time because of the monsoon.",
    "2|Diya {wasn't} happy about her toothbrush.",
    "2|There {wasn't} any toast left.",
    "2|There {weren't} any free seats on the train.",
    "2|{Were} your friends at the beach?",
    "2|Where {were} you yesterday at 9 a.m.?|you → were",
    "2|Why {was} the street so loud?",
    "2|My friends and I {were} at the Gateway of India.|my friends and I = we → were",
    "2|The rain {was} really heavy.",
    "2|The mangoes from the market {were} delicious.",
    "2|{Wasn't} the Bollywood film great?",
    "3|Everybody {was} excited about the cricket final.|everybody = singular → was",
    "3|Nobody {was} at home when Diya came back.|nobody = singular → was",
    "3|One of my cousins {was} in a Bollywood film.|ONE of my cousins → was",
    "3|The people in the market {were} really friendly.|people = plural → were",
    "3|The police {were} everywhere during the festival.|the police = plural → were",
    "3|The news about the new metro line {was} great.|news = singular → was",
    "3|Each of the players {was} nervous before the match.|EACH of … → was",
    "3|Maths {was} Diya's favourite subject.|Maths = one subject → was",
    "3|There {was} a lot of traffic in Mumbai.|traffic = uncountable → was",
    "3|There {were} a lot of people at the temple.|people = plural → were",
    "3|Somebody {was} at the door.|somebody = singular → was",
    "3|My grandparents' house {was} near the beach.|the HOUSE (one) → was",
    "3|The pictures of the Taj Mahal {were} on Instagram.|the PICTURES → were",
    "3|The colour of the saris {was} bright red.|the COLOUR (one) → was",
    "3|The jeans from the street market {were} really cheap.|jeans = plural → were",
  ];

  /* ---------- MODE 2: PARTICIPLE RUSH --------------------------------
     Format: "Infinitiv|simple past|past participle|falsch 1|falsch 2|Level|Deutsch"
     Achtung: Als Falsch-Optionen nur Formen nehmen, die WIRKLICH falsch sind
     (deshalb fehlen z. B. learn, dream, show – dort gibt es zwei richtige Formen). */
  const VERBS = [
    "be|was/were|been|was|beed|1|sein",
    "go|went|gone|went|goed|1|gehen, fahren",
    "do|did|done|did|doed|1|tun, machen",
    "have|had|had|haved|has|1|haben",
    "see|saw|seen|saw|seed|1|sehen",
    "eat|ate|eaten|ate|eated|1|essen",
    "come|came|come|came|comed|1|kommen",
    "take|took|taken|took|taked|1|nehmen",
    "make|made|made|maked|maden|1|machen",
    "write|wrote|written|wrote|writen|1|schreiben",
    "get|got|got|getted|gotted|1|bekommen",
    "give|gave|given|gave|gived|1|geben",
    "buy|bought|bought|buyed|brought|1|kaufen",
    "find|found|found|finded|foundet|1|finden",
    "leave|left|left|leaved|lefted|1|verlassen, losgehen",
    "say|said|said|sayed|sayd|1|sagen",
    "tell|told|told|telled|tould|1|erzählen",
    "think|thought|thought|thinked|taught|1|denken",
    "know|knew|known|knew|knowed|1|wissen, kennen",
    "run|ran|run|ran|runned|1|rennen",
    "win|won|won|winned|wonned|1|gewinnen",
    "meet|met|met|meeted|metten|1|treffen",
    "drink|drank|drunk|drank|drinked|1|trinken",
    "speak|spoke|spoken|spoke|speaked|1|sprechen",
    "read|read|read|readed|red|1|lesen",
    "sit|sat|sat|sitted|sitten|1|sitzen",
    "hear|heard|heard|heared|herd|1|hören",
    "fall|fell|fallen|fell|falled|1|fallen",
    "forget|forgot|forgotten|forgetted|forgoten|1|vergessen",
    "sleep|slept|slept|sleeped|sleept|1|schlafen",
    "bring|brought|brought|bringed|bought|1|bringen",
    "teach|taught|taught|teached|thought|2|unterrichten",
    "catch|caught|caught|catched|cought|2|fangen",
    "feel|felt|felt|feeled|fell|2|fühlen",
    "lose|lost|lost|losed|loosed|2|verlieren",
    "drive|drove|driven|drove|drived|2|fahren",
    "begin|began|begun|began|beginned|2|beginnen",
    "break|broke|broken|broke|breaked|2|zerbrechen",
    "choose|chose|chosen|chose|choosed|2|(aus)wählen",
    "fly|flew|flown|flew|flied|2|fliegen",
    "grow|grew|grown|grew|growed|2|wachsen",
    "swim|swam|swum|swam|swimmed|2|schwimmen",
    "sing|sang|sung|sang|singed|2|singen",
    "ride|rode|ridden|rode|rided|2|reiten, Rad fahren",
    "throw|threw|thrown|threw|throwed|2|werfen",
    "wear|wore|worn|wore|weared|2|tragen (Kleidung)",
    "wake|woke|woken|woke|woked|2|aufwachen",
    "build|built|built|builded|bilt|2|bauen",
    "hold|held|held|holded|helded|2|halten",
    "keep|kept|kept|keeped|kepped|2|behalten",
    "pay|paid|paid|payed|paied|2|bezahlen",
    "sell|sold|sold|selled|sould|2|verkaufen",
    "send|sent|sent|sended|sendt|2|schicken",
    "spend|spent|spent|spended|spendt|2|ausgeben, verbringen",
    "stand|stood|stood|standed|stud|2|stehen",
    "understand|understood|understood|understanded|understud|2|verstehen",
    "put|put|put|putted|putten|2|legen, stellen",
    "cut|cut|cut|cutted|cutten|2|schneiden",
    "hit|hit|hit|hitted|hitten|2|schlagen, treffen",
    "stop|stopped|stopped|stoped|stoppt|2|anhalten",
    "try|tried|tried|tryed|tride|2|versuchen",
    "play|played|played|plaied|playd|2|spielen",
    "steal|stole|stolen|stole|stealed|3|stehlen",
    "hide|hid|hidden|hid|hided|3|verstecken",
    "bite|bit|bitten|bit|bited|3|beißen",
    "blow|blew|blown|blew|blowed|3|blasen, wehen",
    "draw|drew|drawn|drew|drawed|3|zeichnen",
    "shake|shook|shaken|shook|shaked|3|schütteln",
    "forgive|forgave|forgiven|forgave|forgived|3|vergeben",
    "become|became|become|became|becomed|3|werden",
    "rise|rose|risen|rose|rised|3|aufgehen, steigen",
    "freeze|froze|frozen|froze|freezed|3|frieren",
    "lend|lent|lent|lended|lend|3|(ver)leihen",
    "fight|fought|fought|fighted|fougth|3|kämpfen",
    "mean|meant|meant|meaned|ment|3|bedeuten, meinen",
    "hurt|hurt|hurt|hurted|hurten|3|verletzen",
    "feed|fed|fed|feeded|feed|3|füttern",
    "shoot|shot|shot|shooted|shotten|3|schießen",
    "lead|led|led|leaded|lead|3|führen",
    "plan|planned|planned|planed|plannt|3|planen",
    "study|studied|studied|studyed|studed|3|lernen, studieren",
    "carry|carried|carried|carryed|caried|3|tragen",
    "drop|dropped|dropped|droped|droppt|3|fallen lassen",
    "worry|worried|worried|worryed|woried|3|sich Sorgen machen",
  ];

  /* ---------- MODE 3: PAST PERFECT BOSS ------------------------------
     Format: "Level|Satz mit ___|Verb-Hinweis|richtig|falsch 1|falsch 2" */
  const PASTPERFECT = [
    "1|Diya missed the bus because she ___ too long.|sleep|had slept|had sleeped|has slept",
    "1|When Diya arrived at school, the first lesson ___.|begin|had begun|had began|has begun",
    "2|Raj was hungry because he ___ breakfast.|not eat|hadn't eaten|hadn't ate|hasn't eaten",
    "2|After the rain ___, the kids played cricket in the street.|stop|had stopped|had stoped|has stopped",
    "1|Diya's mum was angry because Diya ___ her phone at school.|leave|had left|had leaved|has left",
    "1|When we got to the station, the train to Delhi ___.|go|had gone|had went|has gone",
    "1|After Diya ___ the film, she wanted to be a Bollywood star.|see|had seen|had saw|has seen",
    "2|I couldn't buy any samosas because I ___ all my money.|spend|had spent|had spended|have spent",
    "1|Priya was sad because her team ___ the match.|lose|had lost|had losed|has lost",
    "3|When the police arrived, the thief ___.|run away|had run away|had ran away|has run away",
    "2|Before the trip to Kerala, we ___ an elephant.|never see|had never seen|had never saw|have never seen",
    "1|After they ___ dinner, they watched the IPL final on TV.|eat|had eaten|had ate|have eaten",
    "1|Diya couldn't open the door because she ___ her key.|forget|had forgotten|had forgetted|has forgotten",
    "2|The streets were full of water because it ___ all night.|rain|had rained|had rain|has rained",
    "2|Grandma ___ a teacher in Chennai before she came to Germany.|be|had been|had was|has been",
    "1|After Raj ___ Diya's message, he called her.|read|had read|had readed|has read",
    "1|The fans were happy because India ___ the World Cup.|win|had won|had winned|has won",
    "1|When I came home, my sister ___ my headphones.|take|had taken|had took|has taken",
    "2|Ravi was tired because he ___ his rickshaw for ten hours.|drive|had driven|had drove|has driven",
    "2|There was no toast left because a monkey ___ it.|steal|had stolen|had stole|has stolen",
    "1|After she ___ her homework, Diya went to her dance class.|do|had done|had did|has done",
    "3|Diya couldn't call Raj because her phone ___ into the toilet.|fall|had fallen|had fell|has fallen",
    "3|Raj couldn't sleep because he ___ three cups of chai.|drink|had drunk|had drank|has drunk",
    "2|After we ___ the Gateway of India, we took a boat trip.|visit|had visited|had visit|have visited",
    "3|Diya felt sick because she ___ too many sweets at Diwali.|have|had had|had has|has had",
    "2|The kids were excited because they ___ a baby turtle on the beach.|find|had found|had finded|have found",
    "2|I didn't know the song because I ___ it before.|not hear|hadn't heard|hadn't heared|haven't heard",
    "1|When we arrived at the cinema, the film ___.|start|had started|had start|has started",
    "2|Before Diya joined the team, she ___ cricket only on the street.|play|had played|had play|has played",
    "1|Ravi was proud because he ___ his first song.|write|had written|had wrote|has written",
    "3|We were wet because we ___ in the sea.|swim|had swum|had swam|have swum",
    "2|Dad was angry because somebody ___ his bike.|break|had broken|had broke|has broken",
    "3|The tourists were tired because they ___ up at 4 a.m. to see the Taj Mahal.|wake|had woken|had woke|have woken",
    "2|Arjun knew the way to the market because he ___ there many times.|be|had been|had went|has been",
    "2|Before she became famous, the singer ___ in a small café in Goa.|sing|had sung|had sang|has sung",
    "3|When the storm came, the fishermen ___ their boats out of the water.|bring|had brought|had bringed|have brought",
    "2|The phone was broken because Raj ___ it on the floor.|drop|had dropped|had droped|has dropped",
    "3|Diya was nervous because she ___ in front of so many people before.|never speak|had never spoken|had never spoke|has never spoken",
    "2|After Diya ___ her grandma in Jaipur, she flew back to Mumbai.|visit|had visited|had visit|has visited",
    "3|Raj was happy because he ___ a new bike with his own money.|buy|had bought|had brought|has bought",
  ];

  /* ---------- Parsing ------------------------------------------------ */
  const SWAP = { was: 'were', were: 'was', "wasn't": "weren't", "weren't": "wasn't",
                 Was: 'Were', Were: 'Was', "Wasn't": "Weren't", "Weren't": "Wasn't" };

  const waswere = WASWERE.map((line, i) => {
    const [lvl, s, hint] = line.split('|');
    const m = s.match(/\{([^}]+)\}/);
    const answer = m[1];
    const wrong = SWAP[answer];
    return {
      id: 'w' + i, mode: 'waswere', lvl: +lvl,
      before: s.slice(0, m.index), after: s.slice(m.index + m[0].length),
      answer, options: [answer, wrong],
      hint: hint || (/^w(as|asn't)$/i.test(answer)
        ? 'one person / thing (I, he, she, it) → was'
        : 'you, we, they, more than one → were'),
      full: s.replace(/[{}]/g, ''),
    };
  });

  const participle = VERBS.map((line) => {
    const [inf, past, pp, w1, w2, lvl, de] = line.split('|');
    return {
      id: 'p:' + inf, mode: 'participle', lvl: +lvl, inf, past, pp, de,
      answer: pp, options: [pp, w1, w2],
      full: inf + ' – ' + past + ' – ' + pp,
    };
  });

  const pastperfect = PASTPERFECT.map((line, i) => {
    const [lvl, s, verb, a, w1, w2] = line.split('|');
    const k = s.indexOf('___');
    return {
      id: 'b' + i, mode: 'pastperfect', lvl: +lvl, verb,
      before: s.slice(0, k), after: s.slice(k + 3),
      answer: a, options: [a, w1, w2],
      full: s.replace('___', a),
    };
  });

  const all = {};
  [...waswere, ...participle, ...pastperfect].forEach((it) => { all[it.id] = it; });

  return { waswere, participle, pastperfect, byId: all };
})();
