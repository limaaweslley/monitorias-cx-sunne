import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { MonitoriaDashboard } from "@/components/monitoria-dashboard";

const panelSearchSchema = z.object({
  aba: z.string().optional(),
  mes: z.string().optional(),
  atendente: z.string().optional(),
});

export const Route = createFileRoute("/painel")({
  validateSearch: panelSearchSchema,
  head: () => ({
    meta: [
      { title: "Sunne | Painel de Monitoria de Qualidade" },
      {
        name: "description",
        content: "Painel de resultados, evolução e oportunidades da monitoria de qualidade da Sunne.",
      },
      { property: "og:title", content: "Sunne | Painel de Monitoria de Qualidade" },
      {
        property: "og:description",
        content: "Indicadores de qualidade com visões individual, de equipe e administrativa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PanelPage,
});

function PanelPage() {
  return <MonitoriaDashboard />;
}
