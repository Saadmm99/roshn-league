/**
 * Phase 2 sample content.
 * Replace this module with public league endpoints when they are available.
 */

export type MatchStatus = 'live' | 'upcoming' | 'finished';

export interface Team {
  name: string;
  shortName: string;
  mark: string;
  color: string;
}

export interface Match {
  id: string;
  competition: string;
  home: Team;
  away: Team;
  homeScore?: number;
  awayScore?: number;
  time: string;
  dateLabel: string;
  status: MatchStatus;
  venue?: string;
}

export const homeDataNotice = 'بيانات نموذجية للمرحلة الثانية';

export const teams = {
  hilal: { name: 'الهلال', shortName: 'الهلال', mark: 'هـ', color: '#16866a' },
  nassr: { name: 'النصر', shortName: 'النصر', mark: 'ن', color: '#c8a15b' },
  ittihad: { name: 'الاتحاد', shortName: 'الاتحاد', mark: 'ا', color: '#c9a45c' },
  ahli: { name: 'الأهلي', shortName: 'الأهلي', mark: 'أ', color: '#2d7d74' },
  qadsiah: { name: 'القادسية', shortName: 'القادسية', mark: 'ق', color: '#a18451' },
  shabab: { name: 'الشباب', shortName: 'الشباب', mark: 'ش', color: '#8a9e9a' },
  ittifaq: { name: 'الاتفاق', shortName: 'الاتفاق', mark: 'ت', color: '#b68a42' },
  fateh: { name: 'الفتح', shortName: 'الفتح', mark: 'ف', color: '#9c5c37' },
} satisfies Record<string, Team>;

export const todayMatches: Match[] = [
  {
    id: 'today-1',
    competition: 'الجولة ٢٢',
    home: teams.ittihad,
    away: teams.qadsiah,
    time: '20:00',
    dateLabel: 'اليوم',
    status: 'upcoming',
    venue: 'ملعب مدينة الملك عبدالله الرياضية',
  },
  {
    id: 'today-2',
    competition: 'الجولة ٢٢',
    home: teams.shabab,
    away: teams.ittifaq,
    time: '22:15',
    dateLabel: 'اليوم',
    status: 'upcoming',
    venue: 'ملعب نادي الشباب',
  },
];

export const upcomingMatches: Match[] = [
  {
    id: 'upcoming-1',
    competition: 'الجولة ٢٢',
    home: teams.hilal,
    away: teams.ahli,
    time: '20:00',
    dateLabel: 'الخميس، ٢٧ مارس',
    status: 'upcoming',
    venue: 'المملكة أرينا',
  },
  {
    id: 'upcoming-2',
    competition: 'الجولة ٢٢',
    home: teams.nassr,
    away: teams.fateh,
    time: '22:15',
    dateLabel: 'الجمعة، ٢٨ مارس',
    status: 'upcoming',
    venue: 'الأول بارك',
  },
];

export const latestResults: Match[] = [
  {
    id: 'result-1',
    competition: 'الجولة ٢١',
    home: teams.hilal,
    away: teams.shabab,
    homeScore: 3,
    awayScore: 1,
    time: 'انتهت',
    dateLabel: 'الأحد، ٢٣ مارس',
    status: 'finished',
  },
  {
    id: 'result-2',
    competition: 'الجولة ٢١',
    home: teams.ahli,
    away: teams.nassr,
    homeScore: 2,
    awayScore: 2,
    time: 'انتهت',
    dateLabel: 'السبت، ٢٢ مارس',
    status: 'finished',
  },
];

export const standings = [
  { rank: 1, team: teams.hilal, played: 21, points: 57, form: ['ف', 'ف', 'ت'] },
  { rank: 2, team: teams.ittihad, played: 21, points: 52, form: ['ف', 'ف', 'ف'] },
  { rank: 3, team: teams.nassr, played: 21, points: 48, form: ['ت', 'ف', 'ف'] },
  { rank: 4, team: teams.ahli, played: 21, points: 41, form: ['ف', 'ت', 'خ'] },
  { rank: 5, team: teams.qadsiah, played: 21, points: 36, form: ['ف', 'خ', 'ت'] },
];

export const scorers = [
  { rank: 1, name: 'كريستيانو رونالدو', team: teams.nassr, goals: 19 },
  { rank: 2, name: 'ألكسندر ميتروفيتش', team: teams.hilal, goals: 17 },
  { rank: 3, name: 'كريم بنزيما', team: teams.ittihad, goals: 15 },
];

export const updates = [
  { id: 'update-1', category: 'حول الجولة', title: 'مواجهتان على موعد مع جمهور روشن الليلة', time: 'منذ ٣٥ دقيقة', tone: 'gold' },
  { id: 'update-2', category: 'ترتيب الدوري', title: 'الهلال يحافظ على الصدارة بعد الجولة الماضية', time: 'منذ ساعتين', tone: 'green' },
  { id: 'update-3', category: 'أرقام', title: 'الجولة ٢١ شهدت ١٨ هدفاً في ٩ مباريات', time: 'أمس', tone: 'sand' },
];

export const timeline = [
  { id: 'timeline-1', time: '١٨:٣٠', label: 'قبل المباراة', title: 'الاتحاد × القادسية', description: 'ملعب مدينة الملك عبدالله الرياضية' },
  { id: 'timeline-2', time: '٢٠:٠٠', label: 'موعد البداية', title: 'صافرة انطلاق المباراة الأولى', description: 'الجولة ٢٢ من دوري روشن' },
  { id: 'timeline-3', time: '٢٢:١٥', label: 'لاحقاً اليوم', title: 'الشباب × الاتفاق', description: 'المباراة الثانية في برنامج اليوم' },
];