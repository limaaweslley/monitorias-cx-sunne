import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  BarChart3,
  Check,
  Eye,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import { SunneLogo } from "@/components/sunne-logo";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { loadDemoSession } from "@/lib/demo-session";
import { ATTENDANTS, type DemoSession, type Role } from "@/lib/monitoria";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS: Array<{
  id: Role;
  title: string;
  description: string;
  detail: string;
  icon: LucideIcon;
}> = [
  {
    id: "atendente",
    title: "Atendente",
    description: "Minha evolução e meus pontos de melhoria.",
    detail: "Você verá somente suas próprias monitorias.",
    icon: UserRound,
  },
  {
    id: "supervisor",
    title: "Supervisor",
    description: "Resultados consolidados e comparativo da equipe.",
    detail: "Acompanhe todos os atendentes e filtre por pessoa.",
    icon: UsersRound,
  },
  {
    id: "administrador",
    title: "Administrador",
    description: "Visão geral da qualidade e comparativo com IA.",
    detail: "Acesse a operação completa e os indicadores gerenciais.",
    icon: ShieldCheck,
  },
];

type AccessScreenProps = {
  onEnter: (session: DemoSession) => void;
};

export function AccessScreen({ onEnter }: AccessScreenProps) {
  const [role, setRole] = useState<Role>("atendente");
  const [attendantId, setAttendantId] = useState<string>(ATTENDANTS[0]!.id);
  const [authNotice, setAuthNotice] = useState(false);

  useEffect(() => {
    const saved = loadDemoSession();
    if (!saved) return;
    setRole(saved.role);
    if (saved.role === "atendente") setAttendantId(saved.attendantId);
  }, []);

  const selectedRole = ROLE_OPTIONS.find((option) => option.id === role) ?? ROLE_OPTIONS[0]!;

  function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthNotice(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (role === "atendente") {
      onEnter({ role, attendantId });
      return;
    }
    onEnter({ role });
  }

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[1.05fr_0.95fr]">
      <section className="access-visual relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="relative z-10">
          <SunneLogo inverse />
        </div>

        <div className="relative z-10 max-w-xl py-16">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-accent">
            <BarChart3 className="size-3.5" />
            BI • Monitoria de Qualidade
          </div>
          <h1 className="font-display text-5xl font-extrabold leading-[1.08] tracking-[-0.045em] xl:text-6xl">
            Qualidade que ilumina cada atendimento.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-primary-foreground/70">
            Resultados, evolução e oportunidades em uma experiência feita para cada perfil da operação.
          </p>
          <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-primary-foreground/15 pt-7">
            {[
              ["03", "visões de acesso"],
              ["05", "critérios de qualidade"],
              ["90%", "meta de acerto"],
            ].map(([value, label]) => (
              <div key={label}>
                <div className="font-display text-2xl font-extrabold text-accent">{value}</div>
                <div className="mt-1 text-xs leading-5 text-primary-foreground/60">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-sm text-primary-foreground/55">
          <Sparkles className="size-4 text-accent" />
          Energia que movimenta pessoas e resultados.
        </div>
        <div aria-hidden="true" className="access-orb access-orb-one" />
        <div aria-hidden="true" className="access-orb access-orb-two" />
      </section>

      <section className="flex items-center justify-center px-5 py-8 sm:px-10 lg:px-14">
        <div className="w-full max-w-lg animate-rise">
          <div className="mb-10 flex items-center justify-between lg:hidden">
            <SunneLogo compact />
            <span className="rounded-full bg-secondary px-3 py-1 text-[0.68rem] font-bold uppercase tracking-wider text-secondary-foreground">
              Qualidade
            </span>
          </div>

          <div className="mb-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1.5 text-xs font-bold text-primary">
              <Eye className="size-3.5" />
              Ambiente de demonstração
            </div>
            <h2 className="font-display text-3xl font-extrabold tracking-[-0.035em] text-foreground sm:text-4xl">
              Acesse sua conta
            </h2>
            <p className="mt-3 leading-7 text-muted-foreground">
              Use seu e-mail e senha ou explore o painel em modo de demonstração.
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="rounded-2xl border bg-card p-5 shadow-xs">
            <div className="mb-4 flex items-center gap-2">
              <Mail className="size-4 text-primary" />
              <h3 className="font-display text-base font-extrabold">Acesso por e-mail</h3>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-xs font-bold text-foreground">E-mail</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="voce@sunne.com.br"
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-hidden focus:ring-2 focus:ring-ring"
                />
              </div>
              <div>
                <label htmlFor="password" className="mb-1.5 block text-xs font-bold text-foreground">Senha</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="Sua senha"
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-hidden focus:ring-2 focus:ring-ring"
                />
              </div>
            </div>
            <Button type="submit" className="mt-4 h-11 w-full rounded-xl font-display font-bold">
              <LockKeyhole className="size-4" />
              Entrar com e-mail
            </Button>
            <p className="mt-3 text-center text-xs leading-5 text-muted-foreground" aria-live="polite">
              {authNotice
                ? "O acesso real ainda não está conectado. Use a demonstração abaixo para entrar."
                : "Acesso real em configuração: este formulário ainda não autentica."}
            </p>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            ou explore sem senha
            <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleSubmit}>
            <fieldset>
              <legend className="mb-3 text-sm font-bold text-foreground">Escolha um perfil para demonstração</legend>
              <div className="space-y-3">
                {ROLE_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const active = role === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setRole(option.id)}
                      className={cn(
                        "group grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border bg-card p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md",
                        active && "border-primary bg-secondary/60 ring-2 ring-primary/10",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground transition-colors",
                          active && "bg-primary text-primary-foreground",
                        )}
                      >
                        <Icon className="size-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-base font-bold text-foreground">
                          {option.title}
                        </span>
                        <span className="mt-0.5 block text-sm leading-5 text-muted-foreground">
                          {option.description}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "flex size-5 items-center justify-center rounded-full border border-border text-transparent",
                          active && "border-primary bg-primary text-primary-foreground",
                        )}
                      >
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-6 rounded-2xl border border-border/70 bg-muted/45 p-4">
              {role === "atendente" ? (
                <div>
                  <label htmlFor="atendente" className="mb-2 block text-sm font-bold text-foreground">
                    Quem é você?
                  </label>
                  <Select value={attendantId} onValueChange={setAttendantId}>
                    <SelectTrigger id="atendente" className="h-11 w-full bg-card">
                      <SelectValue placeholder="Selecione o atendente" />
                    </SelectTrigger>
                    <SelectContent>
                      {ATTENDANTS.map((attendant) => (
                        <SelectItem key={attendant.id} value={attendant.id}>
                          {attendant.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <selectedRole.icon className="mt-0.5 size-5 shrink-0 text-primary" />
                  <p className="text-sm leading-6 text-muted-foreground">{selectedRole.detail}</p>
                </div>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              className="mt-6 h-12 w-full rounded-xl bg-accent font-display text-base font-extrabold text-primary shadow-md hover:bg-accent/90"
            >
              Entrar na demonstração
              <ArrowRight className="size-5" />
            </Button>
          </form>

          <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
            A demonstração não autentica o e-mail informado. Nenhum dado pessoal é utilizado.
          </p>
        </div>
      </section>
    </main>
  );
}
