// The labels only this page has, added to the shared ones from ../seal-v3/strings.js before app.js reads them.
// HINDI IS A DRAFT, like the rest: family check before Hindi links go out.
(function (root) {
  const EXTRA = {
    en: {
      jh_tap: 'Tap the seal to open', jh_wedding_of: 'The wedding of', jh_scroll: 'Scroll down',
      jh_invite: 'Together with our families, we invite you to celebrate our wedding.',
      // The families: the printed card's names (14 Dec 2026), in English letters. Spellings are for the family to check.
      jh_groom: 'Pranjal', jh_bride: 'Paridhi', jh_with: '&',
      jh_groom_gp: 'Grandson of the late Smt. Vigyan Devi and Shri Bihari Lal', jh_groom_p: 'Son of Smt. Sushma and Shri Dinesh Chandra',
      jh_bride_gp: 'Granddaughter of the late Smt. Indu Devi and the late Shri Mahendra Kumar', jh_bride_p: 'Daughter of Smt. Kislay and Shri Pradeep Kumar',
      jh_hosts_label: 'With warm regards', jh_hosts: 'Shri Bihari Lal Gupta, Shri Amar Chandra Gupta, Shri Dinesh Chandra Gupta and the whole Gupta family',
      jh_mark: 'Mark your calendar', jh_weekdays: 'Sunday & Monday', jh_reveal: 'Reveal the date', jh_reveal_hint: 'or slide the shutters open',
      jh_days: 'Days', jh_hours: 'Hours', jh_mins: 'Minutes', jh_secs: 'Seconds',
      jh_swipe: 'Swipe to see each one', jh_next: 'Next photo',
      jh_copy: 'Copy address', jh_copied: 'Address copied.', jh_copy_failed: 'Could not copy. Press and hold the address to copy it.',
      jh_music_on: 'Play music', jh_music_off: 'Pause music',
    },
    hi: {
      jh_tap: 'खोलने के लिए मुहर छुएँ', jh_wedding_of: 'शुभ विवाह', jh_scroll: 'नीचे देखें',
      jh_invite: 'हम सपरिवार आपको अपने विवाह के शुभ अवसर पर सादर आमंत्रित करते हैं।',
      // The families, word for word from the printed card (14 Dec 2026).
      jh_groom: 'चि. प्रांजल', jh_bride: 'आयु. परिधि', jh_with: 'संग',
      jh_groom_gp: 'सुपौत्र: स्व. श्रीमती विज्ञान देवी एवं श्री बिहारी लाल', jh_groom_p: 'सुपुत्र: श्रीमती सुषमा एवं श्री दिनेश चन्द्र',
      jh_bride_gp: 'सुपौत्री: स्व. श्रीमती इंदु देवी एवं स्व. श्री महेंद्र कुमार', jh_bride_p: 'सुपुत्री: श्रीमती किसलय एवं श्री प्रदीप कुमार',
      jh_hosts_label: 'विनीत', jh_hosts: 'श्री बिहारी लाल गुप्ता, श्री अमर चन्द्र गुप्ता, श्री दिनेश चन्द्र गुप्ता एवं समस्त गुप्ता परिवार',
      jh_mark: 'तिथि नोट कर लें', jh_weekdays: 'रविवार एवं सोमवार', jh_reveal: 'तिथि देखें', jh_reveal_hint: 'या झरोखे के पट सरकाएँ',
      jh_days: 'दिन', jh_hours: 'घंटे', jh_mins: 'मिनट', jh_secs: 'सेकंड',
      jh_swipe: 'सभी देखने के लिए सरकाएँ', jh_next: 'अगली तस्वीर',
      jh_copy: 'पता कॉपी करें', jh_copied: 'पता कॉपी हो गया।', jh_copy_failed: 'कॉपी नहीं हो पाया। पते को दबाकर रखें और कॉपी करें।',
      jh_music_on: 'संगीत चलाएँ', jh_music_off: 'संगीत रोकें',
    },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = { EXTRA };
  else if (root.STRINGS) {
    Object.assign(root.STRINGS.en, EXTRA.en);
    Object.assign(root.STRINGS.hi, EXTRA.hi);
  }
})(this);
