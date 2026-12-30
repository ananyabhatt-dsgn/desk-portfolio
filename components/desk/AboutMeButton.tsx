import PillButton from "./PillButton";

// "About me" control (master doc Open decisions item 12): a circle with an up arrow that
// grows from its centre into the "about me" pill (on the phone, pinned top left, it grows
// to the right). A click looks up at the notice board.
// First-visit cue (16 Nov, Ananya): as the desk finishes settling it opens into the pill
// once on its own, then closes back to the arrow, so the arrow's meaning is learnt without
// a label at rest. (Labelled at rest was tried on 15 Nov and reverted: the hover reveal is
// part of the fun, and the board is about her as a person, not essential viewing.)
export default function AboutMeButton({ onClick, onIntent, cue = false }: { onClick: () => void; onIntent?: () => void; cue?: boolean }) {
  return <PillButton label="about me" name="About me" arrow="up" anchorPhone="start" cue={cue} onIntent={onIntent} onClick={onClick} />;
}
