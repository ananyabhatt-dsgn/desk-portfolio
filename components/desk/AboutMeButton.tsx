import PillButton from "./PillButton";

// "About me" control (master doc Open decisions item 12): a circle with an up arrow that
// grows from its centre into the "about me" pill (on the phone, pinned top left, it grows
// to the right). A click looks up at the notice board.
export default function AboutMeButton({ onClick }: { onClick: () => void }) {
  return <PillButton label="about me" name="About me" arrow="up" anchorPhone="start" onClick={onClick} />;
}
