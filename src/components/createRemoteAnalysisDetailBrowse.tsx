import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  BrowseFilterConfig,
  BrowseFilterOption,
  BrowsePagingMode,
  BrowseViewMode,
} from "./createBrowseListControls.js";
import {
  createBrowseLoadedPages,
  getBrowsePageCount,
  getNextBrowsePageToLoad,
  loadBrowsePage,
} from "./createBrowseListControls.js";
import { exportToExcel, type ExcelColumn } from "../utils/excelExport.js";
import {
  STATUS_FILTER_NONE,
  type AnalysisDetailBrowseDeps,
} from "./createAnalysisDetailBrowse.js";
import type {
  DataTableSortControls,
  DataTableSortState,
} from "./createDataTable.js";
import { getDefaultI18n, type I18nApi } from "../i18n/index.js";

/** Max rows fetched for Excel export of a remote filtered list. */
export const REMOTE_BROWSE_EXPORT_CAP = 5_000;

/** Max server pages retained in the client cache (bounds memory while browsing). */
export const REMOTE_BROWSE_MAX_CACHED_PAGES = 12;

export type PagedResult<T> = {
  items: T[];
  pageIndex: number;
  pageSize: number;
  totalCount: number;
};

/**
 * Inserts a page into the cache and drops farthest/oldest pages when over the cap.
 * Scroll mode drops lowest indices first so the newest tail remains visible.
 */
export function withCachedRemotePage<T>(
  cache: Map<number, T[]>,
  page: number,
  items: T[],
  pagingMode: BrowsePagingMode,
  maxPages: number = REMOTE_BROWSE_MAX_CACHED_PAGES,
): Map<number, T[]> {
  const next = new Map(cache);
  next.set(page, items);
  if (next.size <= maxPages) {
    return next;
  }

  if (pagingMode === "scroll") {
    const keys = [...next.keys()].sort((a, b) => a - b);
    while (next.size > maxPages && keys.length > 0) {
      next.delete(keys.shift()!);
    }
    return next;
  }

  const ranked = [...next.keys()].sort(
    (a, b) => Math.abs(a - page) - Math.abs(b - page) || a - b,
  );
  const keep = new Set(ranked.slice(0, maxPages));
  for (const key of [...next.keys()]) {
    if (!keep.has(key)) {
      next.delete(key);
    }
  }
  return next;
}

export type RemotePageFetchArgs = {
  pageIndex: number;
  pageSize: number;
  search: string;
  status: string;
  /** Active column sort; omit/null means server/default order. */
  sort?: DataTableSortState;
  signal?: AbortSignal;
};

export type RemotePageFetcher<T> = (args: RemotePageFetchArgs) => Promise<PagedResult<T>>;

export type RemoteAnalysisDetailBrowseProps<T> = {
  heading?: string;
  showHeading?: boolean;
  searchPlaceholder?: string;
  filterKey: string;
  fetchPage: RemotePageFetcher<T>;
  getStatusValue?: (row: T) => string;
  statusOptions?: BrowseFilterOption[];
  exportFilename: string;
  exportTitle: string;
  exportColumns: ExcelColumn[];
  toExportRow: (row: T) => Record<string, unknown>;
  renderTable: (rows: T[], sortControls: DataTableSortControls) => ReactNode;
  renderGrid: (rows: T[]) => ReactNode;
  emptyMessage?: string;
  emptySourceMessage?: string;
  embedded?: boolean;
  filters?: BrowseFilterConfig[];
  filtersExtra?: ReactNode;
  customControls?: ReactNode[];
  allowCalendarView?: boolean;
  onRequestCalendarView?: () => void;
  pagingMode?: BrowsePagingMode;
  pageSize?: number;
  pageSizeOptions?: number[];
  exportRowCap?: number;
  /** Locale + translator. Defaults to English package catalog. */
  i18n?: I18nApi;
};

function statusLabel(value: string, noneLabel: string): string {
  return value === STATUS_FILTER_NONE ? noneLabel : value;
}

function normalizeStatusValue(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? "";
  return trimmed || STATUS_FILTER_NONE;
}

/**
 * Browse list backed by server OFFSET/LIMIT pages with a load-once page cache (lazy default).
 */
