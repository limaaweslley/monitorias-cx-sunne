export const QUALITY_GOAL = 90;

export const CRITERIA = [
  {
    id: "tagueamento",
    label: "Tagueamento",
    adjustment: 4,
    concept:
      "Classificação correta do atendimento na árvore de motivos, garantindo rastreabilidade e curadoria.",
  },
  {
    id: "tecnica",
    label: "Técnica",
    adjustment: -2,
    concept:
      "Domínio das regras, procedimentos, prazos e orientações técnicas aplicados durante o atendimento.",
  },
  {
    id: "saudacao",
    label: "Saudação",
    adjustment: 8,
    concept:
      "Abertura e encerramento cordiais, com apresentação clara, confirmação de dúvidas e tempo adequado.",
  },
  {
    id: "sondagem",
    label: "Sondagem",
    adjustment: -12,
    concept:
      "Investigação do contexto, leitura do histórico e perguntas objetivas para entender a real necessidade.",
  },
  {
    id: "resolutividade",
    label: "Resolutividade",
    adjustment: -5,
    concept:
      "Efetividade para responder ou solucionar a demanda com clareza e encaminhamento correto.",
  },
] as const;

export type CriterionId = (typeof CRITERIA)[number]["id"];
export type Role = "atendente" | "supervisor" | "administrador";
export type Attendant = { id: string; name: string; initials: string };
export type DemoSession =
  | { role: "atendente"; attendantId: string }
  | { role: "supervisor" | "administrador" };

export const ATTENDANTS = [
  { id: "ana", name: "Ana Ribeiro", initials: "AR", base: 87 },
  { id: "bruno", name: "Bruno Costa", initials: "BC", base: 82 },
  { id: "camila", name: "Camila Torres", initials: "CT", base: 89 },
  { id: "diego", name: "Diego Martins", initials: "DM", base: 79 },
  { id: "elisa", name: "Elisa Santos", initials: "ES", base: 85 },
] as const;

export const MONTHS = [
  { key: "2026-10", label: "Outubro 2026", shortLabel: "Out" },
  { key: "2026-11", label: "Novembro 2026", shortLabel: "Nov" },
  { key: "2026-12", label: "Dezembro 2026", shortLabel: "Dez" },
] as const;

export const THEMES = [
  "Sondagem e retenção",
  "Encerramento e tempo",
  "Clareza, técnica e registro",
  "Saudação e cordialidade",
] as const;

export type MonitoringRecord = {
  id: string;
  attendantId: string;
  attendantName: string;
  date: string;
  month: string;
  scores: Record<CriterionId, boolean | null>;
  observation: string;
  theme: string;
};

const OBSERVATION_LIBRARY: Record<
  CriterionId,
  { theme: (typeof THEMES)[number]; texts: string[] }
> = {
  tagueamento: {
    theme: "Clareza, técnica e registro",
    texts: [
      "Revisar a árvore de motivos antes de finalizar o registro do atendimento.",
      "O tagueamento deve refletir o tema principal relatado pelo cliente.",
    ],
  },
  tecnica: {
    theme: "Clareza, técnica e registro",
    texts: [
      "Detalhar melhor o procedimento e confirmar se a orientação ficou clara.",
      "Reforçar a consulta ao procedimento antes de responder sobre prazos e regras.",
    ],
  },
  saudacao: {
    theme: "Saudação e cordialidade",
    texts: [
      "Fazer a apresentação inicial e confirmar se o cliente ficou com alguma dúvida.",
      "Aguardar o tempo necessário antes do encerramento e usar uma despedida mais clara.",
    ],
  },
  sondagem: {
    theme: "Sondagem e retenção",
    texts: [
      "Ler o histórico e fazer perguntas objetivas antes de apresentar a solução.",
      "Explorar melhor o contexto do cliente para identificar outras necessidades.",
    ],
  },
  resolutividade: {
    theme: "Encerramento e tempo",
    texts: [
      "Apresentar o próximo passo de forma completa e confirmar a resolução com o cliente.",
      "Evitar respostas genéricas e explicar o encaminhamento necessário com mais clareza.",
    ],
  },
};

function generateMonitoringRecords(): MonitoringRecord[] {
  const records: MonitoringRecord[] = [];

  ATTENDANTS.forEach((attendant, attendantIndex) => {
    MONTHS.forEach((month, monthIndex) => {
      for (let recordIndex = 0; recordIndex < 10; recordIndex += 1) {
        const scores = Object.fromEntries(
          CRITERIA.map((criterion, criterionIndex) => {
            const probability = Math.min(
              98,
              Math.max(55, attendant.base + monthIndex * 3 + criterion.adjustment),
            );
            const deterministic =
              (recordIndex * 17 +
                criterionIndex * 23 +
                attendantIndex * 11 +
                monthIndex * 7) %
              100;
            return [criterion.id, deterministic < probability];
          }),
        ) as Record<CriterionId, boolean>;

        const failedCriterion = CRITERIA.find((criterion) => !scores[criterion.id]);
        const shouldHaveObservation =
          failedCriterion !== undefined && (recordIndex + attendantIndex + monthIndex) % 4 !== 3;
        const library = failedCriterion ? OBSERVATION_LIBRARY[failedCriterion.id] : undefined;
        const observationIndex = (recordIndex + attendantIndex) % 2;

        records.push({
          id: `MON-${92000 + attendantIndex * 1000 + monthIndex * 100 + recordIndex}`,
          attendantId: attendant.id,
          attendantName: attendant.name,
          date: `${month.key}-${String(2 + recordIndex * 2).padStart(2, "0")}`,
          month: month.key,
          scores,
          observation:
            shouldHaveObservation && library
              ? (library.texts[observationIndex] ?? library.texts[0] ?? "")
              : "",
          theme: shouldHaveObservation && library ? library.theme : "",
        });
      }
    });
  });

  return records;
}

