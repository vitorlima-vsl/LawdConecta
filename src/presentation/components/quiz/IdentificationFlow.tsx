import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Sparkles,
  UserRound,
} from 'lucide-react';
import React, { useState } from 'react';
import type {
  AcademicArea,
  InstitutionType,
  InterestTag,
  LawdAwareness,
  ParticipantIdentification,
} from '../../../domain/entities/Participant';
import {
  buildParticipantIdentification,
  validateIdentificationStep1,
  validateIdentificationStep2,
  validateIdentificationStep3,
  type IdentificationDraft,
} from '../../../domain/services/validation';

interface IdentificationFlowProps {
  readonly draft: IdentificationDraft;
  readonly currentSubStep: 1 | 2 | 3;
  readonly onChangeDraft: (next: IdentificationDraft) => void;
  readonly onChangeSubStep: (step: 1 | 2 | 3) => void;
  readonly onBackToWelcome: () => void;
  readonly onComplete: (identification: ParticipantIdentification) => void;
}

const INSTITUTIONS: readonly { value: InstitutionType; subtitle: string }[] = [
  { value: 'UFS', subtitle: 'Univ. Federal de Sergipe' },
  { value: 'UNIT', subtitle: 'Universidade Tiradentes' },
  { value: 'Outra IES', subtitle: 'Outra faculdade / escola' },
  { value: 'Mercado / Comunidade', subtitle: 'Profissional ou visitante' },
];

const AREAS: readonly AcademicArea[] = [
  'Comunicação Social',
  'Ciências Humanas',
  'Ciências da Natureza / Saúde',
  'Tecnologia / Exatas',
  'Outra Área',
];

const INTERESTS: readonly InterestTag[] = [
  'Mercado de trabalho',
  'Networking',
  'Portfólio & Prática',
  'Comunicação social',
  'Direitos humanos & Políticas públicas',
  'Segurança alimentar & Impacto social',
  'Desenvolvimento Web (LAWD)',
];

const AWARENESS_OPTIONS: readonly {
  value: LawdAwareness;
  label: string;
  desc: string;
}[] = [
  { value: 'sim', label: 'Sim!', desc: 'Já acompanho a liga' },
  { value: 'ouvi_falar', label: 'Já ouvi falar', desc: 'Conheço de vista' },
  { value: 'nao', label: 'Primeira vez', desc: 'Estou conhecendo agora' },
];

