import { useEffect, useRef, useState } from "react";

// Ananya's email (settled 2 Nov): on the ID card back and in the Contact folder.
export const EMAIL = "ananyabhatt2000@gmail.com";

// Copies text; copied is true for 2s afterwards, for the "Copied!" toast.
export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const done = await writeClipboard(text);
    if (!done) return;
    setCopied(false);
    requestAnimationFrame(() => setCopied(true)); // show again even if already showing
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };
  return { copied, copy };
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers: copy from a hidden text box
    const box = document.createElement("textarea");
    box.value = text;
    box.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(box);
    box.select();
    const ok = document.execCommand("copy");
    box.remove();
    return ok;
  }
}
