import PillButton from "./PillButton";

// "About me" control (master doc Open decisions item 12): a circle with an up arrow that
// grows from its centre into the "about me" pill. Moving to the notice board on click
// comes in Step 9.
export default function AboutMeButton() {
  return <PillButton label="about me" name="About me" arrow="up" />;
}
