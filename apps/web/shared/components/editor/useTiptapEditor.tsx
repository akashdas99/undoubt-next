import { EDITOR_IMAGE_MIN_PX } from "@/shared/config/constants";
import { cn } from "@workspace/ui/lib/utils";
import Image from "@tiptap/extension-image";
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
  id?: string;
  labelledBy?: string;
  onBlur?: () => void;
};
const useTiptapEditor = ({
  className,
  onChange,
  content,
  editable,
  id,
  labelledBy,
  onBlur,
}: EditorProps) =>
  useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
        bulletList: {
          HTMLAttributes: {
            class: "ml-sm list-disc",
          },
        },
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
        ...(id && { id }),
        ...(labelledBy && {
          role: "textbox",
          "aria-multiline": "true",
          "aria-labelledby": labelledBy,
        }),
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
    onBlur: () => onBlur?.(),
  });

export default useTiptapEditor;
