"use client";

import useTiptapEditor, { editorHtml } from "./useTiptapEditor";
import { EditorContent } from "@tiptap/react";
import { useEffect, useRef } from "react";
import "./editor.module.css";
import EditorToolBar from "./editorToolbar";

type EditorProps = {
  content: string;
  onChangeAction: (e: string) => void;
  className?: string;
  id?: string;
  labelledBy?: string;
  onBlurAction?: () => void;
  inputRefAction?: (element: { focus: () => void }) => void;
};

const Editor = ({
  className,
  content,
  onChangeAction,
  id,
  labelledBy,
  onBlurAction,
  inputRefAction,
}: EditorProps) => {
  const editor = useTiptapEditor({
    content,
    className,
    onChange: onChangeAction,
    id,
    labelledBy,
    onBlur: onBlurAction,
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
    inputRefAction?.({ focus: () => editor.commands.focus() });
  }, [editor, inputRefAction]);

  return (
    <>
      <EditorToolBar editor={editor} />
      <EditorContent editor={editor} />
    </>
  );
};

export default Editor;
