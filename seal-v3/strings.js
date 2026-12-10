// The page's fixed labels in English and Hindi, keyed by data-t in index.html.
// HINDI IS A DRAFT: needs Pranjal/family check before Hindi links go out. Function names follow Papa's R-24 card.
(function (root) {
  const STRINGS = {
    en: {
      skip: 'Skip to the programme', nav_programme: 'Programme', nav_venue: 'Venue', nav_stay: 'Stay', nav_dress: 'Dress', rsvp: 'RSVP',
      open_invite: 'Open invitation', programme: 'The programme', venue: 'The venue', stay: "Where you'll stay", dress: 'What to wear',
      maps: 'Open in Maps', rsvp_lead: 'Who is coming on each day?', your_name: 'Your name', yes: 'Joyfully coming', maybe: 'Not sure yet',
      no: "Can't make it", how_many: 'How many people', more: 'Anything else?', note: 'Food, travel or anything we should know (optional)',
      send: 'Send RSVP', add_cal: 'Add to calendar', d13: 'Saturday 13 February', d14: 'Sunday 14 February', d15: 'Monday 15 February',
      fn14: 'Tilak, Ring ceremony and Sangeet', fn15: 'Haldi, Baraat and Jaymala', fn15w: 'Baraat and Jaymala, from 5 pm',
      date2: '14 – 15 February 2027', date1: 'Monday, 15 February 2027',
    },
    hi: {
      skip: 'कार्यक्रम पर जाएँ', nav_programme: 'कार्यक्रम', nav_venue: 'स्थान', nav_stay: 'ठहरना', nav_dress: 'परिधान', rsvp: 'उत्तर दें',
      open_invite: 'निमंत्रण खोलें', programme: 'मांगलिक कार्यक्रम', venue: 'आयोजन स्थल', stay: 'ठहरने की व्यवस्था', dress: 'परिधान',
      maps: 'मैप में देखें', rsvp_lead: 'किस दिन कौन पधार रहे हैं?', your_name: 'आपका नाम', yes: 'अवश्य आएँगे', maybe: 'अभी निश्चित नहीं',
      no: 'नहीं आ पाएँगे', how_many: 'कितने लोग', more: 'कुछ और?', note: 'भोजन, यात्रा या कोई और बात (वैकल्पिक)',
      send: 'उत्तर भेजें', add_cal: 'कैलेंडर में जोड़ें', d13: 'शनिवार, 13 फ़रवरी', d14: 'रविवार, 14 फ़रवरी', d15: 'सोमवार, 15 फ़रवरी',
      fn14: 'तिलक, रिंग सेरेमनी एवं संगीत', fn15: 'हल्दी, बारात एवं जयमाला', fn15w: 'बारात एवं जयमाला, सायंकाल 5:00 बजे से',
      date2: '14 – 15 फ़रवरी 2027', date1: 'सोमवार, 15 फ़रवरी 2027',
    },
    // Function names by planner key, from the card.
    fn: { tilak: 'तिलक', sangeet: 'रिंग सेरेमनी एवं संगीत', haldi: 'हल्दी', baraat: 'बारात', jaymala: 'जयमाला',
      // older planner rows, until Functions match the R-24 card
      mehndi: 'मेहंदी', sagai: 'सगाई', shaadi: 'बारात एवं जयमाला' },
    // When the planner hides the time, the page shows the part of the day.
    part: { Daytime: 'दिन में', Evening: 'सायंकाल', 'Evening until late': 'सायंकाल से देर रात तक', Morning: 'प्रातः' },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = { STRINGS };
  else root.STRINGS = STRINGS;
})(this);
