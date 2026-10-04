const illustrations = {
  Mobitron: {
    name: "connected-workbench",
    description: "Interactive Mobitron workbench with devices, repair tools, and a business kit",
    hint: "Explore the workbench",
  },
  Shop: {
    name: "device-showroom",
    description: "Interactive display of a laptop, tablet, and phone",
    hint: "Lift a device",
  },
  Services: {
    name: "repair-bench",
    description: "Interactive repair bench with a phone and precision tool drawer",
    hint: "Reveal the tools",
  },
  Business: {
    name: "business-kit",
    description: "Interactive equipment case with a tablet, phone, and router",
    hint: "Explore the kit",
  },
  About: {
    name: "connected-workbench",
    description: "Interactive Mobitron workbench with devices, repair tools, and a business kit",
    hint: "Explore the workbench",
  },
  Contact: {
    name: "message-tray",
    description: "Interactive phone and envelopes in a message tray",
    hint: "Explore the messages",
  },
} as const;

export function PublicHairlineFigure({
  path,
  presentation = "tab",
}: {
  path: keyof typeof illustrations;
  presentation?: "tab" | "inline" | "hero";
}) {
  const illustration = illustrations[path];
  const heroFigures = {
    Mobitron: "device-workbench",
    Shop: "device-workbench",
    Services: "repair-workstation",
    Business: "business-dispatch",
    About: "device-workbench",
    Contact: "message-tray",
  } as const;
  const figureName = presentation === "hero" ? heroFigures[path] : illustration.name;
  const figureQuery = presentation === "hero"
    ? `?surface=hero${path === "Shop" ? "&layout=shop" : ""}`
    : "?theme=light";

  return (
    <div className={`mobitron-tab-media mobitron-hairline-media${presentation === "inline" ? " is-inline" : presentation === "hero" ? " is-hero" : ""}`}>
      <iframe
        src={`/mobitron/figures/${figureName}.html${figureQuery}`}
        title={illustration.description}
        className="mobitron-hairline-frame"
        sandbox="allow-scripts"
        loading={presentation === "hero" ? "eager" : "lazy"}
        referrerPolicy="no-referrer"
      />
      {presentation !== "hero" && <span className="mobitron-tab-media-caption">
        {path}
        <span>{illustration.hint}</span>
      </span>}
    </div>
  );
}
