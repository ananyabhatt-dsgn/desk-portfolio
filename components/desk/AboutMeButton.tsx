import PillButton from "./PillButton";

// "About me" control (master doc Open decisions item 12): a circle with an up arrow that
// grows from its centre into the "about me" pill (on the phone, pinned top left, it grows
// to the right). A click looks up at the notice board.
// Labelled at rest on every screen (design audit, 15 Nov): it is the only way to the notice
// board, and a bare arrow in a circle didn't say where it goes.
export default function AboutMeButton({ onClick }: { onClick: () => void }) {
  return <PillButton label="about me" name="About me" arrow="up" anchorPhone="start" labelled onClick={onClick} />;
}
