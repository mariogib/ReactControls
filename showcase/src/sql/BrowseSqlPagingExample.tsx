import React from "react";
import {
  createBrowseListControls,
  createBrowseLoadedPages,
  createBrowseScrollSentinel,
  createDataTable,
  createStatusBadge,
  getBrowsePageCount,
  getNextBrowsePageToLoad,
  loadBrowsePage,
  type BrowsePagingMode,
  type DataTableSortState,
} from "@lunarq/frontend-shared";
import {
  BROWSE_SQL_PAGE_QUERY,
  countBrowseSqlRows,
  fetchBrowseSqlPage,
  formatMoney,
  type BrowseSqlQueryMeta,
  type OrderLineRow,
} from "./browseSqlPagingDb";
import {
  resolveShowcaseCurrency,
  resolveShowcaseFormatLocale,
  useShowcaseI18n,
} from "../i18n";

const BrowseListControls = createBrowseListControls(React);
const BrowseScrollSentinel = createBrowseScrollSentinel(React);
const DataTable = createDataTable(React);
const StatusBadge = createStatusBadge(React);

type PageCache = Map<number, OrderLineRow[]>;

type TranslateFn = ReturnType<typeof useShowcaseI18n>["t"];

function getSqlTableHeaders(t: TranslateFn) {
  return [
    { id: "orderId", header: t("helpex.sql.col.order"), sortable: true },
    { id: "customerName", header: t("helpex.sql.col.customer"), sortable: true },
    { id: "regionName", header: t("helpex.field.region"), sortable: true },
    { id: "productName", header: t("helpex.sql.col.product"), sortable: true },
    { id: "qty", header: t("helpex.sql.col.qty"), sortable: true },
    { id: "lineTotal", header: t("helpex.sql.col.total"), sortable: true },
    { id: "orderStatus", header: t("browse.col.status"), sortable: true },
  ];
}

/**
 * Showcase: SQLite (sql.js) large joined query with load-once page cache.
 * A page runs `OFFSET`/`LIMIT` only the first time it is displayed for the
 * current filter + sort. Changing sort clears the cache and re-queries.
 */
