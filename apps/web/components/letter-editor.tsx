"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Underline,
  Undo2
} from "lucide-react";
import type { Editor, JSONContent } from "@tiptap/core";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    link: false
  }),
  TextAlign.configure({
    types: ["heading", "paragraph"],
    alignments: ["right", "center", "left", "justify"],
    defaultAlignment: "right"
  }),
  Placeholder.configure({ placeholder: "متن نامه را اینجا بنویسید..." })
];

type EditorToolbarButtonProps = {
  editor: Editor | null;
  label: string;
  active?: boolean;
  onActivate: (editor: Editor) => void;
  children: ReactNode;
};

function EditorToolbarButton({ editor, label, active = false, onActivate, children }: EditorToolbarButtonProps) {
  return (
    <button
      type="button"
      className={`letter-editor-tool${active ? " letter-editor-tool-active" : ""}`}
      aria-label={label}
      aria-pressed={active}
      title={label}
      disabled={!editor || !editor.isEditable}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => editor && onActivate(editor)}
    >
      {children}
    </button>
  );
}

export function LetterEditor({ onChange }: { onChange: (content: JSONContent) => void }) {
  const editor = useEditor({
    extensions,
    content: { type: "doc", content: [{ type: "paragraph" }] },
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "letter-rich-content",
        dir: "rtl",
        lang: "fa",
        "aria-label": "متن نامه"
      }
    },
    onUpdate: ({ editor: currentEditor }) => onChange(currentEditor.getJSON())
  });

  return (
    <div className="letter-editor">
      <div className="letter-editor-toolbar" role="toolbar" aria-label="ابزارهای ویرایش متن نامه" dir="rtl">
        <div className="letter-editor-tool-group">
          <EditorToolbarButton editor={editor} label="پررنگ" active={editor?.isActive("bold")} onActivate={(current) => current.chain().focus().toggleBold().run()}><Bold size={15} /></EditorToolbarButton>
          <EditorToolbarButton editor={editor} label="ایتالیک" active={editor?.isActive("italic")} onActivate={(current) => current.chain().focus().toggleItalic().run()}><Italic size={15} /></EditorToolbarButton>
          <EditorToolbarButton editor={editor} label="زیرخط" active={editor?.isActive("underline")} onActivate={(current) => current.chain().focus().toggleUnderline().run()}><Underline size={15} /></EditorToolbarButton>
          <EditorToolbarButton editor={editor} label="عنوان فرعی" active={editor?.isActive("heading", { level: 2 })} onActivate={(current) => current.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 size={15} /></EditorToolbarButton>
        </div>
        <span className="letter-editor-toolbar-divider" aria-hidden="true" />
        <div className="letter-editor-tool-group">
          <EditorToolbarButton editor={editor} label="فهرست نشانه‌دار" active={editor?.isActive("bulletList")} onActivate={(current) => current.chain().focus().toggleBulletList().run()}><List size={15} /></EditorToolbarButton>
          <EditorToolbarButton editor={editor} label="فهرست شماره‌دار" active={editor?.isActive("orderedList")} onActivate={(current) => current.chain().focus().toggleOrderedList().run()}><ListOrdered size={15} /></EditorToolbarButton>
        </div>
        <span className="letter-editor-toolbar-divider" aria-hidden="true" />
        <div className="letter-editor-tool-group">
          <EditorToolbarButton editor={editor} label="چینش راست" onActivate={(current) => current.chain().focus().setTextAlign("right").run()}><AlignRight size={15} /></EditorToolbarButton>
          <EditorToolbarButton editor={editor} label="چینش وسط" onActivate={(current) => current.chain().focus().setTextAlign("center").run()}><AlignCenter size={15} /></EditorToolbarButton>
          <EditorToolbarButton editor={editor} label="چینش چپ" onActivate={(current) => current.chain().focus().setTextAlign("left").run()}><AlignLeft size={15} /></EditorToolbarButton>
        </div>
        <span className="letter-editor-toolbar-divider" aria-hidden="true" />
        <div className="letter-editor-tool-group">
          <EditorToolbarButton editor={editor} label="واگرد" onActivate={(current) => current.chain().focus().undo().run()}><Undo2 size={15} /></EditorToolbarButton>
          <EditorToolbarButton editor={editor} label="ازنو" onActivate={(current) => current.chain().focus().redo().run()}><Redo2 size={15} /></EditorToolbarButton>
        </div>
      </div>
      <div className="letter-editor-content"><EditorContent editor={editor} /></div>
      <div className="letter-editor-caption">متن فقط در حافظه این نشست نمایشی نگه داشته می‌شود.</div>
    </div>
  );
}

function getTextAlignment(node: JSONContent): CSSProperties["textAlign"] | undefined {
  const alignment: unknown = node.attrs?.textAlign;
  if (alignment === "left" || alignment === "right" || alignment === "center" || alignment === "justify") return alignment;
  return undefined;
}

function renderText(text: string, marks: JSONContent["marks"], key: string): ReactNode {
  let rendered: ReactNode = text;

  for (const [index, mark] of (marks ?? []).entries()) {
    const markKey = `${key}-mark-${index}`;
    switch (mark.type) {
      case "bold":
        rendered = <strong key={markKey}>{rendered}</strong>;
        break;
      case "italic":
        rendered = <em key={markKey}>{rendered}</em>;
        break;
      case "underline":
        rendered = <u key={markKey}>{rendered}</u>;
        break;
      case "strike":
        rendered = <s key={markKey}>{rendered}</s>;
        break;
      case "code":
        rendered = <code key={markKey}>{rendered}</code>;
        break;
      default:
        break;
    }
  }

  return <span key={key}>{rendered}</span>;
}

function renderNode(node: JSONContent, key: string): ReactNode {
  const children = (node.content ?? []).map((child, index) => renderNode(child, `${key}-${index}`));
  const style = { textAlign: getTextAlignment(node) };

  switch (node.type) {
    case "doc":
      return <div key={key}>{children}</div>;
    case "paragraph":
      return <p key={key} style={style}>{children}</p>;
    case "heading": {
      const level: unknown = node.attrs?.level;
      if (level === 3) return <h3 key={key} style={style}>{children}</h3>;
      return <h2 key={key} style={style}>{children}</h2>;
    }
    case "bulletList":
      return <ul key={key}>{children}</ul>;
    case "orderedList":
      return <ol key={key}>{children}</ol>;
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;
    case "codeBlock":
      return <pre key={key}><code>{children}</code></pre>;
    case "hardBreak":
      return <br key={key} />;
    case "horizontalRule":
      return <hr key={key} />;
    case "text":
      return renderText(node.text ?? "", node.marks, key);
    default:
      return <span key={key}>{children}</span>;
  }
}

export function RichTextPreview({ content }: { content: JSONContent | null | undefined }) {
  if (!content?.content?.length) return null;

  return <div className="letter-rich-preview" dir="rtl">{renderNode(content, "letter-preview")}</div>;
}