export const IdentificationFlow: React.FC<IdentificationFlowProps> = ({
  draft,
  currentSubStep,
  onChangeDraft,
  onChangeSubStep,
  onBackToWelcome,
  onComplete,
}) => {
  const [errors, setErrors] = useState<Readonly<Record<string, string>>>({});
  const [direction, setDirection] = useState<1 | -1>(1);

  const updateField = <K extends keyof IdentificationDraft>(
    key: K,
    value: IdentificationDraft[K]
  ) => {
    onChangeDraft({ ...draft, [key]: value });
    if (errors[key]) {
      const nextErrors = { ...errors };
      delete nextErrors[key];
      setErrors(nextErrors);
    }
  };

  const toggleInterest = (tag: InterestTag) => {
    const exists = draft.interests.includes(tag);
    const nextInterests = exists
      ? draft.interests.filter((t) => t !== tag)
      : [...draft.interests, tag];
    updateField('interests', nextInterests);
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();

    if (currentSubStep === 1) {
      const res = validateIdentificationStep1(draft);
      if (!res.valid) {
        setErrors(res.errors);
        return;
      }
      setErrors({});
      setDirection(1);
      onChangeSubStep(2);
      return;
    }

    if (currentSubStep === 2) {
      const res = validateIdentificationStep2(draft);
      if (!res.valid) {
        setErrors(res.errors);
        return;
      }
      setErrors({});
      setDirection(1);
      onChangeSubStep(3);
      return;
    }

    const res = validateIdentificationStep3(draft);
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    const identification = buildParticipantIdentification(draft);
    onComplete(identification);
  };

  const handleBack = () => {
    setErrors({});
    setDirection(-1);
    if (currentSubStep === 1) {
      onBackToWelcome();
    } else {
      onChangeSubStep((currentSubStep - 1) as 1 | 2);
    }
  };

  return (
    <section className="space-y-4">
      {/* Step Header Pill */}
      <div className="flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full font-tech text-xs font-semibold uppercase tracking-widest"
          style={{
            backgroundColor: 'var(--superficie)',
            color: 'var(--acento-texto)',
            border: '1px solid var(--linha)',
          }}
        >
          {currentSubStep === 1 && <UserRound className="w-3.5 h-3.5" />}
          {currentSubStep === 2 && <Building2 className="w-3.5 h-3.5" />}
          {currentSubStep === 3 && <Sparkles className="w-3.5 h-3.5" />}
          Identificação • {currentSubStep} de 3
        </span>

        {/* 3 mini dots */}
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {[1, 2, 3].map((idx) => (
            <span
              key={idx}
              className="h-2 rounded-full transition-all duration-300"
              style={{
                width: idx === currentSubStep ? '24px' : '8px',
                backgroundColor:
                  idx <= currentSubStep ? 'var(--acento)' : 'var(--linha)',
              }}
            />
          ))}
        </div>
      </div>

      <form
        onSubmit={handleNext}
        noValidate
        className="lawd-card lawd-card-active rounded-3xl p-5 sm:p-6 overflow-hidden"
      >
        {currentSubStep === 1 && (
          <div
            key="id-step-1"
            className={`space-y-5 ${direction === 1 ? 'animate-slide-next' : 'animate-slide-prev'}`}
          >
              <div>
                <h2 className="font-display font-semibold text-2xl leading-tight">
                  Quem está chegando à mesa?
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--suave)' }}>
                  Rapidinho — só pra registrar sua passagem pelo stand da LAWD e
                  personalizar seu resultado.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="fullName"
                    className="block font-tech text-xs font-semibold uppercase tracking-wider mb-1.5"
                    style={{ color: 'var(--suave)' }}
                  >
                    Seu nome <span style={{ color: 'var(--acento-texto)' }}>*</span>
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    autoFocus
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'err-fullName' : undefined}
                    placeholder="Ex: Maria Clara Santos"
                    value={draft.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    className="w-full min-h-[48px] px-4 rounded-xl text-base outline-none transition-all"
                    style={{
                      backgroundColor: 'var(--superficie)',
                      color: 'var(--fg)',
                      border: errors.fullName
                        ? '1.5px solid var(--danger)'
                        : '1.5px solid var(--linha)',
                    }}
                  />
                  {errors.fullName && (
                    <p
                      id="err-fullName"
                      role="alert"
                      className="text-xs font-medium mt-1.5"
                      style={{ color: 'var(--danger)' }}
                    >
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label
                      htmlFor="age"
                      className="block font-tech text-xs font-semibold uppercase tracking-wider mb-1.5"
                      style={{ color: 'var(--suave)' }}
                    >
                      Idade <span style={{ color: 'var(--acento-texto)' }}>*</span>
                    </label>
                    <input
                      id="age"
                      type="number"
                      inputMode="numeric"
                      min={10}
                      max={110}
                      required
                      aria-required="true"
                      aria-invalid={Boolean(errors.age)}
                      aria-describedby={errors.age ? 'err-age' : undefined}
                      placeholder="Ex: 21"
                      value={draft.age}
                      onChange={(e) => updateField('age', e.target.value)}
                      className="w-full min-h-[48px] px-4 rounded-xl text-base outline-none transition-all tabular-nums"
                      style={{
                        backgroundColor: 'var(--superficie)',
                        color: 'var(--fg)',
                        border: errors.age
                          ? '1.5px solid var(--danger)'
                          : '1.5px solid var(--linha)',
                      }}
                    />
                    {errors.age && (
                      <p
                        id="err-age"
                        role="alert"
                        className="text-xs font-medium mt-1.5"
                        style={{ color: 'var(--danger)' }}
                      >
                        {errors.age}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="contact"
                      className="block font-tech text-xs font-semibold uppercase tracking-wider mb-1.5"
                      style={{ color: 'var(--suave)' }}
                    >
                      @Instagram ou E-mail{' '}
                      <span className="font-normal opacity-70">(opcional)</span>
                    </label>
                    <input
                      id="contact"
                      type="text"
                      placeholder="Ex: @seuperfil ou voce@email.com"
                      value={draft.contact}
                      onChange={(e) => updateField('contact', e.target.value)}
                      className="w-full min-h-[48px] px-4 rounded-xl text-base outline-none transition-all"
                      style={{
                        backgroundColor: 'var(--superficie)',
                        color: 'var(--fg)',
                        border: errors.contact
                          ? '1.5px solid var(--danger)'
                          : '1.5px solid var(--linha)',
                      }}
                    />
                    {errors.contact && (
                      <p
                        className="text-xs font-medium mt-1.5"
                        style={{ color: 'var(--danger)' }}
                      >
                        {errors.contact}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentSubStep === 2 && (
            <div
              key="id-step-2"
              className={`space-y-5 ${direction === 1 ? 'animate-slide-next' : 'animate-slide-prev'}`}
            >
              <div>
                <h2 className="font-display font-semibold text-2xl leading-tight">
                  De onde você vem,{' '}
                  <span style={{ color: 'var(--acento-texto)' }}>
                    {draft.fullName.trim().split(' ')[0]}
                  </span>
                  ?
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--suave)' }}>
                  Queremos conhecer o público do Café com Case À MESA e conectar
                  áreas!
                </p>
              </div>

              {/* Instituição */}
              <div>
                <span
                  className="block font-tech text-xs font-semibold uppercase tracking-wider mb-2"
                  style={{ color: 'var(--suave)' }}
                >
                  Instituição / Vínculo{' '}
                  <span style={{ color: 'var(--acento-texto)' }}>*</span>
                </span>
                <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Instituição ou vínculo">
                  {INSTITUTIONS.map((inst) => {
                    const selected = draft.institution === inst.value;
                    return (
                      <button
                        key={inst.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => updateField('institution', inst.value)}
                        className="text-left p-3.5 rounded-2xl transition-all cursor-pointer active:scale-[0.98]"
                        style={{
                          backgroundColor: selected
                            ? 'var(--acento)'
                            : 'var(--superficie)',
                          color: selected ? 'var(--sobre-acento)' : 'var(--fg)',
                          border: selected
                            ? '2px solid var(--fg)'
                            : '1.5px solid var(--linha)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-display font-semibold text-sm">
                            {inst.value}
                          </span>
                          {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                        </div>
                        <span
                          className="block text-[11px] mt-0.5 leading-snug"
                          style={{
                            color: selected
                              ? 'var(--sobre-acento)'
                              : 'var(--suave)',
                            opacity: selected ? 0.85 : 1,
                          }}
                        >
                          {inst.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.institution && (
                  <p
                    className="text-xs font-medium mt-1.5"
                    style={{ color: 'var(--danger)' }}
                  >
                    {errors.institution}
                  </p>
                )}
              </div>

              {/* Área */}
              <div>
                <span
                  className="block font-tech text-xs font-semibold uppercase tracking-wider mb-2"
                  style={{ color: 'var(--suave)' }}
                >
                  Área de estudo ou atuação{' '}
                  <span style={{ color: 'var(--acento-texto)' }}>*</span>
                </span>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Área de estudo ou atuação">
                  {AREAS.map((area) => {
                    const selected = draft.area === area;
                    return (
                      <button
                        key={area}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => updateField('area', area)}
                        className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
                        style={{
                          backgroundColor: selected
                            ? 'var(--acento)'
                            : 'var(--superficie)',
                          color: selected ? 'var(--sobre-acento)' : 'var(--fg)',
                          border: selected
                            ? '2px solid var(--fg)'
                            : '1.5px solid var(--linha)',
                        }}
                      >
                        {selected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                        {area}
                      </button>
                    );
                  })}
                </div>
                {errors.area && (
                  <p
                    className="text-xs font-medium mt-1.5"
                    style={{ color: 'var(--danger)' }}
                  >
                    {errors.area}
                  </p>
                )}
              </div>

              {/* Curso opcional */}
              <div>
                <label
                  htmlFor="courseDetail"
                  className="block font-tech text-xs font-semibold uppercase tracking-wider mb-1.5"
                  style={{ color: 'var(--suave)' }}
                >
                  Curso ou profissão{' '}
                  <span className="font-normal opacity-70">(opcional)</span>
                </label>
                <input
                  id="courseDetail"
                  type="text"
                  placeholder="Ex: Publicidade, Jornalismo, Nutrição, Computação..."
                  value={draft.courseDetail}
                  onChange={(e) => updateField('courseDetail', e.target.value)}
                  className="w-full min-h-[46px] px-4 rounded-xl text-sm sm:text-base outline-none"
                  style={{
                    backgroundColor: 'var(--superficie)',
                    color: 'var(--fg)',
                    border: '1.5px solid var(--linha)',
                  }}
                />
              </div>
            </div>
          )}

          {currentSubStep === 3 && (
            <div
              key="id-step-3"
              className={`space-y-5 ${direction === 1 ? 'animate-slide-next' : 'animate-slide-prev'}`}
            >
              <div>
                <h2 className="font-display font-semibold text-2xl leading-tight">
                  O que mais desperta seu interesse?
                </h2>
                <p className="text-sm mt-1" style={{ color: 'var(--suave)' }}>
                  Selecione quantos temas quiser — depois já partimos para as 4
                  perguntas do quiz!
                </p>
              </div>

              {/* Interesses multi-select */}
              <div>
                <span
                  className="block font-tech text-xs font-semibold uppercase tracking-wider mb-2"
                  style={{ color: 'var(--suave)' }}
                >
                  Seus temas favoritos{' '}
                  <span style={{ color: 'var(--acento-texto)' }}>*</span>
                </span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Seus temas favoritos">
                  {INTERESTS.map((interest) => {
                    const selected = draft.interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleInterest(interest)}
                        className="min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
                        style={{
                          backgroundColor: selected
                            ? 'var(--acento)'
                            : 'var(--superficie)',
                          color: selected ? 'var(--sobre-acento)' : 'var(--fg)',
                          border: selected
                            ? '2px solid var(--fg)'
                            : '1.5px solid var(--linha)',
                        }}
                      >
                        {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                        {interest}
                      </button>
                    );
                  })}
                </div>
                {errors.interests && (
                  <p
                    className="text-xs font-medium mt-1.5"
                    style={{ color: 'var(--danger)' }}
                  >
                    {errors.interests}
                  </p>
                )}
              </div>

              {/* Já conhecia a LAWD? */}
              <div>
                <span
                  className="block font-tech text-xs font-semibold uppercase tracking-wider mb-2"
                  style={{ color: 'var(--suave)' }}
                >
                  Você já conhecia a LAWD UFS?{' '}
                  <span style={{ color: 'var(--acento-texto)' }}>*</span>
                </span>
                <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Você já conhecia a LAWD UFS?">
                  {AWARENESS_OPTIONS.map((opt) => {
                    const selected = draft.knewLawdBefore === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => updateField('knewLawdBefore', opt.value)}
                        className="p-3 rounded-2xl text-center transition-all cursor-pointer active:scale-[0.98]"
                        style={{
                          backgroundColor: selected
                            ? 'var(--acento)'
                            : 'var(--superficie)',
                          color: selected ? 'var(--sobre-acento)' : 'var(--fg)',
                          border: selected
                            ? '2px solid var(--fg)'
                            : '1.5px solid var(--linha)',
                        }}
                      >
                        <span className="inline-flex items-center justify-center gap-1 font-display font-semibold text-sm">
                          {selected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                          {opt.label}
                        </span>
                        <span
                          className="block text-[10px] mt-0.5 leading-tight"
                          style={{
                            color: selected
                              ? 'var(--sobre-acento)'
                              : 'var(--suave)',
                            opacity: selected ? 0.85 : 1,
                          }}
                        >
                          {opt.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.knewLawdBefore && (
                  <p
                    className="text-xs font-medium mt-1.5"
                    style={{ color: 'var(--danger)' }}
                  >
                    {errors.knewLawdBefore}
                  </p>
                )}
              </div>

              {/* Opt-in networking LAWD */}
              <label
                className="flex items-start gap-3 p-3.5 rounded-2xl cursor-pointer select-none"
                style={{
                  backgroundColor: 'var(--superficie)',
                  border: '1px solid var(--linha)',
                }}
              >
                <input
                  type="checkbox"
                  checked={draft.wantsLawdUpdates}
                  onChange={(e) =>
                    updateField('wantsLawdUpdates', e.target.checked)
                  }
                  className="mt-0.5 w-5 h-5 accent-[#6a18e0] rounded cursor-pointer shrink-0"
                />
                <span className="text-xs sm:text-sm leading-snug">
                  <strong className="font-semibold block">
                    Quero conhecer projetos e eventos da LAWD
                  </strong>
                  <span style={{ color: 'var(--suave)' }}>
                    Autorizo contato para networking e novidades da liga
                    acadêmica.
                  </span>
                </span>
              </label>
            </div>
          )}

        {/* Action Bar */}
        <div
          className="mt-6 pt-4 flex items-center justify-between gap-3"
          style={{ borderTop: '1px solid var(--linha)' }}
        >
          <button
            type="button"
            onClick={handleBack}
            className="min-h-[48px] px-4 rounded-xl font-tech text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--superficie)',
              color: 'var(--suave)',
              border: '1px solid var(--linha)',
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>

          <button
            type="submit"
            className="lawd-btn-primary flex-1 sm:flex-none sm:min-w-[190px] min-h-[48px] px-5 rounded-xl font-display font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-all active:translate-y-[1px] cursor-pointer shadow-md"
          >
            {currentSubStep < 3 ? 'Continuar' : 'Ir para o Quiz'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </section>
  );
};
