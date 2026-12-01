import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { Calendar, ChevronRight } from "lucide-react";
import { customerPath } from "@/routes/customerPath";
import { greetingForHour } from "@/features/customer";
import { FOCUS_RING } from "@/components/customer/focusRing";
import clsx from "clsx";

interface GreetingSectionProps {
  firstName: string;
  isNewCustomer: boolean;
}

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Greeting and name on the left, with "Book a Service" button on the right.
 * Matches HomeCareX customer dashboard header design.
 */
export default function GreetingSection({ firstName }: GreetingSectionProps) {
  return (
    <section aria-labelledby="dashboard-greeting" className="px-1 text-ink md:px-2">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="hero-rise" style={step(0)}>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D9DCF7] bg-white py-1 pl-2.5 pr-3.5 text-xs font-semibold text-ink shadow-xs">
              <span aria-hidden="true" className="hero-live-dot relative h-2 w-2 rounded-full bg-emerald-500 text-emerald-500" />
              {greetingForHour(new Date().getHours())}
            </span>
          </div>
          <h1 id="dashboard-greeting" className="hero-rise mt-3 max-w-3xl text-[27px] font-bold leading-[1.15] tracking-tight md:text-[40px]" style={step(1)}>
            Welcome, {firstName}
          </h1>
          <p className="hero-rise mt-2 text-sm text-muted md:text-[15px]" style={step(2)}>
            Trusted professionals at your door. Transparent prices, no surprises.
          </p>
        </div>

        {/* Book a Service button on the right side */}
        <div className="hero-rise shrink-0" style={step(2)}>
          <Link
            to={customerPath("/services")}
            className={clsx(
              "inline-flex items-center gap-2.5 rounded-2xl bg-brand px-5 py-3 text-sm font-semibold text-white shadow-xs transition-all duration-200 hover:bg-[#3730A3] hover:shadow-md active:scale-95",
              FOCUS_RING
            )}
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>Book a Service</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
