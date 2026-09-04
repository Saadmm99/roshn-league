export type TeamSummary = {
  id: string;
  name: string;
  shortName: string;
  mark: string;
  color: string;
};

export type MatchSummary = {
  id: string;
  competition: string;
  round: string;
  home: TeamSummary;
  away: TeamSummary;
  homeScore: number | null;
  awayScore: number | null;
  time: string;
  dateLabel: string;
  scheduledAt: string;
  status: "live" | "upcoming" | "finished" | "postponed" | "cancelled";
  venue: string | null;
};

export type MatchEvent = {
  id: string;
  minute: number;
  addedMinute: number | null;
  type:
    | "goal"
    | "yellow_card"
    | "red_card"
    | "substitution"
    | "var"
    | "penalty_missed"
    | "kickoff"
    | "halftime"
    | "fulltime";
  team: TeamSummary;
  player: string | null;
  detail: string | null;
};

export const leagueTeams = {
  ittihad: {
    id: "team-ittihad",
    name: "الاتحاد",
    shortName: "الاتحاد",
    mark: "ا",
    color: "#c9a45c",
  },
  qadsiah: {
    id: "team-qadsiah",
    name: "القادسية",
    shortName: "القادسية",
    mark: "ق",
    color: "#a18451",
  },
  shabab: {
    id: "team-shabab",
    name: "الشباب",
    shortName: "الشباب",
    mark: "ش",
    color: "#8a9e9a",
  },
  ittifaq: {
    id: "team-ittifaq",
    name: "الاتفاق",
    shortName: "الاتفاق",
    mark: "ت",
    color: "#b68a42",
  },
  hilal: {
    id: "team-hilal",
    name: "الهلال",
    shortName: "الهلال",
    mark: "هـ",
    color: "#16866a",
  },
  ahli: {
    id: "team-ahli",
    name: "الأهلي",
    shortName: "الأهلي",
    mark: "أ",
    color: "#2d7d74",
  },
  nassr: {
    id: "team-nassr",
    name: "النصر",
    shortName: "النصر",
    mark: "ن",
    color: "#c8a15b",
  },
  fateh: {
    id: "team-fateh",
    name: "الفتح",
    shortName: "الفتح",
    mark: "ف",
    color: "#9c5c37",
  },
} satisfies Record<string, TeamSummary>;

export const matches: MatchSummary[] = [
  {
    id: "match-live-1",
    competition: "دوري روشن السعودي",
    round: "الجولة ٢٢",
    home: leagueTeams.ittihad,
    away: leagueTeams.qadsiah,
    homeScore: 1,
    awayScore: 0,
    time: "مباشرة",
    dateLabel: "اليوم",
    scheduledAt: "2026-09-04T17:00:00.000Z",
    status: "live",
    venue: "ملعب مدينة الملك عبدالله الرياضية",
  },
  {
    id: "match-today-2",
    competition: "دوري روشن السعودي",
    round: "الجولة ٢٢",
    home: leagueTeams.shabab,
    away: leagueTeams.ittifaq,
    homeScore: null,
    awayScore: null,
    time: "22:15",
    dateLabel: "اليوم",
    scheduledAt: "2026-09-04T19:15:00.000Z",
    status: "upcoming",
    venue: "ملعب نادي الشباب",
  },
  {
    id: "match-upcoming-1",
    competition: "دوري روشن السعودي",
    round: "الجولة ٢٢",
    home: leagueTeams.hilal,
    away: leagueTeams.ahli,
    homeScore: null,
    awayScore: null,
    time: "20:00",
    dateLabel: "الخميس، ١٠ سبتمبر",
    scheduledAt: "2026-09-10T17:00:00.000Z",
    status: "upcoming",
    venue: "المملكة أرينا",
  },
  {
    id: "match-upcoming-2",
    competition: "دوري روشن السعودي",
    round: "الجولة ٢٢",
    home: leagueTeams.nassr,
    away: leagueTeams.fateh,
    homeScore: null,
    awayScore: null,
    time: "22:15",
    dateLabel: "الجمعة، ١١ سبتمبر",
    scheduledAt: "2026-09-11T19:15:00.000Z",
    status: "upcoming",
    venue: "الأول بارك",
  },
  {
    id: "match-result-1",
    competition: "دوري روشن السعودي",
    round: "الجولة ٢١",
    home: leagueTeams.hilal,
    away: leagueTeams.shabab,
    homeScore: 3,
    awayScore: 1,
    time: "انتهت",
    dateLabel: "الأحد، ٣٠ أغسطس",
    scheduledAt: "2026-08-30T17:00:00.000Z",
    status: "finished",
    venue: "المملكة أرينا",
  },
  {
    id: "match-result-2",
    competition: "دوري روشن السعودي",
    round: "الجولة ٢١",
    home: leagueTeams.ahli,
    away: leagueTeams.nassr,
    homeScore: 2,
    awayScore: 2,
    time: "انتهت",
    dateLabel: "السبت، ٢٩ أغسطس",
    scheduledAt: "2026-08-29T19:15:00.000Z",
    status: "finished",
    venue: "ملعب الإنماء",
  },
];

