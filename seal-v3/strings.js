// The page's fixed labels in English and Hindi, keyed by data-t in index.html.
// HINDI IS A DRAFT: needs Pranjal/family check before Hindi links go out. Function names follow Papa's R-24 card.
(function (root) {
  const STRINGS = {
    en: {
      skip: 'Skip to the programme', nav_programme: 'Programme', nav_venue: 'Venue', nav_dress: 'Dress', rsvp: 'RSVP',
      open_invite: 'Open invitation', programme: 'The programme', venue: 'The venue', dress: 'What to wear',
      maps: 'Open in Maps', rsvp_lead: 'Who is coming on each day?', your_name: 'Your name', yes: 'Joyfully coming', maybe: 'Not sure yet',
      no: "Can't make it", how_many: 'How many people', more: 'Anything else?', note: 'Food, travel or anything we should know (optional)',
      send: 'Send RSVP', add_cal: 'Add to calendar', d13: 'Saturday 13 February', d14: 'Sunday 14 February', d15: 'Monday 15 February',
      fn14: 'Tilak, Ring ceremony and Sangeet', fn15: 'Phoolon ki Holi, Baraat and Jaymala', fn15w: 'Baraat and Jaymala, from 5 pm',
      date2: '14 – 15 February 2027', date1: 'Monday, 15 February 2027',
      // venues
      hero_place: 'Royal Pepper, Kathuwas', rp_name: 'Royal Pepper Hotels & Resorts', rp_short: 'Royal Pepper',
      rp_address: '87 Milestone, Jaipur–Delhi Expressway, Kathuwas, near Rewari, Haryana',
      sk_name: 'Shri Kanth Hotel', sk_address: 'NH-48, Salhawas, near Rewari, Haryana', sk_when: 'Family functions, 13 February',
      // rooms (asked only in the RSVP)
      room_q: 'Staying over?', room_why: 'So we can plan rooms near Royal Pepper', room_yes: 'Yes, we need a room', room_no: "No, we'll head home",
      nights_q: 'Which nights?', night14: 'Night of Sunday 14 February', night15: 'Night of Monday 15 February',
      share: "Coming alone? I'm happy to share a room with another friend",
      arrive: 'Arriving (first night you need a room)', leave: 'Leaving (morning you check out)', not_staying: 'Not staying over',
      o12: 'Fri 12 Feb', o13: 'Sat 13 Feb', o14: 'Sun 14 Feb', o15: 'Mon 15 Feb', o16: 'Tue 16 Feb', o17: 'Wed 17 Feb',
      // form messages
      no_link: 'Please open the personal link we sent you to reply. It already knows who you are.',
      m_soon: 'RSVP opens soon. We will send your personal link when it does.',
      m_not_open: 'RSVP is not open yet. Please check back when we send your personal link.',
      m_not_found: 'We could not open RSVP for this link. Please ask a family member to send your personal link again.',
      m_check_failed: 'We could not check your link just now.',
      m_check_later: 'We could not check your link just now. You can still send the form.',
      m_no_days: 'We could not find your invitation days. Please tell a family member.',
      m_sending: 'Sending…', m_thanks: 'Thank you! Your RSVP is in. You can send it again to change your answer.',
      m_failed: 'Something went wrong. Please try again, or tell a family member.',
      m_offline: 'We could not send your RSVP. Please check your connection and try again, or tell a family member.',
      e_name: 'Please tell us your name.', e_answer: 'Please choose an answer for this day.', e_people: 'Please tell us how many people are coming.',
      e_room: 'Please tell us if you need a room.', e_nights: 'Please pick the nights you need a room.',
      e_both_days: 'Please pick both the arriving and the leaving day, or neither.', e_leave_after: 'The leaving day has to be after the arriving day.',
    },
    hi: {
      skip: 'कार्यक्रम पर जाएँ', nav_programme: 'कार्यक्रम', nav_venue: 'स्थान', nav_dress: 'परिधान', rsvp: 'उत्तर दें',
      open_invite: 'निमंत्रण खोलें', programme: 'मांगलिक कार्यक्रम', venue: 'आयोजन स्थल', dress: 'परिधान',
      maps: 'मैप में देखें', rsvp_lead: 'किस दिन कौन पधार रहे हैं?', your_name: 'आपका नाम', yes: 'अवश्य आएँगे', maybe: 'अभी निश्चित नहीं',
      no: 'नहीं आ पाएँगे', how_many: 'कितने लोग', more: 'कुछ और?', note: 'भोजन, यात्रा या कोई और बात (वैकल्पिक)',
      send: 'उत्तर भेजें', add_cal: 'कैलेंडर में जोड़ें', d13: 'शनिवार, 13 फ़रवरी', d14: 'रविवार, 14 फ़रवरी', d15: 'सोमवार, 15 फ़रवरी',
      fn14: 'तिलक, रिंग सेरेमनी एवं संगीत', fn15: 'फूलों की होली, बारात एवं जयमाला', fn15w: 'बारात एवं जयमाला, सायंकाल 5:00 बजे से',
      date2: '14 – 15 फ़रवरी 2027', date1: 'सोमवार, 15 फ़रवरी 2027',
      hero_place: 'रॉयल पेपर, कठूवास', rp_name: 'रॉयल पेपर होटल्स एंड रिसॉर्ट्स', rp_short: 'रॉयल पेपर',
      rp_address: '87 माइलस्टोन, जयपुर–दिल्ली एक्सप्रेसवे, कठूवास, निकट रेवाड़ी, हरियाणा',
      sk_name: 'श्री कंठ होटल', sk_address: 'एनएच-48, सालहावास, निकट रेवाड़ी, हरियाणा', sk_when: 'पारिवारिक कार्यक्रम, 13 फ़रवरी',
      room_q: 'क्या आप रुकेंगे?', room_why: 'ताकि हम रॉयल पेपर के पास कमरों की व्यवस्था कर सकें', room_yes: 'हाँ, हमें कमरा चाहिए', room_no: 'नहीं, हम घर लौट जाएँगे',
      nights_q: 'किन रातों के लिए?', night14: 'रविवार, 14 फ़रवरी की रात', night15: 'सोमवार, 15 फ़रवरी की रात',
      share: 'अकेले आ रहे हैं? मैं किसी और मित्र के साथ कमरा साझा कर सकता/सकती हूँ',
      arrive: 'आगमन (पहली रात जिसके लिए कमरा चाहिए)', leave: 'प्रस्थान (जिस सुबह कमरा छोड़ेंगे)', not_staying: 'नहीं रुकेंगे',
      o12: 'शुक्र, 12 फ़र.', o13: 'शनि, 13 फ़र.', o14: 'रवि, 14 फ़र.', o15: 'सोम, 15 फ़र.', o16: 'मंगल, 16 फ़र.', o17: 'बुध, 17 फ़र.',
      no_link: 'उत्तर देने के लिए कृपया हमारा भेजा हुआ व्यक्तिगत लिंक खोलें। उसमें आपकी जानकारी पहले से है।',
      m_soon: 'उत्तर जल्द खुलेंगे। तब हम आपको आपका व्यक्तिगत लिंक भेजेंगे।',
      m_not_open: 'उत्तर अभी खुले नहीं हैं। व्यक्तिगत लिंक मिलने पर कृपया फिर देखें।',
      m_not_found: 'इस लिंक से उत्तर नहीं खुल पाए। कृपया परिवार में किसी से अपना व्यक्तिगत लिंक दोबारा भिजवाएँ।',
      m_check_failed: 'अभी आपका लिंक जाँचा नहीं जा सका।',
      m_check_later: 'अभी आपका लिंक जाँचा नहीं जा सका। आप फिर भी फ़ॉर्म भेज सकते हैं।',
      m_no_days: 'आपके निमंत्रण के दिन नहीं मिले। कृपया परिवार में किसी को बताएँ।',
      m_sending: 'भेजा जा रहा है…', m_thanks: 'धन्यवाद! आपका उत्तर मिल गया। उत्तर बदलने के लिए इसे दोबारा भेज सकते हैं।',
      m_failed: 'कुछ गड़बड़ हो गई। कृपया फिर कोशिश करें, या परिवार में किसी को बताएँ।',
      m_offline: 'आपका उत्तर नहीं भेजा जा सका। कृपया इंटरनेट जाँचकर फिर कोशिश करें, या परिवार में किसी को बताएँ।',
      e_name: 'कृपया अपना नाम बताएँ।', e_answer: 'कृपया इस दिन के लिए एक उत्तर चुनें।', e_people: 'कृपया बताएँ कितने लोग आ रहे हैं।',
      e_room: 'कृपया बताएँ कि क्या आपको कमरा चाहिए।', e_nights: 'कृपया वे रातें चुनें जिनके लिए कमरा चाहिए।',
      e_both_days: 'कृपया आगमन और प्रस्थान दोनों दिन चुनें, या कोई नहीं।', e_leave_after: 'प्रस्थान का दिन आगमन के बाद का होना चाहिए।',
    },
    // Function names by planner key, from the card.
    fn: { mandap_cheekat: 'मंडपाच्छादन एवं मातृकापूजन', tilak: 'तिलक', sangeet: 'रिंग सेरेमनी एवं संगीत', haldi: 'फूलों की होली', baraat: 'बारात', jaymala: 'जयमाला',
      // older planner rows, until Functions match the R-24 card
      mehndi: 'मेहंदी', sagai: 'रिंग सेरेमनी', shaadi: 'बारात' },
    // English names by planner key where the invite says it differently from the planner (review, 12 Dec): the haldi
    // is played with flower petals, and the roka is done, so the sagai is a ring ceremony.
    fnEn: { haldi: 'Phoolon ki Holi', mehndi: 'Mehandi', sagai: 'Ring ceremony', shaadi: 'Baraat' },
    // One line under each function, by planner key (review, 12 Dec: short, a little poetic). HINDI IS A DRAFT.
    blurb: {
      en: {
        tilak: "The bride's family marks the groom's forehead with a tilak, their first blessing on the two of us.",
        sangeet: 'Two rings, one promise, then a night of music, dance and sparkle.',
        sagai: 'Two rings, one promise.',
        haldi: 'Our haldi, played with flower petals, laughter and marigold in the air.',
        baraat: 'The groom rides in to the beat of the dhol, the whole baraat dancing with him.',
        shaadi: 'The groom rides in to the beat of the dhol, the whole baraat dancing with him.',
        jaymala: 'Garlands exchanged, two hearts becoming one.',
        mehndi: 'Henna on your hands, songs in the air.',
      },
      hi: {
        tilak: 'कन्या पक्ष द्वारा वर का तिलक, इस नए रिश्ते का पहला आशीर्वाद।',
        sangeet: 'दो अंगूठियाँ, एक वचन; फिर संगीत, नृत्य और रौनक भरी शाम।',
        sagai: 'दो अंगूठियाँ, एक वचन।',
        haldi: 'फूलों की पंखुड़ियों संग हल्दी, हँसी और गेंदे की महक।',
        baraat: 'ढोल की थाप पर नाचती बारात, दूल्हे राजा के संग।',
        shaadi: 'ढोल की थाप पर नाचती बारात, दूल्हे राजा के संग।',
        jaymala: 'वरमाला का आदान-प्रदान, दो दिलों का एक होना।',
        mehndi: 'हाथों में मेहंदी, होंठों पर गीत।',
      },
    },
    // Dress-code names and moods by config.js theme name.
    theme: {
      Haldi: { name: 'फूलों की होली', mood: 'पीला एवं गेंदा' },
      Sangeet: { name: 'संगीत', mood: 'चमक-दमक' },
      'The wedding': { name: 'विवाह', mood: 'जो मन भाए, वही पहनें' },
    },
    // When the planner hides the time, the page shows the part of the day.
    part: { Daytime: 'दिन में', Evening: 'सायंकाल', 'Evening until late': 'सायंकाल से देर रात तक', Morning: 'प्रातः' },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = { STRINGS };
  else root.STRINGS = STRINGS;
})(this);
