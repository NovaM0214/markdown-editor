import TurndownService from 'turndown';

const turndownService = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
});

// Rule for Underline <u>
turndownService.addRule('underline', {
  filter: ['u'],
  replacement: function (content) {
    return '<u>' + content + '</u>';
  }
});

// Rule for Color <span style="color: ..."> and Highlight <mark> handling
// Since Tiptap may nest marks, we need to handle them carefully.
// However, Turndown processes from outside in or inside out depending on structure.
// Let's refine the color rule to handle nested styles if possible, but basic <span> should work.
// The issue is likely Tiptap's HTML output structure or Turndown stripping attributes.

// Updated Rule for Color <span style="color: ...">
turndownService.addRule('color', {
  filter: function (node) {
    return node.nodeName === 'SPAN' && !!node.style.color;
  },
  replacement: function (content, node) {
    const color = (node as HTMLElement).style.color;
    // Check if this span also has background-color (which Tiptap might output if merged)
    // or if it's just color.
    return `<span style="color: ${color}">${content}</span>`;
  }
});

// Updated Rule for Highlight <mark>
turndownService.addRule('highlight', {
  filter: ['mark'],
  replacement: function (content, node) {
    const element = node as HTMLElement;
    const backgroundColor = element.style.backgroundColor;
    const color = element.style.color;
    
    let style = '';
    if (backgroundColor && backgroundColor !== 'initial') {
      style += `background-color: ${backgroundColor};`;
    }
    if (color && color !== 'initial') {
      style += ` color: ${color};`;
    }

    if (style) {
      return `<mark style="${style.trim()}">${content}</mark>`;
    }
    
    return '<mark>' + content + '</mark>';
  }
});

// Keep strikethrough as ~~
turndownService.addRule('strikethrough', {
  filter: ['s', 'del', 'strike'] as any,
  replacement: function (content) {
    return '~~' + content + '~~';
  }
});

// Custom rule for headings to support nesting inside lists without excessive newlines
turndownService.addRule('heading', {
  filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
  replacement: function (content, node) {
    const hLevel = Number(node.nodeName.charAt(1));
    const hashes = Array(hLevel + 1).join('#');
    
    // Check if inside a list item
    if (node.parentNode && node.parentNode.nodeName === 'LI') {
      // If inside a list item, return compact markdown without surrounding newlines
      // This allows it to be rendered as "- # Heading" instead of breaking the list
      return `${hashes} ${content}`;
    }
    
    // Default behavior for top-level headings
    return `\n\n${hashes} ${content}\n\n`;
  }
});

export const htmlToMarkdown = (html: string): string => {
  return turndownService.turndown(html);
};
