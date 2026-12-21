import { useState, useEffect } from 'react';

const STORAGE_PREFIX = 'gentle_reminder_';
const COLLAPSE_PREFIX = `${STORAGE_PREFIX}collapsed_`;
const FAVORITE_PREFIX = `${STORAGE_PREFIX}pin_`;
const GLOBAL_FAVORITES_KEY = `${STORAGE_PREFIX}global_favorite_tools`;

// Event name for cross-component favorite syncing
export const FAVORITES_CHANGED_EVENT = 'gentle_reminder_favorites_changed';
export const COLLAPSE_CHANGED_EVENT = 'gentle_reminder_collapse_changed';

// Known legacy keys mapping for pin synchronization with existing App/Home state
const TOOL_STORAGE_KEY_MAP: Record<string, string> = {
  'planner': `${STORAGE_PREFIX}pin_planner`,
  'now-or-not-now': `${STORAGE_PREFIX}pin_planner`,
  'focus-mode': `${STORAGE_PREFIX}pin_focus_mode`,
  'focus-buddy': `${STORAGE_PREFIX}pin_focus_mode`,
  'body-basics': `${STORAGE_PREFIX}pin_body_basics`,
  'body-basics-sunlight': `${STORAGE_PREFIX}pin_body_basics_sunlight`,
  'body-basics-water': `${STORAGE_PREFIX}pin_body_basics_water`,
  'body-basics-meal': `${STORAGE_PREFIX}pin_body_basics_meal`,
  'body-basics-protein': `${STORAGE_PREFIX}pin_body_basics_protein`,
  'body-basics-sleep': `${STORAGE_PREFIX}pin_body_basics_sleep`,
  'body-basics-caffeine': `${STORAGE_PREFIX}pin_body_basics_caffeine`,
  'body-basics-screens': `${STORAGE_PREFIX}pin_body_basics_screens`,
  'body-basics-movement': `${STORAGE_PREFIX}pin_body_basics_movement`,
  'body-basics-stress': `${STORAGE_PREFIX}pin_body_basics_stress`,
  'body-scan': `${STORAGE_PREFIX}pin_body_scan`,
  'sunlight-checkin': `${STORAGE_PREFIX}pin_sunlight`,
  'sunlight': `${STORAGE_PREFIX}pin_sunlight`,
  'countdown-planner': `${STORAGE_PREFIX}pin_countdown_planner`,
  'dread-reality': `${STORAGE_PREFIX}pin_estimator`,
  'estimator': `${STORAGE_PREFIX}pin_estimator`,
  'time-awareness': `${STORAGE_PREFIX}pin_time_companion`,
  'time-companion': `${STORAGE_PREFIX}pin_time_companion`,
  'tabs-widget': `${STORAGE_PREFIX}pin_tabs_widget`,
  'open-loops': `${STORAGE_PREFIX}pin_tabs_widget`,
  'feelings': `${STORAGE_PREFIX}pin_feelings_tab`,
  'feelings-tab': `${STORAGE_PREFIX}pin_feelings_tab`,
  'data-dashboard': `${STORAGE_PREFIX}pin_data_dashboard`,
  'pinned-section': `${STORAGE_PREFIX}pin_data_dashboard`,
  'gentle-communication': `${STORAGE_PREFIX}pin_gentle_comm`,
  'gentle-comm': `${STORAGE_PREFIX}pin_gentle_comm`,
  'routines': `${STORAGE_PREFIX}pin_routines`,
  'routines-section': `${STORAGE_PREFIX}pin_routines`,
  'chores': `${STORAGE_PREFIX}pin_chores`,
  'household-chores': `${STORAGE_PREFIX}pin_chores`,
  'worth-doing': `${STORAGE_PREFIX}pin_chores`,
  'daily-flow': `${STORAGE_PREFIX}pin_chores`,
  'memory': `${STORAGE_PREFIX}pin_memory`,
  'memories': `${STORAGE_PREFIX}pin_memory`,
  'memory-reminders': `${STORAGE_PREFIX}pin_memory`,
  'appointment-reminders': `${STORAGE_PREFIX}pin_appointment_reminders`,
  'appointments': `${STORAGE_PREFIX}pin_appointment_reminders`,
  'outline-builder': `${STORAGE_PREFIX}pin_outline_builder`,
  'toolkit': `${STORAGE_PREFIX}pin_toolkit`,
  'grounding': `${STORAGE_PREFIX}pin_grounding`,
  'mind-dump': `${STORAGE_PREFIX}pin_mind_dump`,
  'my-mind-mind-dump': `${STORAGE_PREFIX}pin_mind_dump`,
  'your-anchors': `${STORAGE_PREFIX}pin_your_anchors`,
  'my-mind-your-anchors': `${STORAGE_PREFIX}pin_your_anchors`,
  'anchors': `${STORAGE_PREFIX}pin_your_anchors`,
  'transition-rituals': `${STORAGE_PREFIX}pin_transition_rituals`,
  'todays-mode': `${STORAGE_PREFIX}pin_daily_pace`,
  'daily-pace': `${STORAGE_PREFIX}pin_daily_pace`,
  'reflections-log': `${STORAGE_PREFIX}pin_reflections_log`,
};

