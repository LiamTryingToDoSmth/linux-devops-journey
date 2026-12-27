// Tiny Markdown renderer for notes — headings, bold, inline code,
// code fences, lists, tables, blockquotes, hr, links. Escapes HTML
// first; content is our own, but never trust raw HTML in notes.
(function () {
  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function inline(s) {
    return esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  }

  function render(md) {
    const lines = md.split("\n");
    const out = [];
    let i = 0;
    let listType = null;

    const closeList = () => {
      if (listType) { out.push(listType === "ul" ? "</ul>" : "</ol>"); listType = null; }
    };

    while (i < lines.length) {
      const line = lines[i];

      if (line.trim().startsWith("```")) {
        closeList();
        const buf = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) buf.push(lines[i++]);
        i++;
        out.push(`<pre class="code-block"><code>${esc(buf.join("\n"))}</code></pre>`);
        continue;
      }

      // Table: header row followed by |---| separator
      if (line.trim().startsWith("|") && i + 1 < lines.length &&
          /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
        closeList();
        const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        const head = cells(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(cells(lines[i++]));
        out.push('<div class="table-wrap"><table><thead><tr>' +
          head.map((h) => `<th>${inline(h)}</th>`).join("") +
          "</tr></thead><tbody>" +
          rows.map((r) => "<tr>" + r.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>").join("") +
          "</tbody></table></div>");
        continue;
      }

      const h = line.match(/^(#{1,4})\s+(.*)$/);
      if (h) { closeList(); const n = h[1].length; out.push(`<h${n}>${inline(h[2])}</h${n}>`); i++; continue; }
      if (/^\s*---+\s*$/.test(line)) { closeList(); out.push("<hr>"); i++; continue; }
      if (/^\s*>\s?/.test(line)) {
        closeList();
        out.push(`<blockquote>${inline(line.replace(/^\s*>\s?/, ""))}</blockquote>`);
        i++; continue;
      }
      const ul = line.match(/^\s*[-*]\s+(.*)$/);
      if (ul) {
        if (listType !== "ul") { closeList(); out.push("<ul>"); listType = "ul"; }
        out.push(`<li>${inline(ul[1])}</li>`); i++; continue;
      }
      const ol = line.match(/^\s*\d+\.\s+(.*)$/);
      if (ol) {
        if (listType !== "ol") { closeList(); out.push("<ol>"); listType = "ol"; }
        out.push(`<li>${inline(ol[1])}</li>`); i++; continue;
      }
      if (!line.trim()) { closeList(); i++; continue; }
      closeList();
      out.push(`<p>${inline(line)}</p>`);
      i++;
    }
    closeList();
    return out.join("\n");
  }

  window.Markdown = { render, esc, inline };
})();
