import { NEXT_DROP, formatDropDate } from '@/data/site';

// "Add to calendar" for the next drop: an .ics file built in the browser from
// NEXT_DROP.opensAt. While the date is provisional the event says so, in its
// title and description.

function icsDate(d: Date) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function icsEscape(s: string) {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

export function buildDropIcs(origin: string): string | null {
  if (!NEXT_DROP.opensAt) return null;
  const start = new Date(NEXT_DROP.opensAt);
  const end = new Date(start.getTime() + 60 * 60000);
  const when = formatDropDate();
  const provisional = NEXT_DROP.provisional;
  const description = [
    provisional
      ? `Provisional date: ${when}, Lagos time. The date may still change; check ${origin}/drops for the confirmed one.`
      : `${NEXT_DROP.name} opens ${when}, Lagos time.`,
    'Insiders shop 48 hours early.',
  ].join('\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//YAFE//Drops//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${NEXT_DROP.name.toLowerCase().replace(/\s+/g, '-')}@yafe`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsEscape(`YAFE ${NEXT_DROP.name} opens${provisional ? ' (provisional date)' : ''}`)}`,
    `DESCRIPTION:${icsEscape(description)}`,
    `URL:${origin}/drops`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadDropIcs() {
  const ics = buildDropIcs(window.location.origin);
  if (!ics) return;
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `yafe-${NEXT_DROP.name.toLowerCase().replace(/\s+/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
