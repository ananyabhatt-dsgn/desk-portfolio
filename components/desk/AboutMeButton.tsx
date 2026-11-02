import PillButton from "./PillButton";

// "About me" control (master doc Open decisions item 12): a circle with an up arrow that
// grows from its centre into the "about me" pill. A click looks up at the notice board.
export default function AboutMeButton({ onClick }: { onClick: () => void }) {
  return <PillButton label="about me" name="About me" arrow="up" onClick={onClick} />;
}
