import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AboutBentoSection } from './components/AboutBentoSection';
import { AISkillsSection } from './components/AISkillsSection';
import { CoreFeaturesSection } from './components/CoreFeaturesSection';
import { CustomPromptModal } from './components/CustomPromptModal';
import { CustomSkillModal } from './components/CustomSkillModal';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { GitHubImportModal } from './components/GitHubImportModal';
import { HeroSection } from './components/HeroSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { ScrollProgressBar } from './components/MotionPrimitives';
import { PromptLibraryModal } from './components/PromptLibraryModal';
import { PromptPlaygroundSection } from './components/PromptPlaygroundSection';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';
import { TestimonialsSection } from './components/TestimonialsSection';
import { ToastNotification, type ToastPayload } from './components/ToastNotification';
import { AI_SKILLS, MASTER_PROMPTS, WORKFLOW_PIPELINES } from './data/flowdeckData';
import type { AISkill, MasterPrompt } from './types/flowdeck';
import { smoothScrollToId } from './utils/smoothScroll';

const CUSTOM_PROMPTS_KEY = 'flowdeck_custom_prompts_v2';
const CUSTOM_SKILLS_KEY = 'flowdeck_custom_skills_v2';
const EQUIPPED_SKILLS_KEY = 'flowdeck_equipped_skills_v2';
const INJECTED_SKILLS_KEY = 'flowdeck_injected_skills_v2';
const DEFAULT_EQUIPPED_SKILL_IDS = ['clean-ts-architect', 'wcag-ui-auditor'];

function isValidStoredPrompt(item: unknown): item is MasterPrompt {
  if (!item || typeof item !== 'object') return false;
  const p = item as Partial<MasterPrompt>;
  return (
    typeof p.id === 'string' &&
    typeof p.title === 'string' &&
    typeof p.role === 'string' &&
    typeof p.context === 'string' &&
    Array.isArray(p.variables) &&
    Array.isArray(p.constraints) &&
    Array.isArray(p.steps) &&
    Array.isArray(p.antiPatterns)
  );
}

function isValidStoredSkill(item: unknown): item is AISkill {
  if (!item || typeof item !== 'object') return false;
  const s = item as Partial<AISkill>;
  return (
    typeof s.id === 'string' &&
    typeof s.name === 'string' &&
    typeof s.sourcePattern === 'string' &&
    Array.isArray(s.triggers) &&
    Array.isArray(s.directives) &&
    Array.isArray(s.antiPatterns) &&
    Array.isArray(s.checklist)
  );
}

