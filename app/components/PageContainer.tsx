import React from "react";

export interface PageContainerProps {
  /** Page main title */
  title?: React.ReactNode;
  /** Subtitle, description or date underneath the title */
  subtitle?: React.ReactNode;
  /** Optional badge or tag displayed next to the title */
  badge?: React.ReactNode;
  /** Action buttons or controls placed on the right side of the header */
  actions?: React.ReactNode;
  /** Additional controls or filters placed below title/actions (e.g. tabs, search bars) */
  controls?: React.ReactNode;
  /** Page content */
  children: React.ReactNode;
  /** Optional custom max-width for the container (defaults to 'max-w-7xl') */
  maxWidth?: string;
  /** Optional custom outer container className */
  className?: string;
  /** Optional custom inner content container className */
  innerClassName?: string;
}

/**
 * PageContainer is a lightweight Server Component template that ensures
 * unified margin, padding, background, page title size, and responsive layout across all pages.
 */
export default function PageContainer({
  title,
  subtitle,
  badge,
  actions,
  controls,
  children,
  maxWidth = "max-w-7xl",
  className = "",
  innerClassName = "",
}: PageContainerProps) {
  const hasHeader = Boolean(title || subtitle || actions || badge);

  return (
    <div
      className={`min-h-screen bg-slate-50/60 px-4 py-5 sm:px-6 lg:px-8 text-slate-800 ${className}`}
    >
      <div className={`mx-auto w-full ${maxWidth} ${innerClassName}`}>
        {hasHeader && (
          <header className="mb-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {title && (
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 truncate">
                      {title}
                    </h1>
                  )}
                  {badge && <div className="shrink-0">{badge}</div>}
                </div>
                {subtitle && (
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-500">
                    {subtitle}
                  </p>
                )}
              </div>

              {actions && (
                <div className="flex shrink-0 items-center gap-2">
                  {actions}
                </div>
              )}
            </div>

            {controls && <div className="mt-4">{controls}</div>}
          </header>
        )}

        {children}
      </div>
    </div>
  );
}
