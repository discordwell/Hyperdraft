// The page a run is planned on, in the frame: a page of its own beside the game's (packages/wiki/src/plan/).

export const Plan = () => (
  <div className="wk-planned">
    <iframe
      data-wiki-page="plan"
      title="Plan a run"
      src="plan.html?in"
      // It lies on the wiki's own ground.
      onLoad={(e) => e.currentTarget.contentDocument?.body.style.setProperty("--pl-paper", getComputedStyle(e.currentTarget).getPropertyValue("--w-leaf"))}
    />
  </div>
);
