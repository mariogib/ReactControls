import { useEffect, useMemo, useState, type ReactNode } from "react";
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
  sliceBrowsePage,
} from "./createBrowseListControls.js";
import {
  sortBrowseRows,
  type BrowseSortValue,
  type DataTableSortControls,
  type DataTableSortState,
} from "./createDataTable.js";
import { exportToExcel, type ExcelColumn } from "../utils/excelExport.js";
import { getDefaultI18n, type I18nApi } from "../i18n/index.js";

export const STATUS_FILTER_NONE = "__none__";

export type AnalysisDetailBrowseDeps = {
  BrowseListControls: (props: any) => ReactNode;
  BrowseScrollSentinel: (props: any) => ReactNode;
  TablePanel: (props: { children: ReactNode }) => ReactNode;
  EmptyState: (props: { message: string }) => ReactNode;
  formatNumber: (value: number) => string;
};

export type AnalysisDetailBrowseProps<T> = {
  heading?: string;
  showHeading?: boolean;
  searchPlaceholder?: string;
  rows: T[];
  getSearchText: (row: T) => string;
  getStatusValue?: (row: T) => string;
  statusOptions?: BrowseFilterOption[];
  exportFilename: string;
  exportTitle: string;
  exportColumns: ExcelColumn[];
  toExportRow: (row: T) => Record<string, unknown>;
  /**
   * Render the table body/shell for the current page.
   * Second argument exposes controlled sort state for sortable DataTable headers.
   * Sort is applied to the full filtered list before lazy/pages/scroll slicing.
   */
  renderTable: (rows: T[], sortControls: DataTableSortControls) => ReactNode;
  renderGrid: (rows: T[]) => ReactNode;
  /** Required for in-memory column sorting when headers are sortable. */
  getSortValue?: (row: T, columnId: string) => BrowseSortValue;
  emptyMessage?: string;
  emptySourceMessage?: string;
  embedded?: boolean;
  filters?: BrowseFilterConfig[];
  filterRow?: (row: T) => boolean;
  filtersExtra?: ReactNode;
  enablePaging?: boolean;
  pagingMode?: BrowsePagingMode;
  pageSize?: number;
  pageSizeOptions?: number[];
  /** Locale + translator. Defaults to English package catalog. */
  i18n?: I18nApi;
};

function normalizeStatusValue(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? "";
  return trimmed || STATUS_FILTER_NONE;
}

function statusLabel(value: string, noneLabel: string): string {
  return value === STATUS_FILTER_NONE ? noneLabel : value;
}

function sortToken(sort: DataTableSortState): string {
  return sort ? `${sort.columnId}:${sort.direction}` : "";
}

