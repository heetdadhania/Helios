import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import {
  AlertCircle,
  Database,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { ExportButton } from '@/components/client/ExportButton';
import { RevenueTrendChart } from '@/components/dashboard/RevenueTrendChart';
import { TopProductsWidget } from '@/components/dashboard/TopProductsWidget';
import { LateDeliveryWidget } from '@/components/dashboard/LateDeliveryWidget';
import { DiscountProfitWidget } from '@/components/dashboard/DiscountProfitWidget';
import { ShippingModeWidget } from '@/components/dashboard/ShippingModeWidget';
import { dashboardService } from '@/services/dashboardService';
import { DashboardData } from '@/types/dashboard';
import { formatDateAsOf } from '@/utils/formatters';
import { ContactSupportButton } from '@/components/client/ContactSupportButton';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

// Lazy-loaded analytical widgets to ensure initial dashboard bundle and warm load time remain optimal
const CategoryRevenueWidget = React.lazy(() => import('@/components/dashboard/CategoryRevenueWidget'));
const CustomerSegmentWidget = React.lazy(() => import('@/components/dashboard/CustomerSegmentWidget'));
const MonthlyRevenueWidget = React.lazy(() => import('@/components/dashboard/MonthlyRevenueWidget'));

const ChartCardSkeleton: React.FC = () => (
  <div className="p-5 rounded-lg bg-card border border-border animate-pulse">
    <div className="h-4 w-44 bg-secondary rounded-sm mb-2" />
    <div className="h-3 w-60 bg-secondary/70 rounded-sm mb-5" />
    <div className="h-64 w-full bg-secondary/50 rounded-md" />
  </div>
);

interface WidgetLoadingStates {
  revenueTrend: boolean;
  topProducts: boolean;
  lateDeliveryRisk: boolean;
  discountVsProfit: boolean;
  shippingModes: boolean;
  revenueByCategory: boolean;
  revenueBySegment: boolean;
  monthlyRevenue: boolean;
}

export const Dashboard: React.FC = () => {
  const { user } = useAuth();

  const [days, setDays] = useState<number>(30);
  const [data, setData] = useState<DashboardData>({
    revenueTrend: null,
    topProducts: null,
    lateDeliveryRisk: null,
    discountVsProfit: null,
    shippingModes: null,
    uploadStatus: null,
    revenueByCategory: null,
    revenueBySegment: null,
    monthlyRevenue: null,
  });

  // Granular per-widget loading states so skeletons render immediately
  // and resolve progressively as each chart's data arrives
  const [loadingStates, setLoadingStates] = useState<WidgetLoadingStates>({
    revenueTrend: true,
    topProducts: true,
    lateDeliveryRisk: true,
    discountVsProfit: true,
    shippingModes: true,
    revenueByCategory: true,
    revenueBySegment: true,
    monthlyRevenue: true,
  });
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Request race-condition guard ref to prevent out-of-order state updates
  const currentRequestIdRef = useRef<number>(0);

  // Parallel data fetching across initial 5 Gold dashboard endpoints,
  // followed sequentially by the 3 new analytical charts to preserve fast warm load times.
  const loadDashboardData = useCallback(async (lookbackDays: number, isBackground: boolean = false) => {
    const requestId = ++currentRequestIdRef.current;

    if (isBackground) {
      setIsRefreshing(true);
    } else {
      // Immediate skeleton display for all widgets
      setLoadingStates({
        revenueTrend: true,
        topProducts: true,
        lateDeliveryRisk: true,
        discountVsProfit: true,
        shippingModes: true,
        revenueByCategory: true,
        revenueBySegment: true,
        monthlyRevenue: true,
      });
    }
    setError(null);

    // Fire the initial 5 dashboard chart requests and upload status in parallel
    const pTrend = dashboardService.getRevenueTrend(lookbackDays)
      .then((res) => {
        if (currentRequestIdRef.current === requestId) {
          setData((prev) => ({ ...prev, revenueTrend: res }));
          setLoadingStates((prev) => ({ ...prev, revenueTrend: false }));
        }
      })
      .catch(() => {
        if (currentRequestIdRef.current === requestId) {
          setLoadingStates((prev) => ({ ...prev, revenueTrend: false }));
        }
      });

    const pProducts = dashboardService.getTopProducts(10, lookbackDays)
      .then((res) => {
        if (currentRequestIdRef.current === requestId) {
          setData((prev) => ({ ...prev, topProducts: res }));
          setLoadingStates((prev) => ({ ...prev, topProducts: false }));
        }
      })
      .catch(() => {
        if (currentRequestIdRef.current === requestId) {
          setLoadingStates((prev) => ({ ...prev, topProducts: false }));
        }
      });

    const pLate = dashboardService.getLateDeliveryRisk(lookbackDays)
      .then((res) => {
        if (currentRequestIdRef.current === requestId) {
          setData((prev) => ({ ...prev, lateDeliveryRisk: res }));
          setLoadingStates((prev) => ({ ...prev, lateDeliveryRisk: false }));
        }
      })
      .catch(() => {
        if (currentRequestIdRef.current === requestId) {
          setLoadingStates((prev) => ({ ...prev, lateDeliveryRisk: false }));
        }
      });

    const pDiscount = dashboardService.getDiscountVsProfit(lookbackDays)
      .then((res) => {
        if (currentRequestIdRef.current === requestId) {
          setData((prev) => ({ ...prev, discountVsProfit: res }));
          setLoadingStates((prev) => ({ ...prev, discountVsProfit: false }));
        }
      })
      .catch(() => {
        if (currentRequestIdRef.current === requestId) {
          setLoadingStates((prev) => ({ ...prev, discountVsProfit: false }));
        }
      });

    const pShipping = dashboardService.getShippingModeComparison(lookbackDays)
      .then((res) => {
        if (currentRequestIdRef.current === requestId) {
          setData((prev) => ({ ...prev, shippingModes: res }));
          setLoadingStates((prev) => ({ ...prev, shippingModes: false }));
        }
      })
      .catch(() => {
        if (currentRequestIdRef.current === requestId) {
          setLoadingStates((prev) => ({ ...prev, shippingModes: false }));
        }
      });

    const pStatus = dashboardService.getLatestUploadStatus()
      .then((res) => {
        if (currentRequestIdRef.current === requestId) {
          setData((prev) => ({ ...prev, uploadStatus: res }));
        }
      })
      .catch(() => {});

    try {
      // Await initial 5 charts
      await Promise.allSettled([pTrend, pProducts, pLate, pDiscount, pShipping, pStatus]);

      // Sequentially load the 3 new charts after initial 5
      if (currentRequestIdRef.current === requestId) {
        const pCategory = dashboardService.getRevenueByCategory(lookbackDays)
          .then((res) => {
            if (currentRequestIdRef.current === requestId) {
              setData((prev) => ({ ...prev, revenueByCategory: res }));
              setLoadingStates((prev) => ({ ...prev, revenueByCategory: false }));
            }
          })
          .catch(() => {
            if (currentRequestIdRef.current === requestId) {
              setLoadingStates((prev) => ({ ...prev, revenueByCategory: false }));
            }
          });

        const pSegment = dashboardService.getRevenueBySegment(lookbackDays)
          .then((res) => {
            if (currentRequestIdRef.current === requestId) {
              setData((prev) => ({ ...prev, revenueBySegment: res }));
              setLoadingStates((prev) => ({ ...prev, revenueBySegment: false }));
            }
          })
          .catch(() => {
            if (currentRequestIdRef.current === requestId) {
              setLoadingStates((prev) => ({ ...prev, revenueBySegment: false }));
            }
          });

        const pMonthly = dashboardService.getMonthlyRevenue(lookbackDays)
          .then((res) => {
            if (currentRequestIdRef.current === requestId) {
              setData((prev) => ({ ...prev, monthlyRevenue: res }));
              setLoadingStates((prev) => ({ ...prev, monthlyRevenue: false }));
            }
          })
          .catch(() => {
            if (currentRequestIdRef.current === requestId) {
              setLoadingStates((prev) => ({ ...prev, monthlyRevenue: false }));
            }
          });

        await Promise.allSettled([pCategory, pSegment, pMonthly]);
      }
    } catch (err: any) {
      if (currentRequestIdRef.current === requestId) {
        setError(err.message || 'Failed to load dashboard telemetry.');
      }
    } finally {
      if (currentRequestIdRef.current === requestId) {
        setIsRefreshing(false);
      }
    }
  }, []);

  // Fetch only when days filter changes; immune to unrelated state changes
  useEffect(() => {
    loadDashboardData(days, false);
  }, [days, loadDashboardData]);

  // Stable callback for lookback days selection so RevenueTrendChart memoization is preserved
  const handleDaysChange = useCallback((newDays: number) => {
    setDays(newDays);
  }, []);

  const isAnyLoading = useMemo(() => {
    return Object.values(loadingStates).some(Boolean);
  }, [loadingStates]);

  // Read data_as_of from the responses
  const dataAsOf = useMemo(() => {
    return (
      data.revenueTrend?.data_as_of ??
      data.topProducts?.data_as_of ??
      data.lateDeliveryRisk?.data_as_of ??
      data.discountVsProfit?.data_as_of ??
      data.shippingModes?.data_as_of ??
      data.revenueByCategory?.data_as_of ??
      data.revenueBySegment?.data_as_of ??
      data.monthlyRevenue?.data_as_of ??
      null
    );
  }, [data]);

  const formattedDataAsOf = useMemo(() => formatDateAsOf(dataAsOf), [dataAsOf]);

  // Determine if tenant has any data yet
  const hasAnyData = useMemo(() => {
    const hasTrend = (data.revenueTrend?.points || []).length > 0;
    const hasProducts = (data.topProducts?.products || []).length > 0;
    const hasShipments = (data.lateDeliveryRisk?.total_shipments || 0) > 0;
    const hasBands = (data.discountVsProfit?.bands || []).length > 0;
    const hasCategories = (data.revenueByCategory?.categories || []).length > 0;
    const hasSegments = (data.revenueBySegment?.segments || []).length > 0;
    const hasMonths = (data.monthlyRevenue?.months || []).length > 0;
    return hasTrend || hasProducts || hasShipments || hasBands || hasCategories || hasSegments || hasMonths;
  }, [data]);

  // Simplified status formatting (never exposes pipeline internals)
  const renderSimplifiedStatusBadge = () => {
    const statusObj = data.uploadStatus;
    if (!statusObj) return null;

    const normStatus = (statusObj.stage || statusObj.status || '').toLowerCase();

    if (normStatus.includes('fail') || normStatus.includes('error')) {
      return (
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20"
          title={statusObj.status}
        >
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Status: Action Required — Check file</span>
        </span>
      );
    }

    if (normStatus.includes('process') || normStatus.includes('sync')) {
      return (
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-accent/10 text-accent border border-accent/20"
          title={statusObj.status}
        >
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Status: Synchronizing Data...</span>
        </span>
      );
    }

    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-success/10 text-success border border-success/20"
        title="All source data is up to date"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-success" />
        <span>Status: Ready</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Action Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Store Performance &amp; Analytics
            </h2>
            {renderSimplifiedStatusBadge()}
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <p className="text-xs text-muted-foreground">
              Gold-layer dimensional metrics scoped to <strong className="text-foreground font-medium">{user?.name || 'Your Store'}</strong>. Updated automatically with live ingestion.
            </p>
            {formattedDataAsOf && (
              <>
                <span className="text-muted-foreground text-xs">•</span>
                <span className="text-xs text-muted-foreground font-medium">
                  Data as of {formattedDataAsOf}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Action Controls: Refresh + Export */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={() => loadDashboardData(days, true)}
            disabled={isAnyLoading || isRefreshing}
            className="h-8 inline-flex items-center gap-1.5 px-3 text-xs font-medium rounded-md bg-card border border-border text-foreground hover:bg-secondary transition-colors disabled:opacity-50"
            title="Refresh dashboard metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-accent' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>

          {/* Export Feature Dropdown */}
          <ExportButton defaultReportType="full_dashboard" />
        </div>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="p-3.5 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => loadDashboardData(days, false)}
            className="font-semibold underline ml-4 hover:opacity-80"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State Banner (if data_as_of is null or tenant has no data) */}
      {!isAnyLoading && (dataAsOf === null || !hasAnyData) && (
        <div className="p-8 rounded-lg border border-dashed border-border bg-card text-center space-y-3">
          <div className="w-11 h-11 mx-auto rounded-lg bg-accent/10 flex items-center justify-center text-accent">
            <Database className="w-5 h-5" />
          </div>
          <div className="max-w-md mx-auto">
            <h3 className="text-sm font-semibold text-foreground">
              No data yet for this organization.
            </h3>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
              Your organization does not have any processed sales or order records yet. Your assigned operations team will upload and process data batches for you.
            </p>
          </div>
          <div className="pt-1 flex justify-center">
            <ContactSupportButton variant="button" />
          </div>
        </div>
      )}

      {/* DASHBOARD LAYOUT */}
      <div className="space-y-6">
        {/* ROW 1: Revenue Trend (Full Width) with Export button nearby */}
        <ErrorBoundary sectionName="Daily Revenue Trend">
          <RevenueTrendChart
            data={data.revenueTrend}
            isLoading={loadingStates.revenueTrend}
            selectedDays={days}
            onDaysChange={handleDaysChange}
          />
        </ErrorBoundary>

        {/* ROW 2: Top Products (50%) | Late Delivery Risk (50%) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ErrorBoundary sectionName="Top Performing Products">
            <TopProductsWidget
              data={data.topProducts}
              isLoading={loadingStates.topProducts}
            />
          </ErrorBoundary>
          <ErrorBoundary sectionName="Late Delivery SLA Risk">
            <LateDeliveryWidget
              data={data.lateDeliveryRisk}
              isLoading={loadingStates.lateDeliveryRisk}
            />
          </ErrorBoundary>
        </div>

        {/* ROW 3: Discount vs Profit (50%) | Shipping Mode Comparison (50%) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ErrorBoundary sectionName="Discount vs Profit Elasticity">
            <DiscountProfitWidget
              data={data.discountVsProfit}
              isLoading={loadingStates.discountVsProfit}
            />
          </ErrorBoundary>
          <ErrorBoundary sectionName="Shipping Mode Comparison">
            <ShippingModeWidget
              data={data.shippingModes}
              isLoading={loadingStates.shippingModes}
            />
          </ErrorBoundary>
        </div>

        {/* ROW 4: Revenue by Category (50%) | Revenue by Customer Segment (50%) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ErrorBoundary sectionName="Revenue by Category">
            <React.Suspense fallback={<ChartCardSkeleton />}>
              <CategoryRevenueWidget
                data={data.revenueByCategory}
                isLoading={loadingStates.revenueByCategory}
              />
            </React.Suspense>
          </ErrorBoundary>
          <ErrorBoundary sectionName="Revenue by Customer Segment">
            <React.Suspense fallback={<ChartCardSkeleton />}>
              <CustomerSegmentWidget
                data={data.revenueBySegment}
                isLoading={loadingStates.revenueBySegment}
              />
            </React.Suspense>
          </ErrorBoundary>
        </div>

        {/* ROW 5: Month-over-Month Revenue (Full Width) */}
        <ErrorBoundary sectionName="Month-over-Month Revenue">
          <React.Suspense fallback={<ChartCardSkeleton />}>
            <MonthlyRevenueWidget
              data={data.monthlyRevenue}
              isLoading={loadingStates.monthlyRevenue}
            />
          </React.Suspense>
        </ErrorBoundary>
      </div>
    </div>
  );
};

export default Dashboard;
