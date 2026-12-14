import { describe, expect, it } from 'vitest';
import {
  formatStudyCharacteristics,
  resolveHealthGuardrail,
  resolveTrustPanelModel,
} from '~/utils/trust-panel';

describe('resolveTrustPanelModel', () => {
  it('partitions primary and secondary sources and annotates fact-check verdicts', () => {
    const model = resolveTrustPanelModel({
      confidence: 'ALTA',
      factCheck: [
        { label: 'Dato confirmado', status: 'confirmed' },
        { label: 'Pregunta abierta', status: 'uncertain' },
      ],
      sources: [
        { title: 'Paper DOI', url: 'https://doi.org/10.1000/x', role: 'primary', doi: '10.1000/x' },
        { title: 'Press note', url: 'https://example.org/news' },
      ],
      evidenceSubjectType: 'animals',
      evidenceDetail: 'Prueba en 8 ratones',
      isHealthCategory: true,
      publicationStatus: 'peer_reviewed',
    });

    expect(model.confidenceText).toBe('alta');
    expect(model.primarySources).toHaveLength(1);
    expect(model.secondarySources).toHaveLength(1);
    expect(model.annotatedFactChecks[0].verdict.label).toBe('Respaldado por la fuente');
    expect(model.annotatedFactChecks[1].verdict.label).toBe('Incierto / Abierto');
    expect(model.studyCharacteristicsText).toBe('animales — Prueba en 8 ratones.');
    expect(model.publicationStatusText).toBe('revisada por pares');
    expect(model.healthGuardrail?.title).toBe('Estudio preclínico:');
    expect(model.hasContent).toBe(true);
  });

  it('handles empty metadata and health guardrails for unknown, mixed, and human studies', () => {
    const empty = resolveTrustPanelModel({});
    expect(empty.hasContent).toBe(false);
    expect(empty.studyCharacteristicsText).toBeNull();
    expect(empty.healthGuardrail).toBeNull();

    expect(resolveHealthGuardrail(true, 'unknown')?.title).toBe('Modelo no documentado:');
    expect(resolveHealthGuardrail(true, 'mixed')?.title).toBe('Evidencia mixta:');
    expect(resolveHealthGuardrail(true, 'humans')).toBeNull();
    expect(resolveHealthGuardrail(false, 'animals')).toBeNull();
    expect(formatStudyCharacteristics('humans', 'Ensayo clínico.')).toBe(
      'personas — Ensayo clínico.'
    );
  });
});
