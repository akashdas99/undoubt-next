"use client";

import useTiptapEditor, { editorHtml } from "./useTiptapEditor";
import { EditorContent } from "@tiptap/react";
import { useEffect, useRef } from "react";
import "./editor.module.css";
import EditorToolBar from "./editorToolbar";

type EditorProps = {
  content: string;
  onChange: (e: string) => void;
  className?: string;
  id?: string;
  labelledBy?: string;
  onBlur?: () => void;
  inputRef?: (element: { focus: () => void }) => void;
};

const Editor = ({
  className,
  content,
  onChange,
  id,
  labelledBy,
  onBlur,
  inputRef,
}: EditorProps) => {
  const editor = useTiptapEditor({
    content,
    className,
    onChange,
    id,
    labelledBy,
    onBlur,
  });
  const seenContentRef = useRef(content);

  useEffect(() => {
    if (!editor) return;
    const current = editorHtml(editor);
    if (content === current) {
      seenContentRef.current = content;
      return;
    }
    // Same prop as last time: this run is an editor update (image insert),
    // not an external change such as form.reset().
    if (content === seenContentRef.current) return;
    seenContentRef.current = content;
    editor.commands.setContent(content, { emitUpdate: false });
  }, [editor, content]);

  useEffect(() => {
    if (!editor) return;
    inputRef?.({ focus: () => editor.commands.focus() });
  }, [editor, inputRef]);

  return (
    <>
      <EditorToolBar editor={editor} />
      <EditorContent editor={editor} />
    </>
  );
};

export default Editor;
