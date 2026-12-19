// Visit pages checked on 13 December 2026. Times are local to Ankara.
const everyDay = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const tuesdayToSunday = everyDay.slice(1);
const tuesdayToFriday = everyDay.slice(1, 5);
const weekend = everyDay.slice(5);
const dayNames = { Mon: 'Pzt', Tue: 'Sal', Wed: 'Çar', Thu: 'Per', Fri: 'Cum', Sat: 'Cmt', Sun: 'Paz' };
const religiousClosures = new Set(['2027-03-08', '2027-03-09', '2027-05-15', '2027-05-16']);

const schedules = new Map([
  // Additional Ulus and Opera museum schedules checked on 19 December 2026.
  ['plan/etno', {
    aliases: ['Ankara Etnografya Müzesi','Etnografya Müzesi'],
    source:'https://muze.gov.tr/muze-detay?DistId=MRK&SectionId=AET02',
    periods:[{days:everyDay,open:'08:30',close:'17:30',tickets:'17:00'}]
  }],
  ['plan/isbank', {
    aliases:['Türkiye İş Bankası İktisadi Bağımsızlık Müzesi'],
    source:'https://issanat.com.tr/iktisadi-bagimsizlik-muzesi/',
    periods:[{days:tuesdayToSunday,open:'10:00',close:'18:00'}],
    closedDates:['01-01','05-01','2027-03-09','2027-05-16']
  }],
  ['plan/pul', {
    aliases:['PTT Pul Müzesi'],
    source:'https://pttwebdosya.ptt.gov.tr/api/file/getFile?FileName=ptt_hizmet_katalogu.pdf#page=66',
    periods:[{days:everyDay,open:'09:00',close:'17:00'}],
    closedDates:['04-23','05-19','08-30','10-29','2027-03-09','2027-03-10','2027-03-11','2027-05-16','2027-05-17','2027-05-18','2027-05-19']
  }],
  ['plan/kelime', {
    aliases: ['Kelime Müzesi'],
    source: 'https://okuldisiogrenme.eba.gov.tr/mekan-detay/kelime-muzesi-6403',
    periods: [{ days: tuesdayToSunday, open:'10:00', close:'17:00' }]
  }],
  ['local/1', {
    aliases: ['Kurtuluş Savaşı Müzesi', 'Birinci Türkiye Büyük Millet Meclisi', 'War of Independence Museum', 'I. TBMM Binası'],
    source: 'https://muze.gov.tr/muze-detay?DistId=MRK&SectionId=CUM02',
    periods: [{ days: tuesdayToSunday, open: '09:00', close: '17:00', tickets: '16:30' }],
    notice: {
      state: 'uncertain',
      text: 'Kaynak 12 Temmuz’a kadar kapalı olduğunu bildiriyor. Yıl belirtilmediği için ziyaret durumunu kaynaktan teyit edin.'
    }
  }],
  ['local/2', {
    aliases: ['Cumhuriyet Müzesi', 'İkinci Türkiye Büyük Millet Meclisi', 'Republic Museum', 'II. TBMM Binası'],
    source: 'https://www.muze.gov.tr/muze-detay?DistId=MRK&SectionId=CUM01',
    publishedHours: 'İlan edilen saat 09:00–17:00 · Gişe 16:45',
    notice: {
      state: 'closed',
      text: 'Bakanlığın ziyaret sayfasına göre geçici olarak kapalı. Yeniden açılış tarihi belirtilmemiş.'
    }
  }],
  ['local/6', {
    aliases: ['Roma Hamamı', 'Roma Hamamları', 'Roman Baths of Ankara'],
    source: 'https://muze.gov.tr/muze-detay?DistId=MRK&SectionId=ROM02',
    periods: [{ days: everyDay, open: '08:30', close: '17:00', tickets: '16:45' }]
  }],
  ['local/7', {
    aliases: ['Anadolu Medeniyetleri Müzesi', 'Museum of Anatolian Civilizations'],
    source: 'https://muze.gov.tr/muze-detay?DistId=AMM&SectionId=AMM01',
    periods: [{ days: everyDay, open: '08:30', close: '17:30', tickets: '16:45' }],
    partialClosure: {
      start: '2026-09-14', end: '2027-03-02',
      text: 'Ankara Salonu ve Klasik Salon 2 Mart 2027’ye kadar bakım nedeniyle kapalı.'
    }
  }],
  ['local/8', {
    aliases: ['Rahmi M. Koç Müzesi', 'Rahmi Koç Müzesi', 'Çengelhan Rahmi M. Koç', 'Rahmi M. Koç Museum'],
    source: 'https://rmk-museum.org.tr/ankara/ziyaret-plani/saatler-ve-ucretler',
    periods: [
      { days: tuesdayToFriday, open: '10:00', close: '17:00', tickets: '16:30' },
      { days: weekend, open: '10:00', close: '18:00', tickets: '17:30' }
    ],
    holidayClosures: true
  }],
  ['local/9', {
    aliases: ['Erimtan Arkeoloji ve Sanat Müzesi', 'Erimtan Müzesi', 'Erimtan Museum', 'Erimtan Archaeology and Arts Museum'],
    source: 'https://erimtanmuseum.org/tr/ziyaret',
    periods: [
      { days: tuesdayToFriday, open: '10:00', close: '17:00' },
      { days: weekend, open: '10:00', close: '18:00' }
    ],
    holidayClosures: true
  }],
  ['local/14', {
    aliases: ['Ulucanlar Cezaevi Müzesi', 'Ulucanlar Prison Museum'],
    source: 'https://turkishmuseums.kprod.kultur.gov.tr/museum/detail/12298-ankara-ulucanlar-cezaevi-muzesi/12298/1',
    periods: [{ days: tuesdayToSunday, open: '10:00', close: '17:00', tickets: '16:30' }]
  }]
]);

