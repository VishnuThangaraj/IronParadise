import {
  useEffect,
  useRef,
  type Dispatch,
  type ElementType,
  type KeyboardEvent,
  type RefObject,
  type SetStateAction,
} from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { LuSearch, LuShieldAlert, LuCornerDownLeft, LuX } from "react-icons/lu";

export interface SearchItem {
  name: string;
  category: string;
  path: string;
  desc: string;
  icon?: ElementType | string;
}

export interface SearchModalProps {
  isSearchOpen: boolean;
  setIsSearchOpen: Dispatch<SetStateAction<boolean>>;
  searchQuery: string;
  setSearchQuery: Dispatch<SetStateAction<string>>;
  focusedSearchIndex: number;
  setFocusedSearchIndex: Dispatch<SetStateAction<number>>;
  searchInputRef: RefObject<HTMLInputElement | null>;
  handleSearchKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
  filteredSearchItems: SearchItem[];
  handleSearchNavigation: (path: string) => void;
}

const SearchModal = ({
  isSearchOpen,
  setIsSearchOpen,
  searchQuery,
  setSearchQuery,
  focusedSearchIndex,
  setFocusedSearchIndex,
  searchInputRef,
  handleSearchKeyDown,
  filteredSearchItems,
  handleSearchNavigation,
}: SearchModalProps) => {
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    itemRefs.current[focusedSearchIndex]?.scrollIntoView({
      block: "nearest",
    });
  }, [focusedSearchIndex]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-24 px-4 select-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSearchOpen(false)}
            className="absolute inset-0 bg-slate-950/60 dark:bg-black/75 backdrop-blur-sm"
          />

          {/* Modal Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -16 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="relative w-full max-w-xl bg-white dark:bg-slate-900 border border-indigo-200/70 dark:border-indigo-500/25 rounded-2xl shadow-2xl shadow-indigo-950/15 dark:shadow-black/60 overflow-hidden flex flex-col max-h-[32rem]"
          >
            {/* Input Header */}
            <div className="flex items-center gap-3 px-4 border-b border-indigo-100 dark:border-indigo-500/20 h-14 bg-indigo-50/40 dark:bg-indigo-950/30 shrink-0">
              <LuSearch className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <input
                ref={searchInputRef}
                autoFocus
                type="text"
                placeholder="Search panels or sections (e.g. Trainers, Members, Payroll)..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setFocusedSearchIndex(0);
                }}
                onKeyDown={handleSearchKeyDown}
                className="flex-1 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-hidden font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setFocusedSearchIndex(0);
                    searchInputRef.current?.focus();
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Clear search"
                >
                  <LuX className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Results Area */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1 no-scrollbar">
              {filteredSearchItems.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 gap-2.5">
                  <LuShieldAlert className="w-10 h-10 text-slate-300 dark:text-slate-700" />
                  <div className="text-center">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                      No results found
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      No panels matching "{searchQuery}"
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="px-2 pb-1.5 flex items-center justify-between text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    <span>
                      {searchQuery.trim()
                        ? `Matched Panels (${filteredSearchItems.length})`
                        : `All Panels (${filteredSearchItems.length})`}
                    </span>
                  </div>
                  {filteredSearchItems.map((item, index) => {
                    const isFocused = index === focusedSearchIndex;
                    return (
                      <div
                        key={item.path}
                        ref={(el) => {
                          itemRefs.current[index] = el;
                        }}
                        onClick={() => handleSearchNavigation(item.path)}
                        onMouseEnter={() => setFocusedSearchIndex(index)}
                        className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all duration-150 ${
                          isFocused
                            ? "bg-indigo-50/90 text-indigo-700 border-indigo-300/80 dark:bg-indigo-500/20 dark:text-indigo-100 dark:border-indigo-400/35 shadow-sm"
                            : "border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`shrink-0 flex items-center justify-center w-8 h-8 rounded-lg transition-colors ${
                              isFocused
                                ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/25 dark:text-indigo-200"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                            }`}
                          >
                            {typeof item.icon === "string" ? (
                              <i className={`${item.icon} text-sm`} />
                            ) : item.icon ? (
                              <item.icon className="w-4 h-4" />
                            ) : (
                              <LuSearch className="w-4 h-4" />
                            )}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span
                              className={`text-xs font-bold truncate leading-normal ${
                                isFocused
                                  ? "text-indigo-700 dark:text-indigo-100"
                                  : "text-slate-900 dark:text-slate-100"
                              }`}
                            >
                              {item.name}
                            </span>
                            <span
                              className={`text-[10.5px] truncate leading-none mt-1 ${
                                isFocused
                                  ? "text-indigo-600/80 dark:text-indigo-200/80"
                                  : "text-slate-500 dark:text-slate-400"
                              }`}
                            >
                              {item.desc}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 ml-4">
                          <span
                            className={`text-[9.5px] px-2 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                              isFocused
                                ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                            }`}
                          >
                            {item.category}
                          </span>
                          {isFocused && (
                            <LuCornerDownLeft className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-200" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>

            {/* Footer Instructions */}
            <div className="h-10 bg-indigo-50/40 dark:bg-indigo-950/30 border-t border-indigo-100 dark:border-indigo-500/20 flex items-center justify-between px-4 text-[10px] font-semibold text-slate-500 dark:text-slate-400 tracking-wide select-none shrink-0">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded-md bg-white dark:bg-indigo-500/20 border border-indigo-200/80 dark:border-indigo-400/35 shadow-xs font-mono font-bold text-indigo-700 dark:text-indigo-200">
                    ↑↓
                  </kbd>{" "}
                  to navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded-md bg-white dark:bg-indigo-500/20 border border-indigo-200/80 dark:border-indigo-400/35 shadow-xs font-mono font-bold text-indigo-700 dark:text-indigo-200">
                    Enter
                  </kbd>{" "}
                  to select
                </span>
              </div>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded-md bg-white dark:bg-indigo-500/20 border border-indigo-200/80 dark:border-indigo-400/35 shadow-xs font-mono font-bold text-indigo-700 dark:text-indigo-200">
                  ESC
                </kbd>{" "}
                to close
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default SearchModal;