export const MONITORING_RECORDS = generateMonitoringRecords();

const AI_MONTHLY_SCORES = [
  { month: "2026-10", score: 81.8 },
  { month: "2026-11", score: 84.6 },
  { month: "2026-12", score: 87.2 },
] as const;

export type CriterionSummary = {
  id: CriterionId;
  label: string;
  pct: number;
  hits: number;
  total: number;
};

export function calculateCriteria(records: MonitoringRecord[]): CriterionSummary[] {
  return CRITERIA.map((criterion) => {
    const evaluated = records.filter((record) => record.scores[criterion.id] !== null);
    const hits = evaluated.filter((record) => record.scores[criterion.id] === true).length;
    return {
      id: criterion.id,
      label: criterion.label,
      pct: evaluated.length > 0 ? (hits / evaluated.length) * 100 : 0,
      hits,
      total: evaluated.length,
    };
  });
}

export function calculateSummary(records: MonitoringRecord[]) {
  const criteria = calculateCriteria(records);
  const ordered = [...criteria].sort((a, b) => a.pct - b.pct);
  const average = criteria.length
    ? criteria.reduce((total, criterion) => total + criterion.pct, 0) / criteria.length
    : 0;

  return {
    average,
    count: records.length,
    criteria,
    best: ordered[ordered.length - 1]!,
    worst: ordered[0]!,
  };
}

export function filterRecordsForSession(
  records: MonitoringRecord[],
  session: DemoSession,
): MonitoringRecord[] {
  if (session.role === "atendente") {
    return records.filter((record) => record.attendantId === session.attendantId);
  }
  return records;
}

export function getAttendantsFromRecords(records: MonitoringRecord[]): Attendant[] {
  const names = new Map<string, string>();
  records.forEach((record) => {
    if (!names.has(record.attendantId)) names.set(record.attendantId, record.attendantName);
  });

  return [...names.entries()].map(([id, name]) => {
    const demo = ATTENDANTS.find((attendant) => attendant.id === id);
    if (demo) return { id: demo.id, name: demo.name, initials: demo.initials };
    const initials = name
      .split(" ")
      .map((part) => part[0] ?? "")
      .join("")
      .slice(0, 2)
      .toUpperCase();
    return { id, name, initials };
  });
}

export function getAttendantById(id: string, records?: MonitoringRecord[]) {
  if (records) return getAttendantsFromRecords(records).find((attendant) => attendant.id === id);
  return ATTENDANTS.find((attendant) => attendant.id === id);
}

export function getMonthLabel(monthKey: string) {
  if (monthKey === "todos") return "Todos os meses";
  if (monthKey === "sem-data") return "Sem data";
  const known = MONTHS.find((month) => month.key === monthKey);
  if (known) return known.label;
  const [year, month] = monthKey.split("-");
  const monthNumber = Number(month);
  const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
  ];
  if (year && monthNumber >= 1 && monthNumber <= 12) {
    return `${monthNames[monthNumber - 1]} ${year}`;
  }
  return monthKey;
}

export function getMonthOptions(records: MonitoringRecord[]) {
  return [...new Set(records.map((record) => record.month))]
    .filter(Boolean)
    .sort()
    .map((key) => ({
      key,
      label: getMonthLabel(key),
      shortLabel: getMonthLabel(key).split(" ")[0]?.slice(0, 3) ?? key,
    }));
}

export function getMonthlyTrend(records: MonitoringRecord[]) {
  return getMonthOptions(records).map((month) => ({
    month: month.key,
    label: month.shortLabel,
    average: calculateSummary(records.filter((record) => record.month === month.key)).average,
  }));
}

export function getAttendantSummaries(records: MonitoringRecord[]) {
  return getAttendantsFromRecords(records).map((attendant) => {
    const attendantRecords = records.filter((record) => record.attendantId === attendant.id);
    return { attendant, ...calculateSummary(attendantRecords) };
  }).sort((a, b) => b.average - a.average);
}

export function getThemeSummaries(records: MonitoringRecord[]) {
  return THEMES.map((theme) => ({
    theme,
    count: records.filter((record) => record.theme === theme && record.observation).length,
  }));
}

export function getRecentObservations(records: MonitoringRecord[], limit = 8) {
  return records
    .filter((record) => record.observation.length > 0)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .slice(0, limit);
}

export function getAiScore(monthKey: string) {
  if (monthKey === "todos") {
    return (
      AI_MONTHLY_SCORES.reduce((total, item) => total + item.score, 0) / AI_MONTHLY_SCORES.length
    );
  }
  return AI_MONTHLY_SCORES.find((item) => item.month === monthKey)?.score ?? 0;
}

export function formatDate(date: string) {
  const [year, month, day] = date.split("-");
  return year && month && day ? `${day}/${month}/${year}` : "Sem data";
}