/**
 * Get collapse state for a section (default is expanded = true, i.e. isCollapsed = false)
 */
export function getSectionCollapsed(sectionId: string, defaultExpanded: boolean = true): boolean {
  if (typeof window === 'undefined') return !defaultExpanded;
  try {
    const saved = localStorage.getItem(`${COLLAPSE_PREFIX}${sectionId}`);
    if (saved !== null) {
      return saved === 'true';
    }
  } catch (e) {
    console.warn(`Error reading collapse state for ${sectionId}:`, e);
  }
  return !defaultExpanded;
}

/**
 * Save collapse state for a section
 */
export function setSectionCollapsed(sectionId: string, isCollapsed: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${COLLAPSE_PREFIX}${sectionId}`, isCollapsed ? 'true' : 'false');
    window.dispatchEvent(new CustomEvent(COLLAPSE_CHANGED_EVENT, { detail: { sectionId, isCollapsed } }));
  } catch (e) {
    console.warn(`Error saving collapse state for ${sectionId}:`, e);
  }
}

/**
 * Hook to manage section expand/collapse state with persistence
 */
export function useSectionCollapse(sectionId: string, defaultExpanded: boolean = true) {
  const [isCollapsed, setIsCollapsedState] = useState<boolean>(() => {
    return getSectionCollapsed(sectionId, defaultExpanded);
  });

  useEffect(() => {
    const handleCollapseChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.sectionId === sectionId) {
        setIsCollapsedState(customEvent.detail.isCollapsed);
      }
    };
    window.addEventListener(COLLAPSE_CHANGED_EVENT, handleCollapseChange);
    return () => {
      window.removeEventListener(COLLAPSE_CHANGED_EVENT, handleCollapseChange);
    };
  }, [sectionId]);

  const toggleCollapse = () => {
    const nextState = !isCollapsed;
    setIsCollapsedState(nextState);
    setSectionCollapsed(sectionId, nextState);
  };

  const setCollapsed = (collapsed: boolean) => {
    setIsCollapsedState(collapsed);
    setSectionCollapsed(sectionId, collapsed);
  };

  return {
    isExpanded: !isCollapsed,
    isCollapsed,
    toggleCollapse,
    setCollapsed,
    expand: () => setCollapsed(false),
    collapse: () => setCollapsed(true),
  };
}

/**
 * Check if a tool is favorited / pinned to My Space
 */
export function isToolFavorited(toolId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    // Check specific mapped storage key first
    const mappedKey = TOOL_STORAGE_KEY_MAP[toolId] || `${FAVORITE_PREFIX}${toolId}`;
    const specificVal = localStorage.getItem(mappedKey);
    if (specificVal !== null) {
      return specificVal === 'true';
    }

    // Check body-basics item direct key
    if (toolId.startsWith('body-basics-')) {
      const sub = toolId.replace('body-basics-', '');
      const itemVal = localStorage.getItem(`gentle_favorite_body_item_${sub}`);
      if (itemVal !== null) {
        return itemVal === 'true';
      }
    }

    // Check global list
    const globalSaved = localStorage.getItem(GLOBAL_FAVORITES_KEY);
    if (globalSaved) {
      const list: string[] = JSON.parse(globalSaved);
      if (list.includes(toolId)) return true;
    }
  } catch (e) {
    console.warn(`Error checking favorite for ${toolId}:`, e);
  }
  return false;
}

/**
 * Toggle favorite / pin state for a tool
 */
export function toggleToolFavorite(toolId: string, currentState?: boolean): boolean {
  if (typeof window === 'undefined') return false;
  const isCurrentlyFav = currentState !== undefined ? currentState : isToolFavorited(toolId);
  const nextFav = !isCurrentlyFav;

  try {
    const mappedKey = TOOL_STORAGE_KEY_MAP[toolId] || `${FAVORITE_PREFIX}${toolId}`;
    localStorage.setItem(mappedKey, nextFav ? 'true' : 'false');

    // Keep direct body basics sub-item keys synchronized
    if (toolId.startsWith('body-basics-')) {
      const sub = toolId.replace('body-basics-', '');
      localStorage.setItem(`gentle_favorite_body_item_${sub}`, nextFav ? 'true' : 'false');
    }

    // Also update global favorites list
    const globalSaved = localStorage.getItem(GLOBAL_FAVORITES_KEY);
    let list: string[] = [];
    if (globalSaved) {
      try {
        list = JSON.parse(globalSaved);
      } catch (e) {}
    }
    if (nextFav) {
      if (!list.includes(toolId)) list.push(toolId);
    } else {
      list = list.filter(id => id !== toolId);
    }
    localStorage.setItem(GLOBAL_FAVORITES_KEY, JSON.stringify(list));

    // Special sync for home_tiles 'planner', 'worth-doing', 'appointment-reminders'
    try {
      const homeTilesSaved = localStorage.getItem(`${STORAGE_PREFIX}home_tiles`);
      if (homeTilesSaved) {
        const tiles = JSON.parse(homeTilesSaved);
        let updated = [...tiles];
        if (toolId === 'planner' || toolId === 'now-or-not-now') {
          updated = updated.map((t: any) => t.id === 'planner' ? { ...t, enabled: nextFav } : t);
        } else if (toolId === 'household-chores' || toolId === 'worth-doing' || toolId === 'chores' || toolId === 'daily-flow') {
          updated = updated.map((t: any) => (t.id === 'worth-doing' || t.id === 'household-chores') ? { ...t, enabled: nextFav } : t);
        } else if (toolId === 'appointment-reminders' || toolId === 'appointments') {
          const exists = updated.find((t: any) => t.id === 'appointment-reminders');
          if (exists) {
            updated = updated.map((t: any) => t.id === 'appointment-reminders' ? { ...t, enabled: nextFav } : t);
          } else {
            updated.push({ id: 'appointment-reminders', label: 'Appointment Reminders', enabled: nextFav });
          }
        }
        localStorage.setItem(`${STORAGE_PREFIX}home_tiles`, JSON.stringify(updated));
      }
    } catch (e) {}

    // Broadcast change
    window.dispatchEvent(new CustomEvent(FAVORITES_CHANGED_EVENT, { detail: { toolId, isFavorited: nextFav } }));
  } catch (e) {
    console.warn(`Error toggling favorite for ${toolId}:`, e);
  }

  return nextFav;
}

/**
 * Hook to manage favorite / heart state for any tool
 */
export function useToolFavorite(toolId: string, initialFavorite?: boolean, onExternalToggle?: () => void) {
  const [isFavorited, setIsFavorited] = useState<boolean>(() => {
    if (initialFavorite !== undefined) return initialFavorite;
    return isToolFavorited(toolId);
  });

  useEffect(() => {
    if (initialFavorite !== undefined) {
      setIsFavorited(initialFavorite);
    }
  }, [initialFavorite]);

  useEffect(() => {
    const handleFavoritesChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.toolId === toolId) {
        setIsFavorited(customEvent.detail.isFavorited);
      }
    };
    window.addEventListener(FAVORITES_CHANGED_EVENT, handleFavoritesChange);
    return () => {
      window.removeEventListener(FAVORITES_CHANGED_EVENT, handleFavoritesChange);
    };
  }, [toolId]);

  const toggle = () => {
    if (onExternalToggle) {
      onExternalToggle();
    }
    const nextVal = toggleToolFavorite(toolId, isFavorited);
    setIsFavorited(nextVal);
  };

  return {
    isFavorited,
    toggleFavorite: toggle,
  };
}

/**
 * Get all favorited tool IDs across the application, normalized to canonical IDs
 */
export const CANONICAL_TOOL_ID_MAP: Record<string, string> = {
  'focus-buddy': 'focus-mode',
  'dread-reality': 'estimator',
  'time-awareness': 'time-companion',
  'open-loops': 'tabs-widget',
  'feelings': 'feelings-tab',
  'gentle-comm': 'gentle-communication',
  'routines-section': 'routines',
  'memories': 'memory',
  'chores': 'worth-doing',
  'household-chores': 'worth-doing',
  'daily-flow': 'worth-doing',
  'appointments': 'appointment-reminders',
  'now-or-not-now': 'planner',
  'sunlight': 'sunlight-checkin',
  'my-mind-mind-dump': 'mind-dump',
  'my-mind-your-anchors': 'your-anchors',
  'anchors': 'your-anchors',
  'daily-pace': 'todays-mode',
};

export function getAllFavoritedToolIds(): string[] {
  if (typeof window === 'undefined') return [];
  const favs: Set<string> = new Set();
  
  // Check global list
  try {
    const globalSaved = localStorage.getItem(GLOBAL_FAVORITES_KEY);
    if (globalSaved) {
      const list: string[] = JSON.parse(globalSaved);
      list.forEach(id => {
        const canonical = CANONICAL_TOOL_ID_MAP[id] || id;
        favs.add(canonical);
      });
    }
  } catch (e) {}

  // Check known mapped keys
  Object.keys(TOOL_STORAGE_KEY_MAP).forEach(toolId => {
    if (isToolFavorited(toolId)) {
      const canonical = CANONICAL_TOOL_ID_MAP[toolId] || toolId;
      favs.add(canonical);
    }
  });

  return Array.from(favs);
}

/**
 * Hook to get all currently favorited tool IDs and reactively update when any favorite changes
 */
export function useAllFavoritedTools() {
  const [favoritedToolIds, setFavoritedToolIds] = useState<string[]>(() => {
    return getAllFavoritedToolIds();
  });

  useEffect(() => {
    const handleUpdate = () => {
      setFavoritedToolIds(getAllFavoritedToolIds());
    };
    window.addEventListener(FAVORITES_CHANGED_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener(FAVORITES_CHANGED_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  return favoritedToolIds;
}
