import { EditorContextProvider } from "./useEditorContext";
import { EditorPage } from "./components/editor/EditorPage";

function App() {
  return (
    <EditorContextProvider>
      <main className="flex h-full w-full flex-col gap-4 bg-zinc-100 px-3 py-4 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
        <EditorPage />
      </main>
    </EditorContextProvider>
  );
}

export default App;
