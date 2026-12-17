// The labels only this page has, added to the shared ones from ../seal-v3/strings.js before app.js reads them.
// HINDI IS A DRAFT, like the rest: family check before Hindi links go out.
(function (root) {
  const EXTRA = {
    en: {
      jh_tap: 'Tap the seal to open', jh_wedding_of: 'The wedding of', jh_scroll: 'Scroll down',
      jh_invite: 'Together with our families, we invite you to celebrate our wedding.',
      jh_mark: 'Mark your calendar', jh_weekdays: 'Sunday & Monday', jh_reveal: 'Reveal the date', jh_reveal_hint: 'or slide the shutters open',
      jh_days: 'Days', jh_hours: 'Hours', jh_mins: 'Minutes', jh_secs: 'Seconds',
      jh_swipe: 'Swipe to see each one', jh_next: 'Next photo',
      jh_copy: 'Copy address', jh_copied: 'Address copied.', jh_copy_failed: 'Could not copy. Press and hold the address to copy it.',
      jh_music_on: 'Play music', jh_music_off: 'Pause music',
    },
    hi: {
      jh_tap: 'खोलने के लिए मुहर छुएँ', jh_wedding_of: 'शुभ विवाह', jh_scroll: 'नीचे देखें',
      jh_invite: 'हम सपरिवार आपको अपने विवाह के शुभ अवसर पर सादर आमंत्रित करते हैं।',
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
