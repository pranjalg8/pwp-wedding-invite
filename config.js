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
    shrikanth: { name: 'Shri Kanth Hotel', query: 'Shri Kanth Hotel, NH-48, Shalahwas, Rewari, Haryana', maps: 'https://www.google.com/maps?cid=14996164247939816397', embed: '' },
    sai: { name: 'Hotel Sai, Bawal', query: 'Hotel Sai IMT Bawal', maps: 'https://www.google.com/maps?cid=5366357532548066939', embed: '' },
  },

  // The built-in copy of the schedule. The live one comes from the planner (scheduleEndpoint below), where times are
  // added under Functions and shown here once "Show the time on the invite" is on.
  days: [
    {
      date: '2027-02-14',
      label: 'Sunday 14 February',
      functions: [
        { key: 'mehndi', name: 'Mehndi', part: 'Daytime', time: '11:30 am to 2:30 pm', start: '11:30', end: '14:30', venue: 'main', blurb: 'Henna and festivities with relatives and friends.', dress: 'Festive Indian wear' },
        { key: 'tilak', name: 'Tilak', part: 'Daytime', time: '2:00 pm to 4:00 pm', start: '14:00', end: '16:00', venue: 'main', blurb: 'A traditional ceremony that begins the celebrations.', dress: 'Festive Indian wear' },
        { key: 'sangeet', name: 'Sangeet', part: 'Evening', time: '6:30 pm to 10:30 pm', start: '18:30', end: '22:30', venue: 'main', blurb: 'An evening of performances, music and dancing.', dress: 'Glitz & Glamour: indo-western, bling' },
        { key: 'sagai', name: 'Sagai', part: 'Evening', time: '7:00 pm to 8:00 pm', start: '19:00', end: '20:00', venue: 'main', blurb: 'The ring ceremony, with a few games between the two families.', dress: 'Festive Indian wear' },
      ],
    },
    {
      date: '2027-02-15',
      label: 'Monday 15 February',
      functions: [
        { key: 'haldi', name: 'Haldi', part: 'Daytime', time: '11:30 am to 1:30 pm', start: '11:30', end: '13:30', venue: 'main', blurb: 'The haldi ceremony, in yellow and marigold.', dress: 'Yellow & marigold' },
        { key: 'shaadi', name: 'Baraat, Varmala & Mandap', part: 'Evening until late', time: '5:30 pm', start: '17:30', venue: 'main', blurb: 'The baraat arrives, the garlands are exchanged and the wedding rituals take place.', dress: 'Wear whatever you love' },
      ],
    },
  ],

  stay: [
    { key: 'main', name: 'Royal Pepper Hotels & Resorts', tag: 'At the venue', note: 'Our main venue, with rooms on site for both nights. Check out on 16 February. Elders will be helped with any support they need.' },
    { key: 'shrikanth', name: 'Shri Kanth Hotel', tag: '1 km · about 5 minutes', note: 'On NH-48 at Shalahwas. Roomy family rooms, available 13, 14 and 15 February. Elders will be helped with any support they need.' },
    { key: 'sai', name: 'Hotel Sai', tag: '10 km · about 11 minutes', lift: true, note: 'A comfortable hotel in Bawal for 14 and 15 February, with a lift. Check out on 16 February.' },
  ],

  themes: [
    { name: 'Haldi', when: '15 February, daytime', mood: 'Yellow & marigold', colours: ['#fff3b0', '#ffd84d', '#f6b73c', '#e8921a', '#c96f0a'], text: 'Yellow is the only theme. Think turmeric, mustard, lemon and marigold, and please skip other colours.' },
    { name: 'Sangeet', when: '14 February, evening', mood: 'Glitz & Glamour', colours: ['#1b1b1f', '#c9a24b', '#7a1f2e', '#e8d8b5', '#b8b8c2'], text: 'Indo-western with plenty of bling. Sequins, sparkle, and a dancing-ready outfit.' },
    { name: 'The wedding', when: '15 February, evening', mood: 'Wear what you love', colours: ['#7a1f2e', '#f3e7d3', '#c9a24b', '#fffaf2', '#a62e4d'], text: 'No dress code. The couple will be in deep red and ivory, so you are welcome to match or contrast.' },
  ],

  // Where the reply form sends answers. Replies are only accepted while they are switched open in the planner
  // (Guests > Replies), and they wait there until they are reviewed.
  rsvpEndpoint: 'https://qutawbofxpcqxkxrzebv.supabase.co/functions/v1/invite-rsvp',

  // The schedule (names, part of the day, times once switched on, venues, dress codes) comes from the planner. The
  // `days` above are the copy shown until it loads, or if it cannot be reached.
  scheduleEndpoint: 'https://qutawbofxpcqxkxrzebv.supabase.co/functions/v1/invite-schedule',
};
