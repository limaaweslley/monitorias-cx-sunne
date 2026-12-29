import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Link, getRouteApi } from "@tanstack/react-router";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  LoaderCircle,
  Lightbulb,
  LogOut,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Upload,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import { CriteriaChart, TrendChart } from "@/components/dashboard-charts";
import { SunneLogo } from "@/components/sunne-logo";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { clearDemoSession, loadDemoSession } from "@/lib/demo-session";
import { parseExcelFile } from "@/lib/excel-import";
import {
  CRITERIA,
  MONITORING_RECORDS,
  QUALITY_GOAL,
  calculateSummary,
  filterRecordsForSession,
  formatDate,
  getAiScore,
  getAttendantById,
  getAttendantSummaries,
  getAttendantsFromRecords,
  getMonthLabel,
  getMonthOptions,
  getMonthlyTrend,
  getRecentObservations,
  getThemeSummaries,
  type DemoSession,
  type MonitoringRecord,
  type Role,
} from "@/lib/monitoria";
import { cn } from "@/lib/utils";

const panelRoute = getRouteApi("/painel");

const ROLE_LABELS: Record<Role, string> = {
  atendente: "Atendente",
  supervisor: "Supervisor",
  administrador: "Administrador",
};

function ProgressBar({ value, dark = false }: { value: number; dark?: boolean }) {
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-muted", dark && "bg-primary-foreground/15")}>
      <div
        className={cn("h-full rounded-full", value >= QUALITY_GOAL ? "bg-chart-2" : "bg-chart-1", dark && "bg-accent")}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

function ScoreBadge({ value }: { value: number }) {
  const meetsGoal = value >= QUALITY_GOAL;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
        meetsGoal ? "bg-secondary text-secondary-foreground" : "bg-accent/15 text-primary",
      )}
    >
      {meetsGoal ? <CheckCircle2 className="size-3" /> : <Target className="size-3" />}
      {meetsGoal ? "Na meta" : "Abaixo da meta"}
    </span>
  );
}

function SectionCard({
  title,
  description,
  children,
  className,
  action,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  action?: ReactNode;
}) {
  return (
    <section className={cn("rounded-3xl border border-border/80 bg-card p-5 shadow-xs sm:p-6", className)}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-extrabold tracking-[-0.02em] text-foreground">{title}</h2>
          {description && <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function KpiCard({
  label,
  value,
  sub,
  icon: Icon,
  highlight = false,
}: {
  label: string;
  value: string;
  sub: string;
  icon: LucideIcon;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl border border-border/80 bg-card p-5 shadow-xs",
        highlight && "border-accent/45",
      )}
    >
      {highlight && <div className="absolute inset-x-0 top-0 h-1 bg-accent" />}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.09em] text-muted-foreground">{label}</p>
          <p className="mt-3 font-display text-3xl font-extrabold tracking-[-0.04em] text-foreground">{value}</p>
          <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">{sub}</p>
        </div>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground", highlight && "bg-accent/15 text-primary")}>
          <Icon className="size-5" />
        </span>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-3xl border border-dashed bg-card p-12 text-center">
      <CalendarDays className="mx-auto size-8 text-muted-foreground" />
      <h2 className="mt-4 font-display text-xl font-bold">Nenhuma monitoria neste recorte</h2>
      <p className="mt-2 text-sm text-muted-foreground">Tente selecionar outro mês ou outro atendente.</p>
    </div>
  );
}

