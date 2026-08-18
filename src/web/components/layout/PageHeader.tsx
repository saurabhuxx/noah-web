import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "../ui/Button";

export interface Crumb {
  label: string;
  to?: string;
}

/** Breadcrumb trail — a desktop wayfinding affordance the mobile app had no
 *  room for, and the accessible replacement for its back-chevron chains. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol className="crumbs" style={{ margin: 0 }}>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="row" style={{ gap: "var(--sp-1)" }}>
              {item.to && !last ? (
                <Link to={item.to}>{item.label}</Link>
              ) : (
                <span aria-current={last ? "page" : undefined}>{item.label}</span>
              )}
              {!last && (
                <ChevronRight size={13} className="crumbs__sep" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

interface PageHeaderProps {
  title: string;
  subtitle?: React.ReactNode;
  crumbs?: Crumb[];
  actions?: React.ReactNode;
  /** Shows a Back control. Prefer `backTo` so the target is a real link. */
  backTo?: string;
  backLabel?: string;
  /** Overrides the document title; defaults to `${title} · Noah`. */
  documentTitle?: string;
}

/**
 * Standard page chrome. Also owns the document title, which is what tells
 * screen-reader and tab-switching users where they are after a client-side
 * navigation.
 */
export function PageHeader({
  title,
  subtitle,
  crumbs,
  actions,
  backTo,
  backLabel = "Back",
  documentTitle,
}: PageHeaderProps) {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = documentTitle ?? `${title} · Noah`;
  }, [title, documentTitle]);

  return (
    <>
      {crumbs && crumbs.length > 0 && <Breadcrumbs items={crumbs} />}

      <div className="page-head">
        {backTo !== undefined && (
          <Button
            variant="secondary"
            size="sm"
            icon={<ChevronLeft size={16} />}
            onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
          >
            {backLabel}
          </Button>
        )}

        <div className="page-head__text">
          <h1 className="page-head__title">{title}</h1>
          {subtitle && <p className="page-head__sub">{subtitle}</p>}
        </div>

        {actions && <div className="page-head__actions">{actions}</div>}
      </div>
    </>
  );
}

/** Sets the document title on pages that render their own bespoke header. */
export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Noah`;
  }, [title]);
}
