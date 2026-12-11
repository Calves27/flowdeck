import React from 'react';
import { motion } from 'motion/react';
import { Check, Copy, Layers, Sparkles } from 'lucide-react';
import { SPRING_CARD, StaggerGroup, StaggerItem } from './MotionPrimitives';
import { SplitWordsHeading } from './SplitWordsHeading';

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="mx-auto max-w-[1180px] px-4 py-20 sm:px-6 lg:py-24"
    >
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium text-[#64748B]">Cara Kerja</p>
          <SplitWordsHeading
            as="h2"
            id="how-it-works-heading"
            className="mt-2.5 text-balance text-[32px] leading-[1.12] font-bold tracking-[-0.03em] text-[#111315] sm:text-[42px]"
            segments={[
              { text: 'Langkah Sederhana Menuju' },
              {
                text: 'Prompting Cerdas',
                className: 'font-editorial text-[38px] font-normal sm:text-[50px]',
              },
            ]}
          />
        </div>

        <p className="max-w-sm text-sm leading-relaxed text-[#64748B]">
          Tiga tahap ringkas untuk mengubah prompt harian Anda menjadi sistem kerja yang rapi,
          cepat, dan bisa diulang kapan saja.
        </p>
      </div>

      {/* 3 Equal Step Cards with Mini-UI Wireframes */}
      <StaggerGroup className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Step 1 */}
        <StaggerItem hoverLift>
          <article className="group flex flex-col">
            <motion.div
              whileHover={{ scale: 1.015, transition: SPRING_CARD }}
              className="flex h-[228px] items-center justify-center rounded-[28px] border border-[#BAE6FD] bg-gradient-to-b from-[#F0F9FF] to-[#E0F2FE]/65 p-5 transition-colors duration-200 group-hover:border-[#7DD3FC] group-hover:shadow-[0_22px_48px_-22px_rgba(14,165,233,0.34)]"
            >
              <div className="w-full max-w-[260px] rounded-2xl border-[3px] border-[#7DD3FC]/70 bg-white p-4 shadow-[0_12px_28px_-14px_rgba(14,165,233,0.28)]">
                <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#111315]">
                    <Layers className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    Template Master
                  </span>
                  <span className="font-mono">16+ siap</span>
                </div>

                <div className="mt-3 rounded-xl bg-[#F6F7F9] p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#111315]">Arsitek PRD</span>
                    <span className="rounded-md bg-[#D4FF33] px-1.5 py-0.5 text-[10px] font-bold text-[#111315]">
                      Terpilih
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-[#64748B]">
                    {'{{produk}} · {{audiens}} · {{gaya}}'}
                  </p>
                </div>

                <div className="mt-2.5 flex items-center justify-between text-[10px] text-[#64748B]">
                  <span>Kritikus UI/UX</span>
                  <span>Perangkum Riset</span>
                </div>
              </div>
            </motion.div>

            <h3 className="mt-5 text-lg font-bold tracking-tight text-[#111315]">
              01. Pilih Template Master
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              Mulai dari pustaka alur kerja terkurasi untuk produk, desain, riset, maupun engineering
              atau simpan template andalan Anda sendiri.
            </p>
          </article>
        </StaggerItem>

        {/* Step 2 */}
        <StaggerItem hoverLift>
          <article className="group flex flex-col">
            <motion.div
              whileHover={{ scale: 1.015, transition: SPRING_CARD }}
              className="flex h-[228px] items-center justify-center rounded-[28px] border border-[#BAE6FD] bg-gradient-to-b from-[#F0F9FF] to-[#E0F2FE]/65 p-5 transition-colors duration-200 group-hover:border-[#7DD3FC] group-hover:shadow-[0_22px_48px_-22px_rgba(14,165,233,0.34)]"
            >
              <div className="w-full max-w-[260px] rounded-2xl border-[3px] border-[#7DD3FC]/70 bg-white p-4 shadow-[0_12px_28px_-14px_rgba(14,165,233,0.28)]">
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#111315]">
                  <span>Konteks Variabel</span>
                  <span className="text-[#0284C7] tabular-nums">3 / 3 terisi</span>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between rounded-lg border border-black/8 bg-[#F6F7F9] px-2.5 py-1.5 text-[11px]">
                    <span className="text-[#64748B]">produk</span>
                    <span className="font-semibold text-[#111315]">NusaKasir</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-black/8 bg-[#F6F7F9] px-2.5 py-1.5 text-[11px]">
                    <span className="text-[#64748B]">audiens</span>
                    <span className="font-semibold text-[#111315]">UMKM Kuliner</span>
                  </div>
                </div>

                <svg viewBox="0 0 200 32" fill="none" className="mt-3 h-7 w-full" aria-hidden="true">
                  <path
                    d="M 4 26 C 34 24, 52 14, 84 17 C 118 20, 146 8, 196 6"
                    stroke="#0284C7"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 4 28 C 36 27, 64 20, 98 22 C 136 24, 158 14, 196 12"
                    stroke="#D4FF33"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </motion.div>

            <h3 className="mt-5 text-lg font-bold tracking-tight text-[#111315]">
              02. Isi Konteks Dinamis
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              Masukkan nama produk, audiens, atau format keluaran lewat formulir ringkas tanpa perlu
              mengubah struktur instruksi inti.
            </p>
          </article>
        </StaggerItem>

        {/* Step 3 */}
        <StaggerItem hoverLift>
          <article className="group flex flex-col">
            <motion.div
              whileHover={{ scale: 1.015, transition: SPRING_CARD }}
              className="flex h-[228px] items-center justify-center rounded-[28px] border border-[#BAE6FD] bg-gradient-to-b from-[#F0F9FF] to-[#E0F2FE]/65 p-5 transition-colors duration-200 group-hover:border-[#7DD3FC] group-hover:shadow-[0_22px_48px_-22px_rgba(14,165,233,0.34)]"
            >
              <div className="w-full max-w-[260px] rounded-2xl border-[3px] border-[#7DD3FC]/70 bg-white p-3.5 shadow-[0_12px_28px_-14px_rgba(14,165,233,0.28)]">
                <div className="rounded-xl bg-[#D4FF33] p-3 text-[#111315]">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Prompt Siap Jalankan
                    </span>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <p className="mt-1.5 text-[10px] leading-snug text-[#111315]/80">
                    Terkompilasi nyata ke Markdown, XML Claude, GPT API, &amp; .cursorrules.
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#64748B] tabular-nums">
                    ~148 token
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#111315] px-3 py-1 text-[10px] font-semibold text-white">
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    Salin & Kirim
                  </span>
                </div>
              </div>
            </motion.div>

            <h3 className="mt-5 text-lg font-bold tracking-tight text-[#111315]">
              03. Salin & Jalankan Cepat
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              Salin prompt bersih dalam sekali klik, jalankan di model AI favorit Anda, dan bagikan
              hasil terbaik ke seluruh anggota tim.
            </p>
          </article>
        </StaggerItem>
      </StaggerGroup>
    </section>
  );
};
