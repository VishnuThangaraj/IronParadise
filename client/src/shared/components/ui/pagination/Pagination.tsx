import { useMemo } from "react";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import Container from "@/shared/components/ui/containers/Container";

export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
  className?: string;
}

const getVisiblePages = (
  currentPage: number,
  totalPages: number,
): (number | "ellipsis-start" | "ellipsis-end")[] => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | "ellipsis-start" | "ellipsis-end")[] = [1];

  if (currentPage > 3) {
    pages.push("ellipsis-start");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis-end");
  }

  pages.push(totalPages);
  return pages;
};

const Pagination = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = "items",
  className = "",
}: PaginationProps) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  const visiblePages = useMemo(
    () => getVisiblePages(currentPage, totalPages),
    [currentPage, totalPages],
  );

  if (totalPages <= 1) {
    return null;
  }

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <Container
      variant="secondary"
      className={`w-full! max-w-full! flex flex-col sm:flex-row items-center justify-between gap-3 px-4! py-3! rounded-2xl! shadow-xs ${className}`}
    >
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
        Showing{" "}
        <span className="font-semibold text-slate-800 dark:text-slate-100">
          {startItem}
        </span>
        –
        <span className="font-semibold text-slate-800 dark:text-slate-100">
          {endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-800 dark:text-slate-100">
          {totalItems}
        </span>{" "}
        {itemLabel}
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          aria-label="Previous page"
          className="p-2 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <LuChevronLeft className="w-4 h-4" />
        </button>

        {visiblePages.map((item) => {
          if (item === "ellipsis-start" || item === "ellipsis-end") {
            return (
              <span
                key={item}
                className="px-1.5 text-xs font-medium text-slate-400 dark:text-slate-500 select-none"
              >
                …
              </span>
            );
          }

          const isActive = item === currentPage;
          return (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={isActive ? "page" : undefined}
              className={`min-w-8 h-8 px-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer border ${
                isActive
                  ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-100 border-indigo-200 dark:border-indigo-400/35 shadow-xs"
                  : "border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
              }`}
            >
              {item}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          aria-label="Next page"
          className="p-2 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/70 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <LuChevronRight className="w-4 h-4" />
        </button>
      </div>
    </Container>
  );
};

export default Pagination;