export const matchEvents: Record<string, MatchEvent[]> = {
  "match-live-1": [
    {
      id: "event-live-1",
      minute: 15,
      addedMinute: null,
      type: "goal",
      team: leagueTeams.ittihad,
      player: "كريم بنزيما",
      detail: "تسديدة من داخل منطقة الجزاء",
    },
    {
      id: "event-live-2",
      minute: 34,
      addedMinute: null,
      type: "yellow_card",
      team: leagueTeams.qadsiah,
      player: "خوسيه مارتينيز",
      detail: "مخالفة تكتيكية",
    },
  ],
  "match-result-1": [
    {
      id: "event-result-1",
      minute: 11,
      addedMinute: null,
      type: "goal",
      team: leagueTeams.hilal,
      player: "ألكسندر ميتروفيتش",
      detail: "رأسية من ركلة ركنية",
    },
    {
      id: "event-result-2",
      minute: 61,
      addedMinute: null,
      type: "substitution",
      team: leagueTeams.shabab,
      player: "عبدالرزاق حمدالله",
      detail: "تبديل",
    },
    {
      id: "event-result-3",
      minute: 78,
      addedMinute: null,
      type: "red_card",
      team: leagueTeams.shabab,
      player: "غوانكا",
      detail: "بطاقة حمراء مباشرة",
    },
    {
      id: "event-result-4",
      minute: 90,
      addedMinute: 4,
      type: "fulltime",
      team: leagueTeams.hilal,
      player: null,
      detail: "نهاية المباراة",
    },
  ],
  "match-result-2": [
    {
      id: "event-result-5",
      minute: 22,
      addedMinute: null,
      type: "goal",
      team: leagueTeams.ahli,
      player: "إيفان توني",
      detail: "تسديدة قوية",
    },
    {
      id: "event-result-6",
      minute: 73,
      addedMinute: null,
      type: "goal",
      team: leagueTeams.nassr,
      player: "كريستيانو رونالدو",
      detail: "ركلة جزاء",
    },
  ],
};

export const standings = [
  { rank: 1, team: leagueTeams.hilal, played: 21, won: 18, drawn: 3, lost: 0, goalsFor: 52, goalsAgainst: 16, goalDifference: 36, points: 57, form: ["ف", "ف", "ت"] },
  { rank: 2, team: leagueTeams.ittihad, played: 21, won: 16, drawn: 4, lost: 1, goalsFor: 45, goalsAgainst: 19, goalDifference: 26, points: 52, form: ["ف", "ف", "ف"] },
  { rank: 3, team: leagueTeams.nassr, played: 21, won: 14, drawn: 6, lost: 1, goalsFor: 47, goalsAgainst: 23, goalDifference: 24, points: 48, form: ["ت", "ف", "ف"] },
  { rank: 4, team: leagueTeams.ahli, played: 21, won: 12, drawn: 5, lost: 4, goalsFor: 39, goalsAgainst: 22, goalDifference: 17, points: 41, form: ["ف", "ت", "خ"] },
  { rank: 5, team: leagueTeams.qadsiah, played: 21, won: 10, drawn: 6, lost: 5, goalsFor: 31, goalsAgainst: 24, goalDifference: 7, points: 36, form: ["ف", "خ", "ت"] },
  { rank: 6, team: leagueTeams.shabab, played: 21, won: 9, drawn: 4, lost: 8, goalsFor: 28, goalsAgainst: 27, goalDifference: 1, points: 31, form: ["خ", "ف", "ت"] },
];