const labels = {
  open: 'Açık', closed: 'Kapalı', tickets: 'Gişe kapalı',
  uncertain: 'Teyit gerekli', unknown: 'Saat bilgisi yok'
};

const ankaraCalendar = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Istanbul', weekday: 'short', hourCycle: 'h23',
  hour: '2-digit', minute: '2-digit', year: 'numeric', month: '2-digit', day: '2-digit'
});

function publishedHours(schedule) {
  return schedule.publishedHours ?? schedule.periods.map(({ days, open, close }) => {
    const label = days.length === 7 ? 'Her gün' : `${dayNames[days[0]]}–${dayNames[days.at(-1)]}`;
    return `${label} ${open}–${close}`;
  }).join(' · ');
}

export function museumAliases(id) {
  return schedules.get(id)?.aliases ?? [];
}

function visitStatus(state, detail, source, note = '') {
  return { state, label: labels[state], detail, source, note };
}

export function museumVisitStatus(place, date = new Date()) {
  if (place.category !== 'museum') return null;
  const schedule = schedules.get(place.id);
  if (!schedule) return visitStatus('unknown', 'Doğrulanmış ziyaret saati bulunamadı.');
  const { source, notice, periods, holidayClosures, partialClosure } = schedule;
  const weekly = publishedHours(schedule);
  const status = (state, detail, note) => ({ ...visitStatus(state, detail, source, note), weekly });
  if (notice) return status(notice.state, notice.text);

  const time = Object.fromEntries(ankaraCalendar.formatToParts(date).map(({ type, value }) => [type, value]));
  const day = `${time.year}-${time.month}-${time.day}`;
  const clock = `${time.hour}:${time.minute}`;
  const period = periods.find(({ days }) => days.includes(time.weekday));
  const holiday = day.endsWith('-12-31') || day.endsWith('-01-01') || religiousClosures.has(day);
  if ((holidayClosures && holiday) || schedule.closedDates?.some(d=>day.endsWith(d))) return status('closed', 'Bugün özel gün nedeniyle kapalı.');
  if (!period) return status('closed', 'Bugün ziyaretçi kabul etmiyor.');

  const { open, close, tickets } = period;
  const detail = `Bugün ${open}–${close}${tickets ? ` · Gişe ${tickets}` : ''}`;
  const note = partialClosure && day >= partialClosure.start && day <= partialClosure.end
    ? partialClosure.text : '';
  if (clock < open || clock >= close) return status('closed', detail, note);
  if (tickets && clock >= tickets) return status('tickets', detail, note);
  return status('open', detail, note);
}
