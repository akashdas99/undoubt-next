"use client";
import { Editor } from "@tiptap/react";
import { useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Italic,
  List,
  ListOrdered,
  Strikethrough,
} from "lucide-react";
import { Toggle } from "@workspace/ui/components/toggle";
import EditorImageButton from "./editorImageButton";

type EditorToolBarProps = {
  editor: Editor | null;
};

export default function EditorToolBar({ editor }: EditorToolBarProps) {
  const [uploadError, setUploadError] = useState<string | null>(null);
  if (!editor) return null;

  const Options = [
    {
      label: "Bold",
      icon: <Bold className="size-md" />,
      onClick: () => editor.chain().focus().toggleBold().run(),
      pressed: editor.isActive("bold"),
    },
    {
      label: "Italic",
      icon: <Italic className="size-md" />,
      onClick: () => editor.chain().focus().toggleItalic().run(),
      pressed: editor.isActive("italic"),
    },
    {
      label: "Strikethrough",
      icon: <Strikethrough className="size-md" />,
      onClick: () => editor.chain().focus().toggleStrike().run(),
      pressed: editor.isActive("strike"),
    },
    {
      label: "Align left",
      icon: <AlignLeft className="size-md" />,
      onClick: () => editor.chain().focus().setTextAlign("left").run(),
      pressed: editor.isActive({ textAlign: "left" }),
    },
    {
      label: "Align center",
      icon: <AlignCenter className="size-md" />,
      onClick: () => editor.chain().focus().setTextAlign("center").run(),
      pressed: editor.isActive({ textAlign: "center" }),
    },
    {
      label: "Align right",
      icon: <AlignRight className="size-md" />,
      onClick: () => editor.chain().focus().setTextAlign("right").run(),
      pressed: editor.isActive({ textAlign: "right" }),
    },
    {
      label: "Bulleted list",
      icon: <List className="size-md" />,
      onClick: () => editor.chain().focus().toggleBulletList().run(),
      pressed: editor.isActive("bulletList"),
    },
    {
      label: "Numbered list",
      icon: <ListOrdered className="size-md" />,
      onClick: () => editor.chain().focus().toggleOrderedList().run(),
      pressed: editor.isActive("orderedList"),
    },
    {
      label: "Code block",
      icon: <Code className="size-md" />,
      onClick: () => editor.chain().focus().toggleCodeBlock().run(),
      pressed: editor.isActive("codeBlock"),
    },
  ];

  return (
    <div className="mb-xxs">
      <div className="sticky top-2xl z-50 w-full max-w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-full border border-field-border bg-input/50 text-foreground">
        <div className="flex w-max flex-nowrap items-center gap-xxs p-xs">
          {Options.map((option) => (
            <Toggle
              key={option.label}
              aria-label={option.label}
              size="sm"
              pressed={option.pressed}
              onPressedChange={option.onClick}
              className="size-xl min-w-xl shrink-0 p-0"
            >
              {option.icon}
            </Toggle>
          ))}
          <EditorImageButton editor={editor} onErrorAction={setUploadError} />
        </div>
      </div>
      {uploadError ? (
        <p role="alert" className="px-sm pt-xxs text-sm text-destructive">
          {uploadError}
        </p>
      ) : null}
    </div>
  );
}
