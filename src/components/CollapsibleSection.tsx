import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, ChevronDown, ChevronUp } from 'lucide-react';
import { AppTone } from '../types';
import { getToneHeartColor } from '../toneData';
import { useSectionCollapse, useToolFavorite } from '../utils/sectionState';

export interface CollapsibleSectionProps {
  id: string;
  title: string;
  description?: string;
  previewText?: string;
  icon?: React.ElementType;
  iconColor?: string;
  iconBg?: string;
  badge?: React.ReactNode;
  isFavorited?: boolean;
  onToggleFavorite?: () => void;
  hideHeart?: boolean;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  isMoveUpDisabled?: boolean;
  isMoveDownDisabled?: boolean;
  extraControls?: React.ReactNode;
  isNightActive?: boolean;
  appTone?: AppTone;
  defaultExpanded?: boolean;
  children?: React.ReactNode;
  className?: string;
  headerClassName?: string;
  contentBoxClassName?: string;
  contentClassName?: string;
  boxPadding?: string;
  noOuterBox?: boolean;
}

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  id,
  title,
  description,
  previewText,
  icon: Icon,
  iconColor = 'text-[#c27052]',
  badge,
  isFavorited: controlledFavorited,
  onToggleFavorite: controlledToggleFavorite,
  hideHeart = false,
  onMoveUp,
  onMoveDown,
  canMoveUp = true,
  canMoveDown = true,
  isMoveUpDisabled,
  isMoveDownDisabled,
  extraControls,
  isNightActive = false,
  appTone = 'warm' as AppTone,
  defaultExpanded = true,
  children,
  className = '',
  headerClassName = '',
  contentBoxClassName = '',
  contentClassName = '',
  boxPadding = 'p-4 sm:p-5',
  noOuterBox = false,
}) => {
  const { isExpanded, toggleCollapse } = useSectionCollapse(id, defaultExpanded);
  const { isFavorited, toggleFavorite } = useToolFavorite(id, controlledFavorited, controlledToggleFavorite);
  const toneHeartColor = getToneHeartColor(appTone as AppTone);

  const effectivePreview = previewText || description || 'Tap to view details and options...';
  const effectiveCanMoveUp = isMoveUpDisabled !== undefined ? !isMoveUpDisabled : canMoveUp;
  const effectiveCanMoveDown = isMoveDownDisabled !== undefined ? !isMoveDownDisabled : canMoveDown;

  return (
    <div
      className={`tool-section-two-row flex flex-col gap-1.5 transition-all duration-300 ${className}`}
      id={`section-wrapper-${id}`}
    >
      {/* ========================================================================= */}
      {/* TITLE ROW: Left (Icon + Title), Right (Expand Chevron, Heart, Sort Pill)  */}
      {/* ========================================================================= */}
      <div
        className={`flex items-center justify-between gap-2 px-1 select-none ${headerClassName}`}
        id={`section-header-${id}`}
      >
        {/* Left: Tool Icon + Small-caps letter-spaced title */}
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          {Icon && (
            <div className="shrink-0 flex items-center justify-center">
              <Icon size={13} className={`${iconColor}`} />
            </div>
          )}
          <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase text-[#7e8c7d] truncate">
            {title}
          </span>
          {badge && <div className="shrink-0">{badge}</div>}
        </div>

        {/* Right side: 1. Expand/Collapse Chevron, 2. Heart Icon, 3. Sort Pill */}
        <div className="flex items-center gap-1.5 shrink-0 self-center">
          {/* 1. Expand/Collapse Chevron */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleCollapse();
            }}
            className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] transition-all cursor-pointer flex items-center justify-center"
            title={isExpanded ? `Collapse ${title}` : `Expand ${title}`}
            aria-label={isExpanded ? `Collapse ${title}` : `Expand ${title}`}
            id={`btn-toggle-expand-${id}`}
          >
            <ChevronDown
              size={13}
              strokeWidth={2.2}
              className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
            />
          </button>

          {/* 2. Heart icon */}
          {!hideHeart && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite();
              }}
              className="p-1 hover:bg-[#fbf0eb] dark:hover:bg-[#2d1e1b] rounded-full shrink-0 cursor-pointer flex items-center justify-center"
              title={
                isFavorited
                  ? `Unfavorite ${title} (Remove mirror from My Space)`
                  : `Favorite ${title} (Mirror to My Space)`
              }
              aria-label={isFavorited ? `Unfavorite ${title}` : `Favorite ${title}`}
              id={`btn-heart-${id}`}
            >
              <Heart
                size={14}
                className="transition-all duration-200"
                style={
                  isFavorited
                    ? { fill: toneHeartColor, color: toneHeartColor }
                    : { fill: 'none', color: '#aba595' }
                }
              />
            </button>
          )}

          {/* Extra controls (e.g. Pick for me) */}
          {extraControls && <div className="shrink-0">{extraControls}</div>}

          {/* 3. Sort Pill: Single grouped pill containing up and down arrows */}
          {(onMoveUp !== undefined || onMoveDown !== undefined) && (
            <div className="reorder-arrows-container flex items-center gap-0.5 bg-[#fbfaf5] dark:bg-[#1e1412] border border-[#edeae1] dark:border-[#2d1e1b] rounded-full px-1.5 py-0.5 shadow-2xs shrink-0 z-10">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveUp?.();
                }}
                disabled={!effectiveCanMoveUp}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
                title="Move section up"
                aria-label="Move section up"
              >
                <ChevronUp size={12} strokeWidth={2.2} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveDown?.();
                }}
                disabled={!effectiveCanMoveDown}
                className="p-1 hover:bg-[#ede9dc] dark:hover:bg-[#2d1e1b] rounded-full text-[#7e8c7d] hover:text-[#2c3e2b] dark:text-[#a89284] dark:hover:text-[#f4e2c6] disabled:opacity-25 disabled:cursor-not-allowed transition-all cursor-pointer flex items-center justify-center"
                title="Move section down"
                aria-label="Move section down"
              >
                <ChevronDown size={12} strokeWidth={2.2} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CONTENT BOX: Only visible when expanded; unmounts completely when closed   */}
      {/* ========================================================================= */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            id={`section-content-${id}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div
              className={`content-box rounded-3xl transition-colors relative ${
                noOuterBox
                  ? ''
                  : (isNightActive
                      ? 'bg-[#1e1412] text-[#e3ccb8]'
                      : 'bg-white text-[#2c3e2b]') + ' shadow-3xs'
              } ${contentBoxClassName}`}
              id={`content-box-${id}`}
            >
              <div className={`${noOuterBox ? '' : boxPadding} ${contentClassName}`}>
                {children}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CollapsibleSection;
