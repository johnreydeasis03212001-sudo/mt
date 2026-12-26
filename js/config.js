/* ==========================================================
   CONFIG: the only file you need to edit to add memories.
   Loaded before app.js, so keep the script order in index.html.
   ========================================================== */

const CONFIG = {

  // 'newest-first' (latest on top, scroll down to go back in time)
  // or 'oldest-first' (scroll down to move forward in time)
  order: 'newest-first',

  // Final screen
  finale: {
    title:     'One more month?',
    yesButton: 'Yes, always',
    noButton:  'No',                       // runs away when she tries to tap it
    yesReply:  'Happy monthsary, my love. Here\u2019s to many more. ❤️'
  },

  // Memories. Copy one block per month.
  //   type:      'image' or 'video'
  //   src:       path to the photo/video
  //   song:      optional song path ('' for none). When set, the video is muted
  //              so the song can be heard.
  //   startTime: second the song starts from
  //   title:     headline shown above the media
  //   date:      any format JavaScript can read, such as 'June 19, 2026'
  media: [
    {
      type: 'video',
      src: 'media/1/lv_7617285484187897104_20260618140100.mp4',
      song: 'song/1/Bahala na  kenaniah  Mastermind.mp3',
      startTime: 27,
      title: 'Happy 1st Monthsary!',
      date: 'June 19, 2026'
    },
    {
      type: 'video',
      src: 'media/2/WhatsApp Video 2026-07-18 at 1.17.16 PM.mp4',
      song: '',
      startTime: 0,
      title: 'Happy 2nd Monthsary!',
      date: 'July 19, 2026'
    },
    {
      type: 'video',
      src: 'media/3/3.mp4',
      song: '',
      startTime: 0,
      title: 'Happy 3rd Monthsary!',
      date: 'August 19, 2026'
    },
    {
      type: 'image',
      src: 'media/4/4.jpeg',
      song: 'song/4/4.mp3',
      startTime: 1,
      title: 'Happy 4th Monthsary!',
      date: 'September 19, 2026'
    },
    {
      type: 'video',
      src: 'media/5/5.mp4',
      song: '',
      startTime: 0,
      title: 'Happy 5th Monthsary!',
      date: 'October 19, 2026'
    },
    {
      type: 'image',
      src: 'media/6/6.jpeg',
      song: '',
      startTime: 0,
      title: 'Happy 6th Monthsary!',
      date: 'November 19, 2026'
    },
    {
      type: 'video',
      src: 'media/7/7.mp4',
      song: '',
      startTime: 0,
      title: 'Happy 7th Monthsary!',
      date: 'December 19, 2026'
    }
  ]
};