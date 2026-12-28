import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { AccessScreen } from "@/components/access-screen";
import { saveDemoSession } from "@/lib/demo-session";
import type { DemoSession } from "@/lib/monitoria";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sunne | Acesso à Monitoria de Qualidade" },
      {
        name: "description",
        content: "Acesse a visão de monitoria de qualidade da Sunne para atendentes, supervisores e administradores.",
      },
      { property: "og:title", content: "Sunne | Acesso à Monitoria de Qualidade" },
      {
        property: "og:description",
        content: "Resultados de qualidade em visões feitas para cada perfil da operação Sunne.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();

  function handleEnter(session: DemoSession) {
    saveDemoSession(session);
    void navigate({ to: "/painel" });
  }

  return <AccessScreen onEnter={handleEnter} />;
}
