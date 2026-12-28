// Sửa thông tin thiệp tại đây. Nội dung demo lấy từ thiệp longan-hongmay.
// URL Apps Script (đuôi /exec) nhận RSVP. Bản mẫu ĐỂ TRỐNG để không ghi nhầm vào Google Sheet của thiệp thật.
export const rsvpEndpoint = '';

export const wedding = {
  groom: 'Long An',
  bride: 'Hồng Mây',
  date: '2026-11-28',
  groomFamily: [
    'Phạm Văn Bắc',
    'Trần Thị Hải Yến',
  ],
  brideFamily: ['Nguyễn Thị Thúy'],
  events: [
    {
      title: 'Tiệc cưới nhà trai',
      date: '2026-11-28',
      time: '15:00',
      venue: '',
      address: 'Nhà Đa Năng Supe, Lâm Thao, Phú Thọ',
      mapUrl: 'https://maps.app.goo.gl/N49KBC1yubQxTtqr7', // Điền link Google Maps của bạn để hiện nút chỉ đường.
    },
    {
      title: 'Tiệc cưới nhà gái',
      date: '2026-11-27',
      time: '15:00',
      venue: '',
      address: 'Duyên An, Ý Yên, Ninh Bình',
      mapUrl: 'https://maps.app.goo.gl/oTZswssGq4yaGwDv5',
    },
  ],
  timeline: [
    {
      title: 'Tiệc cưới nhà gái',
      date: '2026-11-27',
      time: '15:00',
      icon: 'banquet',
    },
    {
      title: 'Lễ ăn hỏi\nvà lễ vu quy',
      date: '2026-11-28',
      time: '7:00',
      icon: 'rings',
    },
    {
      title: 'Tiệc cưới nhà trai\nvà lễ thành hôn',
      date: '2026-11-28',
      time: '15:00',
      icon: 'banquet',
    },
  ],
  images: {
    stripTop: '/photos/strip-top.webp', // NHO00258.JPG
    stripMiddle: '/photos/strip-middle.webp', // NHO00252.JPG
    stripBottom: '/photos/strip-bottom.webp', // NHO00285.JPG
    heroRound: '/photos/hero-round.webp', // NHO08875.JPG
    heroPortrait: '/photos/hero-portrait.webp', // NHO09178.JPG
    hero: '/photos/hero.webp',
    invitation: '/photos/invitation.webp', // NHO08788.JPG
    couple: '/photos/couple.webp',
    groom: '/photos/groom.webp',
    bride: '/photos/bride.webp',
    celebration: '/photos/celebration-nho00181.webp', // NHO00181.JPG
    calendar: '/photos/calendar.webp',
    footer: '/photos/footer.webp',
  },
  imagePositions: {
    stripTop: '50% 20%',
    stripMiddle: '50% 25%',
    stripBottom: '50% 15%',
    heroRound: '60% 50%',
    heroPortrait: '75% 50%',
    hero: '50% 35%',
    invitation: '80% 50%',
    couple: '50% 50%',
    groom: '50% 25%',
    bride: '50% 25%',
    celebration: '50% 40%',
    calendar: '50% 40%',
    footer: '50% 50%',
  },
  album: Array.from({ length: 38 }, (_, i) => ({
    src: `/photos/album-${i + 1}.webp`,
    thumb: `/photos/thumb/album-${i + 1}.webp`,
    position: '50% 50%',
  })),
  music: '/audio/music.mp3', // You Are The Reason — Calum Scott. Để trống nếu không muốn có nhạc nền.
  gifts: [
    {
      name: 'Long An',
      role: 'Chú rể',
      qrImage: '/art/qr-long-an.png',
      bank: 'Vietcombank',
      holder: 'PHAM LONG AN',
      account: '9966834597',
    },
    {
      name: 'Hồng Mây',
      role: 'Cô dâu',
      qrImage: '/art/qr-hong-may.png',
      bank: 'Techcombank',
      holder: 'NGUYEN THI HONG MAY',
      account: '6839812027',
    },
  ],
  thankYou: 'Sự hiện diện của bạn là niềm hạnh phúc của chúng tớ',
};