export function BrowseSqlPagingExample() {
  const i18n = useShowcaseI18n();
  const { t } = i18n;
  const moneyOptions = {
    locale: resolveShowcaseFormatLocale(i18n.locale),
    currency: resolveShowcaseCurrency(i18n.locale),
  };
  const tRef = React.useRef(t);
  tRef.current = t;
  const [ready, setReady] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [viewMode, setViewMode] = React.useState<"table" | "grid" | "calendar">("table");
  const [searchValue, setSearchValue] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [sort, setSort] = React.useState<DataTableSortState>(null);
  const [pageIndex, setPageIndex] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(25);
  const [pagingMode, setPagingMode] = React.useState<BrowsePagingMode>("lazy");
  const [loadedPages, setLoadedPages] = React.useState(() => createBrowseLoadedPages(0));
  const [pageCache, setPageCache] = React.useState<PageCache>(() => new Map());
  const [totalCount, setTotalCount] = React.useState(0);
  const [loadingPage, setLoadingPage] = React.useState(false);
  const [lastMeta, setLastMeta] = React.useState<BrowseSqlQueryMeta | null>(null);
  const [queryLog, setQueryLog] = React.useState<string[]>([]);

  const pageCacheRef = React.useRef(pageCache);
  pageCacheRef.current = pageCache;
  const inFlightRef = React.useRef<Set<number>>(new Set());
  const requestIdRef = React.useRef(0);

  React.useEffect(() => {
    const handle = window.setTimeout(() => setDebouncedSearch(searchValue.trim()), 200);
    return () => window.clearTimeout(handle);
  }, [searchValue]);

  const resetPaging = React.useCallback(() => {
    requestIdRef.current += 1;
    inFlightRef.current = new Set();
    // Clear the ref immediately so ensurePageLoaded cannot reuse a stale page
    // from the previous filter/sort before React commits setPageCache.
    pageCacheRef.current = new Map();
    setPageIndex(0);
    setLoadedPages(createBrowseLoadedPages(0));
    setPageCache(new Map());
  }, []);

  const filterSortToken = `${debouncedSearch}|${statusFilter}|${pageSize}|${pagingMode}|${
    sort ? `${sort.columnId}:${sort.direction}` : ""
  }`;
  const filterSortTokenRef = React.useRef(filterSortToken);

  React.useEffect(() => {
    let cancelled = false;
    const requestId = requestIdRef.current;
    void (async () => {
      try {
        const count = await countBrowseSqlRows(debouncedSearch, statusFilter);
        if (cancelled || requestId !== requestIdRef.current) {
          return;
        }
        setTotalCount(count.totalCount);
        setLastMeta(count.meta);
        setQueryLog((previous) =>
          [`COUNT(*) = ${count.totalCount} · ${count.meta.elapsedMs}ms`, ...previous].slice(0, 8),
        );
        setReady(true);
        setError(null);
      } catch (cause) {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : tRef.current("helpex.sql.errorOpen"));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, statusFilter]);

  const ensurePageLoaded = React.useCallback(
    async (targetPage: number, requestId: number) => {
      if (targetPage < 0) {
        return;
      }
      if (requestId !== requestIdRef.current) {
        return;
      }
      if (pageCacheRef.current.has(targetPage)) {
        setLoadedPages((previous) => loadBrowsePage(previous, targetPage));
        return;
      }
      if (inFlightRef.current.has(targetPage)) {
        return;
      }

      inFlightRef.current.add(targetPage);
      setLoadingPage(true);
      try {
        const result = await fetchBrowseSqlPage(
          targetPage,
          pageSize,
          debouncedSearch,
          statusFilter,
          sort,
        );
        if (requestId !== requestIdRef.current) {
          return;
        }
        const next = new Map(pageCacheRef.current);
        next.set(targetPage, result.rows);
        pageCacheRef.current = next;
        setPageCache(next);
        setLoadedPages((previous) => loadBrowsePage(previous, targetPage));
        setLastMeta(result.meta);
        const sortLabel = sort ? `${sort.columnId} ${sort.direction}` : "default";
        setQueryLog((previous) =>
          [
            `SELECT page ${targetPage + 1} · sort=${sortLabel} · OFFSET ${targetPage * pageSize} LIMIT ${pageSize} · ${result.meta.rowCount} rows · ${result.meta.elapsedMs}ms`,
            ...previous,
          ].slice(0, 8),
        );
      } catch (cause) {
        if (requestId === requestIdRef.current) {
          setError(cause instanceof Error ? cause.message : tRef.current("helpex.sql.errorPage"));
        }
      } finally {
        inFlightRef.current.delete(targetPage);
        if (requestId === requestIdRef.current) {
          setLoadingPage(false);
        }
      }
    },
    [debouncedSearch, pageSize, sort, statusFilter],
  );

  React.useEffect(() => {
    if (!ready) {
      return;
    }
    const filtersChanged = filterSortTokenRef.current !== filterSortToken;
    filterSortTokenRef.current = filterSortToken;
    if (filtersChanged) {
      resetPaging();
      void ensurePageLoaded(0, requestIdRef.current);
      return;
    }
    void ensurePageLoaded(pageIndex, requestIdRef.current);
  }, [ensurePageLoaded, filterSortToken, pageIndex, ready, resetPaging]);

  const pageCount = getBrowsePageCount(totalCount, pageSize);
  const nextScrollPage = getNextBrowsePageToLoad(loadedPages, pageCount);

  const visibleRows = React.useMemo(() => {
    if (pagingMode === "scroll") {
      const rows: OrderLineRow[] = [];
      for (const index of [...loadedPages].sort((a, b) => a - b)) {
        const pageRows = pageCache.get(index);
        if (pageRows) {
          rows.push(...pageRows);
        }
      }
      return rows;
    }
    return pageCache.get(pageIndex) ?? [];
  }, [loadedPages, pageCache, pageIndex, pagingMode]);

  if (error) {
    return (
      <div className="showcase-browse-surface">
        <p className="showcase-browse-meta">{t("helpex.sql.failed", { error })}</p>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="showcase-browse-surface">
        <p className="showcase-browse-meta">
          {t("helpex.sql.seeding")}
        </p>
      </div>
    );
  }

  return (
    <div className="showcase-browse-surface showcase-sql-paging">
      <BrowseListControls
        heading={t("helpex.sql.heading")}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        allowCalendarView={false}
        searchValue={searchValue}
        searchPlaceholder={t("helpex.sql.search")}
        onSearchChange={setSearchValue}
        onExportToExcel={() => undefined}
        filters={[
          {
            id: "sql-paging-mode",
            label: t("helpex.browse.pagingMode"),
            value: pagingMode,
            onChange: (value) => {
              setPagingMode(
                value === "scroll" ? "scroll" : value === "pages" ? "pages" : "lazy",
              );
            },
            options: [
              { value: "lazy", label: t("helpex.sql.mode.lazy") },
              { value: "pages", label: t("helpex.sql.mode.pages") },
              { value: "scroll", label: t("helpex.sql.mode.scroll") },
            ],
          },
          {
            id: "sql-status-filter",
            label: t("helpex.sql.orderStatus"),
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: "", label: t("browse.allStatuses") },
              { value: "open", label: t("helpex.sql.status.open") },
              { value: "paid", label: t("helpex.sql.status.paid") },
              { value: "shipped", label: t("helpex.sql.status.shipped") },
              { value: "cancelled", label: t("helpex.sql.status.cancelled") },
            ],
          },
        ]}
        paging={{
          mode: pagingMode,
          pageSize,
          pageSizeOptions: [10, 25, 50],
          pageIndex,
          totalCount,
          loadedPages: pagingMode === "pages" ? undefined : loadedPages,
          onPageIndexChange: (next) => {
            setPageIndex(next);
          },
          onPageSizeChange: setPageSize,
        }}
      />

      <p className="showcase-browse-meta">
        {t("helpex.sql.meta", {
          state: loadingPage ? t("helpex.sql.querying") : t("helpex.sql.ready"),
          count: totalCount.toLocaleString(),
          loaded: [...loadedPages].sort((a, b) => a - b).join(", "),
          cached: pageCache.size,
          total: pageCount,
        })}
        {sort
          ? ` · ${t("helpex.browse.sort", { column: sort.columnId, direction: sort.direction })}`
          : ""}
        . {t("helpex.sql.metaHint")}
      </p>

      <div className="showcase-sql-log" aria-label={t("helpex.sql.logAria")}>
        <strong>{t("helpex.sql.logTitle")}</strong>
        <ul>
          {queryLog.length === 0 ? <li>{t("helpex.sql.noQueries")}</li> : null}
          {queryLog.map((entry) => (
            <li key={entry}>{entry}</li>
          ))}
        </ul>
        <pre className="showcase-sql-pre">
          {lastMeta
            ? `${lastMeta.sql}

-- params: ${JSON.stringify(lastMeta.params)}
-- ${lastMeta.elapsedMs}ms · ${lastMeta.rowCount} row(s)`
            : BROWSE_SQL_PAGE_QUERY}
        </pre>
      </div>

      {viewMode === "grid" ? (
        <div className="showcase-browse-grid-preview">
          {visibleRows.map((row) => (
            <div key={row.lineId} className="showcase-browse-tile">
              <strong>
                #{row.orderId} · {row.productName}
              </strong>
              <span>
                {row.customerName} · {row.regionName}
              </span>
              <StatusBadge status={row.orderStatus} />
              <span>{formatMoney(row.lineTotal, moneyOptions)}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="browse-table-wrap">
          <DataTable
            shellClassName="browse-table-shell"
            className="browse-table"
            headers={getSqlTableHeaders(t)}
            sort={sort}
            onSortChange={setSort}
          >
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={7}>{loadingPage ? t("browse.loadingPage") : t("browse.noRows")}</td>
              </tr>
            ) : (
              visibleRows.map((row) => (
                <tr key={row.lineId}>
                  <td className="browse-table-primary">#{row.orderId}</td>
                  <td>{row.customerName}</td>
                  <td>{row.regionName}</td>
                  <td>
                    {row.sku} · {row.productName}
                  </td>
                  <td>{row.qty}</td>
                  <td>{formatMoney(row.lineTotal, moneyOptions)}</td>
                  <td>
                    <StatusBadge status={row.orderStatus} />
                  </td>
                </tr>
              ))
            )}
          </DataTable>
        </div>
      )}

      {pagingMode === "scroll" ? (
        <BrowseScrollSentinel
          enabled={nextScrollPage !== null && !loadingPage}
          loadKey={`${[...loadedPages].sort((a, b) => a - b).join(",")}:${nextScrollPage ?? "done"}`}
          onLoadMore={() => {
            if (nextScrollPage === null) {
              return;
            }
            setPageIndex(nextScrollPage);
            setLoadedPages((previous) => loadBrowsePage(previous, nextScrollPage));
            void ensurePageLoaded(nextScrollPage, requestIdRef.current);
          }}
        />
      ) : null}
    </div>
  );
}
