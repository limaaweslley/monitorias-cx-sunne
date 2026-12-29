import {
  CRITERIA,
  THEMES,
  type CriterionId,
  type MonitoringRecord,
} from "@/lib/monitoria";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function getField(row: Record<string, unknown>, variants: string[]) {
  const targets = variants.map(normalize);
  const entry = Object.entries(row).find(([key]) => targets.includes(normalize(key)));
  return entry?.[1];
}

function toScore(value: unknown): boolean | null {
  const normalized = normalize(String(value ?? ""));
  if (!normalized || ["-", "n/a", "na"].includes(normalized)) return null;
  if (["correto", "sim", "s", "1", "ok", "true"].includes(normalized)) return true;
  if (["incorreto", "nao", "n", "0", "false"].includes(normalized)) return false;
  return null;
}

function parseDate(value: unknown) {
  if (typeof value === "number" && value > 20000) {
    const utcDays = Math.floor(value - 25569);
    const date = new Date(utcDays * 86400 * 1000).toISOString().slice(0, 10);
    return { date, month: date.slice(0, 7) };
  }

  const text = String(value ?? "").trim();
  const brMatch = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (brMatch) {
    const day = String(Number(brMatch[1])).padStart(2, "0");
    const month = String(Number(brMatch[2])).padStart(2, "0");
    const year = brMatch[3]!.length === 2 ? `20${brMatch[3]}` : brMatch[3]!;
    const date = `${year}-${month}-${day}`;
    return { date, month: `${year}-${month}` };
  }

  const isoMatch = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    const year = isoMatch[1]!;
    const month = String(Number(isoMatch[2])).padStart(2, "0");
    const day = String(Number(isoMatch[3])).padStart(2, "0");
    const date = `${year}-${month}-${day}`;
    return { date, month: `${year}-${month}` };
  }

  const parsed = new Date(text);
  if (text && !Number.isNaN(parsed.getTime())) {
    const date = parsed.toISOString().slice(0, 10);
    return { date, month: date.slice(0, 7) };
  }

  return { date: "", month: "sem-data" };
}

function attendantId(name: string) {
  return normalize(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "atendente";
}

function inferTheme(observation: string) {
  if (!observation) return "";
  if (/(sond|reten|histor|pergunt|distrato|cancel)/i.test(observation)) return THEMES[0];
  if (/(encer|finaliz|tempo|minuto|ainda esta|adiado)/i.test(observation)) return THEMES[1];
  if (/(explic|detalh|clare|tecnic|proced|ticket|registr|fatura|rateio)/i.test(observation)) return THEMES[2];
  if (/(saud|apresent|cordial|mensagem inicial|gerund|tom)/i.test(observation)) return THEMES[3];
  return THEMES[2];
}

export async function parseExcelFile(file: File): Promise<MonitoringRecord[]> {
  const XLSX = await import("xlsx");
  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const sheetName =
    workbook.SheetNames.find((name) => normalize(name) === "monitoria analistas") ??
    workbook.SheetNames.find((name) => normalize(name).includes("analista")) ??
    workbook.SheetNames[0];

  if (!sheetName) throw new Error("O arquivo não possui uma aba de monitoria.");
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) throw new Error("Não foi possível ler a aba de monitoria.");

  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: "" });
  const records = rows.flatMap((row, index): MonitoringRecord[] => {
    const name = String(getField(row, ["Atendente", "Atendente Nome"]) ?? "").trim();
    if (!name) return [];
    const dateInfo = parseDate(getField(row, ["Data Monitoria", "Data"]));
    const scores = Object.fromEntries(
      CRITERIA.map((criterion) => [criterion.id, toScore(getField(row, [criterion.label]))]),
    ) as Record<CriterionId, boolean | null>;
    const observation = String(
      getField(row, ["Observação", "Observações", "Observacao", "Observacoes", "Obs"]) ?? "",
    ).trim();
    const id = String(getField(row, ["ID", "Id"]) ?? "").trim() || `IMP-${index + 1}`;

    return [
      {
        id,
        attendantId: attendantId(name),
        attendantName: name,
        date: dateInfo.date,
        month: dateInfo.month,
        scores,
        observation,
        theme: inferTheme(observation),
      },
    ];
  });

  if (records.length === 0) {
    throw new Error("Não encontrei registros com a coluna Atendente preenchida.");
  }

  return records;
}
