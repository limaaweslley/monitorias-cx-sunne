import { describe, expect, it } from "vitest";

import {
  ATTENDANTS,
  CRITERIA,
  MONITORING_RECORDS,
  calculateSummary,
  filterRecordsForSession,
  type CriterionId,
  type MonitoringRecord,
} from "@/lib/monitoria";

describe("Visões por perfil", () => {
  it("limita a visão do atendente aos próprios registros", () => {
    const attendant = ATTENDANTS[0]!;
    const records = filterRecordsForSession(MONITORING_RECORDS, {
      role: "atendente",
      attendantId: attendant.id,
    });

    expect(records.length).toBeGreaterThan(0);
    expect(new Set(records.map((record) => record.attendantId))).toEqual(new Set([attendant.id]));
  });

  it("mantém a equipe completa para supervisor e administrador", () => {
    expect(filterRecordsForSession(MONITORING_RECORDS, { role: "supervisor" })).toHaveLength(
      MONITORING_RECORDS.length,
    );
    expect(filterRecordsForSession(MONITORING_RECORDS, { role: "administrador" })).toHaveLength(
      MONITORING_RECORDS.length,
    );
  });
});

describe("Cálculo da monitoria", () => {
  it("calcula a média dos critérios avaliados", () => {
    const base = MONITORING_RECORDS[0]!;
    const allPass = Object.fromEntries(CRITERIA.map((criterion) => [criterion.id, true])) as Record<
      CriterionId,
      boolean
    >;
    const allFail = Object.fromEntries(CRITERIA.map((criterion) => [criterion.id, false])) as Record<
      CriterionId,
      boolean
    >;
    const records: MonitoringRecord[] = [
      { ...base, id: "teste-1", scores: allPass },
      { ...base, id: "teste-2", scores: allFail },
    ];

    expect(calculateSummary(records).average).toBe(50);
  });
});
