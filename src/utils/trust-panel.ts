import type { Post } from '~/types';
import { evidenceLabels, getFactCheckVerdict, publicationLabels } from '~/utils/evidence-labels';

export type FactCheckVerdict = ReturnType<typeof getFactCheckVerdict>;

export interface TrustSource {
  title: string;
  url: string;
  publisher?: string;
  date?: string;
  role?: 'primary' | 'secondary';
  doi?: string;
}

export interface TrustFactCheckInput {
  label: string;
  status: string;
}

export interface AnnotatedFactCheck extends TrustFactCheckInput {
  verdict: FactCheckVerdict;
}

export interface HealthGuardrailCopy {
  title: string;
  body: string;
}

export interface TrustPanelInput {
  confidence?: string;
  factCheck?: TrustFactCheckInput[];
  sources?: TrustSource[];
  uncertaintyNote?: string;
  requiresUncertaintyNote?: boolean;
  translationMethod?: string;
  reviewStatus?: string;
  evidenceSubjectType?: Post['evidence_subject_type'];
  evidenceDetail?: string;
  isHealthCategory?: boolean;
  institution?: string;
  publicationStatus?: Post['publication_status'];
  reviewerName?: string;
  reviewerRole?: string;
  reviewerProfileUrl?: string;
  reviewDate?: string;
  knownPoints?: string[];
  openQuestions?: string[];
  correctedAt?: string;
  correctionSummary?: string;
  isAiAssisted?: boolean;
}

export interface TrustPanelModel {
  confidenceText: string | null;
  primarySources: TrustSource[];
  secondarySources: TrustSource[];
  annotatedFactChecks: AnnotatedFactCheck[];
  studyCharacteristicsText: string | null;
  publicationStatusText: string | null;
  healthGuardrail: HealthGuardrailCopy | null;
  hasContent: boolean;
}

const CONFIDENCE_LABELS: Record<string, string> = {
  alta: 'alta',
  media: 'media',
  baja: 'baja',
};

export function resolveHealthGuardrail(
  isHealthCategory: boolean,
  evidenceSubjectType?: Post['evidence_subject_type']
): HealthGuardrailCopy | null {
  if (!isHealthCategory || evidenceSubjectType === 'humans') {
    return null;
  }
  if (!evidenceSubjectType || evidenceSubjectType === 'unknown') {
    return {
      title: 'Modelo no documentado:',
      body: 'la ficha no permite establecer si estos resultados se probaron en personas. No son una recomendación médica.',
    };
  }
  if (evidenceSubjectType === 'mixed') {
    return {
      title: 'Evidencia mixta:',
      body: 'parte de estos resultados no se probó en personas. Verifica qué fase aplica antes de sacar conclusiones médicas.',
    };
  }
  return {
    title: 'Estudio preclínico:',
    body: 'estos resultados no se probaron en personas. No es un tratamiento disponible ni una recomendación médica.',
  };
}

export function formatStudyCharacteristics(
  evidenceSubjectType?: Post['evidence_subject_type'],
  evidenceDetail?: string
): string | null {
  if (!evidenceSubjectType) return null;
  const base = evidenceLabels[evidenceSubjectType];
  const detail = evidenceDetail ? ` — ${evidenceDetail}` : '';
  const suffix = !evidenceDetail || !/[.!?…]$/.test(evidenceDetail.trim()) ? '.' : '';
  return `${base}${detail}${suffix}`;
}

export function resolveTrustPanelModel(input: TrustPanelInput): TrustPanelModel {
  const sources = input.sources ?? [];
  const primarySources = sources.filter((s) => s.role === 'primary');
  const secondarySources = sources.filter((s) => s.role !== 'primary');
  const annotatedFactChecks = (input.factCheck ?? []).map((check) => ({
    ...check,
    verdict: getFactCheckVerdict(check.status),
  }));

  const confidenceText = input.confidence
    ? (CONFIDENCE_LABELS[input.confidence.toLowerCase()] ?? input.confidence)
    : null;

  const hasContent =
    Boolean(input.confidence) ||
    Boolean(input.uncertaintyNote) ||
    Boolean(input.translationMethod) ||
    Boolean(input.reviewStatus) ||
    Boolean(input.evidenceSubjectType) ||
    Boolean(input.institution) ||
    Boolean(input.publicationStatus) ||
    Boolean(input.isAiAssisted) ||
    (input.knownPoints?.length ?? 0) > 0 ||
    (input.openQuestions?.length ?? 0) > 0 ||
    (Boolean(input.correctedAt) && Boolean(input.correctionSummary)) ||
    (input.factCheck?.length ?? 0) > 0 ||
    sources.length > 0;

  return {
    confidenceText,
    primarySources,
    secondarySources,
    annotatedFactChecks,
    studyCharacteristicsText: formatStudyCharacteristics(
      input.evidenceSubjectType,
      input.evidenceDetail
    ),
    publicationStatusText: input.publicationStatus
      ? publicationLabels[input.publicationStatus]
      : null,
    healthGuardrail: resolveHealthGuardrail(
      Boolean(input.isHealthCategory),
      input.evidenceSubjectType
    ),
    hasContent,
  };
}
