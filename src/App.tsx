/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';

type JudgementStatus = 'achieved' | 'near' | 'below';

interface CalculationResult {
  target: number;
  current: number;
  additional: number;
  expectedTotal: number;
  shortfall: number;
  achievementRate: number;
  status: JudgementStatus;
  statusLabel: '목표 달성' | '목표 근접' | '목표 미달';
}

function roundPrecision(value: number): number {
  return Math.round(value * 1000000) / 1000000;
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('ko-KR', {
    maximumFractionDigits: 4,
  }).format(roundPrecision(value));
}

function parseInputValue(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

export default function App() {
  const [targetInput, setTargetInput] = useState<string>('');
  const [currentInput, setCurrentInput] = useState<string>('');
  const [additionalInput, setAdditionalInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleCalculate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const target = parseInputValue(targetInput);
    const current = parseInputValue(currentInput);
    const additional = parseInputValue(additionalInput);

    if (target === null || current === null || additional === null) {
      setErrorMessage('값을 확인해주세요');
      setResult(null);
      return;
    }

    const expectedTotal = roundPrecision(current + additional);
    const nearThreshold = roundPrecision(target * 0.9);
    const shortfall = roundPrecision(Math.max(0, target - expectedTotal));

    let status: JudgementStatus;
    let statusLabel: CalculationResult['statusLabel'];

    if (expectedTotal >= target) {
      status = 'achieved';
      statusLabel = '목표 달성';
    } else if (expectedTotal >= nearThreshold) {
      status = 'near';
      statusLabel = '목표 근접';
    } else {
      status = 'below';
      statusLabel = '목표 미달';
    }

    const achievementRate =
      target === 0 ? 100 : roundPrecision((expectedTotal / target) * 100);

    setErrorMessage(null);
    setResult({
      target,
      current,
      additional,
      expectedTotal,
      shortfall,
      achievementRate,
      status,
      statusLabel,
    });
  };

  const handleReset = () => {
    setTargetInput('');
    setCurrentInput('');
    setAdditionalInput('');
    setErrorMessage(null);
    setResult(null);
  };

  const statusMeta = result
    ? {
        achieved: {
          textClass: 'text-emerald-700',
          surfaceClass: 'bg-emerald-50 border-emerald-200',
          barClass: 'bg-emerald-600',
          Icon: CheckCircle2,
          description: '예상 총매출이 월 목표 매출 이상입니다.',
        },
        near: {
          textClass: 'text-amber-700',
          surfaceClass: 'bg-amber-50 border-amber-200',
          barClass: 'bg-amber-500',
          Icon: TrendingUp,
          description: '예상 총매출이 월 목표 매출의 90% 이상입니다.',
        },
        below: {
          textClass: 'text-red-700',
          surfaceClass: 'bg-red-50 border-red-200',
          barClass: 'bg-red-600',
          Icon: AlertTriangle,
          description: '예상 총매출이 월 목표 매출의 90% 미만입니다.',
        },
      }[result.status]
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar: App Title & Type on left, Creator on right */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 truncate">
            월 목표 매출 달성 판정기 (C형)
          </h1>
          <span className="text-sm font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자: 홍길동
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Panel: 3 Inputs + Calculate CTA */}
          <section
            aria-labelledby="input-section-title"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-slate-100">
                <h2
                  id="input-section-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  매출 정보 입력
                </h2>
                <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                  단위: 만원
                </span>
              </div>

              <form onSubmit={handleCalculate} noValidate className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="monthly-target"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    월 목표 매출
                  </label>
                  <div className="relative">
                    <input
                      id="monthly-target"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={targetInput}
                      onChange={(e) => setTargetInput(e.target.value)}
                      placeholder="예: 1000"
                      className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white pl-3.5 pr-12 py-2.5 text-base font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-slate-500">
                      만원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="current-sales"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    현재 달성 매출
                  </label>
                  <div className="relative">
                    <input
                      id="current-sales"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={currentInput}
                      onChange={(e) => setCurrentInput(e.target.value)}
                      placeholder="예: 720"
                      className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white pl-3.5 pr-12 py-2.5 text-base font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-slate-500">
                      만원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="additional-sales"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    추가 계약 매출
                  </label>
                  <div className="relative">
                    <input
                      id="additional-sales"
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={additionalInput}
                      onChange={(e) => setAdditionalInput(e.target.value)}
                      placeholder="예: 180"
                      className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white pl-3.5 pr-12 py-2.5 text-base font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-slate-500">
                      만원
                    </span>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>계산하기</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>초기화</span>
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* Right Panel: Judgement Result & Breakdown */}
          <section
            aria-labelledby="result-section-title"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col"
          >
            <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-slate-100">
              <h2
                id="result-section-title"
                className="text-lg font-semibold text-slate-900"
              >
                판정 결과
              </h2>
              <span className="text-xs text-slate-500 whitespace-nowrap">
                현재 달성 + 추가 계약 기준
              </span>
            </div>

            {errorMessage ? (
              <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
                <div className="h-12 w-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mb-4">
                  <AlertCircle className="h-6 w-6 text-red-600" aria-hidden="true" />
                </div>
                <p className="text-lg font-semibold text-red-700">
                  {errorMessage}
                </p>
                <p className="mt-1.5 text-sm text-slate-600 max-w-sm">
                  모든 입력칸에 빈칸 없이 0 이상의 숫자를 입력한 뒤 다시 계산해주세요.
                </p>
              </div>
            ) : result && statusMeta ? (
              <div className="flex-1 flex flex-col justify-between pt-6 space-y-6">
                {/* Primary Result Headline & Expected Total */}
                <div className="space-y-5">
                  <div
                    className={`rounded-lg border p-5 ${statusMeta.surfaceClass}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <statusMeta.Icon
                          className={`h-6 w-6 shrink-0 ${statusMeta.textClass}`}
                          aria-hidden="true"
                        />
                        <div>
                          <div className="text-xs font-medium text-slate-600">
                            최종 판정
                          </div>
                          <div
                            className={`text-2xl font-bold tracking-tight ${statusMeta.textClass}`}
                          >
                            {result.statusLabel}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-xs font-medium text-slate-600">
                          예상 총매출
                        </div>
                        <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
                          {formatNumber(result.expectedTotal)}
                          <span className="ml-1 text-base font-sans font-semibold text-slate-600">
                            만원
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Shortfall Notice: Only displayed when NOT '목표 달성' */}
                    {result.status !== 'achieved' && (
                      <div className="mt-4 pt-3.5 border-t border-slate-900/10 flex items-center justify-between gap-4">
                        <span className="text-xs font-medium text-slate-600">
                          부족분 안내
                        </span>
                        <span className={`text-sm font-semibold ${statusMeta.textClass}`}>
                          목표까지 {formatNumber(result.shortfall)}만원 부족
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Achievement Rate Gauge */}
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-medium text-slate-600">
                        목표 대비 달성률
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        {formatNumber(result.achievementRate)}%
                      </span>
                    </div>
                    <div className="relative h-3 w-full rounded-md bg-slate-100 overflow-hidden border border-slate-200">
                      <div
                        className={`h-full ${statusMeta.barClass} transition-all duration-200 motion-reduce:transition-none`}
                        style={{
                          width: `${Math.min(100, Math.max(0, result.achievementRate))}%`,
                        }}
                      />
                      {/* 90% Threshold Marker */}
                      <div
                        className="absolute top-0 bottom-0 w-px bg-slate-900/40"
                        style={{ left: '90%' }}
                        title="목표 근접 기준 (90%)"
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                      <span>0%</span>
                      <span className="tabular-nums">90% 근접 기준 · 100% 목표</span>
                    </div>
                  </div>
                </div>

                {/* Hairline-divided Summary Ledger */}
                <dl className="divide-y divide-slate-100 border-t border-slate-200 text-sm">
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-slate-600">월 목표 매출</dt>
                    <dd className="font-mono tabular-nums font-medium text-slate-900">
                      {formatNumber(result.target)}만원
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-slate-600">현재 달성 매출</dt>
                    <dd className="font-mono tabular-nums font-medium text-slate-900">
                      {formatNumber(result.current)}만원
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-slate-600">추가 계약 매출</dt>
                    <dd className="font-mono tabular-nums font-medium text-slate-900">
                      + {formatNumber(result.additional)}만원
                    </dd>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-4">
                    <dt className="font-semibold text-slate-900">예상 총매출</dt>
                    <dd className="font-mono tabular-nums font-bold text-slate-900">
                      {formatNumber(result.expectedTotal)}만원
                    </dd>
                  </div>
                  {result.status !== 'achieved' && (
                    <div className="py-3 flex items-center justify-between gap-4">
                      <dt className="font-medium text-slate-600">목표까지 부족액</dt>
                      <dd className={`font-mono tabular-nums font-semibold ${statusMeta.textClass}`}>
                        {formatNumber(result.shortfall)}만원
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            ) : (
              /* Empty State before first calculation */
              <div className="flex-1 flex flex-col justify-between pt-6 space-y-6">
                <div className="py-4">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    왼쪽 입력칸에 <span className="font-medium text-slate-900">월 목표 매출</span>,{' '}
                    <span className="font-medium text-slate-900">현재 달성 매출</span>,{' '}
                    <span className="font-medium text-slate-900">추가 계약 매출</span>을 입력하고{' '}
                    <span className="font-medium text-slate-900">계산하기</span> 버튼을 누르면
                    예상 총매출과 달성 판정 결과가 표시됩니다.
                  </p>
                </div>

                <div className="border-t border-slate-200 pt-5">
                  <h3 className="text-xs font-semibold text-slate-500 mb-3">
                    판정 기준 안내
                  </h3>
                  <dl className="divide-y divide-slate-100 text-sm">
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="font-medium text-emerald-700">목표 달성</dt>
                      <dd className="text-slate-600 text-right">
                        예상 총매출 ≥ 월 목표 매출 (부족분 미표시)
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="font-medium text-amber-700">목표 근접</dt>
                      <dd className="text-slate-600 text-right">
                        월 목표 매출의 90% 이상 ~ 100% 미만 (부족분 안내)
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="font-medium text-red-700">목표 미달</dt>
                      <dd className="text-slate-600 text-right">
                        월 목표 매출의 90% 미만 (부족분 안내)
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
