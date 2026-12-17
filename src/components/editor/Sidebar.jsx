export default function Sidebar({
  tabs,
  activeTab,
  setActiveTab,
  onDetailsClick,
  onEventsClick,
  onCoupleClick,
  onRsvpClick,
  onCountdownClick,
}) {
  const handleTabClick = (tabId) => {
    setActiveTab(tabId);

    if (tabId === "details") {
      onDetailsClick?.();
    }
    if (tabId === "events") {
      onEventsClick?.();
    }

    if (tabId === "coupleMessage") {
      onCoupleClick?.();
    }

    if (tabId === "rsvp") {
      onRsvpClick?.();
    }

    if (tabId === "countdown") {
      onCountdownClick?.();
    }
  };

  return (
    <div className="w-24 bg-[#861E1D] px-3 py-[clamp(0.25rem,2vh,1.5rem)] text-white lg:h-full">
      <div className="flex flex-col gap-y-[clamp(0.125rem,1.2vh,0.75rem)] text-center lg:h-full lg:justify-evenly">
        {tabs?.map((tab) => {
          const Icon = tab.icon;

          return (
            <div key={tab.id} className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => handleTabClick(tab.id)}
                className={`flex h-[clamp(1.75rem,6vh,3rem)] w-[clamp(1.75rem,6vh,3rem)] items-center justify-center rounded-xl transition cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-white text-[#861E1D] shadow-sm border-l-2 border-amber-300"
                    : "text-white hover:bg-white/10"
                }`}
              >
                <Icon className="text-[clamp(1rem,3vh,1.5rem)]" />
              </button>

              <span className="mt-[clamp(0.1rem,0.5vh,0.5rem)] text-[clamp(0.45rem,1.3vh,0.625rem)] leading-tight uppercase tracking-[0.1em] text-white font-georgia">
                {tab.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
