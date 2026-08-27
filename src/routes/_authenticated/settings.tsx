import { createFileRoute } from "@tanstack/react-router";
import { PageIntro, Panel, Field, inputCls, btn } from "@/components/erp/ui";
import { actions, resetDemo, useErp } from "@/lib/erp-store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Mandapam ERP" },
      { name: "description", content: "Configure business details, GST percentage, currency and default discounts." },
      { property: "og:title", content: "Settings — Mandapam ERP" },
      { property: "og:description", content: "Business and billing configuration." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const s = useErp();
  const st = s.settings;

  return (
    <div className="space-y-5">
      <PageIntro title="Settings" subtitle="Business profile and billing defaults" />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Business profile">
          <div className="space-y-3">
            <Field label="Business name">
              <input
                className={inputCls}
                defaultValue={st.business}
                onBlur={(e) => actions.saveSettings({ business: e.target.value })}
              />
            </Field>
            <Field label="Address">
              <input
                className={inputCls}
                defaultValue={st.address}
                onBlur={(e) => actions.saveSettings({ address: e.target.value })}
              />
            </Field>
            <Field label="Phone">
              <input
                className={inputCls}
                defaultValue={st.phone}
                onBlur={(e) => actions.saveSettings({ phone: e.target.value })}
              />
            </Field>
            <Field label="GSTIN">
              <input
                className={inputCls}
                defaultValue={st.gstin}
                onBlur={(e) => actions.saveSettings({ gstin: e.target.value })}
              />
            </Field>
          </div>
        </Panel>

        <Panel title="Billing defaults">
          <div className="space-y-3">
            <Field label="GST %">
              <input
                type="number"
                className={inputCls}
                defaultValue={st.gstPercent}
                onBlur={(e) => actions.saveSettings({ gstPercent: Number(e.target.value) })}
              />
            </Field>
            <Field label="Default discount %">
              <input
                type="number"
                className={inputCls}
                defaultValue={st.defaultDiscount}
                onBlur={(e) => actions.saveSettings({ defaultDiscount: Number(e.target.value) })}
              />
            </Field>
            <button
              onClick={() => {
                resetDemo();
                toast.success("Demo data restored");
              }}
              className={cn(btn.ghost, "w-full")}
            >
              Reset demo data
            </button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
