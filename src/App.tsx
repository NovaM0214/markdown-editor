import { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import ListItem from '@tiptap/extension-list-item';
import { Copy, Check } from 'lucide-react';
import MenuBar from './components/MenuBar';
import { htmlToMarkdown } from './utils/htmlToMarkdown';
import './App.css';

function App() {
  const [markdown, setMarkdown] = useState<string>('');
  const [copied, setCopied] = useState(false);
  // 使用一个状态来强制更新组件，以便 MenuBar 能响应选区变化
  const [, forceUpdate] = useState({});

  const editor = useEditor({
    editorProps: {
      attributes: {
        class: 'prose max-w-none focus:outline-none min-h-full',
        spellcheck: 'false',
      },
    },
    extensions: [
      StarterKit.configure({
        // Disable extensions we want to customize
        listItem: false,
      }),
      // Custom ListItem that allows headings
      ListItem.extend({
        content: 'block+', // Allow one or more blocks (including headings)
      }),
      Underline,
      TextStyle,
      Color,
      Highlight.configure({
        multicolor: true,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: 'https',
      }),
    ],
    content: `
      <h2>你好,</h2>
      <p>这是一个 <em>基础</em> 的 <strong>tiptap</strong> 示例。</p>
      <p>当然，这里有你期望从文本编辑器中获得的所有基本文本样式。但等到你看到列表时：</p>
      <ul>
        <li>这是一个有一个项目的无序列表 …</li>
        <li>… 或两个列表项目。</li>
      </ul>
      <p>是不是很棒？所有这些都是可编辑的。但等等，还有更多。让我们尝试一个代码块：</p>
      <pre><code class="language-css">body {
  display: none;
}</code></pre>
      <p>我知道，我知道，这令人印象深刻。但这只是冰山一角。试一试吧！</p>
    `,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      setMarkdown(htmlToMarkdown(html));
    },
    onSelectionUpdate: () => {
      // 当选区变化时强制重新渲染，以更新 MenuBar 按钮状态
      forceUpdate({});
    },
    onCreate: ({ editor }) => {
      // Initial render
      const html = editor.getHTML();
      setMarkdown(htmlToMarkdown(html));
    }
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <header className="bg-white border-b border-gray-200 p-4 shadow-sm">
        <h1 className="text-xl font-bold text-gray-800">Markdown 编辑器</h1>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel: Editor */}
        <div className="flex-1 flex flex-col border-r border-gray-200 bg-white overflow-hidden m-4 rounded-lg shadow-sm">
          <div className="bg-gray-50 border-b border-gray-200 p-2 font-medium text-gray-700 flex justify-between items-center">
            <span>编辑区</span>
          </div>
          <MenuBar editor={editor} />
          <div className="flex-1 overflow-y-auto p-4 cursor-text" onClick={() => editor?.commands.focus()}>
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* Right Panel: Markdown Output */}
        <div className="flex-1 flex flex-col bg-white overflow-hidden m-4 ml-0 rounded-lg shadow-sm">
          <div className="bg-gray-50 border-b border-gray-200 p-2 font-medium text-gray-700 flex justify-between items-center h-[52px]">
            <span>Markdown 输出</span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded hover:bg-gray-50 text-sm font-medium transition-colors"
            >
              {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
              {copied ? '已复制!' : '复制代码'}
            </button>
          </div>
          <div className="flex-1 overflow-y-auto bg-gray-900 text-gray-100 p-4 font-mono text-sm whitespace-pre-wrap">
            {markdown}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
