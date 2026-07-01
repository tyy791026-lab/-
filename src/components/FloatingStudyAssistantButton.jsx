import assistantIcon from '../assets/ai-assistant-entry.webp';
import { PAGE_KEYS } from '../utils/constants';

export default function FloatingStudyAssistantButton({ activePage, onNavigate }) {
  if (activePage === PAGE_KEYS.STUDY_ASSISTANT) return null;

  return (
    <button
      type="button"
      onClick={() => onNavigate(PAGE_KEYS.STUDY_ASSISTANT)}
      className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center overflow-hidden rounded-full border border-line bg-white shadow-lift transition hover:-translate-y-1 hover:scale-105 hover:ring-4 hover:ring-ink/10 sm:bottom-7 sm:right-7 sm:h-16 sm:w-16"
      aria-label="进入AI学习助手"
      title="AI学习助手"
    >
      <img src={assistantIcon} alt="" className="h-full w-full object-cover" draggable="false" />
    </button>
  );
}
