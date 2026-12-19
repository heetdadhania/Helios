import React from 'react';
import { Outlet } from 'react-router-dom';
import { HeliosLogo } from '@/components/HeliosLogo';
import { ThemeToggle } from '@/components/ThemeToggle';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-background text-foreground relative">
      <div className="absolute top-5 right-5 z-20">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-4xl min-h-[540px] rounded-xl overflow-hidden border border-border flex flex-col md:flex-row bg-card">
        {/* Left Context Panel */}
        <div className="md:w-5/12 p-8 lg:p-10 flex flex-col justify-between bg-sidebar text-sidebar-foreground border-b md:border-b-0 md:border-r border-sidebar-border">
          <div>
            <HeliosLogo size={28} showWordmark={true} />

            <div className="mt-8">
              <span className="text-[11px] font-semibold tracking-wider uppercase text-accent">
                Enterprise Data Warehouse
              </span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight leading-snug text-foreground">
                Multi-organization analytics and pipeline governance.
              </h2>
              <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
                Structured ingestion, human-in-the-loop schema review, and Databricks-backed dimensional analytics in Indian Rupees.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-sidebar-border space-y-3">
            <div className="flex items-start gap-2.5 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
              <div>
                <span className="font-medium text-foreground">Medallion Architecture</span>
                <p className="text-muted-foreground text-[11px] mt-0.5">
                  Automated Bronze landing, Silver standardization, and Gold star schemas.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-success mt-1.5 shrink-0" />
              <div>
                <span className="font-medium text-foreground">Tenant-Isolated Portals</span>
                <p className="text-muted-foreground text-[11px] mt-0.5">
                  Role-scoped access for Organization Owners, Operations, and Administrators.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:w-7/12 p-8 lg:p-10 flex flex-col justify-center bg-card text-card-foreground">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
