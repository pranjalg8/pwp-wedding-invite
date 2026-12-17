// Everything on this page is public. Never put keys, PINs or guest data here.
window.INVITE = {
  // Wedding starts on this date (IST).
  start: '2027-02-14T00:00:00+05:30',

  // Map links are search links until the exact pins are pasted in. To use an exact pin, open the place in Google Maps,
  // press Share, and paste the short link as `maps` (and `embed` from Share > Embed a map, the src="" value).
  venues: {
    main: {
      name: 'Royal Pepper Hotels & Resorts',
      query: 'Royal Pepper Hotels and Resorts',
      // The Kathuwas resort exactly (other places share the name): its Google place and its pin.
      place: 'ChIJwZfxCVtPDTkRWuf5hCIs1Mw',
      maps: 'https://www.google.com/maps/search/?api=1&query=Royal%20Pepper%20Hotels%20and%20Resorts&query_place_id=ChIJwZfxCVtPDTkRWuf5hCIs1Mw',
      embed: 'https://www.google.com/maps?q=28.1431202,76.6625684&z=14&output=embed',
    },
    // Exact pins: the Google Maps place of each hotel (Shri Kanth on NH-48 at Salhawas; Hotel Sai in IMT Bawal).
    shrikanth: { name: 'Shri Kanth Hotel', query: 'Shri Kanth Hotel, NH-48, Salhawas, Rewari, Haryana', maps: 'https://www.google.com/maps?cid=14996164247939816397', embed: '' },
    sai: { name: 'Hotel Sai, Bawal', query: 'Hotel Sai IMT Bawal', maps: 'https://www.google.com/maps?cid=5366357532548066939', embed: '' },
  },

  // The built-in copy of the schedule: the times on the family's printed card (the 14 Dec 2026 one, which Pranjal
  // called final on 17 Dec). Change a time here and in the planner's Functions.
  // The built-in copy of the schedule. The live one comes from the planner (scheduleEndpoint below), where times are
  // added under Functions and shown here once "Show the time on the invite" is on.
  days: [
    {
      date: '2027-02-14',
      label: 'Sunday 14 February',
      functions: [
        { key: 'tilak', name: 'Tilak', part: 'Daytime', time: '12:00 noon', start: '12:00', venue: 'main', blurb: 'A traditional ceremony that begins the celebrations.', dress: 'Festive Indian wear' },
        { key: 'sangeet', name: 'Ring ceremony & Sangeet', part: 'Evening', time: '5:00 pm', start: '17:00', venue: 'main', blurb: 'The ring ceremony, then an evening of performances, music and dancing.', dress: 'Glitz & Glamour: indo-western, bling' },
      ],
    },
    {
      date: '2027-02-15',
      label: 'Monday 15 February',
      functions: [
        { key: 'haldi', name: 'Phoolon ki Holi', part: 'Daytime', time: '10:00 am', start: '10:00', venue: 'main', blurb: 'Our haldi, played with flower petals.', dress: 'Yellow & marigold' },
        { key: 'baraat', name: 'Baraat', part: 'Evening', time: '5:00 pm', start: '17:00', venue: 'main', blurb: 'The baraat arrives.', dress: 'Wear whatever you love' },
      ],
    },
  ],


  // Functions the planner lists that the invite leaves out. The printed card has no Jaymala row (the wedding is one
  // row from 5 pm), so the invite shows none either (Pranjal, 17 Dec). The planner keeps its own Jaymala row.
  hidden: ['jaymala'],

  themes: [
    { name: 'Haldi', title: 'Phoolon ki Holi', when: '15 February, daytime', mood: 'Yellow & marigold', colours: ['#fff3b0', '#fff44f', '#ffd84d', '#f6b73c', '#e8921a'], text: 'Do join us in shades of yellow: turmeric, mustard, lemon and marigold.' },
    { name: 'Sangeet', when: '14 February, evening', mood: 'Glitz & Glamour', colours: [], text: 'Indo-western with plenty of bling. Sequins, sparkle, and a dancing-ready outfit.' },
    { name: 'The wedding', when: '15 February, evening', mood: 'Wear what you love', colours: [], text: 'Wear what you love. The couple will be in deep red and ivory, so you are welcome to match or contrast.' },
  ],

  // Where the reply form sends answers. Replies are only accepted while they are switched open in the planner
  // (Guests > Replies), and they wait there until they are reviewed.
  rsvpEndpoint: 'https://qutawbofxpcqxkxrzebv.supabase.co/functions/v1/invite-rsvp',

  // The schedule (names, part of the day, times once switched on, venues, dress codes) comes from the planner. The
  // `days` above are the copy shown until it loads, or if it cannot be reached.
  scheduleEndpoint: 'https://qutawbofxpcqxkxrzebv.supabase.co/functions/v1/invite-schedule',

  // "Kindly reply by" under the RSVP heading (after.js): Tuesday 5 January, Pranjal's pick on 17 Dec (it was 31 Jan).
  // It disappears once the day is over; the form itself stays open until replies are switched off in the planner. Use
  // the same date in the planner's invite wording (web/src/lib/invites.ts, REPLY_BY).
  replyBy: '2027-01-05',

  // From this moment the page becomes a thank-you page (after.js): the form and countdown go. Preview with ?after=1.
  thanksFrom: '2027-02-16T12:00:00+05:30',
  // The shared photo album, once there is one (https only). Empty: no photos button on the thank-you page.
  thanksAlbum: '',
};
