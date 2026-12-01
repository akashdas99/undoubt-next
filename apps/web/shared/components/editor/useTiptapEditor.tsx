import { EDITOR_IMAGE_MIN_PX } from "@/shared/config/constants";
import { cn } from "@/shared/lib/utils";
import Image from "@tiptap/extension-image";
import { BulletList } from "@tiptap/extension-list";
import Heading from "@tiptap/extension-heading";
import TextAlign from "@tiptap/extension-text-align";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

export function editorHtml(editor: {
  getText: () => string;
  getHTML: () => string;
}) {
  const html = editor.getHTML();
  return editor.getText().trim() || html.includes("<img") ? html : "";
}
type EditorProps = {
  className?: string;
  onChange?: (text: string) => void;
  content: string;
  editable?: boolean;
};
const useTiptapEditor = ({
  className,
  onChange,
  content,
  editable,
}: EditorProps) =>
  useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: {
          HTMLAttributes: {
            class: "bg-foreground p-xs text-white",
          },
        },
        orderedList: {
          HTMLAttributes: {
            class: "ml-sm list-decimal",
          },
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Heading.configure({
        levels: [1, 2, 3],
      }),

      BulletList.configure({
        HTMLAttributes: {
          class: "ml-sm list-disc",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "h-auto max-w-full rounded-sm",
        },
        resize: {
          enabled: true,
          directions: ["top-left", "top-right", "bottom-left", "bottom-right"],
          minWidth: EDITOR_IMAGE_MIN_PX,
          minHeight: EDITOR_IMAGE_MIN_PX,
          alwaysPreserveAspectRatio: true,
        },
      }),
    ],
    content: content,
    editorProps: {
      attributes: {
        class: cn(
          "min-h-[calc(var(--spacing-3xl)*4)] w-full rounded-4xl border border-field-border bg-input/50 p-xl text-sm leading-normal transition-[color,box-shadow,background-color] outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/30",
          className
        ),
      },
    },
    immediatelyRender: false,
    editable: editable,
    onUpdate: ({ editor }) => {
      if (onChange) onChange(editorHtml(editor));
    },
  });

export default useTiptapEditor;
