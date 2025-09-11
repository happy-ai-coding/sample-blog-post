'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import 'quill/dist/quill.snow.css';

interface QuillEditorProps {
  value: string;
  onChange: (content: string) => void;
  placeholder?: string;
  onImageUpload?: (file: File) => Promise<string>;
  className?: string;
}

export function QuillEditor({
  value,
  onChange,
  placeholder = 'Start writing your post...',
  onImageUpload,
  className = '',
}: QuillEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<any>(null);
  const [isClient, setIsClient] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const initializeQuill = useCallback(async () => {
    if (!isClient || !editorRef.current || isLoaded) return;

    try {
      const { default: Quill } = await import('quill');

      // Custom image handler
      const imageHandler = () => {
        const input = document.createElement('input');
        input.setAttribute('type', 'file');
        input.setAttribute('accept', 'image/*');
        input.click();

        input.onchange = async () => {
          const file = input.files?.[0];
          if (file && onImageUpload) {
            try {
              toast.loading('Uploading image...', { id: 'image-upload' });
              const imageUrl = await onImageUpload(file);
              const range = quillRef.current?.getSelection();
              quillRef.current?.insertEmbed(range?.index || 0, 'image', imageUrl);
              toast.success('Image uploaded successfully!', { id: 'image-upload' });
            } catch (error) {
              toast.error('Failed to upload image', { id: 'image-upload' });
              console.error('Image upload error:', error);
            }
          } else if (file) {
            // Fallback to local URL if no upload handler
            const imageUrl = URL.createObjectURL(file);
            const range = quillRef.current?.getSelection();
            quillRef.current?.insertEmbed(range?.index || 0, 'image', imageUrl);
          }
        };
      };

      // Initialize Quill
      const quill = new Quill(editorRef.current, {
        theme: 'snow',
        placeholder,
        modules: {
          toolbar: {
            container: [
              [{ 'header': [1, 2, 3, false] }],
              ['bold', 'italic', 'underline', 'strike'],
              [{ 'color': [] }, { 'background': [] }],
              ['blockquote', 'code-block'],
              [{ 'list': 'ordered'}, { 'list': 'bullet' }],
              [{ 'indent': '-1'}, { 'indent': '+1' }],
              [{ 'align': [] }],
              ['link', 'image'],
              ['clean']
            ],
            handlers: {
              image: imageHandler
            }
          }
        }
      });

      // Set initial content
      if (value) {
        quill.clipboard.dangerouslyPasteHTML(value);
      }

      // Listen for text changes
      quill.on('text-change', () => {
        const html = quill.root.innerHTML;
        if (html === '<p><br></p>') {
          onChange('');
        } else {
          onChange(html);
        }
      });

      quillRef.current = quill;
      setIsLoaded(true);

    } catch (error) {
      console.error('Failed to initialize Quill:', error);
      toast.error('Failed to load editor');
    }
  }, [isClient, placeholder, onChange, onImageUpload, isLoaded, value]);

  useEffect(() => {
    initializeQuill();
  }, [initializeQuill]);

  // Update content when value prop changes
  useEffect(() => {
    if (quillRef.current && isLoaded) {
      const currentContent = quillRef.current.root.innerHTML;
      if (value !== currentContent && value !== '') {
        quillRef.current.clipboard.dangerouslyPasteHTML(value);
      } else if (value === '' && currentContent !== '<p><br></p>') {
        quillRef.current.setText('');
      }
    }
  }, [value, isLoaded]);

  if (!isClient) {
    return (
      <div className={`border border-gray-300 dark:border-gray-600 rounded-lg ${className}`}>
        <div className="p-4 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
          Loading editor...
        </div>
      </div>
    );
  }

  return (
    <div className={`quill-wrapper ${className}`}>
      <div ref={editorRef} />
      <style jsx global>{`
        .quill-wrapper .ql-editor {
          min-height: 400px;
          font-size: 16px;
          line-height: 1.6;
          font-family: inherit;
        }
        
        .quill-wrapper .ql-toolbar {
          border-top: 1px solid #d1d5db;
          border-left: 1px solid #d1d5db;
          border-right: 1px solid #d1d5db;
          border-bottom: none;
          border-top-left-radius: 8px;
          border-top-right-radius: 8px;
        }
        
        .quill-wrapper .ql-container {
          border-bottom: 1px solid #d1d5db;
          border-left: 1px solid #d1d5db;
          border-right: 1px solid #d1d5db;
          border-top: none;
          border-bottom-left-radius: 8px;
          border-bottom-right-radius: 8px;
        }
        
        .dark .quill-wrapper .ql-toolbar {
          border-color: #4b5563;
          background: #374151;
        }
        
        .dark .quill-wrapper .ql-container {
          border-color: #4b5563;
          background: #1f2937;
        }
        
        .dark .quill-wrapper .ql-editor {
          color: #f9fafb;
        }
        
        .dark .quill-wrapper .ql-snow .ql-stroke {
          stroke: #f9fafb;
        }
        
        .dark .quill-wrapper .ql-snow .ql-fill,
        .dark .quill-wrapper .ql-snow .ql-stroke.ql-fill {
          fill: #f9fafb;
        }
        
        .dark .quill-wrapper .ql-snow .ql-picker-label {
          color: #f9fafb;
        }
        
        .dark .quill-wrapper .ql-snow .ql-picker-options {
          background: #374151;
          border-color: #4b5563;
        }
        
        .dark .quill-wrapper .ql-snow .ql-picker-item:hover {
          background: #4b5563;
        }
        
        .dark .quill-wrapper .ql-snow .ql-tooltip {
          background: #374151;
          border-color: #4b5563;
          color: #f9fafb;
        }
        
        .dark .quill-wrapper .ql-snow .ql-tooltip input[type=text] {
          background: #1f2937;
          border-color: #4b5563;
          color: #f9fafb;
        }
        
        .dark .quill-wrapper .ql-snow .ql-active,
        .quill-wrapper .ql-snow .ql-active {
          color: #07DA65;
        }
        
        .quill-wrapper .ql-snow a {
          color: #07DA65;
        }
        
        .dark .quill-wrapper .ql-snow a {
          color: #34d399;
        }
        
        .quill-wrapper .ql-editor h1,
        .quill-wrapper .ql-editor h2,
        .quill-wrapper .ql-editor h3 {
          font-weight: 600;
          margin-top: 1.5em;
          margin-bottom: 0.5em;
          line-height: 1.25;
        }
        
        .quill-wrapper .ql-editor h1 {
          font-size: 2em;
        }
        
        .quill-wrapper .ql-editor h2 {
          font-size: 1.5em;
        }
        
        .quill-wrapper .ql-editor h3 {
          font-size: 1.25em;
        }
        
        .quill-wrapper .ql-editor blockquote {
          border-left: 4px solid #07DA65;
          padding-left: 16px;
          margin-left: 0;
          margin-right: 0;
          padding-top: 8px;
          padding-bottom: 8px;
          font-style: italic;
          background-color: rgba(7, 218, 101, 0.05);
        }
        
        .dark .quill-wrapper .ql-editor blockquote {
          background-color: rgba(7, 218, 101, 0.1);
        }
        
        .quill-wrapper .ql-editor code {
          background-color: #f1f5f9;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.875em;
          font-family: 'Fira Code', 'Consolas', 'Monaco', monospace;
        }
        
        .dark .quill-wrapper .ql-editor code {
          background-color: #374151;
          color: #f9fafb;
        }
        
        .quill-wrapper .ql-editor pre {
          background-color: #1e293b;
          color: #f1f5f9;
          padding: 16px;
          border-radius: 8px;
          overflow-x: auto;
          font-family: 'Fira Code', 'Consolas', 'Monaco', monospace;
        }
        
        .quill-wrapper .ql-editor img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 16px 0;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        
        .quill-wrapper .ql-editor ul,
        .quill-wrapper .ql-editor ol {
          padding-left: 1.5em;
        }
        
        .quill-wrapper .ql-editor li {
          margin-bottom: 4px;
        }
        
        .quill-wrapper .ql-editor p {
          margin-bottom: 1em;
        }
        
        .quill-wrapper .ql-editor strong {
          font-weight: 600;
        }
        
        .quill-wrapper .ql-toolbar .ql-formats {
          margin-right: 15px;
        }
        
        .quill-wrapper .ql-snow.ql-toolbar button:hover,
        .quill-wrapper .ql-snow .ql-toolbar button:hover {
          color: #07DA65;
        }
      `}</style>
    </div>
  );
}