import { useState } from 'react';
import { Editor } from '@tiptap/react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  List,
  ListOrdered,
  Quote,
  Code,
  Undo,
  Redo,
  Highlighter,
  Type,
  Pilcrow,
  Indent,
  Outdent,
  Link as LinkIcon,
  Unlink,
  Minus,
} from 'lucide-react';
import LinkModal from './LinkModal';

interface MenuBarProps {
  editor: Editor | null;
}

interface MenuButtonProps {
  onClick?: () => void;
  isActive?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}

const MenuButton = ({
  onClick,
  isActive = false,
  disabled = false,
  title,
  children,
}: MenuButtonProps) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`group relative p-1.5 rounded hover:bg-gray-200 disabled:opacity-50 ${
      isActive ? 'bg-gray-200 text-blue-600' : 'text-gray-700'
    }`}
  >
    {children}
    {/* Custom Tooltip */}
    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-50 shadow-sm">
      {title}
      {/* Arrow */}
      <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-800"></span>
    </span>
  </button>
);

const MenuBar = ({ editor }: MenuBarProps) => {
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');

  if (!editor) {
    return null;
  }

  // Helper to safely access chain commands which are dynamically added by extensions
  const chain = () => editor.chain().focus() as any;
  // Helper to check if a command can be executed without running it
  const can = () => editor.can().chain().focus() as any;

  const openLinkModal = () => {
    const previousUrl = editor.getAttributes('link').href;
    const selectionText = editor.state.doc.textBetween(
      editor.state.selection.from,
      editor.state.selection.to,
      ' '
    );

    setLinkUrl(previousUrl || '');
    setLinkText(selectionText || '');
    setIsLinkModalOpen(true);
  };

  const handleLinkSave = (url: string, text: string) => {
    if (url === '') {
      chain().extendMarkRange('link').unsetLink().run();
      return;
    }

    // If there is text and it's different from selection, insert it with link
    // Otherwise just update/set the link on current selection
    if (text) {
      chain()
        .extendMarkRange('link')
        .insertContent({
          type: 'text',
          text: text,
          marks: [
            {
              type: 'link',
              attrs: { href: url },
            },
          ],
        })
        .run();
    } else {
      chain().extendMarkRange('link').setLink({ href: url }).run();
    }
  };

  return (
    <>
      <LinkModal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        onSave={handleLinkSave}
        initialUrl={linkUrl}
        initialText={linkText}
      />
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
      <MenuButton
        onClick={() => chain().setParagraph().run()}
        isActive={editor.isActive('paragraph')}
        title="正文"
      >
        <Pilcrow size={18} />
      </MenuButton>
      
      <MenuButton
        onClick={() => chain().toggleBold().run()}
        disabled={!can().toggleBold().run()}
        isActive={editor.isActive('bold')}
        title="加粗"
      >
        <Bold size={18} />
      </MenuButton>

      <MenuButton
        onClick={() => chain().toggleItalic().run()}
        disabled={!can().toggleItalic().run()}
        isActive={editor.isActive('italic')}
        title="斜体"
      >
        <Italic size={18} />
      </MenuButton>

      <MenuButton
        onClick={() => chain().toggleUnderline().run()}
        isActive={editor.isActive('underline')}
        title="下划线"
      >
        <Underline size={18} />
      </MenuButton>

      <MenuButton
        onClick={() => chain().toggleStrike().run()}
        disabled={!can().toggleStrike().run()}
        isActive={editor.isActive('strike')}
        title="删除线"
      >
        <Strikethrough size={18} />
      </MenuButton>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      <MenuButton
        onClick={() => chain().toggleHeading({ level: 1 }).run()}
        isActive={editor.isActive('heading', { level: 1 })}
        title="标题 1"
      >
        <Heading1 size={18} />
      </MenuButton>

      <MenuButton
        onClick={() => chain().toggleHeading({ level: 2 }).run()}
        isActive={editor.isActive('heading', { level: 2 })}
        title="标题 2"
      >
        <Heading2 size={18} />
      </MenuButton>

      <MenuButton
        onClick={() => chain().toggleHeading({ level: 3 }).run()}
        isActive={editor.isActive('heading', { level: 3 })}
        title="标题 3"
      >
        <Heading3 size={18} />
      </MenuButton>

      <MenuButton
        onClick={() => chain().toggleHeading({ level: 4 }).run()}
        isActive={editor.isActive('heading', { level: 4 })}
        title="标题 4"
      >
        <Heading4 size={18} />
      </MenuButton>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      <MenuButton
        onClick={() => chain().toggleBulletList().run()}
        isActive={editor.isActive('bulletList')}
        title="无序列表"
      >
        <List size={18} />
      </MenuButton>

      <MenuButton
        onClick={() => chain().toggleOrderedList().run()}
        isActive={editor.isActive('orderedList')}
        title="有序列表"
      >
        <ListOrdered size={18} />
      </MenuButton>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      <MenuButton
        onClick={() => chain().sinkListItem('listItem').run()}
        disabled={!can().sinkListItem('listItem').run()}
        title="增加缩进"
      >
        <Indent size={18} />
      </MenuButton>

      <MenuButton
        onClick={() => chain().liftListItem('listItem').run()}
        disabled={!can().liftListItem('listItem').run()}
        title="减少缩进"
      >
        <Outdent size={18} />
      </MenuButton>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      <MenuButton
        onClick={() => chain().toggleBlockquote().run()}
        isActive={editor.isActive('blockquote')}
        title="引用"
      >
        <Quote size={18} />
      </MenuButton>

      <MenuButton
        onClick={() => chain().toggleCodeBlock().run()}
        isActive={editor.isActive('codeBlock')}
        title="代码块"
      >
        <Code size={18} />
      </MenuButton>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      <MenuButton
        onClick={() => chain().toggleHighlight().run()}
        isActive={editor.isActive('highlight')}
        title="高亮"
      >
        <Highlighter size={18} />
      </MenuButton>

      {/* Highlight Color Picker */}
      <div className="group relative flex items-center gap-1 p-1.5 rounded hover:bg-gray-200">
        <Highlighter size={18} className="text-gray-700" />
        <input
          type="color"
          onInput={(event) => chain().toggleHighlight({ color: (event.target as HTMLInputElement).value }).run()}
          value={editor.getAttributes('highlight').color || '#ffff00'}
          className="w-6 h-6 p-0 border-0 bg-transparent cursor-pointer"
        />
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-50 shadow-sm">
          高亮颜色
          <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-800"></span>
        </span>
      </div>
      
      {/* Text Color Picker with custom tooltip wrapper */}
      <div className="group relative flex items-center gap-1 p-1.5 rounded hover:bg-gray-200">
        <Type size={18} className="text-gray-700" />
        <input
          type="color"
          onInput={(event) => chain().setColor((event.target as HTMLInputElement).value).run()}
          value={editor.getAttributes('textStyle').color || '#000000'}
          className="w-6 h-6 p-0 border-0 bg-transparent cursor-pointer"
        />
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-50 shadow-sm">
          文本颜色
          <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-800"></span>
        </span>
      </div>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      <MenuButton
        onClick={openLinkModal}
        isActive={editor.isActive('link')}
        title="添加链接"
      >
        <LinkIcon size={18} />
      </MenuButton>

      <MenuButton
        onClick={() => chain().unsetLink().run()}
        disabled={!editor.isActive('link')}
        title="移除链接"
      >
        <Unlink size={18} />
      </MenuButton>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      <MenuButton
        onClick={() => chain().setHorizontalRule().run()}
        title="分割线"
      >
        <Minus size={18} />
      </MenuButton>

      <div className="w-px h-6 bg-gray-300 mx-1"></div>

      <MenuButton
        onClick={() => chain().undo().run()}
        disabled={!can().undo().run()}
        title="撤销"
      >
        <Undo size={18} />
      </MenuButton>

      <MenuButton
        onClick={() => chain().redo().run()}
        disabled={!can().redo().run()}
        title="重做"
      >
        <Redo size={18} />
      </MenuButton>
    </div>
    </>
  );
};

export default MenuBar;