export default function App() {
  const [customPrompts, setCustomPrompts] = useState<MasterPrompt[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(CUSTOM_PROMPTS_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(isValidStoredPrompt) : [];
    } catch {
      return [];
    }
  });

  const [customSkills, setCustomSkills] = useState<AISkill[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(CUSTOM_SKILLS_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(isValidStoredSkill) : [];
    } catch {
      return [];
    }
  });

  const [equippedSkillIds, setEquippedSkillIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return DEFAULT_EQUIPPED_SKILL_IDS;
    try {
      const raw = window.localStorage.getItem(EQUIPPED_SKILLS_KEY);
      if (!raw) return DEFAULT_EQUIPPED_SKILL_IDS;
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string')
        : DEFAULT_EQUIPPED_SKILL_IDS;
    } catch {
      return DEFAULT_EQUIPPED_SKILL_IDS;
    }
  });

  const [injectedSkillIds, setInjectedSkillIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return DEFAULT_EQUIPPED_SKILL_IDS;
    try {
      const raw = window.localStorage.getItem(INJECTED_SKILLS_KEY);
      if (!raw) return DEFAULT_EQUIPPED_SKILL_IDS;
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string')
        : DEFAULT_EQUIPPED_SKILL_IDS;
    } catch {
      return DEFAULT_EQUIPPED_SKILL_IDS;
    }
  });

  const [isSkillInjectionActive, setIsSkillInjectionActive] = useState<boolean>(true);
  const [injectionPulseTick, setInjectionPulseTick] = useState<number>(0);

  // Unified Floating Toast state
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_PROMPTS_KEY, JSON.stringify(customPrompts));
    } catch {
      // Ignore storage quota errors
    }
  }, [customPrompts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CUSTOM_SKILLS_KEY, JSON.stringify(customSkills));
    } catch {
      // Ignore storage quota errors
    }
  }, [customSkills]);

  useEffect(() => {
    try {
      window.localStorage.setItem(EQUIPPED_SKILLS_KEY, JSON.stringify(equippedSkillIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [equippedSkillIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(INJECTED_SKILLS_KEY, JSON.stringify(injectedSkillIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [injectedSkillIds]);

  const allPrompts = useMemo(
    () => [...customPrompts, ...MASTER_PROMPTS],
    [customPrompts],
  );

  const allSkills = useMemo(
    () => [...customSkills, ...AI_SKILLS],
    [customSkills],
  );

  const injectedSkills = useMemo(
    () => allSkills.filter((skill) => injectedSkillIds.includes(skill.id)),
    [allSkills, injectedSkillIds],
  );

  const [activePromptId, setActivePromptId] = useState<string>(MASTER_PROMPTS[0].id);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customSkillModalOpen, setCustomSkillModalOpen] = useState(false);
  const [githubImportMode, setGithubImportMode] = useState<'prompt' | 'skill' | null>(null);

  const scrollToPlayground = (promptId?: string) => {
    if (promptId) {
      setActivePromptId(promptId);
    }
    smoothScrollToId('playground', -16);
  };

  const scrollToSkills = () => {
    smoothScrollToId('skill-ai', -16);
  };

  const handleUsePromptInPlayground = (promptId: string) => {
    setActivePromptId(promptId);
    setLibraryOpen(false);
    window.setTimeout(() => {
      scrollToPlayground();
    }, 80);
  };

  const handleCreateCustomPrompt = (newPrompt: MasterPrompt) => {
    setCustomPrompts((prev) => [newPrompt, ...prev]);
    setActivePromptId(newPrompt.id);
    showToast(`Master Prompt "${newPrompt.shortTitle}" berhasil disimpan ke katalog lokal`);
  };

  const handleImportGitHubPrompt = (importedPrompt: MasterPrompt) => {
    setCustomPrompts((prev) => [importedPrompt, ...prev]);
    setActivePromptId(importedPrompt.id);
    showToast(`Prompt "${importedPrompt.shortTitle}" berhasil diimpor dari GitHub`);
  };

  const handleResetLocalPrompts = () => {
    const customIds = new Set(customPrompts.map((p) => p.id));
    setCustomPrompts([]);
    if (customIds.has(activePromptId)) {
      setActivePromptId(MASTER_PROMPTS[0].id);
    }
    showToast('Katalog prompt lokal (kustom & impor) telah direset');
  };

  const handleToggleSkill = (skillId: string) => {
    setEquippedSkillIds((prev) => {
      if (prev.includes(skillId)) {
        return prev.filter((id) => id !== skillId);
      }
      if (prev.length >= 4) return prev;
      return [...prev, skillId];
    });
  };

  const handleCreateCustomSkill = (newSkill: AISkill) => {
    setCustomSkills((prev) => [newSkill, ...prev]);
    setEquippedSkillIds((prev) => {
      if (prev.length >= 4) {
        return [newSkill.id, ...prev.slice(0, 3)];
      }
      return [newSkill.id, ...prev];
    });
    showToast(`Skill "${newSkill.name}" berhasil disimpan & dipasang`);
  };

  const handleImportGitHubSkill = (importedSkill: AISkill) => {
    setCustomSkills((prev) => [importedSkill, ...prev]);
    setEquippedSkillIds((prev) => {
      if (prev.length >= 4) {
        return [importedSkill.id, ...prev.slice(0, 3)];
      }
      return [importedSkill.id, ...prev];
    });
    showToast(`Skill "${importedSkill.name}" berhasil diimpor dari GitHub`);
  };

  const handleResetLocalSkills = () => {
    const customIds = new Set(customSkills.map((s) => s.id));
    setCustomSkills([]);
    setEquippedSkillIds((prev) => prev.filter((id) => !customIds.has(id)));
    setInjectedSkillIds((prev) => prev.filter((id) => !customIds.has(id)));
    showToast('Katalog skill lokal (kustom & impor) telah direset');
  };

  const handleInjectSkillsToPlayground = () => {
    if (equippedSkillIds.length === 0) return;
    setInjectedSkillIds([...equippedSkillIds]);
    setIsSkillInjectionActive(true);
    setInjectionPulseTick((prev) => prev + 1);
    showToast(`${equippedSkillIds.length} modul skill disuntikkan ke Playground`);
    scrollToPlayground();
  };

  const handleRemoveInjectedSkill = (skillId: string) => {
    setInjectedSkillIds((prev) => prev.filter((id) => id !== skillId));
  };

  const handleClearInjectedSkills = () => {
    setInjectedSkillIds([]);
    setIsSkillInjectionActive(false);
    showToast('Seluruh skill tersuntik di Playground dibersihkan');
  };

  const anyModalOpen =
    libraryOpen ||
    customModalOpen ||
    customSkillModalOpen ||
    githubImportMode !== null;

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider isPaused={anyModalOpen}>
        <div className="min-h-screen bg-white text-[#111315]">
          <ScrollProgressBar />

          <main>
            <HeroSection
              promptCount={allPrompts.length}
              skillCount={allSkills.length}
              pipelineCount={WORKFLOW_PIPELINES.length}
              onOpenLibrary={() => setLibraryOpen(true)}
              onTrySkills={scrollToSkills}
              onTryPlayground={scrollToPlayground}
              onNotify={showToast}
            />

            <AboutBentoSection
              promptCount={allPrompts.length}
              skillCount={allSkills.length}
              pipelineCount={WORKFLOW_PIPELINES.length}
              onTryPlayground={() => scrollToPlayground()}
              onTrySkills={scrollToSkills}
              onOpenLibrary={() => setLibraryOpen(true)}
            />

            <CoreFeaturesSection onExploreMore={scrollToSkills} />

            <AISkillsSection
              skills={allSkills}
              equippedSkillIds={equippedSkillIds}
              injectedSkillIds={injectedSkillIds}
              isSkillInjectionActive={isSkillInjectionActive}
              hasCustomSkills={customSkills.length > 0}
              onToggleSkill={handleToggleSkill}
              onResetSkills={() => {
                setEquippedSkillIds([]);
                showToast('Pilihan modul skill di Komposer dikosongkan');
              }}
              onResetLocalSkills={handleResetLocalSkills}
              onOpenCustomSkillModal={() => setCustomSkillModalOpen(true)}
              onOpenGitHubImport={() => setGithubImportMode('skill')}
              onInjectToPlayground={handleInjectSkillsToPlayground}
              onNotify={showToast}
            />

            <PromptPlaygroundSection
              prompts={allPrompts}
              activePromptId={activePromptId}
              injectedSkills={injectedSkills}
              isSkillInjectionActive={isSkillInjectionActive}
              injectionPulseTick={injectionPulseTick}
              hasCustomPrompts={customPrompts.length > 0}
              onToggleSkillInjection={() => {
                setIsSkillInjectionActive((prev) => {
                  const next = !prev;
                  showToast(
                    next
                      ? 'Suntikan skill diaktifkan dalam hasil kompilasi'
                      : 'Suntikan skill dijeda sementara',
                  );
                  return next;
                });
              }}
              onRemoveInjectedSkill={handleRemoveInjectedSkill}
              onClearInjectedSkills={handleClearInjectedSkills}
              onResetLocalPrompts={handleResetLocalPrompts}
              onManageSkills={scrollToSkills}
              onSelectPromptId={setActivePromptId}
              onOpenLibrary={() => setLibraryOpen(true)}
              onOpenCustomModal={() => setCustomModalOpen(true)}
              onOpenGitHubImport={() => setGithubImportMode('prompt')}
              onNotify={showToast}
            />

            <HowItWorksSection />

            <TestimonialsSection />

            <FaqSection />
          </main>

          <Footer
            onOpenLibrary={() => setLibraryOpen(true)}
            onTryPlayground={() => scrollToPlayground()}
          />

          <PromptLibraryModal
            prompts={allPrompts}
            isOpen={libraryOpen}
            onClose={() => setLibraryOpen(false)}
            onUseInPlayground={handleUsePromptInPlayground}
            onNotify={showToast}
          />

          <CustomPromptModal
            isOpen={customModalOpen}
            onClose={() => setCustomModalOpen(false)}
            onCreatePrompt={handleCreateCustomPrompt}
          />

          <CustomSkillModal
            isOpen={customSkillModalOpen}
            onClose={() => setCustomSkillModalOpen(false)}
            onCreateSkill={handleCreateCustomSkill}
          />

          <GitHubImportModal
            isOpen={githubImportMode !== null}
            mode={githubImportMode ?? 'prompt'}
            onClose={() => setGithubImportMode(null)}
            onImportPrompt={handleImportGitHubPrompt}
            onImportSkill={handleImportGitHubSkill}
          />

          <ToastNotification toast={toast} />
        </div>
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