export function createAnalysisDetailBrowse(deps: AnalysisDetailBrowseDeps) {
  const {
    BrowseListControls,
    BrowseScrollSentinel,
    TablePanel,
    EmptyState,
    formatNumber,
  } = deps;

  return function AnalysisDetailBrowse<T>({
    heading,
    showHeading = true,
    searchPlaceholder,
    rows,
    getSearchText,
    getStatusValue,
    statusOptions,
    exportFilename,
    exportTitle,
    exportColumns,
    toExportRow,
    renderTable,
    renderGrid,
    getSortValue,
    emptyMessage,
    emptySourceMessage,
    embedded = false,
    filters = [],
    filterRow,
    filtersExtra,
    enablePaging = true,
    pagingMode = "pages",
    pageSize: initialPageSize = 25,
    pageSizeOptions = [10, 25, 50, 100],
    i18n = getDefaultI18n(),
  }: AnalysisDetailBrowseProps<T>) {
    const { t } = i18n;
    const resolvedHeading = heading ?? t("browse.detailHeading");
    const resolvedSearchPlaceholder =
      searchPlaceholder ?? t("browse.searchDetail");
    const resolvedEmptyMessage = emptyMessage ?? t("browse.emptyFiltered");
    const resolvedEmptySourceMessage =
      emptySourceMessage ?? t("browse.emptySource");
    const noneLabel = t("browse.statusNone");
    const [viewMode, setViewMode] = useState<BrowseViewMode>("table");
    const [searchValue, setSearchValue] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [sort, setSort] = useState<DataTableSortState>(null);
    const [pageIndex, setPageIndex] = useState(0);
    const [pageSize, setPageSize] = useState(initialPageSize);
    const [loadedPages, setLoadedPages] = useState(() => createBrowseLoadedPages(0));

    const derivedStatusOptions = useMemo(() => {
      if (!getStatusValue) {
        return [] as BrowseFilterOption[];
      }
      if (statusOptions?.length) {
        return statusOptions;
      }
      const values = new Set<string>();
      for (const row of rows) {
        values.add(normalizeStatusValue(getStatusValue(row)));
      }
      return [...values]
        .sort((a, b) =>
          statusLabel(a, noneLabel).localeCompare(statusLabel(b, noneLabel)),
        )
        .map((value) => ({ value, label: statusLabel(value, noneLabel) }));
    }, [getStatusValue, noneLabel, rows, statusOptions]);

    const filteredRows = useMemo(() => {
      const query = searchValue.trim().toLowerCase();
      return rows.filter((row) => {
        if (filterRow && !filterRow(row)) {
          return false;
        }
        if (getStatusValue && statusFilter) {
          if (normalizeStatusValue(getStatusValue(row)) !== statusFilter) {
            return false;
          }
        }
        if (!query) {
          return true;
        }
        return getSearchText(row).toLowerCase().includes(query);
      });
    }, [filterRow, getSearchText, getStatusValue, rows, searchValue, statusFilter]);

    const sortedRows = useMemo(() => {
      if (!getSortValue || !sort) {
        return filteredRows;
      }
      return sortBrowseRows(filteredRows, sort, getSortValue);
    }, [filteredRows, getSortValue, sort]);

    useEffect(() => {
      setPageIndex(0);
      setLoadedPages(createBrowseLoadedPages(0));
    }, [searchValue, statusFilter, pagingMode, pageSize, sort]);

    useEffect(() => {
      if (!enablePaging || pagingMode === "pages") {
        return;
      }
      setLoadedPages((previous) => loadBrowsePage(previous, pageIndex));
    }, [enablePaging, pageIndex, pagingMode]);

    const pagedRows = useMemo(() => {
      if (!enablePaging) {
        return sortedRows;
      }
      return sliceBrowsePage(sortedRows, {
        mode: pagingMode,
        pageIndex,
        pageSize,
        loadedPages: pagingMode === "pages" ? undefined : loadedPages,
      });
    }, [enablePaging, loadedPages, pageIndex, pageSize, pagingMode, sortedRows]);

    const activeViewMode = viewMode === "calendar" ? "table" : viewMode;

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
    }, [derivedStatusOptions, filters, getStatusValue, statusFilter, t]);

    const pageCount = getBrowsePageCount(sortedRows.length, pageSize);
    const nextScrollPage = getNextBrowsePageToLoad(loadedPages, pageCount);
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
              setViewMode("table");
              return;
            }
            setViewMode(next);
          }}
          allowCalendarView={false}
          searchValue={searchValue}
          searchPlaceholder={resolvedSearchPlaceholder}
          onSearchChange={setSearchValue}
          filters={browseFilters}
          i18n={i18n}
          onExportToExcel={() =>
            void exportToExcel({
              filename: exportFilename.endsWith(".xlsx")
                ? exportFilename
                : `${exportFilename}.xlsx`,
              title: exportTitle,
              timestamp: new Date().toISOString(),
              columns: exportColumns,
              data: sortedRows.map(toExportRow),
            })
          }
          exportDisabled={sortedRows.length === 0}
          paging={
            enablePaging
              ? {
                  mode: pagingMode,
                  pageSize,
                  pageSizeOptions,
                  pageIndex,
                  totalCount: sortedRows.length,
                  loadedPages: pagingMode === "pages" ? undefined : loadedPages,
                  onPageIndexChange: setPageIndex,
                  onPageSizeChange: (next: number) => {
                    setPageSize(next);
                    setPageIndex(0);
                    setLoadedPages(createBrowseLoadedPages(0));
                  },
                }
              : null
          }
        />

        {filtersExtra}

        <p className="section-meta">
          {enablePaging
            ? t("browse.showingPaged", {
                visible: formatNumber(pagedRows.length),
                matched: formatNumber(sortedRows.length),
                total: formatNumber(rows.length),
              })
            : t("browse.showingMatched", {
                matched: formatNumber(sortedRows.length),
                total: formatNumber(rows.length),
              })}
          {statusFilter
            ? ` · status=${statusLabel(statusFilter, noneLabel)}`
            : ""}
          {sort ? ` · sort=${sortToken(sort)}` : ""}
          {filters
            .filter((filter) => filter.value && filter.value !== "__custom__")
            .map((filter) => ` · ${filter.label.toLowerCase()}=${filter.value}`)
            .join("")}
        </p>

        {rows.length === 0 ? (
          <EmptyState message={resolvedEmptySourceMessage} />
        ) : sortedRows.length === 0 ? (
          <EmptyState message={resolvedEmptyMessage} />
        ) : activeViewMode === "grid" ? (
          <div className="analysis-browse-grid">{renderGrid(pagedRows)}</div>
        ) : (
          <TablePanel>{renderTable(pagedRows, sortControls)}</TablePanel>
        )}

        {enablePaging && pagingMode === "scroll" && sortedRows.length > 0 ? (
          <BrowseScrollSentinel
            enabled={nextScrollPage !== null}
            loadKey={`${[...loadedPages].sort((a, b) => a - b).join(",")}:${nextScrollPage ?? "done"}`}
            onLoadMore={() => {
              if (nextScrollPage === null) {
                return;
              }
              setLoadedPages((previous) => loadBrowsePage(previous, nextScrollPage));
              setPageIndex(nextScrollPage);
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