export function createRemoteAnalysisDetailBrowse(deps: AnalysisDetailBrowseDeps) {
  const {
    BrowseListControls,
    BrowseScrollSentinel,
    TablePanel,
    EmptyState,
    formatNumber,
  } = deps;

  return function RemoteAnalysisDetailBrowse<T>({
    heading,
    showHeading = true,
    searchPlaceholder,
    filterKey,
    fetchPage,
    getStatusValue,
    statusOptions,
    exportFilename,
    exportTitle,
    exportColumns,
    toExportRow,
    renderTable,
    renderGrid,
    emptyMessage,
    emptySourceMessage,
    embedded = false,
    filters = [],
    filtersExtra,
    customControls,
    allowCalendarView = false,
    onRequestCalendarView,
    pagingMode = "lazy",
    pageSize: initialPageSize = 25,
    pageSizeOptions = [10, 25, 50, 100],
    exportRowCap = REMOTE_BROWSE_EXPORT_CAP,
    i18n = getDefaultI18n(),
  }: RemoteAnalysisDetailBrowseProps<T>) {
    const { t } = i18n;
    const resolvedHeading = heading ?? t("browse.detailHeading");
    const resolvedSearchPlaceholder =
      searchPlaceholder ?? t("browse.searchEllipsis");
    const resolvedEmptyMessage = emptyMessage ?? t("browse.emptyFiltered");
    const resolvedEmptySourceMessage =
      emptySourceMessage ?? t("browse.emptySource");
    const noneLabel = t("browse.statusNone");
    const [viewMode, setViewMode] = useState<BrowseViewMode>("table");
    const [searchValue, setSearchValue] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [sort, setSort] = useState<DataTableSortState>(null);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(initialPageSize);
    const [loadedPages, setLoadedPages] = useState(() => createBrowseLoadedPages(0));
    const [pageCache, setPageCache] = useState(() => new Map<number, T[]>());
    const [totalCount, setTotalCount] = useState(0);
    const [loadingPage, setLoadingPage] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [ready, setReady] = useState(false);

    const pageCacheRef = useRef(pageCache);
    pageCacheRef.current = pageCache;
    const inFlightRef = useRef<Set<number>>(new Set());
    const requestIdRef = useRef(0);
    const fetchPageRef = useRef(fetchPage);
    fetchPageRef.current = fetchPage;

    useEffect(() => {
      const handle = window.setTimeout(() => setDebouncedSearch(searchValue.trim()), 200);
      return () => window.clearTimeout(handle);
    }, [searchValue]);

    const resetPaging = useCallback(() => {
      requestIdRef.current += 1;
      inFlightRef.current = new Set();
      pageCacheRef.current = new Map();
      setPageIndex(0);
      setLoadedPages(createBrowseLoadedPages(0));
      setPageCache(new Map());
      setTotalCount(0);
      setReady(false);
      setError(null);
    }, []);

    const ensurePageLoaded = useCallback(
      async (targetPage: number, requestId: number) => {
        if (targetPage < 0) {
          return;
        }
        if (requestId !== requestIdRef.current) {
          return;
        }
        if (pageCacheRef.current.has(targetPage)) {
          setLoadedPages((previous) => loadBrowsePage(previous, targetPage));
          setReady(true);
          return;
        }
        if (inFlightRef.current.has(targetPage)) {
          return;
        }

        inFlightRef.current.add(targetPage);
        setLoadingPage(true);
        try {
          const result = await fetchPageRef.current({
            pageIndex: targetPage,
            pageSize,
            search: debouncedSearch,
            status: statusFilter,
            sort,
          });
          if (requestId !== requestIdRef.current) {
            return;
          }
          setTotalCount(result.totalCount);
          const next = withCachedRemotePage(
            pageCacheRef.current,
            targetPage,
            result.items,
            pagingMode,
          );
          pageCacheRef.current = next;
          setPageCache(next);
          setLoadedPages((previous) => {
            let updated = loadBrowsePage(previous, targetPage);
            if (updated.size !== next.size) {
              updated = new Set([...updated].filter((page) => next.has(page)));
              if (!updated.has(targetPage) && next.has(targetPage)) {
                updated.add(targetPage);
              }
            }
            return updated;
          });
          setReady(true);
          setError(null);
        } catch (cause) {
          if (requestId !== requestIdRef.current) {
            return;
          }
          if (cause instanceof DOMException && cause.name === "AbortError") {
            return;
          }
          setError(
            cause instanceof Error ? cause.message : t("browse.failedLoadPage"),
          );
          setReady(true);
        } finally {
          inFlightRef.current.delete(targetPage);
          if (requestId === requestIdRef.current) {
            setLoadingPage(false);
          }
        }
      },
      [debouncedSearch, pageSize, pagingMode, sort, statusFilter, t],
    );

    const sortToken = sort ? `${sort.columnId}:${sort.direction}` : "";
    const filterToken = `${filterKey}|${debouncedSearch}|${statusFilter}|${pageSize}|${pagingMode}|${sortToken}`;
    const filterTokenRef = useRef("");

    useEffect(() => {
      const filtersChanged = filterTokenRef.current !== filterToken;
      filterTokenRef.current = filterToken;

      if (filtersChanged) {
        resetPaging();
        void ensurePageLoaded(0, requestIdRef.current);
        return;
      }

      void ensurePageLoaded(pageIndex, requestIdRef.current);
    }, [ensurePageLoaded, filterToken, pageIndex, resetPaging]);

    useEffect(() => {
      if (pagingMode !== "lazy" && pagingMode !== "scroll") {
        return;
      }
      setLoadedPages((previous) => loadBrowsePage(previous, pageIndex));
    }, [pageIndex, pagingMode]);

    const visibleRows = useMemo(() => {
      if (pagingMode === "scroll") {
        const pages = [...loadedPages].sort((a, b) => a - b);
        return pages.flatMap((page) => pageCache.get(page) ?? []);
      }
      return pageCache.get(pageIndex) ?? [];
    }, [loadedPages, pageCache, pageIndex, pagingMode]);

    const cachedRows = useMemo(() => {
      const pages = [...pageCache.keys()].sort((a, b) => a - b);
      return pages.flatMap((page) => pageCache.get(page) ?? []);
    }, [pageCache]);

    const derivedStatusOptions = useMemo(() => {
      if (!getStatusValue) {
        return [] as BrowseFilterOption[];
      }
      if (statusOptions?.length) {
        return statusOptions;
      }
      const values = new Set<string>();
      for (const row of cachedRows) {
        values.add(normalizeStatusValue(getStatusValue(row)));
      }
      return [...values]
        .sort((a, b) =>
          statusLabel(a, noneLabel).localeCompare(statusLabel(b, noneLabel)),
        )
        .map((value) => ({ value, label: statusLabel(value, noneLabel) }));
    }, [cachedRows, getStatusValue, noneLabel, statusOptions]);

    const browseFilters = useMemo(() => {
      const next: BrowseFilterConfig[] = [];
      if (getStatusValue) {
        next.push({
          id: "browse-status-filter",
          label: t("common.status"),
          value: statusFilter,
          onChange: setStatusFilter,
          options: [
            { value: "", label: t("browse.allStatuses") },
            ...derivedStatusOptions,
          ],
        });
      }
      next.push(...filters);
      return next;
    }, [derivedStatusOptions, filters, getStatusValue, statusFilter]);

    const fetchAllMatchingRows = useCallback(async (): Promise<{ rows: T[]; total: number }> => {
      const exportPageSize = 100;
      const rows: T[] = [];
      let total = totalCount;
      let index = 0;

      while (rows.length < exportRowCap) {
        const result = await fetchPageRef.current({
          pageIndex: index,
          pageSize: exportPageSize,
          search: debouncedSearch,
          status: statusFilter,
          sort,
        });
        total = result.totalCount;
        if (result.items.length === 0) {
          break;
        }
        rows.push(...result.items);
        if (rows.length >= total || result.items.length < exportPageSize) {
          break;
        }
        index += 1;
      }

      return {
        rows: rows.slice(0, exportRowCap),
        total,
      };
    }, [debouncedSearch, exportRowCap, sort, statusFilter, totalCount]);

    const onExportToExcel = useCallback(async () => {
      if (exporting || totalCount === 0) {
        return;
      }
      setExporting(true);
      try {
        const { rows, total } = await fetchAllMatchingRows();
        const capped = rows.length < total;
        await exportToExcel({
          filename: exportFilename.endsWith(".xlsx")
            ? exportFilename
            : `${exportFilename}.xlsx`,
          title: capped
            ? `${exportTitle} (first ${rows.length} of ${total})`
            : exportTitle,
          timestamp: new Date().toISOString(),
          columns: exportColumns,
          data: rows.map(toExportRow),
        });
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : t("browse.exportFailed"));
      } finally {
        setExporting(false);
      }
    }, [
      exportColumns,
      exportFilename,
      exportTitle,
      exporting,
      fetchAllMatchingRows,
      t,
      toExportRow,
      totalCount,
    ]);

    const pageCount = getBrowsePageCount(totalCount, pageSize);
    const nextScrollPage = getNextBrowsePageToLoad(loadedPages, pageCount);
    const activeViewMode = viewMode === "calendar" ? "table" : viewMode;
    const sortControls: DataTableSortControls = {
      sort,
      onSortChange: setSort,
    };

    const content = (
      <>
        <BrowseListControls
          heading={resolvedHeading}
          showHeading={showHeading}
          viewMode={activeViewMode}
          onViewModeChange={(next: BrowseViewMode) => {
            if (next === "calendar") {
              onRequestCalendarView?.();
              return;
            }
            setViewMode(next);
          }}
          allowCalendarView={allowCalendarView}
          searchValue={searchValue}
          searchPlaceholder={resolvedSearchPlaceholder}
          onSearchChange={setSearchValue}
          filters={browseFilters}
          i18n={i18n}
          onExportToExcel={() => void onExportToExcel()}
          exportLabel={
            exporting ? t("browse.exporting") : t("browse.exportExcel")
          }
          exportDisabled={totalCount === 0 || exporting}
          customControls={customControls}
          paging={{
            mode: pagingMode,
            pageSize,
            pageSizeOptions,
            pageIndex,
            totalCount,
            loadedPages: pagingMode === "pages" ? undefined : loadedPages,
            onPageIndexChange: setPageIndex,
            onPageSizeChange: (next: number) => {
              setPageSize(next);
              setPageIndex(0);
              setLoadedPages(createBrowseLoadedPages(0));
              setPageCache(new Map());
            },
          }}
        />

        {filtersExtra}

        <p className="section-meta">
          {exporting
            ? t("browse.exportingRows")
            : loadingPage
              ? t("browse.loadingPage")
              : t("browse.showingRemote", {
                  visible: formatNumber(visibleRows.length),
                  total: formatNumber(totalCount),
                })}
          {statusFilter
            ? ` · status=${statusLabel(statusFilter, noneLabel)}`
            : ""}
          {sort ? ` · sort=${sort.columnId}:${sort.direction}` : ""}
          {filters
            .filter((filter) => filter.value && filter.value !== "__custom__")
            .map((filter) => ` · ${filter.label.toLowerCase()}=${filter.value}`)
            .join("")}
        </p>

        {error ? (
          <EmptyState message={error} />
        ) : !ready || loadingPage ? (
          <EmptyState message={t("common.loading")} />
        ) : totalCount === 0 ? (
          <EmptyState
            message={
              debouncedSearch || statusFilter
                ? resolvedEmptyMessage
                : resolvedEmptySourceMessage
            }
          />
        ) : activeViewMode === "grid" ? (
          <div className="analysis-browse-grid">{renderGrid(visibleRows)}</div>
        ) : (
          <TablePanel>{renderTable(visibleRows, sortControls)}</TablePanel>
        )}

        {pagingMode === "scroll" && totalCount > 0 ? (
          <BrowseScrollSentinel
            enabled={nextScrollPage !== null && !loadingPage}
            loadKey={`${[...loadedPages].sort((a, b) => a - b).join(",")}:${nextScrollPage ?? "done"}`}
            onLoadMore={() => {
              if (nextScrollPage === null) {
                return;
              }
              setPageIndex(nextScrollPage);
              void ensurePageLoaded(nextScrollPage, requestIdRef.current);
            }}
          />
        ) : null}
      </>
    );

    if (embedded) {
      return <div className="browse-list-block">{content}</div>;
    }

    return <section className="page-section">{content}</section>;
  };
}
