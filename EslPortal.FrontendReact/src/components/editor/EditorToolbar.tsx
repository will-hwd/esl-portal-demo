import { useEditorContext } from "../../useEditorContext";

export function EditorToolbar() {
  const {
    undo,
    redo,
    copySelection,
    pasteClipboard,
    copyJsonToClipboard,
    pasteJsonFromClipboard,
    canUndo,
    canRedo,
  } = useEditorContext();

  return (
    <header className="flex flex-wrap items-center gap-2 border-b border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900">
      <span className="mr-2 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
        ESL Label Designer
      </span>
      <button
        type="button"
        disabled={!canUndo}
        onClick={undo}
        className="rounded border border-zinc-300 bg-white px-2 py-1 text-xs font-medium disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-950"
      >
        Undo
      </button>
      <button
        type="button"
        disabled={!canRedo}
        onClick={redo}
        className="rounded border border-zinc-300 bg-white px-2 py-1 text-xs font-medium disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-950"
      >
        Redo
      </button>
      <button
        type="button"
        onClick={copySelection}
        className="rounded border border-zinc-300 bg-white px-2 py-1 text-xs font-medium dark:border-zinc-600 dark:bg-zinc-950"
      >
        Copy
      </button>
      <button
        type="button"
        onClick={pasteClipboard}
        className="rounded border border-zinc-300 bg-white px-2 py-1 text-xs font-medium dark:border-zinc-600 dark:bg-zinc-950"
      >
        Paste
      </button>
      <button
        type="button"
        onClick={() => void copyJsonToClipboard()}
        className="rounded border border-indigo-300 bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-100"
      >
        Copy JSON state
      </button>
      <button
        type="button"
        onClick={() => void pasteJsonFromClipboard()}
        className="rounded border border-indigo-300 bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-100"
      >
        Paste JSON state
      </button>
      <span className="ml-auto hidden text-xs text-zinc-500 sm:inline">
        Ctrl+Z / Ctrl+Y · Ctrl+C / Ctrl+V · Del · Arrows (Shift = 10px)
      </span>
    </header>
  );
}