function Opportunities({ records }: { records: MonitoringRecord[] }) {
  const summary = calculateSummary(records);
  const opportunities = [...summary.criteria].sort((a, b) => a.pct - b.pct).slice(0, 3);

  return (
    <SectionCard
      title="Oportunidades de melhoria"
      description="Critérios que merecem atenção no recorte selecionado."
      className="h-full"
    >
      <div className="space-y-4">
        {opportunities.map((criterion, index) => (
          <div key={criterion.id} className="rounded-2xl bg-muted/50 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-6 items-center justify-center rounded-full bg-accent/15 text-xs font-extrabold text-primary">
                  {index + 1}
                </span>
                <span className="text-sm font-bold text-foreground">{criterion.label}</span>
              </div>
              <span className="font-display text-lg font-extrabold text-foreground">{criterion.pct.toFixed(1)}%</span>
            </div>
            <ProgressBar value={criterion.pct} />
            <p className="mt-2 text-xs text-muted-foreground">
              {criterion.hits} acertos em {criterion.total} monitorias
            </p>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

function AdminComparison({ records, month }: { records: MonitoringRecord[]; month: string }) {
  const analystScore = calculateSummary(records).average;
  const aiScore = getAiScore(month);
  const difference = analystScore - aiScore;

  return (
    <SectionCard
      title="Monitoria Analistas × Monitoria IA"
      description={`Comparativo gerencial em ${getMonthLabel(month).toLowerCase()}.`}
      action={
        <span className="hidden rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground sm:inline-flex">
          Exclusivo do administrador
        </span>
      }
    >
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-secondary/60 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold">Monitoria Analistas</span>
            <UsersRound className="size-4 text-primary" />
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold">{analystScore.toFixed(1)}%</p>
          <div className="mt-3"><ProgressBar value={analystScore} /></div>
        </div>
        <div className="rounded-2xl bg-muted/60 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold">Monitoria IA</span>
            <Sparkles className="size-4 text-primary" />
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold">{aiScore.toFixed(1)}%</p>
          <div className="mt-3"><ProgressBar value={aiScore} /></div>
        </div>
        <div className="rounded-2xl border border-accent/30 bg-accent/10 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold">Diferença</span>
            <TrendingUp className="size-4 text-primary" />
          </div>
          <p className="mt-3 font-display text-3xl font-extrabold">{Math.abs(difference).toFixed(1)} p.p.</p>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            {difference >= 0 ? "Analistas à frente da IA" : "IA à frente dos analistas"} neste recorte.
          </p>
        </div>
      </div>
    </SectionCard>
  );
}

function TeamTable({ records }: { records: MonitoringRecord[] }) {
  const summaries = getAttendantSummaries(records).filter((item) => item.count > 0);

  return (
    <SectionCard
      title="Desempenho por atendente"
      description="Consolidado geral e o critério mais crítico de cada pessoa."
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="pb-3 font-bold">Atendente</th>
              <th className="pb-3 font-bold">Monitorias</th>
              <th className="pb-3 font-bold">Acerto médio</th>
              <th className="pb-3 font-bold">Ponto mais crítico</th>
              <th className="pb-3 text-right font-bold">Situação</th>
            </tr>
          </thead>
          <tbody>
            {summaries.map((item) => (
              <tr key={item.attendant.id} className="border-b last:border-0">
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-xs font-extrabold text-secondary-foreground">
                      {item.attendant.initials}
                    </span>
                    <span className="font-bold text-foreground">{item.attendant.name}</span>
                  </div>
                </td>
                <td className="py-4 text-muted-foreground">{item.count}</td>
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <span className="w-14 font-display font-extrabold">{item.average.toFixed(1)}%</span>
                    <div className="w-24"><ProgressBar value={item.average} /></div>
                  </div>
                </td>
                <td className="py-4 text-muted-foreground">
                  {item.worst.label} <span className="text-foreground">({item.worst.pct.toFixed(1)}%)</span>
                </td>
                <td className="py-4 text-right"><ScoreBadge value={item.average} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

function Observations({ records, allRecords }: { records: MonitoringRecord[]; allRecords: MonitoringRecord[] }) {
  const observations = getRecentObservations(records, 6);

  return (
    <SectionCard
      title="Observações recentes"
      description="Comentários registrados nas monitorias do recorte."
      action={<MessageSquareText className="size-5 text-muted-foreground" />}
      className="h-full"
    >
      {observations.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma observação encontrada para este filtro.</p>
      ) : (
        <div className="space-y-3">
          {observations.map((record) => {
            const attendant = getAttendantById(record.attendantId, allRecords);
            return (
              <article key={record.id} className="rounded-2xl border-l-4 border-l-accent bg-muted/45 p-4">
                <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                  <strong className="text-foreground">{attendant?.name ?? "Atendente"}</strong>
                  <span>•</span>
                  <span>{formatDate(record.date)}</span>
                  <span>•</span>
                  <span>{record.id}</span>
                </div>
                <p className="text-sm leading-6 text-foreground">{record.observation}</p>
              </article>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}

function ThemeCards({ records }: { records: MonitoringRecord[] }) {
  const themes = getThemeSummaries(records);
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {themes.map((item) => (
        <div key={item.theme} className="rounded-2xl border bg-card p-5 shadow-xs">
          <MessageSquareText className="size-5 text-accent" />
          <p className="mt-4 font-display text-3xl font-extrabold text-foreground">{item.count}</p>
          <h3 className="mt-1 text-sm font-bold text-foreground">{item.theme}</h3>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {item.count === 0 ? "Nenhuma sinalização no recorte." : "Sinalizações nas observações do recorte."}
          </p>
        </div>
      ))}
    </div>
  );
}

function DevelopmentPlan({ records }: { records: MonitoringRecord[] }) {
  const summary = calculateSummary(records);
  const priorities = [...summary.criteria].sort((a, b) => a.pct - b.pct).slice(0, 3);

  return (
    <SectionCard
      title="Seu plano de desenvolvimento"
      description="Três focos práticos para a próxima conversa com sua liderança."
      action={<Lightbulb className="size-5 text-accent" />}
    >
      <div className="grid gap-4 md:grid-cols-3">
        {priorities.map((criterion, index) => {
          const concept = CRITERIA.find((item) => item.id === criterion.id);
          return (
            <div key={criterion.id} className="rounded-2xl bg-muted/50 p-5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">Foco {index + 1}</span>
              <h3 className="mt-2 font-display text-lg font-extrabold">{criterion.label}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{concept?.concept}</p>
              <p className="mt-4 text-sm font-bold text-primary">{criterion.pct.toFixed(1)}% de acerto</p>
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
}

function InsightAttendants({ records }: { records: MonitoringRecord[] }) {
  const summaries = getAttendantSummaries(records).filter((item) => item.count > 0);
  return (
    <SectionCard
      title="Destaques analíticos por atendente"
      description="Síntese de desempenho e volume de observações por pessoa."
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="pb-3 font-bold">Atendente</th>
              <th className="pb-3 font-bold">Acerto médio</th>
              <th className="pb-3 font-bold">Critério crítico</th>
              <th className="pb-3 font-bold">Observações</th>
            </tr>
          </thead>
          <tbody>
            {summaries.map((item) => {
              const observationCount = records.filter(
                (record) => record.attendantId === item.attendant.id && record.observation,
              ).length;
              return (
                <tr key={item.attendant.id} className="border-b last:border-0">
                  <td className="py-4 font-bold">{item.attendant.name}</td>
                  <td className="py-4 font-display font-extrabold">{item.average.toFixed(1)}%</td>
                  <td className="py-4 text-muted-foreground">{item.worst.label} ({item.worst.pct.toFixed(1)}%)</td>
                  <td className="py-4">{observationCount} registros</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

export function MonitoriaDashboard() {
  const search = panelRoute.useSearch();
  const navigate = panelRoute.useNavigate();
  const [session, setSession] = useState<DemoSession | null>(null);
  const [ready, setReady] = useState(false);
  const [allRecords, setAllRecords] = useState<MonitoringRecord[]>(MONITORING_RECORDS);
  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const [importError, setImportError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSession(loadDemoSession());
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-5">
          <SunneLogo />
          <p className="text-sm text-muted-foreground">Preparando sua visão...</p>
        </div>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5">
        <div className="max-w-md rounded-3xl border bg-card p-8 text-center shadow-xs">
          <SunneLogo />
          <h1 className="mt-6 font-display text-2xl font-extrabold">Escolha um perfil para continuar</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Esta demonstração precisa de uma visão selecionada na tela inicial.
          </p>
          <Button asChild className="mt-6">
            <Link to="/">Voltar ao acesso</Link>
          </Button>
        </div>
      </main>
    );
  }

  const availableMonths = getMonthOptions(allRecords);
  const availableAttendants = getAttendantsFromRecords(allRecords);
  const defaultMonth = availableMonths.at(-1)?.key ?? "2026-12";
  const requestedMonth = search.mes ?? defaultMonth;
  const month =
    requestedMonth === "todos" || availableMonths.some((item) => item.key === requestedMonth)
      ? requestedMonth
      : defaultMonth;
  const requestedAttendant = search.atendente ?? "todos";
  const selectedAttendant =
    session.role === "atendente"
      ? session.attendantId
      : availableAttendants.some((attendant) => attendant.id === requestedAttendant)
        ? requestedAttendant
        : "todos";
  const activeTab = search.aba === "insights" ? "insights" : "visao";
  const isAttendant = session.role === "atendente";
  const isAdmin = session.role === "administrador";
  const currentAttendant =
    session.role === "atendente"
      ? availableAttendants.find((attendant) => attendant.id === session.attendantId)
      : selectedAttendant !== "todos"
        ? availableAttendants.find((attendant) => attendant.id === selectedAttendant)
        : undefined;

  const recordsForRole = filterRecordsForSession(allRecords, session);
  const monthRecords = recordsForRole.filter((record) => month === "todos" || record.month === month);
  const filteredRecords = monthRecords.filter(
    (record) => selectedAttendant === "todos" || record.attendantId === selectedAttendant,
  );
  const summary = calculateSummary(filteredRecords);
  const currentMonthIndex = availableMonths.findIndex((item) => item.key === month);
  const previousMonth = currentMonthIndex > 0 ? availableMonths[currentMonthIndex - 1] : undefined;
  const previousRecords = previousMonth
    ? recordsForRole.filter(
        (record) =>
          record.month === previousMonth.key &&
          (selectedAttendant === "todos" || record.attendantId === selectedAttendant),
      )
    : [];
  const delta = previousMonth ? summary.average - calculateSummary(previousRecords).average : null;
  const trend = getMonthlyTrend(
    recordsForRole.filter(
      (record) => selectedAttendant === "todos" || record.attendantId === selectedAttendant,
    ),
  );
  const firstName = currentAttendant?.name.split(" ")[0] ?? "";
  const pageTitle = isAttendant
    ? "Minha monitoria"
    : session.role === "supervisor"
      ? "Visão da equipe"
      : "Visão geral da qualidade";
  const bannerTitle = isAttendant
    ? `Olá, ${firstName}!`
    : session.role === "supervisor"
      ? "A qualidade da equipe em um só lugar."
      : "A operação sob uma nova perspectiva.";
  const bannerText =
    summary.count === 0
      ? "Selecione outro recorte para visualizar os resultados."
      : summary.average >= QUALITY_GOAL
        ? `O acerto médio está acima da meta de ${QUALITY_GOAL}%. Continue acompanhando os critérios para manter a consistência.`
        : `O acerto médio está abaixo da meta de ${QUALITY_GOAL}%. ${summary.worst.label} é o principal ponto de atenção deste recorte.`;

  function setTab(aba: string) {
    void navigate({ to: ".", search: (prev) => ({ ...prev, aba }) });
  }

  function setMonth(mes: string) {
    void navigate({ to: ".", search: (prev) => ({ ...prev, mes }) });
  }

  function setAttendant(atendente: string) {
    void navigate({ to: ".", search: (prev) => ({ ...prev, atendente }) });
  }

  function switchProfile() {
    clearDemoSession();
    void navigate({ to: "/" });
  }

  async function importExcel(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportMessage("");
    setImportError("");
    try {
      const imported = await parseExcelFile(file);
      setAllRecords(imported);
      setImportMessage(
        `${file.name}: ${imported.length} monitorias carregadas. A base ficará disponível até a página ser recarregada.`,
      );
      void navigate({ to: ".", search: { aba: "visao" } });
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "Não foi possível ler o arquivo Excel.");
    } finally {
      setImporting(false);
      input.value = "";
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-5">
            <SunneLogo compact />
            <span className="hidden h-6 w-px bg-border sm:block" />
            <span className="hidden text-sm font-bold text-muted-foreground sm:block">Monitoria de Qualidade</span>
          </div>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  className="hidden"
                  onChange={importExcel}
                  aria-label="Selecionar arquivo Excel"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={importing}
                  aria-label={importing ? "Lendo arquivo Excel" : "Importar arquivo Excel"}
                  className="bg-card"
                >
                  {importing ? <LoaderCircle className="size-4 animate-spin" /> : <Upload className="size-4" />}
                  <span className="hidden lg:inline">{importing ? "Lendo Excel" : "Importar Excel"}</span>
                </Button>
              </>
            )}
            <div className="hidden text-right md:block">
              <p className="text-sm font-bold text-foreground">{currentAttendant?.name ?? ROLE_LABELS[session.role]}</p>
              <p className="text-xs text-muted-foreground">{ROLE_LABELS[session.role]}</p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground">
              {currentAttendant?.initials ?? (session.role === "supervisor" ? "SU" : "AD")}
            </span>
            <Button variant="ghost" size="sm" onClick={switchProfile} className="text-muted-foreground">
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Trocar perfil</span>
            </Button>
          </div>
        </div>
        <div className="h-1 bg-accent" />
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10">
        <section className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                {ROLE_LABELS[session.role]}
              </span>
              <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-bold text-primary">
                {importMessage ? "Base importada nesta sessão" : "Dados de demonstração"}
              </span>
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-[-0.04em] text-foreground sm:text-4xl">
              {pageTitle}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              {isAttendant
                ? "Acompanhe seus resultados, sua evolução e os próximos pontos de desenvolvimento."
                : "Acompanhe indicadores, compare resultados e identifique oportunidades para a operação."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-muted-foreground">Mês da monitoria</label>
              <Select value={month} onValueChange={setMonth}>
                <SelectTrigger aria-label="Filtrar por mês" className="h-10 w-full min-w-[185px] bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Todos os meses</SelectItem>
                  {availableMonths.map((item) => (
                    <SelectItem key={item.key} value={item.key}>{item.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {!isAttendant && (
              <div>
                <label className="mb-1.5 block text-xs font-bold text-muted-foreground">Atendente</label>
                <Select value={selectedAttendant} onValueChange={setAttendant}>
                  <SelectTrigger aria-label="Filtrar por atendente" className="h-10 w-full min-w-[190px] bg-card">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos os atendentes</SelectItem>
                    {availableAttendants.map((item) => (
                      <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        </section>

        {isAdmin && (
          <section className="mb-6 rounded-2xl border border-border/80 bg-card p-4 shadow-xs">
            <div className="flex items-start gap-3">
              <FileSpreadsheet className="mt-0.5 size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-bold text-foreground">Atualização da base por Excel</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Use a aba Monitoria Analistas. A importação é temporária e ainda não salva o arquivo.
                </p>
                {importMessage && <p role="status" className="mt-2 text-xs font-bold text-primary">{importMessage}</p>}
                {importError && <p role="alert" className="mt-2 text-xs font-bold text-destructive">{importError}</p>}
              </div>
            </div>
          </section>
        )}

        <nav aria-label="Navegação do painel" className="mb-7 inline-flex rounded-2xl border bg-card p-1.5 shadow-xs">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "visao"}
            onClick={() => setTab("visao")}
            className={cn(
              "flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-muted-foreground transition-colors",
              activeTab === "visao" && "bg-primary text-primary-foreground shadow-sm",
            )}
          >
            <BarChart3 className="size-4" />
            Visão geral
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "insights"}
            onClick={() => setTab("insights")}
            className={cn(
              "flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-muted-foreground transition-colors",
              activeTab === "insights" && "bg-primary text-primary-foreground shadow-sm",
            )}
          >
            <Lightbulb className="size-4" />
            Insights
          </button>
        </nav>

        {activeTab === "visao" ? (
          <div className="space-y-6 animate-rise">
            <section className="dashboard-banner relative overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-md sm:p-8">
              <div className="relative z-10 grid gap-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                <div className="max-w-3xl">
                  <div className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-accent">
                    <Sparkles className="size-4" />
                    {getMonthLabel(month)}
                  </div>
                  <h2 className="font-display text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">{bannerTitle}</h2>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-primary-foreground/70 sm:text-base">{bannerText}</p>
                </div>
                <div className="min-w-[220px] rounded-2xl border border-primary-foreground/15 bg-primary-foreground/10 p-5">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-primary-foreground/60">Acerto médio</p>
                      <p className="mt-1 font-display text-4xl font-extrabold text-accent">{summary.average.toFixed(1)}%</p>
                    </div>
                    <Target className="size-7 text-accent" />
                  </div>
                  <div className="mt-4"><ProgressBar value={summary.average} dark /></div>
                  <p className="mt-2 text-xs text-primary-foreground/60">Meta de qualidade: {QUALITY_GOAL}%</p>
                </div>
              </div>
              <div aria-hidden="true" className="dashboard-banner-orb" />
            </section>

            <section aria-label="Indicadores principais" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <KpiCard
                label="Acerto médio"
                value={`${summary.average.toFixed(1)}%`}
                sub={delta === null ? `Meta de ${QUALITY_GOAL}% no recorte` : `${delta >= 0 ? "+" : ""}${delta.toFixed(1)} p.p. em relação ao mês anterior`}
                icon={Target}
                highlight
              />
              <KpiCard
                label="Monitorias"
                value={String(summary.count)}
                sub={selectedAttendant === "todos" ? "Registros no recorte selecionado" : `Registros de ${currentAttendant?.name ?? "atendente"}`}
                icon={ClipboardCheck}
              />
              <KpiCard
                label="Maior acerto"
                value={summary.count ? `${summary.best.pct.toFixed(1)}%` : "—"}
                sub={summary.count ? summary.best.label : "Sem dados no recorte"}
                icon={Trophy}
              />
              <KpiCard
                label="Maior oportunidade"
                value={summary.count ? `${summary.worst.pct.toFixed(1)}%` : "—"}
                sub={summary.count ? summary.worst.label : "Sem dados no recorte"}
                icon={TrendingUp}
              />
            </section>

            {summary.count === 0 ? (
              <EmptyState />
            ) : (
              <>
                {isAdmin && <AdminComparison records={monthRecords} month={month} />}

                <div className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
                  <SectionCard
                    title="Acerto por critério avaliado"
                    description={`Percentual de acerto nos cinco critérios • Meta de ${QUALITY_GOAL}%.`}
                  >
                    <CriteriaChart data={summary.criteria} />
                  </SectionCard>
                  <Opportunities records={filteredRecords} />
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <SectionCard
                    title="Evolução do acerto médio"
                    description="Comparativo dos últimos três meses de monitoria."
                  >
                    <TrendChart data={trend} />
                  </SectionCard>
                  <Observations records={filteredRecords} allRecords={allRecords} />
                </div>

                {!isAttendant && <TeamTable records={monthRecords.filter((record) => selectedAttendant === "todos" || record.attendantId === selectedAttendant)} />}
              </>
            )}
          </div>
        ) : (
          <div className="space-y-6 animate-rise">
            <section className="rounded-3xl border border-accent/30 bg-accent/10 p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-primary">
                  <Lightbulb className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-primary">Resumo dinâmico</p>
                  <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.03em]">
                    {summary.count ? `${summary.average.toFixed(1)}% de acerto médio` : "Sem dados neste recorte"}
                  </h2>
                  <p className="mt-3 max-w-4xl text-sm leading-7 text-muted-foreground">
                    {summary.count
                      ? `${summary.best.label} é o critério mais forte (${summary.best.pct.toFixed(1)}%). ${summary.worst.label} concentra a maior oportunidade (${summary.worst.pct.toFixed(1)}%). ${summary.average >= QUALITY_GOAL ? "O resultado geral atingiu a meta estabelecida." : `O resultado geral ficou abaixo da meta de ${QUALITY_GOAL}%.`}`
                      : "Altere os filtros para visualizar a análise dos resultados."}
                  </p>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-4">
                <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">Conceito de cada item avaliado</h2>
                <p className="mt-1 text-sm text-muted-foreground">Entenda o que cada critério representa na qualidade do atendimento.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {CRITERIA.map((criterion) => {
                  const stat = summary.criteria.find((item) => item.id === criterion.id);
                  return (
                    <article key={criterion.id} className="rounded-3xl border bg-card p-5 shadow-xs">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-lg font-extrabold">{criterion.label}</h3>
                        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-extrabold text-secondary-foreground">
                          {(stat?.pct ?? 0).toFixed(1)}%
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-muted-foreground">{criterion.concept}</p>
                    </article>
                  );
                })}
              </div>
            </section>

            <section>
              <div className="mb-4">
                <h2 className="font-display text-xl font-extrabold tracking-[-0.02em]">Temas das observações</h2>
                <p className="mt-1 text-sm text-muted-foreground">Padrões encontrados nos comentários do recorte selecionado.</p>
              </div>
              <ThemeCards records={filteredRecords} />
            </section>

            {isAttendant ? <DevelopmentPlan records={filteredRecords} /> : <InsightAttendants records={filteredRecords} />}
          </div>
        )}

        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row">
          <span>Sunne • Painel interno de qualidade do atendimento</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" />
            Protótipo com dados fictícios
          </span>
        </footer>
      </main>
    </div>
  );
}
