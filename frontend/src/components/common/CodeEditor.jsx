import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-python';
import 'prismjs/themes/prism.css';

export default function CodeEditor({ value, onChange, language = 'bash', placeholder = '', minHeight = 160, variant = 'default' }) {
  const highlight = (code) => {
    const lang = Prism.languages[language] || Prism.languages.markup;
    return Prism.highlight(code, lang, language);
  };

  const isTerminal = variant === 'terminal';
  const wrapperClass = isTerminal
    ? 'border border-gray-700 rounded-lg overflow-hidden bg-slate-900'
    : 'border border-gray-300 rounded-lg overflow-hidden';

  const editorStyle = isTerminal
    ? {
        fontFamily: 'Menlo, Monaco, "Courier New", monospace',
        fontSize: 13,
        minHeight,
        backgroundColor: '#0f172a', // slate-900
        color: '#e5e7eb' // gray-200
      }
    : {
        fontFamily: 'Menlo, Monaco, "Courier New", monospace',
        fontSize: 13,
        minHeight,
        backgroundColor: '#f9fafb'
      };

  return (
    <div className={wrapperClass}>
      <Editor
        value={value || ''}
        onValueChange={onChange}
        highlight={highlight}
        padding={12}
        placeholder={placeholder}
        textareaClassName="outline-none"
        style={editorStyle}
      />
    </div>
  );
